# TITRE — musique originale + bruitages + voix (ducking). Sortie : out/mix.wav (build.sh normalise ensuite).
import sys, os; sys.path.insert(0, os.environ.get('KIT_TOOLS', '../../tools')); from audio_lib import *
EV, START, SEC = timeline()
A = Mix(EV['END'])
bpm = 100; beat = 60 / bpm; prog = [57, 53, 48, 55]          # La m - Fa - Do - Sol
b = 0
while b * beat < EV['END'] - .5:
    t = b * beat; ch = prog[(b // 8) % 4]
    if b % 2 == 0: A.put(A.mus, kick(), t, .45)
    if b % 4 == 2: A.put(A.mus, clap(), t, .25)
    A.put(A.mus, hat(), t + beat / 2, .08)
    if b % 8 == 0: [A.put(A.mus, piano(ch + k, 3), t, .09) for k in (0, 3 if ch == 57 else 4, 7)]
    b += 1
A.put(A.sfx, whoosh(), EV['HIT'] - .25, .5); A.put(A.sfx, impact(), EV['HIT'], .6)
A.voices(START, duck=.55)
A.write('out/mix.wav')
