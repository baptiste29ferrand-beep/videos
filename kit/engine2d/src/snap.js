// snap.js — images clés pour contrôle visuel : node src/snap.js <scale> <outDir> t1 t2 ...
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [scale, outDir, ...ts] = process.argv.slice(2); const ROOT = path.resolve(__dirname, '..'); fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] }); const p = await b.newPage();
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await p.goto(`file://${ROOT}/index.html?scale=${scale}${process.env.QS||""}`); await p.waitForFunction('window.READY===true', null, { timeout: 15000 });
  console.log('durée', await p.evaluate('window.DURATION'), JSON.stringify(await p.evaluate('window.getShots()')));
  for (const t of ts) { const t0 = Date.now(); const d = await p.evaluate((t) => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .9).split(',')[1]; }, +t); fs.writeFileSync(path.join(outDir, `f_${(+t).toFixed(2)}.jpg`), Buffer.from(d, 'base64')); console.log('t', t, Date.now() - t0, 'ms'); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
