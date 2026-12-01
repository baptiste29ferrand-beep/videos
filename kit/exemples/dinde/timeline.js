// J'AI DEMANDÉ AU PÈRE NOËL DE FAIRE TAIRE MON BEAU-PÈRE — minutage (s)
(function () {
  const START = { N1: .1, B1: 5.95, H1: 12.0, B2: 19.0, H2: 21.0, M1: 26.3, H3: 32.0, B3: 37.0, S1: 42.95, B4: 46.55 };
  const WHO = { N1: 'narr', B1: 'bp', H1: 'hero', B2: 'bp', H2: 'hero', M1: 'bm', H3: 'hero', B3: 'bp', S1: 'santa', B4: 'bp' };
  const TM = window.TIMINGS.lines;
  const LINES = Object.keys(START).map(id => ({ id, who: WHO[id], s: START[id], dur: TM[id].dur, e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  const EV = { CLENCH0: 1.4, PREVIEW: 2.5, PREV2: 3.5, BACK: 4.6, BPTALK: 5.9, CLENCH: 8.2, TREEPT: 9.2, CLENCH2: 10.4, FIG: 11.3, WHISPER: 12.0, GLOW: 15.6, BOOM: 16.2, CLEAR: 17.6, STARE: 18.6, RELAX: 20.9,
    JUMP: 24.25, CHASE: 25.9, SCREAM: 26.3, CHASE2: 27.3, SOFA: 28.1, TREEFALL: 29.2, SANTA: 30.6, PLEAD: 31.9, SNAP1: 34.4, BOOM2: 34.75, HUMAN: 35.6, LOOKAROUND: 37.0,
    ROLL: 40.9, SNAP2: 41.45, BALL: 41.8, HANG: 42.4, SILENCE: 42.8, LAUGH: 45.9, FINAL: 46.55, END: 48.6 };
  const KEY = ['père', 'noël', 'taire', 'beau-père', 'précis', 'viande', 'cuite', 'chauffage', 'fort', 'sapin', 'moche', 'cinq', 'minutes', 'silence', 'glou-glou-glou-glou', 'tranquille', 'mari', 'avant', 'dinde', 'décoré', 'salon', 'fatigue', 'guirlande', 'travers'];
  window.TL = { LINES, L, EV, KEY, END: EV.END }; window.DURATION = EV.END;
})();
