// QUAND TU RENTRES CHEZ TES PARENTS POUR NOËL — rendu déterministe : window.renderAt(t)
import * as THREE from 'three';
import { buildCharacter } from './character.js';
import { toon, part, G } from './toon.js';
import { buildRoom } from './sets/nsets.js';
import { buildApartment } from './sets/apt.js';
import { buildExterior, buildLaundry, buildBedroom, buildFridge, buildFeast } from './sets/props.js';
import { buildChunks, drawOverlay } from './overlay.js';

const TL = window.TL, EV = TL.EV, L = TL.L;
const Q = new URLSearchParams(location.search); const SC = +(Q.get('scale') || 1);
const glc = document.getElementById('gl'), ovc = document.getElementById('ov'), og = ovc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(1080 * SC), Math.round(1920 * SC), false);
glc.style.width = '1080px'; glc.style.height = '1920px'; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .03, 200);
const hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.4); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe2b8, 1.6); key.position.set(2.5, 4, 3.5); scene.add(key);
const fill = new THREE.DirectionalLight(0x9ab8ff, .5); fill.position.set(-3, 2, 2); scene.add(fill);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const within = (t, a, b) => t >= a && t < b;

// ---------- décors ----------
const XE = 60, XL = -40, XB = -60, XA = 40;
const ROOM = buildRoom(scene);
const APT = buildApartment(scene); APT.A.position.x = XA; APT.U.tree.visible = false; if (APT.U.treeLight) APT.U.treeLight.intensity = 0;
const EXT = buildExterior(scene, XE), LAU = buildLaundry(scene, XL), BED = buildBedroom(scene, XB);
APT.A.children.forEach(m => { if (m.position && Math.abs(m.position.x + 4.15) < .01 && Math.abs(m.position.z - 1.0) < .01 && Math.abs(m.position.y - .95) < .01) m.visible = false; });
const FR = buildFridge(APT.A, -4.17, 1.0);
const FEAST = buildFeast(ROOM.room, .9, 1.3); FEAST.plate.position.set(0, .82, -.22);
const warmL = new THREE.PointLight(0xffc27a, 2.2, 7, 1.4); warmL.position.set(.5, 2.4, 1.2); scene.add(warmL);
const aptL = new THREE.PointLight(0x9ab8ff, 0, 8, 1.3); aptL.position.set(XA - 1, 2.6, .5); scene.add(aptL);

// ---------- personnages (mêmes rigs que les vidéos précédentes) ----------
const mk = (id, o) => { const c = buildCharacter(id, o); scene.add(c.root); return c; };
const HC = { pants: 0x2b3756, hair: 0x5b3a22 };
const H = {
  coat: mk('nico', { ...HC, top: 0xc8433a, top2: 0xa8352d }),
  tee: mk('nico', { ...HC, top: 0xf4f4f2, top2: 0xdedede }),
  pj: mk('nico', { ...HC, top: 0x7fa8e0, top2: 0x6a92c8, pants: 0x7fa8e0 }),
  pulls: mk('nico', { ...HC, top: 0x6f7a48, top2: 0x5a643a }),
  xmas: mk('nico', { ...HC, top: 0xb3202a, top2: 0x2f7a3e }),
};
// trois pulls + bonnet (froid)
{ const R = H.pulls.R; R.spine.children[0].scale.set(1.35, 1.1, 1.1);
  part(R.spine, new THREE.TorusGeometry(.125, .05, 10, 24), toon(0xd94b4b), .01, [0, .5, -.02], [Math.PI / 2 + .3, 0, 0]);
  part(R.spine, new THREE.TorusGeometry(.115, .045, 10, 24), toon(0x3fa8ff), .01, [0, .54, -.02], [Math.PI / 2 + .3, 0, 0]);
  part(R.head, G.sphere(.19, 20, 12), toon(0x3a6a9a), .012, [0, .06, -.02], null, [1.02, .85, 1.02]); part(R.head, G.sphere(.06, 10, 8), toon(0xf4f2ee), .008, [0, .24, -.02]); }
// bonnet de Noël (final)
{ const R = H.xmas.R; part(R.head, new THREE.ConeGeometry(.17, .32, 16), toon(0xd8202a), .01, [0, .24, -.03], [-.3, 0, 0]); part(R.head, new THREE.TorusGeometry(.16, .045, 8, 20), toon(0xf8f8f8), .008, [0, .13, -.02], [Math.PI / 2 - .2, 0, 0]); part(R.head, G.sphere(.05, 10, 8), toon(0xf8f8f8), .006, [0, .36, -.14]); }
const MOM = mk('mamie', { top: 0xb3202a, top2: 0x8a1820, hair: 0x7a5a40, pants: 0x3a3440, h: .93 });
const DAD = mk('vendeur', { top: 0x2f7a3e, top2: 0x256a33, hair: 0x8a8680, pants: 0x3a3a44, style: 'bald', h: 1.03 });
// lunettes de soleil (hôtel 5 étoiles)
const shades = new THREE.Group(); { const m = toon(0x111111); for (const s of [-1, 1]) part(shades, RB2(.1, .06, .02), m, .004, [s * .07, .03, .19]); part(shades, G.capsule(.008, .05, 2, 6), m, 0, [0, .045, .19], [0, 0, Math.PI / 2]); H.tee.R.head.add(shades); }
function RB2(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
// accessoires tenus
const handOf = (c, i) => c.R.arms[i].hand;
EXT.U.suitcase.position.set(0, -.75, .05); handOf(H.coat, 0).add(EXT.U.suitcase);
const sackBag = new THREE.Group(); part(sackBag, new THREE.SphereGeometry(.2, 12, 10), toon(0xe8d5b0), .01, [0, -.22, .05], null, [1, 1.2, .8]); part(sackBag, G.sphere(.08, 8, 6), toon(0x4fd16b), 0, [0, -.05, .05]); handOf(H.coat, 1).add(sackBag);
const bag2 = sackBag.clone(); handOf(DAD, 0).add(bag2);
const phone = null;
const CHUNKS = buildChunks();
const CHARS = [...Object.values(H), MOM, DAD];

// ---------- parole -> bouche ----------
function talk(who, t) { for (const l of TL.LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function mouthOf(who, t, base = {}) { const v = talk(who, t); if (v < .06) return base; const k = Math.sin(t * 21) * .5 + .5; return { open: Math.min(1, v * 1.05), wide: .25 + .3 * k, smile: base.smile || 0 }; }
const blinkAt = (t, k = 0) => ((t * .41 + k) % 1) < .03 ? .1 : 1;
const walkY = (w) => Math.abs(Math.sin(w)) * .02;

// ---------- états par scène ----------
const base = (t, o) => Object.assign({ t, visible: true, breath: .015, blink: blinkAt(t), look: [0, 0], mouth: {}, armR: { f: .05, o: .12, e: .15 }, armL: { f: .05, o: .12, e: .15 } }, o);
function states(t) {
  const S = new Map(); const set = (c, o) => S.set(c, base(t, o));
  const hY = .9, mY = .9 * .93, dY = .9 * 1.03;
  if (t < EV.FEAST) {                                       // arrivée, câlin, « t'as mangé ? »
    const X = XE; const op = ss(EV.DOOROPEN, EV.DOOROPEN + .5, t);
    const walkK = cl(t / EV.DOOROPEN); const hz = lerp(5.2, 1.25, ss(0, EV.DOOROPEN + .3, t));
    const hug = ss(EV.HUG, EV.HUG + .35, t) * (1 - ss(EV.ASK - .2, EV.ASK + .2, t));
    const hs = { x: X, y: hY + (t < EV.DOOROPEN + .3 ? walkY(t * 9) : 0), z: hz - .3 * hug, ry: Math.PI, walk: t < EV.DOOROPEN + .3 ? t * 9 : 0, look: [0, .1], mouth: mouthOf('hero', t, { smile: .6 }), armR: { f: .1, o: .15, e: .2 }, armL: { f: .1, o: .1, e: .2 } };
    if (t > EV.DOOROPEN) { hs.wide = .3 * (1 - hug); hs.mouth = mouthOf('hero', t, { smile: .8 }); }
    if (hug > 0) { Object.assign(hs, { sq: -.08 * hug * (1 + .3 * Math.sin(t * 7)), wide: .9 * hug, mouth: { open: .25 * hug, wide: .6 }, armL: { f: lerp(.1, 1.2, hug), o: lerp(.1, .45, hug), e: lerp(.2, 1.1, hug) }, armR: { f: .1, o: .15, e: .2 }, hp: -.15 * hug, hy: .3 * hug, blink: 1 }); }
    if (t > EV.ASK) { Object.assign(hs, { look: [0, .2], mouth: mouthOf('hero', t, { smile: .5 }), hp: .1 }); if (within(t, L.H1.s, L.H1.e + .3)) { hs.armL = { f: .5, o: .3, e: 1.3, hz: .5 }; hs.hy = -.15; hs.squint = .2; } }
    set(H.coat, hs);
    const mz = lerp(-.6, .45, ss(EV.DOOROPEN + .1, EV.HUG, t));
    set(MOM, { x: X, y: mY, z: mz, ry: 0, look: [0, .35], browUp: .5, wide: .4 * op, mouth: mouthOf('mom', t, { smile: .9 }), squint: hug * .7, armR: { f: lerp(.1, 1.35, hug) + .5 * ss(EV.DOOROPEN, EV.HUG, t) * (1 - hug), o: lerp(.15, .25, hug), e: lerp(.2, 1.3, hug) }, armL: { f: lerp(.1, 1.35, hug) + .5 * ss(EV.DOOROPEN, EV.HUG, t) * (1 - hug), o: lerp(.15, .25, hug), e: lerp(.2, 1.3, hug) }, hp: -.25, hy: -.3 * hug, visible: t > EV.DOOROPEN - .1 });
    if (t > EV.ASK) { const m = S.get(MOM); Object.assign(m, { squint: .1, armR: { f: 1.2, o: .3, e: .9 }, armL: { f: 1.2, o: .3, e: .9 }, browAng: within(t, L.M1.s, L.M1.e + .3) ? .7 : .3, look: [0, .4] }); }
    EXT.U.door.rotation.y = 1.7 * op;
  } else if (t < EV.COLD) {                                 // repas gargantuesque
    const X = 0; const lk = t > EV.LOOKCAM;
    set(H.tee, { x: .9, y: .52, z: .55, ry: 0, seated: 1, look: lk ? [0, 0] : [-.1, -.6], wide: lk ? 1 : .4, browUp: lk ? .8 : .3, browAng: lk ? .6 : .2, sweat: lk ? 1 + ((t * .8) % 1) : 0, mouth: lk ? { open: .2, wide: .3 } : { open: .05, wide: .5 }, armR: { f: .9, o: .15, e: 1.2 }, armL: { f: .9, o: .15, e: 1.2 }, hp: lk ? 0 : .2, blink: lk ? 1 : blinkAt(t) });
    const lad = Math.sin((t - EV.FEAST) * 6);
    set(MOM, { x: 1.85, y: mY, z: .75, ry: -1.2, look: [.3, -.4], browAng: .6, browUp: .4, mouth: mouthOf('mom', t, { smile: .4 }), armR: { f: 1.0 + .25 * lad, o: .1, e: .6 }, armL: { f: .4, o: .2, e: .8 }, hp: .15 });
  } else if (t < EV.WARM) {                                 // appart froid (3 pulls)
    const sh = Math.sin(t * 38) * .012;
    set(H.pulls, { x: XA - 1.78 + sh, y: .55, z: -.2, ry: Math.PI / 2, seated: 1, armR: { f: .85, o: -.25, e: 1.6 }, armL: { f: .85, o: -.25, e: 1.6 }, look: [0, .1], squint: .3, browAng: .8, mouth: { open: .15 + .1 * Math.abs(Math.sin(t * 30)), wide: .9 }, hp: .15, lean: .2, roll: sh * 3 });
  } else if (t < EV.LAUNDRY) {                              // fauteuil chauffé, t-shirt
    set(H.tee, { x: -1.5, y: .55, z: -.1, ry: .55, seated: 1, legSpread: .25, armR: { f: 2.6, o: .5, e: 2.2 }, armL: { f: 2.6, o: .5, e: 2.2 }, blink: .1, mouth: { smile: 1, wide: .7 }, hp: -.15, lean: -.25, breath: .03 });
  } else if (t < EV.SLEEP) {                                // linge sale
    const X = XL; const drag = ss(EV.LAUNDRY, EV.CASEOPEN - .4, t);
    const hx = lerp(1.8, .5, drag);
    set(H.tee, { x: X + hx, y: hY + (t < EV.CASEOPEN - .4 ? walkY(t * 8) : 0), z: -.2, ry: t < EV.CASEOPEN - .4 ? -Math.PI / 2 : lerp(-Math.PI / 2, 0, ss(EV.CASEOPEN - .4, EV.CASEOPEN, t)), walk: t < EV.CASEOPEN - .4 ? t * 8 : 0, lean: .15 * (1 - ss(EV.CASEOPEN - .5, EV.CASEOPEN, t)),
      armR: t < EV.CASEOPEN ? { f: .35, o: .1, e: .1 } : { f: .2, o: .15, e: .2 }, armL: { f: .2, o: .1, e: .2 }, look: [0, -.2], squint: t < EV.CASEOPEN ? .5 : 0, mouth: t < EV.CASEOPEN ? { open: 0, wide: .9 } : { open: 0, wide: .3 } });
    if (t > EV.GRIN) Object.assign(S.get(H.tee), { ry: .25, look: [.5, 0], mouth: { smile: 1, wide: 1, open: .35 }, wide: .5, browUp: .9, hy: .45, hr: .12, blink: 1, armR: { f: .1, o: .2, e: .3 }, armL: { f: .1, o: .2, e: .3 }, shades: false });
    set(MOM, { x: X + 1.6, y: mY, z: .9, ry: -2.2, visible: t > EV.MOMSEE - .1, look: [0, -.3], browAng: .9, browUp: .3, mouth: { open: .05, wide: .5, smile: -.8 }, armR: { f: 1.6, o: -.1, e: 2.2 }, armL: { f: .4, o: .4, e: 1.7 }, hp: .15, hy: -.3 });
  } else if (t < EV.LEAVE) {                                // chambre d'enfant
    const X = XB; const wake = ss(EV.WAKE, EV.WAKE + .3, t);
    set(H.pj, { x: X - .9, y: .72, z: -.55, rx: -Math.PI / 2, ry: 0, blink: wake > 0 ? 1 : .05, wide: 1.3 * wake, mouth: wake > 0 ? { open: .4 * wake, wide: .3, smile: .6 } : { open: .05 + .05 * Math.sin(t * 2), wide: .2 }, look: [0, .3], browUp: .9 * wake, armR: { f: .1, o: .1, e: .2 }, armL: { f: .1, o: .1, e: .2 }, hp: -.2 * wake, breath: .03 });
    const pk = ss(EV.DOOR2 + .1, EV.PEEK, t);
    set(MOM, { x: X + lerp(2.7, 2.05, pk), y: mY, z: .45, ry: -Math.PI / 2 - .2, look: [-.2, -.2], squint: .3, mouth: mouthOf('mom', t, { smile: .7 }), hr: -.25, roll: -.1, armL: { f: .6, o: .5, e: .8 }, visible: t > EV.DOOR2 });
  } else if (t < EV.HOME) {                                 // départ : coffre plein
    const X = XE;
    const dadLoad = Math.sin((t - EV.LEAVE) * 4);
    set(DAD, { x: X + 4.2, y: dY, z: 1.6, ry: 0, look: [0, .2], mouth: { smile: .5 }, armR: { f: 1.4 + .3 * dadLoad, o: .1, e: .5 }, armL: { f: 1.2 + .3 * dadLoad, o: .1, e: .6 }, lean: .15 + .1 * dadLoad });
    const exas = within(t, L.H2.s - .2, L.H2.e + .5);
    set(H.coat, { x: X + 2.7, y: hY, z: 2.3, ry: .9, look: [.4, .1], mouth: mouthOf('hero', t, { open: 0, wide: .4 }), browAng: exas ? .8 : .3, wide: exas ? .6 : 0, armR: exas ? { f: 1.2, o: .9, e: .5 } : { f: .2, o: .2, e: .3 }, armL: exas ? { f: 1.2, o: .9, e: .5 } : { f: .2, o: .2, e: .3 } });
    if (t > EV.RUN + .8) Object.assign(S.get(H.coat), { ry: -2.4, look: [0, 0], armR: { f: 2.3, o: .1, e: 2.4 }, mouth: { open: 0, wide: .6, smile: -.4 }, squint: .6 });
    // mère : boîtes (va-et-vient), puis gratin en courant
    let mx, mz, mry, walk = 0;
    if (t < EV.BOXES) { mx = 3.2; mz = 2.0; mry = .3; }
    else if (t < EV.RUN) { const k = ss(EV.BOXES, EV.PUT, t); mx = lerp(3.2, 3.7, k); mz = lerp(2.0, 1.45, k); mry = .6; }
    else { const k = ss(EV.RUN, EV.RUN + 1.7, t); mx = lerp(.2, 3.0, k); mz = lerp(.6, 1.7, k); mry = .95; walk = t * 13; }
    set(MOM, { x: X + mx, y: mY + (walk ? walkY(walk) * 2 : 0), z: mz, ry: mry, walk, look: [0, .1], browUp: .6, browAng: t > EV.RUN ? .5 : 0, mouth: mouthOf('mom', t, { smile: .7 }), armR: { f: 1.2, o: .05, e: 1.0 }, armL: { f: 1.2, o: .05, e: 1.0 }, wide: t > EV.RUN ? .6 : 0 });
  } else if (t < EV.FAMILY) {                               // retour dans l'appart vide
    const X = XA; const enter = cl((t - EV.HOME) / (EV.FRIDGE - .2 - EV.HOME));
    const hx = lerp(4.4, -3.1, enter), hz = lerp(1.5, 1.75, ss(EV.HOME + 1.2, EV.FRIDGE - .2, t));
    const atF = t > EV.FRIDGE - .2;
    const s = { x: X + hx, y: hY + (atF ? 0 : walkY(t * 7)), z: hz, ry: atF ? -Math.PI / 2 - .35 : -Math.PI / 2, walk: atF ? 0 : t * 7, look: [0, -.1], mouth: { open: 0, wide: .3 }, squint: .1, armR: { f: .15, o: .15, e: .2 }, armL: { f: .15, o: .15, e: .2 }, breath: .01 };
    if (atF) { const o = ss(EV.FRIDGE, EV.FRIDGE + .5, t); Object.assign(s, { armR: { f: lerp(.15, 1.2, o), o: .3, e: .4 }, wide: .5 * o, browUp: .6 * o, mouth: { open: .15 * o, wide: .3 } }); }
    if (t > EV.NOTE) Object.assign(s, { armR: { f: 1.0, o: .1, e: 1.3 }, armL: { f: 1.0, o: .1, e: 1.3 }, look: [0, -.6], hp: .25, wide: 0, browUp: .3, browAng: .4 });
    if (t > EV.SMILE) Object.assign(s, { look: [0, -.3], hp: .1, mouth: { smile: lerp(0, .55, ss(EV.SMILE, EV.SMILE + .8, t)), wide: .2 }, squint: .35, browAng: .6, blink: within(t, EV.SMILE + 1.1, EV.SMILE + 1.3) ? .1 : 1 });
    set(H.coat, s);
  } else {                                                  // famille autour du sapin
    set(H.xmas, { x: 1.3, y: hY, z: -.75, ry: .1, look: [0, 0], mouth: { smile: .9, wide: .4, open: .1 }, squint: .3, armL: { f: .3, o: 1.0, e: .5 }, armR: { f: .3, o: .9, e: .5 } });
    set(MOM, { x: .62, y: mY, z: -.6, ry: .35, look: [.3, 0], mouth: { smile: 1, open: .2 + .1 * Math.sin(t * 8), wide: .4 }, squint: .5, armL: { f: .3, o: .3, e: .4 }, armR: { f: .4, o: .6, e: .6 } });
    set(DAD, { x: 1.98, y: dY, z: -.6, ry: -.3, look: [-.3, 0], mouth: { smile: .9, wide: .5, open: .15 + .1 * Math.sin(t * 7 + 1) }, squint: .5, armL: { f: .4, o: .7, e: .5 }, armR: { f: .3, o: .3, e: .4 } });
  }
  return S;
}

// ---------- plans ----------
const SHOTS = [
  { t0: 0, f: t => ({ p: V(XE + 1.9 - t * .2, 1.35, 7.6 - t * .5), l: V(XE, 1.15, lerp(4.2, 1.2, ss(0, EV.DOOROPEN, t))), fov: 46 }) },
  { t0: EV.DOOROPEN, f: t => ({ p: V(XE + 1.6, 1.45, 3.3), l: V(XE, 1.3, .4), fov: 42 }) },
  { t0: EV.HUG, f: t => ({ p: V(XE + 1.0 - (t - EV.HUG) * .05, 1.6, .15), l: V(XE, 1.52, .95), fov: 44 - (t - EV.HUG) * 2 }) },
  { t0: EV.ASK, f: t => ({ p: V(XE + 1.75, 1.45, .85), l: V(XE, 1.42, .82), fov: 40 }) },
  { t0: EV.FEAST, f: t => ({ p: V(1.3, 1.85, 3.0 - (t - EV.FEAST) * .25), l: V(1.1, 1.05, .8), fov: 48 }) },
  { t0: EV.LOOKCAM, f: t => ({ p: V(.9, 1.78, 2.1), l: V(.9, 1.25, .55), fov: 38 }) },
  { t0: EV.COLD, f: t => ({ p: V(XA - .1, 1.25, -.25 + (t - EV.COLD) * .05), l: V(XA - 1.8, 1.05, -.2), fov: 44 - (t - EV.COLD) * 2 }) },
  { t0: EV.WARM, f: t => ({ p: V(-1.5 + .52 * 2.1, 1.25, -.1 + .85 * 2.1), l: V(-1.5, .95, -.1), fov: 44 - (t - EV.WARM) * 1.5 }) },
  { t0: EV.LAUNDRY, f: t => ({ p: V(XL + .5, 1.45, 3.2), l: V(XL + .4, .8, -.6), fov: 46 }) },
  { t0: EV.CASEOPEN, f: t => ({ p: V(XL - 1.0, 1.15, 1.5), l: V(XL - .15, .6, -.4), fov: 50 }) },
  { t0: EV.MOMSEE, f: t => ({ p: V(XL + .4, 1.45, -.1), l: V(XL + 1.6, 1.35, .9), fov: 36 }) },
  { t0: EV.GRIN, f: t => ({ p: V(XL + 1.0, 1.42, 1.25), l: V(XL + .5, 1.4, -.2), fov: 32 - (t - EV.GRIN) * 2 }) },
  { t0: EV.SLEEP, f: t => ({ p: V(XB + .4, 2.3, .9), l: V(XB - .9, .7, -.8), fov: 44 }) },
  { t0: EV.PEEK, f: t => ({ p: V(XB + .4, 1.5, -1.0), l: V(XB + 1.95, 1.4, .5), fov: 38 }) },
  { t0: EV.WAKE - .1, f: t => ({ p: V(XB - .9, 1.55, -.55), l: V(XB - .9, .7, -1.25), fov: 40 - (t - EV.WAKE) * 3, up: V(0, 0, -1) }) },
  { t0: EV.LEAVE, f: t => ({ p: V(XE + 1.0, 1.7, 7.0 - (t - EV.LEAVE) * .1), l: V(XE + 3.6, 1.1, 2.0), fov: 46 }) },
  { t0: EV.BOXES, f: t => ({ p: V(XE + 1.6, 1.55, 5.0), l: V(XE + 3.5, 1.4, 1.9), fov: 42 }) },
  { t0: EV.RUN, f: t => { MOM.root.updateMatrixWorld(true); const m = MOM.root.getWorldPosition(V(0, 0, 0)); return { p: V(XE + .4, 1.45, 4.6), l: V(lerp(m.x, XE + 2.3, .3), 1.05, lerp(m.z, 2, .3)), fov: 48 }; } },
  { t0: EV.HOME, f: t => { H.coat.root.updateMatrixWorld(true); const h = H.coat.root.getWorldPosition(V(0, 0, 0)); return { p: V(XA + .2, 1.5, -.8), l: V(h.x, 1.1, h.z), fov: 50 }; } },
  { t0: EV.FRIDGE, f: t => ({ p: V(XA - 2.2, 1.9, 1.6), l: V(XA - 3.85, .95, .95), fov: 52 }) },
  { t0: EV.NOTE, f: t => ({ p: V(XA - 2.8 - (t - EV.NOTE) * .15, 1.02, 1.05), l: V(XA - 3.86, .9, 1.05), fov: 34 }) },
  { t0: EV.SMILE, f: t => ({ p: V(XA - 3.7, 1.42, .85), l: V(XA - 3.1, 1.48, 1.75), fov: 42 - (t - EV.SMILE) * 1.5 }) },
  { t0: EV.FAMILY, f: t => ({ p: V(1.3, 1.5, 3.3 - (t - EV.FAMILY) * .3), l: V(1.3, 1.15, -1.2), fov: 50 }) },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };

// ---------- rendu ----------
window.__D = { cam, scene, H, MOM, DAD };
const P3 = new THREE.Vector3();
window.renderAt = (t) => {
  const S = states(t);
  for (const c of CHARS) { const st = S.get(c); if (st) c.pose(st); else c.root.visible = false; }
  shades.visible = within(t, EV.WARM, EV.LAUNDRY);
  // accessoires
  EXT.U.suitcase.visible = t < EV.HUG + .1; sackBag.visible = within(t, EV.HOME, EV.FRIDGE); bag2.visible = within(t, EV.LEAVE, EV.BOXES);
  EXT.U.hatch.rotation.x = t > EV.LEAVE - .5 && t < EV.HOME ? 1.25 : 0;
  const nLoad = t < EV.LEAVE ? 0 : Math.floor(cl((t - EV.LEAVE) / 2.1) * 6) + (t > EV.PUT ? 3 : 0);
  EXT.U.load.forEach((b, i) => { b.visible = i < nLoad; b.scale.setScalar(i === nLoad - 1 ? Math.min(1, .6 + ((t * 3) % 1)) : 1); });
  // boîtes portées puis posées ; gratin
  if (within(t, EV.BOXES, EV.PUT)) { if (EXT.U.boxes.parent !== handOf(MOM, 0)) handOf(MOM, 0).add(EXT.U.boxes); EXT.U.boxes.position.set(-.12, -.05, .18); EXT.U.boxes.rotation.set(0, 0, 0); EXT.U.boxes.visible = true; }
  else EXT.U.boxes.visible = false;
  if (t > EV.RUN) { if (EXT.U.gratin.parent !== handOf(MOM, 0)) handOf(MOM, 0).add(EXT.U.gratin); EXT.U.gratin.position.set(-.13, -.02, .12); EXT.U.gratin.visible = t < EV.HOME; } else EXT.U.gratin.visible = false;
  // louche : de plus en plus de nourriture
  if (FEAST.ladle.parent !== handOf(MOM, 0)) handOf(MOM, 0).add(FEAST.ladle); FEAST.ladle.position.set(0, -.08, .05); FEAST.ladle.visible = within(t, EV.FEAST, EV.COLD);
  const grow = .75 + .4 * ss(EV.FEAST, EV.LOOKCAM, t); FEAST.plate.scale.set(1, grow, 1);
  // portes
  BED.U.door.rotation.y = 1.3 * ss(EV.DOOR2, EV.DOOR2 + .5, t); BED.U.beam.material.opacity = .35 * ss(EV.DOOR2, EV.DOOR2 + .5, t); BED.U.doorLight.intensity = 2.2 * ss(EV.DOOR2, EV.DOOR2 + .5, t) + 2 * ss(EV.WAKE, EV.WAKE + .3, t);
  APT.U.door.rotation.y = within(t, EV.HOME, EV.FAMILY) ? 1.4 * ss(EV.HOME, EV.HOME + .5, t) * (1 - ss(EV.HOME + 1.4, EV.HOME + 1.8, t)) : 0;
  FR.door.rotation.y = within(t, EV.HOME, EV.FAMILY) ? 1.9 * ss(EV.FRIDGE, EV.FRIDGE + .6, t) : 0; FR.light.intensity = .9 * ss(EV.FRIDGE, EV.FRIDGE + .4, t) * (t < EV.FAMILY ? 1 : 0);
  // linge sale
  LAU.U.case.position.set(lerp(1.15, -.35, ss(EV.LAUNDRY, EV.CASEOPEN - .4, t)), 0, -.35);
  LAU.U.lid.rotation.x = -1.9 * ss(EV.CASEOPEN, EV.CASEOPEN + .2, t);
  LAU.U.clothes.forEach(m => { const d = Math.max(0, t - EV.CASEOPEN); const v = m.userData.v; const k = Math.min(d, .55); m.position.y = .55 + v[1] * k - 4.9 * k * k + (d > .55 ? 0 : 0); m.userData.y0 ??= m.position.x; if (!m.userData.x0) { m.userData.x0 = m.position.x; m.userData.z0 = m.position.z; } m.position.x = m.userData.x0 + v[0] * k; m.position.z = m.userData.z0 + v[2] * k; if (m.position.y < .12) m.position.y = .12; });
  LAU.U.stink.forEach((m, i) => { m.visible = t > EV.CASEOPEN + .3; m.position.y = .75 + ((t * .5 + i * .25) % 1) * .4; m.material.opacity = .8 * (1 - ((t * .5 + i * .25) % 1)); });
  EXT.U.door.rotation.y = t < EV.FEAST ? EXT.U.door.rotation.y : (within(t, EV.RUN - .3, EV.HOME) ? 1.6 : 0);
  // guirlandes clignotantes
  ROOM.U.wallBulbs.forEach((m, i) => { m.visible = ((Math.floor(t * 2.5) + i) % 5) !== 0; }); EXT.U.bulbs.forEach((m, i) => { m.visible = ((Math.floor(t * 2.5) + i) % 4) !== 0; });
  ROOM.U.flame.forEach((f, i) => { f.scale.y = 1 + .25 * Math.sin(t * 11 + i * 2); });
  { const p = EXT.U.flakes.geometry.attributes.position, b = EXT.U.flakeBase; for (let i = 0; i < p.count; i++) { p.setY(i, ((b[i * 3 + 1] - t * .5) % 7 + 7) % 7); p.setX(i, b[i * 3] + Math.sin(t + i) * .15); } p.needsUpdate = true; }
  // lumière / ambiance par lieu
  const where = t < EV.FEAST || within(t, EV.LEAVE, EV.HOME) ? 'ext' : within(t, EV.COLD, EV.WARM) ? 'cold' : within(t, EV.HOME, EV.FAMILY) ? 'apt' : 'warm';
  const L0 = { ext: [0x9ab0e0, 0x3a3048, 1.0, 0xbfd0ff, .8, 0x1a2244], warm: [0xffe8c8, 0x6a4a3a, 1.5, 0xffd8a8, 1.6, 0x2a1a14], cold: [0xa8c4f0, 0x40485a, 1.1, 0xc8dcff, .7, 0x1a2030], apt: [0x5a6a9a, 0x20242e, .55, 0x6a80b8, .35, 0x0a0e18] }[where];
  hemi.color.setHex(L0[0]); hemi.groundColor.setHex(L0[1]); hemi.intensity = L0[2]; key.color.setHex(L0[3]); key.intensity = L0[4]; scene.background = new THREE.Color(L0[5]);
  warmL.intensity = where === 'warm' ? 2.2 : 0; aptL.intensity = where === 'cold' ? 1.5 : 0;
  key.position.set(where === 'ext' ? XE + 3 : 2.5, 4, 3.5); key.target.position.set(where === 'ext' ? XE : 0, 0, 0); key.target.updateMatrixWorld();
  // caméra
  const shot = shotAt(t); const cv = shot.f(t);
  const hand = .004 * Math.sin(t * 1.9) + .003 * Math.sin(t * 3.1 + 1);
  cam.position.copy(cv.p).add(V(hand, hand * .7, 0)); cam.up.copy(cv.up || V(0, 1, 0)); cam.fov = cv.fov; cam.updateProjectionMatrix(); cam.lookAt(cv.l);
  renderer.render(scene, cam);
  drawOverlay(og, t, { chunks: CHUNKS, where });
};
window.getShots = () => SHOTS.map((s, i) => ({ t0: s.t0, t1: SHOTS[i + 1] ? SHOTS[i + 1].t0 : EV.END }));
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
Promise.all([document.fonts.load('80px Anton'), document.fonts.ready]).then(() => { window.READY = true; });
