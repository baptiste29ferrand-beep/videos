#!/usr/bin/env python3
"""Planche contact : python3 tools/sheet.py out/fin.mp4 out/sheet.jpg [n=18]  (ou une liste de .jpg à la place du mp4)"""
import sys, subprocess, glob, os
from PIL import Image, ImageDraw
src, dst = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 18; W, H, C = 240, 427, 6
if src.endswith('.mp4'):
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
    os.makedirs('/tmp/_sh', exist_ok=True); fs = []
    for i in range(n):
        t = d * (i + .5) / n; f = f'/tmp/_sh/{i:03}.jpg'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', f'scale={W}:{H}', f], check=True); fs.append((f, f'{t:.1f}s'))
else: fs = [(f, os.path.basename(f)) for f in sorted(glob.glob(src))]
S = Image.new('RGB', (C * W, ((len(fs) + C - 1) // C) * H)); D = ImageDraw.Draw(S)
for i, (f, lab) in enumerate(fs): S.paste(Image.open(f).resize((W, H)), ((i % C) * W, (i // C) * H)); D.text(((i % C) * W + 6, (i // C) * H + 6), lab, fill='yellow')
S.save(dst, quality=85); print(dst)
