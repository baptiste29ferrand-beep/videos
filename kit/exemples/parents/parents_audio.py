# Musique de Noël originale (légère) -> piano doux à la fin, bruitages cartoon discrets, voix avec ducking.
import numpy as np, subprocess, sys, re
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; src = open('src/timeline.js').read()
EV = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', src[src.index('const EV'):src.index('const KEY')])}
START = {k: float(v) for k, v in re.findall(r"([NMH]\d): ([\d.]+)", src[src.index('const START'):src.index('const WHO')])}
END = EV['END']; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(5)
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, x, t, g=1.):
    a = int(t * SR); e = min(len(b), a + len(x))
    if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, d=1.2, g=1.): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10)) * env(n, .002, d / 4) * g
def pizz(m, d=.3): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(n, .003, .09)
def piano(m, d=2.5): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k)) / k ** 1.3 * np.exp(-t * (1.2 + k * .5)) for k in range(1, 7)); return x * np.minimum(1, t / .004)
def sleigh(d=.12): n = int(d * SR); return bf(noise(d), 6000, 'high') * env(n, .002, .03)
def kick(): n = int(.2 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 20) + 50) / SR) * np.exp(-t * 15)
mus = np.zeros(N); sfx = np.zeros(N)
# ---------- musique de Noël (jusqu'au retour à l'appart) ----------
M_END = EV['HOME'] - .1; bpm = 132; b = 60 / bpm
CH = [[67, 71, 74], [64, 67, 71], [60, 64, 67], [62, 66, 69]]          # G Em C D
MEL = [79, 81, 79, 76, 74, 76, 79, 0, 76, 74, 72, 71, 72, 74, 76, 0, 79, 81, 83, 81, 79, 76, 74, 0, 72, 74, 76, 74, 71, 69, 67, 0]
t = .05; i = 0
while t < M_END - .1:
    cold = EV['COLD'] <= t < EV['WARM']; sleep = EV['SLEEP'] <= t < EV['WAKE']
    ch = CH[(i // 8) % 4]
    g = .5 if (cold or sleep) else 1
    if i % 2 == 0: put(mus, pizz(ch[0] - 24, .4), t, .5 * g)
    if i % 4 == 2: put(mus, pizz(ch[1] - 12), t, .25 * g); put(mus, pizz(ch[2] - 12), t, .25 * g)
    if not sleep: put(mus, sleigh(), t, .05 * (1.4 if i % 2 == 0 else .8) * g)
    m = MEL[i % 32]
    if m and not cold: put(mus, bell(m, .9), t, .1 * g)
    if cold and m: put(mus, bell(m - 12, .9), t, .05)
    if i % 8 == 0 and not sleep: put(mus, kick(), t, .2 * g)
    t += b / 2; i += 1
mus *= 1 - ss(M_END - .6, M_END, T)
# ---------- piano doux (fin) ----------
PCH = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62], [48, 55, 64, 67]]
PM = [76, 74, 72, 74, 76, 79, 77, 76, 74, 72, 71, 72]
t0 = EV['HOME'] + .3; pb = 60 / 72
for k, ch in enumerate(PCH):
    for j, m in enumerate(ch): put(mus, piano(m, 3.2), t0 + k * 4 * pb * .6 + j * .06, .09)
for j, m in enumerate(PM): put(mus, piano(m, 2.2), t0 + .9 + j * pb * .8, .08)
for m in [72, 76, 79, 84]: put(mus, bell(m, 2.5), EV['FAMILY'] + .05, .07)
put(mus, piano(60, 3), EV['FAMILY'], .1); put(mus, piano(67, 3), EV['FAMILY'] + .05, .08)
# ---------- bruitages ----------
def whoosh(d=.3): n = int(d * SR); return bf(noise(d), 2500, 'low') * np.sin(np.pi * np.arange(n) / n)
def pop(f=600, d=.12): n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * np.exp(-tt * 40))) / SR) * env(n, .001, .03)
def thud(): return kick() * .8 + bf(noise(.2), 500, 'low') * env(int(.2 * SR), .002, .04) * .5
def boing(f0=200, d=.5): n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f0 * (1 + .5 * np.sin(tt * 40) * np.exp(-tt * 6))) / SR) * env(n, .005, .15)
def steps(t0, t1, per, g=.25):
    t = t0
    while t < t1: put(sfx, bf(noise(.06), 900, 'low') * env(int(.06 * SR), .002, .015), t, g); t += per
for a in ['FEAST', 'COLD', 'WARM', 'LAUNDRY', 'SLEEP', 'LEAVE', 'FAMILY']: put(sfx, whoosh(), EV[a] - .15, .35)
steps(.05, EV['DOOROPEN'] + .3, .35, .18)
for k in range(8): put(sfx, bf(noise(.04), 1200, 'band' if False else 'low') * env(int(.04 * SR), .001, .01), .1 + k * .17, .08)   # roulettes
put(sfx, bell(88, .8) + bell(84, .8) * 0, EV['DOOROPEN'] - .55, .12); put(sfx, bell(84, .8), EV['DOOROPEN'] - .3, .12)     # sonnette
n = int(.5 * SR); put(sfx, bf(noise(.5), [300, 900], 'band') * env(n, .02, .2), EV['DOOROPEN'], .2)     # porte
put(sfx, boing(220, .6), EV['HUG'] + .05, .2); put(sfx, bf(noise(.3), 1500, 'low') * env(int(.3 * SR), .01, .1), EV['HUG'], .3)   # câlin écrasant
for k in range(6): put(sfx, pop(500 + k * 60), EV['FEAST'] + .4 + k * .25, .18)          # louche, plats
put(sfx, boing(140, .7), EV['LOOKCAM'] + .05, .22)
for k in range(int((EV['WARM'] - EV['COLD']) / .07)): put(sfx, bf(noise(.02), 3000, 'high') * env(int(.02 * SR), .001, .005), EV['COLD'] + .1 + k * .07, .12)   # claquement de dents
put(sfx, bf(noise(1.0), 400, 'low') * np.linspace(.3, 1, int(1.0 * SR)) * .5, EV['COLD'], .2)   # vent
for k in range(5): put(sfx, bell(91 + k, .6), EV['WARM'] + .5 + k * .15, .07)   # étoiles
n = int(1.6 * SR); put(sfx, bf(noise(1.6), 400, 'low') * (1 + .5 * np.sin(np.arange(n) / SR * 40)) * .4, EV['LAUNDRY'] + .1, .25)   # valise traînée
put(sfx, pop(300, .15), EV['CASEOPEN'], .4); put(sfx, bf(noise(.4), 1500, 'low') * env(int(.4 * SR), .005, .12), EV['CASEOPEN'], .4)   # explosion de linge
for k in range(14): t = EV['CASEOPEN'] + .3 + k * .2; n = int(.15 * SR); put(sfx, np.sin(2 * np.pi * (180 + 20 * np.sin(np.arange(n) / SR * 90)) * np.arange(n) / SR) * env(n, .01, .05), t, .03)   # mouches
put(sfx, boing(260, .4), EV['GRIN'] + .1, .18)
for k in range(3): n = int(1.0 * SR); tt = np.arange(n) / SR; put(sfx, bf(noise(1.0), 500, 'low') * np.sin(np.pi * tt / 1.0) ** 2, EV['SLEEP'] + .2 + k * 1.05, .25)   # ronflements doux
n = int(.8 * SR); put(sfx, bf(noise(.8), [500, 1500], 'band') * env(n, .05, .3), EV['DOOR2'], .12)   # porte qui grince
for k, m in enumerate([72, 76, 79, 84, 88, 91, 96]): put(sfx, bell(m, 1.2), EV['WAKE'] + k * .05, .07)   # harpe céleste
put(sfx, sum(np.sin(2 * np.pi * f * T[:int(1.5 * SR)]) for f in [523, 659, 784]) * np.sin(np.pi * np.arange(int(1.5 * SR)) / int(1.5 * SR)) * .3, EV['WAKE'] + .1, .12)   # « aaah »
for k in range(9): put(sfx, thud(), EV['LEAVE'] + .2 + k * .35 if k < 6 else EV['PUT'] + (k - 6) * .12, .3)    # coffre
steps(EV['RUN'], EV['RUN'] + 1.7, .16, .2)
put(sfx, pop(700), EV['HOME'] - .05, 0)
# appartement : porte, clés, silence, frigo
for k in range(5): put(sfx, bell(96 + (k % 3) * 2, .15), EV['HOME'] + .1 + k * .05, .03)    # clés
n = int(.3 * SR); put(sfx, bf(noise(.3), 600, 'low') * env(n, .002, .06), EV['HOME'] + 1.6, .35)   # porte qui se ferme
steps(EV['HOME'] + .3, EV['FRIDGE'] - .2, .5, .1)
put(sfx, bf(noise(.25), 2000, 'low') * env(int(.25 * SR), .01, .08), EV['FRIDGE'] + .05, .2)   # ventouse du frigo
hum = np.sin(2 * np.pi * 60 * T) * .5 + np.sin(2 * np.pi * 120 * T) * .2; sfx += hum * .02 * (ss(EV['FRIDGE'], EV['FRIDGE'] + .3, T) - ss(EV['FAMILY'] - .3, EV['FAMILY'], T))
for k in range(3): put(sfx, bell(84 + k * 3, 1.5), EV['NOTE'] + .1 + k * .12, .03)
# ---------- voix ----------
voice = np.zeros(N); duck = np.ones(N)
for k, s in START.items():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (-16 / 20)
    put(voice, v, s); e = s + len(v) / SR; duck *= 1 - .55 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
mix = voice + (mus * .9 + sfx) * duck
mix *= np.minimum(1, (END - T) / .25)
st = np.stack([mix + .05 * np.roll(mus, 240), mix + .05 * np.roll(mus, -200)], 1); st /= np.abs(st).max() / .85
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok', END)
