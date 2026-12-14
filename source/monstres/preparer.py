#!/usr/bin/env python3
"""Donne des os aux modèles immobiles (CC0, mint.gg) pour le jeu.
Entrée : <dossier>/<nom>.npz (points P tournés vers +z, hauteur 1, pieds à 0 ; uv U ; triangles I ; nom d'origine src)
         et <dossier>/<src>.jpg.   Sortie : <nom>.bin, <nom>.jpg, <nom>.os.json à côté de ce script.
Usage : python3 preparer.py <dossier>"""
import json, pathlib, sys
import numpy as np
from PIL import Image
ENTREE = pathlib.Path(sys.argv[1]); SORTIE = pathlib.Path(__file__).resolve().parent

def sm(a, b, x):
    """0 en a, 1 en b, en douceur (a peut être plus grand que b)"""
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Rig:
    def __init__(self, nom):
        z = np.load(ENTREE / f"{nom}.npz")
        self.nom, self.P, self.U, self.I, self.src = nom, z["P"], z["U"], z["I"], str(z["src"])
        self.n = len(self.P); self.os = [["racine", -1, 0, .5, 0]]; self.W = [np.ones(self.n)]
        self.x, self.y, self.z = self.P.T
    def bone(self, nom, parent, p):
        self.os.append([nom, parent, *[float(v) for v in p]]); self.W.append(np.zeros(self.n)); return len(self.os) - 1
    def peindre(self, b, w):
        """donne la part w de chaque point à l'os b, en la prenant aux autres"""
        w = np.clip(w, 0, 1)
        for k in range(len(self.W)): self.W[k] = self.W[k] * (1 - w)
        self.W[b] = self.W[b] + w
    def ecrire(self, famille, roles):
        W = np.stack(self.W, 1); ordre = np.argsort(-W, 1)[:, :4]
        if ordre.shape[1] < 4: ordre = np.pad(ordre, ((0, 0), (0, 4 - ordre.shape[1])))
        w = np.take_along_axis(W, ordre, 1); w /= w.sum(1, keepdims=True)
        si = np.where(w > .003, ordre, 0).astype(np.uint8); sw = np.round(w * 255).astype(np.uint8)
        ech = 32000 / np.abs(self.P).max()
        b = (np.array([self.n, self.I.size], np.uint32).tobytes() + np.round(self.P * ech).astype(np.int16).tobytes()
             + np.round(np.clip(self.U, 0, 1) * 65535).astype(np.uint16).tobytes() + self.I.astype(np.uint16).tobytes() + si.tobytes() + sw.tobytes())
        (SORTIE / f"{self.nom}.bin").write_bytes(b)
        (SORTIE / f"{self.nom}.os.json").write_text(json.dumps({"famille": famille, "ech": round(float(ech), 4),
            "os": [[n, p, *[round(v, 4) for v in q]] for n, p, *q in self.os], "roles": roles,
            "min": [round(float(v), 4) for v in self.P.min(0)], "max": [round(float(v), 4) for v in self.P.max(0)]}, separators=(",", ":")))
        Image.open(ENTREE / f"{self.src}.jpg").convert("RGB").resize((640, 640), Image.LANCZOS).save(SORTIE / f"{self.nom}.jpg", quality=80)
        parts = [int((np.argmax(W, 1) == k).sum()) for k in range(len(self.os))]
        print(f"{self.nom:14s} {famille:6s} {len(b)//1024} ko  points par os {parts}")

# ---------- quatre pattes ----------
def quadrupede(nom, yh, av, ar, hw, nuque, tete, nez, queue, xq=.06, cote=.0):
    """yh : hauteur des hanches ; av/ar = (z du pied, z de la hanche) ; nuque, tete, nez, queue = (z, y)"""
    r = Rig(nom); x, y, z = r.x, r.y, r.z
    n = r.bone("nuque", 0, (0, nuque[1], nuque[0])); t = r.bone("tete", n, (0, tete[1], tete[0]))
    pts = [np.array((q[1], q[0])) for q in queue]
    q1 = r.bone("queue1", 0, (0, queue[0][1], queue[0][0])); q2 = r.bone("queue2", q1, (0, queue[1][1], queue[1][0]))
    # la queue : derrière le bassin, et au milieu quand elle descend entre les pattes
    tz = queue[0][0]
    dans_queue = sm(tz + .07, tz - .05, z) * np.maximum(sm(yh - .06, yh + .06, y), (np.abs(x) < xq).astype(float))
    r.peindre(q1, dans_queue); r.peindre(q2, dans_queue * sm(queue[1][0] + .06, queue[1][0] - .06, z))
    d = np.array((nez[0] - nuque[0], nez[1] - nuque[1])); L2 = d @ d
    s = ((z - nuque[0]) * d[0] + (y - nuque[1]) * d[1]) / L2
    s_tete = ((tete[0] - nuque[0]) * d[0] + (tete[1] - nuque[1]) * d[1]) / L2
    cou = sm(-.22, .22, s) * sm(yh - .08, yh + .1, y)
    r.peindre(n, cou); r.peindre(t, cou * sm(s_tete - .16, s_tete + .08, s))
    pattes = []
    for avant, (zf, zh) in ((1, av), (0, ar)):
        for sg in (1, -1):
            haut = r.bone(f"patte{avant}{sg}h", 0, (sg * .12, yh + .06, zh))
            zk = zf + (zh - zf) * .5 + (-.03 if avant else -.06)
            bas = r.bone(f"patte{avant}{sg}b", haut, (sg * .12, yh * .52, zk))
            zc = zf + (zh - zf) * np.clip(y / yh, 0, 1)
            w = sm(hw * 1.45, hw * .75, np.abs(z - zc)) * sm(yh + .16, yh - .08, y) * sm(-.015, .035, sg * x - cote) * (1 - dans_queue)
            b = sm(yh * .52 + .06, yh * .52 - .06, y)
            r.peindre(haut, w * (1 - b)); r.peindre(bas, w * b)
            pattes.append([haut, bas, avant, sg])
    r.ecrire("quad", {"nuque": n, "tete": t, "queue": [q1, q2], "pattes": pattes})

# ---------- reptiles : pattes sur les côtés, longue queue ----------
def reptile(nom, yh, pieds, nuque, tete, queue, rayon):
    """pieds : 4 x (xhanche, zhanche, xpied, zpied, avant) ; queue : 3 points (x, y, z)"""
    r = Rig(nom); x, y, z = r.x, r.y, r.z
    n = r.bone("nuque", 0, (0, nuque[1], nuque[0])); t = r.bone("tete", n, (0, tete[1], tete[0]))
    qs, p = [], 0
    for i, q in enumerate(queue): p = r.bone(f"queue{i}", p, q); qs.append(p)
    pattes_z = []
    for i, (q, o) in enumerate(zip(queue, qs)): r.peindre(o, sm(q[2] + .12, q[2] - .12, z))
    cou = sm(nuque[0] - .15, nuque[0] + .2, z); r.peindre(n, cou); r.peindre(t, sm(tete[0] - .15, tete[0] + .1, z))
    pattes = []
    for k, (xh, zh, xf, zf, avant) in enumerate(pieds):
        sg = 1 if xf > 0 else -1
        a, b_ = np.array((xh, zh)), np.array((xf, zf)); d = b_ - a; L2 = d @ d
        s = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / L2, 0, 1.3)
        dist = np.hypot(x - a[0] - s * d[0], z - a[1] - s * d[1])
        w = sm(rayon * 1.5, rayon * .8, dist) * sm(abs(xh) - .1, abs(xh) + .08, sg * x) * sm(yh + .2, yh, y)
        haut = r.bone(f"patte{k}h", 0, (xh, yh, zh)); mx, mz = a + d * .55
        bas = r.bone(f"patte{k}b", haut, (mx, yh * .55, mz))
        bb = sm(.4, .65, s)
        r.peindre(haut, w * (1 - bb)); r.peindre(bas, w * bb)
        pattes.append([haut, bas, avant, sg])
    r.ecrire("reptile", {"nuque": n, "tete": t, "queue": qs, "pattes": pattes})

# ---------- huit (ou six) pattes ----------
def dist_patte(P, pts):
    """distance à la ligne brisée, et position le long de celle-ci"""
    d = np.full(len(P), 1e9); le = np.zeros(len(P)); cumul = 0
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a, float), np.array(b, float); v = b - a; L = np.linalg.norm(v)
        s = np.clip((P - a) @ v / (v @ v), 0, 1); e = np.linalg.norm(P - a - s[:, None] * v, axis=1)
        m = e < d; d[m] = e[m]; le[m] = cumul + s[m] * L; cumul += L
    return d, le

def rampant(nom, corps, pattes, rayon=.16, bouche=None, queue=None, pinces=None):
    """corps : ellipsoïdes (centre, rayons) ; pattes : listes [hanche, genou, bout] côté +x (le côté -x est son reflet)"""
    r = Rig(nom); P = r.P
    dedans = np.zeros(r.n)
    for c, rr in corps: dedans = np.maximum(dedans, sm(1.22, .98, np.linalg.norm((P - c) / rr, axis=1)))
    tete = r.bone("tete", 0, bouche[0]) if bouche else None
    if bouche: r.peindre(tete, sm(bouche[0][2] - .06, bouche[0][2] + .08, r.z) * sm(bouche[1] + .06, bouche[1] - .02, np.abs(r.x)) * sm(.9, .75, r.y))
    specs = []
    for sg in (1, -1):
        for i, p in enumerate(pattes):
            specs.append((i, sg, [(q[0] * sg, q[1], q[2]) for q in p]))
    D = np.stack([dist_patte(P, p)[0] for _, _, p in specs]); proche = np.argmin(D, 0)
    liste = []
    for k, (i, sg, p) in enumerate(specs):
        haut = r.bone(f"patte{i}{sg}h", 0, p[0]); bas = r.bone(f"patte{i}{sg}b", haut, p[1])
        d, le = dist_patte(P, p); L1 = np.linalg.norm(np.subtract(p[1], p[0]))
        w = (proche == k) * sm(rayon * 1.35, rayon * .85, d) * (1 - dedans) * sm(0, L1 * .5, le) * (sg * r.x > 0)
        b = sm(L1 - .07, L1 + .07, le)
        r.peindre(haut, w * (1 - b)); r.peindre(bas, w * b)
        liste.append([haut, bas, i, sg])
    roles = {"pattes": liste}
    if tete: roles["tete"] = tete
    if pinces:
        roles["pinces"] = []
        for sg in (1, -1):
            epaule, poignet = [(q[0] * sg, q[1], q[2]) for q in pinces]
            a = r.bone(f"bras{sg}", 0, epaule); b = r.bone(f"pince{sg}", a, poignet)
            w = sm(.13, .18, sg * r.x) * sm(.07, .13, r.z) * sm(.02, .07, r.y)
            w2 = w * sm(poignet[2] - .06, poignet[2] + .05, r.z) * sm(.17, .22, sg * r.x)
            r.peindre(a, w); r.peindre(b, w2); roles["pinces"].append([a, b, sg])
    if queue:
        qs, p = [], 0
        for i, q in enumerate(queue): p = r.bone(f"queue{i}", p, q); qs.append(p)
        arc = ((r.y > .42) & (np.abs(r.x) < .14)) | ((r.z < -.34) & (r.y > .3) & (np.abs(r.x) < .14))
        d, le = dist_patte(P, list(queue) + [(0, .84, .12)]); cumul = 0
        for i, o in enumerate(qs):
            r.peindre(o, arc * sm(cumul - .06, cumul + .06, le))
            if i + 1 < len(queue): cumul += np.linalg.norm(np.subtract(queue[i + 1], queue[i]))
        roles["queue"] = qs
    r.ecrire("insecte", roles)

# ---------- debout sur deux jambes ----------
def humain(nom, epaule=None, coude=None, main=None, bras=None, hanche=(.06, .47), cou=.83, jupe=False, ailes=None, faux=None):
    r = Rig(nom); x, y, z = r.x, r.y, r.z
    torse = r.bone("torse", 0, (0, .5, 0)); r.peindre(torse, sm(.44, .56, y))
    tete = r.bone("tete", torse, (0, cou, 0)); r.peindre(tete, sm(cou - .02, cou + .04, y) * sm(.16, .11, np.abs(x)))
    jambes, les_bras = [], []
    if hanche:
        for sg in (1, -1):
            h = r.bone(f"jambe{sg}h", 0, (sg * hanche[0], hanche[1], 0)); b = r.bone(f"jambe{sg}b", h, (sg * hanche[0], .26, .005))
            w = sm(hanche[1] + .05, hanche[1] - .1, y) * sm(-.02, .03, sg * x)
            if jupe: w = w * .45
            bb = sm(.3, .22, y) * (1 if not jupe else .3)
            r.peindre(h, w * (1 - bb)); r.peindre(b, w * bb); jambes.append([h, b, sg])
    if epaule:
        for sg in (1, -1):
            e, c_, m = [(sg * q[0], q[1], q[2]) for q in (epaule, coude, main)]
            a = r.bone(f"bras{sg}h", torse, e); b = r.bone(f"bras{sg}b", a, c_); bout = r.bone(f"bras{sg}m", b, m)
            d, le = dist_patte(r.P, [e, c_, m]); L1 = np.linalg.norm(np.subtract(c_, e))
            w = bras(x * sg, y, z) * sm(0, .07, le) * (sg * x > 0)
            bb = sm(L1 - .04, L1 + .04, le)
            r.peindre(a, w * (1 - bb)); r.peindre(b, w * bb); les_bras.append([a, b, bout, sg])
    roles = {"torse": torse, "tete": tete, "jambes": jambes, "bras": les_bras}
    if ailes:
        roles["ailes"] = []
        for sg in (1, -1):
            a = r.bone(f"aile{sg}", torse, (sg * ailes[0], ailes[1], ailes[2]))
            r.peindre(a, ailes[3](x * sg, y, z) * (sg * x > 0)); roles["ailes"].append([a, sg])
    if faux:
        f = r.bone("faux", torse, (0, .66, .02)); r.peindre(f, faux(x, y, z)); roles["faux"] = f
    r.ecrire("homme", roles)

# ---------- les mesures de chaque modèle (prises sur des vues à l'échelle) ----------
quadrupede("loup", .45, (.33, .30), (-.28, -.26), .11, (.26, .64), (.47, .78), (.70, .70), [(-.36, .62), (-.52, .48), (-.68, .36)])
quadrupede("hyene", .45, (.19, .15), (-.47, -.43), .12, (.18, .66), (.41, .82), (.60, .76), [(-.53, .62), (-.57, .4), (-.58, .2)], xq=.045)
quadrupede("loupblanc", .45, (.31, .28), (-.27, -.26), .11, (.27, .65), (.47, .79), (.68, .70), [(-.35, .62), (-.52, .48), (-.68, .35)])
quadrupede("chacal", .45, (.26, .24), (-.30, -.26), .11, (.22, .62), (.42, .76), (.61, .71), [(-.36, .60), (-.50, .42), (-.63, .25)])
quadrupede("cerbere", .42, (.32, .22), (-.27, -.30), .13, (.17, .55), (.36, .80), (.60, .78), [(-.36, .40), (-.50, .34), (-.60, .45)])
quadrupede("sanglier", .42, (.20, .14), (-.42, -.42), .12, (.22, .68), (.43, .66), (.68, .50), [(-.56, .68), (-.64, .55), (-.70, .42)], xq=.05)
quadrupede("phacochere", .42, (.12, .08), (-.48, -.45), .12, (.17, .65), (.39, .69), (.62, .52), [(-.54, .72), (-.61, .85), (-.66, .98)], xq=.04)
quadrupede("ourspolaire", .38, (.10, .08), (-.42, -.40), .17, (.20, .66), (.38, .70), (.59, .60), [(-.57, .60), (-.59, .55), (-.60, .50)], xq=.04)
quadrupede("grizzly", .38, (.12, .08), (-.40, -.40), .17, (.20, .68), (.40, .72), (.61, .62), [(-.57, .55), (-.59, .48), (-.60, .42)], xq=.04)
reptile("croco", .45, [(.42, .62, .9, .72, 1), (-.42, .62, -.9, .72, 1), (.42, -.55, .7, -.7, 0), (-.42, -.55, -.7, -.7, 0)],
        (.62, .6), (1.0, .7), [(0, .55, -.72), (-.3, .55, -1.12), (-.78, .6, -1.4)], .28)

def komodo():
    z_ = np.load(ENTREE / "komodo.npz"); P = z_["P"]
    bas = P[(P[:, 1] < .12) & (np.abs(P[:, 0]) > .08)]
    pieds = []
    for sg in (1, -1):
        q = bas[sg * bas[:, 0] > 0]; c = np.array([q[:, 2].min(), q[:, 2].max()])
        for _ in range(20):
            g = np.abs(q[:, 2, None] - c).argmin(1); c = np.array([q[g == k, 2].mean() for k in (0, 1)])
        for k, avant in ((1, 1), (0, 0)):
            f = q[g == k].mean(0); pieds.append((sg * .14, f[2], f[0], f[2], avant))
    print("komodo pieds", np.round(pieds, 2).tolist())
    reptile("komodo", .42, pieds, (.6, .65), (1.0, .82), [(0, .55, -.35), (0, .5, -.75), (0, .45, -1.15)], .15)
komodo()

def miroir(*p): return [list(p)]
rampant("tarentule", [((0, .47, .13), (.19, .2, .31)), ((0, .67, -.36), (.33, .34, .34))],
    [[(.14, .45, .25), (.27, .57, .44), (.39, 0, .69)], [(.17, .45, .16), (.45, .6, .26), (.76, 0, .31)],
     [(.17, .45, .07), (.45, .63, .06), (.76, 0, .08)], [(.13, .45, -.03), (.36, .66, -.23), (.64, 0, -.52)]], .12, bouche=((0, .45, .3), .14))
rampant("araigneeloup", [((0, .62, .1), (.3, .27, .42)), ((0, .67, -.7), (.37, .34, .43))],
    [[(.24, .6, .32), (.5, .76, .7), (.85, 0, 1.2)], [(.28, .6, .2), (.66, .76, .3), (1.22, 0, .43)],
     [(.28, .6, 0), (.64, .78, -.17), (1.17, 0, -.46)], [(.22, .6, -.14), (.5, .8, -.5), (.7, 0, -1.19)]], .15, bouche=((0, .6, .42), .22))
rampant("araigneegeante", [((0, .62, -.08), (.31, .38, .56)), ((0, .52, .38), (.19, .2, .17))],
    [[(.24, .55, .27), (.40, .66, .36), (.55, 0, .48)], [(.28, .55, .02), (.52, .66, -.08), (.76, 0, -.14)],
     [(.24, .55, -.22), (.38, .66, -.34), (.46, 0, -.42)]], .17, bouche=((0, .5, .4), .32))
rampant("scorpion", [((0, .27, -.05), (.14, .17, .36))],
    [[(.11, .2, .12), (.2, .27, .14), (.25, 0, .13)], [(.12, .2, .02), (.27, .29, -.01), (.45, 0, -.06)],
     [(.12, .2, -.1), (.24, .29, -.18), (.41, 0, -.29)]], .08, queue=[(0, .3, -.3), (0, .55, -.45), (0, .76, -.43), (0, .93, -.26)],
    pinces=[(.13, .24, .2), (.27, .22, .2)])
rampant("scarabee", [((0, .46, -.33), (.35, .27, .45)), ((0, .48, .22), (.28, .25, .23)), ((0, .72, .46), (.12, .34, .34))],
    [[(.22, .34, .2), (.36, .24, .36), (.55, 0, .56)], [(.26, .34, -.03), (.52, .24, -.11), (.74, 0, -.14)],
     [(.24, .34, -.28), (.48, .28, -.48), (.56, 0, -.78)]], .09)

humain("zombie", (.11, .76, -.02), (.16, .60, -.03), (.20, .42, 0),
       bras=lambda x, y, z: sm(.095, .125, x - np.maximum(0, .76 - y) * .12) * sm(.36, .40, y) * sm(.86, .78, y))
humain("zombiefemme", (.09, .79, -.03), (.16, .68, 0), (.21, .80, .09), jupe=True,
       bras=lambda x, y, z: sm(.085, .12, x) * sm(.63, .67, y) * sm(.9, .84, y))
humain("demon", cou=.8,
       ailes=(.08, .7, -.07, lambda x, y, z: np.maximum(sm(.19, .23, x), sm(-.055, -.08, z) * sm(.05, .09, x)) * sm(.14, .2, y)))
humain("faucheur", hanche=None, cou=.8,
       faux=lambda x, y, z: np.clip(np.maximum(sm(.07, .17, z), sm(.21, .3, np.abs(x)) * sm(.18, .23, y)), 0, 1))
humain("pharaon")
# l'aigle harpie : deux serres, des ailes repliées qu'elle déploie pour frapper
def harpie():
    r = Rig("harpie"); x, y, z = r.x, r.y, r.z
    torse = r.bone("torse", 0, (0, .35, 0)); r.peindre(torse, sm(.24, .34, y))
    tete = r.bone("tete", torse, (0, .74, .17)); r.peindre(tete, sm(.70, .80, y) * sm(.06, .14, z))
    jambes, ailes = [], []
    for sg in (1, -1):
        h = r.bone(f"jambe{sg}h", 0, (sg * .07, .36, 0)); b = r.bone(f"jambe{sg}b", h, (sg * .07, .22, .02))
        w = sm(.34, .26, y) * sm(-.1, -.05, z) * sm(-.01, .02, sg * x); bb = sm(.25, .19, y)
        r.peindre(h, w * (1 - bb)); r.peindre(b, w * bb); jambes.append([h, b, sg])
    for sg in (1, -1):
        a = r.bone(f"aile{sg}", torse, (sg * .1, .68, .16))
        r.peindre(a, sm(.12, .17, sg * x) * sm(.28, .36, y) * sm(.74, .68, y)); ailes.append([a, sg])
    r.ecrire("homme", {"torse": torse, "tete": tete, "jambes": jambes, "bras": [], "ailes": ailes})
harpie()
