"""Peint la tête de face (face.js) et l'ajoute à loup.json. Usage : python3 source/titre/peindre_face.py [apercu.png]"""
import base64, io, json, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ici = pathlib.Path(__file__).resolve().parent
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page()
    erreurs = []
    p.on("pageerror", lambda e: erreurs.append(str(e)))
    p.set_content("<body></body>")
    p.add_script_tag(content=(ici / "face.js").read_text())
    if erreurs: raise SystemExit(erreurs)
    png = base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL()").split(",")[1])
    b.close()
im = Image.open(io.BytesIO(png)).convert("RGBA")
if len(sys.argv) > 1:
    fond = Image.new("RGBA", im.size, (40, 4, 6, 255)); fond.alpha_composite(im); fond.save(sys.argv[1])
s = io.BytesIO(); im.save(s, "WEBP", quality=88, method=6)
d = json.loads((ici / "loup.json").read_text()); d["face"] = base64.b64encode(s.getvalue()).decode()
(ici / "loup.json").write_text(json.dumps(d))
print("face", len(d["face"]))
