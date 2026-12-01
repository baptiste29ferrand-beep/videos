// characters.js — dessin vectoriel des personnages (Léa, Maxime), contours #1D1F2B, aplats + ombres simples
const CH = {
  lea: { skin: '#F4B49E', skinSh: '#E39C85', hair: '#8A5A3C', hairSh: '#6B4430', top: '#E8C8A4', topSh: '#D3AE86', bot: '#29354C', botSh: '#1F2A3D', shoe: '#F5EBDD', iris: '#6A4A33',
         hrx: 112, hry: 122, sw: 92, tw: 206, erx: 27, ery: 34, gap: 46, arm: 50, legGap: 50, legW: 92, lashes: true },
  max: { skin: '#EBA88E', skinSh: '#D68E75', hair: '#46322A', hairSh: '#33241E', top: '#2E5A45', topSh: '#22463A', bot: '#8F949D', botSh: '#757A84', shoe: '#1D1F2B', iris: '#3F2E26',
         hrx: 118, hry: 124, sw: 118, tw: 252, erx: 24, ery: 30, gap: 50, arm: 58, legGap: 58, legW: 106, lashes: false },
};
const MOUTH_IN = '#8A3A45', TEETH = '#FFFBF2', TONGUE = '#E58A8F';

function shade(ctx, color, drawFn) { ctx.save(); ctx.clip(); ctx.fillStyle = color; drawFn(); ctx.restore(); }

function drawLegs(ctx, c) {
  for (const sg of [-1, 1]) {
    const x = sg * c.legGap, w = c.legW / 2;
    ctx.beginPath(); ctx.moveTo(x - w, -20); ctx.lineTo(x + w, -20); ctx.lineTo(x + w * .86, 408); ctx.lineTo(x - w * .86, 408); ctx.closePath();
    fillOut(ctx, c.bot, 9);
    ctx.save(); ctx.clip(); ctx.fillStyle = c.botSh; ctx.fillRect(x + (sg > 0 ? w * .35 : -w), -20, w * .65, 440); ctx.restore();
    ctx.beginPath(); ctx.moveTo(x - w, -20); ctx.lineTo(x + w, -20); ctx.lineTo(x + w * .86, 408); ctx.lineTo(x - w * .86, 408); ctx.closePath(); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke();
    // chaussure
    ctx.beginPath(); ctx.ellipse(x + sg * 14, 428, w + 22, 30, 0, 0, 6.2832); fillOut(ctx, c.shoe, 9);
  }
}

function torsoPath(ctx, c) {
  const tw = c.tw / 2, tb = tw * .9;
  ctx.beginPath();
  ctx.moveTo(-tw * .32, -354); ctx.quadraticCurveTo(-tw * .8, -352, -tw, -316);
  ctx.quadraticCurveTo(-tw - 12, -240, -tb - 6, -10); ctx.quadraticCurveTo(-tb, 34, -tb * .6, 38);
  ctx.lineTo(tb * .6, 38); ctx.quadraticCurveTo(tb, 34, tb + 6, -10); ctx.quadraticCurveTo(tw + 12, -240, tw, -316);
  ctx.quadraticCurveTo(tw * .8, -352, tw * .32, -354); ctx.closePath();
}
function drawTorso(ctx, c, who) {
  torsoPath(ctx, c); fillOut(ctx, c.top, 9);
  torsoPath(ctx, c); shade(ctx, c.topSh, () => { ctx.fillRect(c.tw * .16, -360, c.tw, 420); });
  torsoPath(ctx, c); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke();
  const tw = c.tw / 2;
  if (who === 'max') { // poche kangourou + cordons
    ctx.beginPath(); ctx.moveTo(-tw * .62, -70); ctx.lineTo(tw * .62, -70); ctx.lineTo(tw * .7, 30); ctx.lineTo(-tw * .7, 30); ctx.closePath(); fillOut(ctx, c.topSh, 7);
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, -340); ctx.lineTo(-24, -270); ctx.moveTo(20, -340); ctx.lineTo(24, -272); ctx.strokeStyle = '#F5EBDD'; ctx.stroke();
  } else { // plis du pull
    ctx.lineWidth = 6; ctx.strokeStyle = c.topSh; ctx.beginPath(); ctx.moveTo(-50, -120); ctx.quadraticCurveTo(-30, -70, -52, -20); ctx.moveTo(40, -150); ctx.quadraticCurveTo(58, -100, 40, -50); ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(-tw * .88, 20); ctx.quadraticCurveTo(0, 46, tw * .88, 20); ctx.stroke();
  }
}
function drawNeckCollar(ctx, c, who) {
  ctx.beginPath(); rrect(ctx, -27, -392, 54, 64, 18); fillOut(ctx, c.skin, 8);
  ctx.beginPath(); rrect(ctx, -27, -392, 54, 64, 18); shade(ctx, c.skinSh, () => ctx.fillRect(-30, -392, 62, 30));
  ctx.lineWidth = 8; ctx.strokeStyle = PAL.line; rrect(ctx, -27, -392, 54, 64, 18); ctx.stroke();
  // col
  ctx.beginPath(); ctx.ellipse(0, -346, c.tw * .3, who === 'max' ? 28 : 22, 0, 0, Math.PI); ctx.lineWidth = who === 'max' ? 22 : 16; ctx.strokeStyle = PAL.line; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -346, c.tw * .3, who === 'max' ? 28 : 22, 0, 0.02, Math.PI - .02); ctx.lineWidth = who === 'max' ? 14 : 9; ctx.strokeStyle = c.topSh; ctx.stroke();
}

function drawHand(ctx, c, x, y, rot, grip) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.ellipse(0, 0, 31, 34, 0, 0, 6.2832); fillOut(ctx, c.skin, 8);
  ctx.beginPath(); ctx.ellipse(-24, -8, 11, 19, -.5, 0, 6.2832); fillOut(ctx, c.skin, 7); // pouce
  ctx.lineWidth = 5; ctx.strokeStyle = c.skinSh; ctx.beginPath(); ctx.moveTo(-8, 14 * (1 - grip * .6)); ctx.lineTo(-8, 28); ctx.moveTo(6, 16); ctx.lineTo(6, 30); ctx.moveTo(18, 12); ctx.lineTo(18, 24); ctx.stroke();
  ctx.restore();
}
function drawArm(ctx, c, who, side, hand, shoulderY, grip) {
  const sg = side === 'L' ? -1 : 1, sx = sg * (c.sw - 6), sy = shoulderY;
  const r = solveArm(sx, sy, hand[0], hand[1], side === 'L' ? 1 : -1);
  const pts = [[sx, sy], [r.ex, r.ey], [r.hx, r.hy]];
  const stroke = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1] - 0); ctx.stroke(); };
  // la manche s'arrête avant la main
  const ang = Math.atan2(r.hy - r.ey, r.hx - r.ex), wx = r.hx - Math.cos(ang) * 26, wy = r.hy - Math.sin(ang) * 26;
  const draw2 = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(r.ex, r.ey); ctx.lineTo(wx, wy); ctx.stroke(); };
  draw2(c.arm + 14, PAL.line); draw2(c.arm, c.top);
  // ombre sur la face intérieure
  ctx.lineWidth = c.arm * .38; ctx.strokeStyle = c.topSh; ctx.beginPath(); const o = sg * -c.arm * .26; ctx.moveTo(sx + o, sy); ctx.lineTo(r.ex + o, r.ey); ctx.lineTo(wx + o, wy); ctx.stroke();
  // poignet
  ctx.lineWidth = c.arm + 6; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(ang) * 4, wy + Math.sin(ang) * 4); ctx.stroke();
  ctx.lineWidth = c.arm - 4; ctx.strokeStyle = c.topSh; ctx.beginPath(); ctx.moveTo(wx - Math.cos(ang) * 2, wy - Math.sin(ang) * 2); ctx.lineTo(wx + Math.cos(ang) * 2, wy + Math.sin(ang) * 2); ctx.stroke();
  drawHand(ctx, c, r.hx, r.hy, ang - Math.PI / 2 + (side === 'L' ? .15 : -.15), grip || 0);
  return r;
}

// ---------- tête ----------
function facePath(ctx, c) { const rx = c.hrx, ry = c.hry; ctx.beginPath(); ctx.moveTo(0, -ry); ctx.bezierCurveTo(rx * 1.28, -ry, rx * 1.16, ry * .95, 0, ry); ctx.bezierCurveTo(-rx * 1.16, ry * .95, -rx * 1.28, -ry, 0, -ry); ctx.closePath(); }
function drawEye(ctx, c, sg, F, look, blink, cx, cy) {
  const rx = c.erx, base = c.ery, open = clamp(F.eye * (1 - blink), .05, 1.3), ry = base * open;
  ctx.save(); ctx.translate(cx, cy);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.2832); ctx.fillStyle = '#FFFDF8'; ctx.fill();
  ctx.save(); ctx.clip();
  const ir = rx * .66, ix = look.x * rx * .42, iy = look.y * base * .34;
  circle(ctx, ix, iy, ir, c.iris); circle(ctx, ix, iy, ir * .52, '#1D1F2B');
  circle(ctx, ix - ir * .32, iy - ir * .36, ir * .3, '#FFFFFF'); circle(ctx, ix + ir * .3, iy + ir * .32, ir * .13, '#FFFFFF');
  if (F.lid > 0) { // paupière lourde, inclinée vers l'extérieur quand triste
    const ly = -ry + 2 * ry * F.lid * 1.1, sl = F.aL * 7 * (-sg);
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.moveTo(-rx - 3, -ry - 6); ctx.lineTo(rx + 3, -ry - 6); ctx.lineTo(rx + 3, ly + sl * -sg * 0 + (sg > 0 ? -sl * .0 : 0) - sg * -3); ctx.lineTo(-rx - 3, ly + sg * -3); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (F.tear > .05) { ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(169,200,223,.95)'; ctx.beginPath(); ctx.ellipse(0, 0, rx - 3, Math.max(.5, ry - 3), 0, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
    circle(ctx, rx * .35, ry * .55, 3 + 3 * F.tear, 'rgba(255,255,255,.9)'); }
  ctx.lineWidth = 6; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.2832); ctx.stroke();
  ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  if (c.lashes) { ctx.lineWidth = 7; ctx.beginPath(); const ox = sg * rx; ctx.moveTo(ox * .96, -ry * .45); ctx.lineTo(ox * 1.34, -ry * .78); ctx.moveTo(ox * .78, -ry * .85); ctx.lineTo(ox * 1.02, -ry * 1.25); ctx.stroke(); }
  ctx.restore();
}
function drawBrow(ctx, c, sg, raise, ang, cx, cy, col) {
  const w = c.erx * 2.05, ix = cx - sg * w / 2, ox = cx + sg * w / 2;
  const by = cy - c.ery - 32 - raise * 22, iy = by - ang * 17, oy = by + ang * 11, cyy = by - 8 - raise * 4;
  ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo((ix + ox) / 2, cyy - ang * 3, ox, oy); ctx.stroke();
}
function drawMouth(ctx, c, F, V, mx, my) {
  const amp = F.amp;
  let w = 50 * (1 + (V.wide - 1) * amp) * (1 - .24 * V.round * amp) * (1 + Math.max(0, F.curve) * .18);
  const h = V.open * amp * 46 + F.mo * 34 * (V.open < .05 ? 1 : .5);
  const lift = F.curve * 15, cy = my - lift;
  const lx = mx - w / 2, rx2 = mx + w / 2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (h < 3.2) {
    ctx.lineWidth = V.press ? 9 : 8; ctx.strokeStyle = PAL.line;
    ctx.beginPath(); ctx.moveTo(lx, cy); ctx.quadraticCurveTo(mx, my + F.curve * 20 + (V.press ? 2 : 0), rx2, cy); ctx.stroke();
    if (F.curve > .1) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx - 2, cy - 5); ctx.lineTo(lx + 3, cy + 3); ctx.moveTo(rx2 + 2, cy - 5); ctx.lineTo(rx2 - 3, cy + 3); ctx.stroke(); }
    return;
  }
  const uy = my - 1 - lift * .2, ly = my + h;
  const ctrlU = 2 * uy - cy, ctrlL = 2 * ly - cy;
  const mp = () => { ctx.beginPath(); ctx.moveTo(lx, cy); ctx.quadraticCurveTo(mx, ctrlU, rx2, cy); ctx.quadraticCurveTo(mx, ctrlL, lx, cy); ctx.closePath(); };
  mp(); ctx.fillStyle = MOUTH_IN; ctx.fill();
  ctx.save(); mp(); ctx.clip();
  if (V.teeth > 0) { ctx.fillStyle = TEETH; ctx.fillRect(lx, cy - 20, w, Math.min(h * .5 * V.teeth + 6, 17) + (uy - (cy - 20)) + 0); }
  if (h > 16) { ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(mx, ly - 2, w * .3, h * .38, 0, 0, 6.2832); ctx.fill(); }
  ctx.restore();
  mp(); ctx.lineWidth = 8; ctx.strokeStyle = PAL.line; ctx.stroke();
}
function hairBackLea(ctx, c) {
  const hr = c.hrx; ctx.beginPath(); ctx.moveTo(-hr - 12, -30);
  ctx.bezierCurveTo(-hr - 54, 50, -hr - 50, 130, -hr - 26, 178); ctx.quadraticCurveTo(0, 200, hr + 26, 178);
  ctx.bezierCurveTo(hr + 50, 130, hr + 54, 50, hr + 12, -30); ctx.bezierCurveTo(hr + 20, -190, -hr - 20, -190, -hr - 12, -30); ctx.closePath();
}
function drawHead(ctx, who, c, F, V, look, blink, hx, hy, t) {
  const rx = c.hrx, ry = c.hry, fx = hx * .55, fy = hy;
  // cheveux arrière
  if (who === 'lea') { hairBackLea(ctx, c); fillOut(ctx, c.hair, 9); hairBackLea(ctx, c); shade(ctx, c.hairSh, () => ctx.fillRect(10, -200, 200, 420)); hairBackLea(ctx, c); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke(); }
  // oreilles
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * (rx - 2) + hx * .3, 18, 20, 28, 0, 0, 6.2832); fillOut(ctx, c.skin, 8); }
  // visage
  facePath(ctx, c); fillOut(ctx, c.skin, 9);
  facePath(ctx, c); ctx.save(); ctx.clip(); ctx.fillStyle = c.skinSh; ctx.beginPath(); ctx.rect(-300, -300, 600, 600); ctx.ellipse(-rx * .2 + hx * .2, -8, rx * 1.1, ry * 1.04, 0, 0, 6.2832); ctx.fill('evenodd');
  // ombre sous le menton
  ctx.beginPath(); ctx.ellipse(0, ry + 10, rx * .9, 34, 0, 0, 6.2832); ctx.fill(); ctx.restore();
  facePath(ctx, c); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke();
  // joues
  if (F.blush > .02) { ctx.globalAlpha = F.blush * .75; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 70 + fx, 44 + fy, 30, 18, 0, 0, 6.2832); ctx.fillStyle = PAL.red; ctx.fill(); } ctx.globalAlpha = 1; }
  // yeux
  const ey = -4 + fy;
  drawEye(ctx, c, -1, F, look, blink, -c.gap + fx, ey); drawEye(ctx, c, 1, F, look, blink, c.gap + fx, ey);
  // larme
  if (F.tear > .62) { const p = (F.tear - .62) / .38, sg = who === 'max' ? 1 : -1, tx = sg * (c.gap + 2) + fx, ty = ey + c.ery + 10 + p * 40; ctx.beginPath(); ctx.ellipse(tx, ty, 7, 11, 0, 0, 6.2832); fillOut(ctx, 'rgba(169,200,223,.95)', 4); }
  // sourcils
  drawBrow(ctx, c, -1, F.bL, F.aL, -c.gap + fx, ey, c.hairSh); drawBrow(ctx, c, 1, F.bR, F.aR, c.gap + fx, ey, c.hairSh);
  // nez
  ctx.lineWidth = 6; ctx.strokeStyle = PAL.line; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - 4, 24 + fy); ctx.quadraticCurveTo(fx + 12, 38 + fy, fx + 2, 42 + fy); ctx.stroke();
  if (c.beard) drawBeard(ctx, c, fx, fy);
  // bouche
  drawMouth(ctx, c, F, V, fx, 74 + fy);
  if (c.age) { ctx.save(); ctx.globalAlpha = Math.min(1, c.age) * .55; ctx.strokeStyle = c.skinSh; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) { const ex = sg * (c.gap + c.erx + 14) + fx; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex, -4 + fy + k * 12); ctx.lineTo(ex + sg * 18, -4 + fy + k * 16); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(sg * 44 + fx, 52 + fy); ctx.quadraticCurveTo(sg * 62 + fx, 80 + fy, sg * 52 + fx, 104 + fy); ctx.stroke(); }
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-50 + fx, -78 - k * 16 + fy * .3); ctx.quadraticCurveTo(fx, -86 - k * 16 + fy * .3, 50 + fx, -78 - k * 16 + fy * .3); ctx.stroke(); } ctx.restore(); }
  if (c.glasses) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = c.glasses; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * c.gap + fx, -4 + fy, c.erx + 16, c.ery + 12, 0, 0, 6.2832); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-c.gap + c.erx + 16 + fx, -8 + fy); ctx.quadraticCurveTo(fx, -18 + fy, c.gap - c.erx - 16 + fx, -8 + fy); ctx.stroke(); ctx.restore(); }
  // cheveux avant (le tracé est refait avant chaque trait pour éviter les contours parasites)
  const frontPath = who === 'bm' ? () => bmFrontHair(ctx, c) : who === 'lea' ? () => {
    ctx.beginPath(); ctx.moveTo(-rx - 8, 24); ctx.bezierCurveTo(-rx - 24, -120, -50, -ry - 44, 24, -ry - 36); ctx.bezierCurveTo(104, -ry - 30, rx + 26, -80, rx + 10, 30);
    ctx.lineTo(rx - 20, -6); ctx.bezierCurveTo(rx - 26, -62, 58, -94, -6, -90); ctx.bezierCurveTo(-56, -82, -rx + 34, -44, -rx + 14, 14); ctx.closePath();
  } : () => {
    ctx.beginPath(); ctx.moveTo(-rx - 6, 14); ctx.bezierCurveTo(-rx - 16, -100, -70, -ry - 32, -22, -ry - 30); ctx.lineTo(-10, -ry - 56); ctx.lineTo(18, -ry - 28); ctx.lineTo(48, -ry - 52); ctx.lineTo(64, -ry - 20);
    ctx.bezierCurveTo(102, -ry - 16, rx + 16, -80, rx + 6, 14); ctx.lineTo(rx - 14, -26); ctx.bezierCurveTo(rx - 30, -62, 50, -82, -4, -78); ctx.bezierCurveTo(-52, -72, -rx + 28, -52, -rx + 14, -6); ctx.closePath();
  };
  frontPath(); fillOut(ctx, c.hair, 0);
  frontPath(); ctx.save(); ctx.clip(); ctx.fillStyle = c.hairSh; ctx.beginPath(); ctx.ellipse(who === 'lea' ? 40 : 50, -ry - (who === 'lea' ? 30 : 6), who === 'lea' ? 130 : 90, who === 'lea' ? 40 : 50, -.25, 0, 6.2832); ctx.fill(); ctx.restore();
  frontPath(); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.lineJoin = 'round'; ctx.stroke();
  if (who === 'lea') { ctx.lineWidth = 6; ctx.strokeStyle = c.hairSh; ctx.beginPath(); ctx.moveTo(-40, -120); ctx.quadraticCurveTo(-60, -90, -70, -60); ctx.stroke(); }
  if (c.hat) drawSantaHat(ctx, c, t);
  if (who === 'bm') { ctx.lineWidth = 6; ctx.strokeStyle = c.hairSh; ctx.beginPath(); ctx.moveTo(10, -150); ctx.quadraticCurveTo(70, -130, 100, -60); ctx.stroke();
    for (const sg of [-1, 1]) { const ex = sg * (rx + 2) + hx * .3; ctx.lineWidth = 4; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(ex, 40); ctx.lineTo(ex, 62); ctx.stroke(); drawBall(ctx, ex, 64, 16, sg < 0 ? '#F2C66D' : '#E3424B', Math.sin((t || 0) * 3 + sg) * .15, 0); } }
}

// ---------- personnage complet ----------
// S: {x,y,s,face,vis,look,blink,tiltHead,headX,headY,lean,sway,breath,arms:{L,R},grip,seated,bag,propsBehind,propsFront}
function drawCharacter(ctx, who, S) {
  const c = S.c || CH[who]; const k = c.style || who;
  ctx.save(); ctx.translate(S.x, S.y); ctx.scale(S.s * (S.flip ? -1 : 1), S.s);
  if (!S.seated) drawLegs(ctx, c);
  ctx.save(); ctx.translate(S.sway || 0, 0); ctx.rotate(S.lean || 0);
  const br = S.breath || 0; ctx.translate(0, -180); ctx.scale(1 + .006 * br, 1 + .012 * br); ctx.translate(0, 180);
  if (S.behindBody) S.behindBody(ctx);
  drawTorso(ctx, c, k);
  drawNeckCollar(ctx, c, k);
  if (S.afterTorso) S.afterTorso(ctx);
  ctx.save(); ctx.translate(S.headX * .0, -352); ctx.rotate(S.tiltHead || 0); ctx.translate(0, -118 + (S.headY || 0) * .0);
  drawHead(ctx, k, c, S.face, S.vis, S.look, S.blink, S.headX || 0, S.headY || 0, S.t);
  if (S.afterHead) S.afterHead(ctx, c);
  ctx.restore();
  if (S.beforeArms) S.beforeArms(ctx);
  const sy = -318;
  const rL = drawArm(ctx, c, who, 'L', S.arms.L, sy, S.grip && S.grip.L);
  const rR = drawArm(ctx, c, who, 'R', S.arms.R, sy, S.grip && S.grip.R);
  if (S.afterArms) S.afterArms(ctx, rL, rR);
  ctx.restore(); ctx.restore();
  return { rL, rR };
}
