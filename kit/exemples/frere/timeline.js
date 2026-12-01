// TOP 7 DES SIGNES QUE TON MEILLEUR AMI EST DEVENU TON FRÈRE — minutage (s)
(function () {
  const START = { N0: .1, N7: 4.8, N6: 10.0, HL: 12.2, F5: 16.4, N5: 20.25, F4: 24.6, N4: 28.35, F3: 33.1, N3: 35.7, N2: 40.0, F2: 44.2, F1: 51.2, N1: 52.6 };
  const WHO = { N0: 'narr', N7: 'narr', N6: 'narr', HL: 'hero', F5: 'pote', N5: 'narr', F4: 'pote', N4: 'narr', F3: 'pote', N3: 'narr', N2: 'narr', F2: 'pote', F1: 'pote', N1: 'narr' };
  const TM = window.TIMINGS.lines;
  const LINES = Object.keys(START).map(id => ({ id, who: WHO[id], s: START[id], dur: TM[id].dur, e: START[id] + TM[id].dur, env: TM[id].env, words: TM[id].words }));
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  const SEC = [{ n: 7, t: 4.4, title: 'IL EST CHEZ TOI COMME CHEZ LUI' }, { n: 6, t: 9.6, title: 'VOUS RIGOLEZ POUR RIEN' }, { n: 5, t: 16.0, title: 'VOUS VOUS INSULTEZ PAR AFFECTION' }, { n: 4, t: 24.2, title: 'VOTRE PROPRE LANGAGE' },
    { n: 3, t: 32.5, title: 'DES PLANS TOUJOURS IMPROVISÉS' }, { n: 2, t: 39.8, title: 'DES SEMAINES SANS SE PARLER' }, { n: 1, t: 48.1, title: '' }];
  const EV = { ENTER: 4.5, FRIDGE: 5.3, SOFA7: 7.2, FLOP: 8.3, DESP: 8.6, GLANCE: 10.9, HOLD: 11.4, BURST: 12.9, SHUSH: 14.0, ARRIVE: 16.0, SEE: 16.4, LAUGH5: 18.9, CODE: 24.6, RING: 32.6, CAR: 35.4, BUSY: 39.8, WEEKS: 43.2, MEET: 43.9, SAD: 48.1, MSG: 48.7, KNOCK: 50.2, DOOR1: 50.6, EAT: 53.6, CARD: 57.3, END: 59.8 };
  const KEY = ['meilleur', 'pote', 'frère', 'sonne', 'frigo', 'regard', 'fou', 'rire', 'pire', 'frérot', 'pari', 'amitié', 'compliments', 'gentils', 'poulet', 'jean-mi', 'piscine', 'blagues', 'personne', '2018', 'manger', 'truc', 'soirées', 'débile', 'semaines', 'rien', 'changé', 'bouge', 'mange', 'fond', 'là', 'tout'];
  window.TL = { LINES, L, SEC, EV, KEY, END: EV.END }; window.DURATION = EV.END;
})();
