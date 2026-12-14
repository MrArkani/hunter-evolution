#!/usr/bin/env python3
"""Enregistre les voix du jeu dans voix.json.
Voix de synthèse Chatterbox multilingue (licence MIT), qui imite le timbre de vrais lecteurs français
(extraits CML-TTS, CC BY 4.0, dépôt Hugging Face kyutai/tts-voices, rangés dans voix/references).
Installation : pip install chatterbox-tts sherpa-onnx soundfile   (voir requirements de chatterbox)
Usage : python3 source/voix/generer.py DOSSIER_WHISPER [--tout]
Whisper : sherpa-onnx-whisper-small (releases « asr-models » de k2-fsa/sherpa-onnx)."""
import base64, ctypes, difflib, gc, json, os, pathlib, re, subprocess, sys, tempfile, unicodedata
import numpy as np, soundfile as sf, sherpa_onnx, torch
# sous Linux, ces réglages de mémoire évitent environ 1 Go de gaspillage
if sys.platform.startswith("linux") and "MALLOC_ARENA_MAX" not in os.environ:
    os.environ.update(MALLOC_ARENA_MAX="2", MALLOC_MMAP_THRESHOLD_="131072")
    os.execv(sys.executable, [sys.executable, *sys.argv])
ici = pathlib.Path(__file__).resolve().parent
jeu = (ici.parent / "jeu-source.html").read_text(encoding="utf-8")

# personnage : (extrait de référence, expression, fidélité au débit)
DISTRIBUTION = {"narrateur": ("narrateur", .5, .45), "gaspard": ("gaspard", .65, .4), "marcel": ("marcel", .55, .4),
                "brunhild": ("brunhild", .65, .4), "mireille": ("mireille", .6, .4), "passeur": ("passeur", .45, .35)}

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
# salutations variées et histoires des habitants
saluts, recits = morceau("const SALUTS={", "\n};"), morceau("const CONTES={", "\n};")
for qui in ("gaspard", "brunhild", "mireille", "marcel"):
    dit(qui, *chaines(re.search(r"\n  " + qui + r":\[(.*)\]", saluts).group(1)))
    partie = re.search(r"\n  " + qui + r":\[\n(.*?)\n  \]", recits, re.S).group(1)
    for d in re.findall(r"dit:\[(.*)\]\}", partie):
        dit(qui, *chaines(d))
# l'histoire du début
for liste in ("const HISTOIRE=[", "const ARRIVEE=["):
    for qui, texte in re.findall(r'\["(narrateur|gaspard|marcel|brunhild|mireille|passeur)","((?:[^"\\]|\\.)*)"', morceau(liste, "\n];")):
        dit(qui, texte)

torch.set_num_threads(2)
_charger = torch.load
torch.load = lambda *a, **k: _charger(*a, **{**k, "map_location": "cpu"})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
tts = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))

# une prise qui déraille peut durer 40 s et faire déborder la mémoire : on plafonne (25 jetons = 1 s de son)
plafond = [1000]
_inference = tts.t3.inference
tts.t3.inference = lambda *a, **k: _inference(*a, **{**k, "max_new_tokens": plafond[0]})

def morceaux(texte):
    """Les longues répliques sont dites phrase par phrase : plus naturel, et bien moins de mémoire."""
    l = []
    for p in re.split(r"(?<=[.!?…:])\s+", texte.strip()):
        if l and (len(l[-1]) < 24 or len(p) < 12) and len(l[-1]) + len(p) < 90:
            l[-1] += " " + p
        else:
            l.append(p)
    return l

def parler(dire, **options):
    blancs, sons = np.zeros(int(tts.sr * .22), dtype="float32"), []
    for p in morceaux(dire):
        plafond[0] = int((2.2 + len(p) * .1) * 25)
        a = tts.generate(p, **options).squeeze().numpy().astype("float32")
        forts = np.flatnonzero(np.abs(a) > .006)
        if len(forts):
            a = a[max(0, forts[0] - 600):forts[-1] + 1800]
        sons += [a, blancs]
        for couche in tts.t3.tfmr.layers:  # Chatterbox laisse des mouchards à chaque prise
            couche.self_attn._forward_hooks.clear()
        gc.collect()
        if sys.platform.startswith("linux"):
            ctypes.CDLL("libc.so.6").malloc_trim(0)
    return np.concatenate(sons[:-1])

# contrôle : chaque enregistrement est réécouté par Whisper ; s'il se comprend mal ou traîne, on le refait
W = pathlib.Path(sys.argv[1])
ecoute = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(W / "small-encoder.int8.onnx"), decoder=str(W / "small-decoder.int8.onnx"), tokens=str(W / "small-tokens.txt"), language="fr", num_threads=2)

def simple(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip().replace("quarante", "40").replace("trois", "3")

def note(fichier, texte):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", fichier, "-f", "f32le", "-ar", "16000", "-ac", "1", "-"], capture_output=True, check=True).stdout
    st = ecoute.create_stream()
    st.accept_waveform(16000, np.frombuffer(pcm, dtype="float32"))
    ecoute.decode_stream(st)
    return difflib.SequenceMatcher(None, simple(texte), simple(st.result.text)).ratio()

scores = []
# le Passeur : la voix descendue de deux tons, avec un soupçon d'écho
GRAVE = "aresample=24000,asetrate=21400,aresample=24000,atempo=1.1215,aecho=0.8:0.75:55:0.22"

def enregistrer(qui, texte, tmp):
    ref, expression, fidelite = DISTRIBUTION[qui]
    dire = texte.replace("«", "").replace("»", "").replace("PAR-DESSOUS", "par-dessous")
    crie = "!" in dire and len(dire) < 70
    brut, mp3 = tmp + "/a.wav", tmp + "/a.mp3"
    coupe = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.08"
    meilleur = (-9, None, 0)
    for essai in range(5):
        torch.manual_seed(1000 + essai)
        a = parler(dire, language_id="fr", audio_prompt_path=str(ici / "references" / (ref + ".wav")),
                   exaggeration=min(.9, expression + (.2 if crie else 0) - essai * .05), cfg_weight=fidelite)
        sf.write(brut, a, tts.sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af", coupe + ("," + GRAVE if qui == "passeur" else "") + ",loudnorm=I=-18:TP=-2", "-ac", "1", "-ar", "24000", "-b:a", "40k", mp3], check=True)
        duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
        juste = note(mp3, texte)
        # une prise qui dure bien plus que le texte contient des sons parasites
        n = juste - max(0, duree - (1.4 + len(dire) * .085)) * .3
        if n > meilleur[0]:
            meilleur = (n, pathlib.Path(mp3).read_bytes(), duree)
        if n >= .93:
            break
    scores.append((round(meilleur[0], 2), qui, texte))
    print(round(meilleur[0], 2), qui, texte, flush=True)
    return [round(meilleur[2], 2), base64.b64encode(meilleur[1]).decode()]

sortie = ici / "voix.json"
anciennes = json.loads(sortie.read_text()) if sortie.exists() and "--tout" not in sys.argv else {}
voix = {}
with tempfile.TemporaryDirectory() as tmp:
    for qui, texte in lignes:
        cle = qui + "|" + texte
        voix[cle] = anciennes.get(cle) or enregistrer(qui, texte.lstrip("~"), tmp)
        sortie.write_text(json.dumps({**anciennes, **voix}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        # au cas où la mémoire monterait quand même : on repart à zéro, ce qui est déjà enregistré est gardé
        if cle not in anciennes and "--tout" not in sys.argv and int(open("/proc/self/statm").read().split()[1]) * os.sysconf("SC_PAGE_SIZE") > 4.8e9:
            os.execv(sys.executable, [sys.executable, *sys.argv])
# les bruitages de l'histoire
for nom in sorted((ici / "bruits").glob("*.mp3")):
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(nom)]))
    voix["bruit|" + nom.stem] = [round(d, 2), base64.b64encode(nom.read_bytes()).decode()]
sortie.write_text(json.dumps(voix, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for s in sorted(scores)[:25]:
    print(*s)
print(len(voix), "enregistrements,", sortie.stat().st_size, "octets")
