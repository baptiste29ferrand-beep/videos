// Calque 2D : sous-titres dynamiques, étiquettes de thermostat, Zzz, étincelles, cartons
const TL = window.TL, EV = TL.EV;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = k => 1 - Math.pow(1 - cl(k), 3);
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const norm = w => w.toLowerCase().replace(/[.,?!…:«»]/g, '').replace(/^(l'|t'|j'|d'|c')/, '');
export function buildChunks() {
  const C = [];
  for (const l of TL.LINES) { let cur = []; const flush = () => { if (cur.length) { C.push({ line: l, words: cur, s: l.s + cur[0].s - .04 }); cur = []; } };
    l.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '), nx = l.words[i + 1]; if (cur.length >= 4 || /[.,?!…]$/.test(w.raw) || (nx && (txt + ' ' + nx.raw).length > 24)) flush(); }); flush(); }
  C.sort((a, b) => a.s - b.s); for (let i = 0; i < C.length; i++) { const n = C[i + 1], end = C[i].line.e + .25; C[i].e = n && n.s < end ? n.s : end; } return C;
}
function subs(g, chunks, t) {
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
function badge(g, txt, x, y, size, col, bg, a = 1, rot = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.font = `${size}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width, px = size * .5, h = size * 1.4;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2 - px, -h / 2, w + px * 2, h, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); g.fillStyle = col; g.fillText(txt, 0, 4); g.restore();
}
function star(g, x, y, r, a, col = '#ffe066') { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .42 : r, an = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); g.restore(); }
export function drawOverlay(g, t, o) {
  g.clearRect(0, 0, 1080, 1920);
  // teinte : froid bleu / chaud doré
  if (o.where === 'cold') { g.fillStyle = 'rgba(60,110,200,.16)'; g.fillRect(0, 0, 1080, 1920); }
  if (o.where === 'warm' || t > EV.FAMILY) { const gr = g.createRadialGradient(540, 800, 200, 540, 900, 1300); gr.addColorStop(0, 'rgba(255,190,90,.10)'); gr.addColorStop(1, 'rgba(255,140,40,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }
  if (o.where === 'apt' && t < EV.FAMILY) { g.fillStyle = 'rgba(20,30,70,.12)'; g.fillRect(0, 0, 1080, 1920); }
  // chauffage
  if (t > EV.COLD && t < EV.WARM) { const a = ss(EV.COLD, EV.COLD + .2, t); badge(g, '❄ CHEZ TOI : 16°C', 540, 300, 64, '#fff', 'rgba(40,110,210,.92)', a, -.03);
    for (let i = 0; i < 3; i++) { const u = ((t - EV.COLD) * .9 + i * .33) % 1; g.save(); g.globalAlpha = .55 * (1 - u); g.fillStyle = '#fff'; g.beginPath(); g.arc(470 + i * 10 + u * 40, 780 - u * 120, 18 + u * 40, 0, 7); g.fill(); g.restore(); } }
  if (t > EV.WARM && t < EV.LAUNDRY) { const a = ss(EV.WARM, EV.WARM + .2, t); badge(g, '🔥 CHEZ TES PARENTS : 24°C', 540, 300, 58, '#fff', 'rgba(220,90,30,.92)', a, .03);
    for (let i = 0; i < 5; i++) { const k = ss(EV.WARM + .5 + i * .15, EV.WARM + .7 + i * .15, t); star(g, 340 + i * 100, 420, 34 * (.5 + .5 * easeOut(k)), k); } }
  // repas : étiquette
  if (t > EV.FEAST + .2 && t < EV.COLD) { const a = ss(EV.FEAST + .2, EV.FEAST + .4, t); badge(g, 'ASSIETTE N°4', 790, 330, 48, '#fff', 'rgba(200,40,40,.9)', a, .08); }
  // Zzz
  if (t > EV.SLEEP && t < EV.WAKE) for (let i = 0; i < 3; i++) { const u = ((t * .6) + i / 3) % 1; g.save(); g.globalAlpha = (1 - u) * .9; g.font = `${50 + u * 40}px Anton`; g.fillStyle = '#fff'; g.strokeStyle = '#1d2a4d'; g.lineWidth = 8; const x = 600 + u * 160 + Math.sin(u * 6) * 20, y = 760 - u * 300; g.strokeText('Z', x, y); g.fillText('Z', x, y); g.restore(); }
  // réveil émerveillé : lumière dorée + étincelles
  if (t > EV.WAKE && t < EV.LEAVE) { const a = ss(EV.WAKE, EV.WAKE + .3, t); const gr = g.createRadialGradient(540, 760, 50, 540, 760, 900); gr.addColorStop(0, `rgba(255,230,150,${.45 * a})`); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2 + t * .6, r = 330 + 60 * Math.sin(t * 3 + i); star(g, 540 + Math.cos(an) * r, 760 + Math.sin(an) * r * 1.1, 18 + 10 * Math.sin(t * 7 + i), a * (.6 + .4 * Math.sin(t * 9 + i))); }
    badge(g, '🥞 PANCAKES 🥞', 540, 330, 60, '#5a2a10', 'rgba(255,214,100,.95)', a * ss(EV.WAKE + .2, EV.WAKE + .4, t)); }
  // fin des vacances
  if (t > EV.LEAVE && t < EV.LEAVE + 1.4) { const a = ss(EV.LEAVE, EV.LEAVE + .15, t) * (1 - ss(EV.LEAVE + 1.1, EV.LEAVE + 1.4, t)); badge(g, 'FIN DES VACANCES…', 540, 330, 64, '#fff', 'rgba(30,30,40,.85)', a); }
  // flash de transition
  for (const a of [EV.FEAST, EV.COLD, EV.WARM, EV.LAUNDRY, EV.SLEEP, EV.LEAVE]) { const f = Math.max(0, 1 - Math.abs(t - a) / .1); if (f > 0) { g.fillStyle = `rgba(255,255,255,${.5 * f})`; g.fillRect(0, 0, 1080, 1920); } }
  if (t > EV.FAMILY - .35 && t < EV.FAMILY + .35) { const f = 1 - Math.abs(t - EV.FAMILY) / .35; g.fillStyle = `rgba(255,230,180,${.55 * f})`; g.fillRect(0, 0, 1080, 1920); }
  // vignette
  const vg = g.createRadialGradient(540, 960, 620, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
  subs(g, o.chunks, t);
}
