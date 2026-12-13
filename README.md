# Hunter Evolution

Jeu de chasse aux monstres en 3D, avec un lanceur Windows qui télécharge les mises à jour.

- `jeu.html`, `version.json` : la version publiée, téléchargée par le lanceur
- `source/jeu-source.html` : le code du jeu (à modifier)
- `source/publier.py` : fabrique une nouvelle version, puis commit et push
- `lanceur/` : le lanceur et son installateur (`lanceur/construire.sh`)

Publier un changement : `python3 source/publier.py "Ce qui change"`, puis commit et push sur `main`.
