"""Format commun au jeu, au webhook et au bot Discord."""
import json
from pathlib import Path

DRAPEAUX = ("🇫🇷", "🇬🇧", "🇪🇸")


def verifier(data):
    titres = data["titre"].split(" · ")
    lignes = data["texte"]
    if not isinstance(lignes, list) or len(lignes) != 3 or len(titres) != 3:
        raise ValueError("Trois titres et trois textes attendus (FR, EN, ES)")
    textes = []
    for drapeau, ligne in zip(DRAPEAUX, lignes):
        if not ligne.startswith(drapeau):
            raise ValueError(f"Ligne attendue pour {drapeau}")
        textes.append(ligne[len(drapeau):].strip())
    for groupe in (titres, textes):
        valeurs = {" ".join(t.casefold().split()) for t in groupe}
        if "" in valeurs or len(valeurs) != 3:
            raise ValueError("Titre ou texte manquant ou dupliqué")
    for champ, maximum in ((data["titre"], 256), ("\n\n".join(lignes), 3500)):
        if len(champ.encode("utf-16-le")) // 2 > maximum:
            raise ValueError("Annonce trop longue pour Discord")
    return data


def lire(version):
    fichier = Path(__file__).with_name(f"v{version}.json")
    try:
        return verifier(json.loads(fichier.read_text(encoding="utf-8")))
    except (OSError, ValueError, TypeError, KeyError, AttributeError) as exc:
        raise SystemExit(f"Annonce FR/EN/ES obligatoire dans {fichier.name} (modèle v168.json) — {exc}")
