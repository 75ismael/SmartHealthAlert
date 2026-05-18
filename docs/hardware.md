# Liste du Matériel (BOM) & Câblage

## 1. Liste des Composants
| Composant | Utilité | Quantité | Prix Approx. |
| :--- | :--- |:--------:|:------------:|
| **ESP32 DevKit V1** | Microcontrôleur (Cœur du système) |  1/pers  |    1,99€     |
| **MAX30102** | Capteur de Rythme cardiaque et SpO2 |  1/pers  |     2,5€     |
| **MPU6050** | Accéléromètre/Gyro (Essentiel pour Détection Chute) | 1/pers |      4€      |
| **Buzzer Actif** | Alerte sonore locale |  1/pers  |      1€      |
| **LED RGB** | Indicateur d'état (Vert: OK, Rouge: Alerte) |    1     |      1€      |
| **Câbles Jumper** | Connexions |  1 lot   |      2€      |
| **Breadboard** | Montage de test |    1     |      3€      |

## 2. Logique de Câblage (Pinout ESP32)

### Capteurs I2C (MAX30102, MPU6050, OLED)
*   **VCC** -> 3.3V
*   **GND** -> GND
*   **SDA** -> GPIO 21 (Bus I2C partagé)
*   **SCL** -> GPIO 22 (Bus I2C partagé)



### Alertes & Indicateurs
*   **Buzzer** -> GPIO 5
*   **LED Rouge** -> GPIO 18
*   **LED Verte** -> GPIO 19
*   **LED Bleue** -> GPIO 23 (Optionnel)

## 3. Recommandations Montage
1.  **I2C** : Comme on aura plusieurs périphériques sur le bus I2C, vérifiez 
    qu'ils ont des adresses différentes (c'est le cas par défaut pour MAX30102 et MPU6050).
2.  **Soudure** : Le capteurs MPU est sensibles, évitez de trop chauffer les 
    pastilles.
3.  **Alimentation** : Le MAX30102 peut être gourmand lors de l'allumage des LEDs IR, assurez-vous que le 3.3V de l'ESP32 est stable.
