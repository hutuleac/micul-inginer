// „Mașina mea”, fără DOM și fără three.js: schimbătorul, mersul, frâna, benzina, ce apare pe drum și vremea. Motorul e cel din `turatie.js`.
import { VOPSELE } from './alegeri.js';
import { creeazaMotorul, LIMITA, RALANTI as RALANTI_N } from './turatie.js';

// `ritm`: cât de repede urcă turația; `ton`: cât de ascuțit sună; `far`, `stop`, `semnal`, `semnalSpate`, `inapoi`, `buson`, `teava`: locul lor pe model, în metri, pe partea dreaptă a mașinii.
// `motor`: unde e motorul adevărat (la Porsche, în spate). `motorul`: cum arată (js/trei/motoare-masini.js, js/trei/boxer.js).
// `parbriz`: marginea de jos și cea de sus [x, y], apoi jumătate din lățime. Ritmul și tonul sunt alese de noi, nu măsurate.
export const MASINI = [
  { fel: 'berlina', vopsea: ['#ffcf00', 1], motorul: 'sase', ritm: 1.25, ton: 1.12, motor: [1.3, 0.75], far: [2.03, 0.6, 0.62], stop: [-2.01, 0.7, 0.5], semnalSpate: [-1.95, 0.72, 0.64], inapoi: [-2.03, 0.7, 0.35], semnal: [1.98, 0.6, 0.78], buson: [-1.45, 0.78, 0.86], parbriz: [[0.86, 0.84], [0.3, 1.15], 0.55] },
  { fel: 'bronco', vopsea: ['#1f93a8', 2], motorul: 'v8', ritm: 1, ton: 0.92, motor: [1.35, 0.95], far: [2.02, 0.86, 0.62], stop: [-1.7, 0.86, 0.77], semnalSpate: [-1.7, 0.97, 0.77], inapoi: [-1.7, 0.76, 0.77], semnal: [2.0, 0.62, 0.8], buson: [-1.5, 0.95, 0.98], parbriz: [[0.74, 1.18], [0.5, 1.62], 0.62] },
  { fel: 'pompieri', motorul: 'camion', ritm: 0.6, ton: 0.62, motor: [2.4, 1.0], far: [3.12, 0.8, 0.9], stop: [-3.23, 0.74, 0.92], semnalSpate: [-3.23, 0.9, 0.92], inapoi: [-3.23, 0.6, 0.92], semnal: [3.1, 0.98, 1.08], buson: [-2.2, 0.9, 1.2], parbriz: [[3.08, 1.38], [2.99, 1.92], 0.95] },
  { fel: 'tricolor', vopsea: ['#f4f4ef', 4], motorul: 'boxer', ritm: 1.35, ton: 1.05, motor: [-1.6, 0.6], far: [1.98, 0.57, 0.57], stop: [-1.67, 0.42, 0.5], semnalSpate: [-1.59, 0.42, 0.62], inapoi: [-1.72, 0.42, 0.36], semnal: [2.02, 0.36, 0.6], buson: [1.25, 0.7, 0.72], parbriz: [[0.72, 0.86], [0.38, 1.1], 0.52] },
  { fel: 'lat', vopsea: ['#f26a00', 1], motorul: 'boxer', ritm: 1.3, ton: 1.1, motor: [-1.6, 0.6], far: [1.85, 0.65, 0.6], stop: [-2.06, 0.58, 0.54], semnalSpate: [-1.94, 0.58, 0.69], inapoi: [-2.1, 0.58, 0.38], semnal: [1.9, 0.4, 0.68], buson: [1.25, 0.74, 0.84], parbriz: [[0.62, 0.94], [0.34, 1.14], 0.52] },
  { fel: 'balena', vopsea: ['#c4140c', 0], motorul: 'boxer', ritm: 1.2, ton: 1, motor: [-1.6, 0.6], far: [1.85, 0.68, 0.62], stop: [-1.95, 0.55, 0.53], semnalSpate: [-1.86, 0.55, 0.67], inapoi: [-1.99, 0.55, 0.38], semnal: [2.0, 0.42, 0.62], buson: [1.25, 0.76, 0.78], parbriz: [[0.64, 0.94], [0.28, 1.17], 0.52] },
];
export const TREPTE = ['P', 'R', 'N', 'D'];
export const PE_SECUNDA = 24 / LIMITA; // din turația roții în metri pe secundă: circa 85 km/h la capăt
const RAPORT = { D: 1, R: 3.2 }; // înapoi, roata merge de trei ori mai încet
const PLIN = 90, RALANTI = 420; // secunde cu un plin: cu pedala la podea, respectiv pe loc
const LOC_GOL = 2; // la câți metri de vacă se oprește

// Ce apare pe drum. `cum`: se alungă cu claxonul, se ocolește (cu semnalizare), se așteaptă, cere mers încet (`bine`: metri pe secundă), cere farurile sau se trece pur și simplu peste el. `loc`: la câți metri se oprește mașina; `lung`: cât ține. `semn`: ce arată indicatorul.
export const OBSTACOLE = [
  { fel: 'vaca', cum: 'claxon', loc: 2, lung: 2, semn: 'animale' }, { fel: 'oi', cum: 'claxon', loc: 2, lung: 2, semn: 'animale' }, { fel: 'rate', cum: 'claxon', loc: 2, lung: 1.5, semn: 'animale' },
  { fel: 'conuri', cum: 'ocoleste', loc: 12, lung: 3.4, semn: 'ocol' }, { fel: 'bustean', cum: 'ocoleste', loc: 12, lung: 1, semn: 'ocol' }, { fel: 'baloti', cum: 'ocoleste', loc: 12, lung: 2.4, semn: 'ocol' },
  { fel: 'semafor', cum: 'asteapta', loc: 2.5, lung: 0.4, semn: 'semafor' }, { fel: 'urs', cum: 'asteapta', loc: 2.5, lung: 2.4, semn: 'trecere' }, { fel: 'tren', cum: 'asteapta', loc: 2.5, lung: 8, semn: 'tren' },
  { fel: 'prag', cum: 'incet', bine: 7, lung: 0.7, semn: 'prag' }, { fel: 'groapa', cum: 'incet', bine: 7, lung: 7, semn: 'groapa' }, { fel: 'pietris', cum: 'incet', bine: 8, lung: 16, semn: 'pietris' },
  { fel: 'curba', cum: 'incet', bine: 10, lung: 60, semn: 'curba' }, { fel: 'deal', cum: 'incet', bine: 10, lung: 90, semn: 'deal' }, { fel: 'pod', cum: 'incet', bine: 8, lung: 14, semn: 'pod' },
  { fel: 'tunel', cum: 'faruri', lung: 90, semn: 'tunel' }, { fel: 'balta', cum: 'peste', lung: 2.6 },
];
// Capcane: se pot ocoli din mers, pe cealaltă bandă; mașina nu se oprește din cauza lor. Călcate, strică ceva.
export const CAPCANE = [{ fel: 'cuie', cum: 'fereste', lung: 2.2, semn: 'cuie' }, { fel: 'noroi', cum: 'fereste', lung: 3.4, semn: 'noroi' }];
export const SE_VEDE = 120; // la câți metri în față apare
export const ANUNT = 95; // de aici îl vestește indicatorul
const TARE = 3200 * PE_SECUNDA; // m/s²: cât frânează pedala apăsată până la capăt
const SINGURA = 9, APROAPE = 25; // m/s²: de la cât frânează mașina singură; m: de aici ajută unde trebuie mers încet
// De la câți metri se cere frâna: după viteză, cu loc de gândit. Până atunci copilul accelerează în voie.
export const franeazaDe = (v, bine = 0) => Math.max(10, (v * v - bine * bine) / 18 + v * 1.4);
// Urmează mereu altceva, în altă ordine: toate o dată, amestecate, fără două la fel de rezolvat la rând. Întâi vaca, pe care o știe.
export function creeazaObstacolele(zar = Math.random) {
  let sac = [], ultim = null;
  return () => {
    if (!ultim) { ultim = OBSTACOLE[0]; sac = OBSTACOLE.slice(1); } else {
      if (!sac.length) sac = [...OBSTACOLE];
      const alt = sac.filter((o) => o.cum !== ultim.cum), din = alt.length ? alt : sac.filter((o) => o !== ultim);
      ultim = din[Math.floor(zar() * din.length)];
      sac.splice(sac.indexOf(ultim), 1);
    }
    return { ...ultim, spre: zar() < 0.5 ? -1 : 1, dupa: SE_VEDE + 5 + 55 * zar() }; // `dupa`: peste câți metri e; `spre`: încotro face curba (-1: stânga)
  };
}

// Defectele vin rar, pe rând, fiecare cu o cauză care se vede: `peste` e ce apare pe drum înaintea lui. Nu sunt o pedeapsă pentru viteză.
export const DEFECTE = [{ fel: 'pana', peste: 'cuie' }, { fel: 'murdar', peste: 'noroi' }, { fel: 'incins', peste: 'deal' }, { fel: 'baterie', peste: 'semafor' }, { fel: 'bec', peste: 'balta' }, { fel: 'moale', peste: 'pietris' }, { fel: 'rupta', peste: 'groapa' }];
export const deFel = (fel) => [...OBSTACOLE, ...CAPCANE].find((o) => o.fel === fel);
export function creeazaDrumul(zar = Math.random) {
  const urmatorul = creeazaObstacolele(zar);
  const intai = ['pana', 'rupta', 'moale']; // cele de la roată vin primele, apoi restul amestecate
  let pana = 4, sac = DEFECTE.filter((d) => !intai.includes(d.fel)), ultim = null; // `pana`: câte obstacole obișnuite mai sunt până la primul
  return () => {
    const o = urmatorul();
    if (pana-- > 0) return o;
    pana = 5 + Math.floor(3 * zar());
    if (intai.length) { const fel = intai.shift(); ultim = DEFECTE.find((d) => d.fel === fel); } else {
      if (!sac.length) sac = DEFECTE.filter((d) => d !== ultim);
      ultim = sac.splice(Math.floor(zar() * sac.length), 1)[0];
    }
    return { ...deFel(ultim.peste), spre: o.spre, dupa: o.dupa, defect: ultim.fel };
  };
}

// Banda: 0 e cea din dreapta, 1 cea din stânga. Drumul are un singur sens, deci mașina rămâne unde a trecut.
export const BANDA = 3.3;
const lin = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
// Trecerea pe cealaltă bandă începe pe loc și ține atâția metri; cu un obstacol la `x` metri, se termină înainte de el.
export const lungimeaTrecerii = (v, x = Infinity) => Math.max(9.5, Math.min(x - 1.2, 11 + v * 1.3));
export const trecere = (din, la, u) => -BANDA * (din + (la - din) * lin(u));
// Ce bandă e liberă? Doar obstacolele de ocolit țin de o bandă; animalele se alungă, nu se ocolesc.
export const sePoateTrece = (la, ob, lungime) => !(ob?.cum === 'claxon' && !ob.fuge) && !(ob?.cum === 'ocoleste' && ob.banda === la && ob.x > -ob.lung - lungime - 1.5) && !(['pod', 'tunel', 'tren'].includes(ob?.fel) && ob.x < 14 && ob.x > -ob.lung - lungime);

// Forma drumului: `s` e distanța mersă. Curbele și dealurile intră și ies lin; mașina e mereu la zero, cu drumul drept în fața botului.
const urca = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)); // cât din unghi s-a făcut
const urcat = (u) => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : (u * u) / 2 + (Math.cos(2 * Math.PI * u) - 1) / (4 * Math.PI ** 2)); // și suma lui
const UNGHI = 0.75, DEAL = 3, RAU = 1.9; // curba (radiani), dealul și malul râului (metri)
export function creeazaCalea() {
  const l = [], cat = (s, o) => (s - o.s) / o.lung, suma = (f) => l.reduce((t, o) => t + f(o), 0);
  const unghi = (s) => suma((o) => (o.fel === 'curba' ? o.spre * UNGHI * urca(cat(s, o)) : 0)), lat = (s) => suma((o) => (o.fel === 'curba' ? o.spre * UNGHI * o.lung * urcat(cat(s, o)) : 0));
  const inUnda = (s, o) => { const u = cat(s, o); return u > 0 && u < 1 ? u : 0; };
  const sus = (s) => suma((o) => (o.fel === 'deal' ? (DEAL * (1 - Math.cos(2 * Math.PI * inUnda(s, o)))) / 2 : 0));
  const c = {
    // O singură formă odată: cea nouă ia locul celei dinainte, trecută sau abandonată (altă mașină, mers înapoi).
    pune(o, s) { l.length = 0; if (['curba', 'deal', 'pod', 'tunel', 'tren'].includes(o.fel)) l.push({ fel: o.fel, spre: o.spre, lung: o.lung, s }); },
    panta: (s) => suma((o) => (o.fel === 'deal' ? ((DEAL * Math.PI) / o.lung) * Math.sin(2 * Math.PI * inUnda(s, o)) : 0)),
    curbura: (s) => suma((o) => (o.fel === 'curba' ? ((o.spre * UNGHI) / o.lung) * (1 - Math.cos(2 * Math.PI * inUnda(s, o))) : 0)),
    // Drumul la `x` metri în fața mașinii: cât e mai la dreapta (z), mai sus (y) și încotro merge (`t`).
    fata: (s, x) => ({ z: lat(s + x) - lat(s) - unghi(s) * x, y: sus(s + x) - sus(s), t: unghi(s + x) - unghi(s) }),
    // Malul coboară sub pod.
    rau: (s) => suma((o) => { if (o.fel !== 'pod') return 0; return RAU * lin((s - o.s) / 2.5) * lin((o.s + o.lung - s) / 2.5); }),
    // Gardul, copacii și casele lipsesc unde e pod, tunel sau cale ferată.
    liber: (s, marja = 0) => !l.some((o) => ['pod', 'tunel', 'tren'].includes(o.fel) && s > o.s - marja && s < o.s + o.lung + marja),
  };
  return c;
}

// Vremea se schimbă singură, cât merge motorul. Ploaia și noaptea țin până sunt pornite ștergătoarele sau farurile și încă puțin; oricum trec.
export function creeazaVremea(zar = Math.random) {
  const w = { fel: 'zi', t: 0, bine: 0, pana: 22 + 14 * zar(),
    pas(s, { merge, sterg, far }) {
      if (w.fel === 'zi') {
        if (merge && (w.t += s) > w.pana) Object.assign(w, { fel: w.ultima ? (zar() < 0.75 ? (w.ultima === 'ploaie' ? 'noapte' : 'ploaie') : w.ultima) : zar() < 0.5 ? 'ploaie' : 'noapte', t: 0, bine: 0 });
      } else {
        w.t += s;
        if (w.fel === 'ploaie' ? sterg : far) w.bine += s;
        if (w.bine > 16 || w.t > 75) Object.assign(w, { ultima: w.fel, fel: 'zi', t: 0, pana: 25 + 30 * zar() });
      }
      return w.fel;
    } };
  return w;
}

// Cutia automată: turația care se vede și se aude în mers. Urcă o treaptă cu mult înainte de roșu, iar când se ridică piciorul, mai devreme.
const VITEZE = [3.2, 2.1, 1.5, 1.1, 0.8]; // de câte ori se învârte motorul mai repede decât roata
export function creeazaCutia() {
  const c = { n: 0, viteza: 1, de: 9, schimbat: 0, // `schimbat`: 1 = tocmai a urcat, -1 = a coborât
    pas(s, M, v, gaz, inMers) {
      c.schimbat = 0; c.de += s;
      if (!inMers || M.stare !== 'pornit') { c.viteza = 1; c.n = M.n; return c; }
      const la = v * VITEZE[c.viteza - 1];
      if (c.de > 0.35) {
        if (la > 2900 + 2300 * gaz && c.viteza < VITEZE.length) c.schimbat = 1;
        else if (la < 1500 + 900 * gaz && c.viteza > 1 && (v * VITEZE[c.viteza - 2]) < 2700 + 2100 * gaz) c.schimbat = -1;
        if (c.schimbat) { c.viteza += c.schimbat; c.de = 0; }
      }
      // La plecare, cutia patinează puțin: motorul urcă înaintea roții.
      const patina = c.viteza === 1 ? Math.max(0, Math.min(M.n, 3200) - v * VITEZE[0]) * 0.6 : 0;
      c.n += (Math.min(5300, Math.max(Math.min(M.n, RALANTI_N), v * VITEZE[c.viteza - 1] + patina)) - c.n) * Math.min(1, s * 11);
      return c;
    } };
  return c;
}

export function creeazaMasina({ ritm = 1 } = {}) {
  const M = creeazaMotorul({ lin: true });
  const m = {
    M, treapta: 'P', vrea: 'P', v: 0, drum: 0, benzina: 0.6, cald: 0, frana: 0,
    vaca: null, loc: LOC_GOL, // câți metri mai sunt până la ce stă în drum și la câți se oprește mașina
    incet: null, // { x, v }: peste câți metri trebuie mers încet și cât de încet
    panta: 0, prinde: false, // `prinde`: frâna de siguranță a intrat și ține până oprește
    // Din mers, cutia nu trece înapoi sau în parcare: întâi se oprește mașina, apoi intră treapta.
    schimba(t) { m.vrea = t; if (t === 'N') m.treapta = t; },
    // Un motor cu cutie automată pornește doar în parcare sau la liber.
    start() { if (M.stare !== 'oprit') return; if (m.treapta !== 'N') m.schimba('P'); M.start(); },
    umple(cat) { m.benzina = Math.min(1, m.benzina + cat); if (m.benzina > 0 && M.lipsa) M.lipsa = null; },
    pas(s, gaz = 0, frana = 0) {
      const n = Math.max(1, Math.ceil(s * 120));
      for (let i = 0; i < n; i++) mic(s / n, gaz, frana);
      return m;
    },
  };
  function mic(h, gaz, frana) {
    if (m.vrea !== m.treapta) {
      const potrivit = m.v < 40 || (m.vrea === 'D' && m.sens > 0) || (m.vrea === 'R' && m.sens < 0);
      if (potrivit) { m.treapta = m.vrea; if (RAPORT[m.vrea] && m.sens !== (m.vrea === 'R' ? -1 : 1)) m.v = 0; } else frana = Math.max(frana, 0.8);
    }
    // Mașina merge cât apasă copilul până aproape de obstacol. Ce o oprește are frâna singură abia la capăt; unde trebuie doar mers încet, ajută puțin.
    const iute = m.v * PE_SECUNDA, blocat = m.vaca !== null && m.sens > 0;
    if (!blocat || iute < 1.5) m.prinde = false;
    if (iute > 0 && m.sens > 0) {
      if (blocat) {
        const x = m.vaca - m.loc, cere = x > 0 ? (iute * iute) / (2 * Math.max(0.1, x - Math.min(2, iute * 0.2))) : Infinity; // cât trebuie frânat ca să stea la loc (țintește puțin înainte: motorul mai împinge)
        if (cere > SINGURA) m.prinde = true;
        if (m.prinde) frana = Math.min(1, Math.max(0.45, cere / TARE));
        // Apăsată de copil la semn, frâna se dozează: oricât de devreme, mașina ajunge lângă obstacol.
        else if (frana > 0 && x < franeazaDe(iute)) frana = Math.min(frana, Math.max(0.15, cere / TARE));
      } else if (m.incet) {
        const { x, v } = m.incet;
        // La fel aici: ținută de la semn, frâna aduce mașina la viteza bună chiar lângă obstacol; sub ea, frânează de tot.
        if (frana > 0 && iute > v && x < franeazaDe(iute, v)) frana = Math.min(frana, Math.max(0.15, (iute * iute - v * v) / (2 * Math.max(0.1, x - 3)) / TARE));
        if (x < APROAPE && iute > v * 1.45) frana = Math.max(frana, 0.21);
      }
    }
    m.frana = frana;
    if (frana > 0.1) gaz = 0;
    const r = RAPORT[m.treapta];
    if (r && m.v < 1) m.sens = m.treapta === 'R' ? -1 : 1;
    const oprit = m.vaca !== null && m.treapta === 'D' && m.vaca <= m.loc + 0.3;
    const trage = r && M.stare === 'pornit' && !oprit ? 1.5 * Math.max(0, M.n - m.v * r) * (M.n / LIMITA) ** 1.5 : 0;
    M.pas(h * ritm, gaz, (trage * 0.45) / ritm);
    const freaca = 3200 * frana * h + (m.treapta === 'P' ? 6000 * h : 0), inainte = m.v;
    const deal = m.v > 30 ? (9.8 * m.panta * m.sens) / PE_SECUNDA : 0; // la deal o trage înapoi, la vale o împinge
    m.v = Math.max(0, m.v + ((trage * ritm) / (r ?? 1) - 60 - 0.05 * m.v - deal) * h - freaca);
    m.cald = Math.min(1, Math.max(0, m.cald + (frana ? (Math.min(freaca, inainte) * (inainte / LIMITA)) / 1900 : 0) - 0.12 * m.cald * h));
    const dx = m.sens * m.v * PE_SECUNDA * h;
    m.drum += dx;
    if (m.vaca !== null) m.vaca -= dx;
    if (m.incet) m.incet.x -= dx;
    if (M.stare === 'pornit') m.benzina = Math.max(0, m.benzina - h * (1 / RALANTI + M.gaze / PLIN));
    if (!m.benzina) M.lipsa = 'benzina';
  }
  m.sens = 1;
  return m;
}

// Ștergătorul: unghiul lamei la clipa `t`, dus și întors, de la culcat la aproape drept.
export const stergator = (t) => 0.06 + 1.75 * (0.5 - 0.5 * Math.cos(t * 3.6));
// Șterge lama, trecând de la `a0` la `a1`, stropul aflat la (z, sus) de axul ei?
export function sterge(z, sus, a0, a1, lung) {
  const d = Math.hypot(z, sus), a = Math.atan2(sus, z);
  return d < lung && a >= Math.min(a0, a1) - 0.05 && a <= Math.max(a0, a1) + 0.05;
}

// Ce culori poate primi o mașină: cea cu care a venit (`vopsea`: culoarea ei și a câta variantă o înlocuiește) și încă cinci. Autopompa rămâne roșie.
export const vopseleleMasinii = (d) => d.vopsea && VOPSELE.map(([c], i) => (i === d.vopsea[1] ? { id: 'original', culoare: d.vopsea[0] } : { id: c, culoare: c }));
