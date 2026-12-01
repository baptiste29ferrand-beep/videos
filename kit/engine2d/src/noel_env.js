// noel_env.js — salon de Noël, sapin vivant (belle-mère), belle-mère humaine, inserts téléphone, effets magiques
const TREE_X = 1270, TREE_Y = 1440;           // pied du sapin (haut du pot)
const XMAS = ['#E3424B', '#F2C66D', '#4FA3D9', '#F5EBDD', '#B65FD1', '#5BC08A'];

// ---------- petit sapin vectoriel (remplace l'émoji 🎄, pas de police couleur) ----------
function treeIcon(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [w, y0, h] of [[60, 10, 40], [46, -18, 36], [32, -42, 30]]) { g.beginPath(); g.moveTo(-w, y0 + h); g.lineTo(0, y0 - h * .35); g.lineTo(w, y0 + h); g.closePath(); fillOut(g, '#2F8A4E', 5); }
  rrect(g, -10, 50, 20, 18, 3); fillOut(g, '#8A5A3C', 4);
  star(g, 0, -62, 16, '#F2C66D', 4);
  for (const [bx, by, c] of [[-22, 40, '#E3424B'], [18, 30, '#F2C66D'], [-8, 5, '#4FA3D9'], [12, -22, '#E3424B']]) circle(g, bx, by, 6, c, 3);
  g.restore();
}
function star(g, x, y, r, fill, lw = 6) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); fillOut(g, fill, lw); }

// ---------- décor : salon ----------
function drawSnowCity(g, t, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#1E2A4E'); sky.addColorStop(1, '#3B4C7A'); g.fillStyle = sky; g.fillRect(x, y, w, h);
  circle(g, x + w * .78, y + 90, 30, '#F3E7C4', 0);
  [[0, 90, 230], [80, 70, 300], [160, 110, 200], [270, 80, 270], [340, 90, 180]].forEach(([bx, bw, bh], i) => {
    g.fillStyle = '#1A2444'; g.fillRect(x + bx, y + h - bh, bw, bh);
    g.fillStyle = '#F4F7FF'; rrect(g, x + bx - 4, y + h - bh - 10, bw + 8, 16, 8); g.fill(); // neige sur les toits
    for (let r = 0; r < 7; r++) for (let c = 0; c < 2; c++) if (hash(i * 17 + r * 5 + c) > .4) { g.fillStyle = hash(i + r * 3 + c) > .35 ? '#F2C66D' : '#E9A65A'; g.fillRect(x + bx + 14 + c * (bw - 34) / 2 + 4, y + h - bh + 20 + r * 34, 14, 18); }
  });
  g.fillStyle = '#EEF3FF'; g.fillRect(x, y + h - 26, w, 26);
  for (let i = 0; i < 60; i++) { const sx = x + ((hash(i) * w + Math.sin(t * .7 + i) * 18) % w), sy = y + ((hash(i + 50) * h + t * (40 + 30 * hash(i + 9))) % h); circle(g, sx, sy, 2 + 2.5 * hash(i + 3), 'rgba(255,255,255,.9)', 0); }
  g.restore();
}
function bulbString(g, t, x0, x1, y, sag, n, seed, mode) {
  g.lineWidth = 5; g.strokeStyle = '#2B3A2E'; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); g.stroke();
  for (let i = 1; i < n; i++) {
    const u = i / n, bx = lerp(x0, x1, u), by = y + 4 * sag * u * (1 - u) + 14;
    const on = mode === 'slow' ? (Math.sin(t * 1.3 + i * .9) > 0) : (Math.floor(t * 2.2 + hash(i + seed) * 4) % 3 !== 0);
    const c = XMAS[(i + seed) % XMAS.length];
    if (on) { g.fillStyle = c + '55'; g.beginPath(); g.arc(bx, by + 6, 22, 0, 6.3); g.fill(); }
    g.save(); g.translate(bx, by); g.beginPath(); g.ellipse(0, 8, 9, 13, 0, 0, 6.3); fillOut(g, on ? c : '#6B6E78', 4); g.fillStyle = '#2B3A2E'; g.fillRect(-6, -6, 12, 8); g.restore();
  }
}
function drawLivingRoom(g, t) {
  g.fillStyle = '#F3E2CF'; g.fillRect(0, 0, WW, FLOOR_Y + 10);
  g.fillStyle = '#EED6BE'; for (let x = 0; x < WW; x += 90) g.fillRect(x, 0, 44, FLOOR_Y);            // papier peint rayé
  g.fillStyle = '#E3C7AB'; g.fillRect(0, FLOOR_Y - 26, WW, 36); g.fillStyle = PAL.line; g.fillRect(0, FLOOR_Y - 28, WW, 5);
  drawFloor(g, FLOOR_Y + 8, '#C99A72', '#AE8058');
  // fenêtre enneigée
  const wx = 150, wy = 300, ww = 420, wh = 520;
  drawSnowCity(g, t, wx, wy, ww, wh);
  g.lineWidth = 12; g.strokeStyle = PAL.line; g.strokeRect(wx, wy, ww, wh); g.lineWidth = 10; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
  rrect(g, wx - 22, wy + wh, ww + 44, 22, 6); fillOut(g, '#F5EBDD', 8);
  // couronne de Noël sur la fenêtre
  g.save(); g.translate(wx + ww / 2, wy + 120); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.ellipse(Math.cos(a) * 52, Math.sin(a) * 52, 22, 14, a, 0, 6.3); fillOut(g, i % 2 ? '#2F8A4E' : '#3E9C5C', 4); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; circle(g, Math.cos(a) * 52, Math.sin(a) * 52, 8, '#E3424B', 3); } g.beginPath(); g.moveTo(-26, 52); g.lineTo(0, 40); g.lineTo(26, 52); g.lineTo(0, 66); g.closePath(); fillOut(g, '#E3424B', 4); g.restore();
  // guirlande lumineuse au plafond
  bulbString(g, t, -20, 600, 150, 40, 9, 0); bulbString(g, t, 600, 1180, 150, 46, 9, 3); bulbString(g, t, 1180, 1720, 150, 38, 8, 5);
  // étagère + photo + chaussettes
  rrect(g, 640, 560, 330, 26, 6); fillOut(g, '#A9774F', 8);
  rrect(g, 680, 430, 110, 130, 8); fillOut(g, '#FFF9EE', 7); circle(g, 712, 490, 18, '#EBA88E', 4); circle(g, 758, 490, 18, '#F0C2A8', 4); g.fillStyle = '#2E5A45'; g.fillRect(696, 512, 32, 34); g.fillStyle = '#C8323C'; g.fillRect(742, 512, 32, 34); // photo Maxime + maman
  for (const [sx, c] of [[840, '#E3424B'], [920, '#2F8A4E']]) { g.save(); g.translate(sx, 586); g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(18, 90); g.quadraticCurveTo(46, 96, 44, 120); g.quadraticCurveTo(10, 130, -18, 110); g.closePath(); fillOut(g, c, 6); rrect(g, -22, -6, 44, 26, 6); fillOut(g, '#F5EBDD', 5); g.restore(); }
  // canapé (derrière Léa)
  rrect(g, 40, 1010, 640, 230, 50); fillOut(g, '#4E6E9C', 10);
  rrect(g, 20, 1140, 680, 220, 40); fillOut(g, '#5A7CAD', 10);
  rrect(g, 0, 1080, 90, 300, 40); fillOut(g, '#4E6E9C', 10); rrect(g, 630, 1080, 90, 300, 40); fillOut(g, '#4E6E9C', 10);
  rrect(g, 120, 1050, 150, 120, 30); fillOut(g, '#E3424B', 8); g.strokeStyle = '#F5EBDD'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 1100); g.lineTo(250, 1100); g.stroke(); // coussin
  // lampe sur pied
  g.fillStyle = PAL.line; g.fillRect(1612, 620, 10, 760); rrect(g, 1555, 520, 124, 120, 18); fillOut(g, '#F2D9A8', 8);
  g.fillStyle = 'rgba(255,226,160,.18)'; g.beginPath(); g.moveTo(1560, 640); g.lineTo(1674, 640); g.lineTo(1760, 1380); g.lineTo(1480, 1380); g.closePath(); g.fill();
  // tapis
  g.beginPath(); g.ellipse(860, 1640, 620, 130, 0, 0, 6.3); fillOut(g, '#B5464E', 9); g.beginPath(); g.ellipse(860, 1640, 540, 96, 0, 0, 6.3); g.lineWidth = 6; g.strokeStyle = '#E8C8A4'; g.stroke();
  // lumière chaude
  g.fillStyle = 'rgba(255,190,110,.06)'; g.fillRect(0, 0, WW, 1920);
}
function drawGifts(g, t) {
  const G = [[1030, 1590, 150, 120, '#E3424B', '#F2C66D'], [1480, 1600, 170, 140, '#2F8A4E', '#F5EBDD'], [1150, 1640, 110, 90, '#4FA3D9', '#E3424B'], [1580, 1660, 120, 80, '#F2C66D', '#B65FD1']];
  for (const [x, y, w, h, c, r] of G) { rrect(g, x - w / 2, y - h, w, h, 8); fillOut(g, c, 8); g.fillStyle = r; g.fillRect(x - 10, y - h, 20, h); g.fillRect(x - w / 2, y - h * .55, w, 18); g.strokeStyle = PAL.line; g.lineWidth = 5; g.strokeRect(x - 10, y - h, 20, h);
    g.beginPath(); g.ellipse(x - 22, y - h - 12, 24, 14, -.4, 0, 6.3); fillOut(g, r, 5); g.beginPath(); g.ellipse(x + 22, y - h - 12, 24, 14, .4, 0, 6.3); fillOut(g, r, 5); }
}

// ---------- le sapin vivant ----------
const TREE_C = { skin: '#2F8A4E', skinSh: '#256E3E', hair: '#1F5A33', hairSh: '#173F25', iris: '#5A3E2B', erx: 40, ery: 50, gap: 78, lashes: true };
const TIERS = [[1440, 1000, 300], [1110, 720, 235], [810, 470, 165]]; // [bas, haut, demi-largeur] (coord. absolues avant transform)
function tierPath(g, yb, yt, hw) {
  g.beginPath(); g.moveTo(0, yt);
  g.quadraticCurveTo(hw * .35, yt + (yb - yt) * .45, hw, yb - 10);
  const n = 6; for (let i = 0; i < n; i++) { const x0 = hw - (2 * hw) * i / n, x1 = hw - (2 * hw) * (i + 1) / n; g.quadraticCurveTo((x0 + x1) / 2, yb + 34, x1, yb - 10); }
  g.quadraticCurveTo(-hw * .35, yt + (yb - yt) * .45, 0, yt); g.closePath();
}
// S: {face F, vis V, look, blink, lean, squash, shake, spin, arms:{L,R} (cibles locales), garland:{slip, held:[x,y]|null}, star, slowBlink, earSwing, sweat, glow}
function drawTree(g, t, S) {
  g.save(); g.translate(TREE_X, TREE_Y);
  // pot + tronc
  rrect(g, -34, -10, 68, 40, 6); fillOut(g, '#7A4A2E', 8);
  g.beginPath(); g.moveTo(-120, 20); g.lineTo(120, 20); g.lineTo(96, 150); g.lineTo(-96, 150); g.closePath(); fillOut(g, '#C8323C', 9); g.fillStyle = '#F2C66D'; g.fillRect(-112, 54, 224, 24); g.strokeStyle = PAL.line; g.lineWidth = 6; g.strokeRect(-112, 54, 224, 24);
  // corps (pivot au pied)
  const sx = S.spin === undefined ? 1 : S.spin;
  g.rotate(S.lean || 0); g.translate(S.shake || 0, 0); g.scale(sx * (1 + (S.squash || 0) * .5), 1 - (S.squash || 0));
  g.translate(0, -TREE_Y);
  const lx = 0;
  // bras-branches derrière le tronc si baissés
  const armDraw = (side) => drawBranchArm(g, side, S.arms[side], t);
  TIERS.forEach(([yb, yt, hw], i) => {
    tierPath(g, yb, yt, hw); fillOut(g, i === 1 ? '#2F8A4E' : (i === 0 ? '#2B8048' : '#33935A'), 10);
    tierPath(g, yb, yt, hw); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(hw * .15, yt, hw, yb - yt + 40); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(-hw, yt, hw * .4, yb - yt + 40);
    g.strokeStyle = 'rgba(20,60,35,.45)'; g.lineWidth = 5; for (let k = 0; k < 7; k++) { const yy = yt + (yb - yt) * (k + 1) / 8, ww = hw * (k + 1) / 8; g.beginPath(); g.moveTo(-ww * .9, yy); g.lineTo(-ww * .6, yy - 14); g.moveTo(ww * .6, yy); g.lineTo(ww * .9, yy - 14); g.stroke(); }
    g.restore(); tierPath(g, yb, yt, hw); g.lineWidth = 10; g.strokeStyle = PAL.line; g.stroke();
  });
  // guirlandes (or) avec ampoules
  drawTinsel(g, t, -250, 1270, 230, 1330, 70, 0, S.slowBlink);
  const sl = S.garland ? S.garland.slip : 0;
  if (sl < .02) drawTinsel(g, t, -190, 930, 175, 995, 60, 4, S.slowBlink);
  else { // la guirlande glisse : un bout pend jusqu'au sol (ou est tenu par Maxime)
    const hx = S.garland.held ? S.garland.held[0] - TREE_X : -260 - 60 * sl, hy = S.garland.held ? S.garland.held[1] : 940 + 560 * sl;
    g.lineWidth = 22; g.strokeStyle = '#B88A2A'; g.lineCap = 'round'; g.beginPath(); g.moveTo(175, 995); g.quadraticCurveTo(0, 1060 + 120 * sl, hx, hy); g.stroke(); g.lineWidth = 14; g.strokeStyle = '#F2C66D'; g.stroke();
    for (let i = 0; i < 12; i++) { const u = i / 11, qx = (1 - u) * (1 - u) * 175 + 2 * (1 - u) * u * 0 + u * u * hx, qy = (1 - u) * (1 - u) * 995 + 2 * (1 - u) * u * (1060 + 120 * sl) + u * u * hy; g.strokeStyle = '#FFE9A8'; g.lineWidth = 4; g.beginPath(); g.moveTo(qx - 8, qy - 6); g.lineTo(qx + 8, qy + 6); g.stroke(); }
  }
  drawTinsel(g, t, -125, 700, 120, 745, 40, 7, S.slowBlink);
  // boules de Noël (balancement)
  const balls = [[-200, 1300, '#E3424B'], [120, 1350, '#4FA3D9'], [230, 1250, '#F2C66D'], [-60, 1390, '#B65FD1'], [-150, 1060, '#4FA3D9'], [160, 1075, '#E3424B'], [-60, 770, '#F2C66D'], [90, 640, '#E3424B'], [20, 1190, '#5BC08A']];
  const sw = (S.ballSwing || 0);
  balls.forEach(([bx, by, c], i) => { const a = Math.sin(t * 7 + i * 1.7) * sw * .5 + (S.lean || 0) * -1.2 + (i === 5 ? (S.trembleBall || 0) * Math.sin(t * 60) * .25 : 0); drawBall(g, bx, by, 24, c, a, i === 5 ? (S.trembleBall || 0) * Math.sin(t * 55) * 3 : 0); });
  // visage
  const fx = (S.look ? S.look.x : 0) * 10, fy = 0;
  const F = S.face, ey = 870;
  if (F.blush > .05) { g.globalAlpha = F.blush * .7; for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * 125 + fx, 960, 36, 22, 0, 0, 6.3); g.fillStyle = '#FF7FA0'; g.fill(); } g.globalAlpha = 1; }
  drawEye(g, TREE_C, -1, F, S.look, S.blink, -TREE_C.gap + fx, ey + fy); drawEye(g, TREE_C, 1, F, S.look, S.blink, TREE_C.gap + fx, ey + fy);
  g.save(); g.translate(0, -6); drawBrow(g, TREE_C, -1, F.bL, F.aL, -TREE_C.gap + fx, ey, '#173F25'); drawBrow(g, TREE_C, 1, F.bR, F.aR, TREE_C.gap + fx, ey, '#173F25'); g.restore();
  // boucles d'oreilles (boules accrochées près des « oreilles »)
  const es = S.earSwing || 0;
  for (const sg of [-1, 1]) { const ax = sg * 190 + fx * .5, ay = 860; g.lineWidth = 4; g.strokeStyle = PAL.line; const a = Math.sin(t * 9 + sg) * es * .6 + (S.lean || 0) * -1.5; const bx = ax + Math.sin(a) * 60, by = ay + Math.cos(a) * 60; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); drawBall(g, bx, by + 22, 26, sg < 0 ? '#F2C66D' : '#E3424B', 0, 0, true); }
  // bouche (rouge à lèvres)
  g.save(); g.translate(fx, 1005); g.scale(2.0, 2.0); drawMouth(g, { }, F, S.vis, 0, 0); if (S.vis.open * F.amp * 46 + F.mo * 34 < 3.2) { } g.restore();
  // bras
  armDraw('L'); armDraw('R');
  // étoile
  const sOn = S.star || 0;
  if (sOn > .01) { g.save(); g.globalAlpha = sOn; const gr = g.createRadialGradient(0, 430, 10, 0, 430, 260); gr.addColorStop(0, 'rgba(255,230,140,.9)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 430, 260, 0, 6.3); g.fill();
    g.strokeStyle = 'rgba(255,240,180,.8)'; g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * .5; g.beginPath(); g.moveTo(Math.cos(a) * 80, 430 + Math.sin(a) * 80); g.lineTo(Math.cos(a) * (140 + 30 * Math.sin(t * 6 + i)), 430 + Math.sin(a) * (140 + 30 * Math.sin(t * 6 + i))); g.stroke(); } g.restore(); }
  star(g, 0, 430, 70, sOn > .5 ? '#FFE680' : '#D8B04E', 9);
  if (S.sweat) drawSweat(g, 170, 760, t, 0, 1e9);
  g.restore();
}
function drawBall(g, x, y, r, c, ang, jit, big) {
  g.save(); g.translate(x, y - r); g.rotate(ang || 0); g.translate(jit || 0, 0);
  g.lineWidth = 4; g.strokeStyle = PAL.line; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, r * .2); g.stroke();
  rrect(g, -9, r * .1, 18, 12, 3); fillOut(g, '#D8B04E', 4);
  g.beginPath(); g.arc(0, r * 1.15 + 8, r, 0, 6.3); fillOut(g, c, 6);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-r * .35, r * .8 + 8, r * .22, r * .32, -.5, 0, 6.3); g.fill();
  g.restore();
}
function drawTinsel(g, t, x0, y0, x1, y1, sag, seed, slow) {
  const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + sag;
  g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = '#B88A2A'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.lineWidth = 14; g.strokeStyle = '#F2C66D'; g.stroke();
  for (let i = 1; i < 9; i++) {
    const u = i / 9, qx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, qy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    const on = slow ? (Math.sin(t * 1.4) > -.2) : (Math.floor(t * 2.5 + hash(i + seed) * 5) % 3 !== 0);
    const c = XMAS[(i + seed) % XMAS.length];
    if (on) { g.fillStyle = c + '66'; g.beginPath(); g.arc(qx, qy + 16, 20, 0, 6.3); g.fill(); }
    g.beginPath(); g.ellipse(qx, qy + 14, 8, 12, 0, 0, 6.3); fillOut(g, on ? c : '#5B5E68', 4);
  }
}
// bras-branche : de l'« épaule » (côté du 2e étage) vers la cible
function drawBranchArm(g, side, tgt, t) {
  const sg = side === 'L' ? -1 : 1, sx = sg * 200, sy = 1080;
  const tx = tgt[0], ty = tgt[1];
  const mx = (sx + tx) / 2 + sg * 40, my = (sy + ty) / 2 + 40;
  const path = () => { g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, tx, ty); };
  g.lineCap = 'round'; path(); g.lineWidth = 50; g.strokeStyle = PAL.line; g.stroke(); path(); g.lineWidth = 36; g.strokeStyle = '#2F8A4E'; g.stroke();
  // aiguilles
  g.strokeStyle = '#1F6B3A'; g.lineWidth = 5;
  for (let i = 1; i < 9; i++) { const u = i / 9, qx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * tx, qy = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ty; g.beginPath(); g.moveTo(qx - 10, qy - 12); g.lineTo(qx + 4, qy + 2); g.lineTo(qx + 14, qy - 12); g.stroke(); }
  // « main » : touffe de 3 rameaux
  const ang = Math.atan2(ty - my, tx - mx);
  for (const da of [-.6, 0, .6]) { const ex = tx + Math.cos(ang + da) * 46, ey = ty + Math.sin(ang + da) * 46; g.lineWidth = 26; g.strokeStyle = PAL.line; g.beginPath(); g.moveTo(tx, ty); g.lineTo(ex, ey); g.stroke(); g.lineWidth = 15; g.strokeStyle = '#33935A'; g.stroke(); }
  circle(g, tx, ty, 24, '#2F8A4E', 7);
}
const TREE_ARMS = { // cibles locales (coordonnées absolues du sapin)
  rest: { L: [-330, 1240], R: [330, 1240] }, cross: { L: [110, 1120], R: [-110, 1150] }, up: { L: [-390, 860], R: [390, 860] },
  hips: { L: [-210, 1200], R: [210, 1200] }, point: { L: [-330, 1240], R: [-420, 1000] }, shrug: { L: [-380, 980], R: [380, 980] },
  droop: { L: [-280, 1330], R: [280, 1330] }, listen: { L: [-420, 1080], R: [330, 1240] }, ceil: { L: [-330, 1240], R: [300, 860] },
  heart: { L: [-60, 1060], R: [60, 1060] },
};

// ---------- belle-mère humaine (moteur des personnages) ----------
CH.bm = { skin: '#F0C2A8', skinSh: '#DDA68C', hair: '#D6C3A0', hairSh: '#B39E79', top: '#C8323C', topSh: '#A3242E', bot: '#2B2F3A', botSh: '#1E2129', shoe: '#5A2A2E', iris: '#4A6A8A',
  hrx: 108, hry: 118, sw: 100, tw: 228, erx: 25, ery: 31, gap: 45, arm: 52, legGap: 52, legW: 96, lashes: true };
POSES.bm = { rest: { L: [-130, 20], R: [130, 20] }, hips: { L: [-150, -20], R: [150, -20] }, wave: { L: [-130, 20], R: [230, -380] }, point: { L: [-130, 20], R: [250, -200] }, clasp: { L: [-20, -170], R: [20, -170] }, open: { L: [-240, -140], R: [240, -140] } };
LOOK.bm = { center: [0, 0], lea: [-.75, .05], max: [-.45, .05], couple: [-.6, .05], up: [0, -.5] };
function bmBackHair(g, c) { const r = c.hrx; g.beginPath(); g.moveTo(-r - 30, 40); g.bezierCurveTo(-r - 60, -120, -60, -c.hry - 90, 0, -c.hry - 86); g.bezierCurveTo(60, -c.hry - 90, r + 60, -120, r + 30, 40); g.quadraticCurveTo(r + 20, 90, r - 10, 80); g.lineTo(-r + 10, 80); g.quadraticCurveTo(-r - 20, 90, -r - 30, 40); g.closePath(); }
function bmFrontHair(g, c) { const r = c.hrx, ry = c.hry; g.beginPath(); g.moveTo(-r - 18, 30); g.bezierCurveTo(-r - 34, -110, -40, -ry - 60, 30, -ry - 46); g.bezierCurveTo(110, -ry - 34, r + 30, -90, r + 18, 20); g.lineTo(r - 10, -20); g.bezierCurveTo(r - 20, -70, 70, -96, 10, -84); g.bezierCurveTo(-30, -70, -70, -60, -r + 18, -2); g.closePath(); }
// surcouche : cheveux (chignon/bob bouffant), boucles d'oreilles boules de Noël, pull de Noël
function bmHooks(t) {
  return {
    behindBody: (g) => { g.save(); g.translate(0, -470); bmBackHair(g, CH.bm); fillOut(g, CH.bm.hair, 9); circle(g, 0, -CH.bm.hry - 92, 52, CH.bm.hair, 9); g.restore(); },
    afterTorso: (g) => { // motif de pull de Noël
      g.save(); torsoPath(g, CH.bm); g.clip(); g.fillStyle = '#F5EBDD'; g.fillRect(-140, -220, 280, 40); g.fillStyle = '#2F8A4E'; for (let x = -130; x < 140; x += 40) { g.beginPath(); g.moveTo(x, -184); g.lineTo(x + 20, -216); g.lineTo(x + 40, -184); g.closePath(); g.fill(); }
      g.fillStyle = '#F5EBDD'; for (let x = -120; x < 140; x += 60) { g.beginPath(); g.arc(x, -100, 7, 0, 6.3); g.fill(); g.beginPath(); g.arc(x + 30, -40, 6, 0, 6.3); g.fill(); } g.restore();
      g.lineWidth = 7; g.strokeStyle = PAL.line; g.strokeRect(-140, -220, 280, 40);
    },
  };
}

// ---------- inserts téléphone ----------
function screenBG(g, a, b) { const gr = g.createLinearGradient(0, 218, 0, 1662); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(178, 218, 724, 1444); }
function drawListCU(g, t, u, t0, hiT) { // liste au Père Noël
  phoneFrame(g, t, u, (g) => {
    g.fillStyle = '#FFF8EC'; g.fillRect(178, 218, 724, 1444);
    g.fillStyle = '#C8323C'; g.fillRect(178, 218, 724, 210); treeIcon(g, 260, 330, 1.0);
    g.fillStyle = '#FFFFFF'; g.font = '800 50px Poppins'; g.textAlign = 'left'; g.fillText('Ma liste', 320, 320); g.font = '600 36px Poppins'; g.fillText('pour le Père Noël', 320, 372);
    g.fillStyle = '#29354C'; g.font = '600 40px Poppins';
    const items = ['1. Des chaussettes chaudes', '2. Un week-end à la mer', '3. Belle-maman :'];
    items.forEach((s, i) => { const a = clamp((t - t0 - .15 - i * .25) / .2, 0, 1); g.globalAlpha = a; g.fillText(s, 230, 540 + i * 110); g.globalAlpha = 1; });
    const a = clamp((t - t0 - .9) / .25, 0, 1); g.globalAlpha = a;
    const hi = clamp((t - hiT) / .3, 0, 1); if (hi > 0) { g.fillStyle = 'rgba(242,198,109,.75)'; g.fillRect(222, 810, 640 * hi, 150); }
    g.fillStyle = '#C8323C'; g.font = '700 46px Poppins'; g.fillText('« Qu\'elle reste plantée', 236, 870); g.fillText('dans son coin. »', 236, 930); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { g.strokeStyle = '#E8DCC8'; g.lineWidth = 3; g.beginPath(); g.moveTo(220, 1020 + i * 90); g.lineTo(860, 1020 + i * 90); g.stroke(); }
  });
}
function confetti(g, t, t0, cx, cy, n) {
  const k = t - t0; if (k < 0 || k > 3) return;
  for (let i = 0; i < n; i++) { const a = hash(i) * 6.283, v = 300 + 500 * hash(i + 7), x = cx + Math.cos(a) * v * k, y = cy + Math.sin(a) * v * k * .7 + 600 * k * k; const c = XMAS[i % XMAS.length];
    g.save(); g.translate(x, y); g.rotate(k * 8 + i); g.globalAlpha = clamp(1.5 - k * .5, 0, 1); g.fillStyle = c; g.fillRect(-9, -5, 18, 10); g.restore(); }
}
function santaIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); circle(g, 0, 10, 46, '#FFFFFF', 6); circle(g, 0, -6, 34, '#F4C4A8', 6); g.beginPath(); g.moveTo(-40, -20); g.quadraticCurveTo(0, -90, 50, -60); g.lineTo(36, -24); g.closePath(); fillOut(g, '#E3424B', 6); circle(g, 52, -60, 12, '#FFFFFF', 5); rrect(g, -42, -30, 84, 18, 9); fillOut(g, '#FFFFFF', 5); circle(g, -12, -6, 5, PAL.line, 0); circle(g, 12, -6, 5, PAL.line, 0); circle(g, 0, 6, 7, '#E88A7A', 3); g.restore(); }
function drawNotifCU(g, t, u, t0) { // « PÔLE NORD — VŒU EXAUCÉ »
  phoneFrame(g, t, u, (g) => {
    screenBG(g, '#1E2A4E', '#3B2A5A');
    g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '700 150px Poppins'; g.fillText('22:47', 540, 470); g.font = '500 38px Poppins'; g.fillText('mardi 24 décembre', 540, 530);
    for (let i = 0; i < 40; i++) circle(g, 200 + hash(i) * 680, 260 + ((hash(i + 3) * 1400 + (t - t0) * 60) % 1400), 3, 'rgba(255,255,255,.7)', 0);
    const k = easeOut(clamp((t - t0 - .15) / .3, 0, 1)), bounce = 1 + Math.sin(clamp((t - t0 - .15) / .45, 0, 1) * Math.PI) * .06;
    g.save(); g.translate(540, 780 - (1 - k) * 200); g.scale(bounce, bounce); g.globalAlpha = k;
    rrect(g, -330, -120, 660, 290, 40); fillOut(g, '#FFFFFF', 8);
    santaIcon(g, -240, -30, .9); g.textAlign = 'left'; g.fillStyle = '#8B8F99'; g.font = '700 30px Poppins'; g.fillText('PÔLE NORD', -170, -60); g.textAlign = 'right'; g.font = '500 26px Poppins'; g.fillText('maintenant', 300, -60);
    g.textAlign = 'left'; g.fillStyle = '#C8323C'; g.font = '800 54px Poppins'; g.fillText('VŒU EXAUCÉ', -170, 10); treeIcon(g, 225, -2, .55);
    g.fillStyle = '#29354C'; g.font = '500 32px Poppins'; g.fillText('« Qu\'elle reste plantée…', -170, 70); g.fillText('dans son coin. » ✔', -170, 112);
    g.restore();
  });
  confetti(g, t, t0 + .35, 540, 760, 70);
}
function drawSortCU(g, t, u, t0) { // plein écran : SORT : COMPÉTENCE GENTILLESSE REQUISE
  const gr = g.createRadialGradient(540, 960, 50, 540, 960, 1100); gr.addColorStop(0, '#3B2A5A'); gr.addColorStop(1, '#120E22'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) { const a = hash(i) * 6.283 + (t - t0) * .3, r = 200 + 600 * hash(i + 4); circle(g, 540 + Math.cos(a) * r, 960 + Math.sin(a) * r * 1.3, 2 + 3 * hash(i + 2), 'rgba(255,230,140,.8)', 0); }
  const k = easeOut(clamp((t - t0) / .25, 0, 1)); g.save(); g.translate(540, 960); g.scale(.7 + .3 * k, .7 + .3 * k); g.globalAlpha = k;
  rrect(g, -440, -330, 880, 660, 50); fillOut(g, '#FFF8EC', 12); santaIcon(g, 0, -200, 1.1);
  g.textAlign = 'center'; g.fillStyle = '#8B8F99'; g.font = '700 40px Poppins'; g.fillText('PÔLE NORD — CONDITION', 0, -60);
  g.fillStyle = '#C8323C'; g.font = '800 78px Poppins'; g.fillText('SORT :', 0, 40); g.fillStyle = '#29354C'; g.font = '800 58px Poppins'; g.fillText('COMPÉTENCE', 0, 130); g.fillText('GENTILLESSE', 0, 200);
  g.fillStyle = '#2F8A4E'; g.fillText('REQUISE', 0, 270); g.restore();
}
function drawRefusCU(g, t, u, t0) { // gros symbole rouge
  phoneFrame(g, t, u, (g) => {
    screenBG(g, '#2A1218', '#4A1A22');
    const k = easeOut(clamp((t - t0) / .2, 0, 1)), sh = (t - t0) < .5 ? Math.sin((t - t0) * 70) * 14 * (1 - (t - t0) / .5) : 0;
    g.save(); g.translate(540 + sh, 820); g.scale(k, k); circle(g, 0, 0, 230, '#E3424B', 14); g.lineWidth = 56; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-100, -100); g.lineTo(100, 100); g.moveTo(100, -100); g.lineTo(-100, 100); g.stroke(); g.restore();
    g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '800 68px Poppins'; g.fillText('COMPLIMENT', 540, 1180); g.fillStyle = '#FF7A80'; g.fillText('REFUSÉ', 540, 1260);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 32px Poppins'; g.fillText('Sincérité détectée : 3 %', 540, 1340);
  });
}
// téléphone tenu en main
function handPhoneX(g, x, y, rot, s, glow) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (glow) { g.fillStyle = `rgba(255,230,140,${.35 * glow})`; g.beginPath(); g.arc(0, 0, 160, 0, 6.3); g.fill(); }
  rrect(g, -42, -84, 84, 168, 16); fillOut(g, '#1D1F2B', 8); rrect(g, -33, -72, 66, 144, 8); g.fillStyle = glow ? '#FFF3C4' : '#3B4C7A'; g.fill();
  if (!glow) { g.fillStyle = '#C8323C'; g.fillRect(-33, -72, 66, 30); g.fillStyle = '#E8DCC8'; for (let i = 0; i < 4; i++) g.fillRect(-26, -30 + i * 16, 52 - i * 8, 7); }
  else santaIcon(g, 0, -6, .45);
  g.restore();
}
// ---------- effets ----------
function drawMugFall(g, t, x0, y0, t0) { // tasse qui tombe et se brise
  const k = t - t0; if (k < 0) return;
  if (k < .4) { const y = y0 + 1800 * k * k, r = k * 9; g.save(); g.translate(x0 + 60 * k, y); g.rotate(r); drawMug(g, 0, 0, .85, false, t); g.restore(); if (k > .1) { g.fillStyle = 'rgba(140,90,60,.8)'; for (let i = 0; i < 6; i++) circle(g, x0 + 60 * k + (hash(i) - .5) * 60, y - 40 - hash(i + 4) * 80 * k, 7, 'rgba(140,90,60,.8)', 0); } }
  else { const yy = 1600; g.fillStyle = 'rgba(120,75,45,.85)'; g.beginPath(); g.ellipse(x0 + 30, yy + 20, 90 + 40 * clamp((k - .4) / .4, 0, 1), 20, 0, 0, 6.3); g.fill();
    for (let i = 0; i < 6; i++) { g.save(); g.translate(x0 + 30 + (hash(i) - .5) * 160, yy + (hash(i + 2) - .5) * 30); g.rotate(hash(i + 5) * 6); g.beginPath(); g.moveTo(-14, -8); g.lineTo(16, -4); g.lineTo(4, 12); g.closePath(); fillOut(g, '#F5EBDD', 4); g.restore(); } }
}
function magicFX(g, t, t0, t1, cx, cy) { // lumière dorée + spirales
  if (t < t0 || t > t1 + .8) return; const k = (t - t0) / (t1 - t0), f = clamp(Math.min(k * 3, (t1 + .8 - t) / .8), 0, 1);
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(cx, cy, 20, cx, cy, 700); gr.addColorStop(0, `rgba(255,220,120,${.55 * f})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(cx - 800, cy - 900, 1600, 1800);
  for (let s = 0; s < 3; s++) for (let i = 0; i < 40; i++) { const u = i / 40, a = u * 12 + (t - t0) * 7 + s * 2.1, r = 60 + 380 * u * (.6 + .4 * Math.sin((t - t0) * 2 + s)), y = cy + 500 - u * 1000;
    const x = cx + Math.cos(a) * r; circle(g, x, y, 6 + 6 * (1 - u), s === 1 ? `rgba(120,255,170,${.8 * f})` : `rgba(255,236,150,${.9 * f})`, 0); }
  g.restore();
}
function drawEndCard(g, t, t0) {
  const k = easeOut(clamp((t - t0) / .15, 0, 1));
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0F3A24'); gr.addColorStop(1, '#1B5A38'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) circle(g, (hash(i) * W + Math.sin(t + i) * 20), ((hash(i + 9) * H + t * 120) % H), 3 + 4 * hash(i + 2), 'rgba(255,255,255,.85)', 0);
  g.save(); g.translate(W / 2, 900); g.scale(.85 + .15 * k, .85 + .15 * k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  treeIcon(g, 0, -260, 2.4);
  g.font = '800 96px Poppins'; g.lineWidth = 22; g.strokeStyle = 'rgba(20,22,32,.95)'; g.strokeText('JOYEUX NOËL,', 0, 0); g.fillStyle = '#FFFFFF'; g.fillText('JOYEUX NOËL,', 0, 0);
  g.strokeText('BELLE-MAMAN', 0, 110); g.fillStyle = PAL.yellow; g.fillText('BELLE-MAMAN', 0, 110); g.restore();
}
function greenBlink(g, t, x, y, t0) { if (t < t0) return; const on = Math.floor((t - t0) * 6) % 2 === 0; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 10, x, y, 300); gr.addColorStop(0, on ? 'rgba(90,255,140,.75)' : 'rgba(90,255,140,.18)'); gr.addColorStop(1, 'rgba(90,255,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 300, 0, 6.3); g.fill(); g.restore();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 2; circle(g, x + Math.cos(a) * 110, y + Math.sin(a) * 40, 8, on ? '#7CFFA8' : '#3E8A5A', 3); } }
