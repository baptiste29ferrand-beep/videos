// ap_env.js — « Il a loué notre appartement ! » : nuit, téléphones, annonce, site d'hôtel, interphone, porte + famille en silhouettes
window.NIGHT = true;
const ICX = 1352, ICY = 700, DOOR_X = 1380;
function icAmp(t) { for (const l of A.lineWords) if (l.who === 'guest') for (const w of l.words) if (t >= w.s && t <= w.e) return .55 + .45 * Math.abs(Math.sin((t - w.s) * 23)); return 0; }
function drawIntercom(g, x, y, s, t, led, press) { // boîtier crème, grille HP, voyant, bouton « parler », bouton clé
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -52, -95, 104, 190, 18); fillOut(g, '#EFE6D6', 8);
  for (let i = 0; i < 5; i++) { rrect(g, -32, -70 + i * 15, 64, 7, 3.5); g.fillStyle = '#3A4256'; g.fill(); }
  const a = icAmp(t); if (a > 0) { g.strokeStyle = `rgba(242,198,109,${.8 * a})`; g.lineWidth = 5; g.lineCap = 'round'; for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(0, -40, 40 + k * 14 + a * 6, -1.0, 1.0); g.stroke(); g.beginPath(); g.arc(0, -40, 40 + k * 14 + a * 6, Math.PI - 1.0, Math.PI + 1.0); g.stroke(); } }
  circle(g, 30, 6, 8, led ? '#6EE08A' : '#5D6B5F', 3); if (led) { g.fillStyle = 'rgba(110,224,138,.35)'; g.beginPath(); g.arc(30, 6, 16, 0, 6.2832); g.fill(); }
  const dp = press ? 4 : 0; rrect(g, -34, 22 + dp, 68, 38, 10); fillOut(g, press ? '#D9CCB6' : '#F7F1E6', 6); g.fillStyle = PAL.line; g.beginPath(); g.moveTo(-8, 30 + dp); g.lineTo(-8, 52 + dp); g.lineTo(12, 41 + dp); g.closePath(); g.fill();
  rrect(g, -20, 66, 40, 20, 8); fillOut(g, '#F7F1E6', 5);
  g.restore();
}
function drawIntercomCU(g, t, u, t0, pressAt) { // gros plan court sur l'interphone, voyant + doigt qui appuie
  g.fillStyle = '#E6D8C2'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(41,53,76,.08)'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 230, W, 4);
  const pr = pressAt != null && t >= pressAt && t < pressAt + .35, z = 4.3 + .25 * u;
  drawIntercom(g, 540, 860, z, t, true, pr);
  if (pressAt != null) { const k = clamp((t - (pressAt - .35)) / .35, 0, 1) * (1 - clamp((t - pressAt - .45) / .3, 0, 1)); if (k > 0) { // doigt de Léa (manche beige)
    g.save(); g.translate(540 + 300 - 300 * easeOut(k), 1050 + 40 * (1 - k)); g.rotate(-.5);
    rrect(g, -10, 0, 120, 360, 50); fillOut(g, '#E8D4B5', 9); rrect(g, -6, -150, 92, 190, 40); fillOut(g, '#F2B99A', 9); rrect(g, 4, -235, 40, 120, 20); fillOut(g, '#F2B99A', 8); g.restore(); } }
}
function phoneFrame(g, t, u, drawScreen) { // grand téléphone en gros plan (pas plein écran)
  g.fillStyle = '#EBDDC8'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(540, 900, 80, 540, 900, 900); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); const z = 1 + .04 * u; g.translate(540, 940); g.rotate(-.025 + .01 * u); g.scale(z, z); g.translate(-540, -940);
  rrect(g, 150, 190, 780, 1500, 90); fillOut(g, '#1D1F2B', 12); rrect(g, 178, 218, 724, 1444, 66); g.save(); g.clip();
  drawScreen(g); g.restore(); rrect(g, 470, 236, 140, 34, 17); g.fillStyle = '#1D1F2B'; g.fill(); g.restore();
}
function handPhone(g, x, y, rot, s, kind) { // petit téléphone tenu en main, écran vers nous
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rrect(g, -42, -84, 84, 168, 16); fillOut(g, '#1D1F2B', 8); rrect(g, -33, -72, 66, 144, 8); g.fillStyle = '#FFFFFF'; g.fill();
  if (kind === 'list') { g.fillStyle = '#C9B8E8'; g.fillRect(-33, -60, 66, 44); g.fillStyle = '#F4B49E'; g.fillRect(-26, -34, 52, 14); g.fillStyle = '#D9D2C6'; for (let i = 0; i < 4; i++) g.fillRect(-26, -8 + i * 14, 52 - i * 10, 7); rrect(g, -24, 52, 48, 14, 6); g.fillStyle = '#FF5A5F'; g.fill(); }
  else { g.fillStyle = '#2E5A7A'; g.fillRect(-33, -72, 66, 60); g.fillStyle = '#F2C66D'; g.fillRect(-14, -50, 28, 30); g.fillStyle = '#D9D2C6'; for (let i = 0; i < 3; i++) g.fillRect(-26, 0 + i * 14, 52, 7); rrect(g, -24, 50, 48, 14, 6); g.fillStyle = '#4C7A5C'; g.fill(); }
  g.restore();
}
function bedPhoto(g, x, y, w, h) { // photo simplifiée de LEUR chambre (même papier peint que l'appart)
  g.save(); rrect(g, x, y, w, h, 24); g.clip(); g.fillStyle = '#E8D9C2'; g.fillRect(x, y, w, h); g.fillStyle = '#26355A'; rrect(g, x + w * .62, y + 30, w * .28, h * .42, 10); g.fill(); circle(g, x + w * .8, y + 70, 14, '#F3E7C4', 0);
  g.fillStyle = '#7FA88F'; g.fillRect(x, y + h * .62, w, h * .38); rrect(g, x + w * .08, y + h * .3, w * .62, h * .4, 18); fillOut(g, '#8C6A4E', 8);
  rrect(g, x + w * .05, y + h * .52, w * .7, h * .3, 14); fillOut(g, '#F5EBDD', 8); rrect(g, x + w * .12, y + h * .45, w * .2, h * .12, 14); fillOut(g, '#FFFFFF', 6); rrect(g, x + w * .45, y + h * .45, w * .2, h * .12, 14); fillOut(g, '#FFFFFF', 6);
  rrect(g, x + w * .05, y + h * .66, w * .7, h * .16, 10); fillOut(g, '#F4B49E', 7); g.restore(); rrect(g, x, y, w, h, 24); g.lineWidth = 8; g.strokeStyle = PAL.line; g.stroke();
}
function drawListingCU(g, t, u, t0) { // annonce (sans logo de marque)
  phoneFrame(g, t, u, g => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = PAL.line; g.font = '700 40px Poppins'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('‹  Annonce', 215, 300);
    bedPhoto(g, 215, 360, 650, 460); const a = easeOut(clamp((t - t0) / .2, 0, 1));
    g.globalAlpha = a; g.fillStyle = PAL.line; g.font = '800 50px Poppins'; g.fillText('Appartement cosy', 215, 890); g.font = '600 38px Poppins'; g.fillStyle = '#6B7385'; g.fillText('Chambre double · cuisine équipée', 215, 950);
    g.fillStyle = PAL.line; g.font = '700 40px Poppins'; g.fillText('★ 4,9  ·  Hôte : Maxime', 215, 1020); g.font = '800 56px Poppins'; g.fillText('89 € / nuit', 215, 1110);
    rrect(g, 560, 1070, 300, 84, 42); g.fillStyle = '#FF5A5F'; g.fill(); g.fillStyle = '#FFFFFF'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.fillText('RÉSERVÉ', 710, 1113); g.globalAlpha = 1; });
}
function drawHotelCU(g, t, u, t0) { // page d'accueil d'un hôtel : aucune réservation
  phoneFrame(g, t, u, g => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = '#2E5A7A'; g.fillRect(0, 218, W, 520);
    g.fillStyle = '#F2C66D'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g.fillRect(380 + i * 70, 380 + j * 80, 40, 50); rrect(g, 340, 340, 400, 400, 10); g.lineWidth = 10; g.strokeStyle = PAL.line; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.font = '800 64px Poppins'; g.fillText('HÔTEL BELLEVUE', 540, 290);
    g.fillStyle = PAL.line; g.font = '800 64px Poppins'; g.fillText('Bienvenue !', 540, 830); g.font = '600 40px Poppins'; g.fillStyle = '#6B7385'; g.fillText('Découvrez nos chambres', 540, 900);
    rrect(g, 240, 980, 600, 110, 55); g.fillStyle = '#4C7A5C'; g.fill(); g.fillStyle = '#FFFFFF'; g.font = '800 46px Poppins'; g.fillText('Réserver maintenant', 540, 1036);
    const a = clamp((t - t0 - .5) / .15, 0, 1); g.globalAlpha = a; g.fillStyle = PAL.red; g.font = '800 44px Poppins'; g.fillText('Mes réservations : 0', 540, 1170); g.globalAlpha = 1; });
}
function drawHotelBubble(g, x, y, t, t0, t1) { if (t < t0 || t > t1) return; const a = easeOut(clamp((t - t0) / .18, 0, 1)) * (1 - clamp((t - t1 + .2) / .2, 0, 1));
  g.save(); g.translate(x, y - 20 * a); g.scale(a, a); circle(g, 0, 0, 78, '#FFFFFF', 8); rrect(g, -38, -40, 76, 84, 6); fillOut(g, '#7FA8C9', 6); g.fillStyle = '#F2C66D'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.fillRect(-28 + i * 22, -30 + j * 26, 14, 16);
  g.fillStyle = PAL.line; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 0, 30); g.restore(); }
function drawSweat(g, x, y, t, t0, t1) { if (t < t0 || t > t1) return; const u = ((t - t0) % 1.1) / 1.1; g.save(); g.translate(x, y + u * 70); g.globalAlpha = 1 - u * .6; g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(14, -6, 16, 8, 0, 14); g.bezierCurveTo(-16, 8, -14, -6, 0, -26); fillOut(g, '#A9D8F2', 5); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-4, 2, 3, 6, 0, 0, 6.3); g.fill(); g.restore(); }
function drawBowl(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-60, -10); g.quadraticCurveTo(0, 70, 60, -10); g.closePath(); fillOut(g, '#F2EEE6', 7); g.beginPath(); g.ellipse(0, -10, 60, 14, 0, 0, 6.3); fillOut(g, '#E9B35A', 6); g.fillStyle = '#D9822B'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 18, -12, 9, 4, .3 * i, 0, 6.3); g.fill(); } g.restore(); }
function drawFork(g, x, y, rot, s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rrect(g, -6, -10, 12, 90, 5); fillOut(g, '#C9CFD8', 5); rrect(g, -16, -60, 32, 54, 6); fillOut(g, '#C9CFD8', 5); g.fillStyle = PAL.line; for (const dx of [-7, 0, 7]) g.fillRect(dx - 2, -62, 4, 30); g.fillStyle = '#E9B35A'; g.beginPath(); g.ellipse(0, -56, 10, 6, 0, 0, 6.3); g.fill(); g.restore(); }
function drawDoorOpen(g, t, open) { // l'entrée : couloir sombre + famille de 6 en silhouettes, battant qui s'ouvre vers la droite
  if (open <= 0) return; const x0 = 1420, y0 = 380, w = 250, h = 890;
  g.save(); rrect(g, x0, y0, w, h, 8); g.fillStyle = '#E3B878'; g.fill(); g.clip(); g.fillStyle = '#C99A5E'; g.fillRect(x0, y0 + h * .78, w, h * .22); const lg = g.createLinearGradient(x0, 0, x0 + w, 0); lg.addColorStop(0, 'rgba(255,240,200,.5)'); lg.addColorStop(1, 'rgba(120,80,40,.25)'); g.fillStyle = lg; g.fillRect(x0, y0, w, h);
  const fam = [[1465, 1.0, .0], [1560, .95, .1], [1440, .62, .25], [1505, .55, .35], [1600, .5, .3], [1635, .42, .45]];
  for (const [fx, sc, d] of fam) { const vis = clamp((open - .15 - d * .6) / .2, 0, 1); if (vis <= 0) continue; const bob = Math.sin(t * 3 + fx) * 4; g.save(); g.translate(fx, y0 + h + 10 + bob); g.scale(sc, sc); g.globalAlpha = vis;
    g.fillStyle = '#2A2F45'; g.beginPath(); g.arc(0, -560, 62, 0, 6.3); g.fill(); rrect(g, -78, -490, 156, 500, 60); g.fill(); g.fillStyle = 'rgba(255,236,190,.7)'; g.fillRect(-80, -490, 7, 470); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-18, -570, 7, 0, 6.3); g.arc(18, -570, 7, 0, 6.3); g.fill(); g.restore(); }
  g.restore();
  const lw = w * (1 - open * .82), skew = open * 70; g.beginPath(); g.moveTo(x0 + w - lw, y0 - skew * .5); g.lineTo(x0 + w, y0); g.lineTo(x0 + w, y0 + h); g.lineTo(x0 + w - lw, y0 + h + skew * .5); g.closePath(); fillOut(g, '#B7CADB', 8);
  circle(g, x0 + w - lw + 22, y0 + h * .78, 15, PAL.yellow, 5);
}
function drawEndText(g, t, t0) { const a = easeOut(clamp((t - t0) / .2, 0, 1)); if (a <= 0) return; const sc = 1 + .15 * (1 - a);
  g.save(); g.globalAlpha = a; g.translate(W / 2, 1500); g.scale(sc, sc); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '800 78px Poppins'; g.lineWidth = 20; g.strokeStyle = 'rgba(20,22,32,.95)';
  g.strokeText('IL MÉRITE DE', 0, -50); g.fillStyle = '#FFFFFF'; g.fillText('IL MÉRITE DE', 0, -50); g.strokeText('DORMIR OÙ ? 💀', 0, 50); g.fillStyle = PAL.yellow; g.fillText('DORMIR OÙ ? 💀', 0, 50); g.restore(); }
