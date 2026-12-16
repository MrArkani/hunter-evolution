#!/usr/bin/env python3
"""Écrit annonces/derniere.json : la dernière annonce, à une adresse qui ne change jamais (pour le bot Discord).
Lancé par source/publier.py à chaque version. Adresse :
https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/annonces/derniere.json"""
import json
from pathlib import Path
from trilingue import lire

RACINE = Path(__file__).resolve().parent.parent
BRUT = "https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/"
JEU = "https://mrarkani.github.io/hunter-evolution/"

infos = json.loads((RACINE / "version.json").read_text(encoding="utf-8"))
v = infos["version"]
a = lire(v)
titre, texte = a["titre"], a["texte"]
image = "annonces/images/" + (f"v{v}.jpg" if (RACINE / "annonces" / "images" / f"v{v}.jpg").exists() else "bandeau.jpg")
sortie = {"version": v, "titre": titre, "texte": texte, "image": BRUT + image,
          "telephone": JEU, "pc": JEU + "installer/", "logo": JEU + "logo-v52.jpg"}
(RACINE / "annonces" / "derniere.json").write_text(json.dumps(sortie, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("annonces/derniere.json : version", v)
