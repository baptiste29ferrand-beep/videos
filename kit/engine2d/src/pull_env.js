// pull_env.js — le salon (porte d'entrée, fenêtre enneigée, canapé, cheminée, sapin, cadeaux, table + bûche entamée) et les effets
const DOOR = { x: 40, y: 560, w: 230, h: 820 }, FIRE = { x: 1000, w: 380 }, TREE2_X = 1470;
function drawDoorway(g, t, open, lou) {
  const d = DOOR;
  // encadrement + dehors (nuit, neige, lumière du palier)
  g.fillStyle = '#1B2540'; g.fillRect(d.x, d.y, d.w, d.h);
  g.fillStyle = '#26365C'; g.fillRect(d.x, d.y, d.w, d.h * .6);
  for (let i = 0; i < 18; i++) { const sx = d.x + 10 + hash(i * 3.3) * (d.w - 20), sy = d.y + ((hash(i) * d.h + t * 60 * (.6 + hash(i * 7))) % d.h); circle(g, sx, sy, 4, 'rgba(255,255,255,.85)'); }
  g.fillStyle = '#E8EEF8'; g.fillRect(d.x, d.y + d.h - 60, d.w, 60);
  if (lou) lou();
  // battant (s'ouvre vers l'intérieur, à gauche)
  const k = clamp(open, 0, 1), dw = d.w * (1 - .82 * k);
  g.beginPath(); rrect(g, d.x, d.y, dw, d.h, 6); fillOut(g, '#8E2F34', 10);
  if (dw > 60) { g.strokeStyle = '#6E2328'; g.lineWidth = 8; g.strokeRect(d.x + dw * .15, d.y + 60, dw * .7, d.h * .38); g.strokeRect(d.x + dw * .15, d.y + d.h * .5, dw * .7, d.h * .4); circle(g, d.x + dw - 26, d.y + d.h * .52, 12, '#F2C66D', 5); }
  // couronne sur la porte
  if (k < .5) { g.save(); g.translate(d.x + dw / 2, d.y + 150); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.beginPath(); g.ellipse(Math.cos(a) * 46, Math.sin(a) * 46, 20, 12, a, 0, 6.3); fillOut(g, i % 2 ? '#2F8A4E' : '#3E9C5C', 4); } circle(g, 0, 46, 12, '#E3424B', 4); g.restore(); }
  g.lineWidth = 16; g.strokeStyle = PAL.line; g.strokeRect(d.x, d.y, d.w, d.h); rrect(g, d.x - 24, d.y - 24, d.w + 48, 28, 6); fillOut(g, '#F5EBDD', 8);
}
function drawFireplace(g, t, flare) {
  const x0 = FIRE.x - FIRE.w / 2, w = FIRE.w;
  g.beginPath(); rrect(g, x0, 860, w, 520, 8); fillOut(g, '#B25A3E', 10);
  g.fillStyle = '#9A4A32'; for (let y = 880; y < 1370; y += 44) for (let x = x0 + ((y / 44) % 2 ? 0 : 30); x < x0 + w - 20; x += 60) g.fillRect(x + 4, y, 50, 34);
  g.beginPath(); rrect(g, x0 + 70, 1060, w - 140, 320, 60); fillOut(g, '#1A0E0A', 9);
  // feu
  for (let i = 0; i < 5; i++) { const fx = x0 + 120 + i * 35, fh = 90 + 40 * Math.sin(t * 9 + i * 1.7) + 120 * flare; g.beginPath(); g.moveTo(fx - 26, 1370); g.quadraticCurveTo(fx - 20, 1370 - fh * .6, fx, 1370 - fh); g.quadraticCurveTo(fx + 20, 1370 - fh * .6, fx + 26, 1370); g.closePath(); g.fillStyle = i % 2 ? '#FFB02E' : '#FF6A1E'; g.fill(); }
  g.beginPath(); rrect(g, x0 + 110, 1340, w - 220, 30, 12); fillOut(g, '#6A3A22', 6);
  // manteau + chaussettes
  g.beginPath(); rrect(g, x0 - 40, 820, w + 80, 56, 10); fillOut(g, '#F5EBDD', 10);
  for (const [sx, c] of [[x0 + 60, '#E3424B'], [x0 + 160, '#2F8A4E'], [x0 + 260, '#E3424B'], [x0 + 340, '#4FA3D9']]) { g.save(); g.translate(sx, 876); g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(18, 90); g.quadraticCurveTo(46, 96, 44, 120); g.quadraticCurveTo(10, 130, -18, 110); g.closePath(); fillOut(g, c, 6); rrect(g, -22, -6, 44, 26, 6); fillOut(g, '#F5EBDD', 5); g.restore(); }
  // bougies + horloge sur le manteau
  for (const cx of [x0 + 20, x0 + w - 20]) { g.beginPath(); rrect(g, cx - 14, 740, 28, 80, 6); fillOut(g, '#F5EBDD', 6); g.beginPath(); g.ellipse(cx, 724 + Math.sin(t * 11 + cx) * 2, 8, 16, 0, 0, 6.3); g.fillStyle = '#FFC44A'; g.fill(); }
  // halo du feu
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(FIRE.x, 1280, 20, FIRE.x, 1280, 420 + 300 * flare); gr.addColorStop(0, `rgba(255,150,60,${.22 + .4 * flare})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(FIRE.x - 800, 700, 1600, 900); g.restore();
}
function drawPlainTree(g, t) {
  g.save(); g.translate(TREE2_X, 1420); g.scale(.82, .82); g.translate(0, -1440);
  rrect(g, -34, 1430, 68, 40, 6); fillOut(g, '#7A4A2E', 8);
  g.beginPath(); g.moveTo(-120, 1460); g.lineTo(120, 1460); g.lineTo(96, 1590); g.lineTo(-96, 1590); g.closePath(); fillOut(g, '#C8323C', 9);
  [[1440, 1000, 300], [1110, 720, 235], [810, 470, 165]].forEach(([yb, yt, hw], i) => { tierPath(g, yb, yt, hw); fillOut(g, i === 1 ? '#2F8A4E' : (i === 0 ? '#2B8048' : '#33935A'), 10);
    tierPath(g, yb, yt, hw); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(hw * .15, yt, hw, yb - yt + 40); g.restore(); tierPath(g, yb, yt, hw); g.lineWidth = 10; g.strokeStyle = PAL.line; g.stroke(); });
  drawTinsel(g, t, -250, 1270, 230, 1330, 70, 0); drawTinsel(g, t, -190, 930, 175, 995, 60, 4); drawTinsel(g, t, -125, 700, 120, 745, 40, 7);
  [[-200, 1300, '#E3424B'], [120, 1350, '#4FA3D9'], [230, 1250, '#F2C66D'], [-60, 1390, '#B65FD1'], [-150, 1060, '#4FA3D9'], [160, 1075, '#E3424B'], [-60, 770, '#F2C66D'], [90, 640, '#E3424B'], [20, 1190, '#5BC08A'], [-20, 880, '#B65FD1']]
    .forEach(([bx, by, c], i) => drawBall(g, bx, by, 24, c, Math.sin(t * 2 + i) * .05, 0));
  star(g, 0, 430, 70, '#FFE680', 9);
  g.restore();
}
function drawGiftsP(g, t, P) {
  const G = [[1300, 1600, 150, 120, '#E3424B', '#F2C66D'], [1640, 1610, 170, 140, '#2F8A4E', '#F5EBDD'], [1560, 1660, 120, 80, '#F2C66D', '#B65FD1']];
  for (const [x, y, w, h, c, r] of G) { rrect(g, x - w / 2, y - h, w, h, 8); fillOut(g, c, 8); g.fillStyle = r; g.fillRect(x - 10, y - h, 20, h); g.fillRect(x - w / 2, y - h * .55, w, 18); g.strokeStyle = PAL.line; g.lineWidth = 5; g.strokeRect(x - 10, y - h, 20, h);
    g.beginPath(); g.ellipse(x - 22, y - h - 12, 24, 14, -.4, 0, 6.3); fillOut(g, r, 5); g.beginPath(); g.ellipse(x + 22, y - h - 12, 24, 14, .4, 0, 6.3); fillOut(g, r, 5); }
  if (P.smallGift) smallGift(g, 1450, 1650, 1, 0);
}
// le petit paquet « cadeau de Léo » (contient une pomme de terre)
function smallGift(g, x, y, s, torn) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (torn < 1) { g.globalAlpha = 1 - torn * .0; rrect(g, -55, -80, 110, 80, 8); fillOut(g, '#4FA3D9', 7); g.fillStyle = '#F2C66D'; g.fillRect(-8, -80, 16, 80); g.strokeStyle = PAL.line; g.lineWidth = 4; g.strokeRect(-8, -80, 16, 80);
    g.beginPath(); g.ellipse(-16, -90, 18, 10, -.4, 0, 6.3); fillOut(g, '#F2C66D', 4); g.beginPath(); g.ellipse(16, -90, 18, 10, .4, 0, 6.3); fillOut(g, '#F2C66D', 4);
    g.save(); g.translate(30, -36); g.rotate(-.2); rrect(g, -26, -14, 52, 28, 5); fillOut(g, '#FFFFFF', 3); g.fillStyle = PAL.line; g.font = '700 14px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LÉO', 0, 1); g.restore(); }
  g.restore();
}
function drawPotato(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-60, 0); g.bezierCurveTo(-64, -40, -20, -52, 10, -46); g.bezierCurveTo(56, -44, 70, -10, 62, 14); g.bezierCurveTo(54, 44, 0, 50, -30, 40); g.bezierCurveTo(-56, 32, -58, 18, -60, 0); g.closePath(); fillOut(g, '#C9A064', 8);
  g.fillStyle = '#9E7A44'; for (const [a, b] of [[-30, -20], [10, -10], [36, 12], [-14, 22], [22, -30]]) { g.beginPath(); g.ellipse(a, b, 6, 4, .4, 0, 6.3); g.fill(); } g.restore(); }
function drawTableBuche(g, t, eaten) {
  // table basse + plateau + bûche entamée (un petit bout seulement)
  g.beginPath(); rrect(g, 330, 1440, 460, 40, 10); fillOut(g, '#8A5A3A', 9); for (const x of [360, 740]) { g.beginPath(); rrect(g, x, 1478, 26, 130, 6); fillOut(g, '#6E452C', 7); }
  g.beginPath(); g.ellipse(560, 1430, 150, 26, 0, 0, 6.3); fillOut(g, '#F5F1E8', 7);
  g.beginPath(); rrect(g, 470, 1376, 70, 56, 18); fillOut(g, '#5A2E16', 7); g.beginPath(); g.ellipse(540, 1404, 12, 26, 0, 0, 6.3); fillOut(g, '#F2E2C0', 5);
  g.fillStyle = '#FFFFFF'; for (let i = 0; i < 5; i++) circle(g, 482 + i * 11, 1380 + (i % 2) * 6, 4, '#FFFFFF');
  for (let i = 0; i < 6; i++) circle(g, 580 + i * 22, 1422 + (i % 2) * 6, 5, '#5A2E16');   // miettes
  // fourchette
  g.save(); g.translate(660, 1420); g.rotate(-.3); rrect(g, -60, -5, 120, 10, 5); fillOut(g, '#C9CFD8', 4); g.restore();
}
function drawSofaP(g) {
  rrect(g, 300, 1060, 480, 200, 46); fillOut(g, '#4E6E9C', 10);
  rrect(g, 290, 1170, 500, 180, 36); fillOut(g, '#5A7CAD', 10);
  rrect(g, 270, 1110, 80, 260, 36); fillOut(g, '#4E6E9C', 10); rrect(g, 730, 1110, 80, 260, 36); fillOut(g, '#4E6E9C', 10);
  rrect(g, 380, 1090, 130, 110, 28); fillOut(g, '#E3424B', 8);
}
function drawRoomP(g, t, P) {
  g.fillStyle = '#F3E2CF'; g.fillRect(-200, 0, WW + 400, FLOOR_Y + 10);
  g.fillStyle = '#EED6BE'; for (let x = -200; x < WW + 200; x += 90) g.fillRect(x, 0, 44, FLOOR_Y);
  g.fillStyle = '#E3C7AB'; g.fillRect(-200, FLOOR_Y - 26, WW + 400, 36); g.fillStyle = PAL.line; g.fillRect(-200, FLOOR_Y - 28, WW + 400, 5);
  drawFloor(g, FLOOR_Y + 8, '#C99A72', '#AE8058');
  // fenêtre enneigée
  const wx = 360, wy = 300, ww = 400, wh = 500;
  drawSnowCity(g, t, wx, wy, ww, wh); g.lineWidth = 12; g.strokeStyle = PAL.line; g.strokeRect(wx, wy, ww, wh); g.lineWidth = 10; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
  rrect(g, wx - 22, wy + wh, ww + 44, 22, 6); fillOut(g, '#F5EBDD', 8);
  bulbString(g, t, -150, 560, 150, 40, 9, 0); bulbString(g, t, 560, 1180, 150, 46, 9, 3); bulbString(g, t, 1180, 1850, 150, 38, 9, 5);
  drawDoorway(g, t, P.door, P.louOut);
  drawFireplace(g, t, P.flare);
  drawPlainTree(g, t);
  drawSofaP(g);
  // tapis
  g.beginPath(); g.ellipse(860, 1650, 700, 130, 0, 0, 6.3); fillOut(g, '#B5464E', 9); g.beginPath(); g.ellipse(860, 1650, 610, 96, 0, 0, 6.3); g.lineWidth = 6; g.strokeStyle = '#E8C8A4'; g.stroke();
  drawGiftsP(g, t, P);
  g.fillStyle = 'rgba(255,190,110,.06)'; g.fillRect(-200, 0, WW + 400, 1920);
}
// effets
function poof(g, x, y, t, t0, s = 1) { const u = (t - t0) / .55; if (u < 0 || u > 1) return; g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, r = 40 + 130 * easeOut(u); g.globalAlpha = (1 - u) * .95; circle(g, Math.cos(a) * r, Math.sin(a) * r * .7, 70 * (1 - u * .5), '#FFFFFF', 7); }
  g.globalAlpha = (1 - u); circle(g, 0, 0, 110 * (1 - u * .3), '#FFFFFF', 7); g.restore(); }
function sparkleBurst(g, x, y, t, t0, rgb = '255,230,120') { const u = (t - t0) / .7; if (u < 0 || u > 1) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 30 + 220 * easeOut(u); g.fillStyle = `rgba(${rgb},${1 - u})`; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 10 * (1 - u) + 3, 0, 6.3); g.fill(); }
  const gr = g.createRadialGradient(x, y, 5, x, y, 260); gr.addColorStop(0, `rgba(${rgb},${.5 * (1 - u)})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 260, 0, 6.3); g.fill(); g.restore(); }
function sootCloud(g, x, y, t, t0) { const u = (t - t0) / 1.0; if (u < 0 || u > 1) return; g.save(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 60 + 260 * easeOut(u); g.globalAlpha = (1 - u) * .85; circle(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .6, 90 * (1 - u * .4), i % 2 ? '#5A5560' : '#7A7480', 0); } g.restore(); }
function comicText(g, txt, x, y, t, t0, dur, col, rot = -.08, size = 120) { const u = (t - t0); if (u < 0 || u > dur) return; const k = u < .15 ? easeOut(u / .15) * 1.15 : 1 + .05 * Math.sin(u * 20) * Math.exp(-u * 4), a = u > dur - .2 ? (dur - u) / .2 : 1;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px Poppins`; g.lineJoin = 'round'; g.lineWidth = size * .26; g.strokeStyle = PAL.line; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }
function foldedPull(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); rrect(g, -90, -60, 180, 120, 18); fillOut(g, '#C8323B', 8); g.fillStyle = '#2F8A4E'; g.fillRect(-86, 18, 172, 30); g.beginPath(); g.ellipse(0, -14, 26, 26, 0, 0, 6.3); fillOut(g, '#9A6A44', 5); circle(g, 0, -4, 7, '#E3242E', 3); circle(g, -9, -20, 4, '#1D1F2B'); circle(g, 9, -20, 4, '#1D1F2B'); g.restore(); }
