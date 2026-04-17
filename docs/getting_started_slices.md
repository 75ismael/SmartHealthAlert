# Guide de Démarrage : Tranches Verticales

Chaque membre doit initialiser sa propre partie selon les spécifications suivantes.

##  Ismael (🔐 Core & Auth)
*   **Django Setup :** Lancer `django-admin startproject core .`.
*   **Modèle User :** Prévoir les champs `phone_number` et `is_medical_staff`.
*   **Docker :** Préparer le `Dockerfile` et le `docker-compose.yml` incluant PostgreSQL.
*   **JWT :** Configurer `djangorestframework-simplejwt`.

## Fall (🛰️ IoT & Data)
*   **Firmware :** Utiliser Arduino IDE ou PlatformIO. Créer `firmware-esp32/src/main.cpp`.
*   **API Ingestion :** Créer l'application Django `measurements` et l'endpoint `POST /api/v1/data/`.
*   **JSON Format :**
```json
{
  "device_id": "string",
  "bpm": "integer",
  "temp": "float",
  "battery": "integer"
}
```

## Mohamed (🚨 Alerts & UX)
*   **React Native :** Lancer `npx create-expo-app mobile-app`.
*   **Dashboard :** Créer les composants `HeartRateWidget` et `AlertBanner`.
*   **Firebase :** Créer le projet sur la console Firebase et récupérer le fichier `google-services.json`.
*   **API Alerts :** Créer l'application Django `alerts` pour gérer la logique des notifications.
