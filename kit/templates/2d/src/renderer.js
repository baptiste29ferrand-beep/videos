// renderer.js — TITRE (2D) : window.renderAt(t). Moteur : util, facialExpressions (EMO), lipSync (VIS), characters (drawCharacter), camera (camAt/applyCam), kit2d.
const cv = document.getElementById('c'), QS = new URLSearchParams(location.search), SCALE = parseFloat(QS.get('scale') || '1');
cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE); const ctx = cv.getContext('2d');
// ---- minutage ----
const START = { N0: .15, H1: 3.2, N1: 5.0 };
const LINES = mkLines(START, id => id[0] === 'N' ? 'narr' : 'lui');
const L = Object.fromEntries(LINES.map(l => [l.id, l]));
const SEC = [];                                  // format TOP : [{ n: 7, t: 8.3 }, …]
const KEY = ['mot', 'clé'];
const EV = { HIT: 4.2 }; const END = 9.0; window.DURATION = END;
const CHUNKS = buildChunks(LINES);
// ---- personnages (palettes dérivées de CH.max / CH.lea) ----
const LUI = Object.assign({}, CH.max, { top: '#2E5C8A', topSh: '#244A70' });
// ---- plans caméra : c0 -> c1 (x, y = centre visé, z = zoom) ----
const SHOTS = [{ t0: 0, t1: EV.HIT, c0: { x: 540, y: 960, z: 1 }, c1: { x: 540, y: 900, z: 1.15 } }, { t0: EV.HIT, t1: END, c0: { x: 540, y: 900, z: 1.6 }, c1: { x: 540, y: 880, z: 1.7 } }];
function scene(g, t) {
  const shot = SHOTS.filter(s => t >= s.t0).pop();
  g.save(); applyCam(g, camAt(shot, t));
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#26304A'); bg.addColorStop(1, '#0B0E18'); g.fillStyle = bg; g.fillRect(-600, -600, W + 1200, H + 1200);
  g.fillStyle = '#141826'; g.fillRect(-600, 1460, W + 1200, 900);
  const choc = t > EV.HIT;
  drawCharacter(g, 'max', chr(LUI, 540, 1460, 1, { face: F(choc ? 'shock' : 'neutral'), vis: visOf(talk(LINES, 'lui', t), t), blink: blinkAt(t, 3), arms: choc ? { L: [-200, -220], R: [200, -220] } : { L: [-110, 10], R: [110, 10] } }));
  g.restore();
}
window.renderAt = function (t) {
  t = clamp(t, 0, END - 1e-4);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  scene(ctx, t); vignette(ctx); flashAt(ctx, t, [EV.HIT]);
  if (SEC.length) { countdown(ctx, t, SEC); bigNumber(ctx, t, SEC); }
  drawSubs(ctx, t, CHUNKS, KEY, { y: 1560 }); bigText(ctx, ['ABONNE-TOI'], t, END - 1.5, END);
};
window.getShots = () => SHOTS.map(s => ({ t0: s.t0, t1: s.t1 }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
ready2d();
