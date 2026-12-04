# Scénario de démonstration (≈ 4 min)

**Environnement de test à noter** : appareil (modèle, RAM), navigateur et version, système, réseau. Relever dans le panneau « Frugalité » : requêtes réseau, temps de réponse, taille compressée, mémoire (Chrome).

1. **Avec Internet** — ouvrir le cockpit de l'équipe, ouvrir Maluma une fois (mise en cache). Dans `demo-host.html` ou le cockpit : alerte « serpent détecté » → la fiche s'affiche. Poser « que vérifier avant de partir en raid ? » (FR) puis une question en arabe, puis en anglais (« what causes diarrhea »).
2. **Couper le réseau** (mode avion, ou DevTools → Network → Offline), **recharger la page** : tout fonctionne. Le bandeau passe à « Hors ligne : tout fonctionne ».
3. **Hors connexion** — alerte « tempête de sable », bouton Urgence → « Appeler les secours », question hors sujet (« qui a gagné le match ? ») : refus honnête, question enregistrée.
4. **Preuve de frugalité** — ouvrir « Frugalité » : 0 requête réseau, ≈ 1 ms par réponse, ≈ 59 Ko compressés pour toute l'application.
5. **Conclusion** — comparaison : un assistant en ligne envoie chaque question à un serveur ; ici, rien ne quitte l'appareil.

Mesures à reporter dans le dossier (à relever sur VOTRE appareil, ne pas recopier d'autres chiffres).
