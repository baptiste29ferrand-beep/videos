// TA VOITURE TOMBE DANS L'EAU — minutage (secondes)
(function () {
  const START = { V1: .15, V2: 4.6, V3: 8.95, V4: 15.25, V5: 22.0, V6: 37.7, V7: 44.75 };
  const TM = (window.TIMINGS && window.TIMINGS.lines) || {};
  const LINES = Object.keys(START).map(id => { const tm = TM[id]; return { id, s: START[id], dur: tm.dur, e: START[id] + tm.dur, env: tm.env, words: tm.words }; });
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  const EV = {
    IMP: .42, POV1: 1.3, FACE1: 2.75, DOOR: 4.45, LEAK: 6.95, BELT: 8.95, CLICK: 9.75, BTN: 11.15, PRESS: 11.6, WDOWN: 11.75, WOPEN: 13.2, FOCUS: 13.35,
    ALT: 15.1, HAMMER: 16.9, STRIKE: 17.75, SHATTER: 18.0, ALTOUT: 19.7, BACK: 21.6,
    CLIMB: 23.7, DIVE: 26.3, UNDER: 28.9, LOOKUP: 31.7, SURF: 34.55, GASP: 34.75, BANK: 37.3, WORDS: 37.7, FINAL: 44.55, END: 47.0,
  };
  const KEYL = { V1: { chaque: 'y', seconde: 'y', compte: 'y' }, V2: { surtout: 'y', remplisse: 'y' }, V3: { ceinture: 'r', vitre: 'y', immédiatement: 'y' }, V4: { 'brise-vitre': 'y', attention: 'r', vitrage: 'y' },
    V5: { sors: 'r', fenêtre: 'r', enfants: 'r', avant: 'y', toi: 'y' }, V6: { ceinture: 'r', fenêtre: 'r', enfants: 'r', sortie: 'r', vie: 'y' }, V7: { toi: 'y', faire: 'y' } };
  window.TL = { LINES, L, EV, KEYL, END: EV.END };
  window.DURATION = EV.END;
})();
