"""La pièce de la monnaie du jeu (les Lunes) : une petite police en couleur à un seul signe, U+E000.
   python3 source/lune.py   réécrit la règle @font-face dans source/jeu-source.html (demande fonttools)."""
import base64, io, math, pathlib, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

def cercle(pen, x, y, r, n=16):
    """un cercle plein, dans le sens des aiguilles d'une montre"""
    k = r / math.cos(math.pi / n)
    pts = []
    for i in range(n):
        a, b = -2 * math.pi * i / n, -2 * math.pi * (i + .5) / n
        pts.append(((x + r * math.cos(a), y + r * math.sin(a)), (x + k * math.cos(b), y + k * math.sin(b))))
    q = lambda p: (round(p[0]), round(p[1]))
    pen.moveTo(q(pts[0][0]))
    for i in range(n):
        pen.qCurveTo(q(pts[i][1]), q(pts[(i + 1) % n][0]))
    pen.closePath()

def croissant(pen, x, y, r):
    """un croissant de lune : l'arc de gauche d'un grand cercle, refermé par un arc plus creux"""
    haut, bas = math.radians(62), math.radians(-62)
    grand = [(x + r * math.cos(a), y + r * math.sin(a)) for a in [haut + (2 * math.pi - (haut - bas)) * i / 20 for i in range(21)]]
    p, q = grand[0], grand[-1]
    creux = [((1 - t) ** 2 * q[0] + 2 * t * (1 - t) * (x - r * .55) + t * t * p[0], (1 - t) ** 2 * q[1] + 2 * t * (1 - t) * y + t * t * p[1]) for t in [i / 12 for i in range(1, 12)]]
    pts = [(round(a), round(b)) for a, b in grand + creux]
    pts.reverse()
    pen.moveTo(pts[0])
    for p_ in pts[1:]:
        pen.lineTo(p_)
    pen.closePath()

def etoile(pen, x, y, r):
    pts = [(x + (r if i % 2 == 0 else r * .38) * math.sin(math.pi * i / 4), y + (r if i % 2 == 0 else r * .38) * math.cos(math.pi * i / 4)) for i in range(8)]
    pen.moveTo((round(pts[0][0]), round(pts[0][1])))
    for a, b in pts[1:]:
        pen.lineTo((round(a), round(b)))
    pen.closePath()

def dessin(*traits):
    pen = TTGlyphPen(None)
    for f, *a in traits:
        f(pen, *a)
    return pen.glyph()

CX, CY = 500, 350
glyphes = {".notdef": dessin(), "space": dessin(),
           # sans les couleurs : un disque seul
           "lune": dessin((cercle, CX, CY, 450)),
           "bord": dessin((cercle, CX, CY, 450)), "tranche": dessin((cercle, CX, CY, 405)), "fond": dessin((cercle, CX, CY, 335)),
           "croissant": dessin((croissant, CX - 15, CY, 250)), "etoile": dessin((etoile, CX + 135, CY + 20, 105))}
ordre = list(glyphes)
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(ordre)
fb.setupCharacterMap({0xE000: "lune", 0x20: "space"})
fb.setupGlyf(glyphes)
fb.setupHorizontalMetrics({n: (1040, fb.font["glyf"][n].xMin if hasattr(fb.font["glyf"][n], "xMin") else 0) for n in ordre})
fb.setupHorizontalHeader(ascent=850, descent=-150)
fb.setupNameTable({"familyName": "Lune", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=850, sTypoDescender=-150, usWinAscent=850, usWinDescent=150)
fb.setupPost()
fb.setupCOLR({"lune": [("bord", 0), ("tranche", 1), ("fond", 2), ("croissant", 3), ("etoile", 3)]})
fb.setupCPAL([[(.48, .31, .06, 1), (1, .84, .37, 1), (.86, .62, .14, 1), (1, .96, .78, 1)]])
sortie = io.BytesIO()
fb.save(sortie)
regle = '@font-face{font-family:"Lune";unicode-range:U+E000;font-display:block;src:url(data:font/ttf;base64,' + base64.b64encode(sortie.getvalue()).decode() + ')}'
jeu = pathlib.Path(__file__).parent / "jeu-source.html"
h = jeu.read_text(encoding="utf-8")
if '@font-face{font-family:"Lune"' in h:
    h = re.sub(r'@font-face\{font-family:"Lune"[^\n]*', regle, h)
else:
    h = h.replace("<style>\n", "<style>\n" + regle + "\n", 1)
jeu.write_text(h, encoding="utf-8")
print("police :", len(sortie.getvalue()), "octets")
