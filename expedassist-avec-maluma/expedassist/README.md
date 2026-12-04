# ExpedAssist + Maluma — Frugal AI Challenge 2026 (FST-UN · Nuit de l'Info 2026)

**ExpedAssist** est l'application du défi national : assistance numérique d'un explorateur en conditions extrêmes (désert).
**Maluma (معلومة)** est l'assistant intelligent frugal qui y est intégré : il répond en **arabe, français et anglais**, **sans Internet**, avec très peu de ressources, et ouvre automatiquement la bonne fiche quand le cockpit détecte un danger (serpent, chaleur, tempête de sable, orage, perdu, secours…).

## Contenu du dépôt
| Dossier / fichier | Rôle |
|---|---|
| `index.html`, `style.css`, `app.js`, `data.js`, `admin.*`, `img/` | Application ExpedAssist (HTML / CSS / JavaScript, Firebase pour l'appel SOS) |
| `sw.js` | Service worker du cockpit : mode hors ligne de l'application |
| `maluma/` | **Assistant Maluma** (code source complet, base de fiches, tests, documentation) |
| `maluma/kb-src.json` | Base de connaissances : 52 fiches × 3 langues (à enrichir) |
| `maluma/README.md`, `PITCH.md`, `DEMO.md` | Documentation détaillée de Maluma, argumentaire, scénario de démonstration |
| `_headers` | Réglage Netlify (pas de cache pour `sw.js`) |
| `MALUMA-INTEGRATION.md` | Ce qui a été ajouté à ExpedAssist pour intégrer Maluma |

## Dépendances
- **Aucune dépendance à installer** pour utiliser l'application : pas de `npm install`, pas de bibliothèque à télécharger, pas de modèle lourd. Tout est en JavaScript « pur ».
- Un **navigateur récent** (Chrome, Edge, Firefox, Safari).
- Un petit **serveur web local** pour le test (le mode hors ligne exige `http://localhost` ou `https://`) : VS Code « Live Server », ou `python3 -m http.server 8000`.
- **Node.js (v18 ou plus)** seulement pour reconstruire la base de fiches de Maluma ou lancer ses tests (`maluma/`).
- Facultatif : le « mode IA » de Maluma (petit modèle Qwen2.5 via WebLLM) charge une bibliothèque depuis un CDN la première fois ; il n'est pas nécessaire au fonctionnement.

## Installation et exécution
```bash
git clone <URL-DU-DEPOT>
cd <dossier>
python3 -m http.server 8000      # ou : clic droit sur index.html → « Open with Live Server » dans VS Code
```
Ouvrir **http://localhost:8000** puis : « ابدأ رحلتك » → créer un compte → se connecter → remplir le profil → tableau de bord.
Maluma apparaît par le bouton doré en bas de l'écran, le lien « المساعد معلومة » du menu, la carte « نصائح معلومة : الحرارة » et les boutons de la page Urgence.

Publication : glisser le dossier sur https://app.netlify.com/drop (HTTPS automatique), ou GitHub Pages.
Les fonctions Firebase (appel SOS, comptes de l'application) demandent Internet ; **Maluma n'en a pas besoin**.

## Tester le fonctionnement hors connexion
1. Ouvrir l'application **une première fois avec Internet** (mise en cache automatique), se connecter, ouvrir Maluma une fois.
2. Passer en **mode avion** (ou Chrome → F12 → Network → « Offline »).
3. **Recharger la page** : l'application s'affiche. Ouvrir Maluma, poser une question (par exemple « serpent près du camp », « tempête de sable », « what causes diarrhea ») ou cliquer sur les boutons de la page Urgence : les réponses s'affichent normalement.
4. Dans Maluma, ouvrir **Frugalité** : le compteur « requêtes réseau depuis l'ouverture » reste à 0.
5. Une question hors sujet (« qui a gagné le match ? ») reçoit un refus honnête, sans réponse inventée.

Tests automatiques de Maluma :
```bash
cd maluma
node build.js    # valide les fiches et reconstruit kb.json
node test.js     # pertinence, refus du hors-sujet, latence, cohérence FR/AR/EN
```

## Intégration (résumé technique)
`<script src="maluma/embed.js"></script>` crée un bouton et une boîte (iframe) ; le cockpit commande Maluma par `Maluma.alert("snake")`, `Maluma.ask("…")`, `Maluma.lang("ar")`. Détails dans `maluma/README.md`.

## Limites
Fiches de santé = conseils généraux de premiers secours, **à faire relire par un professionnel**. La dictée vocale demande une connexion dans la plupart des navigateurs. Le hassaniya n'est pas encore couvert. Le mode IA optionnel n'a pas été testé avec le vrai modèle.

## Équipe
(à compléter : noms des membres, établissement, contact)
