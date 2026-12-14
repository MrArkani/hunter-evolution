# Monstres 3D
Tous les modèles sont indiqués CC0 (domaine public) par leur source ; beaucoup sont générés par IA.

- `garou`, `yeti`, `golem` : Grab3D (« Werewolf », « Yeti », « Stone Golem », avec squelette et marche/course),
  copie prise sur github.com/oosawak/cc0-monsters. Conversion : `convertir.mjs`.
- Les autres : mint.gg (liste dans github.com/mintdotgg/free-3d-models), versions « realistic » :
  gray-wolf, spotted-hyena, arctic-wolf, golden-jackal, cerberus-three-headed-dog (socle retiré), wild-boar, warthog,
  polar-bear, grizzly-bear, crocodile, komodo-dragon, brown-tarantula, wolf-spider, giant-spider-monster,
  desert-scorpion, rhinoceros-beetle, realistic-zombie-man, zombie-woman-character, armored-demon-lord,
  grim-reaper-character, ancient-egyptian-pharaoh, harpy-eagle.
  Ils sont immobiles à l'origine : `simplifier.mjs` (7 500 triangles), `normaliser.py` (orientation, échelle),
  puis `preparer.py` (os et poids, à partir de mesures prises sur chaque modèle).
