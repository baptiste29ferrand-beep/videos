// Décors : salon de Mamie (origine), jardin (derrière la fenêtre, x < -3), garage (x=40), discothèque 1978 (x=80), rue enneigée (x=120)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, G, rng } from '../toon.js';
const RB = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, r);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export const REDRAW = [];
function canvasTex(w, h, draw, late = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (late) REDRAW.push(() => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; }); return t; }
function fitText(q, txt, x, y, maxW, px) { q.font = `${px}px Anton`; const w = q.measureText(txt).width; if (w > maxW) q.font = `${Math.floor(px * maxW / w)}px Anton`; q.fillText(txt, x, y); }
export const X = { garage: 40, disco: 80, street: 120 };

// ---------- traîneau (même objet dans le flash-back et le garage) ----------
export function buildSleigh(dusty = false) {
  const g = new THREE.Group();
  const red = toon(dusty ? 0x8c5a56 : 0xd2232a), gold = toon(dusty ? 0x9c9070 : 0xf0c24a), wood = toon(dusty ? 0x6a5a4c : 0x5a3424), seat = toon(dusty ? 0x6c5466 : 0x6b1e5c);
  part(g, RB(1.0, .42, 1.7, .12), red, .015, [0, .62, 0]);
  part(g, RB(.94, .12, 1.4, .05), seat, .01, [0, .86, -.15]);
  part(g, RB(1.0, .55, .14, .07), red, .015, [0, 1.02, -.78]);
  // proue enroulée
  part(g, new THREE.TorusGeometry(.26, .09, 10, 22, Math.PI * 1.3), red, .014, [0, .78, .9], [0, Math.PI / 2, 0]);
  part(g, new THREE.TorusGeometry(.5, .025, 6, 30), gold, .005, [0, .84, 0], [Math.PI / 2, 0, 0], [1, 1.75, 1]);
  for (const s of [-1, 1]) {
    // patins
    part(g, G.capsule(.035, 2.1, 4, 8), gold, .006, [s * .42, .08, .05], [Math.PI / 2, 0, 0]);
    part(g, new THREE.TorusGeometry(.18, .035, 8, 16, Math.PI), gold, .006, [s * .42, .26, 1.1], [0, Math.PI / 2, 0]);
    for (const z of [-.5, .4]) part(g, G.cyl(.03, .03, .4), gold, .005, [s * .42, .3, z]);
    // volutes dorées
    part(g, new THREE.TorusGeometry(.12, .018, 6, 16), gold, .004, [s * .505, .66, .3], [0, Math.PI / 2, 0]);
    part(g, new THREE.TorusGeometry(.12, .018, 6, 16), gold, .004, [s * .505, .66, -.3], [0, Math.PI / 2, 0]);
  }
  g.userData.red = red;
  return g;
}

// ---------- guirlandes lumineuses ----------
function bulbs(parent, curve, n, colors, r = .022) {
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(20, n * 3), .008, 5, false), toon(0x1f5a2a)); parent.add(tube);
  const out = [];
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + .5) / n); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), basic(colors[i % colors.length])); m.position.copy(p); parent.add(m); out.push(m); }
  return out;
}
const XMAS = [0xff3b3b, 0xffd23f, 0x4fd16b, 0x3fa8ff, 0xff7be0];

// ---------- salon ----------
export function buildRoom(scene) {
  const room = new THREE.Group(); scene.add(room); const U = {};
  // sol + tapis
  const floorT = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#8a5a38' : '#94633f'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 32, w, 2); for (let k = 0; k < 3; k++) g.fillRect(((i * 97 + k * 173) % 512), i * 32, 2, 32); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  part(room, new THREE.BoxGeometry(6.4, .1, 6.4), toon(0xffffff, { map: floorT }), 0, [0, -.05, 0]);
  part(room, RB(3.2, .03, 2.4, .015), toon(0xb3202a), 0, [-.3, .015, .2]);
  part(room, RB(2.9, .035, 2.1, .015), toon(0xd8a54a), 0, [-.3, .016, .2]);
  part(room, RB(2.7, .04, 1.9, .015), toon(0xb3202a), 0, [-.3, .018, .2]);
  // papier peint ancien
  const wallT = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e9d6b0'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = '#dcc095'; g.fillRect(x + 26, 0, 12, h); }
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { const ox = (y / 64) % 2 ? 32 : 0; g.fillStyle = '#b85a5a'; g.beginPath(); g.arc(x + ox + 10, y + 32, 6, 0, 7); g.fill(); g.fillStyle = '#6f8f5a'; g.beginPath(); g.ellipse(x + ox + 18, y + 38, 6, 3, .6, 0, 7); g.fill(); }
  });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 2);
  const wallM = toon(0xffffff, { map: wallT });
  const wainM = toon(0x7a4a32);
  part(room, new THREE.BoxGeometry(6.4, 3, .1), wallM, 0, [0, 1.5, -3.05]);
  // mur gauche avec fenêtre (x=-3) : 4 morceaux
  const WZ = -.6, WW = 1.6, WY0 = .9, WY1 = 2.3;
  part(room, new THREE.BoxGeometry(.1, 3, 3.05 + WZ - WW / 2), wallM, 0, [-3.05, 1.5, (-3.1 + WZ - WW / 2) / 2]);
  part(room, new THREE.BoxGeometry(.1, 3, 3.2 - WZ - WW / 2), wallM, 0, [-3.05, 1.5, (3.2 + WZ + WW / 2) / 2]);
  part(room, new THREE.BoxGeometry(.1, WY0, WW), wallM, 0, [-3.05, WY0 / 2, WZ]);
  part(room, new THREE.BoxGeometry(.1, 3 - WY1, WW), wallM, 0, [-3.05, (3 + WY1) / 2, WZ]);
  // cadre de fenêtre + croisillons
  const fr = toon(0xf4efe4);
  part(room, RB(.14, .1, WW + .16), fr, .008, [-3.0, WY0, WZ]); part(room, RB(.14, .1, WW + .16), fr, .008, [-3.0, WY1, WZ]);
  part(room, RB(.14, WY1 - WY0, .08), fr, .008, [-3.0, (WY0 + WY1) / 2, WZ - WW / 2]); part(room, RB(.14, WY1 - WY0, .08), fr, .008, [-3.0, (WY0 + WY1) / 2, WZ + WW / 2]);
  part(room, RB(.06, WY1 - WY0, .04), fr, .004, [-3.0, (WY0 + WY1) / 2, WZ]); part(room, RB(.06, .04, WW), fr, .004, [-3.0, (WY0 + WY1) / 2, WZ]);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WW, WY1 - WY0), basic(0xbfe3ff, { transparent: true, opacity: .1, depthWrite: false })); glass.position.set(-3.02, (WY0 + WY1) / 2, WZ); glass.rotation.y = Math.PI / 2; room.add(glass); U.glass = glass;
  // rideaux
  for (const s of [-1, 1]) part(room, RB(.08, 1.6, .35, .04), toon(0xa8323a), .01, [-2.92, 1.65, WZ + s * (WW / 2 + .2)]);
  U.window = { x: -3, z: WZ, y: (WY0 + WY1) / 2 };
  // mur droit (x=3) : porte d'entrée (z=1.5) + porte du garage (z=-1.6)
  const DZ1 = 1.6, DZ2 = -1.7, DW = .95, DH = 2.15;
  const segs = [[-3.1, DZ2 - DW / 2], [DZ2 + DW / 2, DZ1 - DW / 2], [DZ1 + DW / 2, 3.2]];
  for (const [a, b] of segs) part(room, new THREE.BoxGeometry(.1, 3, b - a), wallM, 0, [3.05, 1.5, (a + b) / 2]);
  for (const dz of [DZ1, DZ2]) { part(room, new THREE.BoxGeometry(.1, 3 - DH, DW), wallM, 0, [3.05, (3 + DH) / 2, dz]); for (const s of [-1, 1]) part(room, RB(.16, DH, .07), toon(0x6a3e26), .008, [3.0, DH / 2, dz + s * (DW / 2 + .02)]); part(room, RB(.16, .08, DW + .14), toon(0x6a3e26), .008, [3.0, DH, dz]); }
  // porte du garage (fermée, avec pancarte) / entrée ouverte sur le couloir
  const gd = new THREE.Group(); gd.position.set(3.0, 0, DZ2 + DW / 2); room.add(gd); U.garageDoor = gd;
  part(gd, RB(.05, DH - .02, DW - .02), toon(0x8a5a3a), .01, [0, DH / 2, -DW / 2]);
  part(gd, G.sphere(.03, 8, 6), toon(0xe0b84a), .004, [-.05, 1.05, -DW + .12]);
  const signT = canvasTex(256, 96, (g) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#6a3e26'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 90); g.fillStyle = '#6a3e26'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('GARAGE', 128, 64); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.5, .19), basic(0xffffff, { map: signT })); sign.position.set(-.04, 1.55, -DW / 2); sign.rotation.y = -Math.PI / 2; gd.add(sign);
  part(room, new THREE.BoxGeometry(1.6, 3, .1), toon(0xd8c8a8), 0, [3.9, 1.5, DZ1 + .5]);
  part(room, new THREE.BoxGeometry(1.6, 3, .1), toon(0xd8c8a8), 0, [3.9, 1.5, DZ1 - .55]);
  part(room, new THREE.BoxGeometry(.1, 3, 1.2), toon(0xcbb995), 0, [4.6, 1.5, DZ1]);
  U.frontDoor = { x: 3, z: DZ1 }; U.garage = { x: 3, z: DZ2 };
  // plinthes
  part(room, new THREE.BoxGeometry(6.4, .14, .04), wainM, 0, [0, .07, -2.99]);
  // cheminée
  const fp = new THREE.Group(); fp.position.set(-1.1, 0, -2.85); room.add(fp);
  const brick = canvasTex(256, 256, (g) => { g.fillStyle = '#7c3a2a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) { g.fillStyle = ['#a24c34', '#9a4430', '#b2563a'][(x + y) % 3 & 3] || '#a24c34'; g.fillRect(x + 3, y + 3, 58, 26); } });
  part(fp, RB(1.7, 1.25, .5, .04), toon(0xffffff, { map: brick }), .012, [0, .62, 0]);
  part(fp, RB(1.95, .12, .62, .03), toon(0xf1e6d0), .01, [0, 1.3, .03]);
  part(fp, RB(.9, .7, .3), basic(0x150a06), 0, [0, .42, .12]);
  const flame = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.09 + (i % 2) * .04, .35 + (i % 3) * .08, 10), basic(i % 2 ? 0xffb22e : 0xff6a1e, { transparent: true, opacity: .95 })); f.position.set(-.24 + i * .12, .28, .2); fp.add(f); flame.push(f); }
  part(fp, G.capsule(.04, .5, 3, 8), toon(0x4a2c1c), .006, [0, .12, .2], [0, 0, Math.PI / 2]);
  const fire = new THREE.PointLight(0xff8a3a, 3, 6, 1.6); fire.position.set(-1.1, .6, -2.4); room.add(fire); U.fire = fire; U.flame = flame;
  // chaussettes sur la cheminée
  for (let i = 0; i < 3; i++) { const s = new THREE.Group(); s.position.set(-.5 + i * .5, 1.12, -2.55); room.add(s); part(s, G.capsule(.06, .18), toon([0xc8262b, 0x2f8f4e, 0xc8262b][i]), .006, [0, 0, 0]); part(s, G.capsule(.055, .06), toon([0xc8262b, 0x2f8f4e, 0xc8262b][i]), .006, [.05, -.12, 0], [0, 0, Math.PI / 2]); part(s, G.cyl(.07, .07, .06, 12), toon(0xf4f2ee), .005, [0, .12, 0]); }
  // cadre photo + horloge
  part(room, RB(.6, .45, .04), toon(0xd8b24a), .008, [-1.1, 2.0, -2.97]);
  part(room, new THREE.PlaneGeometry(.5, .35), toon(0x6f8fb5), 0, [-1.1, 2.0, -2.94]);
  // sapin
  const tree = new THREE.Group(); tree.position.set(1.85, 0, -2.2); room.add(tree); U.tree = tree;
  part(tree, G.cyl(.08, .1, .3), toon(0x5a3424), .008, [0, .15, 0]);
  part(tree, G.cyl(.3, .25, .25), toon(0xb3202a), .01, [0, .12, 0]);
  const tg = toon(0x1f7a3e);
  for (let i = 0; i < 4; i++) part(tree, new THREE.ConeGeometry(.95 - i * .2, .9, 12), tg, .014, [0, .6 + i * .5, 0]);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .07 : .16, a = i / 10 * Math.PI * 2 + Math.PI / 2; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: .04, bevelEnabled: false }), basic(0xffe066)); st.position.set(0, 2.6, 0); tree.add(st);
  const R = rng(7); U.treeLights = [];
  for (let i = 0; i < 46; i++) { const h = .35 + R() * 1.9, rr = (1 - (h - .2) / 2.3) * .92 + .02, a = R() * Math.PI * 2; if (Math.sin(a) < -.3 && R() < .6) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(i % 3 ? .035 : .055, 8, 6), i % 3 ? basic(XMAS[i % 5]) : toon([0xd8b24a, 0xc8262b, 0x3fa8ff][i % 3])); m.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); tree.add(m); if (i % 3) U.treeLights.push(m); }
  const tl = new THREE.PointLight(0xffd8a0, 1.2, 4, 1.5); tl.position.set(1.85, 1.4, -1.6); room.add(tl); U.treeLight = tl;
  // cadeaux
  const giftC = [[0x3fa8ff, 0xffd23f], [0xc8262b, 0xf4f2ee], [0x8a4fd8, 0x4fd16b], [0x2f8f4e, 0xc8262b], [0xffd23f, 0xc8262b]];
  [[1.2, -1.55, .4, .3, .35], [1.65, -1.35, .3, .22, .3], [2.35, -1.6, .45, .4, .4], [2.5, -1.15, .25, .2, .25], [1.0, -2.1, .3, .3, .3]].forEach(([x, z, w, h, d], i) => {
    const b = new THREE.Group(); b.position.set(x, h / 2, z); b.rotation.y = i * .7; room.add(b);
    part(b, RB(w, h, d, .02), toon(giftC[i][0]), .008); part(b, new THREE.BoxGeometry(w + .01, h + .01, .05), toon(giftC[i][1])); part(b, new THREE.BoxGeometry(.05, h + .01, d + .01), toon(giftC[i][1]));
    part(b, new THREE.TorusGeometry(.05, .015, 6, 10), toon(giftC[i][1]), .004, [-.03, h / 2 + .03, 0], [0, 0, .5]); part(b, new THREE.TorusGeometry(.05, .015, 6, 10), toon(giftC[i][1]), .004, [.03, h / 2 + .03, 0], [0, 0, -.5]);
  });
  // guirlandes murales
  U.wallBulbs = [];
  const c1 = new THREE.CatmullRomCurve3([-2.9, -1.8, -.6, .6, 1.8, 2.9].map((x, i) => new THREE.Vector3(x, 2.72 - (i % 2) * .22, -2.97)));
  U.wallBulbs.push(...bulbs(room, c1, 30, XMAS, .03));
  const c2 = new THREE.CatmullRomCurve3([-2.0, -1.1, -.2].map((x, i) => new THREE.Vector3(x, 1.38 - (i % 2) * .1, -2.52)));
  U.wallBulbs.push(...bulbs(room, c2, 12, XMAS, .025));
  // fauteuil à fleurs (Mamie)
  const flor = canvasTex(256, 256, (g) => { g.fillStyle = '#e7a6b0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { const x = (i * 71) % 256, y = (i * 113) % 256; g.fillStyle = ['#c8384a', '#f4f0e4', '#7a4fa8'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7, 0, 7); g.fill(); } g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#4f8a4a'; g.beginPath(); g.ellipse(x + 16, y + 10, 8, 4, .7, 0, 7); g.fill(); } });
  const fm = toon(0xffffff, { map: flor });
  const ac = new THREE.Group(); ac.position.set(-1.55, 0, -.15); ac.rotation.y = .55; room.add(ac); U.armchair = ac;
  part(ac, RB(.9, .42, .85, .12), fm, .014, [0, .25, 0]); part(ac, RB(.9, .85, .22, .1), fm, .014, [0, .8, -.36]);
  for (const s of [-1, 1]) part(ac, RB(.18, .55, .8, .08), fm, .012, [s * .45, .5, 0]);
  for (const s of [-1, 1]) for (const z of [-1, 1]) part(ac, G.cyl(.03, .025, .1), toon(0x4a2c1c), 0, [s * .35, .03, z * .32]);
  // chaise du Père Noël
  const ch = new THREE.Group(); ch.position.set(.35, 0, -.75); room.add(ch); U.santaChair = ch;
  const wd = toon(0x7a4a2e);
  part(ch, RB(.62, .07, .58), wd, .01, [0, .48, 0]);
  for (const s of [-1, 1]) for (const z of [-1, 1]) part(ch, G.cyl(.03, .03, .48), wd, .006, [s * .26, .24, z * .24]);
  for (const s of [-1, 1]) part(ch, G.cyl(.03, .03, .7), wd, .006, [s * .26, .83, -.26]);
  part(ch, RB(.6, .12, .05), wd, .008, [0, 1.13, -.26]); part(ch, RB(.6, .08, .04), wd, .006, [0, .85, -.26]);
  // table basse + théière + assiette de biscuits
  const tb = new THREE.Group(); tb.position.set(-.55, 0, .55); room.add(tb);
  part(tb, RB(1.0, .06, .6, .03), toon(0x6a3e26), .01, [0, .42, 0]);
  for (const s of [-1, 1]) for (const z of [-1, 1]) part(tb, G.cyl(.03, .025, .4), toon(0x5a3424), .006, [s * .42, .2, z * .24]);
  part(tb, G.sphere(.11, 14, 10), toon(0xf4efe4), .008, [-.2, .55, 0], null, [1, .85, 1]); part(tb, G.capsule(.02, .1, 3, 6), toon(0xf4efe4), .005, [-.08, .58, 0], [0, 0, -1.0]);
  part(tb, G.cyl(.15, .12, .02, 18), toon(0xf4efe4), .006, [.22, .46, 0]);
  for (let i = 0; i < 5; i++) part(tb, G.cyl(.035, .035, .015, 10), toon(0xc8924a), .003, [.22 + Math.cos(i * 1.3) * .07, .48 + (i > 2 ? .015 : 0), Math.sin(i * 1.3) * .07]);
  // lampe
  part(room, G.cyl(.02, .02, 1.4), toon(0x3a3a3a), .005, [-2.55, .7, -1.8]); part(room, G.cyl(.15, .25, .3, 16, 1), toon(0xf0d9a0), .01, [-2.55, 1.5, -1.8]);
  return { room, U };
}

// ---------- guirlandes autour du Père Noël (contrainte comique, faciles à enlever) ----------
export function buildSantaGarland(scene) {
  const g = new THREE.Group(); scene.add(g); const parts = [];
  const mk = (pts, n) => { const sub = new THREE.Group(); g.add(sub); const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const b = bulbs(sub, c, n, XMAS, .03); parts.push({ sub, b }); return sub; };
  // spirale autour du dossier et du ventre
  const sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4.2, y = .62 + i / 40 * .5; sp.push([Math.cos(a) * .4, y, Math.sin(a) * .36 - .02]); }
  mk(sp, 30);
  for (const s of [-1, 1]) { const a = []; for (let i = 0; i <= 16; i++) { const k = i / 16 * Math.PI * 4; a.push([s * .3 + Math.cos(k) * .09, .74 + i * .009, .1 + i * .012 + Math.sin(k) * .09]); } mk(a, 10); }
  return { g, parts };
}

// ---------- jardin (à travers la fenêtre) ----------
export function buildGarden(scene) {
  const gd = new THREE.Group(); scene.add(gd); const U = {};
  const snow = toon(0xeef4ff), snow2 = toon(0xdfe9fb);
  part(gd, new THREE.BoxGeometry(18, .2, 18), snow, 0, [-12.1, -.1, 0]);
  // terrasse
  part(gd, RB(4.2, .12, 3.6, .02), toon(0x9a6a44), 0, [-5.4, .06, -.4]);
  for (let i = 0; i < 9; i++) part(gd, new THREE.BoxGeometry(.02, .125, 3.6), toon(0x7a5034), 0, [-7.4 + i * .48, .065, -.4]);
  for (let i = 0; i < 12; i++) part(gd, G.sphere(.25 + (i % 3) * .1, 10, 8), snow2, 0, [-3.4 - (i % 4) * .9, .05, -2.4 + Math.floor(i / 4) * 2.5], null, [1.6, .5, 1.2]);
  // sapins enneigés + clôture
  for (const [x, z, s] of [[-9.5, -3.5, 1.2], [-8.0, 3.0, 1.0], [-11.5, 1.0, 1.4], [-10.5, -6, 1.1], [-6.5, -5.5, .9]]) {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); gd.add(t);
    for (let i = 0; i < 3; i++) { part(t, new THREE.ConeGeometry(.9 - i * .25, 1.1, 10), toon(0x1f5a36), .012, [0, .7 + i * .6, 0]); part(t, new THREE.ConeGeometry(.75 - i * .22, .35, 10), snow, 0, [0, 1.15 + i * .6, 0]); }
  }
  for (let i = 0; i < 20; i++) part(gd, RB(.08, .8, .04, .01), toon(0xf1ede4), .005, [-13, .4, -6 + i * .6]);
  // transats + parasol (vacances absurdes sous la neige)
  U.chairs = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Group(); c.position.set(-5.4 - i * 1.25 + 1.0, 0, -.6 - (i === 1 ? .35 : 0)); c.rotation.y = Math.PI / 2 + .18 * (i - 1); gd.add(c);
    const fab = toon([0xff6a5a, 0x3fa8ff, 0xffd23f][i]);
    part(c, RB(.6, .05, .9, .02), fab, .008, [0, .35, .1], [-.12, 0, 0]);
    part(c, RB(.6, .05, .85, .02), fab, .008, [0, .66, -.52], [-1.0, 0, 0]);
    for (const s of [-1, 1]) { part(c, G.cyl(.02, .02, .9), toon(0xd8c8a8), .004, [s * .3, .3, .2], [1.2, 0, 0]); part(c, G.cyl(.02, .02, .8), toon(0xd8c8a8), .004, [s * .3, .4, -.5], [-.7, 0, 0]); }
    U.chairs.push(c);
  }
  const um = new THREE.Group(); um.position.set(-6.1, 0, -1.9); gd.add(um);
  part(um, G.cyl(.025, .025, 2.2), toon(0xf4f2ee), .005, [0, 1.1, 0]);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, .45, 10, 1, true), toon(0xff6a5a, { side: THREE.DoubleSide })); cone.position.y = 2.2; um.add(cone);
  part(um, new THREE.ConeGeometry(.6, .3, 10), toon(0xeef4ff), 0, [0, 2.45, 0]);
  // petite table + bouée
  part(gd, G.cyl(.25, .25, .04, 16), toon(0xf4f2ee), .006, [-5.2, .45, .45]); part(gd, G.cyl(.03, .03, .45), toon(0xf4f2ee), .004, [-5.2, .22, .45]);
  part(gd, new THREE.TorusGeometry(.28, .1, 10, 20), toon(0xffd23f), .008, [-7.4, .12, .9], [Math.PI / 2, 0, 0]);
  // guirlande extérieure
  const c = new THREE.CatmullRomCurve3([[-3.3, 2.2, -2.4], [-4.6, 1.8, -2.2], [-6.0, 2.3, -2.6], [-7.5, 1.9, -2.4]].map(p => new THREE.Vector3(...p)));
  U.bulbs = bulbs(gd, c, 18, XMAS, .035);
  // flocons
  const N = 700, pos = new Float32Array(N * 3), R = rng(3); for (let i = 0; i < N; i++) { pos[i * 3] = -3.4 - R() * 9; pos[i * 3 + 1] = R() * 5; pos[i * 3 + 2] = -6 + R() * 10; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .05, transparent: true, opacity: .85, depthWrite: false })); gd.add(flakes); U.flakes = flakes; U.flakeBase = pos.slice();
  const moon = new THREE.DirectionalLight(0xbcd4ff, .0); moon.position.set(-8, 6, 4); gd.add(moon); U.moon = moon;
  // ciel
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), basic(0xffffff, { map: canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a5a'); gr.addColorStop(1, '#6d86c4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect((i * 97) % w, (i * 53) % (h * .6), 2, 2); } }) }));
  sky.position.set(-16, 5, 0); sky.rotation.y = Math.PI / 2; gd.add(sky);
  return { gd, U };
}

// ---------- garage ----------
export function buildGarage(scene) {
  const g = new THREE.Group(); g.position.x = X.garage; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(6, .1, 6), toon(0x7a7a78), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(6, 3, .1), toon(0x9a958a), 0, [0, 1.5, -3]); part(g, new THREE.BoxGeometry(.1, 3, 6), toon(0x8f8a80), 0, [-3, 1.5, 0]); part(g, new THREE.BoxGeometry(.1, 3, 6), toon(0x8f8a80), 0, [3, 1.5, 0]);
  const sl = buildSleigh(true); sl.position.set(0, 0, -.6); sl.rotation.y = .5; g.add(sl); U.sleigh = sl;
  // poussière (taches) + toiles d'araignée
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(.06 + (i % 4) * .03, 10), basic(0xbab3a4, { transparent: true, opacity: .55 })); m.rotation.x = -Math.PI / 2; m.position.set(-.4 + (i * .37) % .8, 1.08 + (i % 3) * .002, -.9 + (i * .29) % 1.4); sl.add(m); }
  for (let k = 0; k < 2; k++) { const w = new THREE.Group(); w.position.set(k ? .5 : -.5, 1.2, -.85); sl.add(w); for (let i = 0; i < 6; i++) part(w, G.capsule(.003, .3, 2, 4), basic(0xe8e8e8), 0, [0, 0, 0], [0, 0, i * Math.PI / 6]); }
  // carton « À RENDRE »
  const lab = canvasTex(256, 128, (q) => { q.fillStyle = '#c9a26a'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#c8262b'; q.textAlign = 'center'; fitText(q, 'À RENDRE', 128, 88, 210, 70); q.strokeStyle = '#c8262b'; q.lineWidth = 5; q.strokeRect(12, 12, 232, 104); }, true);
  const box = new THREE.Group(); box.position.set(.9, 1.3, .15); box.rotation.set(0, -.25, .06); g.add(box);
  part(box, RB(.6, .4, .45, .02), toon(0xc9a26a), .01);
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(.56, .28), basic(0xffffff, { map: lab })); lm.position.z = .227; box.add(lm); U.box = box;
  // établi + étagères + ampoule
  part(g, RB(1.4, .08, .6), toon(0x6a4a32), .01, [-2, .9, -2.5]); part(g, RB(1.6, .06, .35), toon(0x6a4a32), .008, [1.6, 1.9, -2.75]);
  part(g, G.cyl(.18, .18, .4, 12), toon(0x5a7a8a), .008, [1.2, .2, -2.6]);
  part(g, G.cyl(.005, .005, .6), basic(0x222222), 0, [0, 2.7, 0]); part(g, G.sphere(.06, 10, 8), basic(0xfff1c0), 0, [0, 2.4, 0]);
  const bulb = new THREE.PointLight(0xffe2a0, 4, 7, 1.4); bulb.position.set(0, 2.35, 0); g.add(bulb); U.bulb = bulb;
  return { g, U };
}

// ---------- discothèque 1978 ----------
export function buildDisco(scene) {
  const g = new THREE.Group(); g.position.x = X.disco; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(60, .1, 30), toon(0x2a2438), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(60, .02, 3), toon(0x3a3248), 0, [0, .01, 2.2]);
  // façade + enseigne
  part(g, RB(7, 4.5, .4), toon(0x3a1f5a), .014, [0, 2.25, -2.4]);
  const signT = canvasTex(1024, 256, (q) => { q.clearRect(0, 0, 1024, 256); q.shadowBlur = 0; q.fillStyle = '#12061e'; q.fillRect(0, 0, 1024, 256); q.textAlign = 'center'; q.shadowColor = '#ff3fd0'; q.shadowBlur = 30; q.fillStyle = '#ff7be8'; fitText(q, 'LE FLOCON DISCO', 512, 188, 930, 160); q.shadowColor = '#3fe8ff'; q.strokeStyle = '#7ff4ff'; q.lineWidth = 6; q.strokeRect(14, 14, 996, 228); }, true);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), basic(0xffffff, { map: signT })); sg.position.set(0, 3.6, -2.18); g.add(sg); U.sign = sg;
  part(g, RB(1.6, 2.4, .1), basic(0xffc96a), 0, [0, 1.2, -2.18]);
  for (let i = 0; i < 4; i++) part(g, G.cyl(.04, .04, .9), toon(0xd8b24a), .004, [-2 + i * 1.33, .45, -1.2]);
  part(g, G.capsule(.03, 4, 3, 6), toon(0xc8262b), 0, [0, .85, -1.2], [0, 0, Math.PI / 2]);
  part(g, RB(2.4, .02, 1.2), toon(0xc8262b), 0, [0, .02, -1.6]);
  // silhouettes de fêtards
  U.sil = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Group(); s.position.set(-3 + i * 1.4 + (i > 1 ? 1.6 : 0), 0, -1.6 + (i % 2) * .3); g.add(s); part(s, G.capsule(.17, .6), basic(0x14081e), 0, [0, .65, 0]); part(s, G.sphere(.15, 10, 8), basic(0x14081e), 0, [0, 1.32, 0]); part(s, G.sphere(.22, 10, 8), basic(0x14081e), 0, [0, 1.42, -.03]); U.sil.push(s); }
  // projecteurs colorés
  U.beams = [];
  [0xff3fd0, 0x3fe8ff, 0xffe23f, 0x7bff6a].forEach((c, i) => { const b = new THREE.Mesh(new THREE.ConeGeometry(.9, 9, 16, 1, true), basic(c, { transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); b.position.set(-3 + i * 2, 4.5, -3); g.add(b); U.beams.push(b); });
  // ville : immeubles avec fenêtres allumées
  const winT = canvasTex(256, 512, (q) => { q.fillStyle = '#1c1430'; q.fillRect(0, 0, 256, 512); const R = rng(9); for (let y = 16; y < 512; y += 48) for (let x = 16; x < 256; x += 48) { q.fillStyle = R() < .55 ? ['#ffd27a', '#ff9ad8', '#9ae8ff'][Math.floor(R() * 3)] : '#2a2040'; q.fillRect(x, y, 26, 30); } });
  U.city = [];
  for (let i = 0; i < 16; i++) { const h = 6 + ((i * 37) % 9), w = 3 + (i % 3); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), [toon(0x241a3a), toon(0x241a3a), toon(0x241a3a), toon(0x241a3a), basic(0xffffff, { map: winT }), toon(0x241a3a)]); m.position.set(-28 + i * 3.8, h / 2, -8 - (i % 3) * 2.5); g.add(m); U.city.push(m); }
  for (let i = 0; i < 16; i++) { const h = 5 + ((i * 53) % 8), w = 3 + (i % 2); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), [toon(0x241a3a), toon(0x241a3a), toon(0x241a3a), toon(0x241a3a), basic(0xffffff, { map: winT }), toon(0x241a3a)]); m.position.set(-28 + i * 3.8, h / 2, 10); m.rotation.y = Math.PI; g.add(m); }
  // traîneau neuf + boule disco
  const sl = buildSleigh(false); g.add(sl); U.sleigh = sl;
  const ball = new THREE.Group(); sl.add(ball); ball.position.set(0, 2.25, -.2); U.ball = ball;
  part(ball, G.cyl(.012, .012, .9), basic(0xaaaaaa), 0, [0, .45, 0]);
  const bm = new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 2), new THREE.MeshStandardMaterial({ color: 0xdfe6f2, metalness: 1, roughness: .15, flatShading: true, emissive: 0x30305a })); ball.add(bm); U.ballMesh = bm;
  const pole = part(sl, G.cyl(.015, .015, 1.3), toon(0xc0c0c0), 0, [0, 1.8, -.2]);
  const disco1 = new THREE.PointLight(0xff3fd0, 6, 8, 1.4), disco2 = new THREE.PointLight(0x3fe8ff, 6, 8, 1.4); sl.add(disco1); sl.add(disco2); U.dl = [disco1, disco2];
  const amb = new THREE.HemisphereLight(0x8a6aff, 0x2a1030, 0); g.add(amb); U.amb = amb;
  return { g, U };
}

// ---------- rue enneigée (trottinette) ----------
export function buildStreet(scene) {
  const g = new THREE.Group(); g.position.x = X.street; scene.add(g); const U = {};
  part(g, new THREE.BoxGeometry(80, .1, 30), toon(0xe6eefc), 0, [0, -.05, 0]);
  part(g, new THREE.BoxGeometry(80, .02, 4.2), toon(0x5a5f6e), 0, [0, .01, 0]);
  for (let i = 0; i < 20; i++) part(g, new THREE.BoxGeometry(1.2, .022, .12), basic(0xf2f2f2), 0, [-38 + i * 4, .012, 0]);
  part(g, new THREE.BoxGeometry(80, .14, 1.8), toon(0xc8ccd6), 0, [0, .07, -3.1]);
  const R = rng(5);
  for (let i = 0; i < 14; i++) {
    const h = new THREE.Group(); h.position.set(-34 + i * 5.2, 0, -6.2); g.add(h);
    const col = [0xd8b48a, 0xc77a62, 0x9ab0c8, 0xe8d6a8, 0xb8c89a][i % 5];
    part(h, RB(4.2, 3.2, 3, .05), toon(col), .014, [0, 1.6, 0]);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.6, 4), toon(0xf2f6ff)); roof.position.set(0, 4.0, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .7); h.add(roof);
    for (const x of [-1.2, 1.2]) part(h, RB(.8, .9, .08, .02), basic(R() < .7 ? 0xffd27a : 0x5a6a8a), .006, [x, 1.9, 1.52]);
    part(h, RB(.8, 1.5, .08, .02), toon(0x6a3e26), .006, [0, .75, 1.52]);
    const c = new THREE.CatmullRomCurve3([[-2, 3.1, 1.6], [0, 2.85, 1.65], [2, 3.1, 1.6]].map(p => new THREE.Vector3(...p))); bulbs(h, c, 9, XMAS, .03);
  }
  for (let i = 0; i < 9; i++) { const l = new THREE.Group(); l.position.set(-32 + i * 8, 0, -2.6); g.add(l); part(l, G.cyl(.05, .06, 3.2), toon(0x2a2d3a), .006, [0, 1.6, 0]); part(l, G.sphere(.16, 10, 8), basic(0xfff1c0), 0, [0, 3.2, .2]); }
  for (let i = 0; i < 18; i++) part(g, G.sphere(.4, 10, 8), toon(0xf4f8ff), 0, [-36 + i * 4.3, .05, 2.6], null, [2, .5, 1]);
  // flocons
  const N = 900, pos = new Float32Array(N * 3), r2 = rng(11); for (let i = 0; i < N; i++) { pos[i * 3] = -20 + r2() * 50; pos[i * 3 + 1] = r2() * 6; pos[i * 3 + 2] = -5 + r2() * 12; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const fl = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .06, transparent: true, opacity: .9, depthWrite: false })); g.add(fl); U.flakes = fl; U.flakeBase = pos.slice();
  // trottinette
  const sc = new THREE.Group(); g.add(sc); U.scooter = sc;
  part(sc, RB(.75, .05, .17, .02), toon(0x2a2d3a), .006, [0, .12, 0]);
  for (const x of [-.36, .36]) part(sc, new THREE.TorusGeometry(.07, .03, 8, 16), toon(0x111111), .004, [x, .08, 0]);
  part(sc, G.cyl(.02, .02, .95), toon(0x9aa4b4), .005, [.36, .58, 0], [0, 0, .12]);
  part(sc, G.capsule(.02, .42, 3, 6), toon(0x2a2d3a), .005, [.3, 1.05, 0], [Math.PI / 2, 0, 0]);
  part(sc, G.sphere(.03, 8, 6), basic(0xfff1c0), 0, [.41, .85, 0]);
  const horn = part(sc, G.sphere(.05, 10, 8), toon(0xffd23f), .004, [.33, 1.06, .22]); U.horn = horn;
  part(sc, new THREE.ConeGeometry(.04, .08, 10), toon(0xffd23f), .004, [.38, 1.06, .22], [0, 0, -Math.PI / 2]);
  // sac de cadeaux énorme
  const sack = new THREE.Group(); sc.add(sack); sack.position.set(-.35, 1.0, -.15); U.sack = sack;
  part(sack, G.sphere(.62, 20, 14), toon(0x8a6a44), .014, [0, 0, 0], null, [1, 1.1, 1]);
  [[0x3fa8ff, -.2, .55, .1], [0xc8262b, .15, .62, -.05], [0xffd23f, .35, .4, .2], [0x4fd16b, -.4, .35, -.25], [0x8a4fd8, 0, .7, .2]].forEach(([c, x, y, z], i) => part(sack, RB(.28, .28, .28, .02), toon(c), .008, [x, y, z], [i * .4, i * .7, i * .3]));
  // voiture qui dépasse
  const car = new THREE.Group(); g.add(car); U.car = car;
  part(car, RB(2.4, .55, 1.15, .18), toon(0x3a7bd5), .014, [0, .5, 0]); part(car, RB(1.3, .45, 1.05, .16), toon(0x3a7bd5), .012, [-.15, .95, 0]);
  part(car, RB(1.2, .36, 1.07, .12), basic(0x9fc4e8), 0, [-.15, .97, 0]);
  for (const x of [-.8, .8]) for (const z of [-.55, .55]) part(car, G.cyl(.2, .2, .14, 14), toon(0x111111), .005, [x, .22, z], [Math.PI / 2, 0, 0]);
  for (const z of [-.38, .38]) part(car, G.sphere(.08, 8, 6), basic(0xfff6c8), 0, [1.2, .55, z]);
  part(car, RB(.4, .08, .3, .02), toon(0xf2f6ff), 0, [-.15, 1.2, 0]);
  return { g, U };
}
