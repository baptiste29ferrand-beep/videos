// TITRE — scénario 3D : décor + personnages (states) + plans caméra (SHOTS) + overlay. Le moteur est dans kit.js.
import * as THREE from 'three';
import { TL, EV, V, ss, within, scene, hemi, key, og, mk, base, mouthOf, laughM, blinkAt, headOf, shotAt, renderShot, zoomPunch, ready, EXPR } from './kit.js';
import { buildApartment } from './sets/apt.js';
import { buildChunks, subs, badge, flash, vignette, endCard } from './overlay_lib.js';
// ---- décor (sets/ : apt, nsets (salon de Noël), props (façade, buanderie, chambre, frigo, repas), fprops, car, world (rivière), creatures) ----
const APT = buildApartment(scene);
// ---- personnages ----
const HERO = mk('nico', { top: 0x3d6fd6, top2: 0x2f58ad });
const CHARS = [HERO];
const CHUNKS = buildChunks();
function states(t) {
  const S = new Map(); const set = (c, o) => S.set(c, base(t, o));
  const surprised = t > EV.HIT ? ss(EV.HIT, EV.HIT + .2, t) : 0;
  set(HERO, { x: 0, z: 0, ry: 0, ...(surprised ? EXPR.choc : {}), armR: { f: .2 + .9 * surprised, o: .3, e: .6 }, mouth: mouthOf('hero', t, t > EV.HIT ? EXPR.choc.mouth : {}) });
  return S;
}
// ---- plans : p = position caméra, l = point visé, fov ----
const SHOTS = [
  { t0: 0, f: t => ({ p: V(0, 1.5, 3.2 - t * .1), l: V(0, 1.3, 0), fov: 40 }) },
  { t0: EV.HIT, f: t => { const h = headOf(HERO); return { p: V(h.x + .3, h.y - .1, h.z + 1.7), l: h.clone().add(V(0, -.15, 0)), fov: 38 + zoomPunch(t, EV.HIT) }; } },
];
window.renderAt = (t) => {
  const S = states(t);
  for (const c of CHARS) { const st = S.get(c); if (!st) { c.root.visible = false; continue; } c.root.visible = true; c.pose(st); }
  renderShot(shotAt(SHOTS, t), t);
  og.clearRect(0, 0, 1080, 1920); vignette(og, .3); flash(og, t, [EV.HIT]);
  subs(og, CHUNKS, t); endCard(og, t, EV.END - 1.5, [['ABONNE-TOI', '#ffd629']]);
};
window.getSubtitles = () => CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.raw).join(' ') }));
ready();
