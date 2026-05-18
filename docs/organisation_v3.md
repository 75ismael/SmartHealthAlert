# 🏥 SmartHealthAlert — Organisation du Projet (V3)

> Système IoT de détection de chute et surveillance cardiaque.  
> **Durée :** 6 Semaines (1er Mai - 15 Juin 2026)  
> **Équipe :** 3 Membres (Ismael, Fall, Nour)  
> **Chargé de projet :** Massa (Jean-Luc)

##  Stack technique (Cahier des Charges)

| Couche | Technologies |
|--------|-------------|
| **Matériel (IoT)** | ESP32 + MAX30102 + MPU6050 |
| **Intelligence** | TinyML (Détection de chute) |
| **Backend** | Django + PostgreSQL |
| **Mobile** | React Native (Expo) + FCM (Notifications) |

---

# 📅 Planning sur 6 Semaines (Vertical Slices)

## Sprint 1 — Fondations & Connexion (Semaines 1 & 2)

| Membre            | Semaine 1 (Setup) | Semaine 2 (Connectivité) |
|-------------------|-------------------|--------------------------|
| **Ismael (Lead)** | Structure Django + Auth JWT | Modèle TinyML (Collecte & Training) |
| **Fall (IoT)**    | Setup ESP32 + Drivers capteurs | Envoi des données JSON vers Django |
| **Nour (Mobile)** | Setup React Native + Navigation | Écrans de Login & Profil |

**Objectif fin Semaine 2 :** L'ESP32 envoie des données, le Back les reçoit, et le Mobile peut se connecter.

---

## Sprint 2 — Features & IA (Semaines 3 & 4)

| Membre | Semaine 3 (Core) | Semaine 4 (Intégration) |
|--------|------------------|-------------------------|
| **Ismael (Lead)** | Intégration TinyML sur ESP32 | Logique d'analyse des alertes (Back) |
| **Fall (IoT)** | Optimisation lecture (BPM/Accélo) | Alerte locale (Buzzer/LED) |
| **Mahmat (Mobile)** | Dashboard & Graphiques Live | Intégration Firebase Notif (FCM) |

**Objectif fin Semaine 4 :** La chute est détectée par l'IA, l'alerte remonte au mobile en temps réel.

---

## Sprint 3 — Finalisation & Tests (Semaines 5 & 6)

| Membre | Semaine 5 (Polish) | Semaine 6 (Livrables) |
|--------|-------------------|-----------------------|
| **Ismael (Lead)** | Docker-Compose + Sécurité API | Rapport final & Documentation IA |
| **Fall (IoT)** | Montage final (Boîtier) | Schémas de câblage & Code final |
| **Mahmat (Mobile)** | Historique & Filtres de données | Manuel utilisateur & APK Final |

**Objectif fin Semaine 6 :** Prototype complet prêt pour la démo finale.

---

## 🔑 Règles de coordination (Ismael)

1. **Validation** : Ismael valide chaque Merge Request sur `main`.
2. **Reporting** : 0n doit faire des point quotidien de 10 min pour Masa 
   (Jean-Luc) 
   sur 
   l'avancement du cahier des charges.
3. **Contrat d'API** : Fall et Mahmat doivent valider le format des données avec Ismael avant de coder.

---

## 👥 Membres

- **Ismael** : Lead Technique (Boss)
- **Fall** : Expert IoT
- **Mahmat/Mohamed** : Expert Mobile & UX
