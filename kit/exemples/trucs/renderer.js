// renderer.js — « LES TRUCS QU'ON FAIT TOUS MAIS QU'ON N'AVOUE JAMAIS » — 43 s, boucle. window.renderAt(t)
const cv = document.getElementById('c'), QS = new URLSearchParams(location.search), SCALE = parseFloat(QS.get('scale') || '1');
cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE); const ctx = cv.getContext('2d');
const END = 43.0; window.DURATION = END;
const TM = window.TIMINGS.lines;
const START = { N01: .1, H02: 4.75, N03: 8.0, N04: 11.0, H05: 17.2, N06: 19.6, N07: 24.2, H08: 30.6, H09: 33.25, F10: 35.9, N11: 38.5 };
const WHO = { N01: 'narr', H02: 'hero', N03: 'narr', N04: 'narr', H05: 'hero', N06: 'narr', N07: 'narr', H08: 'hero', H09: 'hero', F10: 'friend', N11: 'narr' };
const LINES = Object.keys(START).map(id => ({ id, who: WHO[id], s: START[id], e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
const EV = { GUILTY: 2.6, SLEEP: 4.55, LATE: 7.55, FRIDGE: 10.75, OPEN1: 11.05, CLOSE1: 12.9, LATER5: 13.05, OPEN2: 13.75, CLOSE2: 15.75, SHOWER: 16.15, MEM: 16.6, WIN: 19.15, WALK: 23.75, EPIC: 24.05, REAL: 26.75, MSG: 30.15, NOTIF: 30.3, DAYS4: 32.25, FOUND: 33.05, BED2: 34.4, SEND1: 35.15, FRIEND: 35.55, SEND2: 38.55, BACK: 38.9, WINK: 41.9 };
window.TIMELINE = { END, LINES, EV };
const ss2 = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pulse = (t, a, d) => t > a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0;
function talk(who, t) { for (const l of LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function visOf(v, t) { if (v < .08) return VIS.rest; const k = Math.sin(t * 23) * .5 + .5; return { open: Math.min(1, v * .95), wide: .9 + .3 * k, round: .35 * (1 - k), teeth: .4, press: 0 }; }
function F(name, over) { return Object.assign({}, EMO[name], over || {}); }
function mixC(a, b, k) { k = clamp(k, 0, 1); const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return `rgb(${Math.round(lerp(pa >> 16, pb >> 16, k))},${Math.round(lerp(pa >> 8 & 255, pb >> 8 & 255, k))},${Math.round(lerp(pa & 255, pb & 255, k))})`; }
// ---------------- personnages ----------------
const HERO = Object.assign({}, CH.max, { top: '#4A6FA5', topSh: '#3B5C8C', bot: '#3A3F4A', botSh: '#2E323B', hair: '#5A3A28', hairSh: '#43291C' });
const HERO_PJ = Object.assign({}, HERO, { top: '#8C9DB5', topSh: '#7487A0' });
const HERO_SH = Object.assign({}, HERO, { top: HERO.skin, topSh: HERO.skinSh });
const FRIEND = Object.assign({}, CH.max, { top: '#C9653F', topSh: '#AE5232', hair: '#E6C66A', hairSh: '#C9A84E', skin: '#F6CDB2', skinSh: '#E5B394' });
function charS(c, x, y, s, o) { return Object.assign({ x, y, s, c, face: F('neutral'), vis: VIS.rest, look: { x: 0, y: 0 }, blink: 0, tiltHead: 0, headX: 0, headY: 0, lean: 0, sway: 0, breath: 0, arms: { L: [-110, 10], R: [110, 10] }, grip: { L: 0, R: 0 } }, o); }
function hero(t, c, x, y, s, o) { return charS(c, x, y, s, Object.assign({ vis: visOf(talk('hero', t), t), blink: blinkAt(t, 2), breath: Math.sin(t * 1.8) * 1.5, t }, o)); }
const bags = (g, c) => { g.save(); g.strokeStyle = 'rgba(110,70,140,.75)'; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * c.gap, -4 + c.ery + 10, c.erx + 4, .25, Math.PI - .25); g.stroke(); g.beginPath(); g.arc(s * c.gap, -4 + c.ery + 24, c.erx, .35, Math.PI - .35); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; } g.restore(); };
const headphones = (g, c) => { g.save(); g.lineWidth = 22; g.strokeStyle = '#1E2230'; g.beginPath(); g.arc(0, -20, c.hrx + 14, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); for (const s of [-1, 1]) { rrect(g, s * (c.hrx + 4) - 30, -40, 60, 100, 24); fillOut(g, '#E8423F', 8); } g.restore(); };
// ---------------- téléphone (composant unique) ----------------
function screen(g, t, st) {  // repère écran 600×1200 centré
  const bg = g.createLinearGradient(0, -600, 0, 600); bg.addColorStop(0, '#1C2340'); bg.addColorStop(1, '#0E1020'); g.fillStyle = bg; g.fillRect(-300, -600, 600, 1200);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const tx = (s, x, y, size, col, wt = 700) => { g.fillStyle = col; g.font = `${wt} ${size}px Poppins`; g.fillText(s, x, y); };
  if (st.mode === 'video' || st.mode === 'penguin' || st.mode === 'funny') {
    g.fillStyle = st.mode === 'penguin' ? '#BFE6FF' : '#FFE08A'; g.fillRect(-300, -380, 600, 600);
    if (st.mode === 'penguin') { g.fillStyle = '#F4FBFF'; g.fillRect(-300, 60, 600, 160); for (const [x, s, ph] of [[-110, 1, 0], [110, .9, 1.4]]) { const b = Math.abs(Math.sin(t * 4 + ph)) * 14; g.save(); g.translate(x, 40 - b); g.scale(s, s); g.beginPath(); g.ellipse(0, 0, 70, 105, 0, 0, 6.3); fillOut(g, '#1E2230', 7); g.beginPath(); g.ellipse(0, 18, 48, 80, 0, 0, 6.3); g.fillStyle = '#fff'; g.fill(); circle(g, -18, -50, 9, '#fff', 0); circle(g, 18, -50, 9, '#fff', 0); circle(g, -18, -50, 4, '#000', 0); circle(g, 18, -50, 4, '#000', 0); g.beginPath(); g.moveTo(-14, -30); g.lineTo(14, -30); g.lineTo(0, -14); g.closePath(); fillOut(g, '#F2A33A', 4); g.restore(); }
      const hb = .8 + .2 * Math.sin(t * 6); g.save(); g.translate(0, -230); g.scale(hb, hb); g.font = '90px sans-serif'; g.fillText('❤️', 0, 0); g.restore(); tx('Comment les pingouins', 0, 300, 34, '#fff'); tx('choisissent leur partenaire', 0, 345, 34, '#fff'); tx('Épisode 47/52', 0, 395, 26, '#9AA0B4', 500); }
    else { const lg = Math.abs(Math.sin(t * 9)); g.save(); g.translate(0, -60); g.rotate(.15 * Math.sin(t * 7)); circle(g, 0, 0, 130, '#FFC93C', 8); circle(g, -45, -30, 16, '#1E2230', 0); circle(g, 45, -30, 16, '#1E2230', 0); g.beginPath(); g.arc(0, 20, 70, 0, Math.PI); g.closePath(); fillOut(g, '#7A2030', 6); g.restore(); tx('😂😂😂', 0, 160, 60, '#000'); tx('MDR', 0, 300, 64, '#fff', 800); }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-260, 250, 520, 8); g.fillStyle = '#FF4A5A'; g.fillRect(-260, 250, 520 * ((t * .1) % 1), 8);
  }
  if (st.mode === 'notif' || st.mode === 'chat') {
    tx(st.clock || '18:24', 0, -540, 34, 'rgba(255,255,255,.75)', 600);
    if (st.mode === 'notif') { const y = lerp(-760, -400, easeOut(st.slide ?? 1)); rrect(g, -270, y - 70, 540, 150, 30); g.fillStyle = 'rgba(245,245,250,.96)'; g.fill(); circle(g, -205, y, 38, '#8A6AD8', 0); tx('L', -205, y, 34, '#fff'); g.textAlign = 'left'; tx('Léa', -150, y - 28, 30, '#1D1F26'); tx('Tu viens samedi ? 🎉', -150, y + 18, 30, '#3A3D48', 500); g.textAlign = 'center'; }
    else { rrect(g, -300, -600, 600, 130, 0); g.fillStyle = '#26304E'; g.fill(); tx('Léa', 0, -515, 34, '#fff'); rrect(g, -270, -380, 380, 110, 30); g.fillStyle = '#3A4466'; g.fill(); g.textAlign = 'left'; tx('Tu viens samedi ? 🎉', -245, -325, 30, '#fff', 500); g.textAlign = 'center'; tx('Vu · il y a 4 jours', 140, -235, 24, '#9AA0B4', 500); g.save(); g.globalAlpha = .6 + .4 * Math.sin(t * 8); rrect(g, -200, 380, 400, 90, 45); g.fillStyle = '#E8423F'; g.fill(); tx('RÉPONDRE', 0, 425, 32, '#fff'); g.restore(); }
  }
  if (st.sent) { const u = clamp(st.sent, 0, 1); rrect(g, -60, 320 - u * 80, 330, 90, 30); g.globalAlpha = 1 - Math.max(0, u - .7) * 3; g.fillStyle = '#3A8AF0'; g.fill(); g.textAlign = 'center'; tx('🎬 Vidéo ✓✓', 105, 365 - u * 80, 30, '#fff'); g.globalAlpha = 1; }
}
function phone(g, t, st, sc) { g.save(); g.scale(sc, sc); rrect(g, -330, -640, 660, 1280, 70); fillOut(g, '#15161C', 10); g.save(); rrect(g, -300, -600, 600, 1200, 46); g.clip(); screen(g, t, st); g.restore(); g.restore(); }
function phoneHand(t, st, glow) { return (g, rL, rR) => { g.save(); g.translate(rR.hx - 20, rR.hy - 70); g.rotate(-.12); if (glow) { const gl = g.createRadialGradient(0, 0, 10, 0, -40, 380); gl.addColorStop(0, 'rgba(140,190,255,.35)'); gl.addColorStop(1, 'rgba(140,190,255,0)'); g.fillStyle = gl; g.fillRect(-400, -500, 800, 800); } phone(g, t, st, .14); g.restore(); }; }
function phoneCU(g, t, st, bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.save(); g.translate(540, 900); const z = 1 + .04 * Math.sin(t); g.scale(z, z); phone(g, t, st, 1); for (const s of [-1, 1]) { g.save(); g.translate(s * 330, 380); g.rotate(s * -.5); rrect(g, -60, -40, 120, 240, 60); fillOut(g, '#E8B596', 9); g.restore(); } if (st.thumb) { g.save(); g.translate(110, 330 + 60 * (1 - st.thumb)); g.rotate(-.3); rrect(g, -42, 0, 84, 380, 42); fillOut(g, '#E8B596', 9); g.restore(); } g.restore(); }
// ---------------- décors ----------------
function bedroom(g, t, night) {
  g.fillStyle = night ? '#1C2240' : '#DCCFE8'; g.fillRect(-400, -400, 1900, 2800);
  rrect(g, 640, 260, 330, 440, 10); fillOut(g, night ? '#0E1430' : '#BFE0F4', 10); if (night) { circle(g, 860, 360, 40, '#F4EFC8', 0); for (let i = 0; i < 8; i++) circle(g, 680 + hash(i) * 260, 300 + hash(i + 3) * 340, 4, '#fff', 0); }
  g.fillStyle = night ? '#141830' : '#C8B9D8'; g.fillRect(-400, 1350, 1900, 1200);
  rrect(g, 60, 700, 960, 330, 40); fillOut(g, night ? '#3A2E52' : '#8A6AAE', 10);           // tête de lit
  rrect(g, 210, 860, 420, 170, 70); fillOut(g, night ? '#C8CEE0' : '#FFFFFF', 8);         // oreiller
  // table de nuit + réveil
  rrect(g, 760, 1080, 200, 260, 14); fillOut(g, night ? '#3E3456' : '#B08A64', 9);
}
function duvet(g, night) { g.beginPath(); g.moveTo(-60, 1260); g.quadraticCurveTo(300, 1150, 860, 1230); g.lineTo(1000, 1900); g.lineTo(-60, 1900); g.closePath(); fillOut(g, night ? '#4A5B8C' : '#F2C66D', 10); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 8; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40 + i * 180, 1300); g.lineTo(120 + i * 170, 1900); g.stroke(); } }
function clock(g, txt, x, y, sc, col) { g.save(); g.translate(x, y); g.scale(sc, sc); rrect(g, -150, -70, 300, 140, 24); fillOut(g, '#1E2230', 8); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 20; g.font = '700 84px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); g.restore(); }
function fridgeOpen(g, t, open) { // porte du frigo (cuisine : frigo x 60-390)
  if (open <= 0) return; g.save(); const gl = g.createRadialGradient(225, 650, 20, 225, 650, 520); gl.addColorStop(0, `rgba(230,245,255,${.75 * open})`); gl.addColorStop(1, 'rgba(230,245,255,0)'); g.fillStyle = gl; g.fillRect(-400, 100, 1200, 1200);
  rrect(g, 75, 180, 300, 980, 20); fillOut(g, '#F4FAFF', 8); for (const y of [430, 690, 940]) { g.fillStyle = '#C9D8E6'; g.fillRect(85, y, 280, 12); }
  rrect(g, 120, 620, 60, 70, 10); fillOut(g, '#F2C66D', 5); rrect(g, 250, 860, 50, 80, 8); fillOut(g, '#F4E06A', 5); g.beginPath(); g.arc(310, 425, 30, Math.PI, 0); fillOut(g, '#F4E06A', 5);
  // porte ouverte vers la gauche
  g.beginPath(); g.moveTo(60, 160); g.lineTo(60 - 300 * open, 220); g.lineTo(60 - 300 * open, 1140); g.lineTo(60, 1190); g.closePath(); fillOut(g, '#E9EEF2', 9); g.restore(); }
function bathroom(g, t) { g.fillStyle = '#BFE3E8'; g.fillRect(-400, -400, 1900, 2800); g.strokeStyle = '#9FCBD2'; g.lineWidth = 6; for (let x = -400; x < 1500; x += 120) { g.beginPath(); g.moveTo(x, -400); g.lineTo(x, 2400); g.stroke(); } for (let y = -400; y < 2400; y += 120) { g.beginPath(); g.moveTo(-400, y); g.lineTo(1500, y); g.stroke(); }
  g.save(); g.translate(540, 260); rrect(g, -20, -300, 40, 220, 10); fillOut(g, '#B8BEC8', 7); g.beginPath(); g.ellipse(0, -60, 90, 34, 0, 0, 6.3); fillOut(g, '#C8CED8', 7); g.restore(); }
function water(g, t) { g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 460 + hash(i) * 160 + (hash(i + 2) - .5) * 200 * ((((t * 1.6) + hash(i + 5)) % 1)), y = 230 + (((t * 1.6) + hash(i + 5)) % 1) * 1300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 40); g.stroke(); } g.restore();
  g.save(); for (let i = 0; i < 10; i++) { g.globalAlpha = .18; circle(g, 200 + hash(i) * 700 + Math.sin(t + i) * 30, 300 + hash(i + 7) * 900 - (t * 40 % 200), 90 + hash(i + 1) * 80, '#FFFFFF', 0); } g.restore(); }
function curtain(g, t) { g.save(); g.fillStyle = 'rgba(120,200,230,.85)'; g.beginPath(); g.moveTo(-60, 1080); for (let x = -60; x <= 1140; x += 60) g.lineTo(x, 1080 + Math.sin(x / 40 + t * 2) * 12); g.lineTo(1140, 2000); g.lineTo(-60, 2000); g.closePath(); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 9; g.stroke(); g.restore(); }
function street(g, t, cam, epic) {
  const sk = g.createLinearGradient(0, -400, 0, 1200); sk.addColorStop(0, mixC('#8EC5EA', '#3A1A12', epic)); sk.addColorStop(1, mixC('#F4E2C8', '#FF8A3A', epic)); g.fillStyle = sk; g.fillRect(-1200, -600, 4800, 1900);
  [[.6, '#AEB9CF', 520, 0], [.85, '#D8C6A6', 720, 7], [1, '#E2AE85', 880, 13]].forEach(([pf, col, hb, seed], li) => { g.save(); g.translate((cam.x - 1000) * (1 - pf), 0);
    for (let i = 0; i < 10; i++) { const x = -800 + i * 380 + hash(seed + i) * 60, w = 320 + hash(seed + i * 2) * 60, h = hb * .6 + hash(i + seed) * hb * .7, y = 1180 - h; rrect(g, x, y, w, h + 30, 6); fillOut(g, mixC(col, '#3A2A2A', epic * .6), li === 2 ? 8 : 0);
      for (let r = 0; r < h / 90 - 1; r++) for (let c = 0; c < 3; c++) { g.fillStyle = hash(i * 17 + r * 3 + c + seed) > .6 ? '#FFE7A8' : 'rgba(40,50,80,.5)'; g.fillRect(x + 40 + c * (w - 80) / 3, y + 40 + r * 90, (w - 80) / 3 - 26, 52); } }
    g.restore(); });
  g.fillStyle = mixC('#B8B2AA', '#5A3A2A', epic * .5); g.fillRect(-1200, 1180, 4800, 140); g.fillStyle = '#6E6E78'; g.fillRect(-1200, 1320, 4800, 900);
}
function explosions(g, t, a) { if (a <= 0) return; for (let i = 0; i < 4; i++) { const u = ((t - EV.EPIC) * .55 + i * .27) % 1, x = 300 + i * 420 + hash(i) * 100, y = 900 - u * 80, r = 120 + u * 320; g.save(); g.globalAlpha = a * (1 - u) * .9; const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, '#FFF2A8'); gr.addColorStop(.4, '#FF8A2A'); gr.addColorStop(1, 'rgba(200,40,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.restore(); } }
// ---------------- plans ----------------
function shotBed(g, t, o) {   // lit, la nuit (ouverture et fin de la boucle)
  const cam = { x: 540, y: 880, z: 1.38 + .03 * Math.sin(t * .7), r: 0 }; g.save(); applyCam(g, cam); bedroom(g, t, true);
  const guilty = o.guilty || 0, smile = o.smile || 0, laugh = o.laugh || 0;
  const S = hero(t, HERO_PJ, 470, 1330, 1.0, { face: smile > 0 ? F('neutral', { curve: .7 + .2 * smile, eye: .8, lid: .2, blush: .2 }) : laugh > 0 ? F('neutral', { curve: .9, mo: .45 * Math.abs(Math.sin(t * 9)), eye: .35 }) : guilty > 0 ? F('caught') : F('ready', { lid: .15 }), look: guilty > 0 || smile > 0 ? { x: 0, y: 0 } : { x: .3, y: .6 }, headY: guilty > 0 || smile > 0 ? 0 : 10, tiltHead: smile > 0 ? -.08 : laugh * .08 * Math.sin(t * 9), lean: -.06, arms: { L: [-40, -170], R: [80, -200] }, afterArms: phoneHand(t, o.st || { mode: 'video' }, true), blink: smile > .5 && smile < .7 ? 1 : blinkAt(t, 2) });
  draw(g, 'max', S); duvet(g, true); if (o.clock) clock(g, o.clock, 980, 1000, .6, '#FF5A5A'); g.restore();
  g.fillStyle = 'rgba(10,14,40,.25)'; g.fillRect(0, 0, W, H);
}
function draw(g, who, S) { drawCharacter(g, who, S); }
function shotSleep(g, t) { const late = t > EV.LATE; const cam = { x: 540, y: late ? 760 : 880, z: late ? 1.9 : 1.38, r: 0 }; g.save(); applyCam(g, cam); bedroom(g, t, true);
  draw(g, 'max', hero(t, HERO_PJ, 470, 1330, 1.0, { face: late ? F('stare', { eye: 1.25, lid: .25 }) : F('ready', { lid: .25 }), look: { x: .3, y: .6 }, headY: 10, lean: late ? .02 : -.06, arms: { L: [-40, -170], R: [80, -200] }, afterArms: phoneHand(t, { mode: late ? 'penguin' : 'video' }, true), afterHead: late ? bags : null, blink: late ? 0 : blinkAt(t, 2) }));
  duvet(g, true); clock(g, late ? '03:47' : '23:00', 860, 1020, .6, '#FF5A5A'); g.restore(); g.fillStyle = 'rgba(10,14,40,.25)'; g.fillRect(0, 0, W, H);
  { const t0 = late ? EV.LATE : EV.SLEEP; g.save(); g.translate(820, 520); g.globalAlpha = (late ? 1 : 1 - ss2(EV.SLEEP + 1.4, EV.SLEEP + 1.8, t)) * ss2(t0, t0 + .2, t); g.rotate(.1); clock(g, late ? '03:47' : '23:00', 0, 0, 1.3, late ? '#FF4040' : '#7FD8FF'); g.restore(); }
  if (false) { g.save(); g.translate(820, 520); g.rotate(.1); g.globalAlpha = ss2(EV.LATE, EV.LATE + .2, t); clock(g, '03:47', 0, 0, 1.3, '#FF4040'); g.restore(); } }
function shotFridge(g, t) { const o1 = ss2(EV.OPEN1, EV.OPEN1 + .3, t) * (1 - ss2(EV.CLOSE1, EV.CLOSE1 + .25, t)), o2 = ss2(EV.OPEN2, EV.OPEN2 + .3, t) * (1 - ss2(EV.CLOSE2, EV.CLOSE2 + .25, t)), op = Math.max(o1, o2);
  const cam = { x: 420, y: 820, z: 1.25, r: 0 }; g.save(); applyCam(g, cam); window.NIGHT = true; drawKitchen(g, t); fridgeOpen(g, t, op);
  const sad = t > EV.OPEN1 + 1.0, sigh = t > EV.CLOSE2 - .5;
  draw(g, 'max', hero(t, HERO, 560, 1180, 1.0, { face: sigh ? F('regret', { tear: 0, eye: .7, lid: .45 }) : sad ? F('stare') : F('ready', { bL: .4, bR: .4 }), look: op > .2 ? { x: -.9, y: .2 } : { x: 0, y: 0 }, headX: op > .2 ? -14 : 0, arms: op > .05 ? { L: [-200, -300], R: [110, 10] } : { L: [-110, 10], R: [110, 10] }, lean: sigh ? .05 : 0, breath: sigh ? Math.sin(t * 4) * 4 : 0 }));
  g.restore(); if (t > EV.LATER5 && t < EV.OPEN2) card(g, t, '5 MINUTES PLUS TARD…', EV.LATER5); }
function card(g, t, s, t0) { const a = ss2(t0, t0 + .12, t); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,20,30,.75)'; g.fillRect(0, 0, W, H); g.translate(540, 900); g.scale(.85 + .15 * easeOut(clamp((t - t0) / .2, 0, 1)), .85 + .15 * easeOut(clamp((t - t0) / .2, 0, 1))); g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(s, 0, 0); g.fillStyle = '#FFD629'; g.fillText(s, 0, 0); g.restore(); }
function shotShower(g, t) { const cam = { x: 540, y: 820, z: 1.35 + .1 * ss2(EV.WIN, EV.WIN + .3, t), r: 0 }; g.save(); applyCam(g, cam); bathroom(g, t);
  const arg = t > EV.MEM + .4 && t < EV.WIN, win = t > EV.WIN; const vH = talk('hero', t);
  draw(g, 'max', hero(t, HERO_SH, 540, 1250, 1.0, { face: win ? F('neutral', { curve: .95, eye: .7, lid: .25 }) : arg ? F('angry', { mo: .2 }) : t > EV.MEM ? F('stare') : F('neutral', { curve: .5, eye: .4 }), look: arg ? { x: .9, y: 0 } : win ? { x: 0, y: -.3 } : { x: 0, y: -.5 }, tiltHead: win ? -.12 : 0, headY: win ? -8 : 0,
    arms: win ? { L: [-150, -420], R: [150, -420] } : arg ? { L: [-110, 10], R: [240 + 30 * Math.sin(t * 14), -330] } : { L: [-60, -400 + 20 * Math.sin(t * 6)], R: [60, -400 + 20 * Math.cos(t * 6)] },
    afterHead: (gg, c) => { for (let i = 0; i < 7; i++) circle(gg, -80 + i * 26, -c.hry + 10 - Math.sin(i) * 14, 22 + 6 * Math.sin(t * 3 + i), '#FFFFFF', 5); } }));
  water(g, t); curtain(g, t); g.restore();
  if (t > EV.MEM && t < EV.WIN + .6) { const a = ss2(EV.MEM, EV.MEM + .25, t); g.save(); g.globalAlpha = a; g.translate(820, 470); g.scale(.7 + .3 * a, .7 + .3 * a); for (const [x, y, r] of [[-170, 190, 18], [-140, 140, 26]]) circle(g, x, y, r, '#fff', 6); g.beginPath(); g.ellipse(0, 0, 210, 150, 0, 0, 6.3); fillOut(g, '#FFFFFF', 8); g.font = '800 70px Poppins'; g.textAlign = 'center'; g.fillStyle = '#8A6AD8'; g.fillText('2023', 0, -40); g.font = '60px sans-serif'; g.fillText('😤🗯️', 0, 50); g.restore(); }
  if (win) { g.save(); g.globalAlpha = ss2(EV.WIN, EV.WIN + .2, t); g.font = '120px sans-serif'; g.textAlign = 'center'; g.fillText('🏆', 540, 330 + 10 * Math.sin(t * 6)); g.restore(); } }
function shotWalk(g, t) { const epic = t > EV.EPIC && t < EV.REAL ? ss2(EV.EPIC, EV.EPIC + .3, t) : 0, real = t > EV.REAL;
  const slow = epic > 0 ? .35 : 1, tw = EV.WALK + (t - EV.WALK) * slow; const cam = { x: 980 + (t - EV.WALK) * 40, y: 800 - 40 * epic, z: 1.15 + .15 * epic, r: -.03 * epic };
  g.save(); applyCam(g, cam); street(g, t, cam, epic); explosions(g, t, epic);
  const walk = Math.sin(tw * 7);
  draw(g, 'max', hero(t, HERO, 980 + (t - EV.WALK) * 40, 1180 + Math.abs(walk) * 8, .95, { face: epic > 0 ? F('neutral', { curve: .35, eye: .75, lid: .3, bL: -.2, bR: -.2 }) : real ? F('ready', { curve: .2 }) : F('ready'), look: epic > 0 ? { x: .4, y: 0 } : { x: 0, y: 0 }, headX: epic > 0 ? 12 : 0, lean: epic > 0 ? .04 : 0,
    arms: real ? { L: [-60, -170], R: [110 - walk * 10, 40] } : { L: [-110 + walk * 30, 10], R: [110 - walk * 30, 10] }, afterHead: headphones,
    afterArms: real ? (gg, rL, rR) => { gg.save(); gg.translate(rR.hx, rR.hy + 40); rrect(gg, -70, 0, 140, 170, 16); fillOut(gg, '#F4F4F2', 8); gg.fillStyle = '#E8423F'; gg.fillRect(-70, 40, 140, 26); gg.restore(); gg.save(); gg.translate(rL.hx + 30, rL.hy + 30); for (let i = 0; i < 4; i++) { circle(gg, -40 + (i % 2) * 70, (i > 1 ? 60 : 0), 38, '#FFFFFF', 7); circle(gg, -40 + (i % 2) * 70, (i > 1 ? 60 : 0), 12, '#D9D2C8', 0); } gg.restore(); } : null }));
  if (epic > 0) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const y = 500 + hash(i) * 700, x = cam.x - 600 + ((t * 300 + i * 120) % 1300); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 160, y + 10); g.stroke(); } }
  g.restore();
  if (epic > 0) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 230 * epic); g.fillRect(0, H - 230 * epic, W, 230 * epic); g.fillStyle = `rgba(255,140,40,${.12 * epic})`; g.fillRect(0, 0, W, H); }
  if (real && t < EV.REAL + .25) { g.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - EV.REAL) / .25)})`; g.fillRect(0, 0, W, H); } }
function shotMsg(g, t) { const days = t > EV.DAYS4, found = t > EV.FOUND; const cam = { x: 540, y: found ? 700 : 820, z: found ? 2.0 + .1 * Math.sin(t * 20) * pulse(t, EV.FOUND, .5) : 1.35, r: 0 };
  g.save(); applyCam(g, cam); g.fillStyle = '#E8D9C4'; g.fillRect(-400, -400, 1900, 2800); rrect(g, 80, 900, 920, 420, 60); fillOut(g, '#7A9A8A', 10);
  draw(g, 'max', hero(t, HERO, 540, 1300, 1.0, { face: found ? F('shock', { eye: 1.35, mo: .3 }) : F('ready', { curve: .3 }), look: { x: .2, y: .6 }, headY: found ? 0 : 10, arms: found ? { L: [-150, -420], R: [80, -200] } : { L: [-40, -170], R: [80, -200] }, afterArms: phoneHand(t, { mode: days ? 'chat' : 'notif', slide: ss2(EV.NOTIF, EV.NOTIF + .25, t) }, false) }));
  g.restore(); if (days && !found) card(g, t, '4 JOURS PLUS TARD…', EV.DAYS4); }
function shotFriendBed(g, t) { const cam = { x: 540, y: 880, z: 1.38, r: 0 }; g.save(); applyCam(g, cam); bedroom(g, t, true); const vF = talk('friend', t), laugh = t < EV.SEND2;
  draw(g, 'max', charS(FRIEND, 470, 1330, 1.0, { vis: visOf(vF, t), face: F('neutral', { curve: .9, mo: vF > .08 ? 0 : .35 * Math.abs(Math.sin(t * 9)), eye: .45 }), blink: blinkAt(t, 5), look: { x: .3, y: .6 }, headY: 8, tiltHead: .06 * Math.sin(t * 9), lean: -.06, arms: { L: [-40, -170], R: [80, -200] }, afterArms: phoneHand(t, { mode: 'funny', sent: t > EV.SEND2 ? (t - EV.SEND2) * 2 : 0 }, true) }));
  duvet(g, true); g.restore(); g.fillStyle = 'rgba(10,14,40,.25)'; g.fillRect(0, 0, W, H); }
// ---------------- montage ----------------
const CUTS = [
  [0, (g, t) => shotBed(g, t, { guilty: t > EV.GUILTY ? 1 : 0, clock: null, st: { mode: 'video' } })],
  [EV.SLEEP, shotSleep],
  [EV.LATE + .9, (g, t) => phoneCU(g, t, { mode: 'penguin' }, '#141830')],
  [EV.LATE + 2.2, shotSleep],
  [EV.FRIDGE, shotFridge],
  [EV.SHOWER, shotShower],
  [EV.WALK, shotWalk],
  [EV.MSG, shotMsg],
  [EV.BED2, (g, t) => shotBed(g, t, { laugh: 1, st: { mode: 'funny', sent: t > EV.SEND1 ? (t - EV.SEND1) * 2 : 0 } })],
  [EV.SEND1 + .1, (g, t) => phoneCU(g, t, { mode: 'funny', sent: (t - EV.SEND1) * 2, thumb: pulse(t, EV.SEND1, .3) }, '#141830')],
  [EV.FRIEND, shotFriendBed],
  [EV.BACK, (g, t) => shotBed(g, t, { smile: t > EV.WINK ? 1 : .6 * ss2(EV.BACK + 1.5, EV.BACK + 2, t), laugh: t < EV.BACK + 1.5 ? 1 : 0, st: { mode: 'funny', sent: 0 } })],
];
// ---------------- sous-titres ----------------
const KEYW = ['trois', 'même', 'personne.', 'dernière', 'dors.', 'expert', 'pingouins.', 'frigo', 'cinq', 'minutes,', 'pizza', 'magie.', 'raison', 'raison!', 'douche', '2023.', 'principal', 'film…', 'carrefour.', 'deux', 'minutes.', 'oh', 'non', 'tellement', 'toi', 'mêmes', 'trucs', 'vidéo'];
const CHUNKS = (() => { const C = []; for (const l of LINES) { let cur = []; const flush = () => { if (cur.length) { C.push({ l, words: cur, s: l.s + cur[0].s - .05 }); cur = []; } };
  l.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '), nx = l.words[i + 1]; if (cur.length >= 4 || (/[.,?!…]$/.test(w.raw) && txt.length > 7) || (nx && (txt + ' ' + nx.raw).length > 22)) flush(); }); flush(); }
  C.sort((a, b) => a.s - b.s); for (let i = 0; i < C.length; i++) { const n = C[i + 1], end = C[i].l.e + .2; C[i].e = n && n.s < end ? n.s : end; } return C; })();
function drawSubs(g, t) { const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return; const sc = .82 + .18 * easeOut(clamp((t - c.s) / .14, 0, 1));
  g.save(); g.translate(540, 1480); g.scale(sc, sc); g.font = '800 82px Poppins'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const parts = c.words.map(w => ({ txt: w.raw.toUpperCase(), k: KEYW.includes(w.raw.toLowerCase().replace(/[!?]$/, '')) || KEYW.includes(w.raw.toLowerCase()), on: t >= c.l.s + w.s - .03 })); const sp = g.measureText(' ').width;
  const rows = [[]]; let wd = 0; parts.forEach(p => { const pw = g.measureText(p.txt).width; if (wd + pw > 900 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(p); wd += pw + sp; });
  rows.slice(0, 2).forEach((row, r) => { const RW = row.reduce((a, p) => a + g.measureText(p.txt).width, 0) + sp * (row.length - 1); let x = -RW / 2; const y = (r - (rows.length - 1) / 2) * 98;
    for (const p of row) { const w = g.measureText(p.txt).width; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(p.txt, x, y); g.fillStyle = p.k ? '#FFD629' : '#fff'; g.globalAlpha = p.on ? 1 : .5; g.fillText(p.txt, x, y); g.globalAlpha = 1; x += w + sp; } });
  g.restore(); }
// ---------------- rendu ----------------
window.renderAt = function (t) {
  t = clamp(t, 0, END - 1e-4);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let ci = 0; for (let i = 0; i < CUTS.length; i++) if (t >= CUTS[i][0]) ci = i;
  ctx.save(); CUTS[ci][1](ctx, t); ctx.restore(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  // transitions éclair (zoom flash)
  for (const a of [EV.SLEEP, EV.LATE, EV.FRIDGE, EV.SHOWER, EV.WALK, EV.MSG, EV.BED2, EV.FRIEND, EV.BACK, EV.FOUND]) { const f = Math.max(0, 1 - Math.abs(t - a) / .12); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${.45 * f})`; ctx.fillRect(0, 0, W, H); } }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawSubs(ctx, t); return true;
};
window.getShots = () => CUTS.map((c, i) => ({ id: 's' + i, t0: c[0], t1: CUTS[i + 1] ? CUTS[i + 1][0] : END }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
(async () => { try { await Promise.all([document.fonts.load('800 82px Poppins'), document.fonts.load('700 84px Poppins')]); } catch (e) { } window.READY = true; })();
