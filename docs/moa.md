# 🏥 Dossier de Maîtrise d'Ouvrage (MOA) — SmartHealthAlert

> **Système IoT de Télésurveillance et de Sécurité Médicale**  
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

## 1. 🎯 Introduction et Cadrage du Projet

### 1.1 Objet du Document
Ce dossier de Maîtrise d'Ouvrage (MOA) définit formellement les besoins fonctionnels, les exigences métier, les contraintes réglementaires et les critères de recette du projet **SmartHealthAlert**. Il sert de contrat de référence entre la MOA (le client) ### 1.2 Contexte et Problématique
Le suivi et la sécurité des patients fragiles posent des défis sanitaires majeurs dans deux environnements clés :
*   **Le maintien à domicile :** Le vieillissement de la population et la volonté de rester chez soi augmentent les risques liés à l'isolement face aux chutes accidentelles et aux anomalies physiologiques silencieuses (tachycardies, hypoxies).
*   **Le milieu hospitalier et clinique (SSR, EHPAD, gériatrie) :** La surcharge chronique du personnel soignant limite la surveillance continue de chaque chambre. Les chutes dans les chambres et les dégradations rapides de constantes en dehors des rondes cliniques représentent une cause majeure de complications et de prolongation d'hospitalisation.

Les solutions actuelles du marché souffrent de contraintes fortes :
*   **Complexité d'utilisation (domicile) :** Nécessité d'appuyer manuellement sur un bouton d'alerte, ce qui est impossible lors d'un évanouissement.
*   **Infrastructures lourdes et intrusives (hôpital) :** Les moniteurs multiparamétriques de chevet sont coûteux, encombrants et contraignent le patient au lit, tandis que les caméras posent des soucis d'intimité.
*   **Manque de prévention :** Absence de mesure continue des constantes vitales à bas coût pour anticiper les crises graves.

### 1.3 Vision Stratégique
Le projet **SmartHealthAlert** propose un bracelet connecté *low-cost* autonome et un écosystème logiciel complet. Il collecte passivement les métriques de santé, détecte les chutes et transmet instantanément des alertes qualifiées :
*   **À domicile :** Vers l'aidant familial pour sécuriser le maintien chez soi.
*   **En milieu hospitalier :** Vers la station de surveillance des infirmiers et soignants pour une gestion centralisée multi-patients, réduisant le temps de réaction clinique.

---

## 2. 📋 Expression des Besoins Fonctionnels (Métier)

### 2.1 Rôles Métier du Système
1.  **Le Patient ou Résident Hospitalisé (Utilisateur Principal) :** Personne vulnérable portant le bracelet IoT. À l'hôpital comme à la maison, le patient n'interagit pas directement avec la partie logicielle mais bénéficie d'une surveillance continue et passive ainsi que du bouton d'urgence SOS physique.
2.  **L'Aidant Familial ou le Personnel Soignant (Utilisateur Secondaire) :** 
    *   *À domicile :* L'aidant (famille, proche) surveille à distance et reçoit les notifications push en cas de crise.
    *   *À l'hôpital :* Les infirmiers, aides-soignants et surveillants de nuit accèdent à une interface multi-lits/multi-patients (tableau de bord centralisé) pour superviser l'ensemble de leur service clinique.
3.  **Le Médecin ou Spécialiste Clinique (Utilisateur Tertiaire) :** Praticien assurant le suivi médical. Il consulte l'historique précis des constantes vitales pour adapter les traitements et configure les seuils d'alertes personnalisés selon la pathologie du patient hospitalisé ou du senior à domicile.

### 2.2 Besoins Fonctionnels Détaillés

#### A. Surveillance Physiologique Passive
*   **Acquisition cardiaque :** Mesurer en continu le rythme cardiaque du patient/résident hospitalisé en battements par minute (BPM).
*   **Acquisition de l'oxymétrie :** Mesurer la saturation d'oxygène dans le sang (SpO2) pour identifier les risques d'hypoxie.
*   **Suivi multi-patients centralisé (Milieu clinique) :** Permettre au personnel infirmier de visualiser les constantes physiologiques de l'ensemble des patients du service sur un tableau de bord centralisé (ordinateur ou tablette de garde).
*   **Historisation :** Conserver un historique complet des constantes pour permettre un suivi clinique à long terme par le médecin traitant ou le chef de service hospitalier.

#### B. Détection Automatique d'Incidents
*   **Détection de chute :** Détecter de façon automatique une chute brutale suivie d'une perte de mobilité sans action du patient.
*   **Bouton SOS manuel :** Bouton poussoir physique permettant de déclencher une alerte instantanée de niveau critique (liaison possible avec le système d'appel malade de la clinique).
*   **Mode Alerte locale & Résilience :** Émettre un signal sonore puissant (buzzer) en cas de déconnexion réseau (Wi-Fi perdu) pour alerter l'entourage physique immédiat (zone blanche hospitalière ou coupure réseau).

#### C. Gestion et Notification Temps Réel
*   **Transmission instantanée :** Acheminer les alertes critiques vers le smartphone de l'aidant ou la station soignante en moins de 5 secondes.
*   **Classification des alertes :**
    *   `INFO` : Batterie faible, légère déviation.
    *   `WARNING` : Valeur limite atteinte (BPM/SpO2).
    *   `CRITICAL` : Chute détectée ou appui sur le bouton SOS.
*   **Suivi en direct :** Afficher l'état de connexion et le niveau de batterie du bracelet sur le tableau de bord de l'application mobile ou clinique.

#### D. Personnalisation Médicale
*   **Seuils adaptatifs :** Permettre aux médecins de personnaliser les plages de constantes normales selon le profil de santé du patient.
*   **Carnet d'urgence :** Pouvoir enregistrer et hiérarchiser les contacts de confiance ou de garde à prévenir en priorité absolue.

---

## 3. 🛡️ Exigences Non-Fonctionnelles et Réglementaires

### 3.1 Confidentialité et RGPD (Données de Santé)
Les données traitées par SmartHealthAlert étant des données médicales hautement sensibles :
*   **Consentement :** Signature obligatoire d'un accord éclairé par le patient ou son tuteur légal.
*   **Sécurisation :** Chiffrement obligatoire des flux réseau en transit (protocoles HTTPS / SSL). Hachage sécurisé des mots de passe en base de données (PBKDF2/Argon2).
*   **Minimisation :** Strict enregistrement des données utiles aux alertes et aux constantes, aucune collecte de données annexes.

### 3.2 Ergonomie et Accessibilité
*   **Interface simplifiée :** Application mobile claire avec de grands contrastes de couleur (Vert = OK, Orange = Warning, Rouge = Danger) et polices agrandies pour les aidants âgés.
*   **Bracelet passif :** Aucun écran ou menu interactif sur le bracelet, un seul bouton SOS physique bien discernable au toucher.

### 3.3 Performances et Fiabilité
*   **Latence critique :** Moins de **5 secondes** entre la chute/SOS et la notification push sur le smartphone.
*   **Autonomie :** Minimum de **24 heures** de fonctionnement continu sur batterie pour le bracelet connecté.
*   **Résilience réseau :** Déclenchement automatique d'une alerte `WARNING` sur l'app de l'aidant si le bracelet ne transmet plus rien pendant 15 minutes.

---

## 4. 🧪 Cahier de Recette Fonctionnelle (Acceptation)

La validation finale du produit (recette fonctionnelle) s'appuie sur la réussite des tests suivants :

| ID Recette | Intitulé du Test | Procédure de Test | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **REC-01** | Inscription & Connexion | S'inscrire sur l'application mobile en tant qu'aidant et s'authentifier. | Accès sécurisé autorisé, Token JWT généré et persisté. |
| **REC-02** | Jumelage du bracelet | Saisir l'adresse MAC du bracelet dans l'application mobile de l'aidant. | Le bracelet est associé au patient en base de données. |
| **REC-03** | Suivi en direct | Activer le bracelet sur un patient et attendre les envois réguliers. | Les constantes (BPM, SpO2) s'affichent sur le dashboard en temps réel. |
| **REC-04** | Alerte de seuil cardiaque | Configurer les seuils du patient au-dessus ou en dessous des mesures actuelles. | Une notification push de niveau `CRITICAL` retentit immédiatement sur le mobile. |
| **REC-05** | Détection de chute autonome | Simuler une chute brutale du bracelet suivie d'une absence complète de mouvement. | Une alerte `CRITICAL` (chute détectée) est reçue sur le mobile de l'aidant en moins de 5s. |
| **REC-06** | Signal d'urgence SOS | Appuyer sur le bouton poussoir physique du bracelet. | Alerte SOS rouge avec sonnerie prioritaire reçue sur l'application mobile. |
| **REC-07** | Perte de Wi-Fi local | Déconnecter le routeur Wi-Fi du bracelet et presser le bouton SOS. | Le buzzer local de l'ESP32 retentit immédiatement et fortement. |

---

## 5. 📅 Gouvernance et Jalons de Livraison

*   **Jalon 1 (Fin Semaine 2) - Socle Technique :** Transmission de payloads JSON de l'ESP32 au serveur backend, authentification fonctionnelle sur l'application mobile.
*   **Jalon 2 (Fin Semaine 4) - Intelligence & Alertes :** Intégration du modèle TinyML de détection de chute sur l'ESP32 et câblage des notifications Push Firebase (FCM).
*   **Jalon 3 (Fin Semaine 6) - Recette & Clôture :** Passage complet des tests de recette, correction des anomalies et livraison des livrables finaux.
