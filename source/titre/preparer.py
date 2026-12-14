#!/usr/bin/env python3
"""Prépare le loup de l'écran titre à partir de la peinture du logo (mobile/logo-v52.jpg, qui n'est pas modifié) :
le loup est détouré, et une seconde image donne son relief (rouge), sa forme (vert) et sa mâchoire (bleu).
Usage : python3 preparer.py   → loup.json"""
import base64, io, json, pathlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter

ici = pathlib.Path(__file__).resolve().parent
logo = Image.open(ici.parent.parent / "mobile" / "logo-v52.jpg").convert("RGB")
# tous les points sont en pixels de cette découpe agrandie deux fois (1140 × 760)
art = logo.crop((150, 0, 720, 380)).resize((1140, 760), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))

def polygone(points, flou):
    m = Image.new("L", art.size, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(flou)), np.float32) / 255

contour = [(362,18),(378,55),(400,95),(425,115),(455,130),(470,92),(492,130),(522,140),(566,145),(582,175),(630,193),(680,213),(702,222),(720,255),
    (746,274),(786,308),(800,340),(830,361),(880,377),(915,388),(922,405),(906,421),(901,446),(886,461),(862,468),(846,481),(839,507),(827,481),
    (815,479),(805,501),(792,501),(800,465),(778,455),(742,441),(716,446),(724,474),(719,498),(750,528),(772,529),(779,544),(808,549),(792,575),
    (771,585),(783,599),(766,606),(746,613),(726,637),(712,626),(714,605),(690,592),(662,578),(628,576),(642,610),(668,632),(702,655),(752,668),
    (792,700),(720,712),(640,725),(560,735),(430,740),(300,735),(150,735),(40,725),(10,692),(42,640),(2,652),(30,592),(2,600),(2,520),(42,480),
    (2,490),(2,420),(52,395),(2,372),(2,340),(62,335),(112,320),(40,300),(82,285),(25,263),(110,278),(170,250),(190,244),(150,200),(104,141),
    (152,170),(200,199),(260,205),(238,188),(310,198),(320,150),(335,95),(350,45)]
machoire = [(668,492),(720,496),(750,528),(772,529),(779,544),(808,549),(792,575),(771,585),(783,599),(746,613),(726,637),(712,626),(690,592),(662,578),(648,540)]

# l'ornement de métal du logo passe devant le cou : on repeint le poil à sa place
ornement = polygone([(500,535),(522,590),(548,605),(522,625),(525,685),(578,722),(525,735),(510,760),(488,760),(470,735),(430,722),(480,690),(482,625),(462,606),(482,590)], 0)
trou = cv2.dilate((ornement > .5).astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
pix = cv2.inpaint(np.asarray(art), trou, 9, cv2.INPAINT_TELEA)

y, x = np.mgrid[0:760, 0:1140].astype(np.float32)
fondu = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1)
forme = polygone(contour, 1.6) * fondu(2, 90, x) * (1 - fondu(575, 700, y))   # la crinière et le cou se perdent dans la brume

dur = (polygone(contour, 0) > .5).astype(np.uint8)
dist = cv2.distanceTransform(dur, cv2.DIST_L2, 5)
relief = np.sqrt(np.clip(dist / 110, 0, 1)) * .62
lum = cv2.GaussianBlur(cv2.cvtColor(pix, cv2.COLOR_RGB2GRAY), (0, 0), 3).astype(np.float32) / 255
relief += lum * .14
bosse = lambda cx, cy, rx, ry, h: h * np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
relief += bosse(820, 405, 120, 55, .3) + bosse(690, 300, 80, 45, .22) + bosse(640, 420, 110, 90, .12) + bosse(735, 585, 55, 40, .12)
relief -= bosse(728, 490, 48, 42, .2)
relief = cv2.GaussianBlur(np.clip(relief, 0, 1), (0, 0), 7)
bouche = polygone(machoire, 9)

def jpg(a, taille=None, q=88):
    im = Image.fromarray(a)
    if taille:
        im = im.resize(taille, Image.LANCZOS)
    f = io.BytesIO()
    im.save(f, "JPEG", quality=q, subsampling=0)
    return base64.b64encode(f.getvalue()).decode()

donnees = (np.dstack([relief, forme, bouche]) * 255).astype(np.uint8)
sortie = {"art": jpg(pix), "relief": jpg(donnees, (570, 380), 92)}
(ici / "loup.json").write_text(json.dumps(sortie, separators=(",", ":")))
Image.fromarray((pix * forme[..., None]).astype(np.uint8)).save("/tmp/loup_detoure.png")
print((ici / "loup.json").stat().st_size)
