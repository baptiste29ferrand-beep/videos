#!/usr/bin/env python3
"""voices.py — pipeline voix ElevenLabs piloté par voices.json (dans le dossier du projet).
  python3 tools/voices.py list            -> répliques à générer (id, voice_id, prompt) pour creative_generate_speech
  python3 tools/voices.py dl ID "URL"      -> télécharge voices/raw/ID.mp3 (URL = full_res_url de creative_get_generations)
  python3 tools/voices.py build           -> voices/ID.wav (silences coupés, pauses plafonnées, tempo) + timings.js
     timings.js : window.TIMINGS.lines[ID] = {dur, env (enveloppe 30 i/s pour la bouche), words [{w, raw, s, e}], text}
voices.json : {"model": "eleven_v4", "voices": {"narr": "<voice_id>", ...},
               "lines": {"N1": {"who": "narr", "prompt": "[ton] texte avec balises", "text": "texte affiché", "cap": .3, "tempo": 1.0}}}
Règle : UNE seule prise par réplique (generations_count 1), une génération à la fois."""
import json, os, re, subprocess, sys, numpy as np
from scipy.io import wavfile
SR = 48000; FPS = 30
CFG = json.load(open('voices.json', encoding='utf-8')); LINES = CFG['lines']
os.makedirs('voices/raw', exist_ok=True)
cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
if cmd == 'list':
    for i, L in LINES.items():
        if not os.path.exists(f'voices/raw/{i}.mp3'): print(f"{i}\t{CFG['voices'][L['who']]}\t{L.get('prompt', L['text'])}")
    sys.exit()
if cmd == 'dl':
    i, url = sys.argv[2], sys.argv[3]; subprocess.run(['curl', '-sf', '-o', f'voices/raw/{i}.mp3', url], check=True)
    print(i, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'voices/raw/{i}.mp3'], capture_output=True, text=True).stdout.strip(), 's'); sys.exit()
def syl(w): m = re.findall(r"[aeiouyàâäéèêëîïôöùûüœ]+", w.lower()); return max(1, len(m)) + .4
out = {}
for id_, L in LINES.items():
    text = L['text']
    src = f'voices/raw/{id_}.mp3'
    if not os.path.exists(src): continue
    tempo = L.get('tempo', 1.0)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', f'atempo={tempo}', '-ar', str(SR), '-ac', '1', '/tmp/_v.wav'], check=True)
    _, x = wavfile.read('/tmp/_v.wav'); x = x.astype(np.float32) / 32768.0
    hop = int(.005 * SR); n = len(x) // hop
    env = np.sqrt(np.maximum(1e-12, np.convolve(x**2, np.ones(hop) / hop, 'same')))[::hop][:n]
    th = max(.03 * env.max(), 1e-3); idx = np.where(env > th)[0]
    segs = []; s = idx[0]; last = idx[0]
    for i in idx[1:]:
        if i - last > 24: segs.append((s, last)); s = i
        last = i
    segs.append((s, last))
    cap = L.get('cap', .3); pieces = []; nsegs = []; cur = 0.0; fd = int(.01 * SR)
    for k, (sa, sb) in enumerate(segs):
        a0 = sa * .005 - .03; a1 = (sb + 1) * .005 + (.06 if k == len(segs) - 1 else .02)
        if k:
            gap = sa * .005 - .03 - ((segs[k - 1][1] + 1) * .005 + .02)
            g2 = min(max(gap, 0), cap); pad = np.zeros(int(g2 * SR)); pieces.append(pad); cur += len(pad) / SR
        p_ = x[max(0, int(a0 * SR)):min(len(x), int(a1 * SR))].copy(); p_[:fd] *= np.linspace(0, 1, fd); p_[-fd:] *= np.linspace(1, 0, fd)
        nsegs.append((cur + .03, cur + len(p_) / SR - .04)); pieces.append(p_); cur += len(p_) / SR
    clip = np.concatenate(pieces)
    wavfile.write(f'voices/{id_}.wav', SR, (clip * 32767).astype(np.int16))
    # enveloppe 30 i/s pour la bouche
    fh = SR // FPS; nf = int(np.ceil(len(clip) / fh))
    e = np.array([np.sqrt(np.mean(clip[i * fh:(i + 1) * fh] ** 2) + 1e-12) for i in range(nf)])
    e = e / (np.percentile(e, 95) + 1e-9); e = np.clip(e, 0, 1.2)
    # mots
    toks = []
    for w in re.sub('…', ' … ', text).split():
        if re.sub(r"[.,?!;:…]", '', w) == '':
            if toks: toks[-1] += w
        else: toks.append(w)
    wts = np.array([syl(re.sub(r"[.,?!…]", '', w)) for w in toks]); cum = np.concatenate([[0], np.cumsum(wts)]) / wts.sum()
    vo = [b - a for a, b in nsegs]; V = sum(vo); bounds = np.concatenate([[0], np.cumsum(vo)])
    def real(v):
        v = min(max(v, 0), V - 1e-9); k = np.searchsorted(bounds, v, 'right') - 1; return nsegs[k][0] + (v - bounds[k])
    words = [{'w': re.sub(r"[.,?!…]", '', w), 'raw': w, 's': round(real(cum[k] * V), 3), 'e': round(max(real(cum[k + 1] * V - 1e-6), real(cum[k] * V) + .05), 3)} for k, w in enumerate(toks)]
    out[id_] = {'dur': round(len(clip) / SR, 3), 'env': [round(float(v), 2) for v in e], 'words': words, 'text': text}
    print(f'{id_} dur={len(clip)/SR:.2f}s segs={len(segs)}')
open('timings.js', 'w', encoding='utf-8').write('window.TIMINGS = ' + json.dumps({'lines': out}, ensure_ascii=False) + ';\n')
print(len(out), 'répliques')
