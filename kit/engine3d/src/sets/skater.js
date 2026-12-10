// sets/skater.js — patineur de vitesse réutilisable (short-track / longue piste) bâti sur character.js.
//   const c = mkSkater(mk, 0xffcc00, { skin, num })            → personnage + casque, lunettes, protège-cou, gants (pastilles à gauche), bottines, lames décalées à gauche
//   skate(c, { t, x, z, ry, ph, crouch, curve, roll, mode, fall, look, mouth, armL, armR })   (pose complète, à appeler à chaque image)
//   modes : 'race' (défaut, poussées + croisés en virage, main gauche à la glace si curve>.6), 'start', 'stand', 'kick' (lancer de lame à l'arrivée), 'win', 'fall'
import * as THREE from 'three';
import { toon, part, G } from '../toon.js';
const lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function mkSkater(mk, col, o = {}) {
  const dark = new THREE.Color(col).multiplyScalar(.62).getHex();
  const c = mk('npc5', { top: col, top2: dark, pants: col, shoes: 0x16171c, hair: o.hair ?? 0x2a1d14, skin: o.skin ?? 0xe9b88f, style: 'bald', h: o.h ?? 1.0, ...o });
  const R = c.R;
  // casque (coque + aérations)
  const hm = toon(o.helmet ?? col); const hg = new THREE.SphereGeometry(.2, 26, 16, 0, Math.PI * 2, 0, 1.75);
  part(R.head, hg, hm, .012, [0, .03, -.02], [-.3, 0, 0], [1.03, 1, 1.12]);
  part(R.head, G.capsule(.018, .18, 4, 8), toon(dark), 0, [0, .205, -.03], [Math.PI / 2 + .3, 0, 0]);
  for (const s of [-1, 1]) part(R.head, G.capsule(.012, .07, 3, 6), toon(0x15161a), 0, [s * .16, -.09, .03], [.3, 0, s * .2]);   // jugulaire
  // lunettes de protection (verre clair)
  part(R.head, G.capsule(.012, .27, 4, 8), toon(0x1b1d24), 0, [0, .1, .17], [0, 0, Math.PI / 2], [1, 1, .6]);
  const lens = new THREE.Mesh(new THREE.BoxGeometry(.3, .085, .012), new THREE.MeshBasicMaterial({ color: 0xc8ecff, transparent: true, opacity: .28, depthWrite: false })); lens.position.set(0, .04, .19); R.head.add(lens);
  // protège-cou
  part(R.neck, new THREE.TorusGeometry(.068, .032, 10, 22), toon(0x15161a), .008, [0, .045, 0], [Math.PI / 2, 0, 0]);
  // gants (+ pastilles de résine sur la main gauche, celle qui touche la glace)
  R.arms.forEach((A, i) => { part(A.hand, G.sphere(.06, 14, 10), toon(0x15161a), .009, [0, -.01, .005], null, [.95, 1.05, .8]);
    if (A.s > 0) for (let k = 0; k < 3; k++) part(A.hand, G.sphere(.016, 8, 6), toon(0xf2f2f2), 0, [(k - 1) * .022, -.07, .02]); });
  // bottines + lames longues décalées vers la gauche (intérieur des virages)
  const blade = toon(0xd8dee6), tube = toon(0x8c939c); R.blades = [];
  for (const Lg of R.legs) {
    part(Lg.kn, G.cyl(.068, .07, .12, 14), toon(0x16171c), .008, [0, -.36, .01]);
    const bg = new THREE.Group(); bg.position.set(.03, -.49, .03); Lg.kn.add(bg);
    part(bg, new THREE.BoxGeometry(.008, .035, .46), blade, .004, [0, 0, 0]);
    part(bg, new THREE.BoxGeometry(.016, .022, .4), tube, 0, [0, .03, -.005]);
    for (const zz of [-.1, .1]) part(bg, G.cyl(.011, .011, .05, 8), tube, 0, [-.012, .05, zz]);
    R.blades.push(bg);
  }
  if (o.num) { // dossard sur le flanc du casque
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#111'; g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.fillText(o.num, 64, 50);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.1, .05), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(s * .21, .06, -.03); m.rotation.y = s * Math.PI / 2; R.head.add(m); }
  }
  c.col = col; return c;
}

const legExt = (hx, kx, hz) => (.42 * Math.cos(hx) + .49 * Math.cos(hx + kx)) * Math.cos(hz);

export function skate(c, o) {
  const t = o.t || 0, k = o.crouch ?? 1, cv = o.curve ?? 0, ph = o.ph ?? 0, mode = o.mode || 'race', h = c.D.h;
  let lean = .3 + .78 * k, roll = o.roll ?? -cv * .78, rx = 0, armR, armL, legs = [], hp = -lean * .85, extra = {};
  if (mode === 'race' || mode === 'start') {
    for (const L of c.R.legs) {
      const p = cl(Math.sin(ph + (L.s < 0 ? 0 : Math.PI))), rec = cl(-Math.sin(ph + (L.s < 0 ? 0 : Math.PI)));
      const hzS = L.s * (.07 + .5 * p), hzC = L.s < 0 ? -(.12 + .5 * p) + .32 * rec : -(.05 + .35 * p);
      const hz = lerp(hzS, hzC, cv);
      const hx = -(.55 + .45 * k) + .38 * p * k - .15 * rec, kx = (.8 + .75 * k) - .8 * p * k + .35 * rec;
      legs.push([L, hx, kx, hz]);
    }
    if (mode === 'start') { legs = c.R.legs.map(L => [L, L.s < 0 ? -1.25 : -.5, L.s < 0 ? 1.7 : 1.35, L.s * .18]); lean = 1.15; hp = -1.05; }
    armR = { f: lean + .25 + .85 * Math.sin(ph) * (1 - .3 * cv), o: .14 + .3 * cv, e: .35, tw: .2 };
    armL = o.armL || (cv > .55 ? { f: lean * .45, o: .45 + 1.1 * cl((cv - .55) / .3), e: .08, tw: 0 } : { f: -.55, o: .12, e: 1.55, tw: .9 });
    if (mode === 'start') { armR = { f: 1.9, o: .2, e: .3 }; armL = { f: -.4, o: .2, e: .2 }; }
    const kk = o.kick || 0;   // lancer de lame progressif (arrivée)
    if (kk > 0) { legs = legs.map(([L, hx, kx, hz]) => L.s > 0 ? [L, lerp(hx, -1.45, kk), lerp(kx, .12, kk), lerp(hz, .04, kk)] : [L, lerp(hx, .3, kk), lerp(kx, 1.0, kk), lerp(hz, -.08, kk)]);
      lean = lerp(lean, .8, kk); hp = lerp(hp, -.65, kk); roll *= 1 - kk; const ab = a => ({ f: lerp(a.f, -1.0, kk), o: lerp(a.o, .3, kk), e: lerp(a.e, .2, kk), tw: (a.tw || 0) * (1 - kk) }); armR = ab(armR); armL = ab(armL); }
  } else if (mode === 'stand') {
    lean = .12 + .15 * k; hp = -.05; roll = 0; legs = c.R.legs.map(L => [L, -.18 * k - .05, .3 * k + .1, L.s * .07]);
    armR = { f: .15, o: .22, e: .35 }; armL = { f: .15, o: .22, e: .35 };
  } else if (mode === 'kick') {
    lean = .85; hp = -.6; roll = 0; legs = c.R.legs.map(L => L.s > 0 ? [L, -1.45, .15, .05] : [L, .35, .95, -.08]);
    armR = { f: -.9, o: .25, e: .2 }; armL = { f: -.9, o: .25, e: .2 };
  } else if (mode === 'win') {
    lean = .05; hp = .15; roll = 0; legs = c.R.legs.map(L => [L, -.25, .45, L.s * .1]);
    const w = Math.sin(t * 9) * .15; armR = { f: 2.75 + w, o: .35, e: .25 }; armL = { f: 2.75 - w, o: .35, e: .25 }; extra = { mouth: { open: .75, wide: .5, smile: 1 }, squint: .35, browUp: .6 };
  } else if (mode === 'fall') {
    const f = o.fall ?? 1; lean = lerp(.9, -.15, f); hp = lerp(-.8, .3, f); roll = lerp(roll, o.rollF ?? -.4, f); rx = -1.25 * f;
    legs = c.R.legs.map(L => [L, lerp(-1, -.9, f) + L.s * .15 * f, lerp(1.5, .4, f), L.s * (.1 + .25 * f)]);
    armR = { f: lerp(1.2, 2.2, f), o: .5 + .6 * f, e: .4 }; armL = { f: lerp(.6, 2.0, f), o: .6 + .6 * f, e: .4 }; extra = { wide: .9, browUp: .8, mouth: { open: .6, wide: .3 } };
  }
  let ext = 0; for (const [, hx, kx, hz] of legs) ext = Math.max(ext, legExt(hx, kx, hz));
  let y = h * (.02 + ext) * Math.cos(roll) + (o.dy || 0);
  if (mode === 'fall') y = lerp(y, .33 * h, o.fall ?? 1);
  c.pose(Object.assign({ t, x: o.x, y, z: o.z, ry: o.ry || 0, rx, rz: roll, lean, hp, hy: o.hy || 0, hr: -roll * .3, breath: .01, blink: ((t * .37 + (c.col % 7) * .1) % 1) < .03 ? .1 : 1,
    look: o.look || [0, 0], browAng: -.35, squint: .2, armR: o.armR || armR, armL, mouth: o.mouth || { open: .12, wide: .2, smile: -.1 } }, extra));
  for (const [L, hx, kx, hz] of legs) { L.hp.rotation.set(hx, 0, hz); L.kn.rotation.set(kx, 0, 0); }
  return { y, roll };
}

// position mondiale de la lame (gauche par défaut) — pour les gerbes de glace et les étiquettes
export function bladePos(c, i = 0, v = new THREE.Vector3()) { c.root.updateMatrixWorld(true); return c.R.blades[i].getWorldPosition(v); }
