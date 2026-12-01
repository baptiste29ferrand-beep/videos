// environments.js — décor A (cuisine), décor B (bibliothèque), inserts (table vue du dessus, lettre, écran)
const WW = 1700;
const FLOOR_Y = 1380;
function drawFloor(ctx, y0, base, seam) {
  ctx.fillStyle = base; ctx.fillRect(0, y0, WW, 1920 - y0);
  ctx.strokeStyle = seam; ctx.lineWidth = 5;
  const ys = [0, 60, 130, 215, 320, 440]; ys.forEach(d => { ctx.beginPath(); ctx.moveTo(0, y0 + d); ctx.lineTo(WW, y0 + d); ctx.stroke(); });
  for (let r = 0; r < ys.length; r++) for (let k = 0; k < 9; k++) { const x = ((k * 197 + r * 83) % 1700); const y = y0 + ys[r], y2 = y0 + (ys[r + 1] || 540); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y2); ctx.stroke(); }
}
function lightBeam(ctx, t, pts, alpha) {
  ctx.save(); ctx.fillStyle = `rgba(255,240,196,${alpha})`; pathPoly(ctx, pts); ctx.fill();
  // poussières en suspension (déterministes)
  for (let i = 0; i < 26; i++) {
    const u = hash(i + 1), v = hash(i + 40), drift = (t * (.014 + .02 * hash(i + 90)) + v) % 1;
    const bx = lerp(pts[0][0], pts[3][0], u), by = lerp(pts[0][1], pts[3][1], drift), bx2 = lerp(bx, lerp(pts[1][0], pts[2][0], u), drift);
    ctx.fillStyle = `rgba(255,252,235,${.35 * Math.sin(Math.PI * drift)})`; ctx.beginPath(); ctx.arc(bx2 + Math.sin(t * .6 + i) * 8, by, 2 + 2 * hash(i + 7), 0, 6.2832); ctx.fill();
  }
  ctx.restore();
}

// ===== DÉCOR A : CUISINE =====
function drawKitchen(ctx, t) {
  ctx.fillStyle = PAL.cream; ctx.fillRect(0, 0, WW, FLOOR_Y + 10);
  ctx.fillStyle = '#EBDDC8'; ctx.fillRect(0, 0, WW, 80);
  ctx.fillStyle = '#E8D9C2'; ctx.fillRect(0, FLOOR_Y - 26, WW, 36); // plinthe
  ctx.fillStyle = PAL.line; ctx.fillRect(0, FLOOR_Y - 28, WW, 5);
  drawFloor(ctx, FLOOR_Y + 8, '#E2BE9B', '#C99F7A');
  // fenêtre
  const wx = 620, wy = 300, ww = 390, wh = 540;
  ctx.fillStyle = window.NIGHT ? '#26355A' : '#BFD8EA'; ctx.fillRect(wx, wy, ww, wh);
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  if (window.NIGHT) { circle(ctx, wx + 300, wy + 110, 34, '#F3E7C4', 0); [[0, 120, 260], [90, 80, 330], [180, 130, 220], [310, 90, 290]].forEach(([x, w2, h2], i) => { ctx.fillStyle = '#18213B'; ctx.fillRect(wx + x, wy + wh - h2 - 20, w2, h2 + 20); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .45) { ctx.fillStyle = hash(i + r + c * 5) > .3 ? '#F2C66D' : '#E9A65A'; ctx.fillRect(wx + x + 14 + c * (w2 - 28) / 3, wy + wh - h2 + r * 34, 14, 18); } }); } else { ctx.fillStyle = '#9DB8CF'; [[0, 120, 90], [90, 80, 150], [180, 130, 70], [310, 90, 120]].forEach(([x, w2, h2]) => ctx.fillRect(wx + x, wy + wh - h2 - 20, w2, h2 + 20)); }
  ctx.fillStyle = window.NIGHT ? '#121a30' : '#8CA9C1'; ctx.fillRect(wx, wy + wh - 24, ww, 24);
  // voiture qui passe
  const car = ((t * 70) % 900) - 200; ctx.fillStyle = PAL.red; rrect(ctx, wx + car - 60, wy + wh - 62, 110, 34, 12); ctx.fill(); ctx.fillStyle = '#29354C'; ctx.fillRect(wx + car - 36, wy + wh - 82, 56, 24);
  ctx.fillStyle = window.NIGHT ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.35)'; ctx.fillRect(wx, wy, ww, 70);
  ctx.restore();
  ctx.lineWidth = 12; ctx.strokeStyle = PAL.line; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * .45); ctx.lineTo(wx + ww, wy + wh * .45); ctx.stroke();
  rrect(ctx, wx - 22, wy + wh, ww + 44, 22, 6); fillOut(ctx, '#F5EBDD', 8);
  // plante
  rrect(ctx, wx + 20, wy + wh - 54, 70, 56, 10); fillOut(ctx, '#E3896A', 7);
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(wx + 55 + (i - 2) * 22, wy + wh - 92 - Math.abs(i - 2) * -6, 14, 40, (i - 2) * .35 + Math.sin(t * .8 + i) * .03, 0, 6.2832); fillOut(ctx, PAL.sage, 6); }
  // frigo
  rrect(ctx, 60, 540, 330, 850, 20); fillOut(ctx, '#EAE4D8', 10);
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, 880); ctx.lineTo(390, 880); ctx.stroke();
  rrect(ctx, 340, 640, 18, 180, 9); fillOut(ctx, '#B9B2A4', 5); rrect(ctx, 340, 920, 18, 260, 9); fillOut(ctx, '#B9B2A4', 5);
  rrect(ctx, 130, 690, 110, 138, 6); fillOut(ctx, '#FFFFFF', 6); circle(ctx, 163, 750, 20, PAL.peach, 5); circle(ctx, 208, 750, 20, '#EBA88E', 5); ctx.fillStyle = '#2E5A45'; ctx.fillRect(146, 776, 36, 30); ctx.fillStyle = '#E8C8A4'; ctx.fillRect(190, 776, 36, 30); // photo du couple
  circle(ctx, 120, 680, 14, PAL.red, 5); circle(ctx, 262, 820, 14, PAL.yellow, 5);
  ctx.save(); ctx.translate(270, 700); ctx.rotate(.05); ctx.fillStyle = '#F6DE8D'; ctx.fillRect(0, 0, 70, 64); ctx.strokeStyle = PAL.line; ctx.lineWidth = 4; ctx.strokeRect(0, 0, 70, 64); ctx.fillStyle = '#9A8A5A'; ctx.fillRect(10, 14, 48, 5); ctx.fillRect(10, 28, 34, 5); ctx.restore();
  // plan de travail
  rrect(ctx, 410, 1060, 760, 330, 10); fillOut(ctx, PAL.sage, 10);
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(790, 1100); ctx.lineTo(790, 1380); ctx.stroke();
  rrect(ctx, 760, 1180, 14, 70, 7); fillOut(ctx, '#F5EBDD', 4); rrect(ctx, 806, 1180, 14, 70, 7); fillOut(ctx, '#F5EBDD', 4);
  rrect(ctx, 390, 1018, 800, 46, 10); fillOut(ctx, '#F2E8D8', 10);
  // machine à café
  rrect(ctx, 700, 860, 150, 160, 14); fillOut(ctx, PAL.night, 9); rrect(ctx, 690, 850, 170, 40, 12); fillOut(ctx, '#3A4863', 8);
  rrect(ctx, 738, 930, 74, 86, 10); fillOut(ctx, 'rgba(169,200,223,.8)', 6); ctx.fillStyle = '#6B4430'; ctx.fillRect(742, 972, 66, 40);
  circle(ctx, 830, 880, 7, wob(t, 4, .3) > -.2 ? PAL.red : '#7B3A3A', 3);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.beginPath(); for (let k = 0; k <= 9; k++) { const yy = 850 - k * 10, xx = 762 + i * 26 + Math.sin(t * 1.4 + i * 2 + k * .5) * 7; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.globalAlpha = .45; ctx.stroke(); ctx.globalAlpha = 1; }
  drawMug(ctx, 960, 1018, .85, false, t);
  // papiers + torchon
  ctx.save(); ctx.translate(1090, 1010); ctx.rotate(-.06); ctx.fillStyle = '#FCF8EF'; ctx.fillRect(-50, -12, 100, 12); ctx.strokeStyle = PAL.line; ctx.lineWidth = 5; ctx.strokeRect(-50, -12, 100, 12); ctx.restore();
  ctx.save(); ctx.translate(1150, 1200); rrect(ctx, -22, -10, 50, 150, 8); fillOut(ctx, PAL.blue, 7); ctx.fillStyle = PAL.cream; ctx.fillRect(-18, 40, 42, 8); ctx.fillRect(-18, 70, 42, 8); ctx.restore();
  // horloge
  const cx = 1200, cy = 430; circle(ctx, cx, cy, 80, '#FFF9EE', 9);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.lineWidth = 5; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * 62, cy - Math.cos(a) * 62); ctx.lineTo(cx + Math.sin(a) * 72, cy - Math.cos(a) * 72); ctx.stroke(); }
  const hand = (a, l, w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); ctx.stroke(); };
  hand((7.7 * 30) * Math.PI / 180, 40, 9, PAL.line); hand((42 * 6) * Math.PI / 180, 58, 6, PAL.line); hand(((t % 60) * 6) * Math.PI / 180, 64, 3, PAL.red);
  // porte d'entrée
  rrect(ctx, 1380, 330, 330, FLOOR_Y - 330, 6); fillOut(ctx, '#C9D9E6', 12);
  rrect(ctx, 1420, 380, 250, 400, 8); fillOut(ctx, '#B7CADB', 7); rrect(ctx, 1420, 830, 250, 440, 8); fillOut(ctx, '#B7CADB', 7);
  circle(ctx, 1440, 1080, 17, PAL.yellow, 6); circle(ctx, 1550, 340, 0, null);
  // patères + manteau + écharpe
  ctx.fillStyle = PAL.line; ctx.fillRect(1250, 520, 100, 10); circle(ctx, 1275, 525, 9, '#8C6A4E', 4); circle(ctx, 1325, 525, 9, '#8C6A4E', 4);
  ctx.save(); ctx.translate(1275, 540); ctx.rotate(Math.sin(t * .5) * .005); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(60, 480); ctx.lineTo(-60, 480); ctx.closePath(); fillOut(ctx, PAL.blue, 9); ctx.fillStyle = '#8DAFC8'; ctx.fillRect(-4, 4, 5, 470); ctx.restore();
  ctx.save(); ctx.translate(1325, 540); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(20, 250); ctx.lineTo(-20, 250); ctx.closePath(); fillOut(ctx, PAL.red, 8); ctx.restore();
  ctx.save(); ctx.translate(1230, 560); rrect(ctx, -6, 0, 12, 20, 5); fillOut(ctx, '#B9B2A4', 4); circle(ctx, 0, 36, 10, PAL.yellow, 4); ctx.restore(); // clés
  // paillasson
  ctx.beginPath(); ctx.moveTo(1380, 1530); ctx.lineTo(1700, 1530); ctx.lineTo(1700, 1640); ctx.lineTo(1340, 1640); ctx.closePath(); fillOut(ctx, '#A8BFA5', 8);
  // table (plateau vu en légère plongée), chaises
  for (const cxp of [330, 640]) { ctx.save(); ctx.translate(cxp, 0); rrect(ctx, -70, 900, 140, 250, 18); fillOut(ctx, '#C69A72', 9); ctx.lineWidth = 6; for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(dx, 930); ctx.lineTo(dx, 1100); ctx.stroke(); } ctx.restore(); }
  for (const lx of [320, 790]) { ctx.beginPath(); rrect(ctx, lx - 22, 1180, 44, 390, 6); fillOut(ctx, '#B88A62', 9); }
  ctx.beginPath(); ctx.moveTo(335, 1066); ctx.lineTo(780, 1066); ctx.lineTo(850, 1176); ctx.lineTo(268, 1176); ctx.closePath(); fillOut(ctx, '#DDAE84', 10);
  rrect(ctx, 268, 1176, 582, 30, 6); fillOut(ctx, '#C28F66', 9);
  ctx.strokeStyle = '#C99C75'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(330, 1100); ctx.lineTo(820, 1100); ctx.moveTo(300, 1135); ctx.lineTo(840, 1135); ctx.stroke();
  drawMug(ctx, 420, 1128, .7, false, t); // tasse utilisée
  // faisceau de lumière du matin
  lightBeam(ctx, t, [[640, 850], [1000, 850], [1560, 1760], [1000, 1760]], .16);
  ctx.fillStyle = 'rgba(242,198,109,.05)'; ctx.fillRect(0, 0, WW, 1920);
}
function kitchenLetterOnTable(ctx, x, y, rot) { drawLetter(ctx, x, y, rot, .52); }

// ===== DÉCOR B : BIBLIOTHÈQUE =====
function drawShelf(ctx, x0, x1, seed) {
  rrect(ctx, x0, 170, x1 - x0, 1180, 8); fillOut(ctx, '#B98B64', 10);
  const cols = [PAL.red, PAL.blue, PAL.yellow, PAL.sage, PAL.night, '#F5EBDD', '#C98A6E', '#6E9A82'];
  for (let r = 0; r < 6; r++) {
    const y = 200 + r * 190; ctx.fillStyle = '#9A6F4D'; ctx.fillRect(x0 + 12, y + 160, x1 - x0 - 24, 20);
    let x = x0 + 22; let k = 0;
    while (x < x1 - 50) { const wd = 22 + 26 * hash(seed + r * 31 + k), hh = 110 + 46 * hash(seed + r * 17 + k * 3 + 5), col = cols[Math.floor(hash(seed + r * 7 + k * 5 + 1) * cols.length)];
      ctx.fillStyle = col; ctx.fillRect(x, y + 160 - hh, wd, hh); ctx.strokeStyle = PAL.line; ctx.lineWidth = 4; ctx.strokeRect(x, y + 160 - hh, wd, hh); ctx.fillStyle = 'rgba(29,31,43,.35)'; ctx.fillRect(x + 4, y + 160 - hh + 14, wd - 8, 4); x += wd + 2; k++; }
  }
}
function drawLibrary(ctx, t, bagVis = true) {
  ctx.fillStyle = '#EFE2CE'; ctx.fillRect(0, 0, WW, 1340);
  ctx.fillStyle = '#E4D3BB'; ctx.fillRect(0, 0, WW, 90);
  drawFloor(ctx, 1340, '#D9B48F', '#BE9570');
  for (const wx of [520, 940]) { // grandes fenêtres
    ctx.fillStyle = '#C9DFEE'; ctx.fillRect(wx, 190, 250, 700); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(wx, 190, 250, 110);
    ctx.lineWidth = 12; ctx.strokeStyle = PAL.line; ctx.strokeRect(wx, 190, 250, 700); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + 125, 190); ctx.lineTo(wx + 125, 890); ctx.moveTo(wx, 540); ctx.lineTo(wx + 250, 540); ctx.stroke();
  }
  drawShelf(ctx, 0, 430, 3); drawShelf(ctx, 1270, 1700, 11);
  drawSilhouette(ctx, 320 + Math.sin(t * .07) * 6, 1340, .44, '#9DB3C8', Math.sin(t * .5) * 3, t);
  drawSilhouette(ctx, 1190 + ((t * 5) % 160) - 80 + 20, 1340, .4, '#C9A58E', Math.sin(t * 2) * 5, t);
  lightBeam(ctx, t, [[520, 890], [770, 890], [1150, 1700], [700, 1700]], .15);
  lightBeam(ctx, t, [[940, 890], [1190, 890], [1500, 1700], [1090, 1700]], .12);
}
function drawLibraryTableFront(ctx, t) { // plateau + objets, dessinés devant Maxime
  // lampe
  ctx.beginPath(); ctx.moveTo(1330, 1150); ctx.lineTo(1330, 960); ctx.lineWidth = 14; ctx.strokeStyle = PAL.line; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#C9A24A'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1290, 950); ctx.lineTo(1370, 950); ctx.lineTo(1400, 1000); ctx.lineTo(1260, 1000); ctx.closePath(); fillOut(ctx, '#6E9A82', 8);
  ctx.beginPath(); ctx.moveTo(150, 1130); ctx.lineTo(1550, 1130); ctx.lineTo(1640, 1235); ctx.lineTo(60, 1235); ctx.closePath(); fillOut(ctx, '#D8AC83', 10);
  rrect(ctx, 60, 1235, 1580, 120, 6); fillOut(ctx, '#BE8D64', 9);
  for (const lx of [140, 1560]) { rrect(ctx, lx - 24, 1355, 48, 215, 6); fillOut(ctx, '#B3855F', 9); }
  ctx.save(); ctx.translate(380, 1190); ctx.rotate(-.08); ctx.fillStyle = '#FCF8EF'; ctx.fillRect(-60, -26, 120, 26); ctx.strokeStyle = PAL.line; ctx.lineWidth = 5; ctx.strokeRect(-60, -26, 120, 26); ctx.restore();
  drawMug(ctx, 1180, 1215, .7, true, t);
  drawLaptopBack(ctx, 850, 1215);
}
function libraryBack(ctx) { rrect(ctx, 690, 870, 320, 600, 24); fillOut(ctx, '#8A6A55', 10); } // dossier de la chaise
function drawLibraryBag(ctx, x, y, rot) { drawBag(ctx, x, y, rot, 1, false); drawStrap(ctx, x - 30, y - 90, x - 150, y - 60); }

// ===== INSERT : table vue du dessus + lettre =====
function drawTopInsert(ctx, t, T) {
  ctx.fillStyle = '#D6A47A'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#C48F66'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 220 + i * 330); ctx.lineTo(W, 220 + i * 330); ctx.stroke(); }
  ctx.strokeStyle = '#C99C75'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { ctx.beginPath(); const y = 100 + i * 140; ctx.moveTo(0, y); ctx.bezierCurveTo(300, y + 14, 700, y - 14, W, y + 8); ctx.stroke(); }
  // tasse vue du dessus (en haut à gauche)
  circle(ctx, 190, 330, 130, '#FBF4E8', 10); circle(ctx, 190, 330, 100, '#6B4430', 6); ctx.beginPath(); ctx.arc(190, 330, 56, .2, 1.2); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(350, 340, 36, 46, 0, -1.4, 1.4); ctx.lineWidth = 12; ctx.strokeStyle = PAL.line; ctx.stroke();
  // lettre : soulevée par la main
  const g = clamp((t - .30) / .45, 0, 1), lift = easeInOut(clamp((t - .62) / .45, 0, 1));
  const lx = 540 + 10 * lift, ly = 1010 - 120 * lift, sc = 4.1 + .9 * lift, rot = -.05 + .06 * lift;
  // ombre
  ctx.save(); ctx.translate(lx + 30 + 30 * lift, ly + 40 + 40 * lift); ctx.rotate(rot); ctx.fillStyle = `rgba(41,53,76,${.2 - .08 * lift})`; rrect(ctx, -100 * sc, -140 * sc, 200 * sc, 280 * sc, 10); ctx.fill(); ctx.restore();
  drawLetter(ctx, lx, ly, rot, sc);
  // main de Léa (manche beige) qui entre par la droite et pince le coin
  const hx = lerp(1420, 780, easeOut(clamp((t - .02) / .38, 0, 1))) + 30 * lift, hy = lerp(1500, 1230, easeOut(clamp((t - .02) / .38, 0, 1))) - 150 * lift;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 170; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(1500, 1900); ctx.lineTo(hx + 60, hy + 80); ctx.stroke();
  ctx.lineWidth = 148; ctx.strokeStyle = CH.lea.top; ctx.stroke();
  ctx.lineWidth = 60; ctx.strokeStyle = CH.lea.topSh; ctx.beginPath(); ctx.moveTo(1550, 1900); ctx.lineTo(hx + 90, hy + 100); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-.5 + g * .2); ctx.beginPath(); ctx.ellipse(0, 0, 84, 96, 0, 0, 6.2832); fillOut(ctx, CH.lea.skin, 12); ctx.beginPath(); ctx.ellipse(-70, -34, 28, 52, -.6, 0, 6.2832); fillOut(ctx, CH.lea.skin, 11); ctx.restore();
  lightBeam(ctx, t, [[0, 0], [600, 0], [1080, 1920], [200, 1920]], .1);
}
function drawLetterCU(ctx, t, u) { // gros plan lettre tenue, doigt qui pointe la date
  ctx.fillStyle = '#E8DCC8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#D8C9B0'; ctx.fillRect(0, 1500, W, 420);
  const hi = smooth((u - .3) / .25);
  const sx = Math.sin(t * 1.7) * 3, sy = Math.cos(t * 1.3) * 3;
  ctx.save(); ctx.translate(540 + sx, 900 + sy); ctx.rotate(.025 + Math.sin(t * 1.1) * .004);
  drawLetter(ctx, 0, 0, 0, 4.7, { hiDate: hi }); ctx.restore();
  // doigt (main de Léa) qui vient toucher la date
  const p = easeOut(clamp((u - .1) / .35, 0, 1)), tap = Math.sin(clamp((u - .45) / .4, 0, 1) * Math.PI * 3) * 14 * (u > .45 ? 1 : 0);
  const tx = 540 + sx + 190 * 1, ty = 900 + sy - 600 + tap; const fx = lerp(1250, tx + 40, p), fy = lerp(1500, ty + 70, p);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 150; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(1500, 1950); ctx.lineTo(fx + 40, fy + 220); ctx.stroke(); ctx.lineWidth = 128; ctx.strokeStyle = CH.lea.top; ctx.stroke();
  ctx.lineWidth = 46; ctx.strokeStyle = CH.lea.skin; ctx.beginPath(); ctx.moveTo(fx + 30, fy + 190); ctx.lineTo(fx, fy); ctx.stroke(); // doigt
  ctx.lineWidth = 62; ctx.strokeStyle = PAL.line; ctx.globalCompositeOperation = 'destination-over'; ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 78; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(fx + 30, fy + 190); ctx.lineTo(fx, fy); ctx.stroke(); ctx.lineWidth = 56; ctx.strokeStyle = CH.lea.skin; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(fx + 62, fy + 210, 100, 80, .3, 0, 6.2832); fillOut(ctx, CH.lea.skin, 12); ctx.restore();
}

// ===== INSERT : écran d'ordinateur (plan par-dessus l'épaule) =====
function typeText(s, u) { return s.slice(0, Math.floor(clamp(u, 0, 1) * s.length)); }
function drawCursor(ctx, x, y, click) { ctx.save(); ctx.translate(x, y); ctx.scale(click ? .88 : 1, click ? .88 : 1); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 54); ctx.lineTo(14, 41); ctx.lineTo(26, 66); ctx.lineTo(37, 61); ctx.lineTo(25, 37); ctx.lineTo(44, 36); ctx.closePath(); fillOut(ctx, '#FFFFFF', 5); ctx.restore(); }
function drawScreenCU(ctx, t, beat, u) {
  ctx.fillStyle = '#20232F'; ctx.fillRect(0, 0, W, H);
  const X = 30, Y = 270, SW = 1020, SH = 1180;
  rrect(ctx, X - 14, Y - 14, SW + 28, SH + 28, 26); fillOut(ctx, '#3A3F4E', 8);
  ctx.save(); rrect(ctx, X, Y, SW, SH, 14); ctx.clip(); ctx.fillStyle = '#F7F3EA'; ctx.fillRect(X, Y, SW, SH);
  // barre du navigateur
  ctx.fillStyle = '#E3DDCF'; ctx.fillRect(X, Y, SW, 78); circle(ctx, X + 40, Y + 39, 11, PAL.red); circle(ctx, X + 74, Y + 39, 11, PAL.yellow); circle(ctx, X + 108, Y + 39, 11, PAL.sage);
  rrect(ctx, X + 160, Y + 18, 700, 44, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.fillStyle = '#8A8678'; ctx.font = '500 22px Poppins'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(beat === 2 ? 'messagerie.exemple.fr' : 'emploi-plus.exemple.fr', X + 188, Y + 41);
  ctx.textBaseline = 'alphabetic';
  const cx = X + 40, cy0 = Y + 120;
  if (beat === 0) { // consulter une offre
    ctx.fillStyle = PAL.night; ctx.font = '700 40px Poppins'; ctx.fillText('Offres d’emploi', cx, cy0 + 40);
    rrect(ctx, cx, cy0 + 70, 880, 66, 14); fillOut(ctx, '#FFFFFF', 4, '#C9C2B4'); ctx.fillStyle = PAL.night; ctx.font = '500 28px Poppins'; ctx.fillText(typeText('chargé de projet', u * 2.2), cx + 24, cy0 + 114);
    const cards = [['Chargé de projet', 'CDI · Temps plein'], ['Assistant chef de projet', 'CDI · Temps plein'], ['Coordinateur de projets', 'CDD · 12 mois']];
    cards.forEach((c, i) => { const yy = cy0 + 180 + i * 250, hov = i === 0 && u > .35; rrect(ctx, cx, yy, 880, 220, 18); fillOut(ctx, hov ? '#FFF7DF' : '#FFFFFF', hov ? 6 : 4, hov ? PAL.yellow : '#C9C2B4');
      ctx.fillStyle = PAL.night; ctx.font = '700 34px Poppins'; ctx.fillText(c[0], cx + 30, yy + 62); ctx.fillStyle = '#7B776D'; ctx.font = '500 24px Poppins'; ctx.fillText(c[1], cx + 30, yy + 102);
      ctx.fillStyle = '#D8D2C5'; ctx.fillRect(cx + 30, yy + 130, 600, 8); ctx.fillRect(cx + 30, yy + 152, 440, 8);
      if (i === 0) { const click = u > .72; rrect(ctx, cx + 650, yy + 150, 200, 54, 27); fillOut(ctx, click ? '#E0AE45' : PAL.yellow, 5); ctx.fillStyle = PAL.line; ctx.font = '700 24px Poppins'; ctx.textAlign = 'center'; ctx.fillText('Postuler', cx + 750, yy + 186); ctx.textAlign = 'left'; } });
    const cp = easeInOut(clamp((u - .25) / .45, 0, 1)); drawCursor(ctx, lerp(700, cx + 760, cp), lerp(900, cy0 + 345, cp), u > .72 && u < .85);
  } else if (beat === 1) { // envoyer la candidature
    ctx.fillStyle = PAL.night; ctx.font = '700 40px Poppins'; ctx.fillText('Candidature — Chargé de projet', cx, cy0 + 40);
    for (let i = 0; i < 3; i++) { rrect(ctx, cx, cy0 + 80 + i * 108, 880, 80, 14); fillOut(ctx, '#FFFFFF', 4, '#C9C2B4'); ctx.fillStyle = '#B5AF9F'; ctx.fillRect(cx + 24, cy0 + 110 + i * 108, 360 + i * 60, 10); ctx.fillRect(cx + 24, cy0 + 132 + i * 108, 220, 8); }
    rrect(ctx, cx, cy0 + 430, 880, 190, 14); fillOut(ctx, '#FFFFFF', 4, '#C9C2B4'); ctx.fillStyle = '#C9C2B4'; for (let i = 0; i < 4; i++) ctx.fillRect(cx + 24, cy0 + 466 + i * 36, i === 3 ? 380 : 820, 8);
    const prog = clamp((u - .25) / .4, 0, 1); rrect(ctx, cx, cy0 + 660, 880, 20, 10); fillOut(ctx, '#EEE8DB', 3, '#C9C2B4'); if (prog > 0) { rrect(ctx, cx, cy0 + 660, 880 * prog, 20, 10); fillOut(ctx, PAL.yellow, 0); }
    const sent = u > .72; rrect(ctx, cx + 600, cy0 + 720, 280, 70, 35); fillOut(ctx, sent ? PAL.sage : PAL.yellow, 5); ctx.fillStyle = PAL.line; ctx.font = '700 28px Poppins'; ctx.textAlign = 'center'; ctx.fillText('Envoyer', cx + 740, cy0 + 765); ctx.textAlign = 'left';
    const cp = easeInOut(clamp((u - .1) / .5, 0, 1)); drawCursor(ctx, lerp(300, cx + 700, cp), lerp(500, cy0 + 750, cp), u > .66 && u < .8);
    if (sent) { const a = smooth((u - .74) / .12); ctx.globalAlpha = a; rrect(ctx, cx + 60, cy0 + 300 - 20 * a + 20, 760, 150, 24); fillOut(ctx, '#DDEBD9', 6, '#6E9A82'); ctx.lineWidth = 14; ctx.strokeStyle = '#3F7A58'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + 110, cy0 + 380); ctx.lineTo(cx + 150, cy0 + 420); ctx.lineTo(cx + 215, cy0 + 345); ctx.stroke();
      ctx.fillStyle = '#2E5A45'; ctx.font = '700 38px Poppins'; ctx.fillText('Candidature envoyée', cx + 260, cy0 + 400); ctx.globalAlpha = 1; }
  } else { // réponse négative
    ctx.fillStyle = PAL.night; ctx.font = '700 40px Poppins'; ctx.fillText('Boîte de réception', cx, cy0 + 40);
    rrect(ctx, cx, cy0 + 80, 880, 120, 14); fillOut(ctx, '#FFF7DF', 5, PAL.yellow); circle(ctx, cx + 48, cy0 + 140, 9, PAL.red); ctx.fillStyle = PAL.night; ctx.font = '700 28px Poppins'; ctx.fillText('Ressources humaines', cx + 84, cy0 + 126); ctx.font = '500 25px Poppins'; ctx.fillStyle = '#6F6B66'; ctx.fillText('Suite à votre entretien', cx + 84, cy0 + 166);
    const o = smooth((u - .22) / .2);
    if (o > 0) { ctx.globalAlpha = o; rrect(ctx, cx, cy0 + 230, 880, 560, 18); fillOut(ctx, '#FFFFFF', 5, '#C9C2B4'); ctx.fillStyle = PAL.night; ctx.font = '700 32px Poppins'; ctx.fillText('Re : Entretien — Chargé de projet', cx + 30, cy0 + 290);
      ctx.fillStyle = '#9A958C'; ctx.font = '500 26px Poppins'; ctx.fillText('Bonjour Maxime,', cx + 30, cy0 + 350); ctx.fillText('Nous vous remercions pour', cx + 30, cy0 + 396);
      const r = smooth((u - .45) / .2); ctx.fillStyle = `rgba(227,109,105,${.18 + .12 * r})`; ctx.fillRect(cx + 20, cy0 + 440, 840, 138);
      ctx.fillStyle = PAL.line; ctx.font = '700 34px Poppins'; ctx.fillText('Votre candidature n’a pas', cx + 30, cy0 + 494); ctx.fillText('été retenue.', cx + 30, cy0 + 546);
      ctx.fillStyle = '#C9C2B4'; ctx.fillRect(cx + 30, cy0 + 620, 700, 8); ctx.fillRect(cx + 30, cy0 + 648, 520, 8); ctx.globalAlpha = 1; }
  }
  ctx.restore();
  // reflet léger sur l'écran
  ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 520, Y); ctx.lineTo(X + 120, Y + SH); ctx.lineTo(X, Y + SH); ctx.fill();
  // premier plan : Maxime de dos (cheveux + épaules)
  ctx.save(); ctx.translate(540 + Math.sin(t * .7) * 3, 1650 + Math.sin(t * 1.1) * 3);
  ctx.beginPath(); ctx.moveTo(-440, 300); ctx.quadraticCurveTo(-420, 20, -230, -10); ctx.lineTo(230, -10); ctx.quadraticCurveTo(420, 20, 440, 300); ctx.closePath(); fillOut(ctx, CH.max.top, 11);
  ctx.beginPath(); ctx.ellipse(0, -60, 170, 190, 0, 0, 6.2832); fillOut(ctx, CH.max.hair, 11); ctx.beginPath(); ctx.moveTo(-90, -120); ctx.lineTo(-70, -60); ctx.moveTo(40, -150); ctx.lineTo(60, -90); ctx.lineWidth = 7; ctx.strokeStyle = CH.max.hairSh; ctx.stroke();
  ctx.restore();
}
