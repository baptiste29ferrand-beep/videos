// TITRE — minutage (s). START = début de chaque réplique ; WHO = personnage qui parle (pour la bouche) ; EV = événements visuels/sonores.
(function () {
  const START = { N0: .1, H1: 3.2, N1: 5.0 };
  const WHO = { N0: 'narr', H1: 'hero', N1: 'narr' };
  const TM = window.TIMINGS.lines;
  const LINES = Object.keys(START).map(id => ({ id, who: WHO[id], s: START[id], dur: TM[id].dur, e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  const SEC = [];                       // format TOP : [{ n: 7, t: 4.4, title: 'TITRE' }, …] (compte à rebours + cartons)
  const EV = { HIT: 4.2, END: 9.0 };    // END = durée totale
  const KEY = ['mot', 'clé'];           // mots surlignés en jaune dans les sous-titres
  window.TL = { LINES, L, SEC, EV, KEY, END: EV.END, NOSUB: [] }; window.DURATION = EV.END;
})();
