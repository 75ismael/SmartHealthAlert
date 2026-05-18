# 🏥 SmartHealthAlert

> Système IoT de détection de chute et surveillance cardiaque (TinyML).

Projet réalisé en 6 semaines par une équipe de 3 développeurs, sous la supervision de Masa (Jean-Luc).

## 🔗 Liens Rapides
- [📅 Organisation & Planning V3 (3 Membres)](docs/organisation_v3.md)
- [📖 Cahier des Charges](docs/cahier_des_charges.md)
- [🏗️ Architecture](docs/architecture.md)
4. [🛠️ Matériel & Câblage](docs/hardware.md)
5. [📋 User Stories & Fonctionnalités](docs/user_stories.md)

## 🏗️ Structure du Projet
*   `firmware-esp32/` : Code source C++/Arduino pour le microcontrôleur.
*   `backend-django/` : API REST, base de données et logique d'alerte.
*   `mobile-app/` : Application mobile multiplateforme (iOS/Android).
*   `docs/` : Documentation technique et schémas.

## 🚀 Installation Rapide (Preview)

### Backend Django
```bash
cd backend-django
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Mobile React Native
```bash
cd mobile-app
npm install
npx expo start
```

### Firmware ESP32
1. Ouvrir le dossier avec PlatformIO ou l'IDE Arduino.
2. Configurer le WiFi dans `config.h`.
3. Téléverser sur l'ESP32.

## 👥 Équipe & Rôles
*   **Dev 1 :** IoT & Hardware (`firmware-esp32`)
*   **Dev 2 :** Backend & API (`backend-django`)
*   **Dev 3 :** Mobile & UX (`mobile-app`)

---
© 2024 Projet SmartHealthAlert - L3 Informatique

