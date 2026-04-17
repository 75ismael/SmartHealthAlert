# SmartHealthAlert 🏥

Système intelligent d'alerte de santé connectée. Ce projet permet de surveiller en temps réel les constantes vitales (BPM, Température) via un boîtier ESP32, de les stocker sur un serveur Django et de les visualiser sur une application mobile React Native avec un système d'alerte.

## 📖 Sommaire
1. [Architecture du Système](docs/architecture.md)
2. [Matériel & Câblage](docs/hardware.md)
3. [User Stories & Fonctionnalités](docs/user_stories.md)
4. [Suivi des Tâches](file:///Users/ismaelahamada/.gemini/antigravity/brain/aa40c684-a5cb-43a1-ba27-46f5c24e8cbb/task.md)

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

