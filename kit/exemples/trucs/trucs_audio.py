# Musique originale légère + bruitages comiques + voix. usage : python3 src/trucs_audio.py out/mix.wav
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; END = 43.0; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(3)
START = {'N01': .1, 'H02': 4.75, 'N03': 8.0, 'N04': 11.0, 'H05': 17.2, 'N06': 19.6, 'N07': 24.2, 'H08': 30.6, 'H09': 33.25, 'F10': 35.9, 'N11': 38.5}
EV = dict(GUILTY=2.6, SLEEP=4.55, LATE=7.55, FRIDGE=10.75, OPEN1=11.05, CLOSE1=12.9, LATER5=13.05, OPEN2=13.75, CLOSE2=15.75, SHOWER=16.15, MEM=16.6, WIN=19.15, WALK=23.75, EPIC=24.05, REAL=26.75, MSG=30.15, NOTIF=30.3, DAYS4=32.25, FOUND=33.05, BED2=34.4, SEND1=35.15, FRIEND=35.55, SEND2=38.55, BACK=38.9, WINK=41.9)
def bf(x, f, k): return sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
def put(buf, x, t, g=1.):
    a = int(t * SR); b = min(len(buf), a + len(x))
    if 0 <= a < len(buf): buf[a:b] += x[:b - a] * g
def nf(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def pluck(m, d=.35): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t)) * env(n, .003, d / 3)
def mar(m, d=.4): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 4 * f * t)) * env(n, .002, .12)
def kick(): n = int(.25 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 12)
def clap(): n = int(.15 * SR); return bf(R.standard_normal(n), 1200, 'high') * env(n, .002, .03)
def noise(d): return R.standard_normal(int(d * SR))
def whoosh(d=.35):
    n = int(d * SR); return bf(noise(d), 2500, 'low') * np.sin(np.pi * np.arange(n) / n) * .8
def ding(f=1500): n = int(.45 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t)) * env(n, .002, .12)
mus = np.zeros(N); sfx = np.zeros(N)
bpm = 112; b = 60 / bpm; CH = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]; MEL = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71]
t = 0.0; i = 0
while t < END:
    epic = EV['EPIC'] <= t < EV['REAL']
    if not epic and not (EV['REAL'] <= t < EV['REAL'] + .6):
        ch = CH[(i // 8) % 4]
        if i % 2 == 0: put(mus, pluck(ch[0] - 12, .4), t, .35); put(mus, kick(), t, .35 if i % 4 == 0 else .0)
        if i % 4 == 2: put(mus, clap(), t, .18)
        put(mus, mar(MEL[i % 16] if i % 2 == 0 else ch[(i // 2) % 3] + 12), t, .12)
    t += b / 2; i += 1
# séquence épique imaginaire : timbales + cuivres + chœur
e0, e1 = EV['EPIC'], EV['REAL']; t = e0
while t < e1:
    put(mus, kick() * 1.6, t, .6); put(mus, bf(noise(.5), 300, 'low') * env(int(.5 * SR), .005, .2), t, .5); t += b
for k, ch in enumerate([[50, 57, 62], [53, 60, 65], [55, 62, 67]]):
    s0 = e0 + k * .9; d = .9
    for m in ch: n = int(d * SR); tt = np.arange(n) / SR; put(mus, bf((tt * nf(m) % 1) * 2 - 1, 1800, 'low') * np.minimum(1, tt / .08) * np.minimum(1, (d - tt) / .1), s0, .07)
# arrêt brutal (rayure de disque)
n = int(.4 * SR); f = np.linspace(1500, 80, n); put(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + bf(noise(.4), 2000, 'high') * .3, EV['REAL'] - .05, .6)
# bruitages
put(sfx, ding(1600), .05, .25)
put(sfx, mar(84, .5), EV['GUILTY'], .25); put(sfx, mar(79, .5), EV['GUILTY'] + .12, .25)          # regard coupable
for a in ['SLEEP', 'LATE', 'FRIDGE', 'SHOWER', 'WALK', 'MSG', 'BED2', 'FRIEND', 'BACK']: put(sfx, whoosh(), EV[a] - .15, .35)
for a in ['OPEN1', 'OPEN2']: put(sfx, bf(noise(.25), 600, 'low') * env(int(.25 * SR), .005, .06), EV[a], .6); put(sfx, np.sin(2 * np.pi * 60 * np.arange(int(1.6 * SR)) / SR) * .12, EV[a] + .1, .5)   # porte + ronron
for a in ['CLOSE1', 'CLOSE2']: put(sfx, bf(noise(.12), 400, 'low') * env(int(.12 * SR), .002, .03), EV[a] + .2, .8)
put(sfx, bf(noise(.9), 900, 'low') * np.linspace(1, 0, int(.9 * SR)), EV['CLOSE2'] - .5, .25)   # soupir
put(sfx, ding(900), EV['LATER5'], .3); put(sfx, ding(900), EV['DAYS4'], .3)
sh = bf(noise(EV['WALK'] - EV['SHOWER']), 5000, 'low'); sh = bf(sh, 800, 'high'); put(sfx, sh * .25, EV['SHOWER'])     # douche
put(sfx, mar(91, .6), EV['MEM'], .25); put(sfx, sum(mar(m, .8) for m in [72, 76, 79, 84]), EV['WIN'], .3)   # souvenir + victoire
for k in range(3): put(sfx, (bf(noise(1.2), 250, 'low') * env(int(1.2 * SR), .01, .35)), e0 + .2 + k * .85, .7)   # explosions
put(sfx, ding(1500), EV['NOTIF'], .35)
put(sfx, mar(60, .6), EV['FOUND'], .3); put(sfx, kick() * 1.5, EV['FOUND'], .6)
for a in ['SEND1', 'SEND2']: n = int(.3 * SR); put(sfx, np.sin(2 * np.pi * np.cumsum(np.linspace(500, 1800, n)) / SR) * env(n, .005, .1), EV[a], .3)
put(sfx, ding(1700), EV['FRIEND'] + .15, .3); put(sfx, ding(1700), EV['BACK'] + .15, .3)
put(sfx, mar(88, .4), EV['WINK'], .3)
# voix
voice = np.zeros(N); duck = np.ones(N)
for k, s in START.items():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (-17 / 20)
    put(voice, v, s); e = s + len(v) / SR; duck *= 1 - .5 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
mix = voice + (mus + sfx) * duck
st = np.stack([mix + .08 * np.roll(mus, 300), mix + .08 * np.roll(mus, -260)], 1); st /= np.abs(st).max() / .8
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok')
