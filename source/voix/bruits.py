#!/usr/bin/env python3
"""Fabrique les bruitages de l'histoire (chute de la météorite, impact, grondement, nuit)."""
import pathlib, subprocess, numpy as np
R = 32000
ici = pathlib.Path(__file__).resolve().parent / "bruits"
alea = np.random.default_rng(7)

def bruit(d): return alea.standard_normal(int(R * d))
def temps(d): return np.arange(int(R * d)) / R
def grave(x, hz):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / R)
    return np.fft.irfft(f / (1 + (q / hz) ** 4), len(x))
def norme(x, c=.8): return x / np.abs(x).max() * c
def ecrire(nom, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "48k", str(ici / (nom + ".mp3"))],
                   input=x.astype("float32").tobytes(), check=True)

# sifflement qui grossit
d = 5.2; t = temps(d)
x = norme(grave(bruit(d), 900), 1) * (t / d) ** 2 + .25 * np.sin(2 * np.pi * np.cumsum(900 - 700 * t / d) / R) * (t / d) ** 3
x += norme(grave(bruit(d), 120), 1) * (t / d) ** 1.5
ecrire("chute", norme(x, .75) * np.minimum(1, (d - t) * 20))
# impact
d = 4.5; t = temps(d)
x = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * .9) + 24) / R) * np.exp(-t * 1.1) + norme(grave(bruit(d), 240), 1.4) * np.exp(-t * .9) + bruit(d) * np.exp(-t * 14) * .35
ecrire("impact", norme(np.tanh(x * 1.6), .95) * np.minimum(1, (d - t) * 2))
# la terre qui gronde
d = 5.0; t = temps(d)
x = norme(grave(bruit(d), 70), 1) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t)) + norme(grave(bruit(d), 400), .5) * (alea.random(len(t)) > .9995).astype(float).cumsum() % 2 * .4
ecrire("grondement", norme(x, .85) * np.minimum(1, t * 2) * np.minimum(1, (d - t) * 2))
# nuit paisible : grillons et vent léger
d = 9.0; t = temps(d)
grillon = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .3) * ((t * 1.7) % 1 < .32)
autre = np.sin(2 * np.pi * 3900 * t) * (np.sin(2 * np.pi * 31 * t) > .3) * ((t * 1.3 + .4) % 1 < .25)
x = .09 * grillon + .05 * autre + norme(grave(bruit(d), 300), .08)
ecrire("nuit", x * np.minimum(1, t) * np.minimum(1, (d - t)))
# le moteur de la vieille voiture du Passeur
d = 12.0; t = temps(d)
tour = 38 + 3 * np.sin(2 * np.pi * .23 * t)
phase = 2 * np.pi * np.cumsum(tour) / R
x = np.sin(phase) + .5 * np.sin(2 * phase + .7) + .3 * np.sin(3 * phase) + norme(grave(bruit(d), 160), .7) * (.6 + .4 * np.sin(phase))
ecrire("moteur", norme(np.tanh(x), .5) * np.minimum(1, t) * np.minimum(1, (d - t)))
# Choc bref sur la vitre : carrosserie, craquement puis résonances du verre.
d = 1.18
t = temps(d)
phase = 2*np.pi*np.cumsum(55 + 105*np.exp(-t*24))/R
x = (np.sin(phase) + norme(grave(bruit(d), 350), 1.1))*np.exp(-t*8)
x += bruit(d)*.32*np.exp(-t*57)
for i in range(18):
    u = np.maximum(0, t - .014 - .59*alea.random()**2)
    hz = alea.uniform(1150, 6600)
    x += .071*np.sin(2*np.pi*hz*u)*np.exp(-u*alea.uniform(12, 45))
ecrire("vitre", norme(np.tanh(x*1.25), .84)*np.minimum(1,t*900)*np.minimum(1,(d-t)*12))
