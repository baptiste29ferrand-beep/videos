// kit.js — scène, rendu et aides communes aux films 3D (extraits des vidéos produites). Le scénario (main.js) importe d'ici.
import * as THREE from 'three';
import { buildCharacter } from './character.js';
export const TL = window.TL, EV = TL.EV;
export const Q = new URLSearchParams(location.search); export const SC = +(Q.get('scale') || 1);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const within = (t, a, b) => t >= a && t < b;
export const secN = t => { let n = (TL.SEC[0]?.n ?? 0) + 1; for (const s of TL.SEC) if (t >= s.t) n = s.n; return n; };  // n° de section (TOP 7…), n+1 avant la 1re
// ---- moteur ----
const glc = document.getElementById('gl'), ovc = document.getElementById('ov');
export const og = ovc.getContext('2d');
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(1080 * SC), Math.round(1920 * SC), false);
glc.style.width = '1080px'; glc.style.height = '1920px'; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .03, 200);
export const hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.4); scene.add(hemi);
export const key = new THREE.DirectionalLight(0xffe2b8, 1.5); key.position.set(2.5, 4, 3.5); scene.add(key);
window.__D = { cam, scene };
// ---- personnages ----
export const mk = (id, o = {}) => { const c = buildCharacter(id, o); scene.add(c.root); return c; };   // presets : nico, sam, mamie, vendeur
export const hand = (c, i) => c.R.arms[i].hand;
export const headOf = c => { c.root.updateMatrixWorld(true); return c.R.head.getWorldPosition(V(0, 0, 0)); };
// synchro labiale : enveloppe ElevenLabs (timings.js) de la réplique en cours de ce personnage (l.who)
export function talk(who, t) { for (const l of TL.LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
export function mouthOf(who, t, base = {}) { const v = talk(who, t); if (v < .06) return base; const k = Math.sin(t * 21) * .5 + .5; return { open: Math.min(1, v * 1.05), wide: .25 + .3 * k, smile: base.smile || 0 }; }
export const laughM = (t, k = 1) => ({ open: (.45 + .35 * Math.abs(Math.sin(t * 13))) * k, wide: .5, smile: 1 });
export const blinkAt = (t, k = 0) => ((t * .41 + k) % 1) < .03 ? .1 : 1;
export const walkY = w => Math.abs(Math.sin(w)) * .02;
export const SEAT = { y: .55, seated: 1 };
// expressions toutes faites (à étaler dans pose) — sourcils, yeux, bouche
export const EXPR = {
  neutre: {}, joie: { mouth: { smile: 1 }, browUp: .2 }, rire: { squint: .6, browUp: .3 }, choc: { wide: 1, browUp: .9, mouth: { open: .7, wide: .2 } },
  colere: { browAng: -.8, squint: .3, mouth: { smile: -.6 } }, triste: { browAng: .7, look: [0, -.4], mouth: { smile: -.5 } }, gene: { browAng: .6, squint: .45, sweat: 1, mouth: { wide: .8, smile: -.4 } },
  suspicion: { squint: .7, browAng: -.4, look: [.6, 0] }, blase: { squint: .55, mouth: { smile: -.2 } },
};
// état de base d'un personnage à l'instant t ; o = position (x,y,z,ry), bras {f,o,e,tw}, tête (hp,hy,hr), visage…
export const base = (t, o) => Object.assign({ t, visible: true, breath: .015, blink: blinkAt(t), look: [0, 0], mouth: {}, armR: { f: .05, o: .12, e: .15 }, armL: { f: .05, o: .12, e: .15 } }, o);
// ---- caméra : plans [{t0, f: t => ({p, l, fov}), split?, f2?}] ----
export const shotAt = (SHOTS, t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };
export function setCam(cv, t, aspect = 1080 / 1920, shake = 1) { const h = (.004 * Math.sin(t * 1.9) + .003 * Math.sin(t * 3.1 + 1)) * shake; cam.position.copy(cv.p).add(V(h, h * .7, 0)); cam.up.set(0, 1, 0); cam.fov = cv.fov; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.lookAt(cv.l); }
export const dolly = (a, b, t0, t1, t) => a.clone().lerp(b, ss(t0, t1, t));     // travelling doux entre 2 points
export const orbit = (c, r, h, a0, a1, t0, t1, t) => { const a = lerp(a0, a1, ss(t0, t1, t)); return V(c.x + r * Math.sin(a), c.y + h, c.z + r * Math.cos(a)); };
export const zoomPunch = (t, at, k = 8, d = .25) => -k * Math.max(0, 1 - Math.abs(t - at) / d);   // à ajouter au fov
// rendu d'une image : plein écran ou écran partagé haut/bas (shot.split avec f et f2)
export function renderShot(shot, t) {
  renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080 * SC, 1920 * SC); renderer.clear();
  if (shot.split) { renderer.setScissorTest(true);
    renderer.setViewport(0, 960 * SC, 1080 * SC, 960 * SC); renderer.setScissor(0, 960 * SC, 1080 * SC, 960 * SC); setCam(shot.f(t), t, 1080 / 960); renderer.render(scene, cam);
    renderer.setViewport(0, 0, 1080 * SC, 960 * SC); renderer.setScissor(0, 0, 1080 * SC, 960 * SC); setCam(shot.f2(t), t, 1080 / 960); renderer.render(scene, cam); renderer.setScissorTest(false);
  } else { setCam(shot.f(t), t); renderer.render(scene, cam); }
}
export function ready(fonts = ['80px Anton']) { Promise.all([...fonts.map(f => document.fonts.load(f)), document.fonts.ready]).then(() => { window.READY = true; }); }
