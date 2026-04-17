# Liste du Matériel (BOM) & Câblage

## 1. Liste des Composants
| Composant | Utilité | Quantité | Prix Approx. |
| :--- | :--- | :---: | :---: |
| **ESP32 DevKit V1** | Microcontrôleur (Cœur du système) | 1 | 8€ |
| **MAX30102** | Capteur de Rythme cardiaque et SpO2 | 1 | 5€ |
| **DS18B20** | Capteur de température corporelle | 1 | 3€ |
| **Buzzer Actif** | Alerte sonore locale | 1 | 1€ |
| **LED RGB** | Indicateur d'état (Vert: OK, Rouge: Alerte) | 1 | 1€ |
| **Écran OLED 0.96"** | Affichage local des mesures (Optionnel) | 1 | 4€ |
| **Câbles Jumper** | Connexions | 1 lot | 2€ |
| **Breadboard** | Montage de test | 1 | 3€ |

## 2. Logique de Câblage (Pinout ESP32)

### Capteurs I2C (MAX30102, OLED)
*   **VCC** -> 3.3V
*   **GND** -> GND
*   **SDA** -> GPIO 21
*   **SCL** -> GPIO 22

### Capteur Température (DS18B20)
*   **VCC** -> 3.3V
*   **GND** -> GND
*   **Data** -> GPIO 4 (avec résistance pull-up 4.7kΩ)

### Alertes
*   **Buzzer** -> GPIO 5
*   **LED Rouge** -> GPIO 18
*   **LED Verte** -> GPIO 19

## 3. Recommandations Montage
1.  Souder des headers sur les capteurs si ce n'est pas fait.
2.  Utiliser une alimentation stable (USB ou Batterie LiPo + Régulateur).
3.  Calculer les résistances pour les LEDs (environ 220Ω pour protéger les GPIO).
