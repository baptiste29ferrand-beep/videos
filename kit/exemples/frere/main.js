// TOP 7 DES SIGNES QUE TON MEILLEUR AMI EST DEVENU TON FRÈRE — rendu déterministe : window.renderAt(t)
import * as THREE from 'three';
import { buildCharacter } from './character.js';
import { toon, part, G } from './toon.js';
import { buildRoom } from './sets/nsets.js';
import { buildApartment } from './sets/apt.js';
import { buildBedroom, buildFridge, buildFeast, canvasTex } from './sets/props.js';
import { buildCar } from './sets/car.js';
import { buildLibrary, plate, can, fork, pizzaBox, burger, laptop, phone, bowlCut } from './sets/fprops.js';
import { buildChunks, drawOverlay } from './overlay.js';

const TL = window.TL, EV = TL.EV, L = TL.L;
const Q = new URLSearchParams(location.search); const SC = +(Q.get('scale') || 1);
const glc = document.getElementById('gl'), ovc = document.getElementById('ov'), og = ovc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(1080 * SC), Math.round(1920 * SC), false);
glc.style.width = '1080px'; glc.style.height = '1920px'; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .03, 200);
const hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.4); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe2b8, 1.5); key.position.set(2.5, 4, 3.5); scene.add(key);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const within = (t, a, b) => t >= a && t < b;
const secN = t => { let n = 8; for (const s of TL.SEC) if (t >= s.t) n = s.n; return n; };

// ---------- décors (réutilisés) ----------
const XA = 40, XL = -40, XB = -60, XC = 80;
const ROOM = buildRoom(scene);
ROOM.room.children.forEach(m => { if (!m.position) return; if ((Math.abs(m.position.x + .55) < .05 && Math.abs(m.position.z - .55) < .05) || (Math.abs(m.position.x - .35) < .05 && Math.abs(m.position.z + .75) < .05)) m.visible = false; });
const FEAST = buildFeast(ROOM.room, .5, .9); FEAST.plate.visible = false;
for (const [x, z, ry] of [[.15, .25, 0], [.85, .25, 0], [-.62, .9, Math.PI / 2], [1.62, .9, -Math.PI / 2]]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; ROOM.room.add(c); part(c, new THREE.BoxGeometry(.45, .06, .42), toon(0x7a4a2e), .006, [0, .46, 0]); part(c, new THREE.BoxGeometry(.45, .55, .05), toon(0x7a4a2e), .006, [0, .75, -.2]); }
for (const [x, z] of [[.15, .55], [.85, .55], [-.25, .9], [1.25, .9]]) part(ROOM.room, G.cyl(.16, .14, .02, 24), toon(0xf8f8f8), .005, [x, .82, z]);
const APT = buildApartment(scene); APT.A.position.x = XA; APT.U.tree.visible = false; if (APT.U.treeLight) APT.U.treeLight.intensity = 0;
const FR = buildFridge(APT.A, 2.6, 2.75); FR.g.rotation.y = Math.PI / 2;
const LIB = buildLibrary(scene, XL), BED = buildBedroom(scene, XB);
// rue de nuit + voiture (réutilisée)
const STREET = new THREE.Group(); STREET.position.x = XC; scene.add(STREET);
part(STREET, new THREE.BoxGeometry(30, .1, 30), toon(0x2a2c34), 0, [0, -.05, 0]);
for (let i = -3; i <= 3; i++) { const lp = new THREE.Group(); lp.position.set(i * 4, 0, -4); STREET.add(lp); part(lp, G.cyl(.05, .06, 3.2), toon(0x3a3c44), 0, [0, 1.6, 0]); part(lp, G.sphere(.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd890 }), 0, [0, 3.2, 0]); }
const neonT = canvasTex(512, 160, (q, w, h) => { q.fillStyle = '#140a1c'; q.fillRect(0, 0, w, h); q.shadowColor = '#ff3fa8'; q.shadowBlur = 24; q.fillStyle = '#ff6fc0'; q.font = '110px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BURGER 24/7', w / 2, h / 2 + 6); });
part(STREET, new THREE.BoxGeometry(9, 4, .3), toon(0x2a2030), 0, [0, 2, -6]); part(STREET, new THREE.PlaneGeometry(4, 1.25), new THREE.MeshBasicMaterial({ map: neonT }), 0, [0, 3.2, -5.84]);
for (let i = 0; i < 4; i++) part(STREET, new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ color: 0xffc870 }), 0, [-3 + i * 2, 1.3, -5.84]);
const neonL = new THREE.PointLight(0xff5fb0, 4, 9, 1.4); neonL.position.set(XC, 2.6, -3.5); scene.add(neonL);
const CAR = buildCar(); CAR.car.position.set(XC, 0, -1.6); CAR.car.rotation.y = Math.PI; STREET.add; scene.add(CAR.car);
for (const k of ['inWater', 'inSurf', 'shards', 'strap1', 'strap2', 'tongue', 'buckle', 'buckleBtn', 'crack']) if (CAR[k]) CAR[k].visible = false; CAR.jets.forEach(j => j.visible = false);
CAR.dashLight.intensity = 2.5; const carIn = new THREE.PointLight(0xffd0a0, 2.5, 3, 1.4); carIn.position.set(0, 1.4, .6); CAR.car.add(carIn);
// ---------- personnages (2 amis + figurants) ----------
const mk = (id, o) => { const c = buildCharacter(id, o); scene.add(c.root); return c; };
const HERO = mk('nico', { top: 0x3d6fd6, top2: 0x2f58ad, pants: 0x2b3756, hair: 0x5b3a22 });
const HERO_CUT = mk('nico', { top: 0x3d6fd6, top2: 0x2f58ad, pants: 0x2b3756, hair: 0x5b3a22, style: 'bald' }); bowlCut(HERO_CUT.R.head);
const HERO_PJ = mk('nico', { top: 0x8fb6e8, top2: 0x7aa0d4, pants: 0x8fb6e8, hair: 0x5b3a22 });
const POTE = mk('sam', {});
const POTE_PJ = mk('sam', { top: 0x6ab06a, top2: 0x5a985a, pants: 0x6ab06a });
const MAMIE = mk('mamie', {});
const TONTON = mk('vendeur', { top: 0xb3202a, top2: 0x8a1820 });
const CHARS = [HERO, HERO_CUT, HERO_PJ, POTE, POTE_PJ, MAMIE, TONTON];
const hand = (c, i) => c.R.arms[i].hand;
// accessoires
const PLATE = plate(); scene.add(PLATE); PLATE.position.set(XA - .95, .5, -.45); PLATE.scale.setScalar(1.4);
const FORK = fork(); hand(POTE, 1).add(FORK); FORK.position.set(0, -.02, .05); FORK.rotation.set(1.3, 0, 0);
const CAN = can(); hand(POTE, 0).add(CAN); CAN.position.set(0, -.07, .04);
const msgT = canvasTex(132, 276, (q, w, h) => { q.fillStyle = '#10131c'; q.fillRect(0, 0, w, h); q.fillStyle = '#2f7cf6'; q.beginPath(); q.roundRect(20, 150, 104, 54, 14); q.fill(); q.fillStyle = '#fff'; q.font = '15px Arial'; q.fillText('Ça va pas trop,', 28, 172); q.fillText('frérot.', 28, 192); });
const PH = phone(msgT); hand(HERO, 0).add(PH); PH.position.set(-.02, -.04, .08); PH.rotation.set(-.4, .3, 0);
const PHB = phone(); hand(HERO_PJ, 0).add(PHB); PHB.position.set(.02, -.03, .05); PHB.rotation.set(-.2, 0, 1.4);
const BURG = [burger(), burger()]; hand(HERO_PJ, 1).add(BURG[0]); hand(POTE_PJ, 0).add(BURG[1]); BURG.forEach(b => { b.position.set(0, -.04, .07); b.scale.setScalar(1.3); });
const LAP = laptop(); APT.A.add(LAP); LAP.position.set(-.85, .5, -.55); LAP.rotation.y = -Math.PI / 2;
const LAP2 = laptop(); LIB.U.table.add(LAP2); LAP2.position.set(.55, .79, -.15);
const PZ = [pizzaBox(), pizzaBox()]; PZ.forEach(p => scene.add(p));
const CHUNKS = buildChunks();

// ---------- parole -> bouche ----------
function talk(who, t) { for (const l of TL.LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function mouthOf(who, t, base = {}) { const v = talk(who, t); if (v < .06) return base; const k = Math.sin(t * 21) * .5 + .5; return { open: Math.min(1, v * 1.05), wide: .25 + .3 * k, smile: base.smile || 0 }; }
const laughM = (t, k = 1) => ({ open: (.45 + .35 * Math.abs(Math.sin(t * 13))) * k, wide: .5, smile: 1 });
const blinkAt = (t, k = 0) => ((t * .41 + k) % 1) < .03 ? .1 : 1;
const walkY = w => Math.abs(Math.sin(w)) * .02;
const SEAT = { y: .55, seated: 1 };
const base = (t, o) => Object.assign({ t, visible: true, breath: .015, blink: blinkAt(t), look: [0, 0], mouth: {}, armR: { f: .05, o: .12, e: .15 }, armL: { f: .05, o: .12, e: .15 } }, o);
// trajets
const path = (pts, u) => { u = cl(u); const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; const a = pts[i], b = pts[i + 1]; return { x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
function states(t) {
  const S = new Map(); const set = (c, o) => S.set(c, base(t, o)); const n = secN(t);
  const sofaH = { x: XA - 1.72, z: -.55, ry: Math.PI / 2, ...SEAT }, sofaP = { x: XA - 1.72, z: .15, ry: Math.PI / 2, ...SEAT };
  if (n === 8) {                                   // accroche : il mange dans ton assiette
    const reach = .5 + .5 * Math.sin(t * 2.6);
    set(HERO, { ...sofaH, armL: { f: .55, o: .3, e: .9 }, armR: { f: .7, o: -.1, e: 1.2 }, look: t > 2.3 ? [0, 0] : [.8, -.2], hy: t > 2.3 ? -.9 : .4, squint: .45, browAng: .6, mouth: { open: 0, wide: .8, smile: -.4 }, blink: blinkAt(t) });
    set(POTE, { ...sofaP, armR: { f: 1.2 + .2 * reach, o: -.35 - .1 * reach, e: .3 }, armL: { f: .3, o: .1, e: .4 }, look: [-.7, -.4], hy: -.35, hp: .2, mouth: { open: .15 + .2 * Math.abs(Math.sin(t * 9)), wide: .4, smile: .6 }, blink: blinkAt(t, .4) });
  } else if (n === 7) {                            // chez toi comme chez lui
    set(HERO, { ...sofaH, look: [0, 0], hy: t > EV.DESP ? -.9 : .6, wide: t > EV.DESP ? 0 : .3, squint: t > EV.DESP ? .3 : 0, browAng: t > EV.DESP ? .9 : .2, browUp: .4, mouth: t > EV.DESP ? { open: .05, wide: .7, smile: -.6 } : { open: .2, wide: .3 } });
    let p, walk = 0, pr = { f: .1, o: .12, e: .2 };
    if (t < EV.FRIDGE) { p = path([[XA + 4.6, 1.5], [XA + 2.6, 1.8]], (t - EV.ENTER) / (EV.FRIDGE - EV.ENTER)); walk = t * 9; p.ry = Math.atan2(-2, .3); }
    else if (t < EV.SOFA7) { p = { x: XA + 2.6, z: 1.8, ry: 0 }; const o = ss(EV.FRIDGE + .1, EV.FRIDGE + .5, t); pr = { f: lerp(.1, 1.3, o) * (t < EV.SOFA7 - .5 ? 1 : .4), o: .2, e: .4 }; }
    else if (t < EV.FLOP) { p = path([[XA + 2.6, 1.8], [XA + .2, .9], [XA - 1.4, .15]], (t - EV.SOFA7) / (EV.FLOP - EV.SOFA7)); walk = t * 9; }
    else p = { x: XA - 1.72, z: .15, ry: Math.PI / 2 };
    const flop = t > EV.FLOP ? ss(EV.FLOP, EV.FLOP + .3, t) : 0;
    set(POTE, { x: p.x, z: p.z, ry: p.ry, y: lerp(.9 + (walk ? walkY(walk) : 0), .55, flop), seated: flop, walk, lean: -.25 * flop, armR: pr, armL: flop > 0 ? { f: 2.6, o: .5, e: 2.2 } : { f: .3 + (walk ? .3 * Math.sin(walk) : 0), o: .15, e: .5 }, look: [0, 0], mouth: { smile: .8, wide: .4, open: .1 }, squint: .2, legSpread: .2 * flop, blink: blinkAt(t, .4) });
  } else if (n === 6) {                            // bibliothèque : fou rire
    const glance = t > EV.GLANCE, hold = within(t, EV.HOLD, EV.BURST), burst = t > EV.BURST;
    const shake = hold ? Math.sin(t * 40) * .02 : 0;
    const face = (side) => burst ? { mouth: laughM(t + side), squint: .9, hp: -.25 + .1 * Math.sin(t * 12 + side), browUp: .3 } : hold ? { mouth: { open: 0, wide: 1, smile: .4 }, squint: .6, wide: 0, browAng: .6, browUp: .6, roll: shake * 4, sq: .03 * Math.sin(t * 30) } : { mouth: { open: 0, wide: .3 }, look: [0, -.6], hp: .25 };
    set(HERO, { x: XL - .55, z: -.35, ry: 0, ...SEAT, hy: glance ? .55 : 0, look: glance ? [.8, 0] : [0, -.6], ...face(0), armR: burst ? { f: 1.0 + .3 * Math.sin(t * 14), o: .1, e: 1.0 } : { f: 1.0, o: .1, e: 1.2 }, armL: hold ? { f: 1.4, o: -.2, e: 2.4 } : { f: 1.0, o: .1, e: 1.2 } });
    set(POTE, { x: XL + .55, z: -.35, ry: 0, ...SEAT, hy: glance ? -.55 : 0, look: glance ? [-.8, 0] : [0, -.6], ...face(1), armR: hold ? { f: 1.4, o: -.2, e: 2.4 } : { f: 1.0, o: .1, e: 1.2 }, armL: burst ? { f: 1.0 + .3 * Math.sin(t * 15), o: .1, e: 1.0 } : { f: 1.0, o: .1, e: 1.2 } });
    const sh = t > EV.SHUSH;
    set(MAMIE, { x: XL + 1.15, z: .75, y: .9 * .9, ry: -1.0, look: [-.4, 0], browAng: .8, squint: sh ? .5 : .2, mouth: sh ? { open: .1, wide: .1 } : { open: 0, wide: .4, smile: -.4 }, armR: sh ? { f: 1.55, o: -.35, e: 2.3 } : { f: .2, o: .1, e: .3 }, visible: t > EV.BURST + .3 });
  } else if (n === 5) {                            // coupe au bol
    const w = cl((t - EV.ARRIVE) / .9); const p = path([[XA + 3.4, 1.5], [XA + .7, .2]], w);
    set(HERO_CUT, { x: p.x, z: p.z, ry: w < 1 ? p.ry : -Math.PI / 2, y: .9 + (w < 1 ? walkY(t * 8) : 0), walk: w < 1 ? t * 8 : 0, look: [0, 0], mouth: t > EV.LAUGH5 ? laughM(t) : { smile: .9, wide: .5, open: .1 }, squint: t > EV.LAUGH5 ? .9 : .1, armR: t < EV.LAUGH5 ? { f: .4, o: .7, e: 1.8 } : { f: .7, o: .1, e: 1.6 }, armL: { f: .2, o: .2, e: .3 }, browUp: .5, hp: t > EV.LAUGH5 ? -.2 : -.1 });
    const lk = t > EV.SEE;
    set(POTE, { ...sofaP, hy: lk ? -.9 : 0, look: lk ? [.4, .2] : [0, 0], wide: within(t, EV.SEE, EV.SEE + 1) ? 1.2 : 0, browUp: .9, mouth: t > EV.LAUGH5 ? laughM(t + .5) : mouthOf('pote', t, { open: lk ? .3 : 0, wide: .3 }), squint: t > EV.LAUGH5 ? .9 : 0, armR: t > EV.LAUGH5 ? { f: .8, o: .1, e: 1.6 } : { f: .3, o: .1, e: .4 }, hp: t > EV.LAUGH5 ? -.25 + .1 * Math.sin(t * 12) : 0, lean: t > EV.LAUGH5 ? -.15 : 0 });
  } else if (n === 4) {                            // langage secret au repas de famille
    const lg = t > L.F4.s + 2.0;
    set(HERO, { x: .15, z: .25, ry: 0, ...SEAT, hy: lg ? .3 : .55, look: [.8, 0], mouth: lg ? laughM(t) : { open: .05, wide: .4, smile: .6 }, squint: lg ? .9 : .2, armR: lg ? { f: 1.0, o: .1, e: 1.5 } : { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 }, hp: lg ? -.25 + .1 * Math.sin(t * 13) : 0 });
    set(POTE, { x: .85, z: .25, ry: 0, ...SEAT, hy: -.55, look: [-.8, 0], mouth: lg ? laughM(t + .7) : mouthOf('pote', t, { smile: .5 }), squint: lg ? .9 : .3, browUp: .6, armR: lg ? { f: 1.6, o: -.3, e: 2.2 } : { f: 1.1, o: .3, e: .6 }, armL: { f: .9, o: .1, e: 1.3 }, hp: lg ? -.25 + .1 * Math.sin(t * 12) : 0 });
    const perp = t > L.F4.s + 1.4;
    set(MAMIE, { x: -.62, z: .9, ry: Math.PI / 2, ...SEAT, look: [.6, 0], hy: .3, wide: perp ? .8 : 0, browAng: perp ? -.4 : 0, browUp: perp ? .8 : 0, mouth: perp ? { open: .1, wide: .2 } : { smile: .4 }, roll: perp ? .15 : 0, armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 } });
    set(TONTON, { x: 1.62, z: .9, ry: -Math.PI / 2, ...SEAT, look: [-.6, 0], hy: -.3, wide: perp ? .7 : 0, browAng: perp ? .5 : 0, browUp: perp ? .5 : 0, mouth: perp ? { open: .25, wide: .2 } : { smile: .3 }, roll: perp ? -.12 : 0, armR: perp ? { f: 1.4, o: -.2, e: 2.2 } : { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 } });
  } else if (n === 3) {
    if (t < EV.CAR) {                              // minuit : appel
      const up = ss(EV.RING + .3, EV.RING + .7, t), grin = t > L.F3.e;
      set(HERO_PJ, { x: XB - .9, y: .72, z: -.55, rx: -Math.PI / 2, blink: t < EV.RING + .2 ? .05 : 1, wide: grin ? .9 : .2, browUp: grin ? .9 : .2, mouth: grin ? { smile: 1, wide: .6, open: .3 } : { open: .05, wide: .3 }, armR: { f: .1, o: .1, e: .2 }, armL: { f: lerp(.1, 2.4, up), o: .5, e: lerp(.2, 2.3, up) }, hp: -.2 });
    } else {                                       // voiture en pyjama + burgers
      const b = Math.sin(t * 6);
      set(HERO_PJ, { x: .4, z: -.1, ...SEAT, y: .66, ry: 0, look: [.6, 0], hy: .35, mouth: { open: .35 + .3 * Math.abs(b), wide: .4, smile: .9 }, squint: .6, armR: { f: 1.6 + .2 * b, o: -.1, e: 2.0 }, armL: { f: .9, o: .1, e: 1.0 }, _car: true });
      set(POTE_PJ, { x: -.4, z: -.1, ...SEAT, y: .66, ry: 0, look: [-.6, 0], hy: -.35, mouth: laughM(t), squint: .9, armL: { f: 1.6 - .2 * b, o: -.1, e: 2.0 }, armR: { f: .9, o: .1, e: 1.0 }, hp: -.15 + .08 * Math.sin(t * 12), _car: true });
    }
  } else if (n === 2) {
    if (t < EV.WEEKS) {                            // chacun sa vie (écran partagé)
      set(HERO, { ...sofaH, armR: { f: 1.0, o: .1, e: 1.0 + .2 * Math.abs(Math.sin(t * 18)) }, armL: { f: 1.0, o: .1, e: 1.0 + .2 * Math.abs(Math.sin(t * 17 + 1)) }, look: [0, -.5], hp: .2, mouth: { wide: .6 }, squint: .3, browAng: .4 });
      set(POTE, { x: XL + .55, z: -.35, ry: 0, ...SEAT, armR: { f: 1.0, o: .1, e: 1.0 + .2 * Math.abs(Math.sin(t * 16)) }, armL: { f: .4 + .8 * Math.abs(Math.sin(t * 2)), o: .3, e: 2.0 }, look: [.4, -.5], hp: .2, mouth: { wide: .6 }, squint: .3, browAng: .6, hy: .3 });
    } else {                                       // retrouvailles : comme si de rien n'était
      const w = cl((t - EV.MEET) / 1.2); const p = path([[XA + 4.2, 1.5], [XA + 1.4, .5]], w);
      set(POTE, { x: p.x, z: p.z, ry: w < 1 ? p.ry : -1.7, y: .9 + (w < 1 ? walkY(t * 8) : 0), walk: w < 1 ? t * 8 : 0, mouth: mouthOf('pote', t, { smile: .6 }), look: [0, 0], hy: .2, armR: { f: .6 + .4 * Math.sin(t * 4), o: .4, e: 1.0 }, armL: { f: .2, o: .2, e: .3 } });
      const st = ss(EV.MEET + .3, EV.MEET + .9, t);
      set(HERO, { x: lerp(XA - 1.72, XA + .3, st), z: lerp(-.55, .3, st), ry: lerp(Math.PI / 2, 1.3, st), y: lerp(.55, .9, st), seated: 1 - st, mouth: { smile: .7, wide: .4, open: .1 }, look: [.3, 0], armR: { f: .3, o: .1, e: .4 }, armL: { f: .2, o: .1, e: .3 } });
    }
  } else {                                         // n°1 : il est là
    const knock = t > EV.KNOCK, enter = cl((t - EV.DOOR1) / 1.2), eat = t > EV.EAT;
    if (!eat) {
      set(HERO, { ...sofaH, hp: knock ? 0 : .45, look: knock ? [.5, 0] : [0, -.8], hy: knock ? .7 : 0, mouth: knock && t > L.F1.e ? { smile: .4, wide: .3 } : { wide: .3, smile: -.5 }, squint: .2, browAng: .9, browUp: .3, armL: { f: .9, o: .15, e: 1.6 }, armR: { f: .5, o: .1, e: .8 }, breath: .03 });
      const p = path([[XA + 4.4, 1.5], [XA + 1.6, .9]], enter);
      if (t > EV.DOOR1) set(POTE, { x: p.x, z: p.z, ry: enter < 1 ? p.ry : -2.0, y: .9 + (enter < 1 ? walkY(t * 7) : 0), walk: enter < 1 ? t * 7 : 0, mouth: mouthOf('pote', t, { smile: .3 }), look: [0, 0], armR: { f: .6, o: .05, e: .4 }, armL: { f: .6, o: .05, e: .4 }, browAng: .3 });
    } else {
      const k = ss(EV.EAT, EV.EAT + .5, t), bite = Math.sin(t * 3);
      set(HERO, { ...sofaH, look: [.3, 0], hy: .2, mouth: { smile: .5 * k, wide: .4, open: .15 * Math.max(0, bite) }, squint: .4, browAng: .2, armR: { f: 1.3 + .3 * bite, o: -.1, e: 1.9 }, armL: { f: .7, o: .1, e: 1.0 } });
      set(POTE, { ...sofaP, look: [-.6, 0], hy: -.3, lean: .06, mouth: { smile: .6, wide: .4, open: .1 }, squint: .4, armR: { f: .7, o: .1, e: 1.0 }, armL: { f: 1.3 - .3 * bite, o: -.1, e: 1.9 } });
    }
  }
  return S;
}

// ---------- plans ----------
const headOf = c => { c.root.updateMatrixWorld(true); return c.R.head.getWorldPosition(V(0, 0, 0)); };
const carW = (x, y, z) => { CAR.car.updateMatrixWorld(true); return V(x, y, z).applyMatrix4(CAR.car.matrixWorld); };
const SHOTS = [
  { t0: 0, f: t => ({ p: V(XA + .55, 1.25, -.2 - t * .02), l: V(XA - 1.72, .95, -.2), fov: 44 - t * 1.2 }) },
  { t0: 2.3, f: t => { const h = headOf(HERO); return { p: V(h.x + 1.6, h.y + .05, h.z + .25), l: h.clone().add(V(0, -.12, .2)), fov: 40 }; } },
  { t0: EV.ENTER, f: t => ({ p: V(XA + .8, 1.5, -.6), l: V(XA + 3.6, 1.15, 1.6), fov: 46 }) },
  { t0: EV.FRIDGE, f: t => ({ p: V(XA + .3, 1.55, .2), l: V(XA + 2.6, 1.15, 2.2), fov: 52 }) },
  { t0: EV.SOFA7, f: t => ({ p: V(XA + 1.6, 1.7, 1.8), l: V(XA - .8, .9, 0), fov: 52 }) },
  { t0: EV.DESP, f: t => { const h = headOf(HERO); return { p: V(h.x + 1.5, h.y + .05, h.z - .1), l: h.clone().add(V(0, -.1, 0)), fov: 38 - (t - EV.DESP) * 3 }; } },
  { t0: TL.SEC[1].t, f: t => ({ p: V(XL, 1.45, 2.6), l: V(XL, 1.05, -.3), fov: 46 }) },
  { t0: EV.GLANCE, f: t => { const h = headOf(POTE); return { p: V(h.x - .2, h.y + .05, h.z + 1.5), l: h.clone().add(V(0, -.12, 0)), fov: 40 }; } },
  { t0: EV.HOLD, f: t => { const h = headOf(HERO); return { p: V(h.x + .2, h.y + .05, h.z + 1.4), l: h.clone().add(V(0, -.1, 0)), fov: 40 - (t - EV.HOLD) * 2.5 }; } },
  { t0: EV.BURST, f: t => ({ p: V(XL + .4, 1.5, 2.4 - (t - EV.BURST) * .2), l: V(XL + .3, 1.05, -.2), fov: 50 }) },
  { t0: TL.SEC[2].t, f: t => { const h = headOf(HERO_CUT); const k = ss(EV.ARRIVE + .6, EV.ARRIVE + .9, t); return { p: V(h.x - lerp(1.6, .85, k), h.y + .05, h.z - .3), l: h, fov: lerp(46, 34, k) }; } },
  { t0: EV.SEE + .5, f: t => { const h = headOf(POTE); return { p: V(h.x + 1.5, h.y + .05, h.z + .15), l: h.clone().add(V(0, -.1, 0)), fov: 40 }; } },
  { t0: EV.LAUGH5, f: t => ({ p: V(XA + 2.6, 1.6, -1.7), l: V(XA - .4, 1.0, .1), fov: 56 }) },
  { t0: TL.SEC[3].t, f: t => ({ p: V(.5, 1.9, 4.3), l: V(.5, 1.0, .6), fov: 58 }) },
  { t0: EV.CODE + .2, f: t => { const h = headOf(POTE); return { p: V(h.x - .3, h.y + .05, h.z + 1.45), l: h.clone().add(V(0, -.12, 0)), fov: 40 }; } },
  { t0: L.F4.s + 2.0, f: t => ({ p: V(.5, 1.3, 1.9), l: V(.5, 1.25, .25), fov: 46 }) },
  { t0: L.N4.s + .2, f: t => ({ p: V(.5, 1.5, 2.8), l: V(.5, 1.15, .7), fov: 56 }) },
  { t0: TL.SEC[4].t, f: t => ({ p: V(XB + .3, 2.2, .7), l: V(XB - .9, .75, -.9), fov: 46 - (t - TL.SEC[4].t) * 2 }) },
  { t0: EV.CAR, f: t => { const k = ss(EV.CAR, EV.CAR + 3.5, t); return { p: carW(lerp(.5, 0, k), 1.35, lerp(4.2, 3.0, k)), l: carW(0, 1.05, -.1), fov: 40 }; } },
  { t0: TL.SEC[5].t, split: true, f: t => ({ p: V(XA + .4, 1.3, -.4), l: V(XA - 1.4, .95, -.45), fov: 48 }), f2: t => ({ p: V(XL - .4, 1.5, 1.2), l: V(XL + .55, 1.1, -.35), fov: 46 }) },
  { t0: EV.MEET, f: t => ({ p: V(XA - 1.3, 1.5, -1.5), l: V(XA + 1.7, 1.1, .8), fov: 50 }) },
  { t0: TL.SEC[6].t, f: t => { const h = headOf(HERO); return { p: V(h.x + 2.1 - (t - TL.SEC[6].t) * .1, h.y + .2, h.z - .2), l: h.clone().add(V(0, -.35, 0)), fov: 44 }; } },
  { t0: EV.DOOR1, f: t => ({ p: V(XA - .4, 1.4, -.9), l: V(XA + 2.4, 1.2, 1.1), fov: 46 }) },
  { t0: EV.EAT, f: t => ({ p: V(XA + .9 - (t - EV.EAT) * .08, 1.3, -.2), l: V(XA - 1.72, 1.0, -.2), fov: 50 - (t - EV.EAT) * .8 }) },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };

// ---------- rendu ----------
window.__D = { cam, scene };
function setCam(cv, t, aspect) { const h = .004 * Math.sin(t * 1.9) + .003 * Math.sin(t * 3.1 + 1); cam.position.copy(cv.p).add(V(h, h * .7, 0)); cam.up.set(0, 1, 0); cam.fov = cv.fov; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.lookAt(cv.l); }
window.renderAt = (t) => {
  const S = states(t); const n = secN(t);
  for (const c of CHARS) { const st = S.get(c); if (!st) { c.root.visible = false; continue; }
    if (st._car) { if (c.root.parent !== CAR.car) CAR.car.add(c.root); } else if (c.root.parent !== scene) scene.add(c.root);
    c.pose(st); }
  // accessoires
  PLATE.visible = n === 8; FORK.visible = n === 8; CAN.visible = n === 7 && t > EV.FRIDGE + .6;
  PH.visible = n === 1 && t < EV.KNOCK + .3; PHB.visible = n === 3 && t < EV.CAR && t > EV.RING + .3; BURG.forEach(b => b.visible = n === 3 && t > EV.CAR);
  LAP.visible = n === 2 && t < EV.WEEKS; LAP2.visible = n === 2 || n === 6;
  FR.door.rotation.y = n === 7 ? 1.9 * ss(EV.FRIDGE, EV.FRIDGE + .4, t) * (1 - ss(EV.SOFA7 - .5, EV.SOFA7 - .1, t)) : 0; FR.light.intensity = n === 7 ? 1.2 * ss(EV.FRIDGE, EV.FRIDGE + .3, t) : 0;
  APT.U.door.rotation.y = (n === 7 && t < EV.FRIDGE + .5) || (n === 5 && t < EV.ARRIVE + .8) || (n === 2 && within(t, EV.MEET - .3, EV.MEET + 1)) || (n === 1 && within(t, EV.DOOR1 - .3, EV.DOOR1 + 1)) ? 1.4 : 0;
  // pizzas : portées puis posées ouvertes sur la table basse
  PZ.forEach((p, i) => { p.visible = n === 1 && t > EV.DOOR1; if (!p.visible) return; if (t < EV.EAT) { if (p.parent !== hand(POTE, i)) hand(POTE, i).add(p); p.position.set(i ? .06 : -.06, -.06, .2); p.rotation.set(0, 0, 0); p.userData.lid.rotation.x = 0; } else { if (p.parent !== scene) scene.add(p); p.position.set(XA - .55, .48, -.55 + i * .5); p.rotation.set(0, .2 * i, 0); p.userData.lid.rotation.x = -1.9; } });
  ROOM.U.wallBulbs.forEach((m, i) => { m.visible = ((Math.floor(t * 2.5) + i) % 5) !== 0; }); ROOM.U.flame.forEach((f, i) => { f.scale.y = 1 + .25 * Math.sin(t * 11 + i * 2); });
  // ambiance
  const sad = n === 1 ? 1 - ss(EV.KNOCK, EV.EAT + 1, t) : 0;
  const night = n === 3;
  hemi.color.setHex(night ? 0x6a78b8 : 0xfff1dc); hemi.groundColor.setHex(night ? 0x20242e : 0x6a4a3a); hemi.intensity = night ? .8 : 1.4 - .7 * sad;
  key.color.setHex(sad > .3 ? 0x8aa0d8 : 0xffe2b8); key.intensity = night ? .5 : 1.5 - .9 * sad;
  scene.background = new THREE.Color(night ? 0x0a0e1c : 0x2a1a14);
  // rendu (écran partagé au n°2)
  const shot = shotAt(t);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080 * SC, 1920 * SC); renderer.clear();
  if (shot.split && t < EV.WEEKS) {
    renderer.setScissorTest(true);
    renderer.setViewport(0, 960 * SC, 1080 * SC, 960 * SC); renderer.setScissor(0, 960 * SC, 1080 * SC, 960 * SC); setCam(shot.f(t), t, 1080 / 960); renderer.render(scene, cam);
    renderer.setViewport(0, 0, 1080 * SC, 960 * SC); renderer.setScissor(0, 0, 1080 * SC, 960 * SC); setCam(shot.f2(t), t, 1080 / 960); renderer.render(scene, cam);
    renderer.setScissorTest(false);
  } else { setCam(shot.f(t), t, 1080 / 1920); renderer.render(scene, cam); }
  drawOverlay(og, t, { chunks: CHUNKS, split: shot.split && t < EV.WEEKS, sad });
};
window.getShots = () => SHOTS.map((s, i) => ({ t0: s.t0, t1: SHOTS[i + 1] ? SHOTS[i + 1].t0 : EV.END }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
Promise.all([document.fonts.load('80px Anton'), document.fonts.ready]).then(() => { window.READY = true; });
