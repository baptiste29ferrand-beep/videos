// Accessoires indispensables : bibliothèque, assiette, canette, pizzas, burgers, ordinateur, téléphone, coupe au bol
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, G, rng } from '../toon.js';
import { canvasTex } from './props.js';
const RB = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, r);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export function buildLibrary(scene, X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(8, .1, 7), toon(0x7a5a3e), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(8, 3.2, .1), toon(0xe8dcc4), 0, [0, 1.6, -2.2]);
  const spines = canvasTex(512, 256, (q, w, h) => { const R = rng(4); q.fillStyle = '#5a3a24'; q.fillRect(0, 0, w, h); for (let row = 0; row < 4; row++) { let x = 4; while (x < w - 10) { const bw = 10 + R() * 18; q.fillStyle = ['#b8342e', '#2f5aa8', '#3f8a4a', '#d8a83a', '#6a3a8a', '#e8e0d0', '#2a2a30'][Math.floor(R() * 7)]; q.fillRect(x, row * 64 + 8, bw - 2, 52 - R() * 10); x += bw; } q.fillStyle = '#3a2416'; q.fillRect(0, row * 64 + 60, w, 4); } });
  for (const x of [-2.6, 0, 2.6]) part(g, new THREE.BoxGeometry(2.4, 2.6, .35), toon(0xffffff, { map: spines }), .01, [x, 1.3, -2.0]);
  const tb = new THREE.Group(); tb.position.set(0, 0, .2); g.add(tb); U.table = tb;
  part(tb, RB(2.2, .07, 1.0), toon(0x8a5a38), .01, [0, .75, 0]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(tb, G.cyl(.04, .04, .75), toon(0x5a3a24), 0, [sx * 1.0, .37, sz * .4]);
  part(tb, G.cyl(.02, .02, .35), toon(0x2a5a3a), 0, [.75, .95, -.2]); part(tb, new THREE.ConeGeometry(.16, .14, 16, 1, true), toon(0x2f7a4a, { side: THREE.DoubleSide }), 0, [.75, 1.15, -.2]);
  U.lampL = new THREE.PointLight(0xffe0a0, 1.2, 3, 1.5); U.lampL.position.set(X + .75, 1.05, .0); scene.add(U.lampL);
  [[-.5, .3, 0xb8342e, .2], [.4, -.1, 0x2f5aa8, -.3], [-.2, -.25, 0x3f8a4a, .6]].forEach(([x, z, c, r]) => { const b = part(tb, RB(.32, .06, .24, .01), toon(c), .006, [x, .81, z], [0, r, 0]); });
  for (const x of [-.55, .55]) { const c = new THREE.Group(); c.position.set(x, 0, -.55); tb.add(c); part(c, new THREE.BoxGeometry(.45, .06, .42), toon(0x6a4a2e), .006, [0, .46, 0]); part(c, new THREE.BoxGeometry(.45, .55, .05), toon(0x6a4a2e), .006, [0, .75, -.2]); }
  const sign = canvasTex(512, 160, (q, w, h) => { q.fillStyle = '#1d2a4d'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '96px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('🤫 SILENCE', w / 2, h / 2 + 4); });
  part(g, new THREE.PlaneGeometry(1.4, .44), basic(0xffffff, { map: sign }), 0, [0, 2.85, -1.8]);
  return { g, U };
}
export function plate() { const g = new THREE.Group(); part(g, G.cyl(.13, .11, .02, 24), toon(0xf8f8f8), .005); const cols = [0xe8c04a, 0xd94b4b, 0x4fa84a, 0xc87a2a]; for (let i = 0; i < 7; i++) part(g, G.sphere(.035, 8, 6), toon(cols[i % 4]), .004, [Math.cos(i) * .06, .025, Math.sin(i * 1.7) * .06], null, [1, .6, 1]); return g; }
export function can() { const g = new THREE.Group(); part(g, G.cyl(.033, .033, .12, 16), toon(0xd8202a), .005, [0, .06, 0]); part(g, G.cyl(.03, .03, .01, 16), toon(0xc8ccd4), 0, [0, .125, 0]); return g; }
export function fork() { const g = new THREE.Group(); part(g, G.capsule(.008, .16, 2, 6), toon(0xc8ccd4), .003, [0, .08, 0]); part(g, G.sphere(.02, 8, 6), toon(0xe8c04a), 0, [0, .18, 0]); return g; }
export function pizzaBox(open = 0) { const g = new THREE.Group(); part(g, RB(.42, .05, .42, .01), toon(0xe8d5b0), .006, [0, .025, 0]); const lid = new THREE.Group(); lid.position.set(0, .05, -.21); g.add(lid); part(lid, RB(.42, .015, .42, .005), toon(0xe8d5b0), .006, [0, 0, .21]);
  const logo = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#e8d5b0'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8262b'; q.font = '34px Anton'; q.textAlign = 'center'; q.fillText('PIZZA', 64, 74); }); part(lid, new THREE.PlaneGeometry(.3, .3), basic(0xffffff, { map: logo }), 0, [0, .009, .21], [-Math.PI / 2, 0, 0]);
  part(g, G.cyl(.18, .18, .02, 24), toon(0xe8a83a), 0, [0, .055, 0]); for (let i = 0; i < 8; i++) part(g, G.cyl(.025, .025, .01, 10), toon(0xc83a2a), 0, [Math.cos(i * .8) * .1, .068, Math.sin(i * .8) * .1]);
  g.userData.lid = lid; return g; }
export function burger() { const g = new THREE.Group(); part(g, G.sphere(.055, 12, 8, 0, 6.3, 0, 1.6), toon(0xd8964a), .004, [0, .04, 0], null, [1, .8, 1]); part(g, G.cyl(.055, .055, .02, 14), toon(0x6a3a22), 0, [0, .03, 0]); part(g, G.cyl(.058, .058, .008, 14), toon(0x4fa84a), 0, [0, .042, 0]); part(g, G.cyl(.052, .05, .022, 14), toon(0xd8964a), .004, [0, .012, 0]); return g; }
export function laptop() { const g = new THREE.Group(); part(g, RB(.34, .02, .24, .01), toon(0x8a8e98), .005, [0, .01, 0]); const sc = new THREE.Group(); sc.position.set(0, .02, -.12); sc.rotation.x = -.25; g.add(sc); part(sc, RB(.34, .22, .015, .01), toon(0x8a8e98), .005, [0, .11, 0]); part(sc, new THREE.PlaneGeometry(.3, .18), basic(0x9fd0ff), 0, [0, .11, .009]); return g; }
export function phone(msgTex) { const g = new THREE.Group(); part(g, RB(.075, .15, .012, .01), toon(0x16181f), .005); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.066, .138), msgTex ? basic(0xffffff, { map: msgTex }) : basic(0x7fb8ff)); scr.position.z = .0065; g.add(scr); g.userData.scr = scr; return g; }
export function bowlCut(head) { const m = toon(0x3a2416);
  part(head, new THREE.SphereGeometry(.2, 28, 16, 0, Math.PI * 2, 0, 1.45), m, .012, [0, .0, -.005], null, [1.04, 1.05, 1.04]);
  part(head, new THREE.CylinderGeometry(.205, .205, .05, 28, 1, true), m, .01, [0, .015, 0], null, [1.04, 1, 1.04]);
  part(head, G.sphere(.03, 8, 6), toon(0x3a2416), 0, [.06, .19, .05], null, [1, 2.2, 1]); }
