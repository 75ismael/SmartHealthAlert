# 🏥 SmartHealthAlert — Système de Santé Connecté

> Plateforme de surveillance médicale en temps réel (BPM/Température) avec alertes automatiques, suivi historique et notifications pour les proches/médecins.

## 🛠 Stack technique

| Couche | Technologies |
|--------|-------------|
| **Mobile** | React Native (Expo) + Redux Toolkit + React Navigation |
| **Backend** | Django + Django REST Framework + JWT + PostgreSQL |
| **IoT (Firmware)** | C++ (Arduino/PlatformIO) + ESP32 |
| **Communication** | REST API + WebSockets / MQTT |

## 📁 Structure du projet

```
smarthealthalert/
├── mobile-app/            # Application React Native (Expo)
│   ├── src/
│   │   ├── components/    # Composants UI (Dashboard, Charts)
│   │   ├── screens/       # Pages (Home, History, Settings, Login)
│   │   ├── store/         # Slices Redux (Data, Auth)
│   │   └── services/      # Appels API Axios
│   └── app.json
│
├── backend-django/        # API Django
│   ├── core/              # Config projet
│   ├── users/             # App Authentification & Profils
│   ├── measurements/      # App Ingestion & Données capteurs
│   ├── alerts/            # App Logique d'alerte & Notifications
│   └── requirements.txt
│
└── firmware-esp32/        # Code source ESP32
    ├── src/
    │   ├── main.cpp       # Logique principale
    │   ├── sensors.h      # Drivers capteurs
    │   └── network.h      # WiFi & API Client
    └── platformio.ini
```

---

# 📅 Répartition des tâches — Tranches verticales (Full-Stack par feature)

## Principe

Chaque membre gère un **bloc fonctionnel complet** (du capteur/back jusqu'au frontend).

| Membre     | Modules (Slice Verticale) | Stack principale |
|------------|----------------------|-------|
| **Ismael** | 🔐 **Auth & Core Hub** : Auth JWT Backend/Front + Setup BDD + Déploiement. | Django + React Native |
| **Fall**   | 🛰️ **IoT Data Flow** : Firmware ESP32 + Ingestion API + Statut capteur en temps réel. | ESP32 + Django API |
| **Mahmat** | 🚨 **Alerts & Visualisation** : Système d'alertes + Push Notif + Historique & Charts. | Django + FCM + React Native |

---

## Sprint 1 — Fondations (2 semaines)

### Semaine 1 : Setup commun

| Jour | Ismael 🔐 | Fall 🛰️ | Mohamed 🚨 |
|------|--------|--------|--------|
| **J1** | 🟢 Structure Django, config, PostgreSQL | 🟢 Setup PlatformIO, Hello World ESP32 | 🟢 `npx create-expo-app`, Navigation |
| **J2** | 🟢 Modèle `User`, Auth JWT setup | 🟢 Test capteur BPM & Température (Local) | 🟢 Design System Mobile (Couleurs, Typo) |
| **J3** | 🟢 Setup Docker-Compose de base | 🟢 Connexion WiFi + Prototype requête POST | 🟢 Composants : Gauge, StatusCard |
| **J4** | 🟢 `seed.py` (patients de test) | 🟢 Formatage JSON des données capteurs | 🟢 Setup Redux Toolkit sur l'App |
| **J5** | ⚡ Merge & Documentation API | ⚡ Merge → Envoi données factices | ⚡ Merge → Test login mobile |

### Semaine 2 : Lancement des Slices

| Jour | Ismael (Auth/User) | Fall (Sensor Ingestion) | Mohamed (UI/Dashboard) |
|------|------------|------------|------------------|
| **J6-7** | Routes Login/Register | Routes POST /api/v1/data/ | Écran Dashboard principal |
| **J8-9** | Page Profil Patient (Mobile) | Logique de bufférisation ESP32 | Intégration stats "live" (mock) |
| **J10** | Test Auth Backend/Mobile ✅ | Test Ingestion OK ✅ | Test UI Dashboard ✅ |

---

## Sprint 2 — Features principales (2 semaines)

| Jour | Ismael (Records) | Fall (Edge Alerts) | Mohamed (Live Feedback) |
|------|-----------|------------|-----------|
| **J1-2** | API Historique (pagination) | Alerte locale (Buzzer/LED) | Graphiques temps réel (Victory) |
| **J3-4** | Filtrage par date/type | Seuil d'urgence hardcodé ESP32 | Intégration data réelle (API Fall) |
| **J5-6** | Export données CSV/PDF | Gestion perte de WiFi (Cache) | Écran de détail par capteur |
| **J7-8** | Backend : Logique Admin/Médecin | Firmware : MaJ OTA (Optionnel) | UI : Gestion des alertes visuelles |
| **J9-10**| Stabilité Database | Test Stress Pipeline | Test Rechargement Live |

---

## Sprint 3 — Alertes & Polish (2 semaines)

| Jour | Ismael (DevOps) | Fall (Hardware) | Mohamed (Alerts/UX) |
|------|-------|-------|-------|
| **J1-3** | Dockerisation finale (Prod) | Montage final (Boîtier propre) | Intégration Firebase Notif |
| **J4-6** | HTTPS / Sécurisation API | Schémas de câblage finaux | Mode hors-ligne & Cache |
| **J7-8** | Scripts de backup | Documentation Hardware | Documentation Mobile |
| **J9-10**| 🔗 **Intégration croisée** — tous ensemble | 🔗 Tests E2E scénario complet | 🔗 Tests E2E scénario complet |

---

## 🔑 Règles de coordination

1. **Propriété du Modèle User** : Ismael gère le modèle User. Si Fall ou Mohamed ont besoin d'un champ (ex: `is_monitored`), ils demandent à Ismael.
2. **Merge Hebdomadaire** : Chaque vendredi soir, on fusionne sur `main`. On ne part pas en weekend avec du code qui casse.
3. **Contrat d'API** : Fall et Mohamed doivent valider avec Ismael chaque changement de format du JSON.
