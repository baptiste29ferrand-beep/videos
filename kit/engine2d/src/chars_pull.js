// chars_pull.js — Léo, Papa, Maman, Lou, Père Noël (rigs existants recolorés) + LE PULL MAGIQUE (renne au visage animé)
CH.leo = { ...CH.max, top: '#3F72C4', topSh: '#2F5BA3', bot: '#3A3F4E', botSh: '#2C303C', hair: '#4A3226', hairSh: '#35241B', style: 'max' };
CH.papa = { ...CH.max, skin: '#EDB596', skinSh: '#D99B7C', hair: '#6A5546', hairSh: '#8E8378', top: '#6E7F8E', topSh: '#596876', bot: '#262A35', botSh: '#1B1E27', shoe: '#3A2A22', iris: '#4A3A2E',
  hrx: 122, hry: 126, tw: 270, sw: 124, style: 'max', beard: '#5A4636', greyTemples: true };
CH.maman = { ...CH.lea, skin: '#F2BFA2', skinSh: '#DFA486', hair: '#7A4E32', hairSh: '#5E3B25', top: '#2F8A6E', topSh: '#24705A', bot: '#D9C29E', botSh: '#C2A97F', shoe: '#7A4A3A', iris: '#5A4030', style: 'lea' };
CH.lou = { ...CH.lea, skin: '#F6C7AE', skinSh: '#E5AA8F', hair: '#8E5A38', hairSh: '#6E4329', top: '#D63A3F', topSh: '#B22C33', bot: '#2B3044', botSh: '#1F2333', shoe: '#2A2A30', iris: '#3E6A55', style: 'lea', scarf: true };
CH.santa = { ...CH.max, skin: '#F2C4A6', skinSh: '#E0A88A', hair: '#F4F4F4', hairSh: '#D9D9D9', top: '#D3333B', topSh: '#AE262E', bot: '#C8323B', botSh: '#A3262F', shoe: '#1D1F2B', iris: '#3A4A6A',
  hrx: 120, hry: 124, tw: 330, sw: 150, arm: 64, style: 'max', beard: '#FFFFFF', santaBeard: true, hat: true };
const PULL_C = { top: '#C8323B', topSh: '#A2262F' };
// variante d'un personnage portant le pull
function withPull(c) { return { ...c, top: PULL_C.top, topSh: PULL_C.topSh }; }

function drawBeard(g, c, fx, fy) {
  g.save(); g.translate(fx, fy);
  if (c.santaBeard) {
    g.beginPath(); g.moveTo(-c.hrx - 6, 0); g.bezierCurveTo(-c.hrx - 10, 120, -70, 230, 0, 240); g.bezierCurveTo(70, 230, c.hrx + 10, 120, c.hrx + 6, 0);
    g.bezierCurveTo(c.hrx - 20, 50, 60, 40, 0, 46); g.bezierCurveTo(-60, 40, -c.hrx + 20, 50, -c.hrx - 6, 0); g.closePath(); fillOut(g, '#FFFFFF', 9);
    g.strokeStyle = '#DDDDDD'; g.lineWidth = 6; for (const x of [-60, -20, 25, 65]) { g.beginPath(); g.moveTo(x, 90); g.quadraticCurveTo(x + 10, 140, x, 190); g.stroke(); }
    for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * 34, 56, 44, 20, sg * -.2, 0, 6.3); fillOut(g, '#FFFFFF', 7); }
  } else {
    g.beginPath(); g.moveTo(-c.hrx + 8, 10); g.bezierCurveTo(-c.hrx + 4, 110, -60, 150, 0, 152); g.bezierCurveTo(60, 150, c.hrx - 4, 110, c.hrx - 8, 10);
    g.bezierCurveTo(c.hrx - 30, 60, 50, 60, 0, 60); g.bezierCurveTo(-50, 60, -c.hrx + 30, 60, -c.hrx + 8, 10); g.closePath(); fillOut(g, c.beard, 8);
    g.beginPath(); g.ellipse(0, 54, 46, 14, 0, 0, 6.3); fillOut(g, c.beard, 6);
    if (c.greyTemples) for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * (c.hrx - 6), -40, 16, 34, 0, 0, 6.3); g.fillStyle = '#A8A098'; g.fill(); }
  }
  g.restore();
}
function drawSantaHat(g, c, t) {
  const r = c.hrx, ry = c.hry, sw = Math.sin((t || 0) * 3) * 8;
  g.beginPath(); g.moveTo(-r - 10, -ry * .55); g.quadraticCurveTo(-r * .6, -ry - 120, 40, -ry - 150); g.quadraticCurveTo(r + 90 + sw, -ry - 100, r + 120 + sw, -ry + 10); g.lineTo(r + 10, -ry * .55); g.closePath(); fillOut(g, '#D3333B', 9);
  circle(g, r + 120 + sw, -ry + 24, 34, '#FFFFFF', 8);
  g.beginPath(); rrect(g, -r - 24, -ry * .72, 2 * r + 48, 58, 29); fillOut(g, '#FFFFFF', 9);
}
// ventre du Père Noël + ceinture (après le torse)
function santaBody(g, c) {
  g.save(); torsoPath(g, c); g.clip();
  g.fillStyle = '#FFFFFF'; g.fillRect(-14, -350, 28, 400); g.fillStyle = PAL.line; g.fillRect(-c.tw, -70, 2 * c.tw, 46); g.restore();
  g.beginPath(); rrect(g, -40, -78, 80, 60, 10); fillOut(g, '#F2C66D', 7); g.beginPath(); rrect(g, -20, -62, 40, 28, 6); fillOut(g, PAL.line, 0);
}
function louCoat(g, c) {   // manteau rouge : col blanc + boutons + écharpe
  g.save(); torsoPath(g, c); g.clip(); g.fillStyle = '#F5EBDD'; g.fillRect(-140, -360, 280, 46); g.restore();
  for (let i = 0; i < 3; i++) circle(g, 0, -260 + i * 80, 9, '#F2C66D', 5);
  g.beginPath(); rrect(g, -80, -370, 160, 46, 22); fillOut(g, '#F2C66D', 7); g.beginPath(); rrect(g, 30, -340, 40, 150, 16); fillOut(g, '#F2C66D', 7);
}

// ------------------------------------------------------------------ LE PULL MAGIQUE ------------------------------------------------------------------
// P: { eyes (0..1 illumination), brow, open (bouche 0..1), vis (visème), smirk, tongue, look:{x,y}, blink, laugh }
const RENNE_C = { erx: 21, ery: 25, gap: 34, iris: '#2A1A12', lashes: false, skin: '#9A6A44' };
function drawPull(g, c, P, t) {
  const tw = c.tw / 2;
  // bandes vertes + motifs (dans le torse)
  g.save(); torsoPath(g, c); g.clip();
  g.fillStyle = '#2F8A4E'; g.fillRect(-tw - 20, -40, 2 * tw + 40, 80); g.fillRect(-tw - 20, -352, 2 * tw + 40, 34);
  g.fillStyle = '#F5EBDD'; for (let x = -tw - 20; x < tw + 20; x += 36) { g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 18, -32); g.lineTo(x + 36, -10); g.closePath(); g.fill(); }
  for (let x = -tw; x < tw; x += 46) { g.save(); g.translate(x + 23, 16); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.fillRect(-2, -10, 4, 20); } g.restore(); }
  for (let x = -tw + 10; x < tw; x += 60) circle(g, x, -300, 6, '#F5EBDD');
  g.restore();
  // la tête du renne
  const s = Math.min(1.25, c.tw / 230), sq = 1 + .05 * (P.open || 0);
  g.save(); g.translate(0, -175 + Math.sin(t * 9) * 2 * (P.laugh || 0)); g.scale(s, s * sq);
  // bois
  for (const sg of [-1, 1]) { g.lineWidth = 16; g.strokeStyle = PAL.line; g.lineCap = 'round'; const bw = () => { g.beginPath(); g.moveTo(sg * 34, -62); g.quadraticCurveTo(sg * 70, -110, sg * 64, -150); g.moveTo(sg * 54, -100); g.lineTo(sg * 92, -114); g.moveTo(sg * 62, -130); g.lineTo(sg * 40, -152); g.stroke(); };
    bw(); g.lineWidth = 9; g.strokeStyle = '#E8C8A4'; bw(); }
  // oreilles
  for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * 74, -48, 30, 14, sg * -.5 + (P.brow || 0) * sg * -.3, 0, 6.3); fillOut(g, '#9A6A44', 6); }
  // tête + museau
  g.beginPath(); g.ellipse(0, -10, 70, 76, 0, 0, 6.3); fillOut(g, '#9A6A44', 8);
  g.beginPath(); g.ellipse(0, 38, 54, 38, 0, 0, 6.3); fillOut(g, '#C79A6E', 7);
  // yeux (s'illuminent quand quelqu'un ment)
  const ill = P.eyes || 0, look = P.look || { x: 0, y: 0 };
  if (ill > .02) { g.save(); g.globalCompositeOperation = 'lighter'; for (const sg of [-1, 1]) { const gr = g.createRadialGradient(sg * 34, -26, 2, sg * 34, -26, 60); gr.addColorStop(0, `rgba(255,236,120,${.9 * ill})`); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sg * 34, -26, 60, 0, 6.3); g.fill(); } g.restore(); }
  const F = { eye: 1 + .25 * ill + .15 * (P.open || 0), lid: P.smirk ? .32 * P.smirk : 0, aL: 0, tear: 0 };
  for (const sg of [-1, 1]) {
    const ex = sg * 34, ey = -26, rx = RENNE_C.erx, ry = RENNE_C.ery * clamp(F.eye * (1 - (P.blink || 0)), .06, 1.4);
    g.save(); g.translate(ex, ey); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.3); g.fillStyle = ill > .5 ? '#FFF6B0' : '#FFFDF8'; g.fill();
    g.save(); g.clip(); circle(g, look.x * 7, look.y * 7, 11, '#1D1F2B'); circle(g, look.x * 7 - 4, look.y * 7 - 4, 4, '#FFFFFF');
    if (F.lid > 0) { g.fillStyle = '#9A6A44'; g.fillRect(-rx - 2, -ry - 2, 2 * rx + 4, 2 * ry * F.lid + 2); } g.restore();
    g.lineWidth = 6; g.strokeStyle = PAL.line; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.3); g.stroke(); g.restore();
    // sourcils
    const b = P.brow || 0, ang = (P.smirk || 0) * (sg > 0 ? .5 : -.2);
    g.lineWidth = 9; g.strokeStyle = '#4A2E1C'; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 18, ey - 36 - 14 * b + sg * ang * 10); g.lineTo(ex + 18, ey - 36 - 14 * b - sg * ang * 10); g.stroke();
  }
  // nez rouge brillant
  circle(g, 0, 14, 20, '#E3242E', 6); circle(g, -6, 8, 6, 'rgba(255,255,255,.85)');
  // bouche (énorme quand il parle) + langue moqueuse
  const V = P.vis || { open: 0, wide: 1, round: 0 }, op = Math.max(P.open || 0, V.open * (P.talk ? 1 : 0)), w = 34 + 10 * (V.wide - 1) + 10 * (P.smirk || 0), h = 6 + 58 * op;
  g.save(); g.translate(0, 52);
  if (h < 9) { g.lineWidth = 7; g.strokeStyle = PAL.line; g.beginPath(); g.moveTo(-w, -4 - 6 * (P.smirk || 0)); g.quadraticCurveTo(0, 14 + 10 * (P.smirk || 0), w, -4 - 14 * (P.smirk || 0)); g.stroke(); }
  else { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -8, w, 0); g.quadraticCurveTo(w * .9, h, 0, h * 1.05); g.quadraticCurveTo(-w * .9, h, -w, 0); g.closePath(); fillOut(g, '#5A1620', 7);
    g.save(); g.clip(); g.fillStyle = '#FFFBF2'; g.fillRect(-w, -6, 2 * w, 12); g.fillStyle = '#E58A8F'; g.beginPath(); g.ellipse(0, h * .9, w * .5, h * .35, 0, 0, 6.3); g.fill(); g.restore(); }
  if ((P.tongue || 0) > .02) { const tl = 40 * P.tongue; g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-16, 6 + tl, 0, 10 + tl); g.quadraticCurveTo(16, 6 + tl, 14, 6); g.closePath(); fillOut(g, '#E8727E', 6); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, 4 + tl * .7); g.stroke(); }
  g.restore();
  // étincelles quand il révèle une vérité
  if (ill > .3) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 2, r = 110 + 20 * Math.sin(t * 7 + i); g.fillStyle = `rgba(255,230,120,${.6 * ill})`; g.beginPath(); g.arc(Math.cos(a) * r, -10 + Math.sin(a) * r * .9, 6, 0, 6.3); g.fill(); } g.restore(); }
  g.restore();
}
// étiquette du pull (gros plan)
function drawLabelCU(g, t, u) {
  const bg = g.createRadialGradient(540, 900, 100, 540, 960, 1200); bg.addColorStop(0, '#C8323B'); bg.addColorStop(1, '#6E141A'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 10; for (let y = 0; y < H; y += 34) { g.beginPath(); for (let x = 0; x <= W; x += 34) g.lineTo(x, y + ((x / 34) % 2) * 14); g.stroke(); }
  const k = easeOut(u * 3), sc = .9 + .1 * k + .03 * u;
  g.save(); g.translate(540, 820); g.rotate(-.04); g.scale(sc, sc);
  g.beginPath(); rrect(g, -380, -300, 760, 600, 30); fillOut(g, '#FBF3DC', 12); g.beginPath(); rrect(g, -350, -270, 700, 540, 20); g.lineWidth = 6; g.strokeStyle = '#2F8A4E'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#C8323B'; g.font = '800 58px Poppins'; g.fillText('PULL', 0, -190); g.font = '800 92px Poppins'; g.fillText('ANTI-MENSONGES', 0, -90, 640);
  g.fillStyle = '#1D1F2B'; g.font = '700 46px Poppins'; g.fillText('CHAQUE MENSONGE', 0, 30); g.fillText('= UNE VÉRITÉ', 0, 90);
  g.fillStyle = '#2F8A4E'; g.font = '600 36px Poppins'; g.fillText('Fabriqué au Pôle Nord  ★', 0, 200);
  g.restore();
  // les doigts de Léo qui tiennent l'étiquette
  for (const sg of [-1, 1]) { g.save(); g.translate(540 + sg * 400, 1090); g.rotate(sg * .3); g.beginPath(); g.ellipse(0, 0, 70, 90, 0, 0, 6.3); fillOut(g, CH.leo.skin, 9); g.restore(); }
}
// téléphone du Père Noël (gros plan) : LIVRAISON : 247 COLIS EN RETARD
function drawPhoneCU(g, t, u, t0) {
  const bg = g.createRadialGradient(540, 900, 100, 540, 960, 1200); bg.addColorStop(0, '#3A2A3A'); bg.addColorStop(1, '#120A12'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const k = easeOut(u * 4), sh = t - t0 < .5 ? Math.sin((t - t0) * 60) * 10 * (1 - (t - t0) / .5) : 0;
  g.save(); g.translate(540 + sh, 900); g.rotate(.05 * (1 - k)); g.scale(.8 + .2 * k, .8 + .2 * k);
  g.beginPath(); rrect(g, -300, -560, 600, 1120, 70); fillOut(g, '#1D1F2B', 12);
  g.beginPath(); rrect(g, -270, -520, 540, 1040, 50); g.fillStyle = '#EEF3FA'; g.fill();
  g.fillStyle = '#C8323B'; g.beginPath(); rrect(g, -270, -520, 540, 170, 50); g.fill(); g.fillRect(-270, -400, 540, 50);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.font = '800 46px Poppins'; g.fillText('PÔLE NORD EXPRESS', 0, -430);
  g.fillStyle = '#1D1F2B'; g.font = '700 50px Poppins'; g.fillText('LIVRAISON :', 0, -180);
  const pk = .5 + .5 * Math.sin((t - t0) * 9); g.fillStyle = `rgb(${200 + 50 * pk},40,50)`; g.font = '800 150px Poppins'; g.fillText('247', 0, -30); g.font = '800 70px Poppins'; g.fillText('COLIS', 0, 90);
  g.fillStyle = '#1D1F2B'; g.font = '800 62px Poppins'; g.fillText('EN RETARD', 0, 190);
  for (let i = 0; i < 3; i++) { g.beginPath(); rrect(g, -220, 290 + i * 70, 440, 50, 12); g.fillStyle = '#D8E2EE'; g.fill(); g.fillStyle = '#8A97A8'; g.font = '600 26px Poppins'; g.fillText(['Colis n°1 : en transit…', 'Colis n°2 : en transit…', 'Colis n°3 : en transit…'][i], 0, 315 + i * 70); }
  g.restore();
}
