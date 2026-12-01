// node tools/srt.js out/subtitles.srt — depuis window.getSubtitles() (2D et 3D), lancé dans le dossier du projet
const { chromium } = require('playwright'); const fs = require('fs'); const serve = require('./serve.js');
(async () => { const srv = await serve(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?scale=0.25`); await p.waitForFunction('window.READY===true', null, { timeout: 60000 });
  const L = await p.evaluate('window.getSubtitles()');
  const ts = t => { const ms = Math.round(Math.max(0, t) * 1000), z = (n, k = 2) => String(n).padStart(k, '0'); return `${z(Math.floor(ms / 3600000))}:${z(Math.floor(ms / 60000) % 60)}:${z(Math.floor(ms / 1000) % 60)},${z(ms % 1000, 3)}`; };
  fs.writeFileSync(process.argv[2] || 'out/subtitles.srt', L.map((l, i) => `${i + 1}\n${ts(l.s)} --> ${ts(l.e)}\n${l.text}\n`).join('\n')); console.log(L.length, 'sous-titres'); await b.close(); srv.close(); })();
