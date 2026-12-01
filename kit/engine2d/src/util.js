// util.js — outils communs, déterministes (aucun Math.random, aucune horloge système)
const W = 1080, H = 1920;
const PAL = { cream: '#F5EBDD', peach: '#F4B49E', blue: '#A9C8DF', sage: '#A8BFA5', yellow: '#F2C66D', red: '#E36D69', night: '#29354C', line: '#1D1F2B' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const linear = t => clamp(t, 0, 1);
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
// bruit lisse déterministe dans [-1, 1]
function wob(t, seed, f) {
  return Math.sin(t * f * 6.2832 + seed * 12.9898) * 0.5 + Math.sin(t * f * 2.3 * 6.2832 + seed * 78.233) * 0.3 + Math.sin(t * f * 5.1 * 6.2832 + seed * 37.719) * 0.2;
}
// interpolation de clés [[t, valeur], ...] (valeurs numériques ou objets numériques)
function kf(keys, t, ease = smooth) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const u = ease((t - t0) / Math.max(1e-6, t1 - t0)); return mix(v0, v1, u); }
  }
  return keys[keys.length - 1][1];
}
function mix(a, b, u) {
  if (typeof a === 'number') return lerp(a, b, u);
  const o = {}; for (const k in a) o[k] = (typeof a[k] === 'number') ? lerp(a[k], b[k] === undefined ? a[k] : b[k], u) : a[k]; return o;
}
function pathPoly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fillOut(ctx, fill, lw = 9, stroke = PAL.line) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function circle(ctx, x, y, r, fill, lw = 0) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); fillOut(ctx, fill, lw); }
