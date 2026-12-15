#!/usr/bin/env python3
"""Enregistre les répliques de discussion de chaque habitant, une réserve par personnage : source/voix/packs/<nom>.json.
Même voix de synthèse que generer.py (Chatterbox + extraits CML-TTS, CC BY 4.0). Reprend là où il s'est arrêté.
Usage : python3 source/voix/enregistrer_dialogues.py DOSSIER_WHISPER [HEURES_MAX]   (liste : node source/voix/repliques.js)"""
import base64, ctypes, difflib, gc, json, os, pathlib, re, subprocess, sys, tempfile, time, unicodedata
import numpy as np, soundfile as sf, sherpa_onnx, torch
if sys.platform.startswith("linux") and "MALLOC_ARENA_MAX" not in os.environ:
    os.environ.update(MALLOC_ARENA_MAX="2", MALLOC_MMAP_THRESHOLD_="131072")
    os.execv(sys.executable, [sys.executable, *sys.argv])
ici = pathlib.Path(__file__).resolve().parent
DEBUT = time.time()
LIMITE = float(sys.argv[2]) * 3600 if len(sys.argv) > 2 else 1e12
ORDRE = os.environ["PNJ"].split(",") if os.environ.get("PNJ") else ["marcel", "aldric", "zelie", "ysolde", "gaspard", "brunhild", "mireille"]
FILS = int(os.environ.get("FILS", "2"))
DISTRIBUTION = {"gaspard": ("gaspard", .65, .4), "marcel": ("marcel", .55, .4), "brunhild": ("brunhild", .65, .4),
                "mireille": ("mireille", .6, .4), "zelie": ("zelie", .65, .4), "ysolde": ("ysolde", .55, .4), "aldric": ("aldric", .6, .4)}
lignes = json.loads(subprocess.check_output(["node", str(ici / "repliques.js")]))
integrees = json.loads((ici / "voix.json").read_text())
a_faire = [(p, t) for q in ORDRE for p, t in lignes if p == q and p + "|" + t not in integrees]

torch.set_num_threads(FILS)
_charger = torch.load
torch.load = lambda *a, **k: _charger(*a, **{**k, "map_location": "cpu"})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
tts = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))
plafond = [1000]
_inference = tts.t3.inference
tts.t3.inference = lambda *a, **k: _inference(*a, **{**k, "max_new_tokens": plafond[0]})

def morceaux(texte):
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
        for couche in tts.t3.tfmr.layers:
            couche.self_attn._forward_hooks.clear()
        gc.collect()
        if sys.platform.startswith("linux"):
            ctypes.CDLL("libc.so.6").malloc_trim(0)
    return np.concatenate(sons[:-1])

W = pathlib.Path(sys.argv[1])
ecoute = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(W / "small-encoder.int8.onnx"), decoder=str(W / "small-decoder.int8.onnx"), tokens=str(W / "small-tokens.txt"), language="fr", num_threads=FILS)

def simple(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip().replace("quarante", "40").replace("trois", "3")

def note(fichier, texte):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", fichier, "-f", "f32le", "-ar", "16000", "-ac", "1", "-"], capture_output=True, check=True).stdout
    st = ecoute.create_stream()
    st.accept_waveform(16000, np.frombuffer(pcm, dtype="float32"))
    ecoute.decode_stream(st)
    return difflib.SequenceMatcher(None, simple(texte), simple(st.result.text)).ratio()

def enregistrer(qui, texte, tmp):
    ref, expression, fidelite = DISTRIBUTION[qui]
    dire = texte.replace("«", "").replace("»", "")
    crie = "!" in dire and len(dire) < 70
    brut, mp3 = tmp + "/a.wav", tmp + "/a.mp3"
    coupe = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.08"
    meilleur = (-9, None, 0)
    for essai in range(3):
        torch.manual_seed(1000 + essai)
        a = parler(dire, language_id="fr", audio_prompt_path=str(ici / "references" / (ref + ".wav")),
                   exaggeration=min(.9, expression + (.2 if crie else 0) - essai * .05), cfg_weight=fidelite)
        sf.write(brut, a, tts.sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af", coupe + ",loudnorm=I=-18:TP=-2", "-ac", "1", "-ar", "24000", "-b:a", "40k", mp3], check=True)
        duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
        juste = note(mp3, texte)
        n = juste - max(0, duree - (1.4 + len(dire) * .085)) * .3
        if n > meilleur[0]:
            meilleur = (n, pathlib.Path(mp3).read_bytes(), duree)
        if n >= .9:
            break
    print(round(meilleur[0], 2), qui, texte[:70], flush=True)
    return [round(meilleur[2], 2), base64.b64encode(meilleur[1]).decode()]

(ici / "packs").mkdir(exist_ok=True)
packs = {}
def pack(qui):
    if qui not in packs:
        f = ici / "packs" / (qui + ".json")
        packs[qui] = json.loads(f.read_text()) if f.exists() else {}
    return packs[qui]
fait = sum(1 for p, t in a_faire if p + "|" + t in pack(p))
print(len(a_faire), "à enregistrer,", fait, "déjà faits", flush=True)
with tempfile.TemporaryDirectory() as tmp:
    for qui, texte in a_faire:
        cle = qui + "|" + texte
        if cle in pack(qui):
            continue
        if time.time() - DEBUT > LIMITE:
            print("temps écoulé, on reprend plus tard", flush=True)
            break
        pack(qui)[cle] = enregistrer(qui, texte, tmp)
        (ici / "packs" / (qui + ".json")).write_text(json.dumps(pack(qui), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        if int(open("/proc/self/statm").read().split()[1]) * os.sysconf("SC_PAGE_SIZE") > 4.8e9:
            os.execv(sys.executable, [sys.executable, *sys.argv])
restant = sum(1 for p, t in a_faire if p + "|" + t not in pack(p))
print("TERMINÉ" if not restant else f"reste {restant}", flush=True)
