// Voiture unique (extérieur + habitacle) : repère local, avant vers +z, conducteur à gauche (x>0), sol à y=0
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, metalness: 0, ...o });
export function buildCar() {
  const car = new THREE.Group(); const C = { car };
  const paint = std(0x2f5f8f, { metalness: .35, roughness: .32 }), dark = std(0x1b1d22, { roughness: .8 }), trim = std(0x0f1013, { roughness: .5 }), chrome = std(0xc9ccd0, { metalness: .8, roughness: .25 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x9cc6d6, transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false, side: THREE.DoubleSide });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = car) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); par.add(m); return m; };
  const box = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 2, r);
  // caisse basse
  add(box(1.8, .2, 4.2, .08), paint, 0, .35, 0);                     // bas de caisse
  add(box(1.78, .5, 1.15, .12), paint, 0, .65, 1.55);                // capot
  add(box(1.78, .55, .8, .12), paint, 0, .68, -1.75);                // coffre
  add(box(1.75, .08, 2.6), dark, 0, .26, -.15);                      // plancher
  // portes (côtés bas jusqu'à la ceinture de caisse y=.95)
  C.doorL = new THREE.Group(); C.doorL.position.set(.9, 0, .32); car.add(C.doorL);     // charnière avant
  add(box(.08, .55, 1.2, .03), paint, 0, .67, -.6, 0, 0, 0, C.doorL);
  add(box(.04, .45, 1.1, .02), dark, -.05, .67, -.6, 0, 0, 0, C.doorL);                // panneau intérieur
  C.armrest = add(box(.12, .06, .45, .02), std(0x2a2c31), -.1, .82, -.55, 0, 0, 0, C.doorL);
  C.btn = add(box(.05, .025, .07, .01), std(0x111111), -.12, .86, -.45, 0, 0, 0, C.doorL);
  C.btnLed = add(new THREE.BoxGeometry(.02, .006, .02), new THREE.MeshBasicMaterial({ color: 0xff9a3a }), -.12, .875, -.45, 0, 0, 0, C.doorL);
  add(box(.08, .55, 1.0, .03), paint, .9, .67, -.85);                // porte arrière G
  add(box(.08, .55, 2.25, .03), paint, -.9, .67, -.4);               // côté droit
  // montants + toit
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(.07, .78, .08), trim, s * .84, 1.27, .62, -.72, 0, 0);    // montant A
    add(new THREE.BoxGeometry(.08, .62, .1), trim, s * .87, 1.26, -.32);                // montant B
    add(new THREE.BoxGeometry(.07, .7, .09), trim, s * .84, 1.24, -1.2, .55, 0, 0);    // montant C
    add(box(.06, .06, 1.9, .02), trim, s * .88, .955, -.35);                            // ceinture de caisse
  }
  add(box(1.7, .07, 1.62, .03), paint, 0, 1.6, -.38);                 // toit
  add(new THREE.BoxGeometry(1.66, .02, 1.55), std(0xbdb7ab), 0, 1.56, -.38); // ciel de toit
  // vitres
  add(new THREE.PlaneGeometry(1.62, .82), glass, 0, 1.28, .64, -.72 - Math.PI / 2 + Math.PI / 2, 0, 0).rotation.set(-.85, 0, 0);
  add(new THREE.PlaneGeometry(1.6, .72), glass, 0, 1.25, -1.22, .7, 0, 0);
  add(new THREE.PlaneGeometry(.85, .55), glass, -.88, 1.25, -.05, 0, Math.PI / 2, 0);
  add(new THREE.PlaneGeometry(.7, .5), glass, .88, 1.24, -.78, 0, Math.PI / 2, 0);
  add(new THREE.PlaneGeometry(.7, .5), glass, -.88, 1.24, -.78, 0, Math.PI / 2, 0);
  // vitre conducteur (mobile), dans la porte
  C.win = new THREE.Group(); C.doorL.add(C.win); C.win.position.set(0, 0, 0);
  C.winGlass = add(new THREE.PlaneGeometry(.82, .5), glass.clone(), 0, 1.22, -.36, 0, Math.PI / 2, 0, C.win);
  C.winEdge = add(new THREE.BoxGeometry(.03, .02, .82), trim, 0, .97, -.36, 0, 0, 0, C.win);
  // fissures (texture)
  const cc = document.createElement('canvas'); cc.width = cc.height = 512; C.crackCtx = cc.getContext('2d'); C.crackTex = new THREE.CanvasTexture(cc);
  C.crack = add(new THREE.PlaneGeometry(.82, .5), new THREE.MeshBasicMaterial({ map: C.crackTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), -.005, 1.22, -.36, 0, Math.PI / 2, 0, C.win); C.crack.visible = false;
  // roues
  for (const [x, z] of [[.82, 1.35], [-.82, 1.35], [.82, -1.35], [-.82, -1.35]]) { const w = add(new THREE.CylinderGeometry(.33, .33, .24, 22), std(0x151515, { roughness: .9 }), x, .33, z, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.2, .2, .25, 16), chrome, 0, 0, 0, 0, 0, 0, w); }
  // phares / feux
  C.lights = [];
  for (const s of [-1, 1]) { const h = add(box(.38, .12, .05, .02), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff1c4, emissiveIntensity: 1.6 }), s * .6, .74, 2.11); C.lights.push(h);
    add(box(.36, .1, .05, .02), new THREE.MeshStandardMaterial({ color: 0x8a1010, emissive: 0xff2020, emissiveIntensity: 1.2 }), s * .62, .78, -2.16); }
  add(box(.9, .12, .04, .02), trim, 0, .55, 2.12);
  add(box(1.6, .1, .05, .02), chrome, 0, .4, 2.14);
  // habitacle
  const seatM = std(0x2c2f36, { roughness: .95 });
  for (const x of [.4, -.4]) { add(box(.52, .16, .55, .05), seatM, x, .52, -.05); add(box(.52, .62, .14, .06), seatM, x, .9, -.38, -.18); add(box(.3, .18, .1, .04), seatM, x, 1.32, -.46, -.12); }
  add(box(1.65, .3, .45, .08), seatM, 0, .55, -1.05); add(box(1.65, .55, .14, .06), seatM, 0, .9, -1.3, -.15);
  C.dash = add(box(1.66, .28, .5, .08), std(0x22252b, { roughness: .8 }), 0, .98, .98);
  add(box(.35, .12, .3, .04), std(0x22252b), 0, .78, .55);           // console
  C.screen = add(new THREE.PlaneGeometry(.22, .13), new THREE.MeshBasicMaterial({ color: 0x5fb4ff }), 0, 1.06, .735, -.5, 0, 0);
  const sw = new THREE.Group(); sw.position.set(.4, 1.02, .62); sw.rotation.x = -.45 - Math.PI / 2 + Math.PI / 2; car.add(sw); C.wheel = sw;
  add(new THREE.TorusGeometry(.19, .025, 10, 32), trim, 0, 0, 0, 0, 0, 0, sw).rotation.set(0, 0, 0);
  add(new THREE.CylinderGeometry(.06, .06, .05, 14), trim, 0, 0, 0, Math.PI / 2, 0, 0, sw);
  sw.rotation.set(.45, 0, 0);
  add(new THREE.CylinderGeometry(.025, .025, .3, 8), trim, .4, .98, .74, .9, 0, 0);
  // ceinture : sangle (2 segments) + boucle
  const beltM = std(0x15161a, { roughness: .9 });
  C.anchor = new THREE.Vector3(.86, 1.35, -.32); C.buckleP = new THREE.Vector3(.17, .62, -.08); C.hipP = new THREE.Vector3(.68, .63, -.1);
  C.strap1 = add(new THREE.BoxGeometry(.05, 1, .012), beltM, 0, 0, 0); C.strap2 = add(new THREE.BoxGeometry(.05, 1, .012), beltM, 0, 0, 0);
  C.buckle = add(box(.07, .12, .05, .015), std(0x111111), .17, .58, -.08); C.buckleBtn = add(box(.04, .02, .03, .008), std(0xd02020), .17, .645, -.07);
  C.tongue = add(box(.045, .07, .015, .005), chrome, 0, 0, 0);
  // eau intérieure
  C.inWater = add(new THREE.BoxGeometry(1.7, 1, 3.9), new THREE.MeshStandardMaterial({ color: 0x1f4a44, transparent: true, opacity: .5, roughness: .1, depthWrite: false }), 0, 0, -.2);
  C.inSurf = add(new THREE.PlaneGeometry(1.7, 3.9, 20, 40), new THREE.MeshStandardMaterial({ color: 0x3d6e66, transparent: true, opacity: .55, roughness: .05, metalness: .2, depthWrite: false, side: THREE.DoubleSide }), 0, 0, -.2, -Math.PI / 2);
  // infiltrations (jets d'eau au joint de portière)
  C.jets = [];
  for (let i = 0; i < 6; i++) { const j = add(new THREE.CylinderGeometry(.06, .006, 1, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0xe6f6f4, emissive: 0x6a9a98, emissiveIntensity: .4, transparent: true, opacity: .38, roughness: .1, depthWrite: false, side: THREE.DoubleSide }), .86, .5 + (i % 3) * .1, -.75 + i * .14, 0, 0, Math.PI / 2 - .35); j.userData.i = i; C.jets.push(j); }
  // lumière de tableau de bord
  C.dashLight = new THREE.PointLight(0x9ccfff, .8, 2.5); C.dashLight.position.set(.4, 1.15, .7); car.add(C.dashLight);
  // éclats de verre
  C.shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xd8f0f6, transparent: true, opacity: .8, roughness: .05, metalness: .4 }), 140); C.shards.frustumCulled = false; car.add(C.shards);
  // brise-vitre
  C.hammer = new THREE.Group();
  add(new THREE.BoxGeometry(.035, .16, .035), std(0xe02020, { roughness: .5 }), 0, -.06, 0, 0, 0, 0, C.hammer);
  add(new THREE.BoxGeometry(.11, .04, .04), std(0xd02020), 0, .03, 0, 0, 0, 0, C.hammer);
  for (const s of [-1, 1]) add(new THREE.ConeGeometry(.018, .04, 8), chrome, s * .07, .03, 0, 0, 0, -s * Math.PI / 2, C.hammer);
  return C;
}

const Y = new THREE.Vector3(0, 1, 0);
export function setStrap(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(Y, d.normalize()); }

export function drawCracks(C, k) {
  const g = C.crackCtx; g.clearRect(0, 0, 512, 512); if (k <= 0) { C.crackTex.needsUpdate = true; return; }
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cx = 470, cy = 80; g.strokeStyle = 'rgba(235,250,255,.95)'; g.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const a = Math.PI * .5 + (r() - .5) * 2.6 + Math.PI * .25; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); const L = (120 + r() * 520) * k;
    for (let d = 0; d < L; d += 30) { x += Math.cos(a + (r() - .5) * .5) * 30; y += Math.sin(a + (r() - .5) * .5) * 30; g.lineTo(x, y); } g.stroke(); }
  g.lineWidth = 1.5; for (let ring = 1; ring < 6; ring++) { g.beginPath(); for (let j = 0; j <= 20; j++) { const a = Math.PI * .4 + j / 20 * Math.PI * .9, rr = ring * 60 * k * (1 + (r() - .5) * .3); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
  C.crackTex.needsUpdate = true;
}
