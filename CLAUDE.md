# Hunter Evolution
Jeu de l'utilisateur (francophone). Lui répondre en français, simplement.
Pour changer le jeu : modifier `source/jeu-source.html`, lancer `python3 source/publier.py "nouveauté" ...`,
commit et push sur `main` : le lanceur installé chez lui télécharge la nouvelle version tout seul.
Ne reconstruire l'installateur (`lanceur/construire.sh`) que si `lanceur/` change.

Version téléphone : même `jeu.html`. La page `mobile/index.html` (branche `gh-pages`, https://mrarkani.github.io/hunter-evolution/) télécharge la dernière version de `main`.
Ne republier `gh-pages` que si `mobile/` change.
