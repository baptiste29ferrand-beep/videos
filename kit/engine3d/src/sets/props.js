// Nouveaux décors/accessoires (le strict nécessaire) : façade de la maison + voiture, buanderie, chambre d'enfant, frigo + mot, table du repas, thermostats
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, G, rng } from '../toon.js';
const RB = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, r);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.c = c; t.userData.draw = draw; return t; }
export const XM = [0xff3b3b, 0xffd23f, 0x4fd16b, 0x3fa8ff, 0xff7be0];
export function bulbs(parent, pts, n, r = .03) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, n * 3, .01, 5, false), toon(0x1f5a2a)));
  const out = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), basic(XM[i % 5])); m.position.copy(curve.getPoint((i + .5) / n)); parent.add(m); out.push(m); } return out;
}
// ---------- façade + allée + voiture (X=60) ----------
export function buildExterior(scene, X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(40, .1, 30), toon(0xeef3fb), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(1.6, .02, 8), toon(0xb8a88e), 0, [0, .005, 4]);                     // allée
  part(g, new THREE.BoxGeometry(3.2, .02, 9), toon(0x8a8e98), 0, [4.2, .006, 4]);                   // parking
  const wallT = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#e8d2b0'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { q.fillStyle = 'rgba(120,80,40,.12)'; q.fillRect(0, y, w, 3); } });
  part(g, RB(9, 3.6, 6, .05), toon(0xffffff, { map: wallT }), .014, [0, 1.8, -3]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.4, 4), toon(0xf4f8ff)); roof.position.set(0, 4.8, -3); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .7); g.add(roof);
  part(g, RB(1.5, .3, 1.2), toon(0x9a7a5a), .008, [0, .15, .4]);                                        // perron
  for (const x of [-3, 3]) { part(g, RB(1.3, 1.1, .1), basic(0xffd27a), .006, [x, 1.9, .02]); part(g, RB(1.45, .1, .14), toon(0xf4efe4), .006, [x, 1.32, .06]); for (const d of [0]) part(g, new THREE.BoxGeometry(.06, 1.1, .12), toon(0xf4efe4), 0, [x, 1.9, .06]); }
  // porte d'entrée (charnière à gauche)
  for (const s of [-1, 1]) part(g, RB(.14, 2.2, .14), toon(0xf4efe4), .006, [s * .58, 1.1, .02]); part(g, RB(1.3, .14, .14), toon(0xf4efe4), .006, [0, 2.22, .02]);
  part(g, new THREE.PlaneGeometry(1.02, 2.1), basic(0xffc87a), 0, [0, 1.05, -.03]);
  const door = new THREE.Group(); door.position.set(-.51, 0, .0); g.add(door); U.door = door;
  part(door, RB(1.02, 2.1, .07), toon(0xa8202a), .01, [.51, 1.05, 0]); part(door, G.sphere(.04, 10, 8), toon(0xe0b84a), .004, [.9, 1.05, .06]);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 10, 24), toon(0x2f7a3e)); wreath.position.set(.51, 1.55, .08); door.add(wreath); part(door, G.sphere(.05, 8, 6), toon(0xd8202a), 0, [.51, 1.33, .1]);
  U.bulbs = bulbs(g, [[-4.5, 3.55, .05], [-2.25, 3.3, .1], [0, 3.55, .1], [2.25, 3.3, .1], [4.5, 3.55, .05]], 34, .045);
  const porch = new THREE.PointLight(0xffc27a, 3, 7, 1.4); porch.position.set(0, 2.4, 1.4); g.add(porch);
  // sapins + bonhomme de neige
  const R = rng(3);
  for (const [x, z, s] of [[-6.5, -1, 1.3], [-8, 2, 1], [7.5, -1.5, 1.4], [-6, 5, .9]]) { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); part(t, G.cyl(.1, .12, .4), toon(0x5a3424), .006, [0, .2, 0]); for (let i = 0; i < 3; i++) part(t, new THREE.ConeGeometry(1 - i * .25, 1.1, 10), toon(0x2e6a40), .012, [0, .8 + i * .6, 0]); for (let i = 0; i < 3; i++) part(t, new THREE.ConeGeometry(.95 - i * .25, .25, 10), toon(0xf4f8ff), 0, [0, 1.25 + i * .6, 0]); }
  const sn = new THREE.Group(); sn.position.set(-2.4, 0, 2.2); g.add(sn); part(sn, G.sphere(.4), toon(0xf8fbff), .01, [0, .38, 0]); part(sn, G.sphere(.28), toon(0xf8fbff), .01, [0, .92, 0]); part(sn, G.sphere(.2), toon(0xf8fbff), .01, [0, 1.33, 0]);
  part(sn, new THREE.ConeGeometry(.04, .18, 8), toon(0xff8a2a), 0, [0, 1.33, .25], [Math.PI / 2, 0, 0]); part(sn, G.cyl(.15, .15, .2), toon(0x222222), .006, [0, 1.55, 0]); part(sn, new THREE.TorusGeometry(.2, .05, 8, 18), toon(0xc8262b), 0, [0, 1.12, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) part(sn, G.sphere(.025, 8, 6), basic(0x111111), 0, [s * .07, 1.38, .17]);
  // ciel + flocons
  const N = 700, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = -10 + R() * 20; pos[i * 3 + 1] = R() * 7; pos[i * 3 + 2] = -4 + R() * 14; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  U.flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .05, transparent: true, opacity: .9, depthWrite: false })); g.add(U.flakes); U.flakeBase = pos.slice();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 25), basic(0x22305a)); sky.position.set(0, 8, -14); g.add(sky);
  // valise
  U.suitcase = new THREE.Group(); g.add(U.suitcase); part(U.suitcase, RB(.42, .6, .22, .04), toon(0x3a6a9a), .01, [0, .32, 0]); part(U.suitcase, G.capsule(.015, .28, 2, 6), toon(0x2a2d36), .004, [0, .78, 0]);
  for (const s of [-1, 1]) part(U.suitcase, G.cyl(.035, .035, .03, 10), toon(0x111111), 0, [s * .14, .035, -.06], [0, 0, Math.PI / 2]);
  // voiture (coffre ouvert)
  const car = new THREE.Group(); car.position.set(4.2, 0, 4.2); car.rotation.y = 0; g.add(car); U.car = car;
  const paint = toon(0x3a7bd5);
  part(car, RB(1.7, .55, 3.6, .18), paint, .014, [0, .55, 0]); part(car, RB(1.55, .55, 2.0, .2), paint, .012, [0, 1.05, -.35]);
  part(car, RB(1.57, .4, 1.9, .14), basic(0x9fc4e8), 0, [0, 1.07, -.3]);
  for (const x of [-.8, .8]) for (const z of [-1.15, 1.15]) part(car, G.cyl(.3, .3, .2, 16), toon(0x111111), .006, [x, .3, z], [0, 0, Math.PI / 2]);
  for (const x of [-.55, .55]) part(car, G.sphere(.1, 8, 6), basic(0xfff6c8), 0, [x, .65, 1.8]);
  const hatch = new THREE.Group(); hatch.position.set(0, 1.3, -1.35); car.add(hatch); U.hatch = hatch;
  part(hatch, RB(1.5, .08, .75, .03), paint, .01, [0, 0, -.37]);
  // chargement du coffre (apparaît progressivement)
  U.load = []; const cols = [0xe8d5b0, 0xd94b4b, 0xffd23f, 0x4fd16b, 0x8a4fd8, 0xf4f2ee, 0x3fa8ff, 0xc8924a, 0xe8d5b0];
  const L = [[-.4, .95, -1.35, .45, .45, .4], [.35, .95, -1.35, .5, .5, .45], [0, 1.4, -1.4, .55, .42, .4], [-.45, 1.4, -1.45, .35, .35, .35], [.42, 1.38, -1.45, .38, .3, .35], [0, 1.78, -1.45, .5, .35, .38], [-.3, 2.06, -1.5, .32, .22, .3], [.25, 2.04, -1.5, .34, .2, .3], [0, 2.28, -1.5, .3, .18, .28]];
  L.forEach(([x, y, z, w, h, d], i) => { const b = new THREE.Group(); b.position.set(x, y, z); car.add(b); part(b, RB(w, h, d, .03), toon(cols[i]), .008); if (i < 5) part(b, new THREE.BoxGeometry(w + .01, .05, d + .01), toon(0xc8262b)); U.load.push(b); });
  // plat de gratin (porté par la mère)
  U.gratin = new THREE.Group(); part(U.gratin, RB(.4, .08, .28, .03), toon(0xf4efe4), .008, [0, 0, 0]); part(U.gratin, RB(.36, .03, .24, .02), toon(0xe8a83a), 0, [0, .045, 0]);
  for (let i = 0; i < 6; i++) part(U.gratin, G.sphere(.03, 8, 6), toon(0xc87a2a), 0, [-.14 + i * .055, .06, (i % 2) * .06 - .03]);
  // boîtes empilées portées par la mère
  U.boxes = new THREE.Group(); [0xd94b4b, 0x4fd16b, 0x3fa8ff].forEach((c, i) => { part(U.boxes, RB(.3, .12, .22, .02), toon(0xf4f2ee), .006, [0, i * .13, 0]); part(U.boxes, RB(.31, .03, .23, .01), toon(c), 0, [0, i * .13 + .065, 0]); });
  return { g, U };
}
// ---------- buanderie (X) ----------
export function buildLaundry(scene, X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g); const U = {};
  const tileT = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#d9e8ea'; q.fillRect(0, 0, w, h); q.strokeStyle = '#b8cdd0'; q.lineWidth = 4; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, h); q.stroke(); q.beginPath(); q.moveTo(0, i * 64); q.lineTo(w, i * 64); q.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(4, 2);
  part(g, new THREE.BoxGeometry(6, .1, 5), toon(0xc8b89a), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(6, 3, .1), toon(0xffffff, { map: tileT }), 0, [0, 1.5, -1.6]);
  part(g, new THREE.BoxGeometry(.1, 3, 5), toon(0xf0e6d6), 0, [-2.2, 1.5, .5]);
  const wm = new THREE.Group(); wm.position.set(-.6, 0, -1.2); g.add(wm); U.wm = wm;
  part(wm, RB(.7, .85, .65, .04), toon(0xf6f6f8), .012, [0, .43, 0]);
  part(wm, new THREE.TorusGeometry(.2, .035, 10, 28), toon(0xb8bcc4), .006, [0, .4, .33]);
  part(wm, new THREE.CircleGeometry(.18, 28), basic(0x5a7a9a, { transparent: true, opacity: .8 }), 0, [0, .4, .33]);
  part(wm, RB(.6, .1, .04, .01), toon(0xd8dce4), 0, [0, .78, .32]); part(wm, G.cyl(.035, .035, .03, 12), toon(0x3a3e48), 0, [.2, .78, .345], [Math.PI / 2, 0, 0]);
  const wm2 = part(g, RB(.7, .85, .65, .04), toon(0xf6f6f8), .012, [.3, .43, -1.2]);
  part(g, RB(1.8, .04, .3), toon(0x9a7a5a), .004, [-.1, 1.7, -1.4]); [0xd94b4b, 0x3fa8ff, 0xffd23f].forEach((c, i) => part(g, RB(.18, .26, .14, .03), toon(c), .006, [-.6 + i * .3, 1.85, -1.4]));
  // valise de linge sale + linge qui déborde
  const sc = new THREE.Group(); g.add(sc); U.case = sc;
  part(sc, RB(.9, .55, .32, .05), toon(0x3a6a9a), .012, [0, .3, 0]);
  const lid = new THREE.Group(); lid.position.set(0, .58, -.16); sc.add(lid); U.lid = lid; part(lid, RB(.9, .06, .32, .03), toon(0x3a6a9a), .01, [0, 0, .16]);
  U.clothes = []; const cc = [0xd94b4b, 0xffffff, 0x2f58ad, 0x4fd16b, 0xffd23f, 0xe2588f, 0x5a5a62, 0xf2a03a];
  const R = rng(9); for (let i = 0; i < 22; i++) { const m = part(sc, G.sphere(.11 + R() * .06, 10, 8), toon(cc[i % 8]), .008, [(R() - .5) * .7, .55, (R() - .5) * .2], [R() * 3, R() * 3, 0], [1.4, .6, 1]); m.userData.v = [(R() - .5) * 1.4, 1.5 + R() * 1.6, (R() - .5) * .8 + .5]; U.clothes.push(m); }
  U.stink = []; for (let i = 0; i < 4; i++) { const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => new THREE.Vector3(Math.sin(k * 1.6 + i) * .06, k * .12, 0))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .012, 5), basic(0x8fcf4a, { transparent: true, opacity: .8 })); m.position.set(-.3 + i * .2, .7, 0); sc.add(m); U.stink.push(m); }
  const l = new THREE.PointLight(0xfff0d8, 2, 6, 1.4); l.position.set(0, 2.6, 1); g.add(l);
  return { g, U };
}
// ---------- chambre d'enfant (X) ----------
export function buildBedroom(scene, X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(6, .1, 6), toon(0x9a7352), 0, [0, -.05, 0]);
  const wpT = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#9ec4e8'; q.fillRect(0, 0, w, h); q.fillStyle = '#f4f8ff'; for (let i = 0; i < 18; i++) { const x = (i * 83) % w, y = (i * 47) % h; q.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = k / 10 * Math.PI * 2; q.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } q.fill(); } });
  wpT.wrapS = wpT.wrapT = THREE.RepeatWrapping; wpT.repeat.set(3, 2);
  part(g, new THREE.BoxGeometry(6, 3, .1), toon(0xffffff, { map: wpT }), 0, [0, 1.5, -2]);
  part(g, new THREE.BoxGeometry(.1, 3, 6), toon(0xffffff, { map: wpT }), 0, [-2.2, 1.5, 1]);
  // porte (droite) + rai de lumière
  part(g, new THREE.BoxGeometry(.1, 3, 1.6), toon(0x9ec4e8), 0, [2.2, 1.5, -1.2]); part(g, new THREE.BoxGeometry(.1, 3, 2.6), toon(0x9ec4e8), 0, [2.2, 1.5, 2.1]); part(g, new THREE.BoxGeometry(.1, .9, 1), toon(0x9ec4e8), 0, [2.2, 2.55, .3]);
  part(g, new THREE.PlaneGeometry(1, 2.1), basic(0xffd8a0), 0, [2.28, 1.05, .3], [0, -Math.PI / 2, 0]);
  const door = new THREE.Group(); door.position.set(2.2, 0, -.2); g.add(door); U.door = door; part(door, RB(.06, 2.1, 1.0), toon(0xf4efe4), .01, [0, 1.05, .5]);
  U.beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 3.2), basic(0xffd8a0, { transparent: true, opacity: .0, depthWrite: false })); U.beam.rotation.set(-Math.PI / 2, 0, -.3); U.beam.position.set(.8, .012, .6); g.add(U.beam);
  // lit
  const bed = new THREE.Group(); bed.position.set(-.9, 0, -.6); g.add(bed); U.bed = bed;
  part(bed, RB(1.1, .3, 2.1, .04), toon(0x8a5a38), .01, [0, .2, 0]); part(bed, RB(1.15, .8, .1, .04), toon(0x8a5a38), .01, [0, .5, -1.05]);
  part(bed, RB(1.0, .16, 2.0, .06), toon(0xf4f2ee), .008, [0, .42, 0]);
  part(bed, RB(.7, .14, .4, .07), toon(0xffffff), .008, [0, .55, -.8]);
  U.duvet = part(bed, RB(1.06, .14, 1.4, .07), toon(0x3a6ad8), .01, [0, .56, .3]);
  for (let i = 0; i < 6; i++) part(U.duvet, G.sphere(.06, 8, 6), toon(0xffd23f), 0, [-.35 + (i % 3) * .35, .07, -.4 + Math.floor(i / 3) * .6], null, [1, .2, 1]);
  // posters, étagère, veilleuse
  const poster = (txt, c1, c2) => canvasTex(256, 360, (q, w, h) => { q.fillStyle = c1; q.fillRect(0, 0, w, h); q.fillStyle = c2; q.beginPath(); q.arc(w / 2, h * .42, 80, 0, 7); q.fill(); q.fillStyle = '#fff'; q.font = '46px Anton'; q.textAlign = 'center'; q.fillText(txt, w / 2, h * .88); });
  part(g, new THREE.PlaneGeometry(.6, .84), basic(0xffffff, { map: poster('DINOS', '#2f7a4a', '#ffd23f') }), 0, [-.2, 1.9, -1.94]);
  part(g, new THREE.PlaneGeometry(.6, .84), basic(0xffffff, { map: poster('ESPACE', '#1d2a4d', '#ff7a3a') }), 0, [.7, 1.75, -1.94]);
  part(g, RB(1, .04, .25), toon(0xf4efe4), .004, [-1.6, 1.4, -1.85]); part(g, G.cyl(.06, .08, .2), toon(0xe0b84a), .004, [-1.9, 1.52, -1.85]); part(g, G.sphere(.09), toon(0xc8262b), .006, [-1.5, 1.51, -1.85]);
  const nl = part(g, G.sphere(.08, 12, 10), basic(0xfff0a0), 0, [.2, .5, -1.8]); part(g, RB(.45, .45, .4), toon(0xf4efe4), .006, [.2, .22, -1.75]);
  const night = new THREE.PointLight(0xffe0a0, 1.2, 3, 1.5); night.position.set(.2, .7, -1.5); g.add(night);
  U.doorLight = new THREE.PointLight(0xffd8a0, 0, 5, 1.3); U.doorLight.position.set(1.8, 1.8, .3); g.add(U.doorLight);
  return { g, U };
}
// ---------- frigo (portes) + boîtes + mot ----------
export function buildFridge(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const U = { g };
  const fm = toon(0xdfe3ea), im = toon(0xf2f6fb);
  part(g, RB(.06, 1.95, .76, .02), fm, .01, [-.36, .975, 0]);                      // fond
  for (const zz of [-.36, .36]) part(g, RB(.78, 1.95, .05, .02), fm, .01, [0, .975, zz]);   // côtés
  part(g, RB(.78, .06, .76, .02), fm, .01, [0, 1.92, 0]); part(g, RB(.78, .12, .76, .02), fm, .01, [0, .06, 0]);
  part(g, new THREE.PlaneGeometry(.66, 1.8), im, 0, [-.32, .97, 0], [0, Math.PI / 2, 0]);
  for (const y of [.45, .85, 1.25, 1.62]) part(g, new THREE.BoxGeometry(.6, .02, .66), basic(0xe8f4ff, { transparent: true, opacity: .7 }), 0, [.05, y, 0]);
  U.boxes = []; const lids = [0xd94b4b, 0x4fd16b, 0x3fa8ff, 0xffd23f, 0x8a4fd8, 0xe2588f];
  let k = 0; for (const y of [.47, .87, 1.27]) for (const zz of [-.2, .05, .26]) { const b = new THREE.Group(); b.position.set(.08, y + .07, zz); g.add(b); part(b, RB(.3, .12, .2, .02), toon(0xf4f2ee), .005); part(b, RB(.31, .03, .21, .01), toon(lids[k % 6]), 0, [0, .065, 0]); U.boxes.push(b); k++; }
  // mot de maman (sur la boîte du milieu)
  const noteT = canvasTex(512, 300, (q, w, h) => { q.fillStyle = '#fff6c8'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(120,160,220,.5)'; q.lineWidth = 2; for (let y = 70; y < h; y += 56) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); }
    q.fillStyle = '#1d3a8a'; q.font = 'italic 54px "Comic Sans MS", cursive, serif'; q.textAlign = 'center'; q.fillText('Prends soin de toi.', w / 2, 112); q.fillText('On t\'aime. ♥', w / 2, 178); q.font = 'italic 38px "Comic Sans MS", cursive, serif'; q.fillText('Maman', w * .72, 250); });
  U.note = new THREE.Mesh(new THREE.PlaneGeometry(.26, .15), basic(0xffffff, { map: noteT })); U.note.rotation.y = Math.PI / 2; U.note.position.set(.235, .0, 0); U.boxes[4].add(U.note);
  U.light = new THREE.PointLight(0xfff4d8, 0, 3.5, 1.3); U.light.position.set(.15, 1.1, 0); g.add(U.light);
  const door = new THREE.Group(); door.position.set(.39, 0, -.38); g.add(door); U.door = door;
  part(door, RB(.06, 1.9, .76, .03), toon(0xe9edf3), .012, [0, .975, .38]); part(door, G.capsule(.018, .5, 3, 6), toon(0x9aa0aa), .004, [.05, 1.2, .7]);
  for (let i = 0; i < 3; i++) part(door, RB(.05, .2, .08), toon([0xd94b4b, 0xffd23f, 0x3fa8ff][i]), 0, [.04, 1.55 - i * .1, .25 + i * .12]);
  return U;
}
// ---------- table du repas (montagne de nourriture) ----------
export function buildFeast(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const U = { g };
  part(g, RB(1.9, .07, 1.1, .03), toon(0x7a4a2e), .01, [0, .76, 0]); part(g, RB(1.95, .02, 1.15), toon(0xc8262b), 0, [0, .8, 0]);
  for (const s of [-1, 1]) for (const zz of [-1, 1]) part(g, G.cyl(.04, .035, .76), toon(0x5a3424), .006, [s * .85, .38, zz * .45]);
  part(g, G.sphere(.2, 14, 10), toon(0xb8742e), .01, [-.4, .95, -.25], null, [1.3, .85, 1]);   // dinde
  for (const s of [-1, 1]) part(g, G.capsule(.05, .14, 3, 8), toon(0xd8964a), .006, [-.4 + s * .22, .95, -.1], [.6, 0, s * .6]);
  part(g, RB(.5, .18, .2, .08), toon(0x6a3a22), .008, [.45, .9, -.3]); // bûche
  part(g, G.cyl(.15, .12, .14), toon(0xf4f2ee), .006, [.1, .88, -.35]); part(g, G.sphere(.12, 10, 8), toon(0xe8c04a), 0, [.1, .95, -.35], null, [1, .5, 1]);
  part(g, G.cyl(.12, .1, .1), toon(0xf4f2ee), .006, [.6, .86, .1]); part(g, G.sphere(.1, 10, 8), toon(0x4fa84a), 0, [.6, .91, .1], null, [1, .5, 1]);
  part(g, G.capsule(.06, .4, 3, 8), toon(0xd8a45a), .006, [-.75, .87, .15], [0, .4, Math.PI / 2]);  // baguette
  // assiette géante + montagne
  U.plate = new THREE.Group(); U.plate.position.set(0, .82, .22); g.add(U.plate);
  part(U.plate, G.cyl(.34, .3, .03, 28), toon(0xf8f8f8), .006);
  U.pile = []; const cols = [0xe8c04a, 0xb8742e, 0x4fa84a, 0xd94b4b, 0xf4e0a0, 0xc87a2a, 0x8a5a2a, 0xe8c04a];
  const R = rng(4); for (let i = 0; i < 24; i++) { const lvl = Math.floor(i / 5); const a = R() * 6.28, r = (.24 - lvl * .045) * R(); const m = part(U.plate, G.sphere(.075 + R() * .03, 10, 8), toon(cols[i % 8]), .007, [Math.cos(a) * r, .06 + lvl * .075, Math.sin(a) * r], null, [1, .75, 1]); U.pile.push(m); }
  U.ladle = new THREE.Group(); part(U.ladle, G.capsule(.012, .35, 2, 6), toon(0xb8bcc4), .004, [0, .18, 0]); part(U.ladle, G.sphere(.06, 10, 8, 0, 6.3, 0, 1.6), toon(0xb8bcc4), .004, [0, 0, 0], [Math.PI, 0, 0]); part(U.ladle, G.sphere(.05, 8, 6), toon(0xe8c04a), 0, [0, .02, 0], null, [1, .5, 1]);
  return U;
}
export function buildThermo(parent, txt, col, x, y, z, ry) {
  const t = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#f4f2ee'; q.beginPath(); q.arc(128, 128, 120, 0, 7); q.fill(); q.lineWidth = 10; q.strokeStyle = col; q.stroke(); q.fillStyle = col; q.font = '96px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 128, 132); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(.14, 28), basic(0xffffff, { map: t })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
