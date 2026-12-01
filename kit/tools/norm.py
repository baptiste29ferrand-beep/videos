# usage: python3 -I out/norm.py in.wav out.wav — gain + limiteur, itératif jusqu'à -14 LUFS (crête vraie <= -1.5 dBTP)
import subprocess, sys, re
def meas(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = o[o.rfind('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)', s).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+)', s).group(1))
src, dst = sys.argv[1], sys.argv[2]; I, P = meas(src); g = -14 - I
for it in range(4):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=3:release=80:level=false,aresample=48000', '-ar', '48000', dst], check=True)
    I2, P2 = meas(dst); print(f'gain {g:+.2f} dB -> {I2} LUFS, crête vraie {P2} dBTP')
    if abs(I2 + 14) < .15: break
    g += -14 - I2
