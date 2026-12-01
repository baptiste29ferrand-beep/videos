// export.js — capture Playwright -> encodage FFmpeg, par segments (un fichier encodé par segment, puis concat -c copy)
// usage : node src/export.js <scale> <fps> <outDir> [segmentSeconds] [workers] [onlyFrames "a-b"]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const [scale = '0.5', fps = '30', outDir = 'out/seg', segSec = '10', workers = '2', only] = process.argv.slice(2);
const FPS = +fps, SC = +scale, SEG = +segSec, NW = +workers;
const ROOT = path.resolve(__dirname, '..');
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--font-render-hinting=none'] });
  const probe = await browser.newPage(); await probe.goto(`file://${ROOT}/index.html?scale=${SC}${process.env.QS||""}`); await probe.waitForFunction('window.READY===true');
  const DUR = await probe.evaluate('window.DURATION'); await probe.close();
  const total = Math.floor(DUR * FPS), perSeg = Math.round(SEG * FPS), nSeg = Math.ceil(total / perSeg);
  console.log(`durée ${DUR.toFixed(2)} s · ${total} images · ${nSeg} segments`);
  let next = 0; const t0 = Date.now();
  async function worker(id) {
    const page = await browser.newPage(); await page.goto(`file://${ROOT}/index.html?scale=${SC}${process.env.QS||""}`); await page.waitForFunction('window.READY===true');
    while (true) {
      const s = next++; if (s >= nSeg) break;
      const f0 = s * perSeg, f1 = Math.min(total, f0 + perSeg), name = path.join(outDir, `seg_${String(s).padStart(3, '0')}.mp4`), tmp = name.replace('.mp4', '.part.mp4');
      if (fs.existsSync(name)) { console.log('seg', s + 1, 'déjà prêt'); continue; }
      if (only) { const [a, b] = only.split('-').map(Number); if (f1 <= a || f0 >= b) continue; }
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 2), '-bf', '0', '-movflags', '+faststart', tmp]);
      ff.stderr.on('data', d => process.stderr.write(d));
      const done = new Promise(r => ff.on('close', c => r(c)));
      for (let f = f0; f < f1; f++) {
        const b64 = await page.evaluate((t) => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; }, f / FPS);
        if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); const code = await done; if (code === 0) fs.renameSync(tmp, name); else throw new Error('ffmpeg ' + code);
      console.log(`seg ${s + 1}/${nSeg} ok (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: NW }, (_, i) => worker(i)));
  await browser.close();
  const list = fs.readdirSync(outDir).filter(f => /^seg_\d+\.mp4$/.test(f)).sort().map(f => `file '${path.resolve(outDir, f)}'`).join('\n');
  fs.writeFileSync(path.join(outDir, 'list.txt'), list); console.log('terminé');
})().catch(e => { console.error(e); process.exit(1); });
