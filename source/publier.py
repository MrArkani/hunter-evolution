#!/usr/bin/env python3
"""Fabrique jeu.html (tout inclus) et version.json à partir des sources.
Usage : python3 source/publier.py "Nouveauté 1" "Nouveauté 2" ...
Chaque publication augmente le numéro de version ; il suffit ensuite de commit et push."""
import base64, hashlib, json, pathlib, re, subprocess, sys
racine = pathlib.Path(__file__).resolve().parent.parent
fichier_version = racine / "version.json"
ancienne = json.loads(fichier_version.read_text(encoding="utf-8"))["version"] if fichier_version.exists() else 0
if sys.argv[1:] != ["--lanceur"]:
    sys.path.insert(0, str(racine / "annonces"))
    from trilingue import lire
    lire(ancienne + 1)

src = racine / "source"
def image_mobile(nom, mime):
    return "data:image/" + mime + ";base64," + base64.b64encode((racine / "mobile" / nom).read_bytes()).decode()

logo = image_mobile("logo-v52.jpg", "jpeg")
favicon = image_mobile("favicon.png", "png")

# le lanceur est aussi mis à jour : page autonome avec ses polices et son image de secours
lanceur = (src / "lanceur-source.html").read_text(encoding="utf-8")
polices = ""
for famille, fichier, g in [("Chakra Petch", "chakra-petch", 600), ("Inter", "inter", 400), ("Teko", "teko", 500), ("Teko", "teko", 700)]:
    d = base64.b64encode((src / "polices" / f"{fichier}-latin-{g}-normal.woff2").read_bytes()).decode()
    polices += f'@font-face{{font-family:"{famille}";font-weight:{g};src:url(data:font/woff2;base64,{d})}}\n'
fond = "data:image/jpeg;base64," + base64.b64encode((src / "titre" / "fond.jpg").read_bytes()).decode()
lanceur = lanceur.replace("../mobile/logo-v52.jpg", logo).replace("../mobile/favicon.png", favicon)
for nom in ("Mode-Avion.mp3","Entre-nous-deux.mp3","Pas-des-mots.mp3","J-y-resiste-pas.mp3"):
    mp3 = (src / nom).read_bytes()
    lanceur = lanceur.replace(nom, "data:audio/mpeg;base64," + base64.b64encode(mp3).decode())
lanceur = lanceur.replace("FACES", polices).replace("url(FOND)", f"url({fond})").replace("NOXIRA", "data:image/jpeg;base64," + base64.b64encode((src / "partenaires" / "noxira.jpg").read_bytes()).decode()).encode("utf-8")
(racine / "lanceur.html").write_bytes(lanceur)
# « --lanceur » : ne republie que le lanceur, sans toucher au jeu
if sys.argv[1:] == ["--lanceur"]:
    fichier = racine / "version.json"
    infos = json.loads(fichier.read_text(encoding="utf-8"))
    infos["lanceur"] = {"taille": len(lanceur), "sha256": hashlib.sha256(lanceur).hexdigest()}
    fichier.write_text(json.dumps(infos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sys.exit()

h = (src / "jeu-source.html").read_text(encoding="utf-8")

def remplacer(a, b):
    global h
    assert h.count(a) == 1, f"introuvable : {a[:60]}"
    h = h.replace(a, b)

i = h.index('<link rel="stylesheet" href="https://fonts.googleapis.com')
faces = ""
for famille, fichier, graisses in [("Chakra Petch", "chakra-petch", [600, 700]), ("Inter", "inter", [400, 600]), ("Teko", "teko", [500, 700])]:
    for g in graisses:
        d = base64.b64encode((src / "polices" / f"{fichier}-latin-{g}-normal.woff2").read_bytes()).decode()
        faces += f'@font-face{{font-family:"{famille}";font-weight:{g};src:url(data:font/woff2;base64,{d}) format("woff2")}}\n'
h = h[:i] + "<style>\n" + faces + "</style>" + h[h.index("\n", i):]
# bouton « Quitter », propre à l'application
remplacer('${bouton("reglages","Réglages")}</div></nav>', '${bouton("reglages","Réglages")}${MOBILE?"":bouton("quitter","Quitter")}</div></nav>')
remplacer('else if(a==="aide"){aide();return}', 'else if(a==="aide"){aide();return}\n  else if(a==="quitter"){sauver();window.top.close();return}')
# les textes affichés passent par TR(...) pour pouvoir être traduits (voir source/langues/)
anglais = src / "langues" / "anglais.json"
def traduisible(code):
    r = subprocess.run(["node", str(src / "langues" / "traduire.js"), str(anglais)], input=code, capture_output=True, encoding="utf-8")
    assert r.returncode == 0, "traduction impossible :\n" + r.stderr
    return r.stdout
h = re.sub(r"<script>([\s\S]*?)</script>", lambda m: "<script>" + traduisible(m.group(1)) + "</script>", h)
# Les clients mobile et PC téléchargent un seul fichier autonome.
textures = {
    fichier.stem.split("_")[0]: "data:image/jpeg;base64," + base64.b64encode(fichier.read_bytes()).decode()
    for fichier in sorted((src / "textures").glob("*.jpg"))
}
remplacer('<link rel="stylesheet" href="campagne.css">', "<style>" + (src / "campagne.css").read_text(encoding="utf-8") + "</style>")
remplacer("__TEXTURES_MONDE__", json.dumps(textures))
# La vidéo est servie à part pour limiter la taille de chaque mise à jour du jeu.
generique_karhun = src / "films" / "karhun.mp4"
video_karhun = ""
if generique_karhun.is_file():
    empreinte_video = hashlib.sha256(generique_karhun.read_bytes()).hexdigest()[:16]
    video_karhun = ("https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/"
                    f"source/films/karhun.mp4?v={empreinte_video}")
for f in ("anime.js", "scenes.js", "chroniques.js", "cimetiere.js", "quetes.js", "campagne.js", "peuples.js", "villages.js", "karhun.js", "royaumes.js", "heritage.js", "souvenirs.js"):
    code = traduisible((src / f).read_text(encoding="utf-8"))
    if f == "karhun.js":
        code = code.replace("__GENERIQUE_KARHUN__", video_karhun)
    remplacer(f'<script src="{f}"></script>', "<script>" + code + "</script>")
remplacer("const TRADUCTIONS={}", "const TRADUCTIONS=" + json.dumps({code: json.loads((src / "langues" / nom).read_text(encoding="utf-8")) for code, nom in (("en", "anglais.json"), ("es", "espagnol.json"))}, ensure_ascii=False, separators=(",", ":")))
# l'écran titre et la tête du loup en 3D
remplacer('<script src="titre.js"></script>', "<script>" + (src / "titre.js").read_text(encoding="utf-8").replace("const LOUP_TITRE={};", "const LOUP_TITRE=" + (src / "titre" / "loup.json").read_text() + ";") + "</script>")
three = (src / "three.min.js").read_text(encoding="utf-8")
remplacer('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', "<script>" + three + "</script>")
# les cris des animaux sont rangés dans la page
cris = {}
for f in sorted((src / "sons").glob("*.mp3")):
    cris.setdefault(f.stem.rsplit("-", 1)[0], []).append(base64.b64encode(f.read_bytes()).decode())
reliques = base64.b64encode((src / "inventaire" / "reliques-invocation.webp").read_bytes()).decode()
remplacer('const URL_RELIQUES="inventaire/reliques-invocation.webp";', f'const URL_RELIQUES="data:image/webp;base64,{reliques}";')
portraits = {
    f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()
    for f in sorted((src / "inventaire" / "creatures").glob("*.webp"))
}
remplacer("const PORTRAITS_INVOCATION={}", "const PORTRAITS_INVOCATION=" + json.dumps(portraits, separators=(",", ":")))
remplacer("url(NOXIRA_IMG)", "url(data:image/jpeg;base64," + base64.b64encode((src / "partenaires" / "noxira.jpg").read_bytes()).decode() + ")")
remplacer("const ENREGISTREMENTS={}", "const ENREGISTREMENTS=" + json.dumps(cris, separators=(",", ":")))
remplacer("HERITAGE_TIMING", (src / "voix" / "heritage.json").read_text(encoding="utf-8"))
remplacer("HERITAGE_VOIX", "data:audio/mpeg;base64," + base64.b64encode((src / "voix" / "heritage.mp3").read_bytes()).decode())
# les voix enregistrées et les bruitages
# réserves de voix par personnage : l'empreinte sert de numéro de version pour le cache de l'appareil
import hashlib
packs = {f.stem: hashlib.sha1(f.read_bytes()).hexdigest()[:10] for f in sorted((src / "voix" / "packs").glob("*.json"))}
remplacer("const PACKS_VOIX={}", "const PACKS_VOIX=" + json.dumps(packs))
remplacer("const REPLIQUES={},", "const REPLIQUES=" + (src / "voix" / "voix.json").read_text(encoding="utf-8") + ",")
# les dragons en 3D aussi
dragons = {n: {e: base64.b64encode((src / "dragons" / f"{n}.{x}").read_bytes()).decode() for e, x in (("bin", "bin"), ("img", "jpg"))} | {"rig": json.loads((src / "dragons" / f"{n}.ailes.json").read_text())} for n in ("rouge", "wyvern")}
for n in ("garou", "yeti", "golem", "loup", "hyene", "loupblanc", "chacal", "cerbere", "sanglier", "phacochere", "ourspolaire", "grizzly", "croco", "komodo",
          "tarentule", "araigneeloup", "araigneegeante", "scorpion", "scarabee", "zombie", "zombiefemme", "demon", "faucheur", "pharaon", "harpie"):
    dragons[n] = {e: base64.b64encode((src / "monstres" / f"{n}.{x}").read_bytes()).decode() for e, x in (("bin", "bin"), ("img", "jpg"))} | {"rig": json.loads((src / "monstres" / f"{n}.os.json").read_text())}
remplacer("const MODELES={}", "const MODELES=" + json.dumps(dragons, separators=(",", ":")))
# iPhone : plein écran depuis l'écran d'accueil, avec son icône
icone = "data:image/png;base64," + base64.b64encode((src / "icone-180.png").read_bytes()).decode()
h = h.replace("../mobile/logo-v52.jpg", logo)
tete = ('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Hunter">'
        f'<link rel="apple-touch-icon" href="{icone}"><link rel="icon" href="{favicon}">')
page = ('<!doctype html><html lang="fr"><head>' + tete + '</head><body>\n'
        + h + "\n</body></html>\n").encode("utf-8")

(racine / "jeu.html").write_bytes(page)
infos = {"version": ancienne + 1, "taille": len(page), "sha256": hashlib.sha256(page).hexdigest(),
         "nouveautes": sys.argv[1:] or ["Améliorations diverses"],
         "lanceur": {"taille": len(lanceur), "sha256": hashlib.sha256(lanceur).hexdigest()}}
fichier_version.write_text(json.dumps(infos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("version", infos["version"], "-", len(page), "octets")
subprocess.run([sys.executable, str(racine / "annonces" / "derniere.py")], check=True)
