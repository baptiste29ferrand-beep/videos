// node src/snap.js scale out/prefix t1 t2 ... (QS env for extra query)
const { chromium } = require('playwright'); const path = require('path'); const serve = require('./serve.js');
(async () => {
  const [sc, pre, ...ts] = process.argv.slice(2);
  const srv = await serve(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if ((m.type() === 'error' || m.type()==='warning') && !m.text().includes('GPU stall')) console.log('PAGE', m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?scale=${sc}${process.env.QS || ''}`);
  await p.waitForFunction('window.READY===true', null, { timeout: 60000 });
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(`window.renderAt(${t})`); await p.screenshot({ path: `${pre}_${t}.jpg`, type: 'jpeg', quality: 88 }); console.log(t, Date.now() - t0, 'ms'); }
  await b.close(); srv.close();
})();
