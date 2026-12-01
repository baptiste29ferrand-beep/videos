"""audio_lib.py — synthèse audio commune (musique originale + bruitages) et mixage des voix.
Dans le audio.py d'un projet :  import sys; sys.path.insert(0, '../../tools'); from audio_lib import *
  EV, START, SEC = timeline()        # lus dans src/timeline.js (EV = événements, START = débuts des répliques)
  A = Mix(EV['END'])                 # pistes A.mus / A.sfx (numpy), A.put(piste, signal, t, gain)
  ... A.put(A.mus, piano(60), 2.0, .1) ...
  A.voices(START, duck=.55, skip_duck=('HL',), fx={'F3': phone_fx})   puis A.write('out/mix.wav')
  puis : python3 tools/norm.py out/mix.wav out/mix_n.wav   (-14 LUFS, crête -1.5 dBTP)"""
import numpy as np, subprocess, re
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; R = np.random.default_rng(7)
def timeline(path=None):
    """Lit START (débuts des répliques), EV (événements) et SEC (t des sections) dans src/timeline.js (3D) ou src/renderer.js (2D)."""
    import os; path = path or ('src/timeline.js' if os.path.exists('src/timeline.js') else 'src/renderer.js'); s = open(path, encoding='utf-8').read()
    def blk(name):
        i = s.find(f'const {name} = {{')
        if i < 0: return {}
        j = s.index('}', i); return {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', s[i:j])}
    EV = blk('EV'); m = re.search(r'const END = ([\d.]+)', s)
    if m and 'END' not in EV: EV['END'] = float(m.group(1))
    i = s.find('const SEC'); sec = [float(x) for x in re.findall(r"t: ([\d.]+)", s[i:s.index(']', i)])] if i >= 0 else []
    return EV, blk('START'), sec
def bf(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def noise(d): return R.standard_normal(int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def ss(a, b, t): x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
def tone(f, d, a=.005, dc=.3): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, dc)
# ---- instruments ----
def piano(m, d=2.5): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k)) / k ** 1.3 * np.exp(-t * (1.2 + k * .5)) for k in range(1, 7)); return x * np.minimum(1, t / .004)
def bell(m, d=1.0): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * env(n, .002, d / 4)
def pizz(m, d=.3): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(n, .003, .08)
def pluck(m, d=.35): n = int(d * SR); t = np.arange(n) / SR; f = nf(m); return bf((2 * ((t * f) % 1) - 1) * .6 + np.sin(2 * np.pi * f * t), 2600, 'low') * env(n, .003, .12)
def bass(m, d=.25): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * nf(m) * t) * env(n, .005, .2)
def brass(m, d=.2): n = int(d * SR); t = np.arange(n) / SR; return bf(2 * ((t * nf(m)) % 1) - 1, 2200, 'low') * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03)
def kick(): n = int(.22 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(100 * np.exp(-t * 22) + 48) / SR) * np.exp(-t * 14)
def snare(): n = int(.15 * SR); return bf(noise(.15), 1500, 'high') * env(n, .001, .04)
def clap(): n = int(.16 * SR); return bf(noise(.16), 1400, 'high') * env(n, .001, .04)
def hat(): n = int(.05 * SR); return bf(noise(.05), 7000, 'high') * env(n, .001, .012)
def sleigh(d=.1): n = int(d * SR); return bf(noise(d), 6000, 'high') * env(n, .002, .03)
def thump(f0=48, d=.5, k=9): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.2 * np.exp(-t * 30))) / SR) * np.exp(-t * k)
# ---- bruitages ----
def whoosh(d=.3): n = int(d * SR); return bf(noise(d), 2500, 'low') * np.sin(np.pi * np.arange(n) / n)
def riser(d=.4): n = int(d * SR); return bf(noise(d), 3000, 'low') * np.linspace(0, 1, n) ** 2
def impact(): x = thump(38, 1.4, 3); n = len(x); return x + bf(noise(n / SR), 300, 'low') * env(n, .002, .25) * .6
def pop(f=600, d=.12): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * np.exp(-t * 40))) / SR) * env(n, .001, .03)
def boing(f0=200, d=.5): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f0 * (1 + .5 * np.sin(t * 40) * np.exp(-t * 6))) / SR) * env(n, .005, .15)
def click(): n = int(.03 * SR); return bf(noise(.03), 3000, 'high') * env(n, .0005, .006)
def glass(d=.6): n = int(d * SR); return bf(noise(d), 2500, 'high') * env(n, .0005, .12)
def ding(f=1500): n = int(.45 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t)) * env(n, .002, .12)
def notif(): return np.concatenate([tone(1200, .1, .002, .04), tone(1600, .15, .002, .05)])
def ring(d=.3): n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1320 * t) + np.sin(2 * np.pi * 1760 * t)) * .5 * (t < d * .8)
def knock(): return thump(90, .25, 16) + bf(noise(.25), 600, 'low') * env(int(.25 * SR), .001, .03) * .6
def breath(d=.6, inhale=True): n = int(d * SR); return bf(noise(d), [700, 2400], 'band') * np.sin(np.pi * np.arange(n) / n) ** (.6 if inhale else 1.4)
def magic(d=1.4):   # scintillement doré montant
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(14):
        a = int(k * d / 16 * SR); b = bell(84 + (k * 5) % 12, .5); m = min(len(b), n - a); x[a:a + m] += b[:m] * .4
    return x + bf(noise(d), 4000, 'high') * np.sin(np.pi * t / d) * .15
def heartbeat(): a = thump(52, .25, 18); b = thump(48, .22, 20) * .7; o = np.zeros(int(.5 * SR)); o[:len(a)] += a; o[int(.22 * SR):int(.22 * SR) + len(b)] += b; return o
def laugh(f0=210, n_=7):   # rire synthétique (de secours ; préférer un rire ElevenLabs)
    out = np.zeros(int((n_ * .19 + .2) * SR))
    for k in range(n_):
        d = .16; m = int(d * SR); tt = np.arange(m) / SR; s_ = np.sign(np.sin(2 * np.pi * np.cumsum(f0 * (1 + .1 * np.exp(-tt * 10)) * (1 - k * .02)) / SR)) * .5
        v = bf(s_, [600, 1300], 'band') * 1.5 + bf(s_, [1700, 2600], 'band') * .6; a = int(k * .19 * SR); out[a:a + m] += v * np.sin(np.pi * tt / d) ** .7
    return out
def phone_fx(v): return bf(v, [350, 3200], 'band') * 1.4
def muffle(x, f=400): return bf(x, f, 'low', 4)
class Mix:
    def __init__(self, end):
        self.END = end; self.N = int(end * SR); self.T = np.arange(self.N) / SR; self.mus = np.zeros(self.N); self.sfx = np.zeros(self.N); self.voice = np.zeros(self.N); self.duck = np.ones(self.N)
    def put(self, b, x, t, g=1.):
        a = int(t * SR); e = min(len(b), a + len(x))
        if 0 <= a < len(b) and e > a: b[a:e] += x[:e - a] * g
    def load(self, k, lufs=-16):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'voices/{k}.wav', '-ar', str(SR), '-ac', '1', '/tmp/_v.wav'], check=True)
        _, v = wavfile.read('/tmp/_v.wav'); v = v.astype(float) / 32768; return v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * 10 ** (lufs / 20)
    def voices(self, START, duck=.55, skip_duck=(), fx=None, gain=None):
        fx = fx or {}; gain = gain or {}; T = self.T
        for k, s in START.items():
            v = self.load(k)
            if k in fx: v = fx[k](v)
            self.put(self.voice, v, s, gain.get(k, 1.)); e = s + len(v) / SR
            if k not in skip_duck: self.duck *= 1 - duck * np.clip(np.minimum((T - s + .12) / .12, (e + .15 - T) / .15), 0, 1)
    def write(self, path, mus_gain=.9, hard_end=False):
        mix = self.voice + (self.mus * mus_gain + self.sfx) * self.duck
        if hard_end: mix[self.T >= self.END - 1 / 30] = 0
        else: mix *= np.minimum(1, (self.END - self.T) / .4)
        st = np.stack([mix + .05 * np.roll(self.mus, 240), mix + .05 * np.roll(self.mus, -200)], 1); st /= np.abs(st).max() / .85
        wavfile.write(path, SR, (st * 32767).astype(np.int16)); print('mix ok', path, self.END)
