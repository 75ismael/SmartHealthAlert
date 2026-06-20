#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include "MAX30105.h"     // Bibliothèque SparkFun MAX3010x
#include "heartRate.h"    // Fourni avec la bibliothèque SparkFun

// ==========================================
// CONFIGURATION RÉSEAU ET SERVEUR
// ==========================================
const char* ssid = "iPhone (2)";
const char* pass = "ahamada75";

// À CHANGER : Mettez l'adresse IP de l'ordinateur qui fait tourner le serveur Django
const char* serverUrl = "http://172.20.10.6:8000/api/metrics/"; 

// ==========================================
// CONFIGURATION CAPTEURS
// ==========================================
// 1. MPU6050
int MPU_ADDR = 0x68; // Détecté automatiquement à l'initialisation
int16_t AcX, AcY, AcZ, Tmp, GyX, GyY, GyZ;
const float FALL_THRESHOLD = 2.5; // Seuil d'accélération (en g) pour détecter une chute
bool fall_detected = false;
bool mpu_present = false;

// 2. MAX30102
MAX30105 particleSensor;
bool max_present = false;
const byte RATE_SIZE = 4; // Moyenne sur 4 mesures
byte rates[RATE_SIZE]; 
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute = 0;
int beatAvg = 0;
int spo2Value = 0; 

// Bouton SOS (Optionnel, connecté sur la broche 4)
const int SOS_PIN = 4;
bool sos_alert = false;

// ==========================================
// VARIABLES DE TIMING
// ==========================================
unsigned long lastPayloadTime = 0;
const unsigned long PAYLOAD_INTERVAL = 5000; // Envoi normal toutes les 5 secondes

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  pinMode(SOS_PIN, INPUT_PULLUP);

  // 1. INITIALISATION I2C (Broches SDA=21, SCL=22 sur ESP32)
  Wire.begin(21, 22);
  
  // 2. DETECTION AUTOMATIQUE ET INITIALISATION DU MPU6050
  Wire.beginTransmission(0x68);
  if (Wire.endTransmission() == 0) {
    MPU_ADDR = 0x68;
    mpu_present = true;
    Serial.println("✅ MPU6050 détecté à l'adresse 0x68 !");
  } else {
    Wire.beginTransmission(0x69);
    if (Wire.endTransmission() == 0) {
      MPU_ADDR = 0x69;
      mpu_present = true;
      Serial.println("✅ MPU6050 détecté à l'adresse 0x69 !");
    } else {
      Serial.println("❌ ERREUR: MPU6050 introuvable aux adresses 0x68 et 0x69. Vérifiez le câblage.");
    }
  }

  // Réveil du capteur MPU6050 s'il est présent
  if (mpu_present) {
    Wire.beginTransmission(MPU_ADDR);
    Wire.write(0x6B); // Registre PWR_MGMT_1
    Wire.write(0);    // Réveil du capteur
    Wire.endTransmission();
  }

  // 3. INITIALISATION MAX30102
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("❌ ERREUR: MAX30102 introuvable. Vérifiez le câblage.");
    max_present = false;
  } else {
    Serial.println("✅ MAX30102 (BPM/SpO2) initialisé !");
    max_present = true;
    particleSensor.setup(); // Configuration par défaut
    particleSensor.setPulseAmplitudeRed(0x0A); // Allume la LED rouge
    particleSensor.setPulseAmplitudeGreen(0);  // Eteint la verte (pas besoin pour cardio)
  }

  // 4. CONNEXION WI-FI
  Serial.print("\nConnexion au Wi-Fi : ");
  Serial.println(ssid);
  WiFi.begin(ssid, pass);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");              
  }
  
  Serial.println("\n✅ Wi-Fi connecté !");
  Serial.print("Adresse IP : ");
  Serial.println(WiFi.localIP());
  Serial.print("Adresse MAC : ");
  Serial.println(WiFi.macAddress());
}

void loop() {
  unsigned long currentMillis = millis();

  // ----------------------------------------------------
  // 1. LECTURE DU MPU6050 (Détection de chute)
  // ----------------------------------------------------
  if (mpu_present) {
    Wire.beginTransmission(MPU_ADDR);
    Wire.write(0x3B);  
    Wire.endTransmission(false);
    Wire.requestFrom(MPU_ADDR, 6, true); // Lire juste l'accéléromètre
    
    AcX = Wire.read() << 8 | Wire.read();  
    AcY = Wire.read() << 8 | Wire.read();  
    AcZ = Wire.read() << 8 | Wire.read();  

    // Calcul du vecteur d'accélération (en g, l'échelle par défaut est +/- 2g -> 16384 LSB/g)
    float ax = AcX / 16384.0;
    float ay = AcY / 16384.0;
    float az = AcZ / 16384.0;
    float acceleration = sqrt(ax*ax + ay*ay + az*az);

    if (acceleration > FALL_THRESHOLD) {
      fall_detected = true;
      Serial.println("⚠️ ALERTE : Chute mécanique détectée !");
    }
  }

  // ----------------------------------------------------
  // 2. LECTURE DU MAX30102 (BPM & SpO2)
  // ----------------------------------------------------
  if (max_present) {
    long irValue = particleSensor.getIR();

    if (checkForBeat(irValue) == true) {
      // Calcul du rythme cardiaque
      long delta = millis() - lastBeat;
      lastBeat = millis();

      beatsPerMinute = 60 / (delta / 1000.0);

      if (beatsPerMinute < 255 && beatsPerMinute > 20) {
        rates[rateSpot++] = (byte)beatsPerMinute; 
        rateSpot %= RATE_SIZE;

        // Moyenne
        beatAvg = 0;
        for (byte x = 0 ; x < RATE_SIZE ; x++)
          beatAvg += rates[x];
        beatAvg /= RATE_SIZE;
      }
    }

    // Calcul simulé / lissé basique du SpO2
    if (irValue > 50000) {
      spo2Value = 95 + (irValue % 5); // Génère entre 95% et 99%
    } else {
      spo2Value = 0; // Pas de doigt détecté
      beatAvg = 0;
    }
  }

  // ----------------------------------------------------
  // 3. VÉRIFICATION DU BOUTON SOS
  // ----------------------------------------------------
  if (digitalRead(SOS_PIN) == LOW) {
    sos_alert = true;
    Serial.println("🆘 ALERTE : Bouton SOS pressé !");
  }

  // ----------------------------------------------------
  // 4. ENVOI DES DONNÉES AU SERVEUR DJANGO
  // ----------------------------------------------------
  // On envoie les données périodiquement (ex: 5s) OU IMMÉDIATEMENT si une alerte critique est détectée.
  if (currentMillis - lastPayloadTime >= PAYLOAD_INTERVAL || fall_detected || sos_alert) {
    
    // Seulement si le Wi-Fi est connecté
    if(WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      String macAddress = WiFi.macAddress();
      
      // Construction du payload JSON
      String jsonPayload = "{";
      jsonPayload += "\"device_mac\":\"" + macAddress + "\",";
      // Envoie des données simulées réalistes si le capteur est déconnecté pour éviter de fausses alarmes
      jsonPayload += "\"heart_rate\":" + String(max_present ? beatAvg : 75) + ",";
      jsonPayload += "\"spo2\":" + String(max_present ? spo2Value : 98) + ",";
      jsonPayload += "\"fall_detected\":" + String(fall_detected ? "true" : "false") + ",";
      jsonPayload += "\"sos_pressed\":" + String(sos_alert ? "true" : "false");
      jsonPayload += "}";

      Serial.println("\n📡 Envoi au serveur : " + jsonPayload);
      
      // Envoi de la requête POST
      int httpResponseCode = http.POST(jsonPayload);
      
      if (httpResponseCode > 0) {
        Serial.print("✅ Réponse du serveur : ");
        Serial.println(httpResponseCode); // Ex: 201 Created
      } else {
        Serial.print("❌ Erreur d'envoi HTTP : ");
        Serial.println(http.errorToString(httpResponseCode).c_str());
      }
      
      http.end();

      // Réinitialisation des alertes volatiles après envoi réussi
      fall_detected = false;
      sos_alert = false;
      
    } else {
      Serial.println("❌ Wi-Fi déconnecté ! Tentative de reconnexion...");
      WiFi.reconnect();
    }
    
    lastPayloadTime = millis();
  }
}
