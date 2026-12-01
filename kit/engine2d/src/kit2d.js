// kit2d.js — aides communes aux films 2D (extraites de narc/trucs). Script classique : tout est global.
// Le scénario (src/renderer.js) définit window.TL = { LINES, L, SEC, KEY, END } puis utilise ces fonctions.
const ss2 = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pulse = (t, a, d) => t > a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0;
function mkLines(START, WHO) { const TM = window.TIMINGS.lines; return Object.keys(START).map(id => ({ id, who: typeof WHO === 'function' ? WHO(id) : WHO[id], s: START[id], e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words })); }
const secAt = (SEC, t) => { let s = null; for (const x of SEC) if (t >= x.t) s = x; return s; };
// synchro labiale : enveloppe de la réplique en cours -> visème (VIS de lipSync.js)
function talk(LINES, who, t) { for (const l of LINES) { if (l.who !== who || t < l.s - .02 || t > l.e + .05) continue; const f = (t - l.s) * 30, i = Math.floor(f), a = l.env[i] || 0, b = l.env[i + 1] || 0; return a + (b - a) * (f - i); } return 0; }
function visOf(v, t) { if (v < .08) return VIS.rest; const k = Math.sin(t * 23) * .5 + .5; return { open: Math.min(1, v * .95), wide: .9 + .3 * k, round: .35 * (1 - k), teeth: .4, press: 0 }; }
const fakeVis = (t, a = 1) => ({ open: (.25 + .35 * Math.abs(Math.sin(t * 11))) * a * (Math.sin(t * 2.7) > -.5 ? 1 : .1), wide: 1, round: .2, teeth: .5, press: 0 });
function F(name, over) { return Object.assign({}, EMO[name], over || {}); }      // expression (EMO de facialExpressions.js) + retouches
function mixC(a, b, k) { k = clamp(k, 0, 1); const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return `rgb(${Math.round(lerp(pa >> 16, pb >> 16, k))},${Math.round(lerp(pa >> 8 & 255, pb >> 8 & 255, k))},${Math.round(lerp(pa & 255, pb & 255, k))})`; }
// état d'un personnage : c = palette (CH.max / CH.lea + couleurs), x,y pieds, s échelle ; drawCharacter(g, 'max'|'lea', état)
function chr(c, x, y, s, o) { return Object.assign({ x, y, s, c, face: F('neutral'), vis: VIS.rest, look: { x: 0, y: 0 }, blink: 0, tiltHead: 0, headX: 0, headY: 0, lean: 0, sway: 0, breath: 0, arms: { L: [-110, 10], R: [110, 10] }, grip: { L: 0, R: 0 } }, o); }
function wrap(g, txt, maxW) { const ws = txt.split(' '), rows = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { rows.push(cur); cur = w; } else cur = tt; } rows.push(cur); return rows; }
// ---- sous-titres dynamiques : blocs de ≤4 mots, mot courant allumé, mots clés (KEY) en jaune ----
function buildChunks(LINES, skip = []) { const C = []; for (const l of LINES) { if (skip.includes(l.who) || skip.includes(l.id)) continue; let cur = []; const flush = () => { if (cur.length) { C.push({ l, words: cur, s: l.s + cur[0].s - .05 }); cur = []; } };
  l.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.raw).join(' '), nx = l.words[i + 1]; if (cur.length >= 4 || (/[.,?!…]$/.test(w.raw) && txt.length > 6) || (nx && (txt + ' ' + nx.raw).length > 24)) flush(); }); flush(); }
  C.sort((a, b) => a.s - b.s); for (let i = 0; i < C.length; i++) { const n = C[i + 1], end = C[i].l.e + .2; C[i].e = n && n.s < end ? n.s : end; } return C; }
function drawSubs(g, t, CHUNKS, KEY = [], o = {}) { const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return; const sc = .84 + .16 * easeOut(clamp((t - c.s) / .14, 0, 1));
  g.save(); g.translate(540, o.y || 1300); g.scale(sc, sc); g.font = '800 76px Poppins'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const parts = c.words.map(w => ({ txt: w.raw.toUpperCase(), k: KEY.includes(w.w.toLowerCase().replace(/^(l'|d'|qu'|s'|n'|j'|t')/, '')), on: t >= c.l.s + w.s - .03 })); const sp = g.measureText(' ').width;
  const rows = [[]]; let wd = 0; parts.forEach(p => { const pw = g.measureText(p.txt).width; if (wd + pw > 880 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(p); wd += pw + sp; });
  const nR = Math.min(2, rows.length); rows.slice(0, 2).forEach((row, r) => { const RW = row.reduce((a, p) => a + g.measureText(p.txt).width, 0) + sp * (row.length - 1); let x = -RW / 2; const y = (r - (nR - 1) / 2) * 92;
    for (const p of row) { const w = g.measureText(p.txt).width; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(p.txt, x, y); g.fillStyle = (o.color && o.color[c.l.who]) || (p.k ? '#FFE14A' : '#fff'); g.globalAlpha = p.on ? 1 : .5; g.fillText(p.txt, x, y); g.globalAlpha = 1; x += w + sp; } });
  g.restore(); }
// ---- format TOP N : pastilles du compte à rebours + carton « NUMÉRO X » + flash ----
function countdown(g, t, SEC) { const s = secAt(SEC, t); if (!s) return; const N = SEC[0].n; for (let i = N; i >= 1; i--) { const x = 540 + ((N + 1) / 2 - i) * 92, on = i === s.n, done = i > s.n; g.save(); g.translate(x, 210); const sc = on ? 1 + .25 * pulse(t, s.t, .4) : .8; g.scale(sc, sc);
  g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fillStyle = on ? '#E0303A' : done ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.45)'; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.35)'; g.stroke();
  g.font = '900 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = done ? 'rgba(255,255,255,.4)' : '#fff'; g.fillText(i, 0, 3); g.restore(); } }
function bigNumber(g, t, SEC, col = '#E0303A') { for (const s of SEC) { const u = t - s.t; if (u < 0 || u > .75) continue; const k = easeOut(u / .18), out = ss2(.5, .75, u);
    g.save(); g.fillStyle = `rgba(0,0,0,${.55 * (1 - out)})`; g.fillRect(0, 0, W, H); g.translate(540, 900); const sc = (2.2 - 1.2 * k) * (1 - .3 * out); g.scale(sc, sc); g.globalAlpha = 1 - out;
    g.font = '900 360px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText(s.n, 0, 0); g.fillStyle = col; g.fillText(s.n, 0, 0);
    g.font = '900 70px Poppins'; g.lineWidth = 12; g.strokeText('NUMÉRO', 0, -230); g.fillStyle = '#fff'; g.fillText('NUMÉRO', 0, -230); g.restore(); } }
function flashAt(g, t, times, a = .6, w = .08) { for (const x of times) { const f = Math.max(0, 1 - Math.abs(t - x) / w); if (f > 0) { g.fillStyle = `rgba(255,255,255,${a * f})`; g.fillRect(0, 0, W, H); } } }
function vignette(g, k = .6) { const vg = g.createRadialGradient(540, 960, 520, 540, 960, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${k})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
function bigText(g, rows, t, t0, t1, y = 520, size = 92, col = '#FFE14A') { if (t < t0 || t > t1) return; const k = easeOut((t - t0) / .2), a = 1 - ss2(t1 - .25, t1, t); g.save(); g.globalAlpha = a; g.font = `900 ${size}px Poppins`; g.translate(540, y); g.scale(.7 + .3 * k, .7 + .3 * k);
  rows.forEach((r, i) => { const yy = (i - (rows.length - 1) / 2) * size * 1.08; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = '#000'; g.strokeText(r, 0, yy); g.fillStyle = col; g.fillText(r, 0, yy); }); g.restore(); }
async function ready2d() { try { await Promise.all([document.fonts.load('900 82px Poppins'), document.fonts.load('800 76px Poppins'), document.fonts.load('600 30px Poppins')]); } catch (e) { } window.READY = true; }
