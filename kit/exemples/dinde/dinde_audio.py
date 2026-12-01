# Musique de Noël déjantée + poursuite rapide + silence avant la chute, bruitages cartoon, voix (ducking).
import numpy as np, subprocess, sys, re
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; src = open('src/timeline.js').read()
EV = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', src[src.index('const EV'):src.index('const KEY')])}
START = {k: float(v) for k, v in re.findall(r"([NBHMS]\d): ([\d.]+)", src[src.index('const START'):src.index('const WHO')])}
END = EV['END']; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(8)
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, x, t, g=1.):
    a = int(t * SR); e = min(len(b), a + len(x))
    if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, d=1.0): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * env(n, .002, d / 4)
def pizz(m, d=.3): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(n, .003, .08)
def brass(m, d=.2): n = int(d * SR); t = np.arange(n) / SR; x = 2 * ((t * nf(m)) % 1) - 1; return bf(x, 2200, 'low') * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03)
def sleigh(d=.1): n = int(d * SR); return bf(noise(d), 6000, 'high') * env(n, .002, .03)
def kick(): n = int(.2 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 20) + 50) / SR) * np.exp(-t * 15)
def snare(): n = int(.15 * SR); return bf(noise(.15), 1500, 'high') * env(n, .001, .04)
mus = np.zeros(N); sfx = np.zeros(N)
# ---------- thème de Noël bondissant (oom-pah) ----------
CH = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]
MEL = [72, 72, 76, 79, 77, 76, 74, 0, 71, 71, 74, 77, 76, 74, 72, 0]
def theme(t0, t1, bpm, g=1., mel=True):
    b = 60 / bpm; t = t0; i = 0
    while t < t1:
        ch = CH[(i // 8) % 4]
        if i % 2 == 0: put(mus, pizz(ch[0] - 24, .3), t, .5 * g)
        else: put(mus, pizz(ch[1] - 12), t, .2 * g); put(mus, pizz(ch[2] - 12), t, .2 * g)
        put(mus, sleigh(), t, .05 * g)
        m = MEL[i % 16]
        if mel and m: put(mus, bell(m, .7), t, .09 * g)
        t += b / 2; i += 1
theme(0, EV['FIG'], 126, .9)
# vœu / mystère : nappe + carillon
n = int((EV['BOOM'] - EV['FIG']) * SR); tt = np.arange(n) / SR
put(mus, sum(np.sin(2 * np.pi * nf(m) * tt) for m in [57, 64, 69]) / 3 * np.minimum(1, tt / .5) * .12, EV['FIG'])
for k in range(10): put(mus, bell(84 + (k * 5) % 12, 1.0), EV['GLOW'] + k * .05, .06)
# après la transformation : thème qui reprend, un peu bancal
theme(EV['CLEAR'] + .9, EV['JUMP'], 118, .7)
# ---------- poursuite rapide (mineur) ----------
b = 60 / 176; t = EV['JUMP']; i = 0; CS = [57, 57, 60, 57, 62, 60, 59, 55]
while t < EV['SANTA']:
    put(mus, kick() if i % 2 == 0 else snare(), t, .35 if i % 2 == 0 else .2)
    put(mus, pizz(45 if (i // 8) % 2 == 0 else 43, .2), t, .35)
    put(mus, brass(CS[i % 8] + 12, .14), t, .07)
    if i % 4 == 0: put(mus, sleigh(.15), t, .07)
    t += b / 2; i += 1
# arrivée du Père Noël -> petit thème « magique » puis reprise jusqu'au silence
for k, m in enumerate([72, 76, 79, 84]): put(mus, bell(m, 1.0), EV['SANTA'] + .2 + k * .1, .08)
theme(EV['PLEAD'], EV['LOOKAROUND'], 126, .55)
theme(EV['LOOKAROUND'], EV['SILENCE'], 126, .6)
mus *= 1 - ss(EV['SILENCE'] - .15, EV['SILENCE'], T) * (T < EV['LAUGH'])          # silence total avant « Même moi… »
# rires : tag joyeux final
theme(EV['LAUGH'], END, 140, .8)
# ---------- bruitages ----------
def whoosh(d=.3): n = int(d * SR); return bf(noise(d), 2500, 'low') * np.sin(np.pi * np.arange(n) / n)
def boom(d=1.2): n = int(d * SR); return bf(noise(d), 300, 'low') * env(n, .003, .25) * 2 + kick() .__array__().tolist().__class__ and 0
def magic(t0, g=1.):
    n = int(1.2 * SR); put(sfx, bf(noise(1.2), 250, 'low') * env(n, .003, .25) * 2.5, t0, .8 * g); put(sfx, kick(), t0, .9 * g)
    for k in range(18): put(sfx, bell(84 + (k * 7) % 24, .6), t0 + k * .03, .05 * g)
    m = int(.8 * SR); tt = np.arange(m) / SR; put(sfx, np.sin(2 * np.pi * np.cumsum(400 + 1600 * tt / .8) / SR) * env(m, .01, .3) * .3, t0 - .3, .3 * g)
def snap(t0): put(sfx, bf(noise(.04), 2500, 'high') * env(int(.04 * SR), .0005, .008), t0, 1.0)
def gobble(t0, g=.3, f0=420, n_=6):
    for k in range(n_): m = int(.07 * SR); tt = np.arange(m) / SR; put(sfx, np.sign(np.sin(2 * np.pi * (f0 + 80 * np.sin(tt * 90)) * tt)) * np.sin(np.pi * tt / .07) * .4, t0 + k * .075, g)
def crash(t0, g=1.):
    put(sfx, bf(noise(.6), 2500, 'high') * env(int(.6 * SR), .001, .12), t0, .5 * g)
    for k in range(10): put(sfx, bell(90 + (k * 5) % 14, .3), t0 + R.random() * .3, .06 * g)
def thud(t0, g=.6): put(sfx, kick(), t0, g); put(sfx, bf(noise(.2), 500, 'low') * env(int(.2 * SR), .002, .05), t0, g * .6)
def steps(t0, t1, per, g=.25):
    t = t0
    while t < t1: put(sfx, bf(noise(.05), 900, 'low') * env(int(.05 * SR), .002, .012), t, g); t += per
def laugh(t0, f0, g, n_=7):
    for k in range(n_):
        d = .16; m = int(d * SR); tt = np.arange(m) / SR; f = f0 * (1 + .1 * np.exp(-tt * 10)) * (1 - k * .02)
        src_ = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + bf(np.random.default_rng(k).standard_normal(m), 3000, 'low') * .3
        v = bf(src_, [600, 1300], 'band') * 1.5 + bf(src_, [1700, 2600], 'band') * .6
        put(sfx, v * np.sin(np.pi * tt / d) ** .7, t0 + k * .19, g)
put(sfx, whoosh(.4), EV['PREVIEW'] - .1, .5); gobble(EV['PREVIEW'] + .2, .2)
n = int(.9 * SR); put(sfx, bf(noise(.9), 3000, 'low') * np.linspace(1, .2, n) * (1 + np.sin(np.arange(n) / SR * 120)), EV['BACK'] - .05, .3)   # rembobinage
for a in ['BPTALK', 'CLENCH', 'TREEPT', 'CLENCH2', 'WHISPER']: put(sfx, whoosh(.25), EV[a] - .1, .15)
put(sfx, bf(noise(.5), 3000, 'high') * env(int(.5 * SR), .02, .15), EV['CLENCH2'], .08)   # grincement de dents
n = int(.6 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * np.cumsum(300 + 900 * tt / .6) / SR) * env(n, .02, .3) * .3, EV['FIG'], .2)    # zoom figurine
magic(EV['BOOM'] + .05, 1.0)
put(sfx, whoosh(.3), EV['STARE'] - .1, .3)
put(sfx, tone := np.sin(2 * np.pi * 180 * np.arange(int(.4 * SR)) / SR) * env(int(.4 * SR), .01, .15), EV['CLEAR'] + .3, 0)   # (silence gêné)
for k in range(3): put(sfx, bf(noise(.05), 3000, 'high') * env(int(.05 * SR), .001, .01), EV['CLEAR'] + .5 + k * .6, .05)   # grillon
put(sfx, brass(55, .5) + brass(54, .5) * 0, EV['RELAX'] + .1, 0)
# poursuite
thud(EV['JUMP'] + .3, .6); gobble(EV['JUMP'] + .1, .3, 460)
for k in range(4): crash(EV['JUMP'] + .5 + k * .32, .5)
steps(EV['JUMP'] + .35, EV['SANTA'], .13, .25)
for k in range(5): gobble(EV['CHASE'] + k * .9 + .2, .22, 400 + k * 30, 5)
thud(EV['SOFA'] + .3, .5); n = int(.5 * SR); put(sfx, bf(noise(.5), [800, 3000], 'band') * env(n, .002, .15), EV['SOFA'] + .85, .5)    # guirlande arrachée
crash(EV['TREEFALL'] + .5, 1.3); thud(EV['TREEFALL'] + .55, 1.0)
# Père Noël
magic(EV['SANTA'], .6); put(sfx, bf(noise(1.0), 200, 'low') * env(int(1.0 * SR), .01, .3), EV['SANTA'], .6)
snap(EV['SNAP1'] + .2); magic(EV['BOOM2'] + .02, 1.0)
n = int(1.2 * SR); put(sfx, bf(noise(1.2), [400, 1200], 'band') * np.sin(np.pi * np.arange(n) / n) ** 2, EV['HUMAN'] + .1, .25)   # soupir général
put(sfx, bell(96, .8), EV['ROLL'] + .05, .05)
snap(EV['SNAP2'] - .05); magic(EV['SNAP2'] + .05, .8)
put(sfx, whoosh(.35), EV['BALL'], .3); put(sfx, bell(91, .8), EV['HANG'], .12)            # accrochée « ding »
laugh(EV['LAUGH'] + .02, 210, .5); laugh(EV['LAUGH'] + .08, 300, .4); laugh(EV['LAUGH'] + .12, 160, .4, 8)
# ---------- voix ----------
voice = np.zeros(N); duck = np.ones(N)
for k, s in START.items():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (-16 / 20)
    if k == 'B4': v = bf(v, 1800, 'low') * 1.3                                           # marmonnement étouffé dans la boule
    put(voice, v, s); e = s + len(v) / SR; duck *= 1 - .55 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
mix = voice + (mus * .9 + sfx) * duck
mix[T >= END - 1 / 30] = 0                                                                 # coupe brutale
st = np.stack([mix + .05 * np.roll(mus, 240), mix + .05 * np.roll(mus, -200)], 1); st /= np.abs(st).max() / .85
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok', END)
