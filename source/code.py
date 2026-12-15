#!/usr/bin/env python3
"""Ajoute un code cadeau dans codes.json (seule son empreinte y est écrite).

  python3 source/code.py MON-CODE argent=500 points=3 eclats=2,1,0 armure=2 armes=11,12,13 fin=2027-01-31

argent : en dollars · points : points de compétence · eclats : nombre par sorte (3 sortes)
armure : ensemble complet d'une rareté (0 Novice … 8 Divin) · armes : numéros (0 à 13), améliorées au maximum · fin : dernier jour de validité
Sans récompense, le code est retiré. Puis commit et push sur main : le jeu le lit tout de suite.
"""
import hashlib, json, pathlib, re, sys

if len(sys.argv) < 2:
    sys.exit(__doc__)
fichier = pathlib.Path(__file__).resolve().parent.parent / "codes.json"
propre = re.sub(r"[^A-Z0-9]", "", sys.argv[1].upper())
empreinte = hashlib.sha256(("hunter-code|" + propre).encode()).hexdigest()
cadeau = {}
for morceau in sys.argv[2:]:
    nom, valeur = morceau.split("=", 1)
    if nom not in ("argent", "points", "eclats", "armure", "armes", "fin"):
        sys.exit("récompense inconnue : " + nom)
    cadeau[nom] = valeur if nom == "fin" else [int(x) for x in valeur.split(",")] if nom in ("eclats", "armes") else int(valeur)
donnees = json.loads(fichier.read_text(encoding="utf-8")) if fichier.exists() else {"codes": {}}
if cadeau:
    donnees["codes"][empreinte] = cadeau
else:
    donnees["codes"].pop(empreinte, None)
fichier.write_text(json.dumps(donnees, indent=2) + "\n", encoding="utf-8")
print(("ajouté " if cadeau else "retiré ") + sys.argv[1], cadeau)
