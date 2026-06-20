# 🧪 SmartHealthAlert -- Documentation du Jeu de Tests

Ce document décrit le jeu de tests automatisés (tests d'intégration et unitaires) développé pour valider le bon fonctionnement du système **SmartHealthAlert** avant sa livraison finale.

Le fichier de code source contenant la suite de tests est localisé dans :
📂 [backend-django/health_api/tests.py](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/backend-django/health_api/tests.py)

---

## 🚀 Comment lancer les tests sur votre machine

Pour exécuter la suite de tests et afficher les résultats dans votre terminal, suivez ces étapes :

1. Ouvrez votre terminal et déplacez-vous dans le répertoire du backend Django :
   ```bash
   cd backend-django
   ```
2. Lancez le lanceur de test de Django en utilisant l'environnement virtuel du projet :
   ```bash
   ./venv/bin/python manage.py test
   ```

---

## 📋 Détail du Jeu de Tests (9 tests unitaires et d'intégration)

### 1. Inscription autonome des Encadrants (`test_register_caregiver`)
* **Objectif (REC-01) :** Vérifier que les soignants et aidants peuvent s'inscrire en créant leur profil d'accès.
* **Vérifications :** 
  * Code retour HTTP `201 CREATED`.
  * Présence d'un secret TOTP unique (`totp_secret`) généré pour la validation double facteur.
  * Persistance effective de l'utilisateur en base de données.

### 2. Validation 2FA/TOTP Réussie (`test_verify_totp`)
* **Objectif (REC-00) :** S'assurer que le système valide les codes de double authentification à usage unique (MFA).
* **Vérifications :**
  * Génération d'un code TOTP valide à l'aide de la clé secrète via la bibliothèque `pyotp`.
  * Envoi du code sur `/api/verify-2fa/` et réception d'un code HTTP `200 OK`.
  * Vérification de la présence des tokens JWT (`access` et `refresh`) indispensables pour s'authentifier par la suite.

### 3. Blocage de Sécurité TOTP Invalide (`test_verify_totp_invalid_code`)
* **Objectif (Sécurité) :** Garantir qu'un attaquant saisissant un code 2FA erroné est bloqué.
* **Vérifications :**
  * Envoi d'un jeton invalide (`000000`).
  * Rejet immédiat par le serveur avec un code HTTP `401 UNAUTHORIZED`.

### 4. Création de Patient et Appairage du Matériel (`test_create_patient_with_device`)
* **Objectif (REC-02 & REC-03) :** Simuler le parcours du soignant créant le dossier d'un patient et y liant l'adresse MAC du bracelet ESP32.
* **Vérifications :**
  * Authentification par token JWT `Bearer` dans les en-têtes de la requête.
  * Création du patient via `/api/patients/` et création automatique de l'objet physique `Device` correspondant.
  * Vérification du lien de supervision bidirectionnel (Patient $\leftrightarrow$ Bracelet et Patient $\leftrightarrow$ Encadrant).

### 5. Rejet de Collision d'Adresse MAC (`test_mac_address_uniqueness_conflict`)
* **Objectif (REC-03) :** S'assurer qu'un bracelet connecté (ESP32) ne peut pas être attribué à deux patients différents à la fois.
* **Vérifications :**
  * Liaison d'une adresse MAC à un premier patient (succès `201 CREATED`).
  * Tentative d'affectation de la même adresse MAC à un second patient.
  * Rejet immédiat par le serveur avec un code HTTP `400 BAD REQUEST` contenant un message d'erreur explicite.

### 6. Modification Dynamique des Seuils Cliniques (`test_update_patient_thresholds`)
* **Objectif (REC-05) :** Vérifier que les seuils physiologiques ($BPM$ min/max, $SpO_2$ min) peuvent être mis à jour à tout moment par l'encadrant et appliqués en temps réel.
* **Vérifications :**
  * Requête de type `PATCH` sur l'endpoint du patient ciblé.
  * Validation du code retour HTTP `200 OK`.
  * Re-consultation de la base de données pour valider que les nouveaux seuils sont persistés.

### 7. Moteur de Règles Cliniques et Déclenchement d'Alertes (`test_post_metrics_and_rules_trigger`)
* **Objectif (REC-04, REC-07, REC-08 & REC-09) :** Simuler l'envoi de trames de données de santé (BPM et SpO2) et s'assurer que le moteur de règles évalue correctement les seuils pour lever les alertes.
* **Vérifications :**
  * **Cas Nominal :** Envoi d'un rythme de 75 BPM et SpO2 à 98% (aucune alerte générée en BDD).
  * **Cas Critique :** Envoi d'un rythme cardiaque bas (45 BPM - Bradycardie), d'une saturation critique (90% - Hypoxie) et d'un choc physique (`fall_detected: true`).
  * **Résultat :** Le backend génère automatiquement 3 instances d'alertes distinctes (`BRADYCARDIE` avec gravité `WARNING`, `HYPOXIE` avec gravité `CRITICAL`, et `CHUTE` avec gravité `CRITICAL`) dans la base de données.

### 8. Alerte Tachycardie et SOS Bouton Urgence (`test_tachycardie_and_sos_alerts`)
* **Objectif (REC-07 & REC-10) :** Valider l'évaluation du rythme cardiaque haut et la réception d'une alerte déclenchée manuellement par le patient via le bouton SOS du bracelet.
* **Vérifications :**
  * Envoi d'une fréquence cardiaque élevée (125 BPM) et du drapeau de détresse manuel (`sos_pressed: true`).
  * Vérification de la création d'une alerte `TACHYCARDIE` (gravité `WARNING`) et d'une alerte `SOS` (gravité `CRITICAL`).

### 9. Détection de Perte de Signal par le Watchdog (`test_watchdog_detects_loss_of_signal`)
* **Objectif (REC-12) :** Garantir que le script du Watchdog détecte un bracelet inactif (aucun signal pendant plus de 30 secondes) et notifie les aidants.
* **Vérifications :**
  * Insertion d'une métrique datant de plus de 45 secondes pour un patient actif.
  * Validation de la logique de calcul de différence temporelle du watchdog.
  * Vérification de la création automatique d'une alerte `DECONNEXION` avec gravité `CRITICAL` pour les encadrants liés.

---

## 📊 Résultat d'Exécution (Console)

Voici le compte rendu d'exécution obtenu après le lancement des tests d'intégration dans l'environnement virtuel du projet :

```text
Found 9 test(s).
Creating test database for alias 'default'...
Fichier de credentials Firebase introuvable. Les Push Notifications seront désactivées.
System check identified no issues (0 silenced).
.........
----------------------------------------------------------------------
Ran 9 tests in 0.941s

OK
Destroying test database for alias 'default'...
```
La suite complète est entièrement valide.
