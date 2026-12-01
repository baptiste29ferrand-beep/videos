// characterRig.js — poses de bras (IK à 2 segments), clignements, regards, mini-mouvements
const ARM = { up: 178, fore: 168 };
// poses de mains en coordonnées locales (origine = hanches). L = bras côté gauche de l'écran.
const POSES = {
  lea: {
    rest:        { L: [-128, 18],  R: [128, 18] },
    reach:       { L: [-205, -40], R: [128, 18] },
    letterHeld:  { L: [-125, 10],  R: [150, -112] },
    pointTable:  { L: [-236, -92], R: [150, -112] },
    show:        { L: [-125, 10],  R: [186, -250] },
    cross:       { L: [95, -152],  R: [-95, -124] },
    crossLoose:  { L: [100, -136], R: [-100, -108] },
    holdLetter2: { L: [-40, -150], R: [98, -150] },
    lay:         { L: [-245, -22], R: [-60, -120] },
    layDone:     { L: [-252, -10], R: [128, 18] },
    face:        { L: [-125, 10],  R: [60, -330] },
  },
  max: {
    rest:        { L: [-140, 24],  R: [140, 24] },
    strap:       { L: [-140, 24],  R: [30, -232] },
    strapTight:  { L: [-130, 10],  R: [18, -248] },
    wristHold:   { L: [-30, -120], R: [30, -232] },
    hug:         { L: [60, -150],  R: [30, -232] },
    drop:        { L: [-215, 120], R: [140, 24] },
  },
};
const SH = { lea: 92, max: 118 };
function armTargets(who, keys, t) {
  // keys: [[t, 'pose', transition]] -> {L:[x,y], R:[x,y]}
  let i = 0; for (let k = 0; k < keys.length; k++) if (keys[k][0] <= t) i = k;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)], tr = cur[2] || .5;
  const u = i === 0 ? 1 : easeInOut((t - cur[0]) / tr);
  const a = POSES[who][prev[1]], b = POSES[who][cur[1]];
  return { L: [lerp(a.L[0], b.L[0], u), lerp(a.L[1], b.L[1], u)], R: [lerp(a.R[0], b.R[0], u), lerp(a.R[1], b.R[1], u)] };
}
// IK : épaule -> main, coude plié vers l'extérieur (bend +1 pour L, -1 pour R)
function solveArm(sx, sy, hx, hy, bend) {
  const l1 = ARM.up, l2 = ARM.fore; let dx = hx - sx, dy = hy - sy; let d = Math.hypot(dx, dy);
  const maxD = l1 + l2 - 2; if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; hx = sx + dx; hy = sy + dy; }
  d = Math.max(d, 60);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), th = Math.atan2(dy, dx);
  const c1 = { ex: sx + l1 * Math.cos(th + a), ey: sy + l1 * Math.sin(th + a) }, c2 = { ex: sx + l1 * Math.cos(th - a), ey: sy + l1 * Math.sin(th - a) };
  // coude vers l'extérieur tant qu'il reste sous l'épaule ; sinon le plus bas (évite l'effet « ciseaux »)
  const outC = sx < 0 ? (c1.ex < c2.ex ? c1 : c2) : (c1.ex > c2.ex ? c1 : c2), inC = outC === c1 ? c2 : c1;
  const pick = outC.ey >= sy + 50 ? outC : (outC.ey > inC.ey ? outC : inC);
  return { ex: pick.ex, ey: pick.ey, hx, hy };
}
function blinkAt(t, seed) {
  const P = 3.4; const k0 = Math.floor(t / P);
  let b = 0;
  for (let k = k0 - 1; k <= k0; k++) {
    const bt = k * P + .8 + 2.0 * hash(k + seed * 7.1);
    const d = t - bt, D = .17;
    if (d >= 0 && d < D) b = Math.max(b, Math.sin(Math.PI * d / D));
    if (hash(k + seed * 3.3) > .6) { const d2 = t - (bt + .32); if (d2 >= 0 && d2 < D) b = Math.max(b, Math.sin(Math.PI * d2 / D)); } // double clignement
  }
  return clamp(b, 0, 1);
}
const LOOK = {
  lea: { other: [.78, .02], letter: [.35, .82], down: [.05, .78], away: [-.5, .35], up: [0, -.4], center: [0, 0], table: [-.6, .75] },
  max: { other: [-.78, .02], door: [.9, .1], bag: [.55, .85], down: [-.1, .8], away: [.5, .55], center: [0, 0], downOther: [-.45, .75], up: [0, -.35] },
};
function lookAt(who, keys, t, seed) {
  let i = 0; for (let k = 0; k < keys.length; k++) if (keys[k][0] <= t) i = k;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)];
  const u = i === 0 ? 1 : smooth((t - cur[0]) / .16);
  const a = LOOK[who][prev[1]], b = LOOK[who][cur[1]];
  let x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
  // micro-saccades déterministes
  const sac = Math.floor(t * 2.2 + seed); const j = hash(sac + seed * 5.5) - .5, j2 = hash(sac * 1.7 + seed) - .5;
  x += j * .09 * (1 - .5 * u * 0); y += j2 * .07;
  return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
}
