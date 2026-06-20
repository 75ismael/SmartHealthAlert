# 🏥 SmartHealthAlert — Système IoT de Télésurveillance & Sécurité Médicale

[![React Native](https://img.shields.io/badge/React%20Native-Expo-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![Django](https://img.shields.io/badge/Django-DRF-092E20?logo=django&logoColor=white)](https://www.djangoproject.com)
[![ESP32](https://img.shields.io/badge/ESP32-WiFi%20%2F%20C%2B%2B-red?logo=espressif&logoColor=white)](https://www.espressif.com)
[![License](https://img.shields.io/badge/License-Academic-blue.svg)](#)

**SmartHealthAlert** est une solution IoT Full-Stack académique conçue pour la surveillance de constantes physiologiques et la détection d'accidents (chutes) chez les personnes vulnérables (maintien à domicile, EHPAD, gériatrie). 

L'architecture repose sur une **administration déléguée** : le patient est déchargé de toute configuration technique. L'enrôlement, la configuration des seuils cliniques individuels, et l'appairage matériel s'effectuent de manière centralisée et sécurisée par les aidants ou médecins depuis leur terminal mobile.

---

## 🔗 Liens et Livrables Principaux
*   📖 **Rapport de Projet Final (LaTeX) :** [rapport_complet.tex](rapport_complet.tex)
*   📖 **Guide d'Utilisation Clinique :** [GUIDE_UTILISATION.md](GUIDE_UTILISATION.md)
*   🧪 **Documentation du Jeu de Tests :** [TESTS.md](TESTS.md)
*   📅 **Planning & Organisation Scrum :** [docs/organisation_v3.md](docs/organisation_v3.md)

---

## 🏗️ Architecture Globale & Technologies

Le projet s'articule autour de trois briques logicielles et matérielles interconnectées :

```mermaid
graph LR
    ESP32[ESP32 Wearable] -- "HTTP POST (JSON + Wi-Fi)" --> Django[Django REST API]
    Django -- "JWT / HTTPS" --> Mobile[App Mobile Expo]
    Mobile -- "Gestion & Seuils" --> Django
```

### ⌚ 1. Bracelet Connecté (Firmware ESP32)
*   **Capteur MAX30102 :** Cardiofréquencemètre et oxymètre de pouls (fréquence cardiaque moyenne glissante, SpO2).
*   **Capteur MPU6050 :** Accéléromètre 3 axes mesurant l'accélération vectorielle résultante $A = \sqrt{A_x^2 + A_y^2 + A_z^2}$.
*   **Algorithme de Chute :** Alerte instantanée si l'accélération dépasse un seuil d'impact physique ($A > 2.5g$).
*   **Transmission :** Envoi asynchrone des données de santé par requêtes HTTP POST chiffrées en JSON.

### ⚙️ 2. Serveur de Supervision (Backend Django)
*   **API REST :** Django REST Framework (DRF) sécurisé avec authentification par Token JWT.
*   **Sécurité 2FA :** Validation obligatoire de la connexion via double authentification TOTP (RFC 6238 via la lib `pyotp`).
*   **Moteur de Règles Cliniques :** Évaluation dynamique des constantes reçues par rapport aux limites personnalisées du patient. Génération automatique d'alertes (`BRADYCARDIE`, `TACHYCARDIE`, `HYPOXIE`, `CHUTE`, `SOS`).
*   **Watchdog de Signal (Loss of Signal) :** Script autonome vérifiant périodiquement (toutes les 10s) la présence active des bracelets (alerte de déconnexion si inactivité $> 30\text{s}$).

### 📱 3. Application Mobile (Frontend React Native)
*   **Framework :** Expo SDK 54 avec Expo Router (File-based Routing).
*   **UI/UX Premium :** Design sombre haut de gamme inspiré d'Apple Health, utilisant des cartes en transparence (Glassmorphism), animations cardiaques et tracés graphiques ECG fluides.
*   **Fonctionnalités :** Inscription, validation 2FA, gestion/suppression des dossiers patients, configuration dynamique des seuils d'alerte, et journal d'acquittement des alarmes (`LEVEE` ➔ `EN COURS` ➔ `RESOLUE`).

---

## 📁 Structure du Répertoire

```text
📂 smarthealthalert/
├── 📂 backend-django/       # API REST Django, Modèles, Watchdog et Tests
│   ├── 📂 health_api/       # Application principale (Vues, Modèles, Sérialiseurs)
│   └── 📂 smarthealth_backend/ # Configuration globale du serveur
├── 📂 mobile-app/           # Code source de l'application React Native (Expo)
│   ├── 📂 app/              # Écrans et navigation de l'application
│   └── 📂 components/       # Composants graphiques réutilisables (GlassCard, etc.)
├── 📂 firmware-esp32/       # Code source C++ (Arduino/PlatformIO) pour le bracelet
├── 📂 docs/                 # Schémas de câblage, roadmap et diagrammes
├── 📄 TESTS.md              # Protocole de test et résultats d'exécution
├── 📄 GUIDE_UTILISATION.md  # Guide de prise en main clinique pour les soignants
└── 📄 rapport_complet.tex   # Rapport académique final en LaTeX
```

---

## 🚀 Installation & Exécution rapide

### Prémices : Récupérer le code
Assurez-vous de posséder Git et Node.js installés, puis clonez le dépôt.

### 1. Démarrer le Serveur Django (Backend)
1. Déplacez-vous dans le dossier backend :
   ```bash
   cd backend-django
   ```
2. Créez un environnement virtuel Python et activez-le :
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # Sur Windows : venv\Scripts\activate
   ```
3. Installez les paquets requis :
   ```bash
   pip install django djangorestframework django-cors-headers djangorestframework-simplejwt pyotp firebase-admin
   ```
4. Appliquez les migrations de la base de données :
   ```bash
   python manage.py migrate
   ```
5. Lancez le serveur de développement :
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```

---

### 2. Démarrer l'Application Mobile (React Native / Expo)
1. Déplacez-vous dans le dossier de l'application mobile :
   ```bash
   cd mobile-app
   ```
2. Installez les dépendances Node :
   ```bash
   npm install
   ```
3. Démarrez le serveur de développement Expo :
   ```bash
   npm run ios      # Pour ouvrir sur le simulateur iOS (Mac requis)
   # ou
   npm run android  # Pour ouvrir sur l'émulateur Android
   # ou
   npx expo start   # Pour scanner le QR code avec votre téléphone (Expo Go)
   ```

---

### 3. Configurer et téléverser sur l'ESP32
1. Ouvrez le fichier **[firmware.ino](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/firmware-esp32/firmware.ino)** avec l'IDE Arduino.
2. Modifiez les identifiants Wi-Fi et l'adresse IP de votre serveur Django :
   ```cpp
   const char* ssid = "Nom_De_Votre_Wifi";
   const char* pass = "Mot_De_Passe_Wifi";
   const char* serverUrl = "http://<IP_DU_SERVEUR>:8000/api/metrics/";
   ```
3. Câblez vos capteurs sur l'ESP32 selon le schéma suivant :
   * **MAX30102 & MPU6050 :** Connecter en parallèle sur le bus I2C (SDA ➔ GPIO 21, SCL ➔ GPIO 22). Alimentation en 3.3V.
   * **Bouton SOS :** Relier une borne sur le GPIO 4 et l'autre à la masse (GND).
4. Compilez et téléversez sur votre carte ESP32.

---

## 🧪 Validation & Suite de Tests Automatisés

Le système est livré avec une suite complète de **9 tests unitaires et d'intégration** validant la robustesse du backend face aux contraintes cliniques et de sécurité.

Pour exécuter la suite de tests, exécutez la commande suivante depuis le répertoire `backend-django` :
```bash
./venv/bin/python manage.py test
```

### Scénarios de tests validés :
1.  **`test_register_caregiver` :** Validation de l'enrôlement et création de compte encadrant.
2.  **`test_verify_totp` :** Validation du protocole d'authentification double facteur (2FA TOTP).
3.  **`test_verify_totp_invalid_code` :** Blocage de sécurité en cas de code TOTP erroné.
4.  **`test_create_patient_with_device` :** Validation de la liaison unique Patient ➔ MAC.
5.  **`test_mac_address_uniqueness_conflict` :** Rejet si une adresse MAC est affectée à deux patients.
6.  **`test_update_patient_thresholds` :** Mise à jour en temps réel des limites physiologiques.
7.  **`test_post_metrics_and_rules_trigger` :** Vérification du moteur de règles cliniques (Bradycardie, Hypoxie, Chutes).
8.  **`test_tachycardie_and_sos_alerts` :** Évaluation des cas de Tachycardie et activation manuelle du bouton SOS.
9.  **`test_watchdog_detects_loss_of_signal` :** Lancement d'alerte `DECONNEXION` si le bracelet cesse d'émettre pendant plus de 30s.

---

## 📅 Perspectives & Évolutions
1.  **Edge AI (IA TinyML) :** Remplacer le seuil d'accélération simple par un classifieur TinyML (arbre de décision embarqué filtré par un filtre Butterworth passe-bas) pour rejeter les faux positifs (gestes brusques du quotidien).
2.  **Notifications Push Natives :** Finalisation de l'intégration Firebase Cloud Messaging (FCM) sur les terminaux mobiles.
3.  **Matériel enrichi :** Ajout d'une sonde de température corporelle et d'un capteur ECG (AD8232).

---

## 👥 Équipe Projet
*   **ISMAEL Ahamada Mmadi** 
*   **FALL Mohamed** — 
*   **MAHAMAT NOUR Youssouf** 

*Supervisé par :* **MASSAT Jean-Luc**
