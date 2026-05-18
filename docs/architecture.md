# Architecture Technique - SmartHealthAlert

## 1. Schéma Global du Système

```mermaid
graph TD
    subgraph "Couche IoT (Patient)"
        A[Capteur BPM/Temp] --> B[ESP32]
        B -- "JSON via HTTP/MQTT" --> C[Backend Django]
    end

    subgraph "Couche Serveur (Cloud/Local)"
        C -- "Stockage" --> D[(Base de Données)]
        C -- "Notifications Push" --> E[Firebase FCM]
    end

    subgraph "Couche Mobile (Utilisateur)"
        F[App React Native] -- "Requêtes API" --> C
        E -- "Alertes" --> F
        F -- "Visualisation" --> G[Dashboard Dash]
    end
```

## 2. Diagramme de Séquence (Alerte Critique)

```mermaid
sequenceDiagram
    participant S as Capteur
    participant E as ESP32
    participant B as Backend (Django)
    participant M as Mobile (React Native)

    S->>E: Mesure BPM > 100
    E->>E: Alerte Locale (Buzzer)
    E->>B: POST /api/measurements/ (Critical: True)
    B->>B: Enregistrement en Base
    B->>B: Déclenchement Alert Logic
    B->>M: Push Notification (Firebase)
    M-->>M: Affichage Popup "Urgence"
    M->>B: GET /api/measurements/history/
    B-->>M: Envoi historique pour diagnostic
```


## 3. Contrat d'Interface (JSON)

### Envoi de donnée (ESP32 -> Backend)
**Endpoint :** `POST /api/v1/sensors/data/`
**Body :**
```json
{
    "device_id": "ESP32-STATION-01",
    "timestamp": "2024-04-17T18:30:00Z",
    "sensors": [
        {
            "type": "heartrate",
            "value": 78,
            "unit": "bpm"
        },
        {
            "type": "temperature",
            "value": 36.6,
            "unit": "celsius"
        }
    ],
    "status": "normal"
}
```
