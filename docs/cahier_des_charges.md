# CAHIER DES CHARGES FONCTIONNEL ET TECHNIQUE
## Projet : SmartHealthAlert - Système IoT de Sécurité et de Télésurveillance Médicale

**Date de rédaction :** 6 Mai 2026 (Mise à jour v2.0)  
**Commanditaire / Établissement :** Aix-Marseille Université (AMU) - Licence Informatique  
**Équipe de Développement :** 
- MASSAT Jean-Luc 
- ISMAEL Ahamada Mmadi 
- FALL Mohamed 
- MAHAMAT NOUR Youssouf 

---

## 1. PRÉSENTATION DU PROJET ET CONTEXTE

### 1.1. Contexte et Problématique
Le suivi et la sécurité des patients fragiles posent des défis sanitaires majeurs dans deux configurations clés :
*   **Le maintien à domicile :** L'isolement augmente le temps de prise en charge lors d'accidents domestiques (chutes) ou d'anomalies cardiorespiratoires silencieuses (tachycardies, hypoxies), provoquant de graves complications.
*   **Le milieu clinique ou hospitalier (SSR, EHPAD, gériatrie) :** La surcharge chronique du personnel soignant ne permet pas une surveillance continue de toutes les chambres, retardant la détection des chutes hors des périodes de rondes cliniques.

Les solutions actuelles du marché sont souvent très coûteuses, intrusives (caméras en chambre) ou exigent une action consciente du patient (bouton d'alarme manuel après un évanouissement).

### 1.2. Objectif du Projet
Le projet **SmartHealthAlert** a pour ambition de concevoir, développer et déployer un écosystème technologique *Low-Cost* et autonome de télésurveillance médicale. L'objectif est de fournir un système capable de détecter passivement les anomalies vitales et les chutes, et d'alerter activement les soignants (en clinique) ou les aidants familiaux (à domicile) en temps réel.

### 1.3. Public Cible (Personas)
- **Utilisateur Primaire (Le Patient ou Résident Hospitalisé) :** Personne âgée, fragile ou en convalescence en chambre clinique. Il doit porter le bracelet sans avoir à interagir avec des interfaces complexes.
- **Utilisateur Secondaire (L'Aidant / Le Personnel Soignant) :** Aidant de confiance à domicile ou soignant de garde dans un service hospitalier, nécessitant de suivre l'état clinique et de recevoir des alertes instantanées.
- **Utilisateur Tertiaire (Professionnel de santé) :** Médecin hospitalier ou médecin traitant ayant besoin d'accéder à l'historique des constantes vitales pour adapter les traitements thérapeutiques.

---

## 2. SPÉCIFICATIONS FONCTIONNELLES DÉTAILLÉES

Le système est divisé en trois pôles majeurs. Chaque pôle possède des responsabilités strictes.

### 2.1. Module Matériel (IoT - Bracelet ESP32)
Le bracelet est le composant de collecte de données.
* **F-IOT-01 : Acquisition Cardiaque continue.** Le capteur MAX30102 doit mesurer la fréquence cardiaque (BPM) avec une marge d'erreur inférieure à 5%.
* **F-IOT-02 : Oxymétrie (SpO2).** Le capteur MAX30102 doit mesurer la saturation en oxygène dans le sang de manière continue.
* **F-IOT-03 : Détection de Chute par seuil cinétique.** Le MPU6050 (accéléromètre/gyroscope) doit identifier les accélérations brutales suivies d'une immobilité, caractérisant une chute.
* **F-IOT-04 : Bouton d'Urgence Manuel.** Un bouton poussoir physique permettant au patient de déclencher une alerte instantanée de niveau "CRITIQUE".
* **F-IOT-05 : Communication Réseau.** Le microcontrôleur ESP32 doit se connecter au réseau Wi-Fi local ou hospitalier sécurisé (support des protocoles d'entreprise) et transmettre un payload JSON contenant les données vitales au serveur toutes les 5 minutes (ou instantanément en cas d'alerte).
* **F-IOT-06 : Mode Basse Consommation (Deep Sleep).** Le bracelet doit optimiser sa batterie en se mettant en veille entre deux envois réguliers.

### 2.2. Plateforme Serveur (Backend - Django & DRF)
Le serveur est le "cerveau" analytique du système.
* **F-BND-01 : Gestion des Profils Utilisateurs.** Création, modification et suppression des comptes Patients, Aidants et Soignants avec un système d'authentification sécurisé (Token JWT).
* **F-BND-02 : Stockage des séries temporelles.** Enregistrement horodaté de toutes les métriques reçues (BPM, SpO2) pour chaque appareil enregistré, indexé pour supporter le multi-patients.
* **F-BND-03 : Moteur de Règles et d'Alertes.** Logique métier analysant chaque nouvelle métrique. Si une valeur dépasse les seuils définis, le serveur génère une entrée d'Alerte avec un niveau de criticité (INFO, WARNING, CRITICAL).
* **F-BND-04 : Configuration des Seuils de Tolérance.** Possibilité d'assigner à chaque patient des limites personnalisées (ex: BPM Min=50, Max=100, SpO2 Min=92%).
* **F-BND-05 : API RESTful Documentée.** Exposition des points d'accès (Endpoints) pour permettre à l'application mobile et à la station de garde soignante de consommer les données.
* **F-BND-06 : Service de Notification Push.** Intégration avec Firebase (FCM) pour pousser les alertes critiques vers les smartphones des aidants ou les stations infirmières.

### 2.3. Application Mobile et Station Clinique (Frontend - React Native)
L'application est le centre de contrôle pour les aidants et les soignants.
* **F-MOB-01 : Authentification et Sécurité.** Écran de connexion sécurisé garantissant la confidentialité des données médicales.
* **F-MOB-02 : Dashboard Temps Réel.** Écran d'accueil affichant le statut du bracelet (connecté, batterie) et la toute dernière mesure vitale. En mode clinique, il affiche une grille multi-chambres/multi-patients triée par ordre d'urgence.
* **F-MOB-03 : Visualisation Analytique (Graphiques).** Interface permettant d'afficher des courbes d'évolution du rythme cardiaque et de l'oxygène sur les dernières 24 heures ou la semaine.
* **F-MOB-04 : Réception des Alertes Push.** Affichage de bannières d'alerte rouge avec sonnerie prioritaire lorsque le serveur détecte une anomalie ou une chute.
* **F-MOB-05 : Gestion du Carnet d'Urgence et des Affectations.** Interface (CRUD) pour ajouter les contacts d'urgence (domicile) ou affecter des lits/chambres aux bracelets (clinique).
* **F-MOB-06 : Paramétrage des Seuils.** Interface sécurisée pour modifier les seuils cardiaques tolérés déclenchant les alertes.

### 2.4. Nature des Données Manipulées
Le système collecte, stocke et traite différents types de données (détaillées dans le Modèle Conceptuel des Données - MCD) :
*   **Données de Capteurs (Séries Temporelles) :** 
    *   `heart_rate` : Rythme cardiaque exprimé en Battements Par Minute (BPM).
    *   `spo2` : Saturation pulsée en oxygène exprimée en pourcentage (%).
    *   `timestamp` : Date et heure exactes de la mesure.
*   **Données d'Identité et Profils :**
    *   `Patient` : Informations médicales de base (chambre, lit, âge, groupe sanguin, antécédents).
    *   `Aidant / Soignant / Médecin` : Identifiants de connexion, rôle, numéro de téléphone.
*   **Données d'Alertes et de Configuration :**
    *   `Alertes` : Type (Chute, Rythme anormal, SpO2 faible), sévérité (Info, Warning, Critical) et état de résolution.
    *   `Seuils (Thresholds)` : Valeurs limites personnalisées définies par le médecin pour déclencher les alertes.

### 2.5. Mécanisme d'Accès aux Données (Aidants et Médecins)
Pour garantir la confidentialité des données de santé, l'accès au système par les tiers (médecins, famille, soignants) est strictement encadré par le processus suivant :
1. **Création de compte :** L'aidant ou le soignant s'inscrit sur l'application mobile ou la plateforme et reçoit un profil Utilisateur (avec mot de passe haché).
2. **Appairage (Jumelage) :** Pour consulter les données d'un patient spécifique, l'utilisateur doit associer son compte au dispositif du patient en saisissant l'adresse MAC du bracelet ou en scannant son QR Code. En milieu hospitalier, le bracelet est associé dynamiquement au numéro de lit/chambre.
3. **Autorisation Backend :** Le serveur Django vérifie l'association en base de données et délivre un jeton d'accès sécurisé (Token JWT) à l'application mobile.
4. **Consultation :** À chaque ouverture de l'application, l'API REST utilise ce jeton pour autoriser l'affichage du Dashboard et des graphiques d'historique exclusifs à ce patient, bloquant toute autre requête non autorisée.

### 2.6. Scénarios d'Usage (Parcours Utilisateur)
Pour comprendre comment les fonctionnalités interagissent les unes avec les autres, voici les parcours typiques (Use Cases) étape par étape.

**Scénario 1 : Initialisation par le Médecin en milieu hospitalier**
1. Le médecin ou chef de service télécharge l'application mobile et **s'authentifie** avec son compte sécurisé (*F-MOB-01*).
2. Il crée le **profil du patient** dans le système avec son affectation de chambre et lit (*F-BND-01*).
3. Il associe l'identifiant unique (Adresse MAC) du **bracelet IoT** au profil de ce patient.
4. Il **configure les seuils de tolérance** cardiaques et respiratoires adaptés à la pathologie du patient (*F-MOB-06* / *F-BND-04*).
5. Il **ajoute les numéros de téléphone** ou valide la liaison avec la station de garde des infirmières (*F-MOB-05*).

**Scénario 2 : Le Patient subit une anomalie de santé (ex: Tachycardie)**
1. Le patient porte le bracelet. Le bracelet **mesure** en continu et **transmet** les données (*F-IOT-01* / *F-IOT-05*).
2. Le serveur reçoit les données et les **stocke** dans l'historique (*F-BND-02*).
3. Le **moteur de règles** du serveur détecte que le rythme cardiaque dépasse le seuil maximum configuré par le médecin au Scénario 1 (*F-BND-03*).
4. Le serveur génère une **alerte critique** et l'envoie via Firebase (*F-BND-06*).
5. Le téléphone ou la tablette de la station soignante **reçoit la notification Push** avec une sonnerie prioritaire (*F-MOB-04*).
6. L'infirmier consulte le **Dashboard centralisé** pour voir les constantes exactes en temps réel (*F-MOB-02*), identifie instantanément la chambre et le lit concernés, et intervient.

**Scénario 3 : Le Patient fait une chute bruteale**
1. Le patient trébuche et tombe. L'accéléromètre du bracelet **détecte le choc cinétique** (*F-IOT-03*).
2. Le bracelet IoT envoie **instantanément** un signal de détresse "CHUTE" au serveur, sans attendre le délai habituel des 5 minutes (*F-IOT-05*).
3. (Si le Wi-Fi est coupé, le bracelet déclenche son **buzzer local** pour alerter les personnes physiquement proches - *ENF-05*).
4. Le serveur notifie immédiatement tous les **soignants de garde** ou contacts d'urgence.

---

## 3. EXIGENCES NON-FONCTIONNELLES (Qualité & Contraintes)

* **ENF-01 : Temps de Réponse (Latence).** Lors d'une chute ou d'un appui sur le bouton SOS, l'alerte doit s'afficher sur le téléphone ou la station soignante en moins de **5 secondes**.
* **ENF-02 : Autonomie Matérielle.** Le dispositif IoT doit garantir une autonomie d'au moins **24 heures** avant recharge.
* **ENF-03 : Confidentialité (RGPD / HDS).** Les mots de passe doivent être hachés (Argon2 ou PBKDF2), et aucune donnée de santé ne doit être transmise en clair (utilisation de HTTPS/SSL).
* **ENF-04 : Ergonomie UI/UX.** L'application mobile ou le tableau de bord de garde doit proposer une interface intuitive, lisible en un coup d'œil pour le personnel médical.
* **ENF-05 : Tolérance aux Pannes.** En cas de perte de Wi-Fi, l'ESP32 doit déclencher un buzzer local pour alerter l'entourage direct.

---

## 4. ARCHITECTURE TECHNIQUE

* **Hardware (IoT) :** Microcontrôleur ESP32 (compatible réseaux entreprise), Capteur MAX30102, Module MPU6050, Bouton poussoir, Buzzer, Batterie LiPo. Langage : C++ (Arduino IDE).
* **Backend :** Python 3, Framework Django, Django REST Framework (DRF). Base de données : SQLite (développement) puis PostgreSQL (Production).
* **Frontend Mobile :** Framework React Native (Expo), TypeScript, Axios pour les requêtes HTTP, bibliothèques de graphiques.
* **Infrastructure Cloud & Hospitalière :** Hébergement prévu sur VPS/Serveur local sécurisé, Notifications via Google Firebase ou service local.
