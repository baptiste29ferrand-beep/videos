// Personnage cartoon 3D riggé (tête/yeux/sourcils/bouche, bras et jambes articulés)
import * as THREE from 'three';
import { toon, part, G } from './toon.js';

export const DEFS = {
  nico: { skin: 0xf2c6a0, top: 0x3d6fd6, top2: 0x2f58ad, pants: 0x24262e, shoes: 0xf0f0f0, hair: 0x5b3a22, style: 'short', h: 1.0 },
  sam: { skin: 0xc98d62, top: 0xd9342b, top2: 0xad2620, pants: 0x3b4a6b, shoes: 0x222222, hair: 0x1e1a18, style: 'short', h: .98 },
  mamie: { skin: 0xf0cbb0, top: 0x7b3fa8, top2: 0x62308a, pants: 0x55505e, shoes: 0x5a3b2a, hair: 0xc9c9d1, style: 'bun', h: .9, glasses: true },
  vendeur: { skin: 0xe8bd98, top: 0x2f8a5b, top2: 0x256f49, pants: 0x3a3a40, shoes: 0x222222, hair: 0x8a5a2a, style: 'short', h: 1.02, glasses: true },
  npc1: { skin: 0xd9a47c, top: 0xe0a225, top2: 0xb8841c, pants: 0x333844, shoes: 0x222222, hair: 0x1e1a18, style: 'short', h: .98 },
  npc2: { skin: 0xf0cdb0, top: 0x2aa6a0, top2: 0x208681, pants: 0x3a3a40, shoes: 0x222222, hair: 0xb7884e, style: 'bun', h: .95 },
  npc3: { skin: 0x9c6a48, top: 0xe2588f, top2: 0xb84672, pants: 0x2b3756, shoes: 0xf4f4f4, hair: 0x14100e, style: 'bun', h: .96 },
  npc4: { skin: 0xf2c6a0, top: 0x6d7342, top2: 0x575c34, pants: 0x4a4a52, shoes: 0x2a2420, hair: 0x9a948c, style: 'bald', h: 1.0 },
  npc5: { skin: 0xe9b88f, top: 0x4b5bd6, top2: 0x3a48ad, pants: 0x222222, shoes: 0xf0f0f0, hair: 0x6a4a2a, style: 'short', h: 1.03 },
};

function mouthCanvas() { const c = document.createElement('canvas'); c.width = 256; c.height = 160; return c; }

function drawMouth(g, m, dark) {
  const W = 256, H = 160; g.clearRect(0, 0, W, H);
  const cx = 128, cy = 70; const open = Math.max(0, m.open || 0), wide = m.wide || 0, smile = m.smile || 0, creepy = m.creepy || 0;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (creepy > 0.01) {
    // sourire trop large : croissant avec dents
    const w = 70 + 52 * creepy, d = 18 + 34 * creepy;
    g.beginPath(); g.moveTo(cx - w, cy - 10 * creepy); g.quadraticCurveTo(cx, cy + d * 2.1, cx + w, cy - 10 * creepy); g.quadraticCurveTo(cx, cy + d * .55, cx - w, cy - 10 * creepy); g.closePath();
    g.fillStyle = '#2a0d12'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#f6f1e6';
    for (let i = -6; i <= 6; i++) { g.fillRect(cx + i * w / 6.5 - 5, cy + d * .4, w / 7.5, 22); }
    g.restore();
    g.lineWidth = 7; g.strokeStyle = '#140c10'; g.stroke(); return;
  }
  if (open < 0.06) {
    const w = 26 + 26 * wide + 12 * Math.abs(smile);
    g.beginPath(); g.moveTo(cx - w, cy - smile * 10); g.quadraticCurveTo(cx, cy + smile * 22, cx + w, cy - smile * 10);
    g.lineWidth = 8; g.strokeStyle = dark ? '#000' : '#2a1414'; g.stroke(); return;
  }
  const w = 22 + 30 * wide + 10 * Math.max(0, smile), h = 8 + 48 * open;
  g.beginPath();
  g.moveTo(cx - w, cy - smile * 8);
  g.bezierCurveTo(cx - w * .6, cy - h * .45 - smile * 4, cx + w * .6, cy - h * .45 - smile * 4, cx + w, cy - smile * 8);
  g.bezierCurveTo(cx + w * .75, cy + h * .9, cx - w * .75, cy + h * .9, cx - w, cy - smile * 8);
  g.closePath(); g.fillStyle = '#5a1620'; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#e46a7a'; g.beginPath(); g.ellipse(cx, cy + h * .62, w * .55, h * .35, 0, 0, 7); g.fill();
  if (open > .3) { g.fillStyle = '#f7f3ea'; g.fillRect(cx - w * .6, cy - h * .5, w * 1.2, h * .2); }
  g.restore();
  g.lineWidth = 7; g.strokeStyle = '#1d0c0e'; g.stroke();
}

export function buildCharacter(id, opt = {}) {
  const D = { ...DEFS[id], ...opt };
  const S = D.h;
  const mSkin = toon(D.skin), mTop = toon(D.top), mTop2 = toon(D.top2), mPants = toon(D.pants), mShoe = toon(D.shoes), mHair = toon(D.hair);
  const root = new THREE.Group(); root.name = id;
  const body = new THREE.Group(); body.scale.setScalar(S); root.add(body);
  const R = { body };
  // bassin
  part(body, G.capsule(.13, .08), mPants, .011, [0, 0, 0], [0, 0, Math.PI / 2], [1, 1.15, .85]);
  const spine = new THREE.Group(); spine.position.set(0, .03, 0); body.add(spine); R.spine = spine;
  const torso = part(spine, G.capsule(.16, .22), mTop, .012, [0, .26, 0], null, [1.12, 1, .82]);
  if (D.uniform) {
    part(spine, new THREE.ConeGeometry(.07, .16, 3), toon(0xeef1f6), 0, [0, .42, .118], [Math.PI, 0, 0], [1, 1, .3]);
    part(spine, G.capsule(.012, .1), toon(0x8a1c24), 0, [0, .37, .132], null);
    part(spine, G.sphere(.022, 10, 8), toon(0xd8b24a), .006, [.09, .4, .12], null, [1, 1, .4]);
    for (let i = 0; i < 3; i++) part(spine, G.sphere(.012, 8, 6), toon(0xd8b24a), 0, [.035, .27 - i * .07, .135], null, [1, 1, .5]);
  } else {
    part(spine, new THREE.TorusGeometry(.12, .045, 10, 24), mTop2, .01, [0, .47, -.03], [Math.PI / 2 + .35, 0, 0], [1, 1, 1]);
    part(spine, G.sphere(.11, 16, 10), mTop2, .008, [0, .17, .118], null, [1.1, .55, .22]);
    if (!D.sil) { part(spine, G.capsule(.006, .09), toon(0xffffff), 0, [-.045, .38, .13], [0.15, 0, 0]); part(spine, G.capsule(.006, .09), toon(0xffffff), 0, [.045, .38, .13], [0.15, 0, 0]); }
  }
  const neck = new THREE.Group(); neck.position.set(0, .5, 0); spine.add(neck); R.neck = neck;
  part(neck, G.cyl(.05, .055, .1, 12), mSkin, .008, [0, .03, 0]);
  const head = new THREE.Group(); head.position.set(0, .19, 0); neck.add(head); R.head = head;
  part(head, G.sphere(.175), mSkin, .013, [0, 0, 0], null, [1, .96, .95]);
  // oreilles
  for (const s of [-1, 1]) part(head, G.sphere(.042, 12, 10), mSkin, .009, [s * .17, -.005, -.01], null, [.5, 1, .8]);
  // nez
  part(head, G.sphere(.028, 14, 10), toon(new THREE.Color(D.skin).multiplyScalar(.93).getHex()), .007, [0, -.025, .168], null, [1, .85, .9]);
  // yeux
  R.eyes = []; R.pupils = []; R.brows = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * .07, .03, .13); head.add(eg);
    const ew = part(eg, G.sphere(.066, 24, 18), toon(0xffffff), .01, [0, 0, 0], null, [.92, 1.12, .6]);
    const pg = new THREE.Group(); eg.add(pg);
    part(pg, G.sphere(.026, 16, 12), toon(D.sil ? 0x000000 : 0x111111), 0, [0, 0, .036], null, [1, 1.12, .45]);
    part(pg, G.sphere(.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, [.009, .012, .047], null, [1, 1, .5]);
    R.eyes.push(eg); R.pupils.push(pg);
    const bg = new THREE.Group(); bg.position.set(s * .072, .118, .148); head.add(bg);
    part(bg, G.capsule(.013, .05, 4, 8), toon(D.sil ? 0x0a0a0a : new THREE.Color(D.hair).multiplyScalar(.7).getHex()), 0, [0, 0, 0], [0, 0, Math.PI / 2]);
    bg.userData.s = s; R.brows.push(bg);
  }
  // bouche (texture dessinée)
  const mc = mouthCanvas(); const mtex = new THREE.CanvasTexture(mc); mtex.colorSpace = THREE.SRGBColorSpace;
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(.17, .106), new THREE.MeshBasicMaterial({ map: mtex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  mouth.position.set(0, -.083, .152); mouth.rotation.x = -.32; head.add(mouth); mouth.renderOrder = 2;
  R.mouth = { canvas: mc, g: mc.getContext('2d'), tex: mtex, mesh: mouth, last: '' };
  if (D.sil) mouth.visible = false;
  if (D.glasses) {
    const gm = toon(0x222226);
    for (const sx of [-1, 1]) { const r = part(head, new THREE.TorusGeometry(.058, .009, 8, 24), gm, 0, [sx * .07, .03, .176]); r.scale.set(1, .9, 1); }
    part(head, G.capsule(.006, .03, 3, 6), gm, 0, [0, .04, .18], [0, 0, Math.PI / 2]);
    const lens = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .18, depthWrite: false });
    for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.056, 20), lens); l.position.set(sx * .07, .03, .178); head.add(l); }
  }
  // goutte de sueur
  const sweat = part(head, G.sphere(.022, 12, 10), toon(0x9fd6ff), .006, [.15, .07, .09], null, [.8, 1.3, .8]); sweat.visible = false; R.sweat = sweat;
  // cheveux
  const hairGeo = new THREE.SphereGeometry(.186, 28, 16, 0, Math.PI * 2, 0, 1.3);
  if (D.style === 'short' || D.style === 'bun') {
    part(head, hairGeo, mHair, .012, [0, .012, -.012], [-.42, 0, 0], [1.02, 1, 1.02]);
    part(head, G.sphere(.17, 20, 14), mHair, .012, [0, -.005, -.045], null, [1.03, .96, .92]);
    if (D.style === 'short') {
      for (let i = -2; i <= 2; i++) part(head, G.sphere(.06, 12, 10), mHair, .009, [i * .052, .14 - Math.abs(i) * .012, .1], [.3, 0, i * .25], [1, .6, .8]);
    } else {
      part(head, G.sphere(.08, 16, 12), mHair, .011, [0, .15, -.13]);
      part(head, G.cyl(.03, .03, .025, 12), toon(0xd94b4b), .006, [0, .1, -.12], [.9, 0, 0]);
      for (const s of [-1, 1]) part(head, G.capsule(.035, .1, 4, 10), mHair, .009, [s * .163, -.03, .015], [0, 0, s * .1]);
      part(head, G.sphere(.08, 14, 10), mHair, .01, [-.06, .135, .095], [.2, 0, .5], [1.2, .5, .7]);
      part(head, G.sphere(.06, 14, 10), mHair, .009, [.07, .14, .09], [.2, 0, -.4], [1.1, .45, .7]);
    }
  } else if (D.style === 'cap') {
    part(head, G.sphere(.17, 20, 14), mHair, .011, [0, -.01, -.05], null, [1.04, .9, .9]);
    part(head, G.cyl(.18, .175, .1, 24), toon(0x1a2546), .012, [0, .16, -.01], [-.12, 0, 0]);
    part(head, G.cyl(.185, .185, .025, 24), toon(0xc9a64a), 0, [0, .125, -.005], [-.12, 0, 0]);
    part(head, new THREE.CylinderGeometry(.12, .12, .018, 20, 1, false, -Math.PI / 2, Math.PI), toon(0x111a33), .009, [0, .115, .14], [-.05, 0, 0], [1.2, 1, 1]);
    part(head, G.capsule(.012, .06, 4, 8), toon(0x6d6560), .005, [0, -.044, .168], [0, 0, Math.PI / 2]);
  } else if (D.style === 'bald') {
    part(head, G.sphere(.17, 20, 14), mHair, .011, [0, -.03, -.06], null, [1.05, .7, .85]);
  }
  // bras
  R.arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .2, .43, 0); spine.add(sh);
    part(sh, G.sphere(.065, 14, 10), mTop, .01, [0, 0, 0]);
    part(sh, G.capsule(.056, .17), mTop, .011, [0, -.13, 0]);
    const el = new THREE.Group(); el.position.set(0, -.27, 0); sh.add(el);
    part(el, G.capsule(.05, .15), mTop, .011, [0, -.1, 0]);
    part(el, G.cyl(.052, .052, .03, 14), mTop2, .008, [0, -.2, 0]);
    const hand = new THREE.Group(); hand.position.set(0, -.25, 0); el.add(hand);
    part(hand, G.sphere(.052, 16, 12), mSkin, .009, [0, 0, .005], null, [.9, 1, .75]);
    part(hand, G.capsule(.018, .035, 3, 8), mSkin, .007, [s * -.04, .005, .02], [0, 0, s * .6]);
    R.arms.push({ sh, el, hand, s });
  }
  // jambes
  R.legs = [];
  for (const s of [-1, 1]) {
    const hp = new THREE.Group(); hp.position.set(s * .085, -.02, 0); body.add(hp);
    part(hp, G.capsule(.072, .3), mPants, .011, [0, -.2, 0]);
    const kn = new THREE.Group(); kn.position.set(0, -.42, 0); hp.add(kn);
    part(kn, G.capsule(.06, .3), mPants, .011, [0, -.19, 0]);
    part(kn, G.sphere(.07, 14, 10), mShoe, .01, [0, -.41, .045], null, [.85, .6, 1.45]);
    R.legs.push({ hp, kn, s });
  }
  root.userData.R = R; root.userData.D = D; root.userData.S = S;
  const api = { root, R, D, id, pose: (st) => applyPose(api, st) };
  return api;
}

const lerp = (a, b, k) => a + (b - a) * k;

export function applyPose(c, st) {
  const { root, R } = c;
  root.visible = st.visible !== false;
  if (!root.visible) return;
  root.position.set(st.x || 0, st.y ?? 0.9 * c.D.h, st.z || 0);
  root.rotation.set(st.rx || 0, st.ry || 0, st.rz || 0, 'YXZ');
  { const S = c.D.h, q = st.sq || 0; R.body.scale.set(S / Math.sqrt(1 + q), S * (1 + q), S / Math.sqrt(1 + q)); }
  const seat = st.seated ?? 0;
  const br = Math.sin((st.t || 0) * 2.1 + (st.phase || 0)) * (st.breath ?? .012);
  R.spine.rotation.set((st.lean || 0) + br * .5, st.twist || 0, st.roll || 0);
  R.spine.scale.set(1, 1 + br * .6, 1);
  R.neck.rotation.set(st.neckP || 0, 0, 0);
  R.head.rotation.set(st.hp || 0, st.hy || 0, st.hr || 0, 'YXZ');
  // jambes
  for (const L of R.legs) {
    const sp = st.legSpread ?? .05;
    L.hp.rotation.set(lerp(st.walk ? Math.sin(st.walk) * .45 * L.s : 0, -Math.PI / 2 + .05, seat), 0, L.s * sp);
    L.kn.rotation.set(lerp(st.walk ? Math.max(0, -Math.sin(st.walk) * L.s) * .7 : 0, Math.PI / 2 - .05, seat), 0, -L.s * sp);
  }
  // bras : {f: avant, o: écart, tw: torsion, e: coude}
  const arms = [st.armR || {}, st.armL || {}];
  R.arms.forEach((A, i) => {
    const a = arms[i]; const s = A.s;
    A.sh.rotation.set(-(a.f ?? .05), (a.tw ?? 0) * s, s * (a.o ?? .12), 'XZY');
    A.el.rotation.set(-(a.e ?? .15), 0, (a.ez ?? 0) * s);
    A.hand.rotation.set(a.hx || 0, 0, (a.hz || 0) * s);
  });
  // yeux
  const open = st.blink ?? 1, wide = 1 + (st.wide || 0) * .13, sq = st.squint || 0;
  R.eyes.forEach((e, i) => { e.scale.set(wide, Math.max(.06, open * wide * (1 - sq * .45)), 1); });
  const lx = (st.look?.[0] || 0), ly = (st.look?.[1] || 0), pz = 1 - (st.wide || 0) * .25;
  R.pupils.forEach(p => { p.position.set(lx * .026, ly * .03, .004 * (st.wide || 0)); p.scale.set(pz, pz, 1); });
  R.brows.forEach(b => {
    const s = b.userData.s;
    b.position.y = .118 + (st.browUp || 0) * .03 + (open < .5 ? -.01 : 0) - sq * .015;
    b.rotation.z = (st.browAng || 0) * -s * .5;   // >0 : inquiet (intérieur relevé)
  });
  R.sweat.visible = !!st.sweat; if (st.sweat) { R.sweat.position.y = .07 - (st.sweat - 1) * .05; }
  // bouche
  const m = st.mouth || {}; const key = [m.open, m.wide, m.smile, m.creepy].map(v => (v || 0).toFixed(2)).join();
  if (key !== R.mouth.last) { drawMouth(R.mouth.g, m, c.D.sil); R.mouth.tex.needsUpdate = true; R.mouth.last = key; }
}
