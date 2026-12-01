// node src/export.js scale outdir segFrom segTo  — segments de 5 s (150 images), reprise automatique
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { spawn } = require('child_process'); const serve = require('./serve.js');
const [sc, out, a, b] = process.argv.slice(2); const FPS = 30, SEG = 150; let TOTAL = 0; fs.mkdirSync(out, { recursive: true });
(async () => {
  const srv = await serve();
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?scale=${sc}`); await p.waitForFunction('window.READY===true', null, { timeout: 60000 }); TOTAL = Math.round(await p.evaluate('window.DURATION') * FPS);
  const nseg = Math.ceil(TOTAL / SEG);
  for (let s = +(a || 0); s <= Math.min(nseg - 1, +(b ?? nseg - 1)); s++) {
    const fn = path.join(out, `seg_${String(s).padStart(3, '0')}.mp4`); if (fs.existsSync(fn)) continue;
    const tmp = fn.replace('.mp4', '.tmp.mp4'); const t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
    const done = new Promise(r => ff.on('close', r));
    for (let f = s * SEG; f < Math.min(TOTAL, (s + 1) * SEG); f++) {
      await p.evaluate(`window.renderAt(${(f / FPS).toFixed(5)})`);
      const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); const code = await done;
    if (code === 0) { fs.renameSync(tmp, fn); console.log('seg', s, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } else console.log('ffmpeg fail', s);
  }
  await br.close(); srv.close(); console.log('terminé');
})();
