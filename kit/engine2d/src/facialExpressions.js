// facialExpressions.js — émotions = jeux de paramètres continus, fondus dans le temps
// bL/bR: hauteur sourcils (-1..1) · aL/aR: inclinaison (+ = triste/inquiet, - = en colère)
// eye: ouverture · lid: paupière lourde · curve: courbure bouche (+ sourire) · amp: amplitude articulation
const EMO = {
  neutral:   { bL: 0,   bR: 0,   aL: 0,    aR: 0,    eye: 1,    lid: 0,   curve: .08,  blush: 0,   tear: 0,   amp: 1,   tilt: 0,    mo: 0,  sh: 0 },
  ready:     { bL: .05, bR: .05, aL: .12,  aR: .12,  eye: 1,    lid: 0,   curve: .0,   blush: 0,   tear: 0,   amp: 1,   tilt: 0,    mo: 0,  sh: 0 },
  shock:     { bL: 1,   bR: 1,   aL: .25,  aR: .25,  eye: 1.2,  lid: 0,   curve: -.1,  blush: 0,   tear: 0,   amp: 1,   tilt: 0,    mo: .25, sh: -4 },
  stare:     { bL: -.1, bR: -.1, aL: -.3,  aR: -.3,  eye: 1.0,  lid: .1,  curve: -.32, blush: 0,   tear: 0,   amp: .85, tilt: 0,    mo: 0,  sh: 0 },
  caught:    { bL: .35, bR: .35, aL: .75,  aR: .75,  eye: 1.12, lid: 0,   curve: -.28, blush: .15, tear: 0,   amp: .9,  tilt: .02,  mo: .12, sh: 4 },
  nervous:   { bL: .25, bR: .2,  aL: .6,   aR: .55,  eye: 1,    lid: 0,   curve: -.06, blush: .22, tear: 0,   amp: .9,  tilt: .03,  mo: 0,  sh: 6 },
  ashamed:   { bL: -.05, bR: -.05, aL: .85, aR: .85, eye: .84,  lid: .24, curve: -.5,  blush: .55, tear: .1,  amp: .62, tilt: -.05, mo: 0,  sh: 10 },
  vulnerable:{ bL: .1,  bR: .1,  aL: .95,  aR: .95,  eye: .9,   lid: .18, curve: -.55, blush: .5,  tear: .45, amp: .6,  tilt: -.06, mo: 0,  sh: 12 },
  regret:    { bL: .05, bR: .05, aL: .9,   aR: .9,   eye: .86,  lid: .2,  curve: -.4,  blush: .35, tear: .55, amp: .6,  tilt: -.05, mo: 0,  sh: 12 },
  justify:   { bL: .3,  bR: .3,  aL: .45,  aR: .45,  eye: 1,    lid: 0,   curve: -.1,  blush: .25, tear: 0,   amp: .95, tilt: .0,   mo: 0,  sh: 4 },
  confused:  { bL: .55, bR: -.05, aL: .25, aR: -.35, eye: 1.03, lid: 0,   curve: -.18, blush: 0,   tear: 0,   amp: .95, tilt: .05,  mo: 0,  sh: 0 },
  angry:     { bL: -.5, bR: -.5, aL: -.75, aR: -.75, eye: .92,  lid: .2,  curve: -.4,  blush: 0,   tear: 0,   amp: .9,  tilt: 0,    mo: 0,  sh: 0 },
  soft:      { bL: .15, bR: .15, aL: .35,  aR: .35,  eye: 1,    lid: .06, curve: -.3,  blush: 0,   tear: .2,  amp: .85, tilt: .02,  mo: 0,  sh: 0 },
  hurt:      { bL: .1,  bR: .1,  aL: .8,   aR: .8,   eye: 1,    lid: .1,  curve: -.45, blush: 0,   tear: .45, amp: .8,  tilt: .03,  mo: 0,  sh: 4 },
  sad:       { bL: .05, bR: .05, aL: .95,  aR: .95,  eye: .94,  lid: .14, curve: -.5,  blush: 0,   tear: .85, amp: .75, tilt: .05,  mo: 0,  sh: 8 },
};
// keys: [[t, 'nom', transition?], ...] — l'émotion est atteinte à l'instant t
function faceAt(keys, t) {
  let prev = keys[0], cur = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) { cur = keys[i]; prev = keys[Math.max(0, i - 1)]; } else break; }
  const idx = keys.indexOf(cur), nxt = keys[idx + 1];
  const tr = cur[2] || 0.5;
  let a = EMO[prev[1]], b = EMO[cur[1]];
  let u = idx === 0 ? 1 : smooth((t - (cur[0] - 0 )) / tr);
  // fondu : l'émotion de `cur` s'installe sur `tr` secondes après son instant
  let r = mix(a, b, u);
  if (nxt) { /* garde l'état courant jusqu'à la prochaine clé */ }
  return r;
}
