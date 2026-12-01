# Musique de psychologie sombre (basses, piano mystérieux, pulsations) -> plus lumineuse à la fin ; impacts, chaînes, verre, fils ; voix.
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; END = 58.2; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(4)
START = {'N0': .15, 'P7': 8.75, 'N7': 10.0, 'P6': 14.85, 'N6': 16.7, 'P5': 20.8, 'N5': 22.3, 'P4': 26.6, 'N4': 28.5, 'X3': 32.2, 'P3': 34.75, 'N3': 37.25, 'P2': 41.25, 'N2': 43.2, 'P1': 47.5, 'N1': 49.8}
SEC = [8.3, 14.4, 20.35, 26.15, 31.85, 40.8, 47.0]; FLASH = (33.7, 34.65); LEAVE = 49.6; SNAP = [50.6, 51.5, 52.4, 53.3]
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, x, t, g=1.):
    a = int(t * SR); e = min(len(b), a + len(x))
    if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, d=3.0): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k)) / k ** 1.3 * np.exp(-t * (1.1 + k * .45)) for k in range(1, 7)); return x * np.minimum(1, t / .004)
def thump(f0=48, d=.5, k=9): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.2 * np.exp(-t * 30))) / SR) * np.exp(-t * k)
mus = np.zeros(N); sfx = np.zeros(N)
gold = ss(LEAVE, LEAVE + 4, T); inten = .55 + .45 * ss(0, 47, T)
# basses profondes (drone) : ré mineur -> ré majeur à la fin
drone = (np.sin(2 * np.pi * 36.7 * T) + .6 * np.sin(2 * np.pi * 73.4 * T + np.sin(T * .6)) + .35 * np.sin(2 * np.pi * 110 * T)) * (.6 + .4 * np.sin(T * .8) ** 2)
mus += drone * .17 * inten * (1 - .5 * gold)
pad_m = sum(np.sin(2 * np.pi * nf(m) * T) for m in [50, 53, 57, 62]) / 4; pad_M = sum(np.sin(2 * np.pi * nf(m) * T) for m in [50, 54, 57, 62, 66]) / 5
mus += bf(pad_m * (1 - gold) + pad_M * gold * 1.3, 1500, 'low') * .08
# pulsations régulières
t = .4
while t < END - .5:
    per = np.interp(t, [0, 20, 40, 49, 58], [.8, .72, .62, .58, .9]); put(mus, thump(46, .5, 9), t, .45 * (np.interp(t, [0, 47, 49.6, 53, 58], [.7, 1, 1, .4, .2]))); t += per
# piano mystérieux (motif mineur), devient majeur et lumineux
MOT = [74, 77, 76, 72, 74, 69, 70, 72]; MOT2 = [74, 78, 81, 78, 83, 81, 78, 86]
t = 1.0; i = 0
while t < END - 1.5:
    m = (MOT2 if t > LEAVE + .5 else MOT)[i % 8]; put(mus, piano(m - (0 if t > LEAVE else 0), 2.5), t, .07 + .03 * (t > LEAVE)); t += .75 if t < LEAVE else .55; i += 1
for m in [62, 66, 69, 74]: put(mus, piano(m, 4), END - 4.2, .07)
# impacts à chaque numéro
for s in SEC:
    put(sfx, thump(38, 1.4, 3), s, .9); put(sfx, bf(noise(1.0), 300, 'low') * env(int(1.0 * SR), .002, .3), s, .5)
    n = int(.45 * SR); put(sfx, bf(noise(.45), 3000, 'low') * np.linspace(0, 1, n) ** 2, s - .45, .25)    # aspiration (riser)
put(sfx, thump(38, 1.4, 3), .1, .8); put(sfx, thump(38, 1.4, 3), 6.6, .7)                                 # « 7 » / « TOP 7 »
# papier (n°7), chaîne qui se brise (n°5), bulles (n°4), flashback + verre (n°3), barrière (n°2), fils (n°1)
put(sfx, bf(noise(.25), 2500, 'high') * env(int(.25 * SR), .005, .06), 8.95, .15)
for k in range(10): put(sfx, (np.sin(2 * np.pi * (2400 + 900 * R.random()) * np.arange(int(.12 * SR)) / SR) * env(int(.12 * SR), .001, .03)), 21.0 + k * .07, .08)   # chaîne qui cliquette
cb = START['N5'] + .35; put(sfx, bf(noise(.5), 2000, 'high') * env(int(.5 * SR), .001, .1), cb, .55)
for k in range(14): put(sfx, np.sin(2 * np.pi * (1800 + 1500 * R.random()) * np.arange(int(.2 * SR)) / SR) * env(int(.2 * SR), .001, .05), cb + R.random() * .5, .12)
for k in range(7): put(sfx, bf(noise(.08), [400, 1200], 'band') * env(int(.08 * SR), .002, .03), 26.25 + k * .25, .25)   # bulles qui apparaissent
for k in range(7): n = int(.25 * SR); put(sfx, np.sin(2 * np.pi * np.cumsum(np.linspace(900, 300, n)) / SR) * env(n, .005, .08), START['N4'] + .2 + k * .35, .07)   # bulles qui disparaissent
n = int(.5 * SR); put(sfx, bf(noise(.5), 3000, 'low') * np.linspace(1, 0, n) * (1 + np.sin(np.arange(n) / SR * 140)), FLASH[0] - .1, .3)   # rembobinage
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voices/X3.wav', '-ar', str(SR), '-ac', '1', '/tmp/x3.wav'], check=True)
_, x3 = wavfile.read('/tmp/x3.wav'); x3 = x3.astype(float) / 32768; x3 = bf(x3, [300, 3000], 'band'); x3e = x3.copy()
for d, gg in [(.12, .5), (.24, .3)]: x3e = x3e + np.pad(x3, (int(d * SR), 0))[:len(x3)] * gg
put(sfx, x3e / (np.abs(x3e).max() + 1e-9) * .35, FLASH[0] + .05, 1)                                     # flashback : il l'a bien dit
gl = START['N3'] + .2; put(sfx, bf(noise(.6), 2500, 'high') * env(int(.6 * SR), .0005, .12), gl, .6)   # verre fissuré
for k in range(12): put(sfx, np.sin(2 * np.pi * (3000 + 3000 * R.random()) * np.arange(int(.15 * SR)) / SR) * env(int(.15 * SR), .001, .04), gl + R.random() * .4, .08)
for k in range(6): put(sfx, bf(noise(.35), [250, 900], 'band') * env(int(.35 * SR), .02, .12) * (1 + np.sin(np.arange(int(.35 * SR)) / SR * 60)), 40.9 + k * .32, .25)   # cris étouffés
n = int(1.2 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * 220 * tt) + np.sin(2 * np.pi * 330 * tt) + .5 * np.sin(2 * np.pi * 880 * tt)) * np.minimum(1, tt / .15) * np.exp(-tt * 1.5) * .3, START['P2'] + 1.6, .35)   # barrière
for s in SNAP:                                                                                           # fils qui se rompent
    put(sfx, bf(noise(.05), 3000, 'high') * env(int(.05 * SR), .0005, .008), s, .7); n = int(.6 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * (700 - 400 * tt) * tt) * env(n, .001, .15), s, .12)
for k in range(8): put(sfx, bf(noise(.06), 900, 'low') * env(int(.06 * SR), .002, .015), LEAVE + .3 + k * .62, .15)   # pas qui s'éloignent
# voix (narrateur légèrement en avant)
voice = np.zeros(N); duck = np.ones(N)
for k, s in START.items():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** ((-15.5 if k[0] == 'N' else -16.5) / 20)
    put(voice, v, s); e = s + len(v) / SR; duck *= 1 - .5 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
mix = voice + (mus * .9 + sfx) * duck
mix *= np.minimum(1, (END - T) / .6)
st = np.stack([mix + .05 * np.roll(mus, 240), mix + .05 * np.roll(mus, -200)], 1); st /= np.abs(st).max() / .85
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok', END)
