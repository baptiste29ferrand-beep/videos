// renderer.js — « TOP 7 DES PHRASES QU'UN NARCISSIQUE DÉTESTE ENTENDRE » (2D) — window.renderAt(t)
const cv = document.getElementById('c'), QS = new URLSearchParams(location.search), SCALE = parseFloat(QS.get('scale') || '1');
cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE); const ctx = cv.getContext('2d');
const TM = window.TIMINGS.lines;
const START = { N0: .15, P7: 8.75, N7: 10.0, P6: 14.85, N6: 16.7, P5: 20.8, N5: 22.3, P4: 26.6, N4: 28.5, X3: 32.2, P3: 34.75, N3: 37.25, P2: 41.25, N2: 43.2, P1: 47.5, N1: 49.8 };
const WHO = id => id[0] === 'N' ? 'narr' : id[0] === 'P' ? 'elle' : 'lui';
const LINES = Object.keys(START).map(id => ({ id, who: WHO(id), s: START[id], e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
const L = Object.fromEntries(LINES.map(l => [l.id, l]));
const SEC = [{ n: 7, t: 8.3, txt: 'NON.' }, { n: 6, t: 14.4, txt: 'JE NE SUIS PAS D\'ACCORD AVEC TOI.' }, { n: 5, t: 20.35, txt: 'CE N\'EST PAS MA FAUTE.' }, { n: 4, t: 26.15, txt: 'JE N\'AI PAS À ME JUSTIFIER.' },
  { n: 3, t: 31.85, txt: 'JE ME SOUVIENS TRÈS BIEN DE CE QUI S\'EST PASSÉ.' }, { n: 2, t: 40.8, txt: 'TU NE ME PARLERAS PLUS COMME ÇA.' }, { n: 1, t: 47.0, txt: 'JE N\'AI PLUS BESOIN DE TON APPROBATION.' }];
const END = 58.2; window.DURATION = END;
const FLASH = { a: 33.7, b: 34.65 };                       // flashback : il l'a bien dit
const LEAVE = 49.6, SNAP = [50.6, 51.5, 52.4, 53.3];        // départ + fils qui cassent
window.TIMELINE = { END, LINES, SEC, FLASH, LEAVE, SNAP };
const ss2 = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pulse = (t, a, d) => t > a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0;
const secAt = t => { let s = null; for (const x of SEC) if (t >= x.t) s = x; return s; };
function talk(who, t) { for (const l of LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function visOf(v, t) { if (v < .08) return VIS.rest; const k = Math.sin(t * 23) * .5 + .5; return { open: Math.min(1, v * .95), wide: .9 + .3 * k, round: .35 * (1 - k), teeth: .4, press: 0 }; }
const fakeVis = (t, a = 1) => ({ open: (.25 + .35 * Math.abs(Math.sin(t * 11))) * a * (Math.sin(t * 2.7) > -.5 ? 1 : .1), wide: 1, round: .2, teeth: .5, press: 0 });
function F(name, over) { return Object.assign({}, EMO[name], over || {}); }
function mixC(a, b, k) { k = clamp(k, 0, 1); const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return `rgb(${Math.round(lerp(pa >> 16, pb >> 16, k))},${Math.round(lerp(pa >> 8 & 255, pb >> 8 & 255, k))},${Math.round(lerp(pa & 255, pb & 255, k))})`; }
// ---------- deux personnages adultes ----------
const LUI = Object.assign({}, CH.max, { top: '#5A1E24', topSh: '#43161B', bot: '#23252C', botSh: '#191B21', hair: '#2A1D18', hairSh: '#1C1310', skin: '#D9A088', skinSh: '#C2876F', iris: '#2A1D18' });
const ELLE = Object.assign({}, CH.lea, { top: '#2E5C8A', topSh: '#244A70', bot: '#1F2636', botSh: '#171C28', hair: '#3A2418', hairSh: '#2A1A11', iris: '#3A5A7A' });
function chr(c, x, y, s, o) { return Object.assign({ x, y, s, c, face: F('neutral'), vis: VIS.rest, look: { x: 0, y: 0 }, blink: 0, tiltHead: 0, headX: 0, headY: 0, lean: 0, sway: 0, breath: 0, arms: { L: [-110, 10], R: [110, 10] }, grip: { L: 0, R: 0 } }, o); }
// ---------- décor unique (éclairage variable) ----------
function room(g, t, mood) {  // mood : {red, blue, gold, dark}
  const base = mixC(mixC('#1A1C26', '#2A0E12', mood.red), '#3A2C14', mood.gold);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, base); gr.addColorStop(1, '#07080C'); g.fillStyle = gr; g.fillRect(-600, -600, W + 1200, H + 1200);
  // fenêtre nocturne
  g.save(); rrect(g, 640, 300, 300, 520, 8); g.fillStyle = mixC('#0D1424', '#2A2010', mood.gold); g.fill(); g.lineWidth = 14; g.strokeStyle = '#0A0B10'; g.stroke(); g.beginPath(); g.moveTo(790, 300); g.lineTo(790, 820); g.moveTo(640, 560); g.lineTo(940, 560); g.stroke();
  for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,220,150,${.25 + .2 * hash(i)})`; g.fillRect(660 + hash(i) * 260, 600 + hash(i + 4) * 200, 10, 14); } g.restore();
  // cadre / miroir au mur
  g.save(); rrect(g, 140, 330, 260, 360, 10); g.fillStyle = '#12141C'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#5A4A30'; g.stroke(); g.restore();
  // lampe suspendue
  g.strokeStyle = '#0A0B10'; g.lineWidth = 6; g.beginPath(); g.moveTo(540, -200); g.lineTo(540, 230); g.stroke(); g.beginPath(); g.moveTo(470, 300); g.lineTo(610, 300); g.lineTo(570, 230); g.lineTo(510, 230); g.closePath(); g.fillStyle = '#1C1E26'; g.fill();
  const lg = g.createRadialGradient(540, 320, 10, 540, 700, 900); lg.addColorStop(0, `rgba(255,${200 - 120 * mood.red},${150 - 100 * mood.red},${.35 - .2 * mood.dark})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(-600, -600, W + 1200, H + 1200);
  // sol
  g.fillStyle = '#0B0C12'; g.fillRect(-600, 1460, W + 1200, 900); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(-600, 1460, W + 1200, 6);
  // éclairages de côté : rouge (pression) à gauche, bleu (calme) à droite
  const rl = g.createRadialGradient(150, 900, 50, 150, 900, 800); rl.addColorStop(0, `rgba(200,30,40,${.45 * mood.red})`); rl.addColorStop(1, 'rgba(200,30,40,0)'); g.fillStyle = rl; g.fillRect(-600, -600, W + 1200, H + 1200);
  const bl = g.createRadialGradient(930, 900, 50, 930, 900, 800); bl.addColorStop(0, `rgba(60,140,255,${.4 * mood.blue})`); bl.addColorStop(1, 'rgba(60,140,255,0)'); g.fillStyle = bl; g.fillRect(-600, -600, W + 1200, H + 1200);
}
function shadowOf(g, S, a, sc = 1.6) { // ombre menaçante projetée au mur
  g.save(); g.globalAlpha = a; g.filter = 'blur(6px)'; const c = Object.assign({}, S.c, { skin: '#000', skinSh: '#000', hair: '#000', hairSh: '#000', top: '#000', topSh: '#000', bot: '#000', botSh: '#000', shoe: '#000', iris: '#000' });
  drawCharacter(g, 'max', Object.assign({}, S, { c, x: S.x + 120, y: S.y - 120, s: S.s * sc, face: F('angry'), vis: VIS.rest })); g.filter = 'none'; g.restore();
}
// ---------- métaphores ----------
function chain(g, t, x0, y0, x1, y1, broken, k) {
  const n = 16; for (let i = 0; i < n; i++) { const u = i / (n - 1); let x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 60;
    if (broken > 0) { const d = (u - .5); x += d * broken * 500 + Math.sin(i * 3) * broken * 60; y += broken * broken * 600 * (.5 + hash(i) * .5); }
    g.save(); g.translate(x, y); g.rotate(i % 2 ? Math.PI / 2 : 0); g.globalAlpha = k; g.beginPath(); g.ellipse(0, 0, 26, 15, 0, 0, 7); g.lineWidth = 9; g.strokeStyle = '#6C6E78'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#B8BAC6'; g.stroke(); g.restore(); }
}
function bubble(g, x, y, txt, a, sc) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.font = '800 44px Poppins'; const w = g.measureText(txt).width + 60;
  rrect(g, -w / 2, -50, w, 100, 40); g.fillStyle = '#3A0E14'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#E0404A'; g.stroke(); g.beginPath(); g.moveTo(-20, 48); g.lineTo(-40, 85); g.lineTo(10, 48); g.fillStyle = '#3A0E14'; g.fill();
  g.fillStyle = '#FFDADA'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2); g.restore(); }
function cracks(g, k, cx, cy) { if (k <= 0) return; g.save(); g.strokeStyle = 'rgba(230,240,255,.85)'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + hash(i) * .3; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); const Lg = (200 + hash(i + 7) * 700) * k; for (let d = 0; d < Lg; d += 40) { x += Math.cos(a + (hash(i * 9 + d) - .5) * .6) * 40; y += Math.sin(a + (hash(i * 5 + d) - .5) * .6) * 40; g.lineTo(x, y); } g.stroke(); } g.restore(); }
function strings(g, t, S, cut) {  // fils de marionnette (attachés aux poignets et à la tête)
  const pts = [[S.x - 120 * S.s, S.y - 300 * S.s], [S.x + 120 * S.s, S.y - 300 * S.s], [S.x, S.y - 620 * S.s], [S.x - 60 * S.s, S.y - 380 * S.s]];
  pts.forEach(([x, y], i) => { const c = cut[i]; g.save(); g.strokeStyle = 'rgba(230,230,240,.85)'; g.lineWidth = 3; g.shadowColor = '#fff'; g.shadowBlur = 8;
    if (c <= 0) { g.beginPath(); g.moveTo(x + Math.sin(t * 2 + i) * 8, -400); g.lineTo(x, y); g.stroke(); }
    else { const up = y - 300 - c * 400; g.beginPath(); g.moveTo(x, -400); g.lineTo(x + Math.sin(i) * 30 * c, up); g.stroke(); g.globalAlpha = 1 - c; g.beginPath(); g.moveTo(x, y - 40 * c); g.quadraticCurveTo(x + 40 * c, y - 120 + 200 * c, x + 60 * c, y - 200 + 380 * c); g.stroke(); }
    g.restore(); });
  // barre de contrôle (main du manipulateur au-dessus)
  if (cut[0] < 1) { g.save(); g.globalAlpha = 1 - Math.min(...cut); g.fillStyle = '#2A1A10'; g.translate(S.x, -400); g.rotate(Math.sin(t * 2) * .06); g.fillRect(-180, -14, 360, 28); g.fillRect(-14, -120, 28, 240); g.restore(); }
}
function barrier(g, t, k, x) { if (k <= 0) return; g.save(); const gr = g.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, 'rgba(80,170,255,0)'); gr.addColorStop(.5, `rgba(160,220,255,${.85 * k})`); gr.addColorStop(1, 'rgba(80,170,255,0)'); g.fillStyle = gr; g.fillRect(x - 60, 1500 - 1400 * k, 120, 1400 * k);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const y = 1500 - ((t * 300 + i * 160) % 1400) * k; g.fillStyle = `rgba(200,240,255,${.5 * k})`; g.fillRect(x - 3, y, 6, 60); } g.restore(); }
// ---------- scènes ----------
function mood(t) { if (t > LEAVE) { const k = ss2(LEAVE, LEAVE + 4, t); return { red: .8 * (1 - k), blue: .7 * (1 - k), gold: k, dark: 0 }; } const s = secAt(t); const n = s ? s.n : 8; return { red: .55 + (8 - n) * .05, blue: .6, gold: 0, dark: 0 }; }
function scene(g, t) {
  const s = secAt(t), n = s ? s.n : 8, u = s ? t - s.t : t; const m = mood(t);
  const vL = talk('lui', t), vE = talk('elle', t);
  // positions de base
  let lx = 330, ex = 760, ly = 1520, ey = 1520, sc = 1.05;
  let lui = chr(LUI, lx, ly, sc, { flip: false, face: F('stare'), look: { x: .7, y: 0 }, blink: blinkAt(t, 1), breath: Math.sin(t * 2) * 1.2, t, vis: visOf(vL, t) });
  let elle = chr(ELLE, ex, ey, sc * .95, { face: F('neutral', { curve: 0, lid: .12 }), look: { x: -.7, y: 0 }, blink: blinkAt(t, 3), breath: Math.sin(t * 1.6) * 1.2, t, vis: visOf(vE, t) });
  let cam = { x: 540, y: 960, z: 1, r: 0 }; let shadowA = 0, after = [];
  if (n === 8) {                         // ACCROCHE : il domine, elle reste calme
    const loom = ss2(.2, 2.5, t);
    lui = Object.assign(lui, { x: lx + 80 * loom, face: F('angry'), vis: fakeVis(t), lean: .08 * loom, arms: { L: [-110, 10], R: [200 + 20 * Math.sin(t * 6), -260] } });
    elle.face = F('neutral', { curve: 0, lid: .15, bL: -.05, bR: -.05 }); shadowA = .55 * loom;
    cam = { x: 560, y: 1000 - 120 * ss2(0, 7, t), z: 1 + .35 * ss2(0, 7, t), r: 0 };
    if (t > 4.6) cam = { x: 700, y: 800, z: 1.6 + .1 * (t - 4.6) / 3, r: 0 };     // gros plan : elle le regarde droit dans les yeux
  } else if (n === 7) {                  // NON
    const no = u > .45;
    lui = Object.assign(lui, { face: no ? (u > 1.3 ? F('angry', { curve: -.5 }) : F('confused')) : F('neutral', { curve: .75 }), vis: no ? VIS.rest : fakeVis(t, .7), arms: { L: [-110, 10], R: no ? [110, 10] : [220, -120] } });
    elle = Object.assign(elle, { tiltHead: no ? Math.sin((u - .45) * 14) * .08 * Math.max(0, 1 - (u - .45) * 1.5) : 0 });
    after.push(g2 => { if (!no || u < 1.3) { g2.save(); g2.translate(560 + 40 * Math.sin(t), 1080); g2.rotate(-.2); rrect(g2, -60, -80, 120, 160, 8); g2.fillStyle = '#E8E4D8'; g2.fill(); g2.fillStyle = '#888'; for (let i = 0; i < 5; i++) g2.fillRect(-40, -55 + i * 25, 80, 6); g2.restore(); } });
    cam = u < 1.3 ? { x: 540, y: 1000, z: 1.05, r: 0 } : u < 2.6 ? { x: 330, y: 920, z: 2.0, r: 0 } : { x: 560, y: 980, z: 1.12, r: 0 };
  } else if (n === 6) {                  // PAS D'ACCORD + miroir déformé
    lui = Object.assign(lui, { face: u > 1.9 ? F('angry', { lid: .3 }) : F('stare', { curve: .2 }), vis: u < .4 ? fakeVis(t) : visOf(vL, t), arms: { L: [-110, 10], R: [240, -330 + 20 * Math.sin(t * 7)] }, lean: .05 });
    cam = u < 2.2 ? { x: 560, y: 980, z: 1.1, r: 0 } : { x: 330, y: 905, z: 2.6 + .3 * ss2(2.2, 5.5, u), r: 0 };   // zoom sur son regard contrarié
    after.push(g2 => { // reflet déformé dans le miroir
      g2.save(); rrect(g2, 140, 330, 260, 360, 10); g2.clip(); g2.translate(270, 700); for (let k = 0; k < 6; k++) { g2.save(); g2.beginPath(); g2.rect(-130, -400 + k * 60, 260, 60); g2.clip(); g2.translate(Math.sin(t * 3 + k) * 22, 0); g2.scale(1 + .15 * Math.sin(t * 2 + k), 1);
        drawCharacter(g2, 'max', Object.assign({}, lui, { x: 0, y: 260, s: .55, face: F('angry', { eye: 1.3 }), arms: { L: [-110, 10], R: [110, 10] } })); g2.restore(); }
      g2.fillStyle = 'rgba(150,20,30,.3)'; g2.fillRect(-130, -400, 260, 400); g2.restore(); });
  } else if (n === 5) {                  // PAS MA FAUTE + chaîne qui se brise
    const br = ss2(L.N5.s + .3, L.N5.s + 1.0, t);
    lui = Object.assign(lui, { face: F('angry'), vis: u < .4 ? fakeVis(t) : VIS.rest, arms: { L: [-110, 10], R: [250, -220] }, lean: .08 });
    elle = Object.assign(elle, { face: br > 0 ? F('neutral', { curve: .15, lid: .1 }) : F('stare', { curve: -.1 }), headY: -4 * br });
    after.push(g2 => { chain(g2, t, 520, 1000, ex - 60, 1180, br, 1 - ss2(.6, 1, br)); chain(g2, t, ex - 140, 1250, ex + 160, 1230, br * 1.1, 1 - ss2(.6, 1, br));
      if (br > 0 && br < .7) { g2.save(); g2.globalCompositeOperation = 'lighter'; const r = g2.createRadialGradient(ex, 1150, 10, ex, 1150, 300); r.addColorStop(0, `rgba(160,210,255,${.6 * (1 - br)})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = r; g2.fillRect(0, 0, W, H); g2.restore(); } });
    cam = u < 2.6 ? { x: 600, y: 1080, z: 1.15, r: 0 } : { x: 680, y: 1120, z: 1.25 + .1 * (u - 2.6) / 3, r: 0 };
  } else if (n === 4) {                  // PAS À ME JUSTIFIER + bulles qui disparaissent
    const Q = ['POURQUOI ?', 'TU ÉTAIS OÙ ?', 'EXPLIQUE-TOI !', 'C\'EST TOUJOURS TOI !', 'TU MENS ?', 'ET HIER ALORS ?', 'RÉPONDS !'];
    lui = Object.assign(lui, { face: F('angry'), vis: fakeVis(t, u < 2.4 ? 1 : .2), arms: { L: [-200, -120 + 30 * Math.sin(t * 8)], R: [230, -200 + 30 * Math.sin(t * 9)] } });
    after.push(g2 => { Q.forEach((q, i) => { const app = .1 + i * .25, gone = L.N4.s - s.t + .2 + i * .35; const a = ss2(app, app + .15, u) * (1 - ss2(gone, gone + .35, u)); const pos = [[620, 760], [880, 900], [600, 1040], [860, 700], [640, 1180], [900, 1120], [560, 900]][i];
      bubble(g2, pos[0] + Math.sin(t * 3 + i) * 10, pos[1], q, a, .9 + .1 * ss2(app, app + .15, u) - .3 * ss2(gone, gone + .35, u)); }); });
    elle = Object.assign(elle, { face: F('neutral', { curve: u > 3.5 ? .2 : 0, lid: .2 }), look: { x: u > 3 ? 0 : -.6, y: 0 } });
    cam = u < 2.4 ? { x: 700, y: 900, z: 1.25, r: 0 } : { x: 720, y: 980, z: 1.4, r: 0 };
  } else if (n === 3) {                  // JAMAIS DIT ÇA + flashback + verre fissuré
    const fb = t > FLASH.a && t < FLASH.b;
    lui = Object.assign(lui, { face: fb ? F('angry', { curve: -.2 }) : F('justify', { bL: .4, bR: .4 }), vis: fb ? fakeVis(t) : visOf(vL, t), arms: { L: [-110, 10], R: fb ? [230, -230] : [150, -260] } });
    elle = Object.assign(elle, { face: t > L.P3.s ? F('neutral', { curve: 0, lid: .15, bL: -.1, bR: -.1 }) : F('confused') });
    cam = t < FLASH.a ? { x: 330, y: 920, z: 2.0, r: 0 } : fb ? { x: 540, y: 960, z: 1.15, r: .02 } : t < L.N3.s ? { x: 760, y: 935, z: 2.0, r: 0 } : { x: 560, y: 960, z: 1.05 + .06 * (t - L.N3.s) / 3, r: 0 };
    after.push(g2 => { if (t > L.N3.s) cracks(g2, ss2(L.N3.s + .2, L.N3.s + .5, t), 300, 700); });
    if (fb) after.push(g2 => { g2.save(); g2.globalCompositeOperation = 'saturation'; g2.fillStyle = 'rgba(128,128,128,.9)'; g2.fillRect(-600, -600, W + 1200, H + 1200); g2.restore(); g2.fillStyle = 'rgba(120,90,40,.25)'; g2.fillRect(-600, -600, W + 1200, H + 1200); });
  } else if (n === 2) {                  // LIMITE + barrière lumineuse
    const stand = ss2(L.P2.s - .3, L.P2.s + .3, t), bar = ss2(L.P2.e - .1, L.P2.e + .6, t);
    lui = Object.assign(lui, { face: F('angry', { eye: 1.1, lid: .1 }), vis: fakeVis(t, bar > .5 ? .3 : 1.2), x: lx + 40 * (1 - bar) + Math.sin(t * 30) * 4 * (1 - bar), arms: { L: [-230, -260 + 40 * Math.sin(t * 9)], R: [240, -280 + 40 * Math.sin(t * 8)] }, lean: .1 * (1 - bar) - .05 * bar });
    if (bar > .6) lui.face = F('shock', { curve: -.3 });
    elle = Object.assign(elle, { face: F('neutral', { curve: 0, lid: .15, bL: -.1, bR: -.1 }), arms: { L: [-110, 10], R: stand > .5 ? [-150, -260] : [110, 10] }, y: ey - 10 * stand });
    after.push(g2 => barrier(g2, t, bar, 560));
    cam = t < L.P2.s - .2 ? { x: 340, y: 925, z: 1.8, r: Math.sin(t * 20) * .008 } : t < L.N2.s ? { x: 760, y: 935, z: 1.8, r: 0 } : { x: 545, y: 980, z: 1.05, r: 0 };
  } else {                               // N°1 : approbation, fils de marionnette, départ vers la lumière
    const turn = ss2(L.P1.e, L.P1.e + .4, t), walk = clamp((t - LEAVE) / 6, 0, 1);
    const cut = SNAP.map(a => ss2(a, a + .5, t));
    lui = Object.assign(lui, { face: t < L.P1.s ? F('hurt', { tear: .2 }) : t < LEAVE + 2 ? F('confused') : F('regret', { tear: 0 }), vis: t < L.P1.s ? fakeVis(t, .8) : VIS.rest, arms: { L: [-200, -220], R: [200, -220] }, lean: -.05 });
    elle = Object.assign(elle, { flip: turn > .5, x: ex + walk * 420, y: ey - walk * 60, s: sc * .95 * (1 - walk * .35), look: { x: turn > .5 ? .5 : -.6, y: 0 }, face: F('neutral', { curve: .35 * turn, lid: .1 }), sway: Math.sin(walk * 30) * 6 * (walk > 0 && walk < 1 ? 1 : 0) });
    after.push(g2 => strings(g2, t, elle, cut));
    after.push(g2 => { // obscurité autour de lui, lumière dorée devant elle
      const k = ss2(LEAVE, LEAVE + 3, t); g2.save(); const r = g2.createRadialGradient(lui.x, 1100, 100, lui.x, 1100, 700); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(0,0,0,${.0})`); g2.fillStyle = `rgba(0,0,0,${.55 * k})`; g2.fillRect(-600, -600, 820, H + 1200);
      g2.globalCompositeOperation = 'lighter'; const gl = g2.createRadialGradient(1100, 900, 50, 1100, 900, 900); gl.addColorStop(0, `rgba(255,200,110,${.6 * k})`); gl.addColorStop(1, 'rgba(255,170,60,0)'); g2.fillStyle = gl; g2.fillRect(-600, -600, W + 1200, H + 1200); g2.restore(); });
    cam = t < L.P1.s - .1 ? { x: 330, y: 925, z: 1.8, r: 0 } : t < LEAVE ? { x: 760, y: 935, z: 1.75, r: 0 } : { x: 560 + 120 * walk, y: 900, z: 1.0 + .05 * walk, r: 0 };
  }
  // dessin
  g.save(); applyCam(g, cam); room(g, t, m);
  if (shadowA > 0) shadowOf(g, lui, shadowA);
  drawCharacter(g, 'max', lui); drawCharacter(g, 'lea', elle);
  after.forEach(f => f(g)); g.restore();
}

// ---------- calques : compte à rebours, numéro, phrase géante, sous-titres ----------
function countdown(g, t) { const s = secAt(t); if (!s) return; for (let i = 7; i >= 1; i--) { const x = 540 + (4 - i) * 92, on = i === s.n, done = i > s.n; g.save(); g.translate(x, 210); const sc = on ? 1 + .25 * pulse(t, s.t, .4) : .8; g.scale(sc, sc);
  g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fillStyle = on ? '#E0303A' : done ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.45)'; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.35)'; g.stroke();
  g.font = '900 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = done ? 'rgba(255,255,255,.4)' : '#fff'; g.fillText(i, 0, 3); g.restore(); } }
function bigNumber(g, t) { // carton d'impact « N°X »
  for (const s of SEC) { const u = t - s.t; if (u < 0 || u > .75) continue; const k = easeOut(u / .18), out = ss2(.5, .75, u);
    g.save(); g.fillStyle = `rgba(0,0,0,${.55 * (1 - out)})`; g.fillRect(0, 0, W, H); g.translate(540, 900); const sc = (2.2 - 1.2 * k) * (1 - .3 * out); g.scale(sc, sc); g.globalAlpha = 1 - out;
    g.font = '900 360px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText(s.n, 0, 0); g.fillStyle = '#E0303A'; g.fillText(s.n, 0, 0);
    g.font = '900 70px Poppins'; g.lineWidth = 12; g.strokeText('NUMÉRO', 0, -230); g.fillStyle = '#fff'; g.fillText('NUMÉRO', 0, -230); g.restore(); }
  if (t < 1.4) { const k = easeOut(t / .25); g.save(); g.translate(540, 560); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = 1 - ss2(1.0, 1.4, t); g.font = '900 300px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 26; g.strokeStyle = '#000'; g.strokeText('7', 0, 0); g.fillStyle = '#E0303A'; g.fillText('7', 0, 0); g.restore(); }
  if (t > 6.6 && t < 8.3) { const k = easeOut((t - 6.6) / .2); g.save(); g.translate(540, 560); g.scale(.6 + .4 * k, .6 + .4 * k); g.globalAlpha = 1 - ss2(8.0, 8.3, t); g.font = '900 120px Poppins'; g.textAlign = 'center'; g.lineWidth = 20; g.strokeStyle = '#000'; g.strokeText('TOP 7', 0, 0); g.fillStyle = '#E0303A'; g.fillText('TOP 7', 0, 0); g.restore(); }
}
function wrap(g, txt, maxW) { const ws = txt.split(' '), rows = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { rows.push(cur); cur = w; } else cur = tt; } rows.push(cur); return rows; }
function bigPhrase(g, t) { // la phrase, en très gros, quand elle est prononcée
  for (const s of SEC) { const l = L['P' + s.n]; if (t < l.s - .05 || t > s.t + 6 || (s.n === 1 && t > L.N1.s + 4.5) || (SEC.find(x => x.t > s.t) && t > SEC.find(x => x.t > s.t).t)) continue; const k = easeOut((t - l.s) / .2);
    g.save(); const size = s.txt.length < 8 ? 200 : s.txt.length < 26 ? 92 : 80; g.font = `900 ${size}px Poppins`; const rows = wrap(g, s.txt, 900); g.translate(540, 520 + (s.n === 1 && t > LEAVE ? -60 : 0)); g.scale(.7 + .3 * k, .7 + .3 * k);
    const glow = s.n === 1 ? '#FFD97A' : '#FFE14A'; rows.forEach((r, i) => { const y = (i - (rows.length - 1) / 2) * size * 1.08; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = '#000'; g.strokeText(r, 0, y); g.shadowColor = glow; g.shadowBlur = 30; g.fillStyle = glow; g.fillText(r, 0, y); g.shadowBlur = 0; });
    g.restore(); }
}
const KEYW = ['narcissique', 'manipulatrice', 'dernière', 'contrôle', 'non', 'justification', 'place', 'opinion', 'vérité', 'absolue', 'responsabilité', 'comportements', 'défendre', 'rond', 'jamais', 'souvenirs', 'douter', 'limite', 'respect', 'validation', 'emprise', 'disparaître', 'phrases'];
const CHUNKS = (() => { const C = []; for (const l of LINES) { if (l.who === 'elle') continue; let cur = []; const flush = () => { if (cur.length) { C.push({ l, words: cur, s: l.s + cur[0].s - .05 }); cur = []; } };
  l.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '), nx = l.words[i + 1]; if (cur.length >= 4 || (/[.,?!…]$/.test(w.raw) && txt.length > 6) || (nx && (txt + ' ' + nx.raw).length > 24)) flush(); }); flush(); }
  C.sort((a, b) => a.s - b.s); for (let i = 0; i < C.length; i++) { const n = C[i + 1], end = C[i].l.e + .2; C[i].e = n && n.s < end ? n.s : end; } return C; })();
function drawSubs(g, t) { if (t > L.N1.s + 4.5) return; const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return; const sc = .84 + .16 * easeOut(clamp((t - c.s) / .14, 0, 1));
  g.save(); g.translate(540, 1300); g.scale(sc, sc); g.font = '800 76px Poppins'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const parts = c.words.map(w => ({ txt: w.raw.toUpperCase(), k: KEYW.includes(w.w.toLowerCase().replace(/^(l'|d'|qu'|s'|n')/, '')), on: t >= c.l.s + w.s - .03 })); const sp = g.measureText(' ').width;
  const rows = [[]]; let wd = 0; parts.forEach(p => { const pw = g.measureText(p.txt).width; if (wd + pw > 880 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(p); wd += pw + sp; });
  const nR = Math.min(2, rows.length); rows.slice(0, 2).forEach((row, r) => { const RW = row.reduce((a, p) => a + g.measureText(p.txt).width, 0) + sp * (row.length - 1); let x = -RW / 2; const y = (r - (nR - 1) / 2) * 92;
    for (const p of row) { const w = g.measureText(p.txt).width; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(p.txt, x, y); g.fillStyle = c.l.who === 'lui' ? '#FF8A8A' : p.k ? '#FFE14A' : '#fff'; g.globalAlpha = p.on ? 1 : .5; g.fillText(p.txt, x, y); g.globalAlpha = 1; x += w + sp; } });
  g.restore(); }
function overlays(g, t) {
  // flashback : étiquette + grain
  if (t > FLASH.a && t < FLASH.b) { g.save(); g.font = '900 54px Poppins'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; rrect(g, 300, 330, 480, 90, 20); g.fill(); g.fillStyle = '#F4E2B8'; g.fillText('⏪ IL Y A 2 JOURS', 540, 395); g.restore();
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.06 * hash(i + Math.floor(t * 30))})`; g.fillRect(hash(i * 3 + Math.floor(t * 30)) * W, hash(i * 7 + Math.floor(t * 24)) * H, 3, 3); } }
  // éclair de changement de numéro
  for (const s of SEC) { const f = Math.max(0, 1 - Math.abs(t - s.t) / .08); if (f > 0) { g.fillStyle = `rgba(255,255,255,${.6 * f})`; g.fillRect(0, 0, W, H); } }
  // vignette
  const vg = g.createRadialGradient(540, 960, 520, 540, 960, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // fin : question + mention
  if (t > L.N1.s + 4.6) { const a = ss2(L.N1.s + 4.6, L.N1.s + 5.0, t); g.save(); g.globalAlpha = a; g.font = '600 30px Poppins'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Des phrases pour poser des limites,', 540, 1530); g.fillText('pas pour diagnostiquer quelqu\'un.', 540, 1572);
    g.font = '900 78px Poppins'; g.lineJoin = 'round'; ['COMBIEN DE CES PHRASES', 'AS-TU DÉJÀ EU DU MAL', 'À PRONONCER ?'].forEach((r, i) => { const y = 470 + i * 88; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(r, 540, y); g.fillStyle = i === 2 ? '#FFD97A' : '#fff'; g.fillText(r, 540, y); }); g.restore(); }
}
window.renderAt = function (t) {
  t = clamp(t, 0, END - 1e-4);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); scene(ctx, t); ctx.restore(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  overlays(ctx, t); countdown(ctx, t); bigPhrase(ctx, t); bigNumber(ctx, t); drawSubs(ctx, t); return true;
};
window.getShots = () => [{ id: 's0', t0: 0, t1: END }];
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
(async () => { try { await Promise.all([document.fonts.load('900 82px Poppins'), document.fonts.load('800 76px Poppins'), document.fonts.load('600 30px Poppins')]); } catch (e) { } window.READY = true; })();
