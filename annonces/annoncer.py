#!/usr/bin/env python3
"""Annonce la version publiée sur Discord (lancé tout seul par GitHub, voir .github/workflows/annonce.yml).

L'adresse du webhook est un secret du dépôt nommé DISCORD_WEBHOOK : ne jamais l'écrire dans un fichier.
Pour une annonce soignée : annonces/vNN.json (« titre » et « texte ») et annonces/images/vNN.jpg.
Sans eux, le message reprend les nouveautés de version.json.
Essai sans rien envoyer : python3 annonces/annoncer.py --essai
"""
import json, os, sys, urllib.request, uuid
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
TELEPHONE = "https://mrarkani.github.io/hunter-evolution/"
PC = TELEPHONE + "installer/"


def message():
    infos = json.loads((RACINE / "version.json").read_text(encoding="utf-8"))
    v = infos["version"]
    perso = RACINE / "annonces" / f"v{v}.json"
    if perso.exists():
        a = json.loads(perso.read_text(encoding="utf-8"))
        titre, lignes = a["titre"], a["texte"]
    else:
        titre, lignes = "🐺 Nouvelle mise à jour !", ["🔸 " + n for n in infos.get("nouveautes", [])]
    image = RACINE / "annonces" / "images" / f"v{v}.jpg"
    if not image.exists():
        image = image.with_name("bandeau.jpg")
    encart = {
        "title": titre[:256],
        "description": "\n\n".join(lignes)[:3500],
        "color": 0xC8102E,
        "thumbnail": {"url": TELEPHONE + "logo-v52.jpg"},
        "image": {"url": "attachment://annonce.jpg"},
        "fields": [
            {"name": "📱 Sur téléphone", "value": f"[Ouvrir le jeu]({TELEPHONE})", "inline": True},
            {"name": "💻 Sur PC", "value": f"[Installer]({PC}) · déjà installé ? relance-le", "inline": True},
        ],
        "footer": {"text": f"Hunter Evolution · version {v}"},
    }
    # les mentions sont coupées : une annonce ne doit jamais réveiller tout le serveur par accident
    return v, {"username": "Hunter Evolution", "avatar_url": TELEPHONE + "logo-v52.jpg",
               "embeds": [encart], "allowed_mentions": {"parse": []}}, image


def envoyer(adresse, corps, image):
    bord = uuid.uuid4().hex
    donnees = (f'--{bord}\r\nContent-Disposition: form-data; name="payload_json"\r\n'
               f"Content-Type: application/json\r\n\r\n{json.dumps(corps)}\r\n"
               f'--{bord}\r\nContent-Disposition: form-data; name="files[0]"; filename="annonce.jpg"\r\n'
               f"Content-Type: image/jpeg\r\n\r\n").encode() + image.read_bytes() + f"\r\n--{bord}--\r\n".encode()
    demande = urllib.request.Request(adresse, donnees, {
        "Content-Type": "multipart/form-data; boundary=" + bord, "User-Agent": "HunterEvolution (annonces, 1.0)"})
    with urllib.request.urlopen(demande, timeout=60) as reponse:
        print("Annonce envoyée :", reponse.status)


def deja_annoncee(v):
    """Sur un push, on n'annonce que si le numéro de version a changé."""
    avant = os.environ.get("AVANT", "")
    depot = os.environ.get("GITHUB_REPOSITORY", "")
    if not avant.strip("0") or not depot:
        return False
    try:
        url = f"https://raw.githubusercontent.com/{depot}/{avant}/version.json"
        with urllib.request.urlopen(url, timeout=30) as r:
            return json.load(r)["version"] == v
    except Exception as e:  # ancienne version illisible : on annonce
        print("Version précédente illisible :", e)
        return False


if __name__ == "__main__":
    v, corps, image = message()
    if "--essai" in sys.argv:
        print(json.dumps(corps, ensure_ascii=False, indent=2), "\nimage :", image.name)
        sys.exit()
    adresse = os.environ.get("DISCORD_WEBHOOK", "").strip()
    if not adresse:
        print("Pas encore de secret DISCORD_WEBHOOK : aucune annonce.")
    elif deja_annoncee(v):
        print(f"La version {v} n'a pas changé : aucune annonce.")
    else:
        envoyer(adresse, corps, image)
