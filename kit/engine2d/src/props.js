// props.js — accessoires : lettre, sac, tasse, ordinateur, silhouettes
function drawLetter(ctx, x, y, rot, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // ombre portée douce
  ctx.fillStyle = 'rgba(41,53,76,.16)'; rrect(ctx, -96, -132, 200, 280, 4); ctx.fill();
  rrect(ctx, -100, -140, 200, 280, 4); fillOut(ctx, '#FCF8EF', 5);
  // en-tête (société fictive)
  ctx.fillStyle = '#C9C2B4'; ctx.fillRect(-82, -122, 54, 7); ctx.fillRect(-82, -109, 36, 5);
  ctx.fillStyle = '#6F6B66'; ctx.font = '500 11px Poppins'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Le 27 octobre', 84, -112);
  ctx.textAlign = 'left'; ctx.fillStyle = '#9A958C'; ctx.font = '500 10px Poppins'; ctx.fillText('M. Maxime Lambert', -82, -86);
  // titre
  ctx.fillStyle = PAL.red; ctx.fillRect(-82, -62, 5, 26);
  ctx.fillStyle = PAL.line; ctx.font = '700 22px Poppins'; ctx.textAlign = 'left'; ctx.fillText('LICENCIEMENT', -68, -41);
  // corps
  ctx.fillStyle = '#D8D2C5'; for (let i = 0; i < 8; i++) ctx.fillRect(-82, -12 + i * 14, i % 3 === 2 ? 110 : 164, 5);
  ctx.strokeStyle = '#8D8A9A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 118); ctx.bezierCurveTo(26, 96, 38, 128, 52, 104); ctx.bezierCurveTo(60, 94, 66, 120, 80, 108); ctx.stroke();
  if (opt.hiDate) { const a = opt.hiDate; ctx.fillStyle = `rgba(242,198,109,${.75 * a})`; ctx.fillRect(10, -124, 80, 16); ctx.fillStyle = '#6F6B66'; ctx.font = '500 11px Poppins'; ctx.textAlign = 'right'; ctx.fillText('Le 27 octobre', 84, -112); }
  ctx.restore();
}
function drawBag(ctx, x, y, rot, s, worn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // anse
  ctx.lineWidth = 12; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(-40, -86); ctx.bezierCurveTo(-40, -150, 40, -150, 40, -86); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = '#4A4E62'; ctx.beginPath(); ctx.moveTo(-40, -86); ctx.bezierCurveTo(-40, -150, 40, -150, 40, -86); ctx.stroke();
  rrect(ctx, -76, -96, 152, 196, 26); fillOut(ctx, '#2B2D3A', 9);
  rrect(ctx, -76, -96, 152, 196, 26); shade(ctx, '#222431', () => ctx.fillRect(30, -100, 60, 210));
  rrect(ctx, -76, -96, 152, 196, 26); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke();
  rrect(ctx, -76, -96, 152, 80, 26); fillOut(ctx, '#3A3D50', 8); // rabat
  ctx.lineWidth = 6; ctx.strokeStyle = '#6E7390'; ctx.beginPath(); ctx.moveTo(-58, -22); ctx.lineTo(58, -22); ctx.stroke(); // fermeture éclair
  rrect(ctx, -10, -34, 20, 26, 6); fillOut(ctx, PAL.yellow, 5);
  rrect(ctx, -44, 20, 88, 56, 12); fillOut(ctx, '#34374A', 6);
  ctx.restore();
}
function drawStrap(ctx, x0, y0, x1, y1) {
  ctx.lineCap = 'round'; ctx.lineWidth = 30; ctx.strokeStyle = PAL.line; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.lineWidth = 17; ctx.strokeStyle = '#3A3D50'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}
function drawMug(ctx, x, y, s, steam, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(52, -28, 20, 24, 0, -1.4, 1.4); ctx.lineWidth = 12; ctx.strokeStyle = PAL.line; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#FBF4E8'; ctx.stroke();
  rrect(ctx, -44, -64, 96, 70, 16); fillOut(ctx, '#FBF4E8', 8);
  rrect(ctx, -44, -64, 96, 70, 16); shade(ctx, '#E6DAC6', () => ctx.fillRect(18, -70, 50, 90));
  rrect(ctx, -44, -64, 96, 70, 16); ctx.lineWidth = 8; ctx.strokeStyle = PAL.line; ctx.stroke();
  ctx.fillStyle = PAL.red; ctx.fillRect(-30, -40, 22, 7);
  if (steam) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); const bx = -18 + i * 22; for (let k = 0; k <= 10; k++) { const yy = -78 - k * 9, xx = bx + Math.sin(t * 1.6 + i * 1.7 + k * .55) * 6 * (k / 10 + .3); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.globalAlpha = .55; ctx.stroke(); ctx.globalAlpha = 1; } }
  ctx.restore();
}
function drawLaptopBack(ctx, x, y) { // dos de l'écran, vu de face
  rrect(ctx, x - 168, y - 252, 336, 252, 14); fillOut(ctx, '#5A6074', 9);
  rrect(ctx, x - 168, y - 252, 336, 252, 14); shade(ctx, '#4A4F62', () => ctx.fillRect(x + 60, y - 260, 120, 270));
  rrect(ctx, x - 168, y - 252, 336, 252, 14); ctx.lineWidth = 9; ctx.strokeStyle = PAL.line; ctx.stroke();
  rrect(ctx, x - 150, y - 150, 54, 34, 8); fillOut(ctx, PAL.yellow, 5);
  circle(ctx, x + 40, y - 130, 26, PAL.sage, 5);
}
function drawSilhouette(ctx, x, y, s, col, sway, t) { // personnage lointain, aplat simple
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = PAL.line; ctx.lineWidth = 9 / s * .55;
  ctx.beginPath(); ctx.moveTo(-60 + sway, -340); ctx.quadraticCurveTo(-70, -80, -48, 0); ctx.lineTo(48, 0); ctx.quadraticCurveTo(70, -80, 60 + sway, -340); ctx.quadraticCurveTo(0, -380, -60 + sway, -340); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(sway * .6, -420, 62, 0, 6.2832); ctx.fill(); ctx.stroke(); ctx.restore();
}
