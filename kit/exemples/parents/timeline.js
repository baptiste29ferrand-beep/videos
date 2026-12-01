// NOËL CHEZ LES PARENTS — minutage (secondes)
(function () {
  const START = { N1: .1, M1: 6.75, H1: 7.7, M2: 9.35, N2: 12.9, N3: 17.5, M3: 23.4, H2: 29.0, M4: 31.25, N4: 34.9 };
  const WHO = { N1: 'narr', M1: 'mom', H1: 'hero', M2: 'mom', N2: 'narr', N3: 'narr', M3: 'mom', H2: 'hero', M4: 'mom', N4: 'narr' };
  const TM = window.TIMINGS.lines;
  const LINES = Object.keys(START).map(id => ({ id, who: WHO[id], s: START[id], dur: TM[id].dur, e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  const EV = { DOOROPEN: 1.45, HUG: 2.7, ASK: 6.6, FEAST: 9.05, LOOKCAM: 11.0, COLD: 11.9, WARM: 14.3, LAUNDRY: 17.3, CASEOPEN: 19.2, MOMSEE: 20.2, GRIN: 21.0, SLEEP: 22.4, DOOR2: 22.9, PEEK: 23.3, WAKE: 25.7,
    LEAVE: 27.4, BOXES: 29.6, PUT: 30.5, RUN: 31.2, HOME: 33.6, FRIDGE: 35.3, NOTE: 36.8, SMILE: 38.5, FAMILY: 40.4, END: 42.6 };
  const KEY = ['seul', 'huit', 'ans', 'noël', 'mangé', 'inquiète', 'rien', 'chauffage', 'gratuit', 'bonheur', 'machine', 'laver', 'panne', 'pancakes', 'place', 'gratin', 'meilleur', 'cadeau', 'parents'];
  window.TL = { LINES, L, EV, KEY, END: EV.END }; window.DURATION = EV.END;
})();
