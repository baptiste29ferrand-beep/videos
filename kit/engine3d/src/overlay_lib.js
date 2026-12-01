// Calque 2D : sous-titres dynamiques, étiquettes de thermostat, Zzz, étincelles, cartons
// overlay_lib.js — calque 2D commun des films 3D : sous-titres dynamiques (mots clés jaunes), badges, étoiles,
// compte à rebours 7→1 (TL.SEC) et carton « N°x ». Le scénario écrit son propre drawOverlay() avec ces briques.
const TL = window.TL, EV = TL.EV;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = k => 1 - Math.pow(1 - cl(k), 3);
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const norm = w => w.toLowerCase().replace(/[.,?!…:«»]/g, '').replace(/^(l'|t'|j'|d'|c')/, '');
export function buildChunks() {
  const C = [];
  for (const l of TL.LINES) { if ((TL.NOSUB || []).includes(l.id)) continue; let cur = []; const flush = () => { if (cur.length) { C.push({ line: l, words: cur, s: l.s + cur[0].s - .04 }); cur = []; } };
    l.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '), nx = l.words[i + 1]; if (cur.length >= 4 || /[.,?!…]$/.test(w.raw) || (nx && (txt + ' ' + nx.raw).length > 24)) flush(); }); flush(); }
  C.sort((a, b) => a.s - b.s); for (let i = 0; i < C.length; i++) { const n = C[i + 1], end = C[i].line.e + .25; C[i].e = n && n.s < end ? n.s : end; } return C;
}
export function subs(g, chunks, t) {
  const c = chunks.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = cl((t - c.s) / .12), sc = .84 + .16 * easeOut(k) + (k < 1 ? Math.sin(k * Math.PI) * .05 : 0);
  const parts = c.words.map(w => ({ txt: w.raw.toUpperCase(), key: TL.KEY.includes(norm(w.w)) || TL.KEY.includes(norm(w.raw)), on: t >= c.line.s + w.s - .04 }));
  g.save(); g.translate(540, 1290); g.scale(sc, sc); g.font = '92px Anton'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const sp = g.measureText(' ').width, rows = [[]]; let wd = 0;
  parts.forEach(p => { const pw = g.measureText(p.txt).width; if (wd + pw > 860 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(p); wd += pw + sp; });
  const n = Math.min(2, rows.length);
  rows.slice(0, 2).forEach((row, r) => { const RW = row.reduce((a, p) => a + g.measureText(p.txt).width, 0) + sp * (row.length - 1); let x = -RW / 2, y = (r - (n - 1) / 2) * 104;
    for (const p of row) { const w = g.measureText(p.txt).width; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(p.txt, x, y); g.fillStyle = p.key ? '#ffd629' : '#fff'; g.globalAlpha = p.on ? 1 : .55; g.fillText(p.txt, x, y); g.globalAlpha = 1; x += w + sp; } });
  g.restore();
}
export function badge(g, txt, x, y, size, col, bg, a = 1, rot = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.font = `${size}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width, px = size * .5, h = size * 1.4;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2 - px, -h / 2, w + px * 2, h, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); g.fillStyle = col; g.fillText(txt, 0, 4); g.restore();
}
export function star(g, x, y, r, a, col = '#ffe066') { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .42 : r, an = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); g.restore(); }
export function countdown(g, t) { let cur = null; for (const s of TL.SEC) if (t >= s.t) cur = s; if (!cur) return;
  for (let i = 7; i >= 1; i--) { const x = 540 + (4 - i) * 92, on = i === cur.n, done = i > cur.n; g.save(); g.translate(x, 215); const k = on ? 1 + .25 * Math.max(0, 1 - (t - cur.t) / .3) : .8; g.scale(k, k);
    g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fillStyle = on ? '#ffd629' : done ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.5)'; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#000' : 'rgba(255,255,255,.45)'; g.stroke();
    g.font = '44px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#000' : done ? 'rgba(255,255,255,.5)' : '#fff'; g.fillText(i, 0, 3); g.restore(); } }
export function numberCard(g, t) {
  for (const s of TL.SEC) { const u = t - s.t; if (u < 0 || u > .8) continue; const k = easeOut(u / .18), out = ss(.55, .8, u);
    g.save(); g.fillStyle = `rgba(0,0,0,${.5 * (1 - out)})`; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1 - out; g.translate(540, 880); const sc = (2.1 - 1.1 * k); g.scale(sc, sc);
    g.font = '340px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 28; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText('N°' + s.n, 0, 0); g.fillStyle = '#ffd629'; g.fillText('N°' + s.n, 0, 0); g.restore();
    if (s.title) badge(g, s.title, 540, 1130, 52, '#fff', 'rgba(0,0,0,.75)', (1 - out) * ss(.05, .2, u)); }
  const top = TL.SEC.length ? TL.SEC[0].n : 0;   // gros chiffre d'accroche + bandeau optionnel (TL.HOOK)
  if (top && t < 1.2) { const k = easeOut(t / .22); g.save(); g.translate(540, 520); g.scale(1.8 - .8 * k, 1.8 - .8 * k); g.globalAlpha = 1 - ss(.9, 1.2, t); g.font = '360px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText(String(top), 0, 0); g.fillStyle = '#ffd629'; g.fillText(String(top), 0, 0); g.restore(); }
  if (TL.HOOK && t > 1.0 && t < TL.SEC[0].t) { const a = ss(1.0, 1.2, t) * (1 - ss(TL.SEC[0].t - .3, TL.SEC[0].t, t)); badge(g, TL.HOOK, 540, 330, 54, '#000', 'rgba(255,214,41,.95)', a, -.03); }
}
export { cl, ss, easeOut };
export function flash(g, t, times, rgb = '255,255,255', w = .08, a = .55) { for (const x of times) { const f = Math.max(0, 1 - Math.abs(t - x) / w); if (f > 0) { g.fillStyle = `rgba(${rgb},${a * f})`; g.fillRect(0, 0, 1080, 1920); } } }
export function vignette(g, k = .35) { const v = g.createRadialGradient(540, 960, 620, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${k})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); }
export function endCard(g, t, t0, rows, y0 = 640, size = 86) { const a = ss(t0, t0 + .5, t); if (a <= 0) return; g.fillStyle = `rgba(0,0,0,${.45 * a})`; g.fillRect(0, 0, 1080, 1920); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `${size}px Anton`;
  rows.forEach(([r, c], i) => { const y = y0 + i * size * 1.25; g.lineWidth = size * .19; g.strokeStyle = '#000'; g.strokeText(r, 540, y); g.fillStyle = c || '#fff'; g.fillText(r, 540, y); }); g.restore(); }
