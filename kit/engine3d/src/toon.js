// Matériaux toon + contours "inverted hull" (coque arrière extrudée le long des normales)
import * as THREE from 'three';

const grad = (() => {
  const d = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

const toonCache = new Map();
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (toonCache.has(key) && !opts.unique) return toonCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...Object.fromEntries(Object.entries(opts).filter(([k]) => k !== 'unique')) });
  if (!opts.unique) toonCache.set(key, m);
  return m;
}

const olCache = new Map();
export function outlineMat(w = 0.012, color = 0x15131a) {
  const key = w + '_' + color;
  if (olCache.has(key)) return olCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position) + normalize(normal) * ${w.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => 'ol' + w;
  olCache.set(key, m); return m;
}

// Ajoute un mesh + son contour. Retourne le mesh.
export function part(parent, geo, mat, w = 0.012, pos, rot, scl) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scl) m.scale.set(...scl);
  if (w > 0) { const o = new THREE.Mesh(geo, outlineMat(w)); m.add(o); m.userData.ol = o; }
  parent.add(m); return m;
}

export const G = {
  sphere: (r = 1, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs),
  capsule: (r, len, cs = 6, rs = 16) => new THREE.CapsuleGeometry(r, len, cs, rs),
  cyl: (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s),
};

// mulberry32, déterministe
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
