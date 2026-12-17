"""Mixage local du récit. Entrée mono 44,1 kHz et repères temporels de la narration."""
from pathlib import Path
import subprocess as sp
import sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import json

root = Path(__file__).parent
duree = json.loads((root / "heritage.json").read_text())["duree"]
sr = 44100
# Même durée de lecture pour conserver la synchronisation avec les sous-titres.
voix = sp.check_output(["ffmpeg","-v","error","-i",sys.argv[1],"-af",
    "asetrate=35060,aresample=44100,atempo=1.25784,highpass=f=61,equalizer=f=126:t=q:w=1.2:g=2.2,equalizer=f=310:t=q:w=1:g=-2,equalizer=f=3050:t=q:w=1:g=3,acompressor=threshold=0.105:ratio=2.2:attack=10:release=145",
    "-f","f32le","-ac","1","-"])
v = np.frombuffer(voix,dtype="<f4")
v = np.tanh(v*2.15)
# Premières réflexions sur la pierre, puis réverbération diffuse amortie.
rng = np.random.default_rng(173)
ir = rng.normal(size=int(sr*0.52))*np.exp(-np.arange(int(sr*0.52))/(sr*.078))
ir[:int(.043*sr)] = 0
ir = sosfilt(butter(2,[175,3900],btype="bandpass",fs=sr,output="sos"),ir)
ir *= .022/np.linalg.norm(ir)
for delay,gain in [(0,1),(.017,.014),(.027,.008)]:
    ir[round(sr*delay)] += gain
mix = fftconvolve(v,ir)[:round(duree*sr)]
sp.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(sr),"-ac","1","-i","pipe:0","-af","loudnorm=I=-17:TP=-2:LRA=9","-ar",str(sr),"-b:a","112k",str(root/"heritage.mp3")],input=mix.astype('<f4').tobytes(),check=True)
