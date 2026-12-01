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
  // aperçu (flash-forward) puis retour en arrière
  if (t > EV.PREVIEW && t < EV.BACK) { const a = ss(EV.PREVIEW, EV.PREVIEW + .12, t); badge(g, '⏩ PLUS TARD…', 540, 300, 64, '#fff', 'rgba(200,30,60,.92)', a, -.04);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < 1920; y += 8) g.fillRect(0, y, 1080, 2); }
  if (t > EV.BACK - .05 && t < EV.BACK + 1.25) { const u = (t - EV.BACK) / 1.3, a = 1 - ss(EV.BACK + .95, EV.BACK + 1.25, t);
    g.save(); g.globalAlpha = .5 * Math.max(0, 1 - u * 2); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const y = ((i * 167 + t * 2600) % 1920); g.fillRect(0, y, 1080, 6 + (i % 3) * 6); } g.restore();
    badge(g, '⏪ QUELQUES HEURES PLUS TÔT', 540, 300, 54, '#fff', 'rgba(30,40,90,.9)', a, .02); }
  // lignes de vitesse pendant la poursuite
  if (t > EV.CHASE && t < EV.SANTA) { g.save(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + Math.floor(t * 12) * .37, r0 = 620 + (i % 3) * 60; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.5); g.lineTo(540 + Math.cos(a) * 1300, 960 + Math.sin(a) * 1950); g.stroke(); } g.restore(); }
  // « 5 MINUTES DE SILENCE » (vœu)
  if (t > EV.WHISPER + 2.2 && t < EV.GLOW + .2) { const a = ss(EV.WHISPER + 2.2, EV.WHISPER + 2.4, t); badge(g, '🎅 VŒU : 5 MIN DE SILENCE', 540, 300, 50, '#fff', 'rgba(180,30,40,.9)', a, -.03); }
  // éclairs magiques
  for (const [a, c] of [[EV.BOOM, '255,240,255'], [EV.BOOM2, '255,240,255'], [EV.SNAP2 + .05, '255,240,255'], [EV.SANTA, '60,50,60'], [EV.PREVIEW, '255,255,255']]) { const f = Math.max(0, 1 - Math.abs(t - a - .05) / .2); if (f > 0) { g.fillStyle = `rgba(${c},${.75 * f})`; g.fillRect(0, 0, 1080, 1920); } }
  if (t > EV.BOOM && t < EV.CLEAR) for (let i = 0; i < 26; i++) { const an = i * 2.4 + t, r = 200 + ((t - EV.BOOM) * 500 + i * 47) % 700; star(g, 540 + Math.cos(an) * r, 900 + Math.sin(an) * r * 1.3, 16 + (i % 4) * 8, .9 * (1 - ss(EV.CLEAR - .5, EV.CLEAR, t))); }
  // vignette
  const vg = g.createRadialGradient(540, 960, 620, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
  subs(g, o.chunks, t);
}
