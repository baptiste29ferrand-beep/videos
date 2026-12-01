// Calque 2D : sous-titres, gouttes sur le pare-brise, teinte sous-marine, pulsation, bandeau « situation alternative », 4 mots, fin
const TL = window.TL, EV = TL.EV;
const norm = w => w.toLowerCase().replace(/[.,?!…:«»]/g, '');
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = k => 1 - Math.pow(1 - cl(k), 3);
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function buildChunks() {
  const C = [];
  for (const l of TL.LINES) {
    const ws = l.words; let cur = [];
    const flush = () => { if (cur.length) { C.push({ line: l, words: cur, s: l.s + cur[0].s - .04 }); cur = []; } };
    ws.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '); const nx = ws[i + 1];
      if (cur.length >= 4 || /[.,?!…:]$/.test(w.raw) || (nx && (txt + ' ' + nx.raw).length > 24)) flush(); });
    flush();
  }
  C.sort((a, b) => a.s - b.s);
  for (let i = 0; i < C.length; i++) { const n = C[i + 1]; const end = C[i].line.e + .2; C[i].e = n && n.s < end ? n.s : end; }
  return C;
}
function drawSubs(g, chunks, t, y) {
  const c = chunks.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = cl((t - c.s) / .12); const sc = .84 + .16 * easeOut(k) + (k < 1 ? Math.sin(k * Math.PI) * .05 : 0);
  const KL = TL.KEYL[c.line.id] || {};
  const parts = c.words.map(w => ({ txt: w.raw.toUpperCase(), key: KL[norm(w.w)], on: t >= c.line.s + w.s - .04 }));
  g.save(); g.translate(540, y); g.scale(sc, sc); g.font = '96px Anton'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const sp = g.measureText(' ').width; const rows = [[]]; let wd = 0;
  parts.forEach(p => { const pw = g.measureText(p.txt).width; if (wd + pw > 860 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(p); wd += pw + sp; });
  rows.slice(0, 2).forEach((row, r) => { const RW = row.reduce((a, p) => a + g.measureText(p.txt).width, 0) + sp * (row.length - 1); let x = -RW / 2; const yy = (r - (Math.min(2, rows.length) - 1) / 2) * 108;
    for (const p of row) { const w = g.measureText(p.txt).width; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(p.txt, x, yy);
      g.fillStyle = p.key === 'r' ? '#ff3b30' : p.key === 'y' ? '#ffd629' : '#fff'; g.globalAlpha = p.on ? 1 : .55; g.fillText(p.txt, x, yy); g.globalAlpha = 1; x += w + sp; } });
  g.restore();
}
function label(g, txt, x, y, size, col, bg, a = 1, font = 'Anton') {
  g.save(); g.globalAlpha = a; g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width;
  if (bg) { g.fillStyle = bg; const px = size * .45, h = size * 1.35; g.beginPath(); g.roundRect(x - w / 2 - px, y - h / 2, w + px * 2, h, 14); g.fill(); }
  g.lineJoin = 'round'; if (!bg) { g.lineWidth = size * .18; g.strokeStyle = '#000'; g.strokeText(txt, x, y); } g.fillStyle = col; g.fillText(txt, x, y); g.restore();
}

export function drawOverlay(g, t, o) {
  g.clearRect(0, 0, 1080, 1920);
  // gouttes / ruissellement sur le pare-brise (POV après l'impact)
  if (t > EV.POV1 && t < EV.FACE1) {
    const u = t - EV.POV1; const lvl = 1920 - Math.min(1, u / 1.3) * 820;
    const gr = g.createLinearGradient(0, lvl - 120, 0, 1920); gr.addColorStop(0, 'rgba(40,110,115,0)'); gr.addColorStop(.15, 'rgba(30,95,100,.55)'); gr.addColorStop(1, 'rgba(10,45,50,.85)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 30) g.lineTo(x, lvl + Math.sin(x * .012 + t * 6) * 26 + Math.sin(x * .03 - t * 9) * 10); g.lineTo(1080, 1920); g.fill();
    for (let i = 0; i < 70; i++) { const x = hash(i) * 1080, y0 = hash(i + 50) * 1600, sp = 120 + hash(i + 9) * 400; const y = (y0 + u * sp) % 1920, r = 6 + hash(i + 3) * 18;
      g.fillStyle = 'rgba(220,240,245,.28)'; g.beginPath(); g.ellipse(x, y, r * .7, r, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(200,230,240,.12)'; g.fillRect(x - r * .25, y - r * 4, r * .5, r * 3); }
  }
  // sous l'eau : teinte, caustiques, flou de bord
  if (o.under) {
    g.fillStyle = 'rgba(10,70,80,.18)'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(160,240,240,.05)'; g.lineWidth = 10;
    for (let i = 0; i < 14; i++) { g.beginPath(); for (let x = 0; x <= 1080; x += 40) g.lineTo(x, 120 + i * 60 + Math.sin(x * .01 + t * 1.4 + i) * 30 + Math.sin(x * .023 - t * 2 + i * 2) * 14); g.stroke(); }
    g.restore();
  }
  // passage de la surface (ligne d'eau)
  if (t > EV.UNDER - .55 && t < EV.UNDER + .1) { const k = (t - (EV.UNDER - .55)) / .65; const y = -200 + k * 2300; g.fillStyle = 'rgba(200,240,245,.25)'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1080; x += 30) g.lineTo(x, y + Math.sin(x * .02 + t * 8) * 30); g.lineTo(1080, y + 60); g.lineTo(0, y + 60); g.fill(); }
  // pulsation (battements de cœur)
  if (t > EV.IMP && t < EV.BACK + 1) { const bpm = t < 9 ? 2.3 : 1.7; const ph = (t * bpm) % 1; const p = Math.exp(-ph * 10) + .6 * Math.exp(-Math.abs(ph - .22) * 14);
    const a = .32 * p * (t < 15 ? 1 : .6); const vg = g.createRadialGradient(540, 960, 520, 540, 960, 1150); vg.addColorStop(0, 'rgba(120,0,0,0)'); vg.addColorStop(1, `rgba(150,10,10,${a})`); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920); }
  // situation alternative : bandeau + désaturation
  if (o.alt) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${.55})`; g.fillRect(0, 0, 1080, 1920); g.restore();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 1080, 1920);
    const a = ss(EV.ALT, EV.ALT + .25, t);
    label(g, 'ET SI LA VITRE', 540, 330, 74, '#ffd629', null, a); label(g, 'NE S\'OUVRE PLUS ?', 540, 420, 74, '#ffd629', null, a);
    if (t > EV.ALTOUT - .1) { const b = ss(EV.ALTOUT, EV.ALTOUT + .3, t);
      label(g, '⚠ INEFFICACE SUR LE VERRE FEUILLETÉ', 540, 560, 46, '#fff', 'rgba(200,30,30,.92)', b);
      label(g, 'pare-brise, et certaines vitres latérales', 540, 640, 38, '#fff', null, b, 'Archivo Black'); }
    if (t > EV.STRIKE - .1 && t < EV.ALTOUT) { const b = ss(EV.STRIKE - .1, EV.STRIKE + .1, t); label(g, 'FRAPPE DANS UN COIN', 540, 560, 54, '#fff', 'rgba(0,0,0,.6)', b); }
  }
  // flash de transition (retour / sous l'eau / surface)
  for (const a of [EV.ALT, EV.BACK, EV.SURF, EV.BANK]) { const f = Math.max(0, 1 - Math.abs(t - a) / .14); if (f > 0) { g.fillStyle = `rgba(255,255,255,${.7 * f})`; g.fillRect(0, 0, 1080, 1920); } }
  if (t > EV.BACK && t < EV.BACK + .9) label(g, 'RETOUR', 540, 330, 66, '#fff', 'rgba(0,0,0,.55)', 1 - ss(EV.BACK + .6, EV.BACK + .9, t));
  // flash d'impact
  if (t > EV.IMP && t < EV.IMP + .2) { g.fillStyle = `rgba(255,255,255,${.6 * (1 - (t - EV.IMP) / .2)})`; g.fillRect(0, 0, 1080, 1920); }
  // les 4 gestes
  if (t > EV.WORDS && t < EV.FINAL) {
    const L = TL.L.V6; const W4 = [['1', 'CEINTURE'], ['2', 'FENÊTRE'], ['3', 'ENFANTS'], ['4', 'SORTIE']];
    W4.forEach(([n, w], i) => { const ts = L.s + L.words[i].s - .05; if (t < ts) return; const k = easeOut((t - ts) / .2); const y = 300 + i * 118;
      g.save(); g.translate(540 + (1 - k) * 300, y); g.globalAlpha = k;
      g.fillStyle = 'rgba(10,12,18,.8)'; g.beginPath(); g.roundRect(-330, -48, 660, 96, 18); g.fill();
      g.fillStyle = '#ff3b30'; g.beginPath(); g.roundRect(-330, -48, 96, 96, 18); g.fill();
      g.font = '62px Anton'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(n, -282, 2);
      g.textAlign = 'left'; g.fillText(w, -205, 2); g.restore(); });
    const dk = ss(L.s + 3.6, L.s + 4, t); label(g, 'Conseils généraux de sécurité : rien ne garantit la survie.', 540, 810, 30, 'rgba(255,255,255,.92)', 'rgba(0,0,0,.45)', dk, 'Archivo Black');
    // appel
    const ck = ss(EV.BANK + .9, EV.BANK + 1.3, t); label(g, '📞  APPEL 112', 540, 1470, 48, '#fff', 'rgba(30,140,70,.9)', ck);
  }
  // vignette cinéma
  const vg = g.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
  drawSubs(g, o.chunks, t, 1290);
}
