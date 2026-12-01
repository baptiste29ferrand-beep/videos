// Nouveaux modèles : beau-père en dinde, beau-père en boule de Noël, figurine du Père Noël, explosions magiques procédurales
import * as THREE from 'three';
import { toon, part, G, rng } from '../toon.js';
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const GRAY = 0x7d7a76, BROW = 0x3a3634, GLASS = 0x222226;

// accessoires du beau-père (réutilisés sur les 3 formes) : lunettes, moustache, gros sourcils
export function bpFace(head, s = 1, z = .176) {
  const gm = toon(GLASS);
  for (const sx of [-1, 1]) { const r = part(head, new THREE.TorusGeometry(.062 * s, .011 * s, 8, 24), gm, 0, [sx * .072 * s, .03 * s, z]); r.scale.set(1.1, .9, 1); }
  part(head, G.capsule(.007 * s, .03 * s, 3, 6), gm, 0, [0, .04 * s, z + .004], [0, 0, Math.PI / 2]);
  const mus = new THREE.Group(); mus.position.set(0, -.055 * s, z - .005); head.add(mus);
  for (const sx of [-1, 1]) part(mus, G.capsule(.026 * s, .07 * s, 4, 10), toon(GRAY), .006, [sx * .045 * s, 0, 0], [0, 0, sx * (Math.PI / 2 + .35)]);
  return mus;
}
export function bigBrows(R) { R.brows.forEach(b => { b.scale.set(1.9, 2.2, 1.6); b.children.forEach(m => { if (m.material) m.material = toon(BROW); }); }); }

// ---------- dinde ----------
export function buildTurkey() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const T = { root, body };
  const feather = toon(0x8a5a2e), dark = toon(0x5e3a1c), orange = toon(0xf0a030), red = toon(0xd8343a);
  // queue en éventail
  const tail = new THREE.Group(); tail.position.set(0, .55, -.3); body.add(tail); T.tail = tail;
  const tc = [0x6a4020, 0xb8742e, 0x8a5a2e, 0xe0b060, 0x6a4020, 0xb8742e, 0x8a5a2e];
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; const f = part(tail, G.sphere(.14, 12, 10), toon(tc[i]), .01, [Math.sin(a) * .34, Math.cos(a) * .34, 0], [0, 0, -a], [.75, 1.9, .25]); part(tail, G.sphere(.05, 8, 6), toon(0xf4e0b0), 0, [Math.sin(a) * .58, Math.cos(a) * .58, .03], null, [1, 1, .4]); }
  // corps + pull de Noël
  part(body, G.sphere(.32, 24, 18), feather, .014, [0, .5, 0], null, [1, .95, 1.15]);
  const sw = canvasTex(256, 64, (q, w, h) => { q.fillStyle = '#c8202a'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; for (let x = 0; x < w; x += 32) { q.beginPath(); q.moveTo(x, 20); q.lineTo(x + 16, 8); q.lineTo(x + 32, 20); q.lineTo(x + 16, 32); q.fill(); } q.fillStyle = '#2f7a3e'; q.fillRect(0, 44, w, 8); for (let x = 8; x < w; x += 32) { q.fillStyle = '#fff'; q.fillRect(x, 54, 6, 6); } });
  part(body, new THREE.CylinderGeometry(.335, .3, .32, 28, 1, true), toon(0xffffff, { map: sw, side: THREE.DoubleSide }), .01, [0, .52, .02], null, [1, 1, 1.15]);
  part(body, new THREE.TorusGeometry(.32, .03, 8, 28), toon(0xf4f4f4), 0, [0, .68, .02], [Math.PI / 2, 0, 0], [1, 1.15, 1]);
  // ailes
  T.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .3, .55, 0); body.add(w); part(w, G.sphere(.13, 12, 10), dark, .01, [s * .03, -.04, -.02], null, [.45, 1.2, 1.4]); return w; });
  // pattes
  T.legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .13, .25, .02); body.add(l); part(l, G.cyl(.025, .022, .25, 8), orange, .006, [0, -.12, 0]); for (const a of [-.5, 0, .5]) part(l, G.capsule(.014, .07, 2, 6), orange, .004, [Math.sin(a) * .04, -.245, .04 + Math.cos(a) * .02], [Math.PI / 2, a, 0]); return l; });
  // cou + tête
  const neck = new THREE.Group(); neck.position.set(0, .72, .2); body.add(neck); T.neck = neck;
  part(neck, G.capsule(.065, .2, 4, 10), toon(0xd89a80), .01, [0, .1, 0], [.25, 0, 0]);
  const head = new THREE.Group(); head.position.set(0, .28, .05); neck.add(head); T.head = head;
  part(head, G.sphere(.13, 20, 16), toon(0xe8a890), .012, [0, 0, 0], null, [1, 1.05, 1]);
  // yeux
  T.eyes = []; T.pupils = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * .052, .03, .1); head.add(e); part(e, G.sphere(.042, 14, 10), toon(0xffffff), .006, [0, 0, 0], null, [1, 1.1, .6]); const p = new THREE.Group(); e.add(p); part(p, G.sphere(.019, 10, 8), toon(0x111111), 0, [0, 0, .024], null, [1, 1, .5]); T.eyes.push(e); T.pupils.push(p); }
  // gros sourcils
  T.brows = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * .056, .1, .115); head.add(b); part(b, G.capsule(.022, .07, 4, 8), toon(BROW), 0, [0, 0, 0], [0, 0, Math.PI / 2]); b.userData.s = s; return b; });
  // bec (haut / bas)
  const bk = new THREE.Group(); bk.position.set(0, -.035, .12); head.add(bk);
  part(bk, new THREE.ConeGeometry(.045, .12, 12), toon(0xf4b23a), .006, [0, .012, .05], [Math.PI / 2, 0, 0], [1, .55, 1]);
  T.jaw = new THREE.Group(); bk.add(T.jaw); part(T.jaw, new THREE.ConeGeometry(.04, .1, 12), toon(0xe09a2a), .006, [0, -.012, .04], [Math.PI / 2, 0, 0], [1, .45, 1]);
  part(head, G.sphere(.035, 10, 8), red, .006, [0, -.11, .1], null, [.8, 1.6, .7]);           // caroncule
  part(head, G.capsule(.012, .05, 3, 8), red, .004, [.035, -.03, .19], [0, 0, .3]);              // snood
  bpFace(head, .78, .125);
  // dessus du crâne : petite mèche grise
  part(head, G.sphere(.04, 8, 6), toon(GRAY), .005, [0, .13, -.02], null, [1.6, .5, 1]);
  T.set = (st) => {
    root.visible = st.visible !== false; if (!root.visible) return;
    root.position.set(st.x || 0, (st.y || 0) + (st.hop || 0), st.z || 0); root.rotation.set(st.rx || 0, st.ry || 0, st.rz || 0);
    const q = st.sq || 0; body.scale.set((st.s || 1) / Math.sqrt(1 + q), (st.s || 1) * (1 + q), (st.s || 1) / Math.sqrt(1 + q));
    const w = st.walk || 0; T.legs.forEach((l, i) => l.rotation.x = Math.sin(w + i * Math.PI) * .6);
    T.wings.forEach((g, i) => g.rotation.z = (i ? -1 : 1) * (st.flap ? Math.abs(Math.sin(st.flap)) * .9 : .05));
    T.neck.rotation.x = (st.neck || 0) + Math.sin(w * 2) * .1; T.head.rotation.set(st.hp || 0, st.hy || 0, st.hr || 0);
    T.jaw.rotation.x = (st.beak || 0) * .7; T.tail.rotation.z = Math.sin((st.t || 0) * 9) * (st.tailShake || 0);
    T.tail.scale.setScalar(1 + (st.fan || 0) * .25);
    const wide = 1 + (st.wide || 0) * .25, sq2 = st.squint || 0; T.eyes.forEach(e => e.scale.set(wide, Math.max(.08, (st.blink ?? 1) * wide * (1 - sq2 * .5)), 1));
    T.pupils.forEach(p => p.position.set((st.look?.[0] || 0) * .015, (st.look?.[1] || 0) * .015, 0));
    T.brows.forEach(b => { b.rotation.z = (st.browAng ?? -.6) * -b.userData.s * .55; b.position.y = .1 - (st.browDown ?? .01); });
  };
  return T;
}

// ---------- boule de Noël avec le visage du beau-père ----------
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.c = c; return t; }
export function buildOrnament() {
  const g = new THREE.Group(); const O = { g };
  part(g, G.sphere(.2, 32, 24), new THREE.MeshToonMaterial({ color: 0xc8202a }), .012, [0, 0, 0]);
  const shine = part(g, G.sphere(.05, 10, 8), basic(0xffffff, { transparent: true, opacity: .7 }), 0, [-.09, .1, .15], null, [1, .6, .4]);
  part(g, G.cyl(.06, .07, .07, 16), toon(0xe0b84a), .006, [0, .22, 0]); part(g, new THREE.TorusGeometry(.03, .008, 6, 14), toon(0xe0b84a), 0, [0, .28, 0]);
  const st = { open: 0, ang: 1, t: 0 };
  const draw = (q, w, h) => { q.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
    // sourcils épais
    q.fillStyle = '#3a3634'; for (const s of [-1, 1]) { q.save(); q.translate(cx + s * 70, cy - 78); q.rotate(s * .38 * st.ang); q.beginPath(); q.ellipse(0, 0, 44, 15, 0, 0, 7); q.fill(); q.restore(); }
    // yeux + lunettes
    for (const s of [-1, 1]) { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(cx + s * 62, cy - 25, 30, 30 - 8 * st.ang, 0, 0, 7); q.fill(); q.fillStyle = '#111'; q.beginPath(); q.arc(cx + s * 58, cy - 20, 13, 0, 7); q.fill();
      q.strokeStyle = '#222'; q.lineWidth = 9; q.beginPath(); q.ellipse(cx + s * 62, cy - 25, 46, 40, 0, 0, 7); q.stroke(); }
    q.beginPath(); q.moveTo(cx - 16, cy - 30); q.lineTo(cx + 16, cy - 30); q.stroke();
    // bouche
    q.fillStyle = '#5a1018'; q.beginPath(); q.ellipse(cx, cy + 72, 34, 6 + 26 * st.open, 0, 0, 7); q.fill();
    // moustache
    q.fillStyle = '#7d7a76'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(cx + s * 40, cy + 42, 46, 20, s * .25, 0, 7); q.fill(); }
    // nez
    q.fillStyle = '#e8b090'; q.beginPath(); q.ellipse(cx, cy + 14, 20, 24, 0, 0, 7); q.fill(); };
  const tex = canvasTex(320, 320, draw); O.tex = tex;
  const face = new THREE.Mesh(new THREE.SphereGeometry(.202, 32, 24, Math.PI * .25, Math.PI * .5, Math.PI * .22, Math.PI * .56), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  g.add(face); O.face = face;
  O.set = (open, ang, t) => { if (Math.abs(open - st.open) > .02 || ang !== st.ang) { st.open = open; st.ang = ang; draw(tex.userData.c.getContext('2d'), 320, 320); tex.needsUpdate = true; } };
  return O;
}

// ---------- figurine du Père Noël (cheminée) ----------
export function buildFigurine() {
  const g = new THREE.Group(); const F = { g };
  part(g, new THREE.ConeGeometry(.08, .2, 16), toon(0xc8202a), .006, [0, .1, 0]);
  part(g, G.sphere(.055, 14, 10), toon(0xf2c6a0), .006, [0, .24, 0]);
  part(g, G.sphere(.05, 12, 10), toon(0xf8f8f8), .005, [0, .21, .03], null, [1, 1.1, .7]);
  part(g, new THREE.ConeGeometry(.05, .1, 14), toon(0xc8202a), .005, [0, .32, -.01], [-.2, 0, 0]); part(g, G.sphere(.018, 8, 6), toon(0xf8f8f8), 0, [0, .37, -.03]);
  F.eyes = [-1, 1].map(s => part(g, G.sphere(.012, 8, 6), basic(0x111111), 0, [s * .02, .255, .05]));
  F.glow = new THREE.PointLight(0xffd040, 0, 2.5, 1.5); F.glow.position.set(0, .26, .12); g.add(F.glow);
  F.halo = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), basic(0xffe680, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); F.halo.position.set(0, .25, .02); g.add(F.halo);
  return F;
}

// ---------- explosions magiques (particules + fumée) ----------
export function buildMagic(scene) {
  const R = rng(12), N = 360, M = { bursts: [] };
  M.sp = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ vertexColors: false, color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending }), N); M.sp.frustumCulled = false; scene.add(M.sp);
  const cols = [0xffe066, 0xff7be0, 0x7fe0ff, 0xffffff, 0xffb040]; for (let i = 0; i < N; i++) M.sp.setColorAt(i, new THREE.Color(cols[i % 5]));
  M.smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshToonMaterial({ color: 0xf2eefa, transparent: true, opacity: .92, depthWrite: false }), 60); M.smoke.frustumCulled = false; scene.add(M.smoke);
  M.flash = new THREE.PointLight(0xffd8ff, 0, 9, 1.4); scene.add(M.flash);
  M.P = Array.from({ length: N }, () => { const u = R() * 2 - 1, a = R() * 6.28, r = Math.sqrt(1 - u * u); return { d: [r * Math.cos(a), Math.abs(u) * .8 + .2, r * Math.sin(a)], v: 1.2 + R() * 2.8, s: .02 + R() * .04, sp: R() * 6 }; });
  M.S = Array.from({ length: 60 }, () => ({ d: [R() * 2 - 1, R() * .9 - .2, R() * 2 - 1], r: .25 + R() * .35, ph: R() }));
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  M.update = (t) => {
    const list = M.bursts.filter(b => t >= b.t0 - .05 && t < b.t0 + b.dur); let fl = 0;
    let i = 0;
    for (const b of list) { const u = t - b.t0; fl = Math.max(fl, Math.max(0, 1 - Math.abs(u - .08) / .35) * b.power); M.flash.position.set(b.p[0], b.p[1] + .3, b.p[2] + .5);
      for (let k = 0; k < N / Math.max(1, list.length) && i < N; k++, i++) { const P = M.P[k]; const d = P.v * (1 - Math.exp(-u * 3)) * b.r; v.set(b.p[0] + P.d[0] * d, b.p[1] + P.d[1] * d + Math.sin(u * 4 + P.sp) * .05, b.p[2] + P.d[2] * d); const s = u < 0 ? 0 : P.s * b.r * Math.max(0, 1 - u / b.dur) * (1 + .4 * Math.sin(t * 20 + P.sp)); e.set(t * 3 + P.sp, t * 2, 0); q.setFromEuler(e); mm.compose(v, q, sc.set(s, s, s)); M.sp.setMatrixAt(i, mm); } }
    for (; i < N; i++) { mm.compose(v.set(0, -99, 0), q.identity(), sc.set(0, 0, 0)); M.sp.setMatrixAt(i, mm); }
    let j = 0;
    for (const b of list) { if (!b.smoke) continue; const u = t - b.t0; for (let k = 0; k < 30 && j < 60; k++, j++) { const S = M.S[k]; const grow = Math.min(1, u / .25); const fade = 1 - Math.max(0, (u - b.hold) / (b.dur - b.hold)); const s = S.r * b.r * grow * Math.max(0, fade) * (1 + u * .3);
      v.set(b.p[0] + S.d[0] * .7 * b.r * (1 + u * .5), b.p[1] + S.d[1] * .6 * b.r + u * .15, b.p[2] + S.d[2] * .7 * b.r); mm.compose(v, q.identity(), sc.set(s, s, s)); M.smoke.setMatrixAt(j, mm); }
      M.smoke.material.color.setHex(b.soot ? 0x4a4650 : 0xf2eefa); }
    for (; j < 60; j++) { mm.compose(v.set(0, -99, 0), q.identity(), sc.set(0, 0, 0)); M.smoke.setMatrixAt(j, mm); }
    M.sp.instanceMatrix.needsUpdate = true; M.smoke.instanceMatrix.needsUpdate = true; M.flash.intensity = fl * 6;
  };
  return M;
}
