# Dossier de présentation — Assistant frugal hors ligne
*Frugal AI Challenge 2026 · FST-UN · Nuit de l'Info 2026*

## 1. Le problème
Beaucoup de personnes n'ont ni connexion stable, ni smartphone récent, ni forfait data suffisant, et parlent arabe ou français. Les assistants IA actuels exigent un serveur distant, des gigaoctets de calcul et une bonne connexion : ils excluent justement ceux qui en ont le plus besoin.

## 2. Notre réponse : « faire mieux avec moins »
Un assistant trilingue arabe / français / anglais qui s'exécute **entièrement sur l'appareil**, sans Internet après la première visite.

| Critère du défi | Ce que nous faisons | Preuve (à montrer en démo) |
|---|---|---|
| **Léger** | Recherche BM25 dans une base de fiches validées : pas de réseau de neurones, pas de GPU | Application complète ≈ 59 Ko compressés, mesurée en direct dans le panneau « Frugalité » |
| **Fonctionne sans connexion** | Application web progressive (PWA) + cache du service worker | Couper le Wi-Fi, recharger : tout marche ; compteur « 0 octet de données mobiles » |
| **Ressources limitées** | JavaScript pur, aucune dépendance, ~0,3 ms par réponse | `node test.js` affiche la latence |
| **Accessible** | Arabe, français et anglais (détection auto, boutons pour afficher la fiche dans les autres langues), lecture à voix haute (selon les voix de l'appareil), dictée vocale quand une connexion existe, 3 tailles de texte, thème sombre, bouton Urgence, interface mobile | Démo sur un téléphone d'entrée de gamme |
| **Utile / impact sociétal** | Assistance à l'explorateur en conditions extrêmes (sujet national : chaleur, serpents, tempêtes de sable, orientation, secours, check-list de sortie), santé de base, eau et hygiène, agriculture et élevage, école, sécurité, numérique (arnaques), climat | 52 fiches × 3 langues ; chaque fiche est testée |
| **Fiable** | Pas d'hallucination : réponses issues de fiches relues ; hors-sujet refusé | Tests : 74/74 auto-recherche, 23/23 questions libres, hors-sujet rejeté |
| **Ingéniosité** | Tolérance aux fautes de frappe, normalisation des diacritiques arabes, appariement FR↔AR, vérification qualité à la compilation | `node build.js` refuse une fiche incomplète |

## 2 bis. Deux niveaux : le plus léger qui suffit
- **Niveau 0** (tous les appareils) : fiches validées + BM25, instantané, ≈ 20 Ko.
- **Niveau 1** (optionnel) : petit modèle Qwen2.5 (0,5 ou 1,5 Md de paramètres) exécuté localement dans le navigateur, téléchargé une seule fois puis utilisable hors ligne. Il est ancré sur les fiches (réponses fondées sur des sources validées) et n'est lancé que lorsque c'est utile : l'IA à la demande plutôt que l'IA en permanence. Toute réponse générée sans fiche est signalée comme telle.

## 3. Intégration à l'application du défi national
`engine.js` (≈ 3 Ko) et `kb.json` sont indépendants de tout framework : un composant de chat appelle `new Engine(kb).search(question, {lang})`. Le service worker fournit le mode hors ligne.

## 4. Passage à l'échelle et durabilité
- Les fiches se rédigent dans `kb-src.json` par des non-développeurs (modèle fourni) ; la validation est automatique.
- Plan : fiches validées avec des professionnels (santé, agronomie, enseignants), ajout du hassaniya et d'autres langues nationales, packs thématiques téléchargeables par petites mises à jour.
- Option d'amélioration : petit modèle d'embeddings quantifié en complément, avec BM25 en repli.

## 5. Limites assumées
Les réponses sont des informations générales, pas un avis médical. Les fiches santé doivent être relues par un professionnel avant diffusion publique.

## 6. Liens à fournir à l'organisation
- Démonstration en ligne : *(URL de l'application publiée)*
- Code source : *(URL du dépôt)*
- Vidéo de démonstration (2 min) : *(URL)*
