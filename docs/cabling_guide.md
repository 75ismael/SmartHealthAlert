# 🔌 Guide de Câblage — SmartHealthAlert

Ce guide vous aide à connecter les capteurs **MAX30102** et **MPU6050** à votre **ESP32**. Les deux capteurs utilisent le protocole **I2C**, ce qui simplifie énormément le câblage car ils partagent les mêmes broches de données.

---

## 🛠️ Schéma de Connexion

| Composant | Broche Capteur | Broche ESP32 | Couleur (Suggérée) |
| :--- | :--- | :--- | :--- |
| **Tous les modules** | **GND** | **GND** | Noir |
| **Tous les modules** | **VCC / VIN** | **3V3** | Rouge |
| **MAX30102** | **SDA** | **GPIO 21** | Jaune |
| **MAX30102** | **SCL** | **GPIO 22** | Vert |
| **MPU6050** | **SDA** | **GPIO 21** | Jaune |
| **MPU6050** | **SCL** | **GPIO 22** | Vert |

> [!IMPORTANT]
> Comme l'ESP32 utilise du 3.3V, assurez-vous que vos capteurs sont bien alimentés via la broche **3V3** et non 5V pour éviter d'endommager les entrées/sorties.

---

## 📍 Pinout des Capteurs

### 1. MAX30102 (Rythme Cardiaque & SpO2)
- **VIN** : Alimentation (3.3V)
- **SDA** : Données I2C
- **SCL** : Horloge I2C
- **GND** : Masse
- *Note : Certaines versions ont une broche INT (Interruption), vous pouvez la laisser déconnectée pour ce projet.*

### 2. MPU6050 (Accéléromètre & Gyroscope)
- **VCC** : Alimentation (3.3V)
- **GND** : Masse
- **SCL** : Horloge I2C
- **SDA** : Données I2C
- **AD0** : Laisser vide (Définit l'adresse I2C)
- **INT** : Laisser vide

---

## 🧪 Test du Câblage
1.  Branchez votre ESP32 à votre ordinateur.
2.  Dans l'IDE Arduino, ouvrez le **Scanner I2C** (disponible dans les exemples Wire).
3.  Vous devriez voir deux adresses apparaître sur le moniteur série :
    *   `0x57` (ou `0x3C`) pour le MAX30102.
    *   `0x68` pour le MPU6050.
4.  Si vous voyez ces deux adresses, votre câblage est parfait !

---

## 💡 Conseil Pro
Utilisez des fils de couleurs différentes pour le **SDA** et le **SCL** afin de ne pas les inverser. Si le scanner I2C ne trouve rien, essayez d'inverser SDA et SCL, c'est l'erreur la plus fréquente.
