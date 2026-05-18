# 📑 Projet SmartHealthAlert — Rapport de Synthèse Finale

Ce document résume l'ensemble des travaux réalisés pour le système de surveillance de santé connectée. Il peut servir de base pour votre rapport de projet ou votre présentation orale.

---

## 1. Vision du Projet
**SmartHealthAlert** est une solution IoT Full-Stack dédiée à la surveillance des personnes fragiles. Elle combine des capteurs biométriques, un traitement intelligent des données et une interface mobile de haute précision pour prévenir les chutes et les accidents cardiaques.

---

## 2. Architecture Technique

### 📱 Application Mobile (Frontend)
- **Framework** : React Native / Expo (Router v3).
- **Design** : Interface ultra-premium (Dark Mode) inspirée des standards médicaux (Apple Health).
- **Fonctionnalités clés** :
    - **Dashboard Live** : Affichage dynamique du Rythme Cardiaque et de la SpO2.
    - **Moniteur ECG/PPG** : Graphique de forme d'onde en temps réel.
    - **Analytique** : Graphiques hebdomadaires (HRV, Activité, Calories).
    - **Mode Démonstration** : Boutons de simulation pour présenter le projet sans matériel.
    - **Gestion de compte** : Login/Register avec rôles (Patient/Proche).

### ⚙️ Serveur & API (Backend)
- **Framework** : Django / Django REST Framework (DRF).
- **Base de données** : SQLite (optimisé pour le développement).
- **Fonctionnalités clés** :
    - **API REST sécurisée** : Utilisation de **Token Authentication**.
    - **Gestion des CORS** : Configuration pour permettre la communication mobile/web.
    - **Script de Nettoyage** : Commande `cleanup_health_data` pour éviter la saturation de la base.
    - **Seeding** : Script d'injection de données pour tests immédiats.

### 🛰️ Matériel & Firmware (IoT)
- **Cœur** : Microcontrôleur **ESP32** (WiFi + Dual Core).
- **Capteurs** : 
    - **MAX30102** : Oxymètre et Cardiofréquencemètre.
    - **MPU6050** : Accéléromètre 6 axes pour la détection de chute.
- **Fonctionnalités clés** :
    - **Algorithme de chute** : Détection par calcul de la force G résultante.
    - **Lissage des données** : Calcul de moyenne glissante pour stabiliser le rythme cardiaque.
    - **Transmission HTTP** : Envoi direct au backend via WiFi.

---

## 3. Problématiques Résolues

| Problème | Solution Apportée |
| :--- | :--- |
| **Sécurité des données** | Mise en place de Tokens uniques par utilisateur/appareil. |
| **Saturation de la base** | Création d'un script de rétention (suppression auto des vieux points). |
| **Latence d'affichage** | Système de polling intelligent avec context global (React Context). |
| **Stabilité du signal** | Filtrage logiciel des bruits parasites du capteur MAX30102. |

---

## 4. Livrables Inclus dans le Dépôt
1.  📂 `mobile-app/` : Code source complet de l'application.
2.  📂 `backend-django/` : Serveur API et base de données.
3.  📂 `firmware-esp32/` : Code C++ pour l'ESP32.
4.  📂 `docs/` : Guide de câblage, Roadmap et Schémas.

---

## 5. Perspectives Futures
- **Intégration de l'IA (TinyML)** : Reconnaissance gestuelle avancée sur l'ESP32.
- **Notifications Push** : Alertes instantanées via Firebase Cloud Messaging.
- **Support Multi-Capteurs** : Ajout d'un module ECG (AD8232) et de capteurs de température corporelle.

---
**Développé avec soin par Antigravity pour SmartHealthAlert.**
