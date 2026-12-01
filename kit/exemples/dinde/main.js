// J'AI DEMANDÉ AU PÈRE NOËL DE FAIRE TAIRE MON BEAU-PÈRE — rendu déterministe : window.renderAt(t)
import * as THREE from 'three';
import { buildCharacter } from './character.js';
import { toon, part, G } from './toon.js';
import { buildRoom } from './sets/nsets.js';
import { buildFeast } from './sets/props.js';
import { buildTurkey, buildOrnament, buildFigurine, buildMagic, bpFace, bigBrows } from './sets/creatures.js';
import { buildChunks, drawOverlay } from './overlay.js';

const TL = window.TL, EV = TL.EV, L = TL.L;
const Q = new URLSearchParams(location.search); const SC = +(Q.get('scale') || 1);
const glc = document.getElementById('gl'), ovc = document.getElementById('ov'), og = ovc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(1080 * SC), Math.round(1920 * SC), false);
glc.style.width = '1080px'; glc.style.height = '1920px'; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1a14);
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .03, 200);
scene.add(new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.5));
const key = new THREE.DirectionalLight(0xffe2b8, 1.5); key.position.set(2.5, 4, 3.5); scene.add(key);
const warmL = new THREE.PointLight(0xffc27a, 2.2, 7, 1.4); warmL.position.set(.5, 2.4, 1.6); scene.add(warmL);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const within = (t, a, b) => t >= a && t < b;

// ---------- décor unique : salon de Noël ----------
const ROOM = buildRoom(scene);
ROOM.room.children.forEach(m => { if (!m.position) return; if ((Math.abs(m.position.x + .55) < .05 && Math.abs(m.position.z - .55) < .05) || (Math.abs(m.position.x - .35) < .05 && Math.abs(m.position.z + .75) < .05)) m.visible = false; });
const FEAST = buildFeast(ROOM.room, .5, .9); FEAST.plate.visible = false;
const chairs = [[.15, .25, 0], [.85, .25, 0], [-.62, .9, Math.PI / 2], [1.62, .9, -Math.PI / 2]];
for (const [x, z, ry] of chairs) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; ROOM.room.add(c); part(c, new THREE.BoxGeometry(.45, .06, .42), toon(0x7a4a2e), .006, [0, .46, 0]); part(c, new THREE.BoxGeometry(.45, .55, .05), toon(0x7a4a2e), .006, [0, .75, -.2]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(c, G.cyl(.02, .02, .46), toon(0x5a3424), 0, [sx * .19, .23, sz * .17]); }
const PL = [[.15, .55], [.85, .55], [-.25, .9], [1.25, .9]];
for (const [x, z] of PL) part(ROOM.room, G.cyl(.16, .14, .02, 24), toon(0xf8f8f8), .005, [x, .82, z]);
const GLASSES = PL.map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x + .2, .82, z - .12); ROOM.room.add(g); part(g, G.cyl(.035, .03, .1, 14), new THREE.MeshToonMaterial({ color: 0xd8f0ff, transparent: true, opacity: .55 }), .004, [0, .1, 0]); part(g, G.cyl(.032, .028, .05, 14), toon(0x8a1020), 0, [0, .08, 0]); part(g, G.cyl(.006, .006, .08, 8), toon(0xd8f0ff), 0, [0, .02, 0]); g.userData.i = i; return g; });
const FIG = buildFigurine(); FIG.g.position.set(-.75, 1.36, -2.72); ROOM.room.add(FIG.g);
const TURK = buildTurkey(); scene.add(TURK.root);
const ORN = buildOrnament(); scene.add(ORN.g);
const MAG = buildMagic(scene);
MAG.bursts.push({ t0: EV.GLOW + .45, dur: 1.9, hold: 1.0, p: [1.45, .9, .9], r: 1.6, power: 1, smoke: true });       // transformation en dinde
MAG.bursts.push({ t0: EV.PREVIEW - .05, dur: .5, hold: .1, p: [1.45, 1.0, .9], r: .8, power: .5, smoke: false });     // aperçu
MAG.bursts.push({ t0: EV.SANTA, dur: 1.2, hold: .6, p: [-1.1, .6, -2.45], r: 1.0, power: .7, smoke: true, soot: true }); // arrivée du Père Noël
MAG.bursts.push({ t0: EV.BOOM2, dur: 1.3, hold: .7, p: [-.3, .8, -1.25], r: 1.3, power: 1, smoke: true });              // retour humain
MAG.bursts.push({ t0: EV.SNAP2 + .05, dur: 1.0, hold: .4, p: [-.3, 1.0, -1.25], r: 1.1, power: 1, smoke: true });      // boule de Noël

// ---------- personnages ----------
const mk = (id, o) => { const c = buildCharacter(id, o); scene.add(c.root); return c; };
const HERO = mk('nico', { top: 0x2f7a3e, top2: 0xb3202a, pants: 0x2b3756, hair: 0x5b3a22 });
const GF = mk('mamie', { top: 0xe8862a, top2: 0xc86a18, hair: 0x3a2416, pants: 0x2b3756, glasses: false, h: .96, skin: 0xe9b88f });
const BM = mk('mamie', { top: 0x7b3fa8, top2: 0x62308a, hair: 0xb8b4bc, h: .92 });
const BP = mk('vendeur', { top: 0x8a2a2a, top2: 0x6a1e1e, hair: GRAYC(), style: 'bald', glasses: false, h: 1.04, pants: 0x3a3a44 });
function GRAYC() { return 0x7d7a76; }
bpFace(BP.R.head); bigBrows(BP.R);
const SANTA = mk('vendeur', { top: 0xc8202a, top2: 0xf4f4f4, pants: 0xc8202a, shoes: 0x1a1a1a, hair: 0xf4f4f4, style: 'bald', glasses: false, h: 1.06, skin: 0xf2c6a0 });
{ const R = SANTA.R; R.spine.children[0].scale.set(1.45, 1.05, 1.3); part(R.spine, new THREE.TorusGeometry(.2, .035, 8, 28), toon(0x1a1a1a), .006, [0, .17, 0], [Math.PI / 2, 0, 0], [1.15, .95, 1]); part(R.spine, new THREE.BoxGeometry(.09, .07, .03), toon(0xe0b84a), 0, [0, .17, .2]);
  part(R.head, G.sphere(.16, 18, 14), toon(0xf8f8f8), .012, [0, -.1, .07], null, [1.05, 1.15, .8]);
  for (const s of [-1, 1]) part(R.head, G.capsule(.028, .08, 4, 8), toon(0xf8f8f8), .006, [s * .05, -.05, .17], [0, 0, s * (Math.PI / 2 + .3)]);
  part(R.head, new THREE.ConeGeometry(.17, .32, 18), toon(0xc8202a), .01, [0, .2, -.06], [-.5, 0, .1]); part(R.head, new THREE.TorusGeometry(.16, .045, 8, 20), toon(0xf8f8f8), .006, [0, .11, -.02], [Math.PI / 2 - .2, 0, 0]); part(R.head, G.sphere(.05, 10, 8), toon(0xf8f8f8), .006, [0, .3, -.25]);
  R.brows.forEach(b => b.children.forEach(m => { if (m.material) m.material = toon(0xf4f4f4); })); }
const CHARS = [HERO, GF, BM, BP, SANTA];
const CHUNKS = buildChunks();

// ---------- parole -> bouche ----------
function talk(who, t) { for (const l of TL.LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function mouthOf(who, t, base = {}) { const v = talk(who, t); if (v < .06) return base; const k = Math.sin(t * 21) * .5 + .5; return { open: Math.min(1, v * 1.05), wide: .25 + .3 * k, smile: base.smile || 0 }; }
const fakeTalk = (t) => ({ open: .25 + .25 * Math.abs(Math.sin(t * 11)) * (Math.sin(t * 2.3) > -.4 ? 1 : 0), wide: .4 });
const blinkAt = (t, k = 0) => ((t * .41 + k) % 1) < .03 ? .1 : 1;
// trajet de poursuite
const PATH = [[.15, .3], [.15, -.35], [-.9, -.9], [-2.2, .4], [-1.6, 2.0], [.4, 2.4], [2.3, 1.8], [2.5, 0], [1.2, -1.2], [-.3, -1.6], [-1.05, -1.75]];
const segL = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])); const TOT = segL.reduce((a, b) => a + b, 0);
function along(u) { let d = cl(u) * TOT; for (let i = 0; i < segL.length; i++) { if (d <= segL[i]) { const k = d / segL[i], a = PATH[i], b = PATH[i + 1]; return { x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } d -= segL[i]; } const a = PATH[PATH.length - 2], b = PATH[PATH.length - 1]; return { x: b[0], z: b[1], ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
const C0 = EV.JUMP + .35, C1 = EV.SANTA;  // course du héros
const heroRun = t => along(Math.pow(cl((t - C0) / (C1 - C0)), .95));

// ---------- états ----------
const base = (t, o) => Object.assign({ t, visible: true, breath: .015, blink: blinkAt(t), look: [0, 0], mouth: {}, armR: { f: .05, o: .12, e: .15 }, armL: { f: .05, o: .12, e: .15 } }, o);
const SEAT = { y: .52, seated: 1 };
function bpForm(t) { if (within(t, EV.PREVIEW, EV.BACK)) return 'turkey'; if (t < EV.GLOW + .75) return 'human'; if (t < EV.BOOM2 + .3) return 'turkey'; if (t < EV.SNAP2 + .25) return 'human'; return 'ball'; }
function states(t) {
  const S = new Map(); const set = (c, o) => S.set(c, base(t, o));
  const preview = within(t, EV.PREVIEW, EV.BACK);
  const frozen = within(t, EV.CLEAR - .2, EV.JUMP) || preview;
  // héros
  if (t < EV.JUMP + .35) {
    const h = { x: .15, z: .25, ry: 0, ...SEAT, armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 }, mouth: { open: 0, wide: .95 }, squint: .4, browAng: -.6, look: [.6, 0], hy: .35 };
    if (t > EV.CLENCH2) { h.squint = .7; h.roll = Math.sin(t * 40) * .01; }
    if (within(t, EV.FIG, EV.GLOW)) { Object.assign(h, { hy: -.5, hp: -.1, look: [-.7, .4], squint: .2, browAng: .4, mouth: mouthOf('hero', t, { open: 0, wide: .3 }), armR: { f: 1.2, o: -.15, e: 1.9 }, armL: { f: 1.2, o: -.15, e: 1.9 } }); }
    if (within(t, EV.GLOW, EV.CLEAR)) Object.assign(h, { wide: 1, look: [-.7, .4], hy: -.5, mouth: { open: .4, wide: .3 } });
    if (frozen) Object.assign(h, { hy: .5, look: [.8, 0], wide: 1.1, mouth: { open: .5, wide: .2 }, squint: 0, browAng: .3, browUp: .8, armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 } });
    if (within(t, EV.RELAX, EV.JUMP)) { const k = ss(EV.RELAX, EV.RELAX + .4, t); Object.assign(h, { hy: .2, look: [0, 0], wide: 0, squint: .3, browAng: 0, browUp: .3, lean: -.2 * k, mouth: mouthOf('hero', t, { smile: 1, wide: .6 }), armR: { f: lerp(.9, 2.6, k), o: .5 * k, e: lerp(1.3, 2.2, k) }, armL: { f: lerp(.9, 2.6, k), o: .5 * k, e: lerp(1.3, 2.2, k) } }); }
    if (t > EV.JUMP) Object.assign(h, { wide: 1.2, browUp: 1, mouth: { open: .6, wide: .2 }, hy: .5, look: [.9, 0] });
    set(HERO, h);
  } else if (t < EV.SANTA) {
    const r = heroRun(t); const w = t * 15;
    set(HERO, { x: r.x, z: r.z, ry: r.ry, y: .9 + Math.abs(Math.sin(w)) * .05, walk: w, lean: .3, armR: { f: 1.0 + Math.sin(w) * .9, o: .3, e: 1.2 }, armL: { f: 1.0 - Math.sin(w) * .9, o: .3, e: 1.2 }, wide: 1.2, browUp: 1, browAng: .8, mouth: { open: .7, wide: .3 }, look: [0, .2], sq: .05 * Math.sin(w * 2) });
  } else if (t < EV.HUMAN + .3) {
    const kneel = ss(EV.PLEAD - .3, EV.PLEAD, t);
    set(HERO, { x: -1.05, z: -1.55, ry: Math.PI, y: .9 - .38 * kneel, seated: .55 * kneel, wide: t < EV.PLEAD ? 1.2 : .6, browUp: .8, browAng: .9, mouth: t < EV.PLEAD ? { open: .7, wide: .3 } : mouthOf('hero', t, { open: .2, wide: .5 }), armR: { f: 1.3, o: -.2, e: 1.9 }, armL: { f: 1.3, o: -.2, e: 1.9 }, hp: -.35, look: [0, .6] });
    if (t > EV.BOOM2 + .4) Object.assign(S.get(HERO), { hp: -.1, ry: Math.PI + .9, look: [0, .1], wide: .4, mouth: { open: .3, wide: .3 }, browAng: .5, breath: .05 });
  } else {
    const k = ss(EV.HUMAN, EV.HUMAN + .5, t);
    set(HERO, { x: -.9, z: -1.2, ry: Math.PI + 1.6 * k, y: .9 - .38 * (1 - k), seated: .55 * (1 - k), look: [0, 0], breath: .05, mouth: { open: .1, wide: .4 }, browAng: .3, armR: { f: .1, o: .15, e: .3 }, armL: { f: .1, o: .15, e: .3 } });
    if (t > EV.SNAP2) Object.assign(S.get(HERO), { ry: Math.PI / 2 + .6, wide: .8, browUp: .9, mouth: { open: .5, wide: .3 }, look: [.4, .2] });
    if (t > EV.LAUGH) Object.assign(S.get(HERO), { ry: 1.2, mouth: { open: .5 + .3 * Math.abs(Math.sin(t * 12)), wide: .5, smile: 1 }, squint: .8, wide: 0, hp: -.2 + .08 * Math.sin(t * 12), armR: { f: .7, o: .1, e: 1.6 }, armL: { f: .7, o: .1, e: 1.6 }, lean: .15 + .1 * Math.sin(t * 12) });
  }
  // copine
  const gf = { x: .85, z: .25, ry: 0, ...SEAT, look: [-.7, 0], hy: -.35, mouth: { open: .05, wide: .4, smile: .3 }, browAng: .5, armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 }, blink: blinkAt(t, .3) };
  if (within(t, EV.CLENCH, EV.FIG)) Object.assign(gf, { armR: { f: 1.0, o: -.55, e: .7 }, mouth: { open: .15 + .1 * Math.sin(t * 8), wide: .4, smile: .5 } });
  if (frozen || within(t, EV.GLOW, EV.CLEAR)) Object.assign(gf, { hy: .4, look: [.8, 0], wide: 1, mouth: { open: .6, wide: .2 }, browUp: .9 });
  if (t > EV.JUMP) Object.assign(gf, { y: .9, seated: 0, z: .1, wide: 1, mouth: { open: .7, wide: .2 }, armR: { f: 2.0, o: .6, e: 2.4 }, armL: { f: 2.0, o: .6, e: 2.4 }, look: [Math.sin(t * 3), 0], hy: Math.sin(t * 3) * .6 });
  if (t > EV.HUMAN) Object.assign(gf, { x: .05, z: -.35, ry: -.6, hy: 0, look: [-.3, 0], mouth: { open: .2, wide: .3 }, armR: { f: .1, o: .1, e: .2 }, armL: { f: .1, o: .1, e: .2 } });
  if (t > EV.LAUGH) Object.assign(gf, { mouth: { open: .5 + .3 * Math.abs(Math.sin(t * 13 + 1)), wide: .5, smile: 1 }, squint: .8, wide: 0, hp: -.15, armR: { f: 1.6, o: -.3, e: 2.2 }, lean: .12 + .08 * Math.sin(t * 13) });
  set(GF, gf);
  // belle-mère
  const bm = { x: -.62, z: .9, ry: Math.PI / 2, ...SEAT, look: [.8, 0], mouth: { open: 0, wide: .4, smile: .4 }, armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 }, blink: blinkAt(t, .6), browUp: .3 };
  if (frozen) Object.assign(bm, { wide: 1, mouth: { open: .6, wide: .2 }, browUp: .9 });
  if (t > EV.JUMP) Object.assign(bm, { y: .9, seated: 0, x: -.95, wide: 1.2, browUp: 1, browAng: .9, mouth: mouthOf('bm', t, { open: .5, wide: .3 }), armR: { f: 1.5, o: -.3, e: 2.5 }, armL: { f: 1.5, o: -.3, e: 2.5 }, look: [.5, 0], hy: Math.sin(t * 2.5) * .5 });
  if (t > EV.HUMAN) Object.assign(bm, { x: -.2, z: -.6, ry: Math.PI + .3, hy: 0, wide: .5, mouth: { open: .3, wide: .3 }, armR: { f: 1.6, o: -.4, e: 2.0 }, armL: { f: .2, o: .2, e: .3 }, look: [0, 0] });
  if (t > EV.SNAP2) Object.assign(bm, { wide: 1, mouth: { open: .6, wide: .2 } });
  if (t > EV.LAUGH) Object.assign(bm, { ry: Math.PI - .5, mouth: { open: .5 + .3 * Math.abs(Math.sin(t * 11 + 2)), wide: .5, smile: 1 }, squint: .8, wide: 0, armR: { f: 1.6, o: -.3, e: 2.2 }, lean: .12 + .08 * Math.sin(t * 11) });
  set(BM, bm);
  // beau-père humain
  const form = bpForm(t);
  if (form === 'human') {
    if (t < EV.BOOM2) {
      const b = { x: 1.62, z: .9, ry: -Math.PI / 2, ...SEAT, look: [0, 0], browAng: -.7, squint: .25, mouth: t < EV.BPTALK ? fakeTalk(t) : mouthOf('bp', t, { open: 0, wide: .5, smile: -.5 }), armR: { f: .9, o: .1, e: 1.3 }, armL: { f: .9, o: .1, e: 1.3 }, hp: -.1 };
      if (t < EV.BPTALK) b.armR = { f: 1.2 + .3 * Math.sin(t * 5), o: .2, e: 1.0 };
      if (within(t, EV.BPTALK, EV.BPTALK + 1.4)) Object.assign(b, { armR: { f: 1.1, o: .1, e: .4 }, look: [.3, -.6], hp: .15 });              // pointe la viande
      if (within(t, EV.BPTALK + 1.4, EV.TREEPT)) Object.assign(b, { armR: { f: 1.6 + .4 * Math.sin(t * 14), o: -.2, e: 2.0 }, armL: { f: 1.6 + .4 * Math.sin(t * 14 + 1), o: -.2, e: 2.0 }, hp: -.2 });   // s'évente
      if (within(t, EV.TREEPT, EV.FIG)) Object.assign(b, { hy: .9, armL: { f: 1.45, o: .4, e: .05 }, look: [.8, .1] });                             // pointe le sapin
      if (within(t, EV.FIG, EV.GLOW + .75)) b.mouth = fakeTalk(t);
      set(BP, b);
    } else {
      const k = ss(EV.HUMAN, EV.HUMAN + .3, t);
      const b = { x: -.3, z: -1.25, ry: .4, look: [Math.sin(t * 1.2) * .8, .1], hy: Math.sin(t * 1.2) * .5, browAng: -.7, squint: .3, mouth: mouthOf('bp', t, { open: 0, wide: .5, smile: -.4 }), armR: { f: .2, o: .15, e: .3 }, armL: { f: .2, o: .15, e: .3 }, wide: t < EV.HUMAN + .4 ? 1 : 0 };
      if (t > EV.LOOKAROUND) Object.assign(b, { hy: Math.sin((t - EV.LOOKAROUND) * 1.6) * .7, armR: { f: .9, o: .5, e: .5 }, armL: { f: 1.3 + .1 * Math.sin(t * 3), o: .7, e: .3 }, lean: -.08 });
      set(BP, b);
    }
  }
  // Père Noël
  if (t > EV.SANTA) {
    const out = ss(EV.SANTA + 1.0, EV.SANTA + 1.4, t), walk = ss(EV.LOOKAROUND + .3, EV.ROLL - .5, t);
    const sx = lerp(-1.1, .9, walk), sz = lerp(lerp(-2.55, -2.2, out), -1.2, walk);
    const s = { x: sx, z: sz, ry: walk > 0 && walk < 1 ? Math.PI / 2 : 0, walk: walk > 0 && walk < 1 ? t * 8 : 0, look: [0, -.3], squint: .45, browAng: .1, mouth: mouthOf('santa', t, { open: 0, wide: .4 }), armR: { f: .3, o: .2, e: .4 }, armL: { f: .3, o: .2, e: .4 }, hp: .1, breath: .02 };
    if (t < EV.SANTA + .6) Object.assign(s, { wide: .6, squint: 0 });
    if (within(t, EV.SNAP1 - .4, EV.BOOM2 + .3)) s.armR = { f: 1.6, o: .3, e: .4 };
    if (t > EV.LOOKAROUND + .3) s.ry = walk < 1 ? Math.PI / 2 : -.7;
    if (within(t, EV.ROLL, EV.SNAP2)) Object.assign(s, { look: [.4, 1], squint: .2, hp: -.2, ry: -.9 });
    if (within(t, EV.SNAP2 - .3, EV.BALL)) s.armR = { f: 1.6, o: .3, e: .4 };
    if (within(t, EV.BALL, EV.SILENCE)) { const h = ss(EV.BALL + .2, EV.HANG, t); s.ry = lerp(-.9, -2.4, h); s.armR = { f: lerp(1.2, 2.2, h), o: .3, e: .3 }; }
    if (t > EV.SILENCE) Object.assign(s, { ry: -.35, look: [0, 0], squint: .55, browAng: .2, armR: { f: .2, o: .2, e: .3 } });
    set(SANTA, s);
  }
  return S;
}
// dinde
function turkeyState(t) {
  const T = { t, visible: true, s: 1.15, look: [0, 0], browAng: -.8 };
  const B2v = talk('bp', t);
  if (within(t, EV.PREVIEW, EV.BACK) || within(t, EV.GLOW + .75, EV.JUMP)) {
    Object.assign(T, { x: 1.62, y: .48, z: .9, ry: -Math.PI / 2, hp: .1, look: [0, 0], fan: 1, wide: .2, squint: .4 });
    if (t > EV.STARE || within(t, EV.PREV2, EV.BACK)) Object.assign(T, { hy: -.6, look: [.3, 0], squint: .6, browAng: -1, beak: B2v > .06 ? B2v * 1.2 : 0, flap: B2v > .06 ? t * 24 : 0, tailShake: B2v > .06 ? .15 : 0, hop: B2v > .06 ? Math.abs(Math.sin(t * 18)) * .06 : 0, sq: B2v * .12 });
    if (within(t, EV.PREV2, EV.BACK)) { T.beak = .4 + .4 * Math.abs(Math.sin(t * 16)); T.flap = t * 20; }
    return T;
  }
  if (t < EV.JUMP) return { visible: false };
  if (t < EV.CHASE) {               // saute sur la table et la traverse
    const j = ss(EV.JUMP, EV.JUMP + .35, t), u = cl((t - EV.JUMP - .35) / (EV.CHASE - EV.JUMP - .35));
    return Object.assign(T, { x: lerp(1.62, lerp(1.3, -.45, u), j), y: lerp(.48, .82, j), hop: Math.sin(j * Math.PI) * .4 + Math.abs(Math.sin(t * 14)) * .05, z: .9, ry: -Math.PI / 2, walk: t * 16, flap: t * 22, beak: .5 + .3 * Math.sin(t * 20), squint: .5, browAng: -1, neck: .5 });
  }
  if (t < EV.SOFA) {                // poursuit le héros
    const r = heroRun(t - .55); const w = t * 17;
    return Object.assign(T, { x: r.x, z: r.z, ry: r.ry, y: 0, hop: Math.abs(Math.sin(w)) * .08, walk: w, flap: w * 1.2, beak: .4 + .4 * Math.abs(Math.sin(t * 18)), neck: .6, squint: .5, browAng: -1, sq: .06 * Math.sin(w * 2) });
  }
  if (t < EV.TREEFALL) {            // fauteuil, guirlande
    const k = ss(EV.SOFA, EV.SOFA + .3, t), g = ss(EV.SOFA + .55, EV.SOFA + .85, t);
    return Object.assign(T, { x: lerp(lerp(-1.7, -1.55, k), -1.4, g), z: lerp(lerp(.9, -.15, k), -2.1, g), y: lerp(lerp(0, .5, k), 1.05, g), hop: Math.sin(k * Math.PI) * .4 + Math.sin(g * Math.PI) * .5, ry: Math.PI, flap: t * 25, beak: g > .9 ? .8 : .4, walk: t * 10, squint: .5, browAng: -1, neck: g > .9 ? -.4 : .3 });
  }
  if (t < EV.SANTA) {               // saute dans le sapin
    const k = ss(EV.TREEFALL - .2, EV.TREEFALL + .15, t);
    return Object.assign(T, { x: lerp(-1.4, 1.3, k), z: lerp(-2.1, -1.4, k), y: lerp(1.05, 0, ss(EV.TREEFALL + .2, EV.TREEFALL + .5, t)), hop: Math.sin(k * Math.PI) * .9, ry: Math.PI / 2, flap: t * 25, beak: .5, squint: .5, browAng: -1, rz: t > EV.TREEFALL + .5 ? .0 : -.4 * Math.sin(k * Math.PI) });
  }
  if (t < EV.BOOM2 + .3) {          // près du héros qui supplie
    const k = ss(EV.SANTA + .5, EV.PLEAD, t);
    return Object.assign(T, { x: lerp(1.0, -.3, k), z: lerp(-1.2, -1.25, k), y: 0, ry: -Math.PI / 2 - .4, walk: k > 0 && k < 1 ? t * 16 : 0, hop: k > 0 && k < 1 ? Math.abs(Math.sin(t * 16)) * .06 : 0, beak: t > EV.PLEAD ? .1 : .5, hy: .4, squint: .6, browAng: -1, look: [.4, .3], neck: .2 });
  }
  return { visible: false };
}

// ---------- plans ----------
const headOf = c => { c.root.updateMatrixWorld(true); return c.R.head.getWorldPosition(V(0, 0, 0)); };
const turkHead = () => { TURK.root.updateMatrixWorld(true); return TURK.head.getWorldPosition(V(0, 0, 0)); };
const SHOTS = [
  { t0: 0, f: t => ({ p: V(.5, 1.9, 4.5 - t * .15), l: V(.5, 1.0, .6), fov: 60 }) },
  { t0: EV.CLENCH0, f: t => { const h = headOf(HERO); return { p: V(h.x + .1, h.y - .02, h.z + .9 - (t - EV.CLENCH0) * .15), l: h, fov: 36 }; } },
  { t0: EV.PREVIEW, f: t => { const h = turkHead(); return { p: V(h.x - .95, h.y + .02, h.z + .25), l: h, fov: 40 - (t - EV.PREVIEW) * 6 }; } },
  { t0: EV.PREV2, f: t => ({ p: V(.5, 1.85, 4.3), l: V(.5, 1.0, .6), fov: 60 }) },
  { t0: EV.BACK, f: t => ({ p: V(.5, 1.9, 4.5 - (t - EV.BACK) * .2), l: V(.5, 1.0, .6), fov: 60 }) },
  { t0: EV.BPTALK, f: t => { const h = headOf(BP); return { p: V(h.x - .95, h.y + .05, h.z + .45), l: h.clone().add(V(0, -.12, 0)), fov: 40 }; } },
  { t0: EV.CLENCH, f: t => { const h = headOf(HERO); return { p: V(h.x + .35, h.y + .05, h.z + 1.35), l: h.clone().add(V(.3, -.15, 0)), fov: 38 }; } },
  { t0: EV.TREEPT, f: t => { const h = headOf(BP); return { p: V(h.x + .5, h.y + .2, h.z + 1.3), l: V(1.6, 1.3, -1.5), fov: 50 }; } },
  { t0: EV.CLENCH2, f: t => { const h = headOf(HERO); return { p: V(h.x + .02, h.y + .02, h.z + .55 - (t - EV.CLENCH2) * .1), l: h, fov: 34 }; } },
  { t0: EV.FIG, f: t => { const k = ss(EV.FIG, EV.WHISPER, t); return { p: V(lerp(.2, -.75, k), lerp(1.4, 1.62, k), lerp(1.4, -1.95, k)), l: V(-.75, 1.6, -2.72), fov: lerp(46, 34, k) }; } },
  { t0: EV.WHISPER, f: t => { const h = headOf(HERO); return { p: V(h.x - .5, h.y + .02, h.z + .9), l: h.clone().add(V(.05, -.08, 0)), fov: 42 - (t - EV.WHISPER) * 1.5 }; } },
  { t0: EV.GLOW, f: t => ({ p: V(-.75, 1.62, -2.25 + (t - EV.GLOW) * .3), l: V(-.75, 1.61, -2.72), fov: 32 }) },
  { t0: EV.BOOM, f: t => ({ p: V(.6, 1.7, 3.6 + (t - EV.BOOM) * .2), l: V(.9, 1.0, .7), fov: 50 }) },
  { t0: EV.CLEAR, f: t => ({ p: V(.5, 1.85, 4.3), l: V(.5, 1.0, .6), fov: 60 }) },
  { t0: EV.STARE, f: t => { const h = turkHead(); const k = ss(EV.STARE, EV.STARE + .25, t); return { p: V(h.x - lerp(1.6, .7, k), h.y + .05, h.z - .2), l: h, fov: lerp(44, 34, k) }; } },
  { t0: EV.RELAX, f: t => { const h = headOf(HERO); return { p: V(h.x + .1, h.y + .05, h.z + 1.0), l: h.clone().add(V(0, -.1, 0)), fov: 40 }; } },
  { t0: EV.JUMP, f: t => ({ p: V(-2.1, 1.15, 1.75), l: V(lerp(1.4, -.2, ss(EV.JUMP, EV.CHASE, t)), .95, .9), fov: 44 }) },
  { t0: EV.CHASE, f: t => { const h = headOf(HERO); return { p: V(.3, 2.6, 3.9), l: V(h.x * .6, .8, h.z * .6), fov: 54 }; } },
  { t0: EV.SCREAM, f: t => { const h = headOf(BM); return { p: V(h.x + .2, h.y + .05, h.z + 1.1), l: h.clone().add(V(0, -.08, 0)), fov: 42 - (t - EV.SCREAM) * 5 }; } },
  { t0: EV.CHASE2, f: t => { const h = headOf(HERO); return { p: V(h.x + 2.0 * Math.sin(t), 1.5, h.z + 2.4), l: V(h.x, .9, h.z), fov: 52 }; } },
  { t0: EV.SOFA, f: t => ({ p: V(.4, 1.6, 1.2), l: V(-1.4, 1.0, -1.3), fov: 50 }) },
  { t0: EV.TREEFALL, f: t => ({ p: V(2.6, 1.6, .7), l: V(1.6, .9, -1.6), fov: 52 }) },
  { t0: EV.SANTA, f: t => ({ p: V(.6, 1.5, -1.0), l: V(-1.1, 1.05, -2.5), fov: 50 }) },
  { t0: EV.PLEAD, f: t => ({ p: V(-2.3, 1.45, -.5), l: V(-.9, 1.0, -2.1), fov: 52 }) },
  { t0: EV.SNAP1, f: t => { const h = SANTA.R.arms[0].hand; SANTA.root.updateMatrixWorld(true); const p = h.getWorldPosition(V(0, 0, 0)); return { p: V(p.x + .35, p.y + .05, p.z + .55), l: p, fov: 34 }; } },
  { t0: EV.BOOM2 - .05, f: t => ({ p: V(.6, 1.7, 2.2), l: V(-.4, .9, -1.2), fov: 50 }) },
  { t0: EV.LOOKAROUND, f: t => { const h = headOf(BP); return { p: V(h.x - .45, h.y + .08, h.z + 1.0), l: h.clone().add(V(0, -.08, 0)), fov: 40 - (t - EV.LOOKAROUND) * .8 }; } },
  { t0: EV.ROLL, f: t => { const h = headOf(SANTA); return { p: V(h.x - .45, h.y, h.z + .65), l: h, fov: 34 }; } },
  { t0: EV.SNAP2, f: t => ({ p: V(.4, 1.6, 1.4), l: V(.6, 1.15, -1.5), fov: 52 }) },
  { t0: EV.SILENCE, f: t => { const h = headOf(SANTA); return { p: V(h.x + .6, h.y - .02, h.z + .85), l: h.clone().add(V(0, -.05, 0)), fov: 38 - (t - EV.SILENCE) * .8 }; } },
  { t0: EV.LAUGH, f: t => ({ p: V(.3, 1.55, 1.6), l: V(.1, 1.15, -1.0), fov: 52 }) },
  { t0: EV.FINAL, f: t => { const p = ORN.g.getWorldPosition(V(0, 0, 0)); const k = ss(EV.FINAL, EV.FINAL + .4, t); const d = lerp(1.6, 1.1, k) - (t - EV.FINAL) * .08; return { p: V(p.x + .25 * d, p.y + .03, p.z + d), l: p, fov: 34 }; } },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };

// ---------- rendu ----------
const wallFall = ROOM.U.wallBulbs.slice(30);
wallFall.forEach(m => m.userData.p0 = m.position.clone());
window.__D = { cam, scene };
window.renderAt = (t) => {
  const S = states(t);
  for (const c of CHARS) { const st = S.get(c); if (st) c.pose(st); else c.root.visible = false; }
  const ts = turkeyState(t); TURK.set(ts);
  // figurine
  const glow = ss(EV.GLOW, EV.GLOW + .25, t) * (1 - ss(EV.BOOM + .6, EV.BOOM + 1.0, t));
  FIG.glow.intensity = 4 * glow; FIG.halo.material.opacity = .6 * glow; FIG.eyes.forEach(e => e.material.color.setHex(glow > .1 ? 0xffe040 : 0x111111)); FIG.eyes.forEach(e => e.scale.setScalar(1 + glow * .8));
  // verres renversés
  GLASSES.forEach((g, i) => { const tx = g.position.x; const hit = EV.JUMP + .35 + (1.3 - tx) / 1.75 * (EV.CHASE - EV.JUMP - .35); const k = t > hit ? ss(hit, hit + .25, t) : 0; g.rotation.z = (i % 2 ? 1 : -1) * 1.5 * k; g.position.y = .82 + .03 * k; });
  // guirlande arrachée, sapin qui tombe (puis remis par magie)
  const gk = ss(EV.SOFA + .85, EV.SOFA + 1.3, t) * (t < EV.BOOM2 + .2 ? 1 : 0);
  wallFall.forEach((m, i) => { m.position.copy(m.userData.p0); m.position.y -= gk * (.9 + (i % 4) * .1) * (.4 + .6 * Math.sin(i / wallFall.length * Math.PI)); m.position.z += gk * .25; });
  const fall = t < EV.BOOM2 + .2 ? ss(EV.TREEFALL, EV.TREEFALL + .55, t) : 0; const bounce = fall >= 1 ? 0 : 0;
  ROOM.U.tree.rotation.set(1.45 * fall * (1 - .05 * Math.sin(Math.min(1, (t - EV.TREEFALL - .55) * 3) * Math.PI) * (t > EV.TREEFALL + .55 ? 1 : 0)), 0, -.25 * fall);
  // boule de Noël
  const form = bpForm(t); ORN.g.visible = form === 'ball';
  if (form === 'ball') {
    const hang = V(1.55, 1.5, -1.45);
    SANTA.root.updateMatrixWorld(true); const hand = SANTA.R.arms[0].hand.getWorldPosition(V(0, 0, 0)).add(V(0, -.25, 0));
    let p;
    if (t < EV.BALL) p = V(-.3, 1.2 + .08 * Math.sin(t * 9), -1.25);
    else if (t < EV.BALL + .3) { const k = ss(EV.BALL, EV.BALL + .3, t); p = V(-.3, 1.2, -1.25).lerp(hand, k); p.y += Math.sin(k * Math.PI) * .4; }
    else if (t < EV.HANG) { p = hand.clone().lerp(hang, ss(EV.BALL + .3, EV.HANG, t)); }
    else p = hang.clone();
    ORN.g.position.copy(p); const sw = t > EV.HANG ? Math.sin((t - EV.HANG) * 5) * .25 * Math.exp(-(t - EV.HANG) * .5) + (t > EV.FINAL ? Math.sin(t * 9) * .06 : 0) : 0;
    ORN.g.rotation.set(0, -.25 + Math.sin(t * 2) * .05, sw);
    const v = talk('bp', t); ORN.set(v > .06 ? Math.min(1, v * 1.2) : 0, 1, t);
  }
  ROOM.U.wallBulbs.forEach((m, i) => { m.visible = ((Math.floor(t * 2.5) + i) % 5) !== 0; });
  ROOM.U.flame.forEach((f, i) => { f.scale.y = 1 + .25 * Math.sin(t * 11 + i * 2); });
  MAG.update(t);
  // caméra (secousses comiques sur les explosions)
  const shot = shotAt(t); const cv = shot.f(t);
  let shk = 0; for (const a of [EV.BOOM, EV.BOOM2, EV.SNAP2, EV.TREEFALL + .5, EV.SANTA]) if (t > a && t < a + .5) shk += Math.sin((t - a) * 50) * Math.exp(-(t - a) * 7);
  const hand = .004 * Math.sin(t * 1.9) + .003 * Math.sin(t * 3.1 + 1) + (within(t, EV.CHASE, EV.SANTA) ? .02 * Math.sin(t * 9) : 0);
  cam.position.copy(cv.p).add(V(hand + shk * .04, hand * .7 + shk * .03, 0)); cam.up.set(0, 1, 0); cam.fov = cv.fov; cam.updateProjectionMatrix(); cam.lookAt(cv.l);
  renderer.render(scene, cam);
  drawOverlay(og, t, { chunks: CHUNKS });
};
window.getShots = () => SHOTS.map((s, i) => ({ t0: s.t0, t1: SHOTS[i + 1] ? SHOTS[i + 1].t0 : EV.END }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
Promise.all([document.fonts.load('80px Anton'), document.fonts.ready]).then(() => { window.READY = true; });
