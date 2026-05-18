# 🛠️ Dossier de Maîtrise d'Œuvre (MOE) — SmartHealthAlert

> **Spécifications Techniques et Rapport de Réalisation**  
> **Institution :** Aix-Marseille Université (AMU) — Licence Informatique (S6)  
> **Date :** 18 Mai 2026  
> **Version :** 1.0 (Validée)

---

## 👥 Acteurs et Rôles

*   **Maîtrise d'Ouvrage (MOA) :** MASSAT Jean-Luc *(Enseignant-Responsable / Client)*
*   **Maîtrise d'Œuvre (MOE) :**
    *   **ISMAEL Ahamada Mmadi** *(Lead Technique / Chef de Projet)*
    *   **FALL Mohamed** *(Expert IoT & Matériel)*
    *   **MAHAMAT NOUR Youssouf** *(Expert Application Mobile & UI/UX)*

---

## 1. 🏗️ Architecture Technique Globale & Technologies

### 1.1 Diagramme Fonctionnel et Flux de Données
Le système SmartHealthAlert est découpé en 4 grands blocs technologiques, adaptables à l'échelle du domicile (individuel) ou de la clinique (multi-patients) :
1.  **Le Bracelet Connecté (IoT) :** Microcontrôleur **ESP32** équipé des capteurs **MAX30102** (rythme cardiaque, oxymétrie) et **MPU6050** (accéléromètre 3 axes). Il capture les constantes physiques et applique le modèle d'intelligence embarquée TinyML pour classifier les mouvements de chute. En clinique, il s'authentifie sur les réseaux Wi-Fi sécurisés de l'établissement (support WPA2/WPA3 d'entreprise).
2.  **La Plateforme Serveur (Backend) :** Framework **Django** et **Django REST Framework (DRF)**. Il gère la logique d'authentification, historise les séries temporelles, analyse les mesures reçues par rapport aux seuils et déclenche les alertes. Il supporte l'association dynamique patient-dispositif-chambre-lit.
3.  **La Base de Données :** **SQLite** pour le développement et **PostgreSQL** pour l'environnement de production, conçue pour indexer efficacement les flux simultanés de plusieurs dizaines de bracelets de patients hospitalisés.
4.  **L'Application Mobile et Station de Surveillance (Frontend) :** Framework **React Native (Expo)** en **TypeScript**. Elle propose deux modes :
    *   *Mode Individuel (Aidant) :* Suivi d'un patient pour le maintien à domicile.
    *   *Mode Centralisé (Clinique) :* Interface de type station infirmière permettant de superviser toutes les chambres d'un service clinique sur un écran unique avec tri par gravité.

### 1.2 Justification des Choix Techniques
*   **ESP32 (C++ / Arduino IDE) :** Offre le Wi-Fi et le Bluetooth intégrés à bas coût, gère les interruptions matérielles externes, est compatible avec les protocoles réseau hospitaliers et exécute des modèles compressés TinyML.
*   **Django REST Framework :** Fournit un ORM robuste permettant une structuration relationnelle souple (Patient, Aidant, Personnel Médical, Chambre, Lit, Alertes), une haute performance et une sécurité intrinsèque forte.
*   **React Native / Expo (TypeScript) :** Assure un développement cross-platform performant pour les applications d'aidants et les tablettes de garde du personnel infirmier.
*   **TinyML (Machine Learning Local) :** La classification locale de la chute garantit l'autonomie d'alerte. Même si le Wi-Fi de l'hôpital est en panne ou en zone blanche, le bracelet détecte l'accident et enclenche un buzzer physique puissant.

---

## 2. 🗄️ Modélisation des Données et Contrats d'API

### 2.1 Schéma de la Base de Données (Concepts de Base)
La base de données relationnelle est articulée autour des concepts suivants :
*   **User / Profile :** Identité sécurisée des aidants et du personnel médical (mot de passe haché par PBKDF2).
*   **Patient :** Personne physique surveillée, reliée à un identifiant unique de bracelet (Adresse MAC) et d'éventuels attributs cliniques (numéro de chambre, numéro de lit) en cas d'hospitalisation.
*   **Metric :** Enregistrements temporels physiologiques (`heart_rate`, `spo2`, `timestamp`) rattachés à un patient.
*   **Threshold :** Seuils d'alertes personnalisés définis par le médecin (`bpm_min`, `bpm_max`, `spo2_min`).
*   **Alert :** Anomalies détectées avec leur niveau (`INFO`, `WARNING`, `CRITICAL`), type (`FALL`, `SOS`, `CARDIO`) et état de résolution.

### 2.2 Contrats d'Échange API (Payloads JSON)

#### A. Envoi des données de capteurs (Bracelet ➡️ Backend)
*   **Route :** `POST /api/metrics/`
*   **En-tête :** `Authorization: Token <Device_Token>`
*   **Payload JSON :**
```json
{
  "device_mac": "AA:BB:CC:DD:EE:FF",
  "heart_rate": 82.5,
  "spo2": 98,
  "fall_detected": false,
  "sos_pressed": false
}
```

#### B. Récupération des alertes actives (Mobile ⬅️ Backend)
*   **Route :** `GET /api/alerts/`
*   **En-tête :** `Authorization: Bearer <JWT_Token>`
*   **Réponse JSON (Tableau d'objets) :**
```json
[
  {
    "id": 142,
    "patient_name": "Jean Dupont",
    "alert_type": "FALL",
    "severity": "CRITICAL",
    "created_at": "2026-05-18T08:41:00Z",
    "is_resolved": false
  }
]
```

---

## 3. 🧠 Intelligence Embarquée (TinyML)

### 3.1 Traitement de l'Accélération (MPU6050)
Pour détecter les chutes sans dépendre de l'orientation physique du bracelet sur le poignet du patient, l'ESP32 calcule en continu la norme du vecteur d'accélération triaxial ($X, Y, Z$) à une fréquence de 50 Hz :

$$A = \sqrt{A_x^2 + A_y^2 + A_z^2}$$

### 3.2 Modèle d'Apprentissage et Décision
1.  **Filtre cinétique brut :** L'ESP32 écoute les accélérations. Si la norme dépasse $3.0g$ (seuil d'impact violent) ou passe sous $0.5g$ (phase de chute libre), la mémoire tampon enregistre une fenêtre temporelle d'accélération de 4 secondes entourant l'impact.
2.  **Machine Learning Embarqué (TinyML) :** Les caractéristiques mathématiques de la fenêtre (variance, valeurs extrêmes, amplitude crête-à-crête) sont injectées dans un modèle d'Arbre de Décision compressé et compilé en C++ via `EloquentTinyML`.
3.  **Performance :** Modèle entraîné en Python sous Scikit-Learn sur un dataset de chutes réelles simulées et de mouvements de contrôle (marcher, courir, s'asseoir). Précision globale de **96%** pour un encombrement mémoire inférieur à 10 Ko en Flash sur l'ESP32.

### 3.3 Veille et Autonomie (Deep Sleep)
L'ESP32 est programmé pour entrer en veille prolongée entre deux transmissions normales de constantes. La broche d'interruption matérielle du MPU6050 (`Wake-on-Motion`) réveille instantanément le microcontrôleur en cas d'accélération brutale suspecte, garantissant une autonomie supérieure à 24 heures pour une batterie LiPo de 500 mAh.

---

## 4. 📅 Planification du Projet (WBS par Sprints)

Le développement est artificé en 3 sprints de 2 semaines en tranches verticales (Vertical Slices) :

### 🏃 Sprint 1 — Fondations & Connexion (Semaines 1 & 2)
*   **Ismael (Lead Tech) :** Initialisation de Django, modélisation de la base de données PostgreSQL, authentification par tokens JWT sécurisés. Labellisation et structuration du dataset d'accélération pour l'IA.
*   **Fall (IoT) :** Programmation des drivers de lecture MAX30102 et MPU6050 sur l'ESP32. Configuration de la pile Wi-Fi pour envoyer un payload JSON brut simulé vers le serveur.
*   **Nour (Mobile) :** Initialisation de React Native + Expo. Création de la navigation et des écrans de Login et d'édition de profil.

### 🏃 Sprint 2 — Intelligence & IA (Semaines 3 & 4)
*   **Ismael (Lead Tech) :** Entraînement et conversion C++ du modèle TinyML de détection de chute, intégration sur l'ESP32. Écriture du moteur de règles et de génération d'alertes côté serveur.
*   **Fall (IoT) :** Optimisation de l'acquisition cardiaque (bruits de signaux), branchement du bouton d'urgence SOS physique et du buzzer d'alarme locale sur l'ESP32.
*   **Nour (Mobile) :** Développement du Dashboard live avec graphiques animés (LiveChart). Intégration de Firebase Cloud Messaging (FCM) pour la réception des notifications push rouges.

### 🏃 Sprint 3 — Intégration, DevOps & Polish (Semaines 5 & 6)
*   **Ismael (Lead Tech) :** Dockerisation de la stack serveur (Django, PostgreSQL, Nginx) avec Docker-Compose. Audit de sécurité des endpoints de l'API REST.
*   **Fall (IoT) :** Conception 3D et impression du boîtier du bracelet. Assemblage, soudure et montage final des composants matériels.
*   **Nour (Mobile) :** Développement de l'écran d'historique avec filtres et de l'interface d'édition des seuils médicaux personnalisés. Optimisations d'accessibilité.

---

## 5. 🧪 Stratégie de Validation et de Tests

*   **Tests d'API Automatises :** Utilisation du framework de test Django (`TestCase`) pour simuler des requêtes HTTP et valider la structure des réponses JSON ainsi que les codes de statut HTTP (200 OK, 400 Bad Request, 403 Forbidden).
*   **Validation IA & Chute :** Réalisation de tests de détection de chute en laboratoire à l'aide d'un mannequin lesté anthropomorphique muni du bracelet IoT. Simulation de chutes et d'activités quotidiennes de contrôle (mouvements brusques mais bénins) pour affiner le modèle TinyML.
*   **Sécurisation :**
    *   Hachage des mots de passe des aidants et médecins en base via un algorithme robuste (PBKDF2).
    *   Validation stricte de la conformité des données transmises par l'API REST pour se prémunir des injections ou des payloads corrompus.

---

## 6. 🚀 Déploiement et DevOps (Docker-Compose)

Le déploiement de la solution sur serveur VPS repose sur une architecture multi-conteneurs Docker orchestrée par `docker-compose.yml` :
*   **Conteneur Web :** Serveur d'application Django desservi par Gunicorn.
*   **Conteneur DB :** Base PostgreSQL persistante stockée sur volume externe sécurisé.
*   **Conteneur Reverse Proxy :** Serveur Nginx exposant l'API sur le port 443 (HTTPS) avec renouvellement automatique de certificats Let's Encrypt SSL.
