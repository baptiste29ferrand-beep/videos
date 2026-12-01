# Musique thriller originale + bruitages + voix (ducking, son étouffé sous l'eau). usage : python3 -I src/eau_audio.py out/mix.wav
import numpy as np, subprocess, sys, re, json
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000
src = open('src/timeline.js').read()
EV = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', src[src.index('const EV'):src.index('const KEYL')])}
START = {k: float(v) for k, v in re.findall(r"(V\d): ([\d.]+)", src[src.index('const START'):src.index('const TM')])}
END = EV['END']; N = int(END * SR); T = np.arange(N) / SR; R = np.random.default_rng(11)
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, x, t, g=1.):
    a = int(t * SR); e = min(len(b), a + len(x))
    if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def tone(f, d, a=.005, dc=.3): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, dc)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def thump(f0=60, d=.35, k=14): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.5 * np.exp(-t * 30))) / SR) * np.exp(-t * k)
mus = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N)
# ---------- musique ----------
U0, U1 = EV['UNDER'] - .45, EV['SURF']
ten = np.clip(.35 + .65 * ss(1, 29, T), 0, 1) * (1 - .65 * ss(EV['SURF'], EV['SURF'] + 1.5, T)) + .3 * ss(EV['FINAL'] - 1, EV['END'], T)
alt = (T > EV['ALT']) & (T < EV['BACK'])
drone = (np.sin(2 * np.pi * 55 * T) + .6 * np.sin(2 * np.pi * 82.4 * T + np.sin(T * .7)) + .3 * np.sin(2 * np.pi * 110 * T)) * (.5 + .5 * np.sin(T * .9) ** 2)
mus += drone * .16 * ten
saw = lambda f: 2 * ((T * f) % 1) - 1
pad = sum(saw(f) for f in [110, 130.8, 164.8, 220 * 1.006]) / 4
pad = bf(pad * ten, 900, 'low'); mus += pad * .07 * ss(5, 12, T) * (1 - ss(EV['SURF'], EV['SURF'] + 1, T))
# pulsations graves, de plus en plus rapides
t = .45
while t < EV['SURF']:
    per = np.interp(t, [0, 10, 22, 29, 34], [.72, .6, .5, .43, .55]); put(mus, thump(48, .5, 8), t, .55 * (.6 + .4 * min(1, t / 20))); t += per
# ostinato aigu (mineur)
seq = [57, 60, 64, 60, 57, 60, 65, 60]; t = 4.5; i = 0
while t < EV['SURF'] - .5:
    if not (EV['ALT'] < t < EV['BACK']) or i % 2 == 0:
        m = seq[i % 8] + 12; put(mus, tone(440 * 2 ** ((m - 69) / 12), .22, .003, .06), t, .05 * min(1, (t - 4.5) / 4))
    t += .25 if t > 21.6 else .3; i += 1
# coups au début (impact) et sur les 4 mots
put(mus, thump(38, 1.8, 2.2), EV['IMP'], .9)
for k in range(4):
    L = json.loads(re.search(r'window.TIMINGS = (.*);', open('timings.js').read()).group(1))['lines']['V6']
    put(mus, thump(55, .8, 5), START['V6'] + L['words'][k]['s'] - .05, .7)
# résolution (soulagement) puis tension finale
calm = sum(np.sin(2 * np.pi * f * T) for f in [130.8, 164.8, 196, 261.6]) / 4
mus += bf(calm, 1200, 'low') * .09 * ss(EV['SURF'] + .5, EV['BANK'], T) * (1 - ss(EV['FINAL'] - .2, EV['FINAL'] + .3, T))
rise = bf(noise(EV['END'] - EV['FINAL'] + .5), 3000, 'low') * np.linspace(0, 1, int((EV['END'] - EV['FINAL'] + .5) * SR)) ** 2
put(mus, rise, EV['FINAL'] - .5, .12)
for f in [55, 58.3]: put(mus, np.sin(2 * np.pi * f * np.arange(int(2.5 * SR)) / SR) * np.linspace(0, 1, int(2.5 * SR)), EV['FINAL'] - .3, .18)
# ---------- bruitages ----------
put(sfx, bf(noise(.5), 1500, 'low') * np.linspace(.2, 1, int(.5 * SR)), 0, .25)          # vent de chute
put(sfx, bf(noise(.35), 2500, 'high') * env(int(.35 * SR), .01, .15), 0, .08)               # crissement
imp = bf(noise(2.2), 900, 'low') * env(int(2.2 * SR), .005, .55); put(sfx, imp, EV['IMP'], 1.1)   # impact eau
put(sfx, bf(noise(1.8), 3500, 'low') * env(int(1.8 * SR), .01, .5), EV['IMP'] + .05, .55)
put(sfx, thump(32, 1.2, 3), EV['IMP'], 1.0)
for k in range(40): put(sfx, bf(noise(.06), 2500, 'high') * env(int(.06 * SR), .002, .015), EV['IMP'] + .5 + R.random() * 2, .25 * R.random())   # gouttes retombantes
# coeur
for t0, t1, bpm, g in [(1.4, 9, 2.3, .5), (9, EV['BACK'] + 1, 1.7, .4)]:
    t = t0
    while t < t1: put(sfx, thump(52, .25, 18), t, g); put(sfx, thump(48, .22, 20), t + .22 / bpm * 2.3 * .48, g * .7); t += 1 / bpm
# eau qui entre (glouglou, sifflement)
gl = bf(noise(END), [180, 900], 'band') * (.5 + .5 * np.sin(T * 7 + np.sin(T * 3) * 2)); amb += gl * .35 * (ss(1.6, 3, T) - ss(EV['DIVE'], EV['UNDER'], T))
hiss = bf(noise(END), 2500, 'high'); amb += hiss * .06 * (ss(EV['DOOR'] + .5, EV['DOOR'] + 1, T) - ss(EV['BACK'], EV['BACK'] + .5, T))
# portière poussée (coups sourds)
t = EV['DOOR'] + .175
while t < EV['LEAK']: put(sfx, thump(90, .25, 16) + bf(noise(.25), 400, 'low') * env(int(.25 * SR), .002, .05) * .5, t, .55); t += 2 * np.pi / 9
# ceinture : clic + enrouleur
put(sfx, bf(noise(.03), 3000, 'high') * env(int(.03 * SR), .0005, .006), EV['CLICK'], .9); put(sfx, tone(2600, .05, .0005, .01), EV['CLICK'], .3)
n = int(.5 * SR); put(sfx, bf(noise(.5), [800, 2500], 'band') * np.sin(np.pi * np.arange(n) / n) * (1 + .5 * np.sin(np.arange(n) / SR * 90)), EV['CLICK'] + .05, .25)
# bouton + moteur de vitre
put(sfx, bf(noise(.02), 2500, 'high') * env(int(.02 * SR), .0005, .005), EV['PRESS'], .6)
d = EV['WOPEN'] - EV['WDOWN']; n = int(d * SR); tt = np.arange(n) / SR; mot = (2 * ((np.cumsum(170 + 30 * tt / d) / SR) % 1) - 1); put(sfx, bf(mot, 1200, 'low') * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .08), EV['WDOWN'], .22)
# situation alternative
n = int(.5 * SR); put(sfx, bf(noise(.5), 2000, 'low') * np.linspace(0, 1, n) ** 2, EV['ALT'] - .45, .5)
put(sfx, bf(noise(.05), 3000, 'high') * env(int(.05 * SR), .0005, .01), EV['STRIKE'], 1.0); put(sfx, thump(200, .1, 40), EV['STRIKE'], .5)
put(sfx, bf(noise(.12), 2000, 'high') * env(int(.12 * SR), .0005, .04), EV['STRIKE'] + .02, .5)
sh = bf(noise(1.0), 3000, 'high') * env(int(1.0 * SR), .001, .2); put(sfx, sh, EV['SHATTER'], 1.0)
for k in range(30): put(sfx, tone(3000 + R.random() * 5000, .15, .001, .04), EV['SHATTER'] + R.random() * .8, .12)
put(sfx, bf(noise(2), 700, 'low') * env(int(2 * SR), .02, .8), EV['SHATTER'] + .1, .5)   # eau qui s'engouffre
n = int(.6 * SR); put(sfx, bf(noise(.6), 2500, 'low') * np.linspace(1, 0, n) ** 2 * np.linspace(0, 1, n) ** .3, EV['BACK'] - .2, .45)   # retour
# sortie par la fenêtre : remous
for k in range(9): put(sfx, bf(noise(.35), 1500, 'low') * env(int(.35 * SR), .01, .1), EV['CLIMB'] + k * .3 + R.random() * .1, .3)
# plongée
put(sfx, bf(noise(1.0), 800, 'low') * env(int(1.0 * SR), .02, .3), EV['UNDER'] - .45, .8)
# ambiance sous-marine + bulles
und = bf(noise(END), 250, 'low') * 2.5; amb += und * .25 * (ss(U0, U0 + .3, T) - ss(U1, U1 + .2, T))
for k in range(80):
    t0 = U0 + R.random() * (U1 - U0); f0 = 300 + R.random() * 700; n = int(.08 * SR); tt = np.arange(n) / SR
    put(sfx, np.sin(2 * np.pi * np.cumsum(f0 * (1 + tt * 12)) / SR) * env(n, .002, .025), t0, .12)
# surface : éclaboussure + grande inspiration + respiration
put(sfx, bf(noise(.8), 3000, 'low') * env(int(.8 * SR), .005, .2), EV['SURF'], .7)
def breath(d, g=1., inhale=True):
    n = int(d * SR); x = bf(noise(d), [700, 2400], 'band'); e = np.sin(np.pi * np.arange(n) / n) ** (.6 if inhale else 1.4); return x * e * g
put(sfx, breath(.75), EV['GASP'], 1.2)
t = EV['GASP'] + .9
while t < EV['BANK'] + 1.2: put(sfx, breath(.45, .55, False), t, 1); put(sfx, breath(.4, .45), t + .55, 1); t += 1.15
# berge : rivière, oiseaux, appel
amb += bf(noise(END), [300, 3000], 'band') * .05 * ss(EV['SURF'], EV['SURF'] + .5, T)
for k in range(6): t0 = EV['BANK'] + .5 + k * 1.1 + R.random() * .4; n = int(.18 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * np.cumsum(3200 + 900 * np.sin(tt * 60)) / SR) * env(n, .01, .05), t0, .04)
def dtmf(a, b, d=.12): n = int(d * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * a * tt) + np.sin(2 * np.pi * b * tt)) * .5 * np.minimum(1, (d - tt) / .01)
for k, (a, b) in enumerate([(697, 1209), (697, 1209), (697, 1336)]): put(sfx, dtmf(a, b), EV['BANK'] + .9 + k * .18, .2)
t = EV['BANK'] + 1.7
while t < EV['BANK'] + 5: n = int(1 * SR); put(sfx, (np.sin(2 * np.pi * 440 * np.arange(n) / SR)) * np.minimum(1, np.arange(n) / SR / .02), t, .07); t += 2.5
# ---------- étouffement sous l'eau ----------
air = mus + sfx * 0 + amb * 0
uw = ss(U0, U0 + .25, T) * (1 - ss(U1 - .05, U1 + .35, T))     # 1 = sous l'eau, réintroduction progressive à la surface
mus_m = mus * (1 - uw) + bf(mus, 380, 'low', 4) * uw * 1.4
sfx_m = sfx * (1 - uw) + bf(sfx, 600, 'low', 4) * uw * 1.3
# ---------- voix ----------
voice = np.zeros(N); duck = np.ones(N)
for k, s in START.items():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/v.wav'], check=True)
    _, v = wavfile.read('/tmp/v.wav'); v = v.astype(float) / 32768; v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (-16 / 20)
    put(voice, v, s); e = s + len(v) / SR; duck *= 1 - .45 * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
mix = voice + (mus_m * .9 + sfx_m + amb) * duck
mix[T >= END - .01] = 0
st = np.stack([mix + .06 * np.roll(mus_m, 240), mix + .06 * np.roll(mus_m, -200)], 1); st /= np.abs(st).max() / .85
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16)); print('ok', END)
