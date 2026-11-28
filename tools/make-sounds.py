#!/usr/bin/env python3
"""Fabrique les bruitages de sounds/ (synthèse simple, aucun fichier externe, aucune voix).
Usage : python3 tools/make-sounds.py   (réécrit sounds/*.wav)"""
import math, random, struct, wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "sounds"
random.seed(7)

def env(i, n, a=0.01, r=0.5):
    t = i / RATE; d = n / RATE
    return min(1, t / a) * max(0.0, 1 - max(0, t - (d - r * d)) / (r * d))

def write(name, samples):
    OUT.mkdir(exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 30000)) for s in samples))

def tone(freqs, dur, vol=.5, glide=0.0):
    n = int(dur * RATE); out = []
    for i in range(n):
        t = i / RATE
        s = sum(math.sin(2 * math.pi * (f + glide * t) * t) for f in freqs) / len(freqs)
        out.append(s * vol * env(i, n, .005, .8))
    return out

def noise(dur, vol=.5, lp=.15):
    n = int(dur * RATE); out = []; y = 0
    for i in range(n):
        y += lp * (random.uniform(-1, 1) - y)
        out.append(y * vol * 3 * env(i, n, .005, .9))
    return out

pop = tone([660], .09, .5, glide=2600)
ding = tone([1046, 1568], .25, .4) + tone([1318, 1976], .55, .4)
splash = [a + b for a, b in zip(noise(.45, .7, .35), tone([180], .45, .25, glide=-200))]
shake = []
for k in range(5):
    shake += noise(.08, .5, .25) + [0.0] * int(.03 * RATE)
door = tone([220, 330], .12, .35, glide=-300) + noise(.15, .25, .05)

for name, s in dict(pop=pop, ding=ding, splash=splash, shake=shake, door=door).items():
    write(name, s)
print("sons écrits :", ", ".join(sorted(p.name for p in OUT.glob("*.wav"))))
