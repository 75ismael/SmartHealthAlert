#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include "MAX30105.h"
#include "heartRate.h"

// --- Configuration WiFi ---
const char* ssid = "VOTRE_SSID";
const char* password = "VOTRE_PASSWORD";

// --- Configuration Serveur (Django) ---
const char* serverUrl = "http://192.168.1.XX:8000/api/metrics/"; // Remplacer par l'IP de votre ordi
const char* apiToken = "VOTRE_TOKEN_ICI"; // Récupéré depuis l'admin Django

// --- Capteurs ---
Adafruit_MPU6050 mpu;
MAX30105 particleSensor;

const byte RATE_SIZE = 4; // Augmenter pour plus de lissage
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute;
int beatAvg;

// --- Seuils Chute ---
const float FALL_THRESHOLD = 25.0; // Seuil d'accélération pour une chute (m/s^2)

void setup() {
  Serial.begin(115200);
  Wire.begin();

  // Initialisation MPU6050
  if (!mpu.begin()) {
    Serial.println("Erreur: MPU6050 non trouvé");
  } else {
    Serial.println("MPU6050 OK");
  }

  // Initialisation MAX30102
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("Erreur: MAX30102 non trouvé");
  } else {
    Serial.println("MAX30102 OK");
    particleSensor.setup(); 
    particleSensor.setPulseAmplitudeRed(0x0A); 
    particleSensor.setPulseAmplitudeGreen(0); 
  }

  // Connexion WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connecté !");
}

void loop() {
  // 1. Lecture Cardio
  long irValue = particleSensor.getIR();
  if (checkForBeat(irValue) == true) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    beatsPerMinute = 60 / (delta / 1000.0);
    if (beatsPerMinute < 255 && beatsPerMinute > 20) {
      rates[rateSpot++] = (byte)beatsPerMinute;
      rateSpot %= RATE_SIZE;
      beatAvg = 0;
      for (byte x = 0 ; x < RATE_SIZE ; x++) beatAvg += rates[x];
      beatAvg /= RATE_SIZE;
    }
  }

  // 2. Détection de Chute (MPU6050)
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  float totalAccel = sqrt(a.acceleration.x * a.acceleration.x + 
                          a.acceleration.y * a.acceleration.y + 
                          a.acceleration.z * a.acceleration.z);

  if (totalAccel > FALL_THRESHOLD) {
    Serial.println("!!! CHUTE DÉTECTÉE !!!");
    sendAlert("FALL_DETECTED", "Chute brutale détectée par l'accéléromètre.");
  }

  // 3. Envoi Périodique des Données (Toutes les 10 secondes)
  static unsigned long lastUpdate = 0;
  if (millis() - lastUpdate > 10000) {
    sendMetrics(beatAvg, 98.5); // SpO2 simulé ou calculé
    lastUpdate = millis();
  }
}

void sendMetrics(int bpm, float spo2) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Authorization", String("Token ") + apiToken);

    String json = "{\"device_id\":\"ESP32_01\", \"heart_rate\":" + String(bpm) + ", \"spo2\":" + String(spo2) + "}";
    int httpResponseCode = http.POST(json);
    
    Serial.print("Envoi Métriques: ");
    Serial.println(httpResponseCode);
    http.end();
  }
}

void sendAlert(String type, String desc) {
  // Similaire à sendMetrics mais sur le endpoint /api/alerts/
}
