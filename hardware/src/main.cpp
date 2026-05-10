ls hardware/SmartHealthAlert_ESP32/#include <Arduino.h>

void setup() {
  Serial.begin(115200);
  randomSeed(analogRead(0));
  delay(2000);
  Serial.println("=== SmartHealthAlert - Mode Simulation (Fall) ===");
}

void loop() {
  // Données simulées
  int bpmSimule = random(50, 130);
  bool chuteSimulee = random(0, 10) > 8;  // 20% de chance

  // Affichage formaté pour le backend
  Serial.print("{\"bpm\":");
  Serial.print(bpmSimule);
  Serial.print(",\"fall\":");
  Serial.print(chuteSimulee ? "true" : "false");
  Serial.println(",\"device\":\"ESP32_FALL\"}");

  // Alertes
  if (chuteSimulee) {
    Serial.println("🚨 ALERTE CHUTE !!! 🚨");
  }
  
  if (bpmSimule < 50 || bpmSimule > 120) {
    Serial.println("⚠️ ALERTE CARDIAQUE ! ⚠️");
  }

  delay(2000);
}