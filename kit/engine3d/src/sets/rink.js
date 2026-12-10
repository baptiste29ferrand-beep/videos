// sets/rink.js — patinoire réutilisable (sports de glace) : glace 60×30 m, piste de short-track ISU (111,12 m, sens antihoraire),
// plots, protections, balustrade + vitre, tribunes, plafond. Unités = mètres. Repère : piste centrée en (0,0,0), lignes droites selon x.
//   const RK = buildRink(scene, { x: 0 });  RK.at(s, lane) → {x, z, dx, dz, ry, nx, nz, k}  (s = distance parcourue, lane = décalage vers l'extérieur)
//   RK.trackLine (tube jaune à révéler : RK.reveal(f 0..1)), RK.blocks, RK.pads (pour les écraser lors d'une chute : RK.squash(i, k)), RK.FIN_S (ligne d'arrivée)
import * as THREE from 'three';
import { toon, part, G, rng } from '../toon.js';

export const TRACK = { L: 111.12, R: 8.5, A: 14.425, BLOCK_R: 8.0, W: 60, D: 30 };
const { L: P, R: RR, A } = TRACK;

// point de la piste à la distance s (sens antihoraire vu de dessus, départ ligne droite z=+R vers +x)
export function trackAt(s, lane = 0, ox = 0) {
  s = ((s % P) + P) % P; const r = RR + lane; let x, z, dx, dz, k = 0;
  if (s < 2 * A) { x = -A + s; z = r; dx = 1; dz = 0; }
  else if (s < 2 * A + Math.PI * RR) { const f = (s - 2 * A) / RR; x = A + r * Math.sin(f); z = r * Math.cos(f); dx = Math.cos(f); dz = -Math.sin(f); k = 1; }
  else if (s < 4 * A + Math.PI * RR) { const u = s - 2 * A - Math.PI * RR; x = A - u; z = -r; dx = -1; dz = 0; }
  else { const f = (s - 4 * A - Math.PI * RR) / RR; x = -A - r * Math.sin(f); z = -r * Math.cos(f); dx = -Math.cos(f); dz = Math.sin(f); k = 1; }
  return { x: x + ox, z, dx, dz, nx: -dz, nz: dx, ry: Math.atan2(dx, dz), k };
}
// part de virage lissée (0 en ligne droite, 1 en plein virage)
export function curveAmt(s) { let a = 0; for (let i = -3; i <= 3; i++) a += trackAt(s + i * .7).k; return a / 7; }

function iceTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  const gr = g.createRadialGradient(1024, 512, 100, 1024, 512, 1100); gr.addColorStop(0, '#f4f9fd'); gr.addColorStop(1, '#d9e8f3'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const px = 2048 / 60, M = (x, z) => [1024 + x * px, 512 + z * px];
  const R = rng(11);
  // traces de lames le long de la piste
  for (let i = 0; i < 260; i++) {
    const lane = -0.2 + R() * 4.5, a = .03 + R() * .05; g.strokeStyle = `rgba(120,150,175,${a})`; g.lineWidth = .6 + R() * 1.4; g.beginPath();
    for (let s = R() * 20, n = 0; n < 60; n++, s += 1.8) { const p = trackAt(s, lane + Math.sin(s * .2 + i) * .3); const [X, Y] = M(p.x, p.z); n ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
  }
  // éraflures
  for (let i = 0; i < 900; i++) { const x = R() * 2048, y = R() * 1024, l = 6 + R() * 30, an = R() * 6.3; g.strokeStyle = `rgba(150,175,195,${.06 + R() * .08})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); }
  // repères des autres tracés (points noirs) et ligne médiane de hockey très pâle
  g.fillStyle = 'rgba(40,50,70,.35)'; for (const off of [-1, 1, 2]) for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) { const f = k / 6 * Math.PI, cx = sd * (A + off * .5); const [X, Y] = M(cx + sd * TRACK.BLOCK_R * Math.sin(f), sd * TRACK.BLOCK_R * Math.cos(f)); g.beginPath(); g.arc(X, Y, 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(200,40,50,.12)'; g.fillRect(1024 - 6, 0, 12, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function crowdTexture(seed) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); const R = rng(seed);
  g.fillStyle = '#141a2c'; g.fillRect(0, 0, 1024, 256);
  const cols = ['#c94a4a', '#3c6ad1', '#e3c14b', '#e8e8e8', '#4aa86a', '#d07a35', '#8a5ad1', '#2a2f40', '#2a2f40'];
  for (let y = 8; y < 256; y += 16) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y + 11, 1024, 3); for (let x = 4; x < 1024; x += 11) { if (R() < .18) continue; g.fillStyle = cols[Math.floor(R() * cols.length)]; g.beginPath(); g.arc(x + R() * 3, y + 5, 4, 0, 7); g.fill(); g.fillRect(x - 4 + R() * 3, y + 7, 8, 6); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

export function buildRink(scene, o = {}) {
  const ox = o.x || 0; const grp = new THREE.Group(); grp.position.x = ox; scene.add(grp);
  scene.background = new THREE.Color(0x0b0f1c); scene.fog = new THREE.Fog(0x0b0f1c, 45, 120);
  const W = TRACK.W, D = TRACK.D, CR = 8.5;
  // glace (coins arrondis)
  const sh = new THREE.Shape(); const w = W / 2, d = D / 2;
  sh.moveTo(-w + CR, -d); sh.lineTo(w - CR, -d); sh.quadraticCurveTo(w, -d, w, -d + CR); sh.lineTo(w, d - CR); sh.quadraticCurveTo(w, d, w - CR, d); sh.lineTo(-w + CR, d); sh.quadraticCurveTo(-w, d, -w, d - CR); sh.lineTo(-w, -d + CR); sh.quadraticCurveTo(-w, -d, -w + CR, -d);
  const ig = new THREE.ShapeGeometry(sh, 24); ig.rotateX(Math.PI / 2);
  const uv = ig.attributes.uv, pos = ig.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w) / W, 1 - (pos.getZ(i) + d) / D);
  const ice = new THREE.Mesh(ig, new THREE.MeshStandardMaterial({ map: iceTexture(), roughness: .22, metalness: .05, side: THREE.DoubleSide })); grp.add(ice);
  // sol hors glace
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshLambertMaterial({ color: 0x1a1f2e })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.3; grp.add(fl);
  // contour (points du rectangle arrondi)
  const per = []; const N = 120;
  const rr = (u) => { const L1 = W - 2 * CR, L2 = D - 2 * CR, q = Math.PI * CR / 2, T = 2 * L1 + 2 * L2 + 4 * q; let s = ((u % 1) + 1) % 1 * T;
    const segs = [[L1, s => [-w + CR + s, d, 0]], [q, s => { const a = s / CR; return [w - CR + CR * Math.sin(a), d - CR + CR * Math.cos(a), a]; }], [L2, s => [w, d - CR - s, Math.PI / 2]], [q, s => { const a = s / CR; return [w - CR + CR * Math.cos(a), -d + CR - CR * Math.sin(a), Math.PI / 2 + a]; }],
      [L1, s => [w - CR - s, -d, Math.PI]], [q, s => { const a = s / CR; return [-w + CR - CR * Math.sin(a), -d + CR - CR * Math.cos(a), Math.PI + a]; }], [L2, s => [-w, -d + CR + s, 1.5 * Math.PI]], [q, s => { const a = s / CR; return [-w + CR - CR * Math.cos(a), d - CR + CR * Math.sin(a), 1.5 * Math.PI + a]; }]];
    for (const [l, f] of segs) { if (s <= l) return f(s); s -= l; } return segs[0][1](0); };
  for (let i = 0; i < N; i++) per.push(rr(i / N));
  // protections (matelas) + balustrade + vitre
  const pads = []; const padMat = [toon(0x1f4fc4), toon(0x163b96)], stripe = toon(0xf2f4f8);
  for (let i = 0; i < N; i++) {
    const [x, z, a] = per[i]; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; grp.add(g);
    const inner = new THREE.Group(); inner.position.z = -.35; g.add(inner);
    part(inner, new THREE.BoxGeometry(1.62, 1.05, .55), padMat[i % 2], .012, [0, .525, 0]);
    part(inner, new THREE.BoxGeometry(1.63, .12, .56), stripe, 0, [0, .78, 0]);
    part(g, new THREE.BoxGeometry(1.62, 1.15, .12), toon(0xe9edf2), .01, [0, .575, .05]);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.6, .03), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .1, depthWrite: false })); gl.position.set(0, 1.95, .05); g.add(gl);
    pads.push({ g: inner, x: x + ox, z, a });
  }
  // tribunes inclinées (texture de public)
  const crowdMat = (sd) => new THREE.MeshLambertMaterial({ map: crowdTexture(sd) });
  const stand = (len, x, z, ry, sd) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 16), crowdMat(sd)); m.material.map.repeat.set(len / 12, 1); m.position.set(x, 6.5, z); m.rotation.set(0, ry, 0); m.rotateX(-.75); grp.add(m); };
  stand(70, 0, -d - 7.5, 0, 3); stand(70, 0, d + 7.5, Math.PI, 4); stand(44, w + 7.5, 0, -Math.PI / 2, 5); stand(44, -w - 7.5, 0, Math.PI / 2, 6);
  // plafond + rampes lumineuses
  const ceilG = new THREE.Group(); grp.add(ceilG); const ceil = new THREE.Mesh(new THREE.PlaneGeometry(140, 100), new THREE.MeshBasicMaterial({ color: 0x090c16 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 22; ceilG.add(ceil);
  const lm = new THREE.MeshBasicMaterial({ color: 0xfff6e0 }); for (let i = -3; i <= 3; i++) for (const zz of [-8, 0, 8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(6, .2, .8), lm); l.position.set(i * 9, 21.5, zz); ceilG.add(l); }
  // plots (7 par virage) — caoutchouc noir, bande jaune
  const blocks = []; const bm = toon(0x17181c), bb = toon(0xf0c419);
  for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) { const f = k / 6 * Math.PI; const bx = sd * (A + TRACK.BLOCK_R * Math.sin(f)), bz = sd * TRACK.BLOCK_R * Math.cos(f);
    const b = new THREE.Group(); b.position.set(bx, 0, bz); grp.add(b); part(b, G.cyl(.08, .14, .13, 14), bm, .008, [0, .065, 0]); part(b, G.cyl(.105, .118, .03, 14), bb, 0, [0, .07, 0]); blocks.push(b); }
  // ligne d'arrivée (ligne droite z>0, x = +6) et ligne de départ du 500 m (x = −8.4)
  const FIN_X = 6, START_X = -8.4;
  const line = (x, col, wdt) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(wdt, 7), new THREE.MeshBasicMaterial({ color: col, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, 8 + 3.5); grp.add(m); return m; };
  line(FIN_X, 0x1a1a22, .12); line(START_X, 0xc8202c, .1);
  // tracé pédagogique (tube jaune révélable)
  const pts = []; for (let i = 0; i < 200; i++) { const p = trackAt(i / 200 * P); pts.push(new THREE.Vector3(p.x, .03, p.z)); }
  const curve = new THREE.CatmullRomCurve3(pts, true); const tg = new THREE.TubeGeometry(curve, 400, .09, 6, true);
  const trackLine = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0xffd629 })); trackLine.visible = false; grp.add(trackLine);
  const reveal = f => { trackLine.visible = f > 0; tg.setDrawRange(0, Math.floor(400 * Math.min(1, f)) * 36); };
  const squash = (i, k) => { const p = pads[i]; if (!p) return; p.g.scale.set(1 + .08 * k, 1 - .12 * k, 1 - .45 * k); p.g.position.z = -.35 - .12 * k; };
  const nearestPad = (x, z) => { let bi = 0, bd = 1e9; pads.forEach((p, i) => { const dd = (p.x - x) ** 2 + (p.z - z) ** 2; if (dd < bd) { bd = dd; bi = i; } }); return bi; };
  return { grp, ceilG, ice, pads, blocks, trackLine, reveal, squash, nearestPad, at: (s, lane) => trackAt(s, lane, ox), FIN_X: FIN_X + ox, FIN_S: FIN_X + A, START_S: START_X + A };
}
