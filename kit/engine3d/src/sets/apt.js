// Appartement (salon + cuisine ouverte), couloir d'entrée, porte connectée, palier. Sapin, verre, fumée cartoon.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, G, rng } from '../toon.js';
const RB = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, r);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export const REDRAW = [];
export function canvasTex(w, h, draw, late = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (late) REDRAW.push(() => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; }); t.userData.canvas = c; return t; }
const XM = [0xffd27a, 0xff6a5a, 0x7ad0ff, 0x9dff8a, 0xff9ae6];
export const POS = { tree: [2.35, -2.25], trafo: [1.9, -1.62], glass: [-.12, -.1], table: [-.55, -.2], sofa: [-1.85, -.2], door: [7.0, 1.5], corr: [3.5, 1.5] };

export function buildApartment(scene) {
  const A = new THREE.Group(); scene.add(A); const U = {};
  // ---------- sol, murs ----------
  const floorT = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#9a7352' : '#a37b58'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, i * 64, w, 2); g.fillRect(((i * 211) % 512), i * 64, 2, 64); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 4);
  part(A, new THREE.BoxGeometry(12, .1, 7), toon(0xffffff, { map: floorT }), 0, [-.5, -.05, -.3]);
  part(A, RB(2.6, .02, 1.8, .01), toon(0x4f5a7a), 0, [-.8, .012, -.2]);
  const wall = toon(0xd9d2c6), wall2 = toon(0x8a9bb8);
  // mur du fond (z=-3.2) avec grande baie vitrée
  const WX0 = -1.6, WX1 = 1.4, WY0 = .6, WY1 = 2.45;
  part(A, new THREE.BoxGeometry(WX0 + 4.6, 3, .12), wall, 0, [(-4.6 + WX0) / 2, 1.5, -3.2]);
  part(A, new THREE.BoxGeometry(3.6 - WX1, 3, .12), wall, 0, [(WX1 + 3.6) / 2, 1.5, -3.2]);
  part(A, new THREE.BoxGeometry(WX1 - WX0, WY0, .12), wall, 0, [(WX0 + WX1) / 2, WY0 / 2, -3.2]);
  part(A, new THREE.BoxGeometry(WX1 - WX0, 3 - WY1, .12), wall, 0, [(WX0 + WX1) / 2, (3 + WY1) / 2, -3.2]);
  const fr = toon(0x2a2d36);
  for (const x of [WX0, (WX0 + WX1) / 2, WX1]) part(A, RB(.06, WY1 - WY0, .1, .01), fr, .004, [x, (WY0 + WY1) / 2, -3.18]);
  part(A, RB(WX1 - WX0 + .06, .06, .1, .01), fr, .004, [(WX0 + WX1) / 2, WY0, -3.18]); part(A, RB(WX1 - WX0 + .06, .06, .1, .01), fr, .004, [(WX0 + WX1) / 2, WY1, -3.18]);
  // ville (toile de fond)
  const cityT = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1230'); gr.addColorStop(1, '#2a2a55'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 26; i++) { const bw = 40 + R() * 70, bh = 120 + R() * 300, x = i * 40 - 20; g.fillStyle = ['#141a36', '#1a2040', '#10152c'][i % 3]; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 10; y < h - 6; y += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if (R() < .35) { g.fillStyle = R() < .8 ? '#ffd88a' : '#9fd8ff'; g.fillRect(xx, y, 6, 8); } } for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(R() * w, R() * h * .4, 2, 2); } });
  const city = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), basic(0xffffff, { map: cityT })); city.position.set(-.1, 1.6, -4.6); A.add(city);
  // rideaux
  for (const x of [WX0 - .3, WX1 + .3]) part(A, RB(.45, 2.3, .08, .04), toon(0xc9b89a), .008, [x, 1.5, -3.08]);
  // mur gauche (cuisine), mur droit (ouverture du couloir z 0.8..2.2)
  part(A, new THREE.BoxGeometry(.12, 3, 6.4), wall2, 0, [-4.6, 1.5, -.3]);
  part(A, new THREE.BoxGeometry(.12, 3, 4.0), wall, 0, [3.6, 1.5, -1.2]);
  part(A, new THREE.BoxGeometry(.12, 3, .7), wall, 0, [3.6, 1.5, 2.55]);
  part(A, new THREE.BoxGeometry(.12, .7, 1.4), wall, 0, [3.6, 2.65, 1.5]);
  // ---------- cuisine ouverte ----------
  const cab = toon(0xf1ede6), top = toon(0x3a3e48), wood = toon(0x8a6448);
  part(A, RB(.65, .9, 3.6), cab, .01, [-4.2, .45, -1.2]); part(A, RB(.7, .05, 3.65), top, .004, [-4.2, .92, -1.2]);
  part(A, RB(.4, .7, 3.4), cab, .01, [-4.35, 2.0, -1.2]);
  part(A, RB(.7, 1.9, .7), toon(0xc8ccd4), .01, [-4.15, .95, 1.0]);                                   // frigo
  const oven = new THREE.Group(); oven.position.set(-3.85, .45, -.6); A.add(oven);
  part(oven, RB(.05, .55, .6), toon(0x2a2d36), .004, [0, 0, 0]);
  const clockT = canvasTex(256, 96, (g) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, 256, 96); g.font = '70px Anton'; g.fillStyle = '#4dffa0'; g.textAlign = 'center'; g.fillText('23:58', 128, 76); }, true);
  const ck = new THREE.Mesh(new THREE.PlaneGeometry(.22, .08), basic(0xffffff, { map: clockT })); ck.position.set(.03, .2, 0); ck.rotation.y = Math.PI / 2; oven.add(ck); U.clockT = clockT;
  part(A, RB(1.6, .9, .7), wood, .01, [-2.55, .45, 1.25]); part(A, RB(1.7, .05, .8), top, .004, [-2.55, .92, 1.25]);   // îlot
  for (const x of [-3.0, -2.1]) part(A, G.cyl(.16, .16, .05, 16), toon(0x2a2d36), .004, [x, .7, 1.85]);
  for (const x of [-3.0, -2.1]) { part(A, G.cyl(.005, .005, .8), basic(0x222222), 0, [x, 2.6, 1.25]); part(A, new THREE.ConeGeometry(.14, .16, 16, 1, true), toon(0x2a2d36, { side: THREE.DoubleSide }), .004, [x, 2.15, 1.25]); part(A, G.sphere(.05, 8, 6), basic(0xffe2a8), 0, [x, 2.08, 1.25]); }
  const pend = new THREE.PointLight(0xffc98a, 2.2, 5, 1.5); pend.position.set(-2.55, 2.0, 1.25); A.add(pend);
  // ---------- salon ----------
  const so = new THREE.Group(); so.position.set(POS.sofa[0], 0, POS.sofa[1]); so.rotation.y = Math.PI / 2; A.add(so); U.sofa = so;
  const sm = toon(0x5b6f9a);
  part(so, RB(1.9, .42, .85, .12), sm, .012, [0, .24, 0]); part(so, RB(1.9, .55, .22, .1), sm, .012, [0, .68, -.36]);
  for (const s of [-1, 1]) part(so, RB(.2, .58, .85, .09), sm, .012, [s * .95, .34, 0]);
  part(so, RB(.42, .36, .14, .07), toon(0xe8b04a), .008, [-.55, .62, -.2], [-.2, 0, .1]); part(so, RB(.4, .34, .14, .07), toon(0xd96a5a), .008, [.6, .6, -.2], [-.2, 0, -.1]);
  const tb = new THREE.Group(); tb.position.set(POS.table[0], 0, POS.table[1]); A.add(tb);
  part(tb, RB(1.05, .05, .62, .02), toon(0xe9e2d6), .008, [0, .42, 0]);
  for (const s of [-1, 1]) for (const z of [-1, 1]) part(tb, G.cyl(.022, .022, .4), toon(0x2a2d36), .004, [s * .45, .2, z * .25]);
  part(tb, RB(.3, .04, .22, .01), toon(0x9fb4d8), .004, [-.25, .465, -.05], [0, .2, 0]); part(tb, G.cyl(.06, .05, .08, 12), toon(0xd96a5a), .004, [-.35, .48, .15]);
  // lampadaire chaud
  part(A, G.cyl(.015, .015, 1.6), toon(0x2a2d36), .004, [-2.6, .8, -2.5]); part(A, G.cyl(.18, .26, .32, 16, 1), toon(0xf3e2c0), .008, [-2.6, 1.7, -2.5]);
  const lamp = new THREE.PointLight(0xffc27a, 2.4, 6, 1.4); lamp.position.set(-2.6, 1.55, -2.3); A.add(lamp); U.lamp = lamp;
  // étagère + plantes + cadre
  part(A, RB(1.2, .04, .3), wood, .004, [-.3, 1.7, -3.05]); part(A, G.cyl(.08, .07, .16, 12), toon(0xd8d0c2), .004, [-.7, 1.81, -3.05]); part(A, G.sphere(.12, 10, 8), toon(0x3f8a4a), .006, [-.7, 1.95, -3.05]);
  part(A, RB(.5, .35, .03), toon(0xd8b24a), .004, [2.3, 1.75, -3.12]);
  // ---------- sapin + guirlande + transformateur ----------
  const tree = new THREE.Group(); tree.position.set(POS.tree[0], 0, POS.tree[1]); A.add(tree); U.tree = tree;
  part(tree, G.cyl(.26, .2, .28, 14), toon(0xf2f2f2), .008, [0, .14, 0]);
  for (let i = 0; i < 4; i++) part(tree, new THREE.ConeGeometry(.85 - i * .18, .8, 12), toon(0x2a7a46), .013, [0, .62 + i * .43, 0]);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .06 : .14, a = i / 10 * Math.PI * 2 + Math.PI / 2; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  U.star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: .03, bevelEnabled: false }), basic(0x6a6040)); U.star.position.set(0, 2.3, 0); tree.add(U.star);
  const R = rng(12); U.bulbs = [];
  for (let i = 0; i < 44; i++) { const h = .35 + R() * 1.75, rr = (1 - (h - .2) / 2.1) * .82 + .03, a = R() * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), basic(0x3a3a3a)); m.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); m.userData.c = new THREE.Color(XM[i % 5]); tree.add(m); U.bulbs.push(m); }
  for (let i = 0; i < 9; i++) part(tree, G.sphere(.045, 10, 8), toon([0xd94b4b, 0xd8b24a, 0x4a7ad8][i % 3]), .004, [Math.cos(i * 2.1) * (.6 - i * .05), .5 + i * .18, Math.sin(i * 2.1) * (.6 - i * .05)]);
  const treeLight = new THREE.PointLight(0xffd8a0, 0, 4, 1.5); treeLight.position.set(POS.tree[0] - .5, 1.2, POS.tree[1] + .7); A.add(treeLight); U.treeLight = treeLight;
  // transformateur au pied du sapin + câble vers la prise (personne n'y touche)
  const tr = new THREE.Group(); tr.position.set(POS.trafo[0], 0, POS.trafo[1]); A.add(tr); U.trafo = tr;
  part(tr, RB(.16, .09, .11, .02), toon(0x2a2d36), .005, [0, .045, 0]);
  const hot = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), basic(0xff7a1a, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); hot.position.set(0, .07, 0); tr.add(hot); U.hot = hot;
  const hotL = new THREE.PointLight(0xff6a1a, 0, 2.5, 1.6); hotL.position.set(0, .2, .1); tr.add(hotL); U.hotL = hotL;
  const cable = new THREE.CatmullRomCurve3([[0, .02, 0], [.4, .01, -.1], [1.0, .01, -.3], [1.5, .02, -.4], [1.58, .3, -.4]].map(p => new THREE.Vector3(...p)));
  tr.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 30, .008, 5), toon(0x1a1a1a)));
  part(A, RB(.03, .1, .07, .01), toon(0xf2f2f2), 0, [3.53, .32, POS.trafo[1] - .4]);
  U.sparks = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 4), basic(0xfff0a0)); s.visible = false; tr.add(s); U.sparks.push(s); }
  // ---------- verre (bord de la table) + éclats ----------
  const gl = new THREE.Group(); A.add(gl); U.glass = gl;
  const gm = new THREE.MeshToonMaterial({ color: 0xbfe6ff, transparent: true, opacity: .55 });
  const gmesh = new THREE.Mesh(new THREE.CylinderGeometry(.045, .036, .13, 18, 1, true), gm); gmesh.position.y = .065; gl.add(gmesh);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .012, 18), gm); bot.position.y = .006; gl.add(bot);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(.04, .034, .07, 18), new THREE.MeshToonMaterial({ color: 0x7cc8ff, transparent: true, opacity: .6 })); water.position.y = .04; gl.add(water); U.water = water;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.045, .004, 6, 18), basic(0xffffff)); rim.rotation.x = Math.PI / 2; rim.position.y = .13; gl.add(rim);
  U.shards = []; const R2 = rng(31);
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.02 + R2() * .02), gm); s.visible = false; s.userData.v = [(R2() - .5) * 1.6, .6 + R2() * .9, (R2() - .5) * 1.6]; s.userData.r = [R2() * 9, R2() * 9]; A.add(s); U.shards.push(s); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(.16, 20), basic(0x9fd8ff, { transparent: true, opacity: .45 })); puddle.rotation.x = -Math.PI / 2; puddle.visible = false; A.add(puddle); U.puddle = puddle;
  // ---------- fumée cartoon ----------
  U.smoke = []; const R3 = rng(77);
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), new THREE.MeshToonMaterial({ color: 0x6f7078, transparent: true, opacity: 0, depthWrite: false })); m.userData = { b: R3(), dx: (R3() - .5), dz: (R3() - .5), s: .6 + R3() * .8 }; A.add(m); U.smoke.push(m); }
  // ---------- couloir d'entrée (x 3.6..7.0, z 0.8..2.2) ----------
  const cw = toon(0xd2cbbf);
  part(A, new THREE.BoxGeometry(3.4, 3, .12), cw, 0, [5.3, 1.5, .8]); part(A, new THREE.BoxGeometry(3.4, 3, .12), cw, 0, [5.3, 1.5, 2.2]);
  part(A, new THREE.BoxGeometry(3.4, .1, 1.4), toon(0x8a7a66), 0, [5.3, -.04, 1.5]);
  for (let i = 0; i < 3; i++) part(A, G.capsule(.02, .06, 2, 6), toon(0x2a2d36), 0, [4.6 + i * .3, 1.6, 2.12], [Math.PI / 2, 0, 0]);
  part(A, RB(.35, .7, .12, .05), toon(0xc84a3a), .008, [4.9, 1.2, 2.08]); part(A, RB(.32, .6, .12, .05), toon(0x3a4a7a), .008, [4.6, 1.25, 2.08]);
  part(A, RB(.8, .05, .5), toon(0x5a4a3a), 0, [6.2, .02, 1.5]);   // paillasson intérieur
  // porte (charnière côté z=2.2), cadre, serrure connectée
  for (const z of [.95, 2.05]) part(A, RB(.14, 2.2, .1), toon(0x3a3e48), .006, [7.0, 1.1, z]); part(A, RB(.14, .1, 1.2), toon(0x3a3e48), .006, [7.0, 2.2, 1.5]);
  part(A, new THREE.BoxGeometry(.12, .8, 1.4), cw, 0, [7.0, 2.6, 1.5]);
  const door = new THREE.Group(); door.position.set(7.0, 0, 2.0); A.add(door); U.door = door;
  part(door, RB(.06, 2.1, 1.0, .02), toon(0x2f3b5a), .01, [0, 1.06, -.5]);
  const lock = new THREE.Group(); lock.position.set(0, 1.05, -.88); door.add(lock);
  for (const s of [-1, 1]) { part(lock, RB(.025, .16, .07, .01), toon(0x1a1c22), .003, [s * .045, 0, 0]); part(lock, G.capsule(.012, .07, 2, 6), toon(0xc8ccd4), .003, [s * .07, -.1, .02], [0, 0, Math.PI / 2]); }
  U.leds = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), basic(0x4dff7a)); m.position.set(s * .06, .05, 0); lock.add(m); return m; });
  // ---------- palier (x 7.0..10.5) ----------
  const lw = toon(0x9aa3b2);
  part(A, new THREE.BoxGeometry(3.6, .1, 5.5), toon(0x6d6a72), 0, [8.8, -.05, 1.2]);
  part(A, new THREE.BoxGeometry(.12, 3, 5.5), lw, 0, [10.6, 1.5, 1.2]);
  part(A, new THREE.BoxGeometry(3.6, 3, .12), lw, 0, [8.8, 1.5, -1.5]);
  part(A, new THREE.BoxGeometry(3.6, 3, .12), lw, 0, [8.8, 1.5, 3.9]);
  part(A, new THREE.BoxGeometry(.12, 3, 1.95), lw, 0, [7.06, 1.5, -.45]); part(A, new THREE.BoxGeometry(.12, 3, 1.7), lw, 0, [7.06, 1.5, 3.05]);
  part(A, RB(.06, 2.1, 1.0, .02), toon(0x6a4a3a), .008, [10.55, 1.05, .2]);    // porte des voisins
  part(A, RB(1.4, 2.2, .06, .02), toon(0xb8bcc4), .008, [8.9, 1.1, 3.85]); part(A, new THREE.BoxGeometry(.02, 2.2, .07), basic(0x555a66), 0, [8.9, 1.1, 3.84]);   // ascenseur
  part(A, RB(.12, .2, .03), toon(0x2a2d36), 0, [9.85, 1.2, 3.85]);
  part(A, G.cyl(.25, .25, .05, 18), basic(0xeaf4ff), 0, [8.8, 2.95, 1.2]);
  const hall = new THREE.PointLight(0xdfe8ff, 2.2, 7, 1.3); hall.position.set(8.8, 2.6, 1.2); A.add(hall); U.hallL = hall;
  const blue = new THREE.PointLight(0x3a7aff, 0, 8, 1.3); blue.position.set(10.2, 2.2, -1.0); A.add(blue); U.blue = blue;
  const corrL = new THREE.PointLight(0xffd8a8, 1.4, 4, 1.5); corrL.position.set(5.3, 2.5, 1.5); A.add(corrL);
  return { A, U };
}
