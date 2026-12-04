# Assistant frugal hors ligne — Frugal AI Challenge 2026 (FST-UN)

**Maluma · معلومة** — assistant arabe / français / anglais qui tourne **entièrement dans le navigateur**, sans Internet, sans serveur, sans modèle lourd.
Voir `PITCH.md` pour la présentation aux organisateurs.

## Commandes
```
node build.js                # compile kb-src.json -> kb.json, vérifie la qualité, affiche la taille
node test.js                 # tests de pertinence et de refus du hors-sujet
python3 -m http.server 8000  # puis ouvrir http://localhost:8000
```
(Le service worker exige localhost ou HTTPS. Après une mise à jour, la page se recharge toute seule.)

## Architecture à deux niveaux (frugalité adaptative)
1. **Niveau 0 — toujours actif** : fiches validées + recherche BM25 (≈ 20 Ko, instantané, tout téléphone, 0 donnée).
2. **Niveau 1 — optionnel, bouton 🤖 Mode IA** : un petit modèle **Qwen2.5** (1,5 Md de paramètres, ou 0,5 Md si l'appareil a peu de mémoire) tourne **dans le navigateur** via WebLLM/WebGPU.
   - Téléchargement unique (~1,1 Go ou ~0,4 Go, Wi-Fi conseillé, consentement demandé), ensuite utilisable hors ligne.
   - L'IA ne calcule **que si nécessaire** : si une fiche validée répond, elle s'affiche tout de suite ; l'IA sert à « préciser » une fiche (bouton) ou à répondre quand il n'y a aucune fiche, avec la mention « généré par IA, à vérifier ».
   - Si l'appareil n'a pas WebGPU, le niveau 0 continue de fonctionner.
   - **À vérifier sur vos appareils cibles** : vitesse, mémoire, qualité des réponses en arabe. Le code d'intégration (`llm.js`) n'a pas pu être testé avec le vrai modèle dans l'environnement de développement.

## Intégration dans l'application du défi national (sujet : assistance à un explorateur en conditions extrêmes)
Maluma est une **boîte** qui s'ajoute à n'importe quelle page web, sans framework :
```html
<script src="https://VOTRE-SITE/maluma/embed.js"></script>   <!-- bouton flottant -->
<!-- ou dans un bloc :  <div id="boite" style="height:600px"></div>
     <script src=".../embed.js" data-inline="#boite"></script> -->
```
Le cockpit peut déclencher Maluma automatiquement : `Maluma.alert("snake")` (serpent détecté), `heatsigns`, `storm`, `sand`, `lost`, `cold`, `fatigue`, `checklist`, `sos`, `sun`, `power`, `water`, `bite`, `heat`. Autres commandes : `Maluma.ask("question")`, `Maluma.open()`, `Maluma.close()`, `Maluma.lang("ar")`. Essayer avec `demo-host.html`.
Sans embed.js : une simple `<iframe src=".../index.html?embed=1">` suffit (messages `postMessage({maluma:"alert",kind:"snake"},"*")`).
La rubrique **Expédition** (12 fiches FR+AR+EN : check-list de sortie, chaleur, déshydratation, serpent, tempête de sable, orage/oued, orientation, secours et hélicoptère, soleil, froid, vigilance, énergie solaire) répond au sujet ; les autres rubriques restent disponibles.
Limite : l'assistant donne des conseils généraux ; il ne lit pas les capteurs de l'explorateur, c'est l'application hôte qui envoie les alertes.

## Données personnelles et incertitude
Aucune donnée n'est envoyée : questions, historique et avis restent sur l'appareil (stockage local). Quand aucune fiche ne correspond, l'assistant le dit au lieu d'inventer, propose des sujets proches et enregistre la question (localement) pour enrichir la base. Les réponses générées par l'IA optionnelle sont signalées « à vérifier ».

## Interface
- Accueil : question à saisie assistée (suggestions pendant la frappe), exemples, 10 sujets, bouton **Urgence** (10 situations en un geste) et panneau **Frugalité** (mesures réelles : requêtes réseau depuis l'ouverture, temps de réponse, taille compressée de l'application, mémoire).
- Réponses lisibles : phrases en liste, encadré rouge « Quand consulter », lecture à voix haute, passage FR↔AR, « Voir aussi », avis « Utile / Pas utile » gardé sur l'appareil.
- Questions sans réponse : gardées sur l'appareil, exportables en JSON depuis le panneau Frugalité, pour savoir quelles fiches écrire ensuite.
- Accessibilité : interface entière en arabe (droite à gauche) ou français, 3 tailles de texte, thème clair / sombre / automatique, interface animée (titre mot à mot, lampe, tuiles 3D, compteurs) en CSS/JS pur, ≈ 2 Ko, désactivée automatiquement par « réduire les animations » du système ou par le mode éco, navigation au clavier, aucune police ni image téléchargée.
- Limites connues : la **dictée vocale** utilise le service du navigateur et demande une connexion dans la plupart des navigateurs (elle est désactivée hors ligne) ; la **lecture à voix haute** dépend des voix installées sur l'appareil (souvent absentes pour l'arabe).

## Fichiers
- `kb-src.json` : **la base de connaissances à enrichir** (une fiche = FR + AR côte à côte).
- `build.js` : compile et contrôle (id unique, trois langues, arabe bien en arabe, pas d'arabe dans les réponses FR/EN).
- `engine.js` : moteur BM25 + tolérance aux fautes, sans dépendance.
- `llm.js` : mode IA optionnel (chargé à la demande), prompts ancrés sur les fiches.
- `index.html`, `style.css`, `i18n.js` (tous les textes FR/AR), `app.js` : interface.
- `sw.js`, `manifest.json`, `icon*.{svg,png}` : mode hors ligne et installation comme application.

## Langues
Interface et fiches en **français, arabe (droite à gauche) et anglais** : bouton de langue dans l'en-tête (FR → عربي → EN), détection automatique de la langue de la question, et boutons pour afficher la même fiche dans les deux autres langues. Chaque fiche de `kb-src.json` contient donc un bloc `fr`, `ar` et `en`. Le hassaniya n'est pas encore couvert : il faut une personne qui le parle pour rédiger et relire les fiches.

## Ajouter une fiche (modèle)
Dans `kb-src.json`, avant le `]` final (sans oublier la virgule précédente). Une nouvelle rubrique doit aussi avoir son nom anglais dans `topics-en.json` :
```
{"id":"mon-sujet","topic":["Santé","الصحة"],
 "fr":{"q":"Question ?","k":"mots-clés synonymes","a":"Réponse courte et sûre."},
 "ar":{"q":"السؤال؟","k":"كلمات مفتاحية","a":"الجواب."},
 "en":{"q":"Question?","k":"keywords synonyms","a":"Short, safe answer."}}
```
Puis `node build.js` et `node test.js`. Astuce : mettre dans `k` les mots que les gens utilisent vraiment (y compris familiers).

## Publier en ligne (URL à donner aux organisateurs)
- **Le plus simple** : aller sur https://app.netlify.com/drop et glisser le dossier du projet → une URL publique en HTTPS apparaît en quelques secondes.
- **GitHub Pages** : créer un dépôt, y envoyer les fichiers, puis Settings → Pages → branche `main`, dossier `/ (root)`. L'URL sera `https://<compte>.github.io/<dépôt>/`.
Ouvrir ensuite l'URL une fois avec Internet (pour mettre l'application en cache), puis tester en mode avion.

## Avertissement
Les fiches santé sont des conseils généraux de premiers secours ; à faire relire par un professionnel avant diffusion.
