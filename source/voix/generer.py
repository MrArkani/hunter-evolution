#!/usr/bin/env python3
"""Enregistre les voix du jeu (voix de synthèse Supertonic 3, hors ligne) dans voix.json.
Usage : python3 source/voix/generer.py DOSSIER_DU_MODELE DOSSIER_WHISPER [--tout]
Modèle : sherpa-onnx-supertonic-3-tts-int8 (releases « tts-models » de k2-fsa/sherpa-onnx)."""
import base64, difflib, json, pathlib, re, subprocess, sys, tempfile, unicodedata
import numpy as np, soundfile as sf, sherpa_onnx
ici = pathlib.Path(__file__).resolve().parent
jeu = (ici.parent / "jeu-source.html").read_text(encoding="utf-8")

# personnage : (voix du modèle, débit)
DISTRIBUTION = {"narrateur": (9, .92), "gaspard": (8, 1.02), "marcel": (6, .9), "brunhild": (4, 1.0), "mireille": (1, 1.0)}

def morceau(debut, fin):
    i = jeu.index(debut)
    return jeu[i:jeu.index(fin, i)]

def chaines(t):
    return [json.loads('"' + c + '"') for c in re.findall(r'"((?:[^"\\\n]|\\.)*)"', t)]

lignes = []  # (personnage, texte affiché)
def dit(qui, *textes):
    lignes.extend((qui, t) for t in textes)

# les présentations et les répliques écrites dans le jeu
bloc = morceau("const PRESENTATIONS={", "\n};")
for qui in ("gaspard", "brunhild", "mireille", "marcel"):
    dit(qui, *chaines(re.search(qui + r":\[(.*)\]", bloc).group(1)))
    fiche = re.search(r"\n  " + qui + r":\{(.*?)bouton:", morceau("const PNJ={", "\n};"), re.S).group(1)
    for champ in ("accueil", "soi"):
        dit(qui, *chaines(re.search(champ + r':("(?:[^"\\]|\\.)*")', fiche).group(1)))
    dit(qui, re.search(r'salut:"[^«]*« (.*?) »"', fiche).group(1))
dit("gaspard", "Salut, chasseur ! Montre-moi ton butin.")
# réponses toutes faites de la discussion : n'importe quel personnage peut les dire
communes = chaines(morceau('return r(["Avant', '][Math.random()')) + chaines(morceau('return r(["Pourquoi', '][Math.random()'))
communes += ["Oh, doucement. On parle poliment ici, et après on s'entend bien.", "Avec plaisir. Bonne chasse !", "Fais attention à toi, chasseur.",
             "Tant que les monstres restent dehors, ça va. Et toi, pas trop de griffures ?", "Très bien. Dis-moi ce qui t'intéresse."]
for qui in ("gaspard", "brunhild", "mireille", "marcel"):
    dit(qui, *communes)
# petites réactions, quand la réponse dépend de la partie (prix, noms, chiffres)
for qui, r in {"gaspard": ["Alors, voyons ça.", "Ah, bonne question !", "Attends, je regarde."],
               "brunhild": ["Hmm. Fais voir.", "Alors, écoute bien.", "Ça, je peux te le dire."],
               "mireille": ["Oh, avec plaisir.", "Laisse-moi regarder.", "Alors, voyons."],
               "marcel": ["Hmm. Laisse-moi réfléchir.", "Écoute-moi bien, petit.", "Ah, ça..."]}.items():
    lignes.extend((qui, "~" + t) for t in r)
chron = (ici.parent / "chroniques.js").read_text(encoding="utf-8")
dit("gaspard", json.loads(re.search(r'parlerVoix\(("(?:[^"\\]|\\.)*"),"gaspard"\)', chron).group(1)))
# l'histoire du début
for qui, texte in re.findall(r'\["(narrateur|gaspard|marcel|brunhild|mireille)","((?:[^"\\]|\\.)*)"', morceau("const HISTOIRE=[", "\n];")):
    dit(qui, texte)

M = pathlib.Path(sys.argv[1])
f = lambda n: str(M / n)
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
    duration_predictor=f("duration_predictor.int8.onnx"), text_encoder=f("text_encoder.int8.onnx"), vector_estimator=f("vector_estimator.int8.onnx"),
    vocoder=f("vocoder.int8.onnx"), tts_json=f("tts.json"), unicode_indexer=f("unicode_indexer.bin"), voice_style=f("voice.bin")), num_threads=2)))

# contrôle : chaque enregistrement est réécouté par Whisper ; s'il se comprend mal, on le refait
W = pathlib.Path(sys.argv[2])
ecoute = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(W / "small-encoder.int8.onnx"), decoder=str(W / "small-decoder.int8.onnx"), tokens=str(W / "small-tokens.txt"), language="fr", num_threads=2)

def simple(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip().replace("quarante", "40").replace("trois", "3")

def note(x, sr, texte):
    st = ecoute.create_stream()
    st.accept_waveform(sr, np.asarray(x, dtype="float32"))
    ecoute.decode_stream(st)
    return difflib.SequenceMatcher(None, simple(texte), simple(st.result.text)).ratio()

def enregistrer(qui, texte, tmp):
    sid, debit = DISTRIBUTION[qui]
    dire = texte.replace("«", "").replace("»", "").replace("PAR-DESSOUS", "par-dessous")
    meilleur = (-1, None)
    # les phrases très courtes sortent parfois avalées : on essaie plus lentement, puis avec des points de suspension
    for essai, (lent, fin) in enumerate([(1, ""), (.92, ""), (.9, " ..."), (.84, " ..."), (.8, ""), (1, " ..."), (.88, ""), (.76, " ..."), (.95, ""), (.7, " ...")]):
        g = sherpa_onnx.GenerationConfig()
        g.sid, g.speed, g.num_steps = sid, debit * lent, 20 + essai % 3 * 4
        g.extra["lang"] = "fr"
        a = tts.generate(dire + fin, g)
        x = np.asarray(a.samples, dtype="float32")
        n = note(x, a.sample_rate, texte)
        if n > meilleur[0]:
            meilleur = (n, x, a.sample_rate)
        if n >= .93:
            break
    scores.append((round(meilleur[0], 2), qui, texte))
    x, sr = meilleur[1], meilleur[2]
    brut, mp3 = tmp + "/a.wav", tmp + "/a.mp3"
    sf.write(brut, x, sr)
    coupe = "silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse,apad=pad_dur=0.08"
    effet = ",aecho=0.8:0.6:60:0.18" if qui == "narrateur" else ""
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af", coupe + effet + ",loudnorm=I=-18:TP=-2", "-ac", "1", "-ar", "32000", "-b:a", "40k", mp3], check=True)
    duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
    return [round(duree, 2), base64.b64encode(pathlib.Path(mp3).read_bytes()).decode()]

scores = []
sortie = ici / "voix.json"
anciennes = json.loads(sortie.read_text()) if sortie.exists() and "--tout" not in sys.argv else {}
voix = {}
with tempfile.TemporaryDirectory() as tmp:
    for qui, texte in lignes:
        cle = qui + "|" + texte
        voix[cle] = anciennes.get(cle) or enregistrer(qui, texte.lstrip("~"), tmp)
# les bruitages de l'histoire
for nom in sorted((ici / "bruits").glob("*.mp3")):
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(nom)]))
    voix["bruit|" + nom.stem] = [round(d, 2), base64.b64encode(nom.read_bytes()).decode()]
sortie.write_text(json.dumps(voix, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for s in sorted(scores)[:25]:
    print(*s)
print(len(voix), "enregistrements,", sortie.stat().st_size, "octets")
