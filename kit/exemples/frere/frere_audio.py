# Musique moderne légère (pop) -> piano doux au n°1 ; impacts, notifications, rires, chut, sonnerie, toc toc ; voix avec ducking.
import numpy as np, subprocess, sys, re
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; src = open('src/timeline.js').read()
EV = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', src[src.index('const EV'):src.index('const KEY')])}
START = {k: float(v) for k, v in re.findall(r"([NFH][\dL]): ([\d.]+)", src[src.index('const START'):src.index('const WHO')])}
SEC = [float(x) for x in re.findall(r"t: ([\d.]+)", src[src.index('const SEC'):src.index('const EV')])]
END = EV['END']; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(6)
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, x, t, g=1.):
    a = int(t * SR); e = min(len(b), a + len(x))
    if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.35): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); x = (2 * ((t * f) % 1) - 1) * .6 + np.sin(2 * np.pi * f * t); return bf(x, 2600, 'low') * env(n, .003, .12)
def bass(m, d=.25): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * nf(m) * t) * env(n, .005, .2)
def kick(): n = int(.22 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(100 * np.exp(-t * 22) + 48) / SR) * np.exp(-t * 14)
def clap(): n = int(.16 * SR); return bf(noise(.16), 1400, 'high') * env(n, .001, .04)
def hat(): n = int(.05 * SR); return bf(noise(.05), 7000, 'high') * env(n, .001, .012)
def piano(m, d=2.5): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k)) / k ** 1.3 * np.exp(-t * (1.2 + k * .5)) for k in range(1, 7)); return x * np.minimum(1, t / .004)
def bell(m, d=.8): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * env(n, .002, d / 4)
mus = np.zeros(N); sfx = np.zeros(N)
# ---------- pop légère (110 bpm) jusqu'au n°1 ----------
M_END = SEC[6] - .05; b = 60 / 110; CH = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [67, 71, 74, 77]]
t = 0.0; i = 0
while t < M_END:
    ch = CH[(i // 8) % 4]; lib = SEC[1] <= t < SEC[2]; night = SEC[4] + .1 <= t < EV['CAR']
    g = .45 if (lib and t < EV['BURST']) or night else 1
    if i % 4 == 0 and not (lib and t < EV['BURST']): put(mus, kick(), t, .4 * g)
    if i % 8 == 4: put(mus, clap(), t, .2 * g)
    put(mus, hat(), t, .05 * g)
    if i % 2 == 0: put(mus, bass(ch[0] - 24, .3), t, .4 * g)
    if i % 4 in (0, 3): put(mus, sum(pluck(m, .3) for m in ch[:3]) / 3, t, .12 * g)
    if i % 8 in (2, 6): put(mus, pluck(ch[3] + 12, .25), t, .06 * g)
    t += b / 2; i += 1
mus *= 1 - ss(M_END - .4, M_END, T)
# ---------- piano doux (n°1) ----------
PCH = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]]; t0 = SEC[6] + .1; pb = 1.6
for k in range(int((END - t0) / pb) + 1): ch = PCH[k % 4]; [put(mus, piano(m, 3), t0 + k * pb + j * .05, .08) for j, m in enumerate(ch)]
PM = [76, 74, 72, 74, 76, 79, 76, 74, 72, 71, 72, 74]
for j, m in enumerate(PM): tt = t0 + 3.3 + j * .8
for j, m in enumerate(PM):
    tt = t0 + 3.3 + j * .8
    if tt < END - .5: put(mus, piano(m, 2), tt, .06 * ss(EV['KNOCK'], EV['EAT'], tt + .01) + .02)
# ---------- bruitages ----------
for s in SEC: put(sfx, kick() * 1.6, s, .8); put(sfx, bf(noise(.6), 300, 'low') * env(int(.6 * SR), .002, .18), s, .5); n = int(.35 * SR); put(sfx, bf(noise(.35), 3000, 'low') * np.linspace(0, 1, n) ** 2, s - .35, .25)
put(sfx, kick() * 1.6, .05, .7)
def whoosh(d=.3): n = int(d * SR); return bf(noise(d), 2500, 'low') * np.sin(np.pi * np.arange(n) / n)
for a in [2.3, EV['FRIDGE'], EV['SOFA7'], EV['DESP'], EV['GLANCE'], EV['HOLD'], EV['BURST'], EV['SEE'] + .5, EV['LAUGH5'], EV['CAR'], EV['MEET']]: put(sfx, whoosh(), a - .12, .2)
for k in range(3): put(sfx, bf(noise(.04), 2000, 'high') * env(int(.04 * SR), .001, .01), .6 + k * .7, .2)          # fourchette
n = int(.6 * SR); put(sfx, bf(noise(.6), [300, 900], 'band') * env(n, .02, .2), EV['ENTER'], .2)                       # porte
put(sfx, bf(noise(.25), 2000, 'low') * env(int(.25 * SR), .01, .08), EV['FRIDGE'] + .05, .25)                          # frigo
n = int(.3 * SR); put(sfx, bf(noise(.3), 4000, 'high') * env(n, .001, .1), EV['FRIDGE'] + 1.1, .35)                     # canette « pschitt »
put(sfx, kick(), EV['FLOP'] + .2, .4); put(sfx, bf(noise(.4), 400, 'low') * env(int(.4 * SR), .005, .1), EV['FLOP'] + .2, .5)                    # affalé sur le canapé
put(sfx, sum(bell(m, .6) for m in [67, 64]), EV['DESP'] + .1, .05)
n = int(1.4 * SR); put(sfx, bf(noise(1.4), [2000, 6000], 'band') * np.sin(np.pi * np.arange(n) / n) ** 2, EV['SHUSH'] + .05, .25)   # chuuut
put(sfx, kick(), EV['BURST'] + .1, .5)                                                                                   # tape sur la table
for k in range(3): put(sfx, bell(84 + k * 4, .5), EV['ARRIVE'] + .9 + k * .08, .06)                                      # révélation coupe
put(sfx, bf(noise(1.2), 2500, 'low') * .0, EV['CODE'], 0)
for k in range(4): put(sfx, bell(76 - k * 2, .4), TL := EV['CODE'] + 1.6 + k * .18, .04)                                 # « ??? »
for k in range(8): ring = EV['RING'] + k * .45; n = int(.3 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * 1320 * tt) + np.sin(2 * np.pi * 1760 * tt)) * (tt < .25) * .5, ring, .12 if ring < START['F3'] + .3 else 0)
n = int((EV['BUSY'] - EV['CAR']) * SR); put(sfx, bf(noise((EV['BUSY'] - EV['CAR'])), 300, 'low') * .5, EV['CAR'], .15)    # moteur au ralenti
for k in range(6): put(sfx, bf(noise(.08), 1500, 'low') * env(int(.08 * SR), .002, .03), EV['CAR'] + .4 + k * .6, .2)  # croque
for k in range(30): put(sfx, bf(noise(.02), 3000, 'high') * env(int(.02 * SR), .001, .004), EV['BUSY'] + .2 + k * .11, .1)   # clavier
n = int(.8 * SR); put(sfx, bf(noise(.8), 2500, 'low') * np.linspace(1, 0, n), EV['WEEKS'], .25)
for k, f in enumerate([1200, 1600]): put(sfx, np.sin(2 * np.pi * f * np.arange(int(.12 * SR)) / SR) * env(int(.12 * SR), .002, .04), EV['MSG'] + .7 + k * .1, .15)   # message envoyé
for k in range(3): put(sfx, kick(), EV['KNOCK'] + k * .22, .5); put(sfx, bf(noise(.12), 600, 'low') * env(int(.12 * SR), .001, .03), EV['KNOCK'] + k * .22, .5)  # toc toc toc
n = int(.6 * SR); put(sfx, bf(noise(.6), [300, 900], 'band') * env(n, .02, .2), EV['DOOR1'], .2)
# ---------- voix ----------
voice = np.zeros(N); duck = np.ones(N)
def load(k):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; return v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (-16 / 20)
for k, s in START.items():
    v = load(k)
    if k == 'F3': v = bf(v, [350, 3200], 'band') * 1.4                                                                  # au téléphone
    g = .55 if k == 'HL' else 1.0
    put(voice, v, s, g); e = s + len(v) / SR
    if k != 'HL': duck *= 1 - .55 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
hl = load('HL'); put(voice, hl[int(1.6 * SR):int(4.6 * SR)], EV['LAUGH5'] + .1, .45); put(voice, hl[int(1.8 * SR):int(5 * SR)], START['F4'] + 2.2, .4)   # rires (n°5, n°4)
mix = voice + (mus * .9 + sfx) * duck
mix *= np.minimum(1, (END - T) / .5)
st = np.stack([mix + .05 * np.roll(mus, 240), mix + .05 * np.roll(mus, -200)], 1); st /= np.abs(st).max() / .85
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok', END)
