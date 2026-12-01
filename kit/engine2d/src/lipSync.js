// lipSync.js — phonèmes français approximatifs -> visèmes, calés sur les horodatages des mots
const VIS = {
  rest: { open: 0,   wide: 1,    round: 0,  teeth: 0,  press: 0 },
  M:    { open: 0,   wide: 1,    round: 0,  teeth: 0,  press: 1 },
  A:    { open: .85, wide: 1.1,  round: 0,  teeth: .5, press: 0 },
  E:    { open: .5,  wide: 1.25, round: 0,  teeth: .7, press: 0 },
  I:    { open: .24, wide: 1.4,  round: 0,  teeth: .9, press: 0 },
  O:    { open: .66, wide: .78,  round: .9, teeth: 0,  press: 0 },
  U:    { open: .3,  wide: .58,  round: 1,  teeth: 0,  press: 0 },
  F:    { open: .14, wide: 1.1,  round: 0,  teeth: 1,  press: 0 },
  S:    { open: .2,  wide: 1.15, round: 0,  teeth: 1,  press: 0 },
  T:    { open: .3,  wide: 1,    round: 0,  teeth: .5, press: 0 },
  K:    { open: .38, wide: .95,  round: 0,  teeth: 0,  press: 0 },
};
function phonemes(word) {
  let w = word.toLowerCase().replace(/[’']/g, '').replace(/[^a-zàâäéèêëîïôöùûüçœ]/g, '');
  if (w.length > 2 && /e$/.test(w)) w = w.slice(0, -1);       // e muet final
  w = w.replace(/s$/, '').replace(/nt$/, '');
  const out = []; let i = 0;
  const two = { ou: 'U', on: 'O', an: 'A', en: 'A', in: 'E', ai: 'E', ei: 'E', au: 'O', eu: 'E', oi: 'A', ch: 'S', gn: 'I', qu: 'K', ph: 'F', œu: 'E', ou: 'U', um: 'E', om: 'O', am: 'A', em: 'A' };
  while (i < w.length) {
    const d = w.substr(i, 2);
    if (two[d]) { out.push([two[d], 2.2]); i += 2; continue; }
    const c = w[i];
    if ('aàâä'.includes(c)) out.push(['A', 2]);
    else if ('eéèêë'.includes(c)) out.push(['E', 1.8]);
    else if ('iîïy'.includes(c)) out.push(['I', 1.8]);
    else if ('oôö'.includes(c)) out.push(['O', 2]);
    else if ('uùûü'.includes(c)) out.push(['U', 1.6]);
    else if ('mbp'.includes(c)) out.push(['M', .9]);
    else if ('fv'.includes(c)) out.push(['F', .8]);
    else if ('sçzxj'.includes(c)) out.push(['S', .7]);
    else if ('ltdn'.includes(c)) out.push(['T', .7]);
    else if ('rgkcq'.includes(c)) out.push(['K', .7]);
    i++;
  }
  return out.length ? out : [['rest', 1]];
}
// words: [{w, s, e}] en secondes absolues -> jetons [{v, s, e}]
function buildVisemeTrack(words) {
  const toks = [];
  for (const wd of words) {
    const ph = phonemes(wd.w), tot = ph.reduce((a, p) => a + p[1], 0); let t = wd.s;
    for (const [v, wt] of ph) { const d = (wd.e - wd.s) * wt / tot; toks.push({ v, s: t, e: t + d }); t += d; }
    toks.push({ v: 'rest', s: wd.e, e: wd.e + 0.001, gap: true });
  }
  return toks;
}
function visemeAt(toks, t) {
  if (!toks.length || t < toks[0].s - .05 || t > toks[toks.length - 1].e + .08) return VIS.rest;
  let k = -1;
  for (let i = 0; i < toks.length; i++) { if (t >= toks[i].s && t < toks[i].e) { k = i; break; } }
  if (k < 0) return VIS.rest;
  const cur = toks[k], u = (t - cur.s) / Math.max(.001, cur.e - cur.s);
  const A = VIS[cur.v]; let r = A;
  // coarticulation : fondu court avec voisin
  const nb = toks[k + 1], pb = toks[k - 1];
  if (u > .6 && nb && !nb.gap) r = mix(A, VIS[nb.v], smooth((u - .6) / .4) * .5);
  else if (u < .4 && pb && !pb.gap) r = mix(VIS[pb.v], A, .5 + smooth(u / .4) * .5);
  if (cur.gap) r = VIS.rest;
  // mouvement vivant : légère variation de l'ouverture pendant la tenue
  r = Object.assign({}, r); r.open *= 0.88 + 0.12 * Math.sin(t * 31 + k);
  return r;
}
// estimation des durées quand l'audio n'est pas encore là
function syllables(text) { const m = text.toLowerCase().replace(/[’']/g, ' ').match(/[aeiouyàâäéèêëîïôöùûüœ]+/g); return m ? m.length : 1; }
function estimateDuration(text, who) {
  const syl = syllables(text); const rate = who === 'max' ? 4.1 : 4.4;
  const pauses = (text.match(/…/g) || []).length * .38 + (text.match(/[.?]/g) || []).length * .22 + (text.match(/,/g) || []).length * .15;
  return syl / rate + pauses + .15;
}
// répartit les mots sur [s, e] proportionnellement aux syllabes, avec pauses sur « … » et ponctuation
function estimateWords(text, s, e) {
  const raw = text.replace(/…/g, ' … ').split(/\s+/).filter(Boolean);
  const items = raw.map(w => ({ w, pause: w === '…' ? .38 : 0, wt: w === '…' ? 0 : syllables(w) + .4 }));
  items.forEach((it, i) => { if (/[.,?]$/.test(it.w)) it.after = /[.?]$/.test(it.w) ? .2 : .1; });
  const totalW = items.reduce((a, b) => a + b.wt, 0), totalP = items.reduce((a, b) => a + b.pause + (b.after || 0), 0);
  const speak = Math.max(.2, (e - s) - totalP); let t = s; const out = [];
  for (const it of items) {
    if (it.pause) { t += it.pause; continue; }
    const d = speak * it.wt / totalW; out.push({ w: it.w.replace(/[.,?]/g, ''), raw: it.w, s: t, e: t + d }); t += d + (it.after || 0);
  }
  return out;
}
