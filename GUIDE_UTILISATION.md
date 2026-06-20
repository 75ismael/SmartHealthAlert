# 📖 Guide d'Utilisation -- SmartHealthAlert

Bienvenue dans le guide d'utilisation du système **SmartHealthAlert**. Ce document est destiné aux professionnels de santé (médecins, infirmiers) et aux aidants familiaux pour les guider dans la configuration, l'appairage et l'utilisation quotidienne du système de télésurveillance.

---

## 🛠️ 1. Prérequis et Configuration Matérielle

Avant de démarrer, assurez-vous de disposer des éléments suivants :
1.  **Le bracelet connecté SmartHealthAlert** (boîtier ESP32 équipé des capteurs MPU6050 et MAX30102).
2.  **Un smartphone** (Android ou iOS) connecté au réseau Internet.
3.  **Une connexion Wi-Fi active** à portée du bracelet (le bracelet recherche automatiquement le point d'accès configuré, par défaut un partage de connexion ou le Wi-Fi local).

---

## 🔐 2. Inscription et Connexion de l'Encadrant

Le système SmartHealthAlert repose sur le principe de **l'administration déléguée**. Le patient n'a rien à configurer; c'est vous, l'encadrant, qui gérez tout depuis votre smartphone.

### Étape 2.1 : Inscription
1.  Lancez l'application sur votre smartphone.
2.  Sur l'écran d'accueil, cliquez sur **S'inscrire** (`register.tsx`).
3.  Saisissez vos informations : Nom d'utilisateur, Email, Mot de passe (8 caractères minimum) et votre Numéro de téléphone.
4.  À la validation, l'application affiche une **clé secrète d'authentification (TOTP)** en Base32.
5.  **Copiez cette clé** et ajoutez-la dans une application d'authentification double facteur sur votre téléphone (ex: *Google Authenticator*, *Microsoft Authenticator* ou *Authy*).

### Étape 2.2 : Connexion Sécurisée (2FA)
1.  Retournez sur l'écran de **Connexion** (`login.tsx`).
2.  Saisissez votre Email et votre Mot de passe.
3.  L'application vous redirige vers l'écran de validation double facteur (`totp.tsx`).
4.  Ouvrez votre application d'authentification, récupérez le code à 6 chiffres généré pour *SmartHealthAlert*, saisissez-le et validez. Vous êtes connecté !

---

## 👥 3. Enrôlement d'un Patient et Réglage des Seuils

Une fois connecté, vous accédez à votre espace d'encadrant.

1.  Rendez-vous sur l'onglet **Ajouter** (`add-patient.tsx`).
2.  Remplissez la fiche administrative du patient :
    *   Prénom et Nom.
    *   Date de naissance.
    *   Groupe Sanguin.
3.  Configurez les **Seuils Cliniques Personnalisés** du patient :
    *   **Fréquence Cardiaque Minimale (BPM) :** Seuil en dessous duquel une alerte de *Bradycardie* sera levée (ex: 50 BPM).
    *   **Fréquence Cardiaque Maximale (BPM) :** Seuil au-dessus duquel une alerte de *Tachycardie* sera levée (ex: 120 BPM).
    *   **Saturation en Oxygène Minimale (SpO2 %) :** Taux en dessous duquel le patient est considéré en détresse respiratoire (Hypoxie) (ex: 92%).

---

## ⌚ 4. Appairage Matériel du Bracelet

Pour lier les flux de données physiques du bracelet au dossier médical électronique de votre patient :

1.  Toujours sur le formulaire de création du patient, repérez le champ **Adresse MAC du Bracelet**.
2.  Saisissez l'adresse MAC Wi-Fi physique unique du bracelet ESP32 (ex: `30:AE:A4:07:0F:71`). Cette adresse est généralement inscrite sur le boîtier du dispositif.
3.  Cliquez sur **Enregistrer**. Le patient est créé et le bracelet lui est associé de façon unique.

---

## 📊 5. Supervision en Temps Réel

Une fois le patient enregistré et le bracelet allumé :

1.  Rendez-vous sur l'onglet **Accueil** (Supervision - `index.tsx`).
2.  Sélectionnez le patient dans votre liste.
3.  Vous visualisez immédiatement :
    *   **L'état du bracelet :** Un voyant vert indique si le bracelet est connecté et transmet des données (**EN LIGNE**). Un voyant rouge indique une perte de connexion (**HORS LIGNE**).
    *   **Les constantes vitales :** Le rythme cardiaque en temps réel (BPM) avec une animation de cœur palpitant, et la saturation en oxygène ($SpO_2$ %).
    *   **Le tracé ECG simulé :** Une courbe graphique dynamique qui met à jour l'historique des dernières pulsations reçues.

---

## 🚨 6. Gestion des Alertes et Urgences

Le système surveille le patient en arrière-plan. Si un événement survient, une alerte est instantanément générée.

### Étape 6.1 : Types d'alertes gérées
*   ⚠️ **Bradycardie / Tachycardie (Warning) :** Le rythme du patient sort de la plage définie.
*   🚨 **Hypoxie (Critical) :** Le taux d'oxygène dans le sang descend sous le seuil critique (ex: 90%).
*   🚨 **Chute Détectée (Critical) :** L'accéléromètre du bracelet détecte un impact physique suivi d'une immobilité.
*   🚨 **SOS Bouton d'urgence (Critical) :** Le patient a pressé manuellement le bouton physique SOS du bracelet.
*   ⚠️ **Perte de Signal (Warning) :** Le bracelet n'émet plus de données depuis plus de 30 secondes (Watchdog).

### Étape 6.2 : Prendre en charge une alerte
1.  Rendez-vous sur l'onglet **Alertes** (`alerts.tsx`).
2.  Chaque alerte apparaît sous forme de carte avec son niveau de criticité et son heure.
3.  Cliquez sur **Voir détails** pour obtenir les constantes précises mesurées lors du déclenchement.
4.  Vous pouvez modifier le statut de l'alerte pour coordonner l'intervention :
    *   🔴 **LEVÉE :** L'incident vient de se produire, personne ne l'a encore vu.
    *   🟡 **EN COURS :** Un soignant a validé l'alerte et se rend auprès du patient.
    *   🟢 **RÉSOLUE :** L'incident est clos, le patient est hors de danger.
