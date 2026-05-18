# 🗺️ Guide de Repérage : Documents MOA & MOE

Ce document sert de fil conducteur pour vous repérer dans l'organisation et la structure des documents académiques majeurs créés pour le projet **SmartHealthAlert**.

---

## 🎯 Définition des Dossiers

*   **Dossier de Maîtrise d'Ouvrage (MOA) :** Orienté besoins fonctionnels, utilisateurs, contraintes légales (RGPD) et critères d'acceptation (Recette fonctionnelle).
*   **Dossier de Maîtrise d'Œuvre (MOE) :** Orienté spécifications techniques, architecture logicielle/matérielle, modèle de données (MERISE/UML), TinyML, répartition des tâches (WBS) et stratégie de test.

---

## 🤝 Rôles & Structure Organisationnelle (organisation_v3.md)

*   **MOA / Chargé de projet / Client :** **MASSAT Jean-Luc**
*   **Lead Technique / Chef de projet MOE :** **ISMAEL Ahamada Mmadi**
*   **Expert IoT & Matériel (MOE) :** **FALL Mohamed**
*   **Expert Application Mobile & UI/UX (MOE) :** **MAHAMAT NOUR Youssouf**

---

## 📂 Liste des Livrables et Formats

Pour garantir une harmonie totale avec le cahier des charges existant (`cahier_des_charges.tex`), ces documents sont disponibles dans deux formats :
1.  **LaTeX (.tex) :** Pour une compilation PDF académique parfaite et professionnelle.
2.  **Markdown (.md) :** Pour une consultation rapide sur GitHub/GitLab.

### 📘 1. Maîtrise d'Ouvrage (MOA)
*   **LaTeX (.tex) :** [moa.tex](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/docs/moa.tex)
*   **Markdown (.md) :** [moa.md](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/docs/moa.md)

*Contenu clé : Page de garde AMU, Contexte médico-social (maintien à domicile et milieu hospitalier/SSR/EHPAD), Acteurs métiers (patient hospitalisé, personnel soignant, aidants, médecins), Spécifications fonctionnelles macroscopiques (suivi multi-patients centralisé), Exigences légales/RGPD, et Tableau de 7 tests de Recette fonctionnelle (`REC-01` à `REC-07`).*

### 🛠️ 2. Maîtrise d'Œuvre (MOE)
*   **LaTeX (.tex) :** [moe.tex](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/docs/moe.tex)
*   **Markdown (.md) :** [moe.md](file:///Users/ismaelahamada/Documents/Cours/Cours_L3/Semestre_6/Projet_SmartHealtAlert/smarthealthalert/docs/moe.md)

*Contenu clé : Schéma d'architecture technique globale, Contrats d'interfaces JSON des API REST, Modélisation MERISE (tables de la BDD adaptées avec chambre/lit), Algorithme TinyML pour accéléromètre MPU6050 (norme triaxiale et arbre de décision), Matrice WBS des 3 Sprints de 2 semaines, Stratégie de tests unitaires/manuels, et Déploiement multi-conteneurs Docker-Compose.*

---

## 🧪 Plan de Vérification

*   **Vérification automatique :** Examen syntaxique des fichiers LaTeX pour assurer la conformité de structure, de liens et de références.
*   **Validation manuelle :** Compilation finale des fichiers `.tex` avec `pdflatex` (ou via Overleaf) pour générer les PDF à soumettre au professeur.
