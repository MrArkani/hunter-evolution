# Hunter Evolution

Jeu de chasse aux monstres en 3D, avec un lanceur Windows qui télécharge les mises à jour.

- `jeu.html`, `version.json` : la version publiée, téléchargée par le lanceur
- `source/jeu-source.html` : le code du jeu (à modifier)
- `source/publier.py` : fabrique une nouvelle version, puis commit et push
- `lanceur/` : le lanceur et son installateur (`lanceur/construire.sh`)

Avant de publier, préparer annonces/vNN.json pour la prochaine version en suivant annonces/v168.json (titres et textes FR, EN, ES dans cet ordre). Exécuter `python3 source/publier.py "Ce qui change"` puis inclure le fichier trilingue et annonces/derniere.json dans le même commit que version.json. Vérifier hors ligne avec `python3 annonces/annoncer.py --essai` et `node tests/annonces.mjs`.
