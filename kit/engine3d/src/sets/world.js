// Rivière, berges, ciel, surface d'eau procédurale, monde sous-marin (puits de lumière, bulles, particules)
import * as THREE from 'three';
import { rng } from '../toon.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o });

export const WATER_GLSL = `
float wH(vec2 p, float t){
  return .06*sin(p.x*.9+t*1.3)+.05*sin(p.y*1.3-t*1.1+p.x*.3)+.025*sin((p.x+p.y)*2.7+t*2.3)+.012*sin(p.x*5.1-p.y*3.7+t*3.1);
}`;
export function waterH(x, z, t) { return .06 * Math.sin(x * .9 + t * 1.3) + .05 * Math.sin(z * 1.3 - t * 1.1 + x * .3) + .025 * Math.sin((x + z) * 2.7 + t * 2.3) + .012 * Math.sin(x * 5.1 - z * 3.7 + t * 3.1); }

function waterMat() {
  return new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { uT: { value: 0 }, uFog: { value: new THREE.Color(0xb9c6cc) }, uFogD: { value: .012 }, uUnder: { value: 0 }, uSun: { value: new THREE.Vector3(-.5, .45, .6).normalize() }, uFoamC: { value: new THREE.Vector3(0, 0, 0) }, uFoam: { value: 0 } },
    vertexShader: WATER_GLSL + `
      uniform float uT; varying vec3 vW; varying vec3 vN;
      void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; float e=.05;
        float h=wH(p.xz,uT); vec3 n=normalize(vec3(-(wH(p.xz+vec2(e,0.),uT)-h)/e,1.,-(wH(p.xz+vec2(0.,e),uT)-h)/e));
        p.y+=h; vW=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `
      uniform vec3 uFog; uniform float uFogD; uniform float uUnder; uniform vec3 uSun; uniform vec3 uFoamC; uniform float uFoam; uniform float uT;
      varying vec3 vW; varying vec3 vN;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      void main(){
        vec3 V=normalize(cameraPosition-vW); vec3 N=normalize(vN);
        vec3 col; float a;
        if(gl_FrontFacing){
          float fr=pow(1.-max(dot(N,V),0.),4.);
          vec3 deep=vec3(.035,.12,.12), sky=vec3(.55,.63,.66);
          col=mix(deep,sky,.06+.6*fr);
          vec3 R=reflect(-V,N); float sp=pow(max(dot(R,uSun),0.),180.); col+=vec3(1.,.9,.75)*sp*1.6;
          float rip=vn(vW.xz*3.+uT*.6)*vn(vW.xz*7.-uT*.4); col+=rip*.06;
          float d=length(vW.xz-uFoamC.xz); float fm=uFoam*smoothstep(3.2,0.,d)*smoothstep(.35,.75,vn(vW.xz*4.+uT*1.5)+.25*sin(d*6.-uT*5.));
          col=mix(col,vec3(.85,.92,.93),fm*.55);
          a=.9+.1*fr;
        } else {
          float tl=max(dot(-N,V),0.);
          col=mix(vec3(.10,.36,.40),vec3(.75,.95,.95),pow(tl,3.)*.9+.1);
          col+=vn(vW.xz*2.+uT*.5)*.15;
          a=.95;
        }
        float dist=length(cameraPosition-vW);
        float f=1.-exp(-uFogD*uFogD*dist*dist);
        col=mix(col,uFog,clamp(f,0.,1.));
        gl_FragColor=vec4(col,a);
        #include <colorspace_fragment>
      }`,
  });
}

function bankGeo(pts, width) {
  const sh = new THREE.Shape(); pts.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y));
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 4 });
  g.rotateY(-Math.PI / 2); g.translate(width / 2, 0, 0); g.computeVertexNormals(); return g;
}

export function buildWorld(scene) {
  const W = {}; const R = rng(7);
  // ciel dégradé
  const skyG = new THREE.SphereGeometry(300, 32, 16); const cols = []; const p = skyG.attributes.position;
  const top = new THREE.Color(0x3f5a74), hor = new THREE.Color(0xd7c7b4), warm = new THREE.Color(0xe7a878);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 300, x = p.getX(i) / 300; const c = hor.clone().lerp(top, Math.pow(Math.max(0, y), .6)); c.lerp(warm, Math.max(0, -x) * Math.max(0, 1 - Math.abs(y) * 4) * .55); cols.push(c.r, c.g, c.b); }
  skyG.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  W.sky = new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(W.sky);
  // eau
  const wg = new THREE.PlaneGeometry(260, 260, 260, 260); wg.rotateX(-Math.PI / 2);
  W.water = new THREE.Mesh(wg, waterMat()); W.water.renderOrder = 5; scene.add(W.water);
  // berge route (z<0) et berge herbe (z>0)
  const rockM = std(0x5d5a52), grassM = std(0x4f6e35), mudM = std(0x3c3a2e), asphM = std(0x2e3033, { roughness: .7 });
  const b1 = new THREE.Mesh(bankGeo([[-80, 1.8], [-7.2, 1.8], [-6.4, .6], [-5.8, -2.5], [-5.2, -10], [-80, -10]], 300), rockM); scene.add(b1);
  const road = new THREE.Mesh(new THREE.BoxGeometry(300, .06, 7), asphM); road.position.set(0, 1.83, -11.5); scene.add(road);
  const verge = new THREE.Mesh(new THREE.BoxGeometry(300, .05, 4), grassM); verge.position.set(0, 1.82, -9.1); scene.add(verge);
  for (let i = -3; i <= 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.6, .03, 2.5), std(0xe9e6dc)); m.position.set(i * 6, 1.87, -11.5); scene.add(m); }
  // glissière avec trou
  const railM = std(0xb9bcbf, { metalness: .6, roughness: .4 });
  for (let x = -40; x <= 40; x += 2.5) { if (Math.abs(x) < 2.6) continue; const po = new THREE.Mesh(new THREE.BoxGeometry(.1, .7, .1), railM); po.position.set(x, 2.15, -7.6); scene.add(po); }
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(37.5, .3, .05), railM); r.position.set(s * (2.6 + 18.75), 2.35, -7.68); scene.add(r);
    const bent = new THREE.Mesh(new THREE.BoxGeometry(2, .3, .05), railM); bent.position.set(s * 2.1, 2.2, -7.2); bent.rotation.set(.2, s * .7, s * .25); scene.add(bent); }
  const b2 = new THREE.Mesh(bankGeo([[7.2, -10], [7.4, -1.2], [8.4, .15], [10.5, .62], [80, 1.0], [80, -10]], 300), grassM); scene.add(b2);
  const shore = new THREE.Mesh(bankGeo([[7.3, -1.2], [8.45, .17], [8.9, .3], [8.2, -1.2]], 300), mudM); shore.position.y = .01; scene.add(shore);
  // lit de la rivière
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(300, 30, 60, 20), std(0x3b4a3c)); bed.rotation.x = -Math.PI / 2; bed.position.set(0, -9.6, 1);
  { const q = bed.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, (R() - .5) * .5); bed.geometry.computeVertexNormals(); } scene.add(bed);
  W.weeds = [];
  for (let i = 0; i < 70; i++) { const h = 1 + R() * 2.2; const w = new THREE.Mesh(new THREE.ConeGeometry(.08, h, 5), std(0x2e5a3a)); w.position.set((R() - .5) * 30, -9.6 + h / 2, -5 + R() * 12); w.userData.ph = R() * 6; scene.add(w); W.weeds.push(w); }
  for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.3 + R() * .7, 0), std(0x55554c)); r.position.set((R() - .5) * 34, -9.5, -5 + R() * 12); r.rotation.set(R() * 3, R() * 3, 0); scene.add(r); }
  // arbres
  const trunkM = std(0x4a3626), leafM = [std(0x35552c), std(0x3f6232), std(0x2c4826)];
  const tree = (x, y, z, s) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .18 * s, 2 * s, 7), trunkM); tr.position.y = s; g.add(tr);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((1.3 - k * .25) * s, 0), leafM[k]); c.position.set((R() - .5) * .5 * s, (2.2 + k * .9) * s, (R() - .5) * .5 * s); c.scale.y = 1.2; g.add(c); }
    g.position.set(x, y, z); scene.add(g); };
  for (let i = 0; i < 46; i++) { const x = -60 + i * 2.7 + R() * 2; tree(x, .7 + Math.max(0, (14 - 10.5) * .006), 12 + R() * 14, 1.1 + R() * 1.1); }
  for (let i = 0; i < 40; i++) { const x = -60 + i * 3 + R() * 2; if (Math.abs(x) < 4) continue; tree(x, 1.8, -16 - R() * 14, 1.2 + R() * 1.2); }
  for (let i = 0; i < 30; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.25 + R() * .3, 0), std(0x6a675d)); r.position.set((R() - .5) * 40, .3, 8.3 + R() * .8); scene.add(r); }
  // lumières
  W.hemi = new THREE.HemisphereLight(0xd6e4ee, 0x3d4636, 1.5); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight(0xffe2c4, 1.9); W.sun.position.set(-20, 18, 14); scene.add(W.sun);
  // --- sous l'eau ---
  W.under = new THREE.Group(); scene.add(W.under);
  W.shafts = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35 + R() * .6, 1.4 + R() * 1.2, 14, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(-6 + R() * 12, -7, -5 + R() * 10); m.rotation.set(.18, 0, -.25 + R() * .1); m.userData.ph = R() * 6; W.under.add(m); W.shafts.push(m); }
  const N = 900, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (R() - .5) * 18; pp[i * 3 + 1] = -R() * 10; pp[i * 3 + 2] = (R() - .5) * 14; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  W.motes = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xcfeee8, size: .035, transparent: true, opacity: .55, depthWrite: false })); W.under.add(W.motes);
  W.under.visible = false;
  // bulles (instanciées)
  W.bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe8fbff, emissive: 0x6fa8b0, emissiveIntensity: .5, transparent: true, opacity: .55, roughness: .1, metalness: .3, depthWrite: false }), 400);
  W.bubbles.frustumCulled = false; scene.add(W.bubbles);
  // éclaboussures (instanciées)
  W.spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xeef8fa, emissive: 0x8aa4aa, emissiveIntensity: .3, transparent: true, opacity: .6, roughness: .15, depthWrite: false }), 700);
  W.spray.frustumCulled = false; scene.add(W.spray);
  W.ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false, side: THREE.DoubleSide })); W.ring.rotation.x = -Math.PI / 2; scene.add(W.ring);
  return W;
}
