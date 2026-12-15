# Hunter Evolution
Jeu de l'utilisateur (francophone). Lui répondre en français, simplement.
Pour changer le jeu : modifier `source/jeu-source.html`, lancer `python3 source/publier.py "nouveauté" ...`,
commit et push sur `main` : le lanceur installé chez lui télécharge la nouvelle version tout seul.
Ne reconstruire l'installateur (`lanceur/construire.sh`) que si `lanceur/` change.

Version téléphone : même `jeu.html`. La page `mobile/index.html` (branche `gh-pages`, https://mrarkani.github.io/hunter-evolution/) télécharge la dernière version de `main`.
Ne republier `gh-pages` que si `mobile/` change.

Si un texte parlé change (présentations, saluts, histoire du début), relancer `source/voix/generer.py` (mode d’emploi en tête du fichier) avant de publier.

Page d’installation à partager : `mobile/installer/` (branche `gh-pages`, https://mrarkani.github.io/hunter-evolution/installer/). Elle télécharge l’installateur de la branche `installateur` (branche sans historique qui ne contient que le `.exe`) : la remplacer après chaque reconstruction.

Bêta : `acces.json` sur `main` (`ouvert`, `invites`, `bloques` par ID, `zones` = nombre de zones visibles par les testeurs, 1 par défaut). Ne pas dévoiler la suite du jeu (notamment sur la page d’installation). Le mode « tout débloqué » (F8) est réservé à la clé éditeur.

Codes cadeaux : `python3 source/code.py CODE argent=500 …` (mode d’emploi en tête du fichier), puis commit et push. Ne jamais écrire un code en clair dans le dépôt.

Annonces Discord : envoyées toutes seules par GitHub à chaque nouvelle version (`.github/workflows/annonce.yml`, secret `DISCORD_WEBHOOK`). Pour une belle annonce, ajouter `annonces/vNN.json` et `annonces/images/vNN.jpg` dans le même push (voir `annonces/annoncer.py`), sans dévoiler la suite du jeu.

Monde (v115+) : une seule grande carte (forêt au centre/est/ouest, glace au nord niveau 10, feu au sud niveau 20), régions via `regionPoids`. Pentes : `PENTE_MAX`/`PENTE_GLISSE` (on glisse), plateaux à falaise `MESAS` avec une rampe douce. Les arbres et rochers n'apparaissent pas sur les pentes.
Quêtes : `source/quetes.js` (liste `Q`, mode aide = faisceaux + minicarte + grande carte). On accepte et abandonne les quêtes chez Aldric (maison `LIEUX.quetes` au village, niveaux 0 à 30, encart « Bientôt disponible »), la touche K ne montre que les quêtes en cours. Pour ajouter une quête : une ligne `q(id, évènement, cible, nombre, niveau, valeur, [fr,en,es])`. Les évènements viennent de `tuer`, `recolter`, `ouvrirCoffre` et `chroniques.compter`.
