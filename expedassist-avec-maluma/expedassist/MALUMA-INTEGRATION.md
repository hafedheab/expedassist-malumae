# Maluma dans ExpedAssist — ce qui a été ajouté

- `maluma/` : l'assistant (autonome, hors ligne, FR/AR/EN). Mise à jour des fiches : modifier `kb-src.json` du projet Maluma puis `node build.js`, et recopier `kb.json` + `sw.js`.
- `index.html` : script `maluma/embed.js`, lien « المساعد معلومة » dans le menu, carte « نصائح معلومة: الحرارة » sur le tableau de bord, boutons d'aide sur la page Urgence.
- `app.js` : la langue du cockpit est transmise à Maluma, le bouton flottant n'apparaît que dans l'application connectée, clic sur `[data-maluma-alert="…"]` → ouvre la fiche. Enregistrement de `sw.js`.
- `sw.js` : met en cache les fichiers du cockpit pour qu'il se recharge hors ligne (les polices Google et Firebase restent en ligne).
- `_headers` : Netlify ne garde pas `sw.js` en cache (mises à jour fiables).
- Pour déclencher une fiche depuis votre code : `Maluma.alert("snake")` (aussi heatsigns, storm, sand, lost, cold, fatigue, checklist, sos, sun, power, water).
- Test hors ligne : ouvrir le site une fois avec Internet, se connecter, puis couper le réseau et recharger.
