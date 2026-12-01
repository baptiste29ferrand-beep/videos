// TA VOITURE TOMBE DANS L'EAU — rendu déterministe : window.renderAt(t)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildCharacter } from './character.js';
import { buildWorld, waterH } from './sets/world.js';
import { buildCar, setStrap, drawCracks } from './sets/car.js';
import { toon, part, rng } from './toon.js';
import { buildChunks, drawOverlay } from './overlay.js';

const TL = window.TL, EV = TL.EV;
const Q = new URLSearchParams(location.search); const SC = +(Q.get('scale') || 1);
const glc = document.getElementById('gl'), ovc = document.getElementById('ov'), og = ovc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(1080 * SC), Math.round(1920 * SC), false);
glc.style.width = '1080px'; glc.style.height = '1920px'; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const FOG_AIR = new THREE.Color(0xb9c6cc), FOG_SEA = new THREE.Color(0x0f4a50);
scene.fog = new THREE.FogExp2(FOG_AIR.getHex(), .012);
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .03, 600);
const W = buildWorld(scene);
const C = buildCar(); scene.add(C.car);
const hero = buildCharacter('nico', { top: 0x6b7b8c, top2: 0x56636f, pants: 0x2d3a52, hair: 0x3a2618 });
scene.add(hero.root);
const phone = new THREE.Group(); part(phone, new RoundedBoxGeometry(.075, .15, .012, 2, .01), toon(0x16181f), .005); hero.R.arms[0].hand.add(phone); phone.position.set(.02, -.03, .05); phone.rotation.set(-.2, 0, 1.4);
const phScr = new THREE.Mesh(new THREE.PlaneGeometry(.066, .138), new THREE.MeshBasicMaterial({ color: 0x7fe0a0 })); phScr.position.z = .0065; phone.add(phScr);
hero.R.arms[1].hand.add(C.hammer); C.hammer.position.set(0, -.04, .05); C.hammer.rotation.set(.3, 0, 0);
const CHUNKS = buildChunks();

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ALT = t => t >= EV.ALT && t < EV.BACK;

// ---------------- voiture ----------------
function carState(t) {
  // chute -> impact -> flottaison -> enfoncement -> naufrage
  let x = 0, y, z, rx, rz = 0;
  if (t < EV.IMP) { const u = t; y = 1.45 - 3.2 * u - 4.9 * u * u; z = -2.6 + 5 * u; rx = .5 + .2 * u; }
  else {
    const u = t - EV.IMP;
    const dip = -1.05 * Math.exp(-u * 2.2) * Math.cos(u * 3.2);
    let base = lerp(-.5, -.95, ss(2, 21.6, t)); base = lerp(base, -1.35, ss(21.6, 26.5, t)); base = lerp(base, -1.9, ss(26.5, 29, t));
    if (t > 28.5) base -= Math.pow(Math.max(0, t - 28.5), 1.35) * .9;
    y = base + dip * (u < 3 ? 1 : 0) - .2 * Math.exp(-u * 2.2) + Math.sin(t * 1.7) * .03 * (t < 26 ? 1 : 0);
    z = lerp(-.6, 0, ss(EV.IMP, 2.2, t)) + (t > 28 ? (t - 28) * .25 : 0);
    rx = lerp(.72, .1, ss(EV.IMP, 2.6, t)) + .05 * Math.sin(t * 1.3) * (t < 26 ? 1 : 0); rx = lerp(rx, .28, ss(14, 26, t)); rx = lerp(rx, .75, ss(27, 33, t));
    rz = .05 * Math.sin(t * .9) - .06 + (t > 27 ? -(t - 27) * .02 : 0);
    if (ALT(t)) { y = -.82 + Math.sin(t * 1.7) * .03; rx = .22; }
  }
  return { x, y, z, rx, rz };
}
// niveau d'eau dans l'habitacle (local)
function inLevel(t) { if (t < 2) return .2; let l = lerp(.28, .42, ss(2, 10.5, t)); l = lerp(l, .72, ss(11, 21.6, t)); l = lerp(l, .98, ss(21.6, 26.3, t)); l = lerp(l, 1.7, ss(26.3, 29, t)); if (ALT(t)) l = lerp(.66, .9, ss(EV.SHATTER, EV.BACK, t)); return l; }
function winOpen(t) { if (ALT(t)) return 0; return ss(EV.WDOWN, EV.WOPEN, t); }

// ---------------- personnage ----------------
const HIP = V(.4, .66, -.1);
function look(t, base) { return base; }
function heroState(t) {
  const st = { t, seated: 1, breath: .02, blink: 1, look: [0, 0], mouth: {}, armR: { f: 1.15, o: .1, e: .55, tw: 0 }, armL: { f: 1.15, o: .1, e: .55 }, x: HIP.x, y: HIP.y, z: HIP.z };
  const blinkAt = (k) => { const ph = (t * .37 + k) % 1; return ph < .035 ? .1 : 1; };
  st.blink = blinkAt(.2);
  const shake = (a) => Math.sin(t * 31) * a;
  if (t < EV.DOOR) {           // panique
    const p = ss(EV.IMP, EV.IMP + .3, t);
    st.wide = 1 * p; st.browUp = .8 * p; st.browAng = .7 * p; st.mouth = { open: .35 + .35 * p + .1 * Math.sin(t * 9), wide: .1 }; st.hp = -.1 * p + shake(.02);
    st.hy = Math.sin(t * 2.6) * .45 * ss(1.6, 2.2, t); st.look = [Math.sin(t * 2.6) * .6, .1];
    st.armR = { f: lerp(1.15, 1.6, p), o: .15, e: lerp(.55, 1.3, p) }; st.armL = { ...st.armR };
    if (t > EV.FACE1) { st.armR = { f: 1.2 + .1 * Math.sin(t * 7), o: .2, e: 1.2 }; st.armL = { f: 1.25, o: .25, e: 1.2 }; }
    st.lean = -.15 * Math.exp(-(t - EV.IMP) * 3) * (t > EV.IMP ? 1 : 0); st.blink = 1;
  } else if (t < EV.BELT) {    // pousse la portière
    const p = ss(EV.DOOR, EV.DOOR + .35, t), push = .5 + .5 * Math.sin((t - EV.DOOR) * 9);
    st.twist = .45 * p; st.hy = .6 * p; st.look = [.4, -.1]; st.roll = .12 * p;
    st.armL = { f: lerp(1.15, .75, p), o: lerp(.1, 1.1, p), e: lerp(.55, .25 - .2 * push, p) };
    st.armR = { f: lerp(1.15, .9, p), o: lerp(.1, -.2, p), e: lerp(.55, 1.4, p), tw: .3 };
    st.squint = .5 * push; st.wide = .5 * (1 - push); st.browAng = .9; st.mouth = { open: .1, wide: .9 };
    st.x = HIP.x + .06 * p;
    if (t > EV.LEAK) { const q = ss(EV.LEAK, EV.LEAK + .3, t); st.twist = .45 * (1 - q); st.hy = lerp(.6, .1, q); st.hp = .45 * q; st.look = [0, -.8]; st.wide = 1; st.squint = 0; st.mouth = { open: .5, wide: .2 }; st.armL = { f: 1.1, o: .2, e: 1.2 }; st.armR = { f: 1.1, o: .2, e: 1.2 }; st.roll = 0; }
  } else if (t < EV.FOCUS || ALT(t)) {
    if (ALT(t)) {              // situation alternative : brise-vitre
      const h = ss(EV.HAMMER - .5, EV.HAMMER, t), back = ss(EV.STRIKE - .55, EV.STRIKE - .12, t), hit = ss(EV.STRIKE - .12, EV.STRIKE, t), rel = ss(EV.STRIKE + .3, EV.STRIKE + .9, t);
      st.twist = .35 * h; st.hy = .55 * h; st.look = [.6, .25]; st.squint = .3; st.browAng = -.3; st.mouth = { open: .05, wide: .6 };
      st.armL = { f: lerp(.9, 1.35, h) + back * .3 - hit * .45, o: lerp(.3, .95, h) - back * .25 + hit * .5, e: lerp(1, 1.5, h) + back * .4 - hit * .9 };
      st.armR = { f: 1.0, o: .1, e: 1.1 };
      if (t > EV.STRIKE) { st.wide = .6 * (1 - rel); st.hp = -.05; }
      st.blink = t > EV.STRIKE - .03 && t < EV.STRIKE + .1 ? .1 : 1;
    } else if (t < EV.BTN) {   // ceinture
      const r = ss(EV.BELT + .1, EV.BELT + .55, t), c = ss(EV.CLICK, EV.CLICK + .15, t), back = ss(EV.CLICK + .25, EV.CLICK + .8, t);
      st.hp = .5 * r; st.hy = -.25 * r; st.look = [-.4, -.9]; st.browAng = -.2; st.squint = .2; st.mouth = { open: .05, wide: .5 };
      st.armR = { f: lerp(1.15, .35, r) + .3 * back, o: lerp(.1, .05, r), e: lerp(.55, 1.05 + .1 * c, r) - .4 * back, tw: -.3 * r };
      st.armL = { f: lerp(1.15, .55, r), o: .35 * r, e: lerp(.55, 1.4, r) };
      st.twist = -.15 * r;
    } else {                   // bouton de vitre
      const r = ss(EV.BTN, EV.BTN + .4, t), pr = ss(EV.PRESS - .1, EV.PRESS, t);
      st.twist = .3 * r; st.hy = .55 * r; st.hp = .35 * r; st.look = [.5, -.6]; st.squint = .3; st.browAng = -.35; st.mouth = { open: 0, wide: .4 };
      st.armL = { f: lerp(1.15, .75, r), o: lerp(.1, .75, r) + .05 * pr, e: lerp(.55, 1.25, r) + .1 * pr };
      st.armR = { f: 1.0, o: .1, e: 1.1 };
      if (t > EV.WOPEN - .6) { const q = ss(EV.WOPEN - .6, EV.WOPEN, t); st.hp = lerp(.35, 0, q); st.look = [.8, .1]; }
    }
  } else if (t < EV.CLIMB) {   // concentration puis vers la fenêtre (retour situation principale)
    const q = ss(EV.FOCUS, EV.FOCUS + .4, t);
    st.twist = .5 * q; st.hy = .7 * q; st.look = [.7, .1]; st.squint = .35; st.browAng = -.4; st.mouth = { open: .05, wide: .5 }; st.breath = .05;
    st.armL = { f: 1.3, o: .9, e: .9 }; st.armR = { f: 1.2, o: .3, e: .9 };
    if (t > EV.BACK) { const g = ss(EV.BACK, EV.CLIMB, t); st.x = lerp(HIP.x, .75, g); st.y = lerp(HIP.y, .95, g); st.z = HIP.z; st.ry = Math.PI / 2 * g; st.twist = .5 * (1 - g); st.hy = .7 * (1 - g); st.seated = lerp(1, .6, g);
      st.armL = { f: 1.45, o: .3, e: .5 }; st.armR = { f: 1.4, o: .25, e: .6 }; st.hp = -.1; st.look = [0, .2]; st.rx = .3 * g; }
  } else if (t < EV.DIVE + .6) {  // sort par la fenêtre
    const g = ss(EV.CLIMB, EV.DIVE + .4, t);
    st.x = lerp(.75, 1.6, g); st.y = lerp(.95, 1.1, g); st.z = HIP.z; st.ry = Math.PI / 2; st.seated = lerp(.6, .1, g); st.rx = lerp(.55, .2, g);
    st.armL = { f: 1.5 - .35 * Math.sin(t * 5), o: .35, e: .5 + .3 * Math.sin(t * 5) }; st.armR = { f: 1.5 + .35 * Math.sin(t * 5), o: .35, e: .5 - .3 * Math.sin(t * 5) };
    st.hp = -.6; st.look = [0, .6]; st.squint = .45; st.browAng = .3; st.mouth = { open: 0, wide: .8 }; st.walk = t * 7; st.legSpread = .15;
  } else {                     // nage (monde)
    st.seated = .15; st.walk = t * 6; st.legSpread = .12; st.rx = -.2; st.hp = -.4; st.look = [0, .7]; st.squint = .25; st.browAng = .3; st.mouth = { open: 0, wide: .5 };
    const sw = t * 3.2; st.armL = { f: 2.2 + .8 * Math.sin(sw), o: .5 + .4 * Math.cos(sw), e: .4 }; st.armR = { f: 2.2 + .8 * Math.sin(sw + .6), o: .5 + .4 * Math.cos(sw + .6), e: .4 };
    if (t > EV.SURF) {          // surface : respiration, soulagement
      const g = ss(EV.GASP, EV.GASP + .4, t), rel = ss(35.8, 36.6, t);
      st.rx = 0; st.hp = lerp(-.4, -.1, g) + .05 * Math.sin(t * 3); st.mouth = { open: lerp(.8, .25, rel) * (1 - .5 * Math.sin(t * 4) ** 2), wide: .2, smile: .3 * rel }; st.wide = .6 * (1 - rel); st.squint = .6 * rel; st.browAng = .4 * (1 - rel); st.browUp = .4;
      st.look = [0, 0]; st.armL = { f: .9 + .4 * Math.sin(t * 2.4), o: 1.1, e: .5 }; st.armR = { f: .9 + .4 * Math.sin(t * 2.4 + 1), o: 1.1, e: .5 }; st.walk = t * 3; st.blink = 1;
    }
  }
  if (t >= EV.BANK) {          // berge : assis, appelle les secours
    const ph = ss(EV.BANK + .2, EV.BANK + .9, t);
    Object.assign(st, { seated: 1, rx: 0, walk: 0, legSpread: .12, hp: .05, hy: 0, twist: 0, roll: 0, ry: Math.PI, breath: .05, look: [.2, -.1], squint: .2, browAng: .3, browUp: .2, mouth: { open: .08 + .2 * Math.max(0, Math.sin(t * 6)) * (t < EV.FINAL ? 1 : 0), wide: .3, smile: 0 } });
    st.armR = { f: lerp(.5, .55, ph), o: lerp(.3, .55, ph), e: lerp(.4, 2.35, ph), tw: .2 }; st.armL = { f: .5, o: .25, e: .5 };
    st.sweat = 1 + ((t * .8) % 1); st.blink = (t % 3.1) < .1 ? .1 : 1;
    if (t > EV.FINAL) { st.look = [0, 0]; st.squint = .1; st.browAng = .15; st.hy = 0; st.mouth = { open: 0, wide: .3, smile: .05 }; st.blink = 1; }
  }
  st.phone = t >= EV.BANK; st.hammer = ALT(t) && t > EV.HAMMER - .5;
  return st;
}
// position de nage dans le monde
function swimPos(t, exitW) {
  const p = exitW.clone();
  const u = cl((t - EV.DIVE) / (EV.SURF - EV.DIVE));
  const depth = Math.sin(u * Math.PI) * 2.6 * (1 - u * .4);
  p.y = lerp(exitW.y, -.55, u) - depth * (u < .5 ? u * 2 : 1) * (u < .97 ? 1 : 0);
  p.y = lerp(exitW.y - .6, -.45, ss(0, 1, u)) - Math.sin(u * Math.PI) * 2.2;
  p.x = exitW.x + u * 1.4; p.z = exitW.z - u * .6;
  if (t > EV.SURF) { p.y = -.45 + waterH(p.x, p.z, t) * .8 + .08 * Math.exp(-(t - EV.SURF) * 3) * 3; }
  return p;
}

// ---------------- plans ----------------
const carM = new THREE.Matrix4(), carQ = new THREE.Quaternion();
const CL = (x, y, z) => V(x, y, z).applyMatrix4(carM);
const headW = () => { hero.root.updateMatrixWorld(true); return hero.R.head.getWorldPosition(new THREE.Vector3()); };
const handW = (i) => { hero.root.updateMatrixWorld(true); return hero.R.arms[i].hand.getWorldPosition(new THREE.Vector3()); };
let EXITW = V(1.6, -.4, 0);
const SHOTS = [
  // 0 extérieur : chute + impact
  { t0: 0, f: t => ({ p: V(6.2 - t * .6, .35 + .05 * Math.sin(t * 2), 5.2 - t * .4), l: lerp3(V(0, .9, -1.5), V(0, -.1, .2), ss(0, 1.2, t)), fov: 46 }) },
  // 1 POV pare-brise
  { t0: EV.POV1, pov: true, f: t => { const h = CL(.4, 1.36, .12); return { p: h, l: CL(.4 + .15 * Math.sin(t * 2.2), 1.05, 2.5), fov: 62, up: 'car' }; } },
  // 2 visage panique
  { t0: EV.FACE1, f: t => ({ p: CL(.05, 1.22, .9 - (t - EV.FACE1) * .05), l: CL(.4, 1.3, -.1), fov: 52, up: 'car' }) },
  // 3 portière poussée (depuis siège passager)
  { t0: EV.DOOR, f: t => ({ p: CL(-.4, 1.3, .45), l: CL(.85, .85, -.25), fov: 56 + (t - EV.DOOR) * 1.5, up: 'car' }) },
  // 4 gros plan : l'eau entre
  { t0: EV.LEAK, f: t => ({ p: CL(.72, 1.0, -.72 + (t - EV.LEAK) * .03), l: CL(.86, .5, .05), fov: 56, up: 'car' }) },
  // 5 POV : ceinture (mains)
  { t0: EV.BELT, f: t => ({ p: CL(-.5, 1.2, .6), l: CL(.25, .65, -.05), fov: 50 - (t - EV.BELT) * 2, up: 'car' }) },
  // 6 gros plan bouton + vitre qui descend
  { t0: EV.BTN, f: t => ({ p: CL(.55, 1.3, -.95), l: CL(.9, 1.05, 0), fov: 55 - (t - EV.BTN) * 2, up: 'car' }) },
  // 7 concentration (visage)
  { t0: EV.FOCUS, f: t => { const h = headW(); return { p: CL(.95 - .04 * (t - EV.FOCUS), 1.32, .5), l: h, fov: 48 - (t - EV.FOCUS) * 2, up: 'car' }; } },
  // 8 ALT : POV vitre fermée, main + brise-vitre
  { t0: EV.ALT, alt: true, f: t => ({ p: CL(.62, 1.05, .7), l: CL(.88, 1.25, -.15), fov: 60 - (t - EV.ALT) * 2, up: 'car' }) },
  { t0: EV.HAMMER + .3, alt: true, f: t => ({ p: CL(1.6, 1.25, .2), l: CL(.4, 1.2, -.1), fov: 50 - (t - EV.HAMMER) * 2, up: 'car' }) },
  // 9 ALT : vitre qui éclate (plan latéral)
  { t0: EV.SHATTER - .05, alt: true, f: t => ({ p: CL(.55, 1.15, .75), l: CL(.9, 1.2, -.1), fov: 55 + (t - EV.SHATTER) * 3, up: 'car' }) },
  // 10 ALT : vitre brisée, eau qui entre
  { t0: EV.ALTOUT, alt: true, pov: true, f: t => ({ p: CL(.3, 1.3, -.05), l: CL(1, 1.0, .1), fov: 60, up: 'car' }) },
  // 11 retour : extérieur, la voiture s'enfonce, il passe par la fenêtre
  { t0: EV.BACK, f: t => ({ p: V(4.3, .55, 1.6 - (t - EV.BACK) * .15), l: CL(.9, 1.0, -.1), fov: 44 }) },
  // 12 il sort (au ras de l'eau)
  { t0: EV.CLIMB, f: t => { const h = headW(); return { p: V(3.2, .25, 2.2), l: h.add(V(0, -.3, 0)), fov: 48 }; } },
  // 13 la caméra passe sous l'eau
  { t0: EV.DIVE, f: t => { const k = ss(EV.DIVE + .4, EV.UNDER - .3, t); return { p: V(3.4 - k * .6, lerp(.5, -2.6, k), 2.6 + k * .8), l: lerp3(CL(.9, 1.0, 0), CL(.6, .8, .5), k), fov: 52 }; } },
  // 14 sous l'eau : la voiture coule, il remonte
  { t0: EV.UNDER, f: t => { const h = headW(), c = CL(0, .6, .3); return { p: V(h.x + 2.6, h.y - 1.0 - (t - EV.UNDER) * .2, h.z + 3.6), l: h.clone().lerp(c, .45), fov: 58 }; } },
  // 15 sous l'eau : contre-plongée vers la lumière
  { t0: EV.LOOKUP, f: t => { const h = headW(); return { p: V(h.x + 1.7, h.y - 2.4, h.z + 2.6), l: h.add(V(0, .4, 0)), fov: 52 }; } },
  // 16 surface : il reprend sa respiration
  { t0: EV.SURF, f: t => { const h = headW(); return { p: V(h.x + .1, .12 + .04 * Math.sin(t * 2), h.z + 1.6), l: h.add(V(0, -.05, 0)), fov: 40 }; } },
  // 17 berge : appel des secours
  { t0: EV.BANK, f: t => { const h = headW(); return { p: V(h.x - 2.3 + (t - EV.BANK) * .06, h.y + .15, h.z - 2.2 + (t - EV.BANK) * .1), l: h.add(V(.1, .05, 0)), fov: 46 }; } },
  // 18 final : face caméra
  { t0: EV.FINAL, f: t => { const h = headW(); return { p: V(h.x, h.y + .02, h.z - 1.15 + (t - EV.FINAL) * .1), l: h, fov: 36 }; } },
];
function lerp3(a, b, k) { return a.clone().lerp(b, k); }
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };

// ---------------- particules ----------------
const R = rng(5); const SP = Array.from({ length: 700 }, () => ({ a: R() * Math.PI * 2, v: 2 + R() * 6.5, up: 3 + R() * 7, r: .012 + R() * .05, d: R() * .25, side: R() }));
const BU = Array.from({ length: 400 }, () => ({ x: (R() - .5), z: (R() - .5), r: .015 + R() * .06, ph: R(), sp: .6 + R() * 1.2, src: R() }));
const SH = Array.from({ length: 140 }, () => ({ y: R() - .5, z: R() - .5, vx: -.5 - R() * 1.5, vy: (R() - .3) * 1.5, vz: (R() - .5) * 1.5, r: .008 + R() * .02, rx: R() * 6, ry: R() * 6 }));
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
function updSpray(t) {
  const imp = V(0, 0, 1.2); let n = 0;
  for (let i = 0; i < SP.length; i++) { const s = SP[i]; const dt = t - EV.IMP - s.d * .3; let vis = dt > 0 && dt < 2.2;
    if (vis) { const cx = Math.cos(s.a), cz = Math.sin(s.a); P3.set(imp.x + cx * (s.v * dt * .55 + .6), imp.y + s.up * dt - 4.9 * dt * dt, imp.z + cz * (s.v * dt * .45 + .6) - (s.side > .5 ? 1.2 : 0)); if (P3.y < -.05 && dt > .2) vis = false; }
    const sc = vis ? s.r * (1 + dt * .5) : 0; M4.compose(vis ? P3 : V(0, -99, 0), Q4.identity(), S3.set(sc, sc * 2.2, sc)); W.spray.setMatrixAt(i, M4); }
  W.spray.instanceMatrix.needsUpdate = true;
  const rk = cl((t - EV.IMP) / 2.5); W.ring.visible = t > EV.IMP && rk < 1; W.ring.position.set(imp.x, .05, imp.z); W.ring.scale.setScalar(.5 + rk * 7); W.ring.material.opacity = .7 * (1 - rk);
}
function updBubbles(t, carW, heroW, under) {
  for (let i = 0; i < BU.length; i++) { const b = BU[i]; let vis = false;
    if (t > EV.DIVE - .3 && t < EV.BANK) {
      const per = 2.4 / b.sp, ph = ((t * b.sp * .4 + b.ph) % 1);
      const fromHero = b.src < .45; const src = fromHero ? heroW : carW;
      const rise = ph * (fromHero ? 2.5 : 8);
      P3.set(src.x + b.x * (fromHero ? .5 : 1.8) + Math.sin(t * 3 + i) * .05, src.y + (fromHero ? .5 : .8) + rise, src.z + b.z * (fromHero ? .5 : 2.5));
      vis = P3.y < -.05 && (t < EV.SURF || !fromHero);
    }
    const r = vis ? b.r * (1 + .15 * Math.sin(t * 9 + i)) : 0; M4.compose(vis ? P3 : V(0, -99, 0), Q4.identity(), S3.set(r, r * .85, r)); W.bubbles.setMatrixAt(i, M4); }
  W.bubbles.instanceMatrix.needsUpdate = true;
}
function updShards(t) {
  const on = ALT(t) && t > EV.SHATTER; C.shards.visible = on;
  for (let i = 0; i < SH.length; i++) { const s = SH[i]; const dt = cl(t - EV.SHATTER, 0, 3); const k = Math.min(dt, .5) + (dt > .5 ? (dt - .5) * .15 : 0);
    P3.set(.88 + s.vx * k, 1.2 + s.y * .45 + s.vy * k - 2 * k * k, .05 + s.z * .7 + s.vz * k); if (P3.y < inLevel(t)) P3.y = inLevel(t) - .02 - s.r;
    E3.set(s.rx + dt * 5, s.ry + dt * 4, 0); Q4.setFromEuler(E3); const r = on ? s.r : 0; M4.compose(P3, Q4, S3.set(r, r * .3, r)); C.shards.setMatrixAt(i, M4); }
  C.shards.instanceMatrix.needsUpdate = true;
}

// ---------------- rendu ----------------
window.__D = { cam, C, W, scene, hero };
let lastCrack = -1;
window.renderAt = (t) => {
  const shot = shotAt(t);
  // voiture
  const cs = carState(t); C.car.position.set(cs.x, cs.y, cs.z); C.car.rotation.set(cs.rx, 0, cs.rz); C.car.updateMatrixWorld(true); carM.copy(C.car.matrixWorld); carQ.copy(C.car.quaternion);
  const lvl = inLevel(t); C.inWater.scale.y = Math.max(.001, lvl - .26); C.inWater.position.y = .26 + (lvl - .26) / 2; C.inSurf.position.y = lvl;
  { const q = C.inSurf.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setZ(i, .015 * Math.sin(x * 9 + t * 5) + .012 * Math.sin(y * 7 - t * 4)); } q.needsUpdate = true; }
  C.inWater.visible = C.inSurf.visible = t > EV.IMP + .5 && lvl < 1.6;
  const wo = winOpen(t); C.win.position.y = -.46 * wo;
  const broken = ALT(t) && t > EV.SHATTER; C.winGlass.visible = !broken; C.winEdge.visible = !broken || wo > 0;
  const ck = ALT(t) && t > EV.STRIKE ? ss(EV.STRIKE, EV.STRIKE + .12, t) : 0; C.crack.visible = ck > 0 && !broken; if (Math.abs(ck - lastCrack) > .01) { drawCracks(C, ck); lastCrack = ck; }
  C.btnLed.material.color.setHex(t > EV.PRESS && t < EV.WOPEN && !ALT(t) ? 0x55ff88 : 0xff9a3a);
  // ceinture
  const rel = ALT(t) ? 1 : ss(EV.CLICK, EV.CLICK + .5, t);
  const chest = HIP.clone().add(V(-.12, .38, .14)), hip2 = V(.64, .66, .05);
  const tong = C.buckleP.clone().lerp(V(.82, 1.0, -.25), rel);
  if (rel < .02) { setStrap(C.strap1, C.anchor, chest); setStrap(C.strap2, chest, C.buckleP.clone().add(V(0, .06, 0))); }
  else { setStrap(C.strap1, C.anchor, tong); setStrap(C.strap2, tong, V(.83, .5, -.25).lerp(tong, .3)); }
  C.tongue.position.copy(rel < .02 ? C.buckleP.clone().add(V(0, .08, 0)) : tong);
  C.strap1.visible = C.strap2.visible = t < EV.BACK || ALT(t);
  C.buckleBtn.position.y = .645 - (t > EV.CLICK - .1 && t < EV.CLICK + .15 ? .012 : 0);
  C.dashLight.intensity = t < EV.UNDER ? .9 + .25 * Math.sin(t * 13) * (t > EV.LEAK ? 1 : 0) : .3;
  for (const l of C.lights) l.material.emissiveIntensity = t > 30 ? 2.2 * (Math.sin(t * 23) > -.6 ? 1 : .2) : 1.6;
  C.screen.material.color.setHex(t > 8 && Math.sin(t * 15) > .3 ? 0x113355 : 0x5fb4ff);
  // personnage
  const st = heroState(t);
  const inCar = t < EV.DIVE + .6;
  if (inCar) { if (hero.root.parent !== C.car) C.car.add(hero.root); hero.pose(st); }
  else { if (hero.root.parent !== scene) scene.add(hero.root);
    if (t >= EV.BANK) { hero.pose({ ...st, x: 1.2, y: .5, z: 9.25 }); }
    else { const p = swimPos(t, EXITW); hero.pose({ ...st, x: p.x, y: p.y, z: p.z, ry: lerp(Math.PI / 2 + .3, .15, ss(EV.SURF - .3, EV.SURF + .2, t)) }); } }
  if (inCar) { hero.root.updateMatrixWorld(true); EXITW = hero.root.getWorldPosition(new THREE.Vector3()); }
  phone.visible = st.phone; C.hammer.visible = !!st.hammer;
  hero.root.visible = !(shot.pov && t < EV.BANK) || true;
  // tête cachée en POV (pas d'intérieur de crâne à l'écran)
  hero.R.head.visible = !shot.pov; hero.R.neck.children.forEach(c => { if (c !== hero.R.head) c.visible = !shot.pov; });
  for (const j of C.jets) { const on = t > EV.DOOR + .6 && t < EV.BACK && !(ALT(t) && t > EV.SHATTER); j.visible = on; const L = .35 + .12 * Math.sin(t * 17 + j.userData.i * 2); j.scale.set(1 + .3 * Math.sin(t * 23 + j.userData.i), L, 1); j.position.x = .86 - L * .45; }
  // eau / effets
  W.water.material.uniforms.uT.value = t; W.water.material.uniforms.uFoamC.value.set(0, 0, .5); W.water.material.uniforms.uFoam.value = t > EV.IMP ? Math.max(.25, 1 - (t - EV.IMP) * .15) : 0;
  updSpray(t);
  const carW = CL(0, .9, 0); updBubbles(t, carW, headW(), 0); updShards(t);
  for (const w of W.weeds) w.rotation.z = Math.sin(t * 1.2 + w.userData.ph) * .15;
  for (const s of W.shafts) s.material.opacity = .05 + .035 * Math.sin(t * .8 + s.userData.ph);
  // caméra
  let cv = shot.f(t);
  if (Q.get('cam')) { const a = Q.get('cam').split(',').map(Number); cv = { p: CL(a[0], a[1], a[2]), l: CL(a[3], a[4], a[5]), fov: a[6] || 50, up: 'car' }; }
  let shk = 0; for (const a of [EV.IMP, EV.STRIKE, EV.SHATTER]) if (t > a && t < a + .7) shk += Math.sin((t - a) * 47) * Math.exp(-(t - a) * 6) * (a === EV.IMP ? 2.2 : 1);
  const hand = .004 * Math.sin(t * 2.3) + .003 * Math.sin(t * 3.7 + 1);
  cam.position.copy(cv.p).add(V(shk * .03 + hand, shk * .04 + hand * .8, 0));
  cam.up.copy(cv.up === 'car' ? V(0, 1, 0).applyQuaternion(carQ).lerp(V(0, 1, 0), .4).normalize() : V(0, 1, 0));
  cam.fov = cv.fov; cam.aspect = 1080 / 1920; cam.updateProjectionMatrix(); cam.lookAt(cv.l);
  // sous l'eau ?
  const under = cam.position.y < waterH(cam.position.x, cam.position.z, t) - .02;
  W.under.visible = under; W.under.position.set(cam.position.x * .0, 0, 0);
  scene.fog.color.copy(under ? FOG_SEA : FOG_AIR); scene.fog.density = under ? .16 : .012;
  W.water.material.uniforms.uFog.value.copy(under ? FOG_SEA : FOG_AIR); W.water.material.uniforms.uFogD.value = under ? .16 : .012;
  W.hemi.color.setHex(under ? 0x7fd0d0 : 0xd6e4ee); W.hemi.intensity = under ? 1.2 : 1.5; W.sun.intensity = under ? .6 : 1.9;
  W.sky.visible = !under;
  renderer.setViewport(0, 0, 1080 * SC, 1920 * SC); renderer.render(scene, cam);
  drawOverlay(og, t, { shot, chunks: CHUNKS, under, alt: ALT(t), pov: shot.pov, gl: glc });
};
window.getShots = () => SHOTS.map((s, i) => ({ t0: s.t0, t1: SHOTS[i + 1] ? SHOTS[i + 1].t0 : EV.END }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
Promise.all([document.fonts.load('80px Anton'), document.fonts.ready]).then(() => { window.READY = true; });
