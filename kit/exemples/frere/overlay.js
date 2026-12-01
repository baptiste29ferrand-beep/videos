// Calque 2D : sous-titres dynamiques, étiquettes de thermostat, Zzz, étincelles, cartons
const TL = window.TL, EV = TL.EV;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = k => 1 - Math.pow(1 - cl(k), 3);
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const norm = w => w.toLowerCase().replace(/[.,?!…:«»]/g, '').replace(/^(l'|t'|j'|d'|c')/, '');
export function buildChunks() {
  const C = [];
  for (const l of TL.LINES) { if (l.id === 'HL') continue; let cur = []; const flush = () => { if (cur.length) { C.push({ line: l, words: cur, s: l.s + cur[0].s - .04 }); cur = []; } };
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
function countdown(g, t) { let cur = null; for (const s of TL.SEC) if (t >= s.t) cur = s; if (!cur) return;
  for (let i = 7; i >= 1; i--) { const x = 540 + (4 - i) * 92, on = i === cur.n, done = i > cur.n; g.save(); g.translate(x, 215); const k = on ? 1 + .25 * Math.max(0, 1 - (t - cur.t) / .3) : .8; g.scale(k, k);
    g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fillStyle = on ? '#ffd629' : done ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.5)'; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#000' : 'rgba(255,255,255,.45)'; g.stroke();
    g.font = '44px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#000' : done ? 'rgba(255,255,255,.5)' : '#fff'; g.fillText(i, 0, 3); g.restore(); } }
function numberCard(g, t) {
  for (const s of TL.SEC) { const u = t - s.t; if (u < 0 || u > .8) continue; const k = easeOut(u / .18), out = ss(.55, .8, u);
    g.save(); g.fillStyle = `rgba(0,0,0,${.5 * (1 - out)})`; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1 - out; g.translate(540, 880); const sc = (2.1 - 1.1 * k); g.scale(sc, sc);
    g.font = '340px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 28; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText('N°' + s.n, 0, 0); g.fillStyle = '#ffd629'; g.fillText('N°' + s.n, 0, 0); g.restore();
    if (s.title) badge(g, s.title, 540, 1130, 52, '#fff', 'rgba(0,0,0,.75)', (1 - out) * ss(.05, .2, u)); }
  if (t < 1.2) { const k = easeOut(t / .22); g.save(); g.translate(540, 520); g.scale(1.8 - .8 * k, 1.8 - .8 * k); g.globalAlpha = 1 - ss(.9, 1.2, t); g.font = '360px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText('7', 0, 0); g.fillStyle = '#ffd629'; g.fillText('7', 0, 0); g.restore(); }
  if (t > 1.0 && t < 4.4) { const a = ss(1.0, 1.2, t) * (1 - ss(4.1, 4.4, t)); badge(g, 'TOP 7 : C\'EST PLUS TON POTE…', 540, 330, 54, '#000', 'rgba(255,214,41,.95)', a, -.03); }
}
export function drawOverlay(g, t, o) {
  g.clearRect(0, 0, 1080, 1920); const EV = TL.EV;
  // n°6 : « CHUT ! »
  if (t > EV.SHUSH && t < TL.SEC[2].t) { const a = ss(EV.SHUSH, EV.SHUSH + .15, t); badge(g, '🤫 CHUUUT !', 760, 560, 60, '#fff', 'rgba(30,40,90,.92)', a, .06); }
  // n°4 : points d'interrogation des figurants
  if (t > TL.L.F4.s + 1.4 && t < TL.SEC[4].t) for (let i = 0; i < 4; i++) { const a = ss(TL.L.F4.s + 1.4 + i * .15, TL.L.F4.s + 1.6 + i * .15, t); g.save(); g.globalAlpha = a; g.font = `${90 + 20 * Math.sin(t * 6 + i)}px Anton`; g.fillStyle = '#ffd629'; g.strokeStyle = '#000'; g.lineWidth = 12; const x = [160, 300, 800, 940][i], y = 640 + 40 * Math.sin(t * 3 + i); g.strokeText('?', x, y); g.fillText('?', x, y); g.restore(); }
  // n°3 : minuit
  if (t > TL.SEC[4].t + .6 && t < EV.CAR) { const a = ss(TL.SEC[4].t + .6, TL.SEC[4].t + .8, t); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.roundRect(330, 300, 420, 140, 26); g.fill(); g.font = '110px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff4a4a'; g.shadowColor = '#ff4a4a'; g.shadowBlur = 20; g.fillText('00:00', 540, 375); g.restore();
    if (t > EV.RING && t < TL.L.F3.e) { const sh = Math.sin(t * 60) * 6; badge(g, '📱 FRÉROT appelle…', 540 + sh, 520, 50, '#fff', 'rgba(40,160,80,.95)', 1); } }
  // n°2 : écran partagé + jours qui défilent
  if (o.split) { g.fillStyle = '#000'; g.fillRect(0, 952, 1080, 16); const days = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'LUNDI', 'MARDI'];
    const d = days[Math.floor((t - TL.SEC[5].t) * 3.4) % days.length]; badge(g, '📅 ' + d, 540, 960, 46, '#000', 'rgba(255,214,41,.95)', 1); badge(g, 'TOI', 120, 300, 40, '#fff', 'rgba(0,0,0,.6)', 1); badge(g, 'LUI', 120, 1260, 40, '#fff', 'rgba(0,0,0,.6)', 1); }
  if (t > EV.WEEKS && t < EV.MEET + .5) { const a = ss(EV.WEEKS, EV.WEEKS + .12, t) * (1 - ss(EV.MEET + .2, EV.MEET + .5, t)); g.fillStyle = `rgba(0,0,0,${.75 * a})`; g.fillRect(0, 0, 1080, 1920); badge(g, '3 SEMAINES PLUS TARD…', 540, 900, 70, '#fff', 'rgba(0,0,0,0)', a); }
  // n°1 : message
  if (t > EV.SAD + .3 && t < EV.KNOCK + .4) { const a = ss(EV.SAD + .3, EV.SAD + .5, t) * (1 - ss(EV.KNOCK, EV.KNOCK + .4, t)); g.save(); g.globalAlpha = a; g.translate(800, 470); g.scale(.6, .6);
    g.fillStyle = '#111318'; g.beginPath(); g.roundRect(-230, -330, 460, 560, 50); g.fill(); g.fillStyle = '#1c2030'; g.beginPath(); g.roundRect(-205, -300, 410, 500, 32); g.fill();
    g.font = '30px Arial'; g.fillStyle = '#9aa0b4'; g.textAlign = 'center'; g.fillText('Frérot 🤜🤛', 0, -250);
    const typed = 'Ça va pas trop, frérot.'; const n = Math.floor(cl((t - EV.SAD - .4) / .9) * typed.length); const sent = t > EV.MSG + .7;
    if (sent) { g.fillStyle = '#2f7cf6'; g.beginPath(); g.roundRect(-40, -20, 225, 100, 24); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '28px Arial'; g.fillText('Ça va pas trop,', -22, 20); g.fillText('frérot.', -22, 58); g.fillStyle = '#9aa0b4'; g.font = '20px Arial'; g.fillText('Lu', 140, 105); }
    else { g.fillStyle = '#2a2f40'; g.beginPath(); g.roundRect(-180, 110, 360, 60, 30); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '26px Arial'; g.fillText(typed.slice(0, n) + ((t * 2) % 1 < .5 ? '|' : ''), -160, 148); }
    g.restore(); }
  if (t > EV.KNOCK && t < EV.KNOCK + 1.0) { const a = 1 - ss(EV.KNOCK + .6, EV.KNOCK + 1.0, t); badge(g, 'TOC TOC TOC', 540, 420, 64, '#fff', 'rgba(0,0,0,.7)', a, -.04); }
  // tristesse : teinte bleue
  if (o.sad > 0) { g.fillStyle = `rgba(30,50,110,${.22 * o.sad})`; g.fillRect(0, 0, 1080, 1920); }
  // phrase finale
  if (t > EV.CARD) { const a = ss(EV.CARD, EV.CARD + .5, t); g.fillStyle = `rgba(0,0,0,${.45 * a})`; g.fillRect(0, 0, 1080, 1920); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    [['ON NE CHOISIT PAS', '#fff'], ['SA FAMILLE.', '#fff'], ['MAIS PARFOIS,', '#ffd629'], ['ON CHOISIT SON FRÈRE.', '#ffd629']].forEach(([r, c], i) => { g.font = '86px Anton'; const y = 640 + i * 108 + (i > 1 ? 30 : 0); g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(r, 540, y); g.fillStyle = c; g.fillText(r, 540, y); }); g.restore(); }
  // transitions éclair
  for (const s of TL.SEC) { const f = Math.max(0, 1 - Math.abs(t - s.t) / .08); if (f > 0) { g.fillStyle = `rgba(255,255,255,${.55 * f})`; g.fillRect(0, 0, 1080, 1920); } }
  if (Math.abs(t - EV.CAR) < .1) { g.fillStyle = `rgba(255,255,255,${.6 * (1 - Math.abs(t - EV.CAR) / .1)})`; g.fillRect(0, 0, 1080, 1920); }
  const vg = g.createRadialGradient(540, 960, 620, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
  countdown(g, t); numberCard(g, t);
  if (t < EV.CARD) subs(g, o.chunks, t);
}
