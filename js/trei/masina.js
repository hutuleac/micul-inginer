// „Mașina mea”: jocul. Mașina stă în cadru și drumul fuge; motorul ei, tăiat, merge odată cu ea, mic, în colțul din stânga; la atingere crește.
import * as text from '../text.js';
import * as T from '../../lib/three.min.js';
import { creeazaLumea } from './lume.js';
import { boxerul } from './boxer.js';
import { motorulMasinii } from './motoare-masini.js';
import { bordul, BORD, Z } from './motor-piese.js';
import { masina, clipeste, incarcaMasinile } from './masini.js';
import { M as MAT, rotunjit } from './unelte.js';
import { creeazaPraful } from './particule.js';
import { drumul } from './masina-cale.js';
import { luminile, pompa, ploaia } from './masina-piese.js';
import { obstacolul, indicatorul, campul, curcubeul, GROPI } from './masina-drum.js';
import { creeazaAtelierul, roataMoale, roataUnealta } from './masina-reparatii.js';
import { MASINI, TREPTE, PE_SECUNDA, deFel, creeazaMasina, creeazaCutia, creeazaDrumul, creeazaVremea, creeazaCalea, trecere, lungimeaTrecerii, sePoateTrece, vopseleleMasinii, SE_VEDE, ANUNT, franeazaDe, BANDA } from '../masina.js';
import { semn, maneta, PAS_TREAPTA, indicator } from '../desen-masina.js';
import { peEcran, LIMITA } from '../turatie.js';
import { creeazaCalitatea } from '../calitate.js';
import { apropie, arc } from '../dinamica.js';
import { gest } from '../atinge.js';
import { alese } from '../alegeri.js';
import { deAles, inchideAlegerea } from '../alegere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const calitate = creeazaCalitatea();
// Camera, în lungimi de mașină: unghiul, distanța, cât de sus, cât e împinsă mașina spre dreapta. `x`: ce parte a ei privește. La `a` = -π/2, camera e exact în spate.
const CADRE = {
  tot: { a: 0.34, d: 2.4, h: 0.32, dx: 0.1, x: 0, jos: 0.12 },
  spate: { a: -0.62, d: 2.7, h: 0.42, dx: 0.1, x: 0, jos: 0.13 },
  parbriz: { a: 0.92, d: 1.75, h: 0.4, dx: 0.1, x: 0.12, jos: 0.1 },
  mers: { a: -1.3, d: 2.75, h: 0.5, dx: 0, x: 0.35, jos: 0.02 }, // din spate, cât merge
  drum: { a: -1.3, d: 3.3, h: 0.85, dx: 0.06, x: 0.85, jos: -0.1 }, // tot din spate, mai de sus: se vede ce stă pe drum
  tunel: { a: -1.44, d: 2.6, h: 0.3, dx: 0, x: 0.3, jos: 0.04 }, // prin poartă și sub boltă
  pesteCabina: { a: -1.3, d: 3.1, h: 1.95, dx: 0, x: 0.42, jos: -0.1 }, // la fel, la o mașină înaltă: ce e aproape de bot nu se ascunde după cabină
};
// Motorul e prins de cameră. `mic` și `mare`: locul (în pixelii scenei), mărimea și mijlocul lui; `rot`: cum e întors, ca să se vadă pistoanele.
const Z_MOTOR = -4, PE_UNITATE = 347;
const MOTOARE = {
  sase: { rot: [0.3, 0.55, 0], mic: { x: 186, y: 119, s: 0.21, c: [0, 0.5] }, mare: { x: 336, y: 292, s: 0.35, c: [0, 0.5] } },
  camion: { rot: [0.34, 0.68, 0], mic: { x: 186, y: 121, s: 0.22, c: [0, 0.5] }, mare: { x: 336, y: 292, s: 0.36, c: [0, 0.5] } },
  v8: { rot: [0.3, 0.5, 0], mic: { x: 178, y: 110, s: 0.24, c: [0, 0.5] }, mare: { x: 336, y: 292, s: 0.39, c: [0, 0.5] } },
  boxer: { rot: [0.82, 1.18, 0], mic: { x: 178, y: 100, s: 0.23, c: [0, 0] }, mare: { x: 336, y: 288, s: 0.39, c: [0, 0] } },
};
const MARE_STA = 10; // secunde cât rămâne mare
const MANETA = { x: 1092, y: 404, s: 0.76 }, PAS = PAS_TREAPTA * MANETA.s, SCHIMBA = { x: 48, y: 604 }, VOPSEA = { x: 48, y: 516 }, RAND = 88, MIC = 0.68; // `MIC`: cât de mici stau butoanele
// Vopseaua fiecărei mașini. Tricolorul are desenul în textură (`remap`): vopsit, primește un material simplu.
const ALE_EI = { berlina: MAT.vopseaGalbena, bronco: MAT.vopseaTurcoaz, lat: MAT.vopseaPortocalie, balena: MAT.vopseaRosie }, eVopsea = (fel, m) => (fel === 'tricolor' ? m.name === 'remap' : !!ALE_EI[fel] && m === ALE_EI[fel]);
// Butoanele stau mici și discrete pe un rând, sus; claxonul, pe bord. Cresc și bat când e nevoie de ele.
// Semnalizările stau mari, jos, deasupra bordului, lângă degetele mari: se folosesc oricând.
const BUTOANE = [['stanga', 180, 495], ['sterge', 920, 52], ['buson', 1006, 52], ['far', 1092, 52], ['dreapta', 945, 495], ['claxon', 1064, 676]];
const SAGETI = ['stanga', 'dreapta'];
const NUME = { buson: 'Pune benzină', sterge: 'Ștergătoarele', stanga: 'Semnalizează la stânga', dreapta: 'Semnalizează la dreapta', far: 'Farurile', claxon: 'Claxonul' };
const SEMN = 34; // cu câți metri înainte de ce vestește stă indicatorul de pe margine

export function porneste(svg, panza, { voce }) {
  const L = creeazaLumea(svg, panza, { departe: 190, umbre: 6, afara: true, podeaGoala: false }), { scena, ochi, tinta, masa } = L;
  L.calitate(calitate.acum);
  calitate.odihna();
  const cale = creeazaCalea(), drum = drumul(cale), fum = creeazaPraful(scena, 320, { fum: true });
  scena.add(drum.g);

  // ---- motorul și bordul, prinse de cameră ----
  const bord = bordul(true), sprijin = new T.Group(), lampa = new T.PointLight('#fff4e0', 5, 3, 1.4), motoare = {};
  let mot, felMotor, mare = 0, vreaMare = 0; // `vreaMare`: câte secunde mai rămâne mare
  function puneMotorul(fel) {
    if (mot) mot.g.visible = false;
    felMotor = fel;
    mot = motoare[fel] ??= (() => {
      const o = fel === 'boxer' ? boxerul() : motorulMasinii(fel);
      o.g.rotation.set(...MOTOARE[fel].rot);
      sprijin.add(o.g);
      return o;
    })();
    mot.g.visible = true;
  }
  masa.add(sprijin, bord.g, lampa);
  // Marginea adevărată a ecranului, în unitățile desenului: vopseaua și altă mașină stau în linie cu meniul, deasupra lui, iar motorul, în colț.
  const marginea = { l: 0, i: 0, x: 0, y: 0 };
  function laMargine() {
    const r = document.getElementById('meniu').getBoundingClientRect(), c = svg.getScreenCTM();
    if (!r.width || !c) return;
    Object.assign(marginea, { l: innerWidth, i: innerHeight, x: Math.min(0, -c.e / c.a), y: Math.min(0, -c.f / c.d) });
    const x = (r.x + r.width / 2 - c.e) / c.a, y = (r.y + r.height / 2 - c.f) / c.d;
    [['schimba', SCHIMBA], ['vopsea', VOPSEA]].forEach(([f, loc], i) => { Object.assign(loc, { x, y: y - RAND * (i + 1) }); $(`#b-${f}`).parentNode.setAttribute('transform', `translate(${loc.x} ${loc.y})`); });
  }
  function asazaMotorul(s) {
    vreaMare = Math.max(0, vreaMare - s);
    mare += ((vreaMare ? 1 : 0) - mare) * Math.min(1, s * 6);
    if (mare < 0.002) mare = 0;
    if (innerWidth !== marginea.l || innerHeight !== marginea.i) laMargine();
    const { mare: M2 } = MOTOARE[felMotor], mic = { ...MOTOARE[felMotor].mic }, k = mare, am = (a, b) => a + (b - a) * k, marime = am(mic.s, M2.s), tremur = 0.0035 * (cut.n / LIMITA);
    mic.x += marginea.x; mic.y += marginea.y;
    sprijin.visible = bord.g.visible = !(vedere && apropiat > 0.35); // de aproape, ar sta peste mașină
    const jos = rep?.fel === 'incins' ? 55 * mare : 0, x = (am(mic.x, M2.x) - 566.5) / PE_UNITATE, y = (372 - am(mic.y, M2.y) - jos) / PE_UNITATE;
    sprijin.position.set(x + tremur * Math.sin(timpul * 67), y + tremur * Math.sin(timpul * 79), Z_MOTOR);
    sprijin.scale.setScalar(marime);
    mot.g.position.set(-am(mic.c[0], M2.c[0]), -am(mic.c[1], M2.c[1]), 0);
    mot.lumina.distance = 2.2 * marime; mot.lumina.intensity *= 0.7 * marime ** 2;
    lampa.position.set(x + 0.25, y + 0.35, Z_MOTOR + 0.9);
    el['b-motor'].setAttribute('transform', `translate(${am(mic.x, M2.x)} ${am(mic.y, M2.y)}) scale(${am(1.35, 2.1)} ${am(1.15, 1.95)})`);
  }
  const luna = new T.PointLight('#b9cdff', 0, 26, 1.1); // noaptea, mașina trebuie să se vadă și ea
  luna.position.set(1, 5, 8);
  scena.add(luna);

  // ---- butoanele ----
  // Cele de sus sunt una lângă alta: zona de atins e cât distanța dintre ele.
  const buton = (fel, x, y, nume, [l, i] = [86, 128], cat = 1) => `<g transform="translate(${x} ${y})"><g id="b-${fel}" class="piesa" role="button" aria-label="${nume}"><rect class="atins" x="${-l / 2}" y="${-i / 2}" width="${l}" height="${i}"/>${semn(fel, cat)}</g></g>`;
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="comenzi">
<defs><radialGradient id="raza-culoare" gradientUnits="userSpaceOnUse" cx="${MOTOARE.sase.mare.x}" cy="${MOTOARE.sase.mare.y}" r="560"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></radialGradient></defs>
    <path id="raza" fill="url(#raza-culoare)" pointer-events="none"/>
    <rect id="b-roteste" class="atins" x="110" y="110" width="905" height="440"/>
    <path id="b-caroserie" class="piesa atins" role="button" aria-label="Mașina"/>
    <rect id="b-motor" class="piesa atins" x="-140" y="-100" width="280" height="200" role="button" aria-label="Motorul"/>
    <g id="vestire" pointer-events="none" style="display:none"></g><circle id="cere-frana" r="92" fill="none" stroke="#ffd54a" stroke-width="10" pointer-events="none" opacity="0"/>
    <circle id="b-start" class="piesa atins" r="78" role="button" aria-label="Pornește sau oprește motorul"/>
    <rect id="b-frana" class="piesa atins" x="-80" y="-80" width="160" height="160" role="button" aria-label="Pedala de frână"/>
    <rect id="b-pedala" class="piesa atins" x="-70" y="-88" width="140" height="176" role="button" aria-label="Pedala de accelerație"/>
    ${BUTOANE.map(([f, x]) => `<g id="s-${f}">${buton(f, 0, 0, NUME[f], f === 'claxon' ? [128, 128] : SAGETI.includes(f) ? [120, 128] : undefined)}${f === 'buson' ? '<circle id="nivel" r="46" fill="none" stroke-width="9" stroke-linecap="round" pathLength="100" transform="rotate(-90)" pointer-events="none"/>' : ''}</g>`).join('')}${buton('schimba', SCHIMBA.x, SCHIMBA.y, 'Altă mașină', [128, 88], MIC)}${buton('vopsea', VOPSEA.x, VOPSEA.y, 'Altă culoare', [128, 88], MIC)}
    <g transform="translate(${MANETA.x} ${MANETA.y}) scale(${MANETA.s})"><g id="b-maneta" class="piesa" role="button" aria-label="Schimbătorul de viteze"><rect class="atins" x="-115" y="-60" width="170" height="${3 * PAS_TREAPTA + 110}"/>${maneta(TREPTE)}</g></g>
    <rect id="b-repara" class="atins" x="110" y="100" width="905" height="452" role="button" aria-label="Repară" style="display:none"/><g id="grade" pointer-events="none" style="display:none"><rect x="-17" y="-104" width="34" height="186" rx="17" fill="#fff" stroke="#23404a" stroke-width="6"/><rect id="grade-sus" x="-7" width="14" rx="7"/><circle cy="92" r="27" stroke="#23404a" stroke-width="6"/></g></g>`);
  const $ = (s) => svg.querySelector(s);
  const el = Object.fromEntries(['b-repara', 'grade', 'grade-sus', 'raza', 'nivel', 'vestire', 'cere-frana', 'b-caroserie', 'b-motor', ...BUTOANE.map(([f]) => `s-${f}`)].map((k) => [k, $(`#${k}`)]));
  const cap = $('.maneta-cap');

  // ---- mașina aleasă ----
  let nr = Math.max(0, MASINI.findIndex((d) => d.fel === progres.tinut('masina')?.fel)), d, m, car, lum, plo, roti, tabla, L0, cutie, foi, seAlege = false, moale = null; // `moale`: roata care a avut pană
  const cut = creeazaCutia(); // turația care se vede și se aude
  const leagan = arc(9, 0.32), cheia = () => `vopsea-${d.fel}`;
  // Materialele sunt comune cu „Curse”: mașina vopsită primește unul al ei.
  function vopseste(id) {
    const m = id?.startsWith('#') && Object.assign(MAT.vopseaRosie.clone(), { color: new T.Color(id) });
    foi.forEach(({ o, vechi }) => { o.material = m || vechi; });
  }
  // A doua atingere închide tava fără să schimbe nimic.
  function alegeVopsea() {
    if (rep) return;
    if (seAlege) { if (inchideAlegerea()) gataAles(); return; }
    if (!foi.length) return;
    const eaE = d;
    atins('vopsea'); salta('vopsea'); indiciu.opreste();
    seAlege = true; vreaMare = 0;
    deAles(svg, { fel: 'masina', cheie: cheia(), variante: vopseleleMasinii(d), sus: true, tinta: L.peEcran(car), pus: (id) => { if (d === eaE) vopseste(id); } }, gataAles);
  }
  function gataAles() { seAlege = false; if (inchis) return; voce.taci(); indiciu.asteapta(); }
  function aduce(i) {
    const vechi = m;
    moale?.curata(); moale = null;
    if (car) { scena.remove(car); plo.pleaca(); }
    nr = i; d = MASINI[i];
    m = creeazaMasina(d);
    if (vechi) { m.benzina = vechi.benzina; m.drum = vechi.drum; }
    car = masina(d.fel);
    puneMotorul(d.motorul);
    roti = []; tabla = null; foi = [];
    car.traverse((o) => { if (o.userData.roata) roti.push(o); if (o.name === 'caroserie') tabla = o; if (o.isMesh && eVopsea(d.fel, o.material)) foi.push({ o, vechi: o.material }); });
    vopseste(alese()[cheia()]);
    $('#b-vopsea').style.display = foi.length ? '' : 'none';
    tabla.rotation.order = 'ZYX';
    cutie = new T.Box3().setFromObject(car);
    L0 = Math.max(4.3, (cutie.max.x - cutie.min.x) * 0.96);
    lum = luminile(d);
    tabla.add(lum.g);
    scena.add(car);
    plo = ploaia(scena, d, tabla);
    progres.tine('masina', { fel: d.fel });
  }
  let rep = null; // reparația de acum, dacă e una
  aduce(nr);

  let timpul = 0, u = 200, rotit = 0, palete = 0, prins = 0, fierbinte = 0, apasat = 0, dinainte = 'oprit';
  let tinut = false, tras = null, tine = 0, pedala = 0, peFrana = false, frana = 0, joacaGaz = null, joacaFrana = null, scartait = false, vDinainte = 0;
  let farul = false, noapte = 0, sterg = false, semnal = 0, clipa = 0, aprins = false, bip = 0, cadrul = 'tot', pePrivire = 0, girofar = 0, alim = null, plinCat = 0, treaptaArat = -1, dinSpate = false, inMers = false, opritDe = 0; // `semnal`: -1 stânga, 1 dreapta, 0 stins
  const incercat = new Set(), k = {}, puncte = {};
  for (const x of Object.keys(CADRE.tot)) k[x] = { x: CADRE.tot[x], v: 0 };
  const lung = { x: L0, v: 0 }, privire = { x: 0, v: 0 }; // `privire`: camera merge cu banda

  // ---- drumul: ce apare pe el, câmpul și vremea ----
  const nas = () => cutie.max.x, lungime = () => cutie.max.x - cutie.min.x;
  const urmeaza = creeazaDrumul(), facute = {}, camp = campul(scena, drum, (x) => cale.liber(m.drum + x, 6)), curcubeu = curcubeul(scena), vreme = creeazaVremea(), stalp = indicatorul();
  scena.add(stalp);
  let ob = null, pana = null, dupaPloaie = 0, cerDinainte = 'zifalse', vremeDinainte = 'zi', inTunel = false, treaz = 0;
  // Ce urmează se știe dinainte: curba, dealul sau râul lui se văd deja în depărtare.
  function planifica(date = urmeaza(), dupa = date.dupa) { pana = { ...date, la: m.drum + dupa }; cale.pune(pana, pana.la + nas()); }
  planifica();
  let asteaptaBecul = false;
  const sta = () => ob && m.vaca !== null && m.v === 0 && m.treapta === 'D' && m.vaca <= m.loc + 3; // mașina așteaptă din cauza lui; frâna singură o poate opri cu puțin înainte
  function aparObstacol(date) {
    const o = (facute[date.fel] ??= obstacolul(date.fel));
    ob = { ...date, o, x: date.la - m.drum, t: 0, cat: 0, jos: 0, fuge: false, liber: false, iute: false, singur: false, banda, ude: new Set() };
    scena.add(o.g);
    o.g.visible = true;
    if (ob.loc) { m.vaca = ob.x; m.loc = ob.loc; }
    if (ob.bine) m.incet = { x: ob.x, v: ob.bine };
    if (ob.cum === 'fereste') m.incet = { x: ob.x, v: 6 }; // cât să aibă timp să ocolească
    if (ob.defect === 'bec') { asteaptaBecul = true; Object.assign(vreme, { fel: 'noapte', t: 0, bine: 0 }); }
  }
  function scoateObstacolul() {
    if (ob) { ob.o.g.visible = false; ob = null; }
    m.vaca = m.incet = null; stalp.visible = false; el.vestire.style.display = 'none';
    if (!ceruta()) semnal = 0;
    inTunel = false;
    planifica();
  }
  const elibereaza = (id) => { m.vaca = null; ob.liber = true; if (cerut === id) { cerut = null; voce.taci(); text.cere(null); } };
  const cerinta = () => (ob.cum === 'ocoleste' ? (ob.banda ? 'masina-dreapta' : 'masina-ocol') : ob.fel === 'vaca' ? 'masina-vaca' : 'masina-animal');

  // ---- banda: 0 dreapta, 1 stânga ----
  let banda = 0, trec = null; // `trec`: { din, la, u, cat } cât trece pe cealaltă
  const abate = { x: 0, v: 0 }, salt = { y: 0, v: 0 }, leaganRuliu = arc(7, 0.35); // cât e scoasă din curbă; cât a sărit; cât se apleacă
  const peBanda = () => (trec ? trecere(trec.din, trec.la, trec.u) : -BANDA * banda);
  function treci(la) {
    if (la === banda || trec || !sePoateTrece(la, ob, lungime())) return false;
    const deOcolit = ob?.cum === 'ocoleste' && ob.banda === banda && ob.x > 0, ferit = ob?.cum === 'fereste' && ob.banda === banda && ob.x > 6;
    trec = { din: banda, la, u: 0, cat: lungimeaTrecerii(m.v * PE_SECUNDA, deOcolit || ferit ? ob.x : Infinity) };
    banda = la;
    if (ferit) { m.incet = null; gata('masina-cuie'); }
    if (deOcolit) elibereaza(cerinta());
    return true;
  }

  // ---- privitul din toate părțile ----
  const rot = { x: 0, v: 0 };
  let rotEu = false, rot0 = 0, qx = 0, acasa = false; // `acasa`: camera se întoarce singură la locul ei
  const intoarce = () => { gsap.killTweensOf(rot); acasa = true; };

  // ---- vocea și indiciile ----
  let cerut = null;
  const spusa = new Set();
  const cere = (id, mereu = false) => { if (inchis) return; cerut = id; if (mereu || !spusa.has(id)) { spusa.add(id); voce.spune(id); } indiciu.asteapta(); };
  // Ce ar fi bine de făcut acum; în rest, ceva neîncercat încă.
  function urmatorul() {
    if (rep) return rep.faza === 'lucru' ? 'repara' : rep.faza === 'start' ? 'start' : null;
    if (alim || seAlege) return null;
    if (ob?.cum === 'fereste' && ob.banda === banda && ob.x < 75 && ob.x > 6 && !trec) return ob.banda ? 'dreapta' : 'stanga';
    if (sta()) return { claxon: 'claxon', ocoleste: ob.banda ? 'dreapta' : 'stanga' }[ob.cum] ?? null;
    if (deFranat()) return 'frana';
    if (m.benzina < 0.15) return 'buson';
    if (m.M.stare === 'oprit') return 'start';
    if (m.vrea === 'P' || (m.vrea === 'N' && incercat.has('pedala'))) return 'D';
    if (!incercat.has('pedala')) return 'pedala';
    if (vreme.fel === 'ploaie' && !sterg) return 'sterge';
    if ((vreme.fel === 'noapte' || laTunel()) && !farul) return 'far';
    return ['motor', 'roteste', 'frana', 'claxon', 'far', 'vopsea', 'schimba', 'R'].find((f) => !incercat.has(f) && (f !== 'vopsea' || foi.length)) ?? (m.vrea === 'R' ? 'D' : 'pedala');
  }
  const unde = (f) => (TREPTE.includes(f) ? { x: MANETA.x, y: MANETA.y + TREPTE.indexOf(f) * PAS } : puncte[f]);
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata() { const f = urmatorul(); if (f === 'repara') { const q = rep.at.mana(); if (q) arataMana(...q); } else if (f === 'roteste') arataMana({ x: 640, y: 440 }, { x: 860, y: 440 }); else if (f) arataMana(unde(f)); } });
  const atins = (f) => { incercat.add(f); indiciu.atins(); };

  // ---- comenzile ----
  function apasaStart() {
    sunet.clic(); atins('start');
    gsap.timeline().to({}, { duration: 0.09, onUpdate() { apasat = this.progress(); } }).to({}, { duration: 0.16, onUpdate() { apasat = 1 - this.progress(); } });
    if (alim || (rep && rep.faza !== 'start')) { if (rep?.fel === 'baterie') sunet.nuPorneste(); return; }
    if (m.M.stare === 'oprit') m.start(); else if (m.M.stare === 'pornit') m.M.opreste(); // cât se învârte demarorul, încă o apăsare nu-l oprește
  }
  function schimba(t) {
    if (alim || rep || t === m.vrea) return;
    sunet.cioc(); atins(t);
    m.schimba(t);
    intoarce();
    if (t === 'P' || t === 'R') semnal = 0;
    cadrul = t === 'R' ? 'spate' : 'tot';
    pePrivire = 0;
  }
  const lasaFrana = () => { peFrana = false; };
  const calca = (v) => { lasaFrana(); joacaFrana?.kill(); joacaGaz?.kill(); joacaGaz = null; tras = v; tinut = true; };
  const ridica = () => { if (tinut && m.M.turbo > 0.25) sunet.turbo(m.M.turbo); tinut = false; tras = null; };
  const gazScurt = () => { atins('pedala'); calca(0.9); joacaGaz = gsap.delayedCall(1.6, ridica); };
  const calcaFrana = () => { joacaFrana?.kill(); joacaGaz?.kill(); ridica(); peFrana = true; atins('frana'); };
  const franaScurta = () => { calcaFrana(); joacaFrana = gsap.delayedCall(1.3, lasaFrana); };
  function claxoneaza() {
    atins('claxon');
    if (d.fel === 'pompieri') { sunet.claxonMare(); girofar = 3.2; } else sunet.claxon();
    if (ob?.cum === 'claxon' && !ob.fuge && ob.x < 30 && ob.x > 0) { ob.fuge = true; ob.t = 0; gsap.delayedCall(0.35, { vaca: sunet.vaca, oi: sunet.oaie, rate: sunet.mac }[ob.fel]); elibereaza(cerinta()); }
  }
  // Semnalizare spre banda cealaltă, încă netrecută: rămâne până trece sau până e anulată.
  const ceruta = () => semnal !== 0 && m.treapta === 'D' && (semnal < 0 ? 1 : 0) !== banda && clipa < 20; // în parcare sau uitată, ticăitul nu ține la nesfârșit
  // Semnalizarea spune încotro trecem; mașina schimbă banda abia după ea.
  function semnalizeaza(parte) {
    if (trec) return;
    const trecem = !rep && (ob?.cum === 'ocoleste' && ob.x > 0 && ob.banda === banda ? m.treapta === 'D' : inMers) && treci(parte < 0 ? 1 : 0);
    semnal = trecem || semnal !== parte ? parte : 0; clipa = 0; aprins = false;
    if (trecem) sunet.clic(); else if (semnal && !inMers && (cadrul === 'tot' || (cadrul === 'mers' && pePrivire > 0))) { if (cadrul === 'tot') intoarce(); cadrul = 'mers'; pePrivire = 5.4; } // din spate se văd ambele părți
  }
  const comanda = {
    far() { farul = !farul; sunet.clic(); if (farul) { gata('masina-noapte'); gata('masina-tunel'); } },
    sterge() { sterg = !sterg; sunet.clic(); if (sterg) { gata('masina-ploaie'); intoarce(); cadrul = 'parbriz'; pePrivire = 4; } },
    stanga() { semnalizeaza(-1); },
    dreapta() { semnalizeaza(1); },
    claxon: claxoneaza,
    buson() { if (alim || rep) return; if (m.benzina > 0.97) { sunet.clopot(); salta('buson'); return; } alim = 'opreste'; semnal = 0; m.schimba('P'); sunet.clic(); indiciu.opreste(); if (cerut === 'masina-benzina') { cerut = null; voce.taci(); } },
  };
  const gata = (id) => { if (cerut === id) { cerut = null; voce.taci(); text.cere(null); } };
  const salta = (f) => gsap.fromTo(`#b-${f}`, { scale: 0.86, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  const apasa = (f) => { if (f in comanda) { atins(f); salta(f); comanda[f](); } else ({ start: apasaStart, frana: franaScurta, pedala: gazScurt, roteste: rotesteSingur, schimba: altaMasina, vopsea: alegeVopsea, motor: apasaMotorul, repara: () => rep.at.singur() }[f] ?? (() => schimba(f)))(); };

  function apasaMotorul() { if (rep) return; atins('motor'); vreaMare = vreaMare ? 0 : MARE_STA; if (vreaMare) sunet.sus(); else sunet.jos(); }
  const rotesteSingur = () => { atins('roteste'); acasa = false; gsap.to(rot, { x: rot.x + 2 * Math.PI, duration: 3, ease: 'sine.inOut' }); };
  const rotire = {
    incepe(q) { gsap.killTweensOf(rot); rotEu = true; acasa = false; rot0 = rot.x; qx = q.x; rot.v = 0; },
    misca(q) { atins('roteste'); rot.x = rot0 - (q.x - qx) * 0.0085; },
    lasa() { rotEu = false; },
  };
  let y0 = 0, t0 = 0, q0 = null;
  const mereu = () => true;
  gest(svg, $('#b-start'), { activ: mereu, atinge: apasaStart });
  gest(svg, $('#b-pedala'), {
    activ: mereu,
    incepe(q) { y0 = q.y; t0 = timpul; atins('pedala'); calca(null); },
    misca(q) { tras = Math.max(0.05, Math.min(1, 0.55 + (q.y - y0) / 110)); },
    atinge() { if (timpul - t0 < 0.28) gazScurt(); else ridica(); },
    lasa: ridica,
  });
  gest(svg, $('#b-frana'), { activ: mereu, incepe() { t0 = timpul; calcaFrana(); }, atinge() { if (timpul - t0 < 0.28) franaScurta(); else lasaFrana(); }, lasa: lasaFrana });
  gest(svg, $('#b-caroserie'), { activ: mereu, ...rotire, atinge() { rotEu = false; apasa('claxon'); } });
  gest(svg, $('#b-roteste'), { activ: mereu, ...rotire, atinge() { rotEu = false; } });
  gest(svg, el['b-repara'], { activ: () => rep?.faza === 'lucru', incepe(q) { atins('repara'); rep.at.incepe(q); }, misca: (q) => rep.at.misca(q), atinge: () => rep.at.atinge(), lasa: () => rep?.at?.lasa() });
  gest(svg, $('#b-motor'), { activ: mereu, atinge: apasaMotorul });
  const treaptaDe = (q) => TREPTE[Math.max(0, Math.min(3, Math.round((q.y - MANETA.y) / PAS)))];
  gest(svg, $('#b-maneta'), { activ: mereu, incepe(q) { q0 = q; }, misca(q) { schimba(treaptaDe(q)); }, atinge() { schimba(treaptaDe(q0)); } });
  for (const [f] of BUTOANE) gest(svg, $(`#b-${f}`), { activ: mereu, atinge: () => apasa(f) });
  gest(svg, $('#b-vopsea'), { activ: mereu, atinge: alegeVopsea });
  gest(svg, $('#b-schimba'), { activ: mereu, atinge: () => altaMasina() });
  // Celelalte mașini vin pe rând, în liniște, ca jocul să pornească repede; dacă una nu vine (fără internet), rămâne cea de acum.
  const adu = (i) => incarcaMasinile([MASINI[i % MASINI.length].fel]);
  let vine = false, inchis = false;
  function altaMasina() {
    if (alim || rep || vine) return;
    vine = true;
    adu(nr + 1).then(() => { if (!inchis) punAlta(); }).catch((e) => console.warn('Mașina nu se încarcă:', e)).finally(() => { vine = false; });
  }
  function punAlta() {
    if (alim || rep) return;
    if (seAlege && inchideAlegerea()) gataAles();
    atins('schimba'); salta('schimba'); sunet.sus();
    const mers = m.M.stare === 'pornit';
    ridica(); lasaFrana();
    aduce((nr + 1) % MASINI.length);
    trec = null; semnal = 0; abate.x = abate.v = 0; asteaptaBecul = false; caldura = 0;
    scoateObstacolul(); intoarce();
    adu(nr + 1).catch(() => {});
    if (mers) m.start();
    cadrul = 'tot'; pePrivire = 0; dinainte = 'oprit'; vDinainte = 0;
    salt.y = 0.7; salt.v = 0;
  }

  // ---- alimentarea: mașina se oprește, motorul se stinge, pompa vine, rezervorul se umple ----
  let P = null;
  function alimenteaza(s) {
    if (alim === 'opreste' && m.v === 0) {
      m.M.opreste();
      alim = 'vine';
      P = pompa(d);
      P.g.position.z = car.position.z;
      P.furtun.visible = false;
      scena.add(P.g);
      cadrul = 'tot';
      gsap.from(P.g.position, { y: -2.2, duration: 0.6, ease: 'back.out(1.3)', onComplete() { P.furtun.visible = true; sunet.prinde(); alim = 'curge'; plinCat = 0; } });
    }
    if (alim === 'curge') {
      plinCat += s;
      sunet.bucla('apa', 0.35);
      m.umple(s * 0.34);
      if (m.benzina >= 1 && plinCat > 0.8) {
        alim = 'pleaca';
        sunet.clopot();
        P.furtun.visible = false;
        gsap.to(P.g.position, { y: -2.2, duration: 0.5, delay: 0.3, ease: 'power2.in', onComplete() { scena.remove(P.g); P = null; alim = null; indiciu.asteapta(); } });
      }
    }
  }

  // ---- reparațiile: se vede ce s-a stricat, mașina oprește singură, camera se apropie, iar uneltele apar ----
  let ridicat = 0, moaleCat = 0, caldura = 0, apropiat = 0, vedere = null, aproapeDe = 0; // `caldura`: 0–1, cât de încins e motorul
  const CERE = { pana: 'masina-pana', incins: 'masina-incins', baterie: 'masina-baterie', murdar: 'masina-murdar', bec: 'masina-bec', moale: 'masina-moale', rupta: 'masina-rupta' };
  const ROTI = ['pana', 'moale', 'rupta']; // ce lasă roata din față turtită
  const RAR = 1388; // pixeli pentru un metru aflat la un metru de cameră
  const langaMasina = (x, y, z) => tabla.localToWorld(new T.Vector3(x, y, z));
  function strica(fel) {
    if (rep || alim) return;
    if (seAlege && inchideAlegerea()) gataAles();
    rep = { fel, t: 0, faza: 'merge' };
    if (ceruta()) semnal = 0;
    if (cerut && cerut !== 'masina-cere') gata(cerut);
    if (ROTI.includes(fel)) {
      moale?.curata();
      moale = roataMoale(roti.filter((r) => r.position.z > 0).sort((a, b) => b.position.x - a.position.x)[0]);
      sunet.poc(); sunet.fas();
    } else if (fel === 'murdar') plo.murdareste(); else if (fel === 'bec') { sunet.poc(); sunet.zap(); } else if (fel === 'baterie') { m.M.opreste(); sunet.nuPorneste(); }
  }
  // Unde se uită camera la fiecare: punctul, din ce parte (`a`, 0 = din lateral), de sus (`e`), de la câți metri și unde pe ecran cade punctul.
  const VEDERI = {
    pana() { return { p: new T.Vector3(car.position.x + rep.roata.x, rep.roata.y, car.position.z + rep.roata.z), a: 0.2, e: 0.16, d: 3.3, x: 430, y: 330 }; },
    murdar() { const [[x0, y0], [x1, y1]] = d.parbriz; return { p: langaMasina((x0 + x1) / 2, (y0 + y1) / 2, 0), a: 1.12, e: 0.42, d: 2.5 + d.parbriz[2] * 1.4, x: 480, y: 330 }; },
    bec() { return { p: langaMasina(...d.far), a: 0.95, e: 0.12, d: 2.7, x: 430, y: 330 }; },
  };
  const umfla = (at, ventil) => {
    const p = at.unealta(at.FACE.pompa(), { x: 800, y: 350 }), f = at.cablu(MAT.cauciuc, () => ({ x: p.x - 18, y: p.y + 70 }), () => L.peEcran(ventil), 60);
    at.adauga(() => { f.cadru(); f.o.visible = p.g.visible && p.s > 0.5; });
    return at.pompeaza(p, 5, (cat) => { rep.umplu = cat; });
  };
  const ATELIER = {
    // Numai dezumflată: se umflă la loc.
    moale(at) {
      const w = rep.roata, ventil = new T.Vector3(car.position.x + w.x + w.raza * 0.5, w.y - w.raza * 0.3, car.position.z + w.fata);
      return [() => umfla(at, ventil)];
    },
    // Ruptă: ridicată pe cric, scoasă, alta în loc, strânsă cu cheia; mașina coboară la plecare.
    rupta(at) {
      const g = moale, nod = g.nod, butuc = () => nod.getWorldPosition(new T.Vector3()), la = () => L.peEcran(butuc());
      const copia = () => { const a = la(), b = L.peEcran(butuc().add(new T.Vector3(0, g.raza, 0))); return roataUnealta(nod, ochi, Math.hypot(a.x - b.x, a.y - b.y)); };
      // Cricul stă pe asfalt, sub prag, în spatele roții, și urcă odată cu mașina până la plecare.
      const langa = (y) => { const b = butuc(); return L.peEcran(new T.Vector3(b.x - g.raza * 1.45, y, car.position.z + g.lateral)); };
      const cric = () => {
        const sol = langa(0), prag = sol.y - langa(g.raza * 0.62).y, urca = sol.y - langa(0.1).y, u = at.unealta(at.FACE.cric(), { x: Math.max(150, sol.x), y: sol.y });
        const pune = () => u.o.inalt((prag + urca * ridicat) / 347);
        pune(); at.adauga(pune);
        return at.pompeaza(u, 4, (cat) => { rep.sus = cat; });
      };
      return [
        cric,
        () => { const veche = at.unealta(copia(), la(), { apare: false }); rep.umplu = 1; moaleCat = 0; g.pune(0); nod.visible = false; return at.duce([{ u: veche, spre: { x: la().x + 260, y: la().y + 60 }, scos() { sunet.scartie(); } }]); },
        () => { g.curata(); nod.visible = false; const noua = at.unealta(copia(), { x: 830, y: 390 }); return at.duce([{ u: noua, la, facut() { nod.visible = true; at.ascunde(); sunet.prinde(); } }]); },
        () => at.pompeaza(at.unealta(at.FACE.cheie(), la()), 3, () => sunet.clic(), { invarte: true }),
      ];
    },
    pana(at) {
      const gol = moale, w = rep.roata, u = 0.5, gaura = new T.Vector3(car.position.x + w.x + w.raza * 0.83 * Math.cos(u), w.y + w.raza * 0.83 * Math.sin(u), car.position.z + w.fata), ventil = new T.Vector3(car.position.x + w.x + w.raza * 0.5, w.y - w.raza * 0.3, car.position.z + w.fata), la = () => L.peEcran(gaura), cui = at.unealta(at.FACE.cui(), la());
      return [
        () => at.duce([{ u: cui, spre: { x: la().x + 210, y: la().y - 120 }, scos() { sunet.fas(); } }]),
        () => at.duce([{ u: at.unealta(at.FACE.petic(), { x: 790, y: 330 }), la, facut() { sunet.prinde(); gol.lipeste(gaura); at.ascunde(); } }]),
        () => umfla(at, ventil),
      ];
    },
    murdar(at) {
      const v = new T.Vector3(), pete = () => plo.pete.map((q) => { const e = L.peEcran(tabla.localToWorld(v.copy(q.p))); return Object.defineProperty({ x: e.x, y: e.y, q }, 'cat', { get: () => q.cat }); });
      let l = pete();
      const [, [x1, y1]] = d.parbriz, sus = L.peEcran(langaMasina(x1, y1, 0));
      return [
        () => at.freaca(at.unealta(at.FACE.burete(), { x: 820, y: 400 }), () => l, (p, cat) => { p.q.cat = Math.max(0, p.q.cat - cat); if (p.q.cat < 0.05) { p.q.cat = 0; p.q.spuma = 1; } plo.arataNoroiul(); }),
        () => at.toarna(at.unealta(at.FACE.stropitoare(), { x: 820, y: 300 }), () => sus, { secunde: 2.4, material: at.APA, gros: 0.03, jos: () => 40, lucru(cat) { plo.pete.forEach((q, i) => { q.spuma = Math.max(0, Math.min(1, 1.25 - cat * 1.25 - (l[i].y - sus.y) * -0.0012)); }); if (cat >= 1) plo.pete.forEach((q) => { q.spuma = 0; }); plo.arataNoroiul(); } }),
      ];
    },
    bec(at) {
      const p = langaMasina(...d.far), la = () => L.peEcran(p), vechi = at.unealta(at.FACE.becArs(), la());
      return [
        () => at.duce([{ u: vechi, spre: { x: la().x + 170, y: la().y + 120 }, scos() { sunet.scartie(); } }]),
        () => at.duce([{ u: at.unealta(at.FACE.becNou(), { x: 860, y: 450 }), la, facut() { rep.bun = true; at.pleaca(); sunet.clic(); sunet.clopot(); } }]),
      ];
    },
    baterie(at) {
      const slaba = at.unealta(at.FACE.baterie(false), { x: 370, y: 400 }), plina = at.unealta(at.FACE.baterie(true), { x: 800, y: 400 }), born = (b, k) => ({ x: b.x + k * 76, y: b.y - 112 });
      const clesti = [[MAT.rosu, -1, { x: 560, y: 210 }], [MAT.negru, 1, { x: 640, y: 300 }]].map(([mt, k, acasa]) => { const u = at.unealta(at.FACE.cleste(mt), acasa, { z: 0.03 }), c = at.cablu(mt, () => born(plina, k), () => ({ x: u.x, y: u.y - 30 }), k < 0 ? -40 : 40); at.adauga(() => c.cadru()); return { u, la: () => born(slaba, k), facut() { sunet.prinde(); } }; });
      return [() => at.duce(clesti, { gresit: () => { sunet.zap(); gsap.fromTo(slaba, { x: 362 }, { x: 370, duration: 0.4, ease: 'elastic.out(2, .2)', onUpdate: slaba.pune }); } }), () => { slaba.o.verde(); sunet.zap(); rep.incarcata = true; return { gata: true, cadru() {} }; }];
    },
    incins(at) {
      const b = new T.Box3().setFromObject(mot.g), mijloc = b.getCenter(new T.Vector3()), sus = new T.Vector3(0, 1, 0).transformDirection(sprijin.matrixWorld), raza = new T.Raycaster(mijloc.clone().addScaledVector(sus, 2), sus.clone().negate()), gura = sprijin.worldToLocal(raza.intersectObject(mot.g, true)[0]?.point.clone() ?? mijloc), eAer = felMotor === 'boxer', gatul = eAer ? 0.62 : 0.2, gat = grup3(gura, gatul), la = () => L.peEcran(sprijin.localToWorld(gura.clone().add(new T.Vector3(0, gatul, 0))));
      rep.gat = gat; sprijin.add(gat);
      const capac = at.unealta(at.FACE.capac(), la());
      return [
        () => at.duce([{ u: capac, spre: { x: 730, y: 190 }, ramane: true, scos() { sunet.fas(); } }]),
        () => at.toarna(at.unealta(eAer ? at.FACE.bidon() : at.FACE.stropitoare(), { x: 820, y: 330 }), la, { secunde: 3.6, material: eAer ? at.ULEI : at.APA, jos: () => 12, lucru(_, s) { caldura = Math.max(0, caldura - s / 3.4); } }),
        () => { capac.acasa = { x: capac.x, y: capac.y }; const spre = { u: capac, la, facut() { sunet.scartie(); } }; return at.duce([spre]); },
      ];
    },
  };
  const grup3 = (p, l) => { const o = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, l + 0.1, 24), MAT.crom); o.position.copy(p).add(new T.Vector3(0, l / 2 - 0.07, 0)); return o; };
  function repara(s) {
    if (caldura && !rep) caldura = Math.max(0, caldura - s * 0.3);
    if (!rep) return;
    rep.t += s;
    // Întâi se simte că nu mai merge bine, apoi mașina oprește singură.
    // Dacă trece pe cealaltă bandă, termină întâi.
    if (rep.faza === 'merge' && rep.t > ({ pana: 1.5, moale: 1.5, incins: 1.2 }[rep.fel] ?? 0.7) && (!trec || m.v < 300 || rep.t > 5)) { rep.faza = 'opreste'; ridica(); lasaFrana(); if (m.vrea !== 'P') m.schimba('P'); indiciu.opreste(); }
    if (rep.faza === 'opreste' && m.v === 0 && !trec) {
      rep.faza = 'apropie'; rep.t = 0;
      intoarce(); cadrul = 'tot'; pePrivire = 0;
      if (rep.fel === 'incins') { m.M.opreste(); vreaMare = 1e9; } else vreaMare = 0;
      if (moale && ROTI.includes(rep.fel)) { const r = moale.nod.position; rep.roata = { x: r.x, y: moale.raza, z: r.z, raza: moale.raza, fata: moale.lateral }; }
      // Tăietura se pune abia acum, cu roata oprită: mereu în același loc, la vedere.
      if (rep.fel === 'rupta') { const n = moale.nod.getWorldPosition(new T.Vector3()); moale.taie(n.add(new T.Vector3(moale.raza * 0.82 * Math.cos(0.5), moale.raza * 0.82 * Math.sin(0.5), moale.lateral - moale.nod.position.z + 0.02))); }
      vedere = VEDERI[ROTI.includes(rep.fel) ? 'pana' : rep.fel]?.() ?? null; aproapeDe = 1;
    }
    if (rep.faza === 'apropie' && rep.t > 1.7) {
      rep.faza = 'lucru';
      rep.at = creeazaAtelierul({ L, masa });
      const pasi = ATELIER[rep.fel](rep.at);
      rep.at.porneste(pasi, reparat);
      el['b-repara'].style.display = '';
      cere(CERE[rep.fel], true);
    }
    if (rep.faza === 'lucru') { const i = rep.at.pas; rep.at.cadru(s, timpul); if (rep?.at && rep.at.pas !== i) indiciu.asteapta(); }
    if (ROTI.includes(rep.fel)) { const vrea = rep.umplu === undefined ? 1 : 1 - rep.umplu; moaleCat += (vrea - moaleCat) * Math.min(1, s * (rep.umplu === undefined ? 3 : 8)); moale.pune(moaleCat); }
    if (rep.faza === 'start' && m.M.stare === 'pornit') incheie();
    if (rep.faza === 'pleaca' && rep.t > 1.1) { rep.at.scoate(); rep.gat?.removeFromParent(); if (ROTI.includes(rep.fel)) { moaleCat = 0; moale.scoate(); } rep = null; indiciu.asteapta(); }
  }
  function reparat() {
    el['b-repara'].style.display = 'none';
    gata(CERE[rep.fel]);
    if (rep.fel === 'baterie') { rep.faza = 'start'; indiciu.asteapta(); return; }
    incheie();
  }
  function incheie() { rep.faza = 'pleaca'; rep.t = 0; aproapeDe = 0; vreaMare = 0; rep.at.pleaca(); sunet.bravo(); }
  // Aburul iese de unde e motorul: din față sau, la Porsche, din spate.
  let aburit = 0;
  function abur(s) {
    const cat = Math.max(caldura, 0);
    el.grade.style.display = rep?.fel === 'incins' && rep.faza === 'lucru' ? '' : 'none';
    if (el.grade.style.display === '') { const h = 20 + 140 * cat, c = cat > 0.6 ? '#e0331c' : cat > 0.3 ? '#f0932b' : '#2f86d8'; el.grade.setAttribute('transform', 'translate(612 330)'); el['grade-sus'].setAttribute('y', 78 - h); el['grade-sus'].setAttribute('height', h + 10); el['grade-sus'].setAttribute('fill', c); el.grade.lastElementChild.setAttribute('fill', c); }
    for (aburit += cat > 0.25 ? s * 16 * cat : 0; aburit > 1; aburit--) fum.pune(langaMasina(d.motor[0], d.motor[1] + 0.18, (Math.random() - 0.5) * 0.7), { cat: 1, raza: 0.12, marime: 0.7, culoare: '#f4f7f8', tare: 0.6, sus: 1.1, iute: 0.12, durata: 1.3, spre: spre.set(-m.v * PE_SECUNDA * 0.3, 0.3, 0) });
  }

  function sunete(nVechi) {
    const M = m.M;
    if (M.stare === 'demaror') { sunet.bucla('demaror', 0.35 + 0.3 * Math.sin(timpul * 21)); if (M.n > 450 && nVechi <= 450) sunet.pufait(); }
    if (M.stare === 'pornit') sunet.bucla('motor', Math.max(0, Math.min(1, (cut.n - 700) / (LIMITA - 700))), d.ton);
    if (cut.schimbat) sunet.viteza();
    if (M.turbo > 0.12 && pedala > 0.15) sunet.bucla('aspira', M.gaze * 1.1);
    const iute = m.v / LIMITA;
    if (iute > 0.03) sunet.bucla('rulare', iute * 0.7);
    if (m.frana > 0.2 && iute > 0.02) sunet.bucla('placute', m.frana * (0.2 + iute * 0.7));
    if (m.frana > 0.6 && !peFrana && !alim && !rep && iute > 0.45 && !scartait) { sunet.scrasnet(); scartait = true; }
    if (m.frana < 0.1) scartait = false;
    if (vreme.fel === 'ploaie' && !inTunel) sunet.bucla('apa', 0.02);
    if (girofar > 0) sunet.bucla('sirena', 0.5 + 0.5 * Math.sin(timpul * 4));
  }
  const loc = new T.Vector3(), spre = new T.Vector3();
  function camera(s) {
    if (pePrivire > 0 && (pePrivire -= s) <= 0) cadrul = m.vrea === 'R' ? 'spate' : 'tot';
    // Cât e ceva de rezolvat în față, camera se întoarce să se vadă.
    const inFata = ob && !!ob.loc && m.vrea === 'D' && ob.x < 45 && (ob.fuge ? ob.t < 2.5 : ob.x > (ob.cum === 'ocoleste' ? -ob.lung - lungime() - 2 : 0));
    const subBolta = ob?.fel === 'tunel' && ob.x < 16 && ob.x > -ob.lung - lungime() - 9;
    if (subBolta && !ob.vazut) { ob.vazut = true; intoarce(); vreaMare = 0; }
    if (inFata && !ob.vazut) { ob.vazut = true; intoarce(); vreaMare = 0; }
    // Când pleacă, trece în spatele mașinii; se întoarce din lateral după ce s-a oprit de tot.
    const merge = m.treapta === 'D' && (inMers ? m.v > 60 : m.v > 150 && pedala > 0.2);
    opritDe = merge ? 0 : opritDe + s;
    if (merge ? !inMers : inMers && opritDe > 0.7) inMers = merge;
    // Camera rămâne în spate cât e în D, și oprită: lateral doar în P, R sau N, la pompă și la reparat.
    const spate = m.treapta === 'D' && m.M.stare === 'pornit' && (dinSpate || merge);
    if (spate !== dinSpate) { dinSpate = spate; intoarce(); }
    const c = CADRE[subBolta && dinSpate ? 'tunel' : inFata ? (cutie.max.y > 2 && ob.cum !== 'ocoleste' ? 'pesteCabina' : 'drum') : pePrivire > 0 ? cadrul : dinSpate && cadrul === 'tot' ? 'mers' : cadrul];
    if (acasa && !rotEu) { const la = Math.round(rot.x / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(apropie(rot, la, 3, s) - la) < 0.002) { rot.x = rot.v = 0; acasa = false; } }
    for (const x of Object.keys(k)) apropie(k[x], c[x], 3, s);
    apropie(lung, L0, 4, s);
    apropie(privire, -BANDA * banda * 0.85, 3, s);
    const l = lung.x, dist = k.d.x * l, a = k.a.x + rot.x, dxx = k.dx.x + 0.23 * mare, zg = 0.004 * Math.max(0, cut.n / LIMITA - 0.5) * l;
    tinta.set(k.x.x * l - Math.cos(a) * dxx * l, 0.62 + k.jos.x * l, Math.sin(a) * dxx * l + privire.x);
    ochi.position.set(tinta.x + dist * Math.sin(a) + zg * Math.sin(timpul * 71), tinta.y + k.h.x * l + zg * Math.sin(timpul * 83), tinta.z + dist * Math.cos(a));
    // La vale, drumul din spate e mai sus decât mașina: camera nu intră în pământ.
    ochi.position.y = Math.max(ochi.position.y, cale.fata(m.drum, ochi.position.x).y + 1.1);
    // La reparat, camera se apropie de locul stricat și stă nemișcată.
    apropiat += (aproapeDe - apropiat) * Math.min(1, s * 4.5);
    if (apropiat < 0.002) apropiat = 0;
    if (aproapeDe && apropiat > 0.998) apropiat = 1;
    if (vedere && apropiat) {
      const { p, a: a2, e, d: dist2, x, y } = vedere, dr = ((566.5 - x) * dist2) / RAR, su = ((y - 372) * dist2) / RAR, dir = spre.set(Math.sin(a2) * Math.cos(e), Math.sin(e), Math.cos(a2) * Math.cos(e)), t2 = new T.Vector3(p.x + Math.cos(a2) * dr - Math.sin(e) * Math.sin(a2) * su, p.y + Math.cos(e) * su, p.z - Math.sin(a2) * dr - Math.sin(e) * Math.cos(a2) * su);
      ochi.position.lerp(dir.multiplyScalar(dist2).add(t2), apropiat);
      tinta.lerp(t2, apropiat);
    }
    if (ob?.o.movila) ob.o.movila.visible = ochi.position.x < ob.o.g.position.x - 0.3 || ochi.position.x > ob.o.g.position.x + ob.lung + 0.3;
  }

  const punct = (x, y, z) => L.peEcran(tabla.localToWorld(loc.set(x, y, z)));
  function asaza() {
    for (const n of ['start', 'frana', 'pedala']) { puncte[n] = L.peEcran(new T.Vector3(...(BORD[n]), Z).applyMatrix4(masa.matrixWorld)); $(`#b-${n}`).setAttribute('transform', `translate(${puncte[n].x} ${puncte[n].y})`); }
    for (const [f, x, y] of BUTOANE) puncte[f] = { x, y };
    puncte.schimba = SCHIMBA; puncte.vopsea = VOPSEA;
    puncte.motor = MOTOARE.sase.mic;
  }
  // Un buton e mic și șters cât nu e nevoie de el; altfel crește și bate până e apăsat. Pornit = galben. Raza motorului și zona claxonului urmează mașina.
  const marimi = {}, fete = {};
  function apareSemnul(f, vrea, rezolvat, pornit, e, x, y, s) {
    marimi[f] = Math.max(0, (marimi[f] ?? 0) + ((vrea ? 1 : 0) - (marimi[f] ?? 0)) * Math.min(1, s * 9));
    const k = marimi[f];
    e.setAttribute('opacity', pornit || SAGETI.includes(f) ? 1 : 0.8 + 0.2 * k);
    const cat = (SAGETI.includes(f) ? 1 : MIC) + 0.3 * k + (rezolvat ? 0 : 0.07 * k * Math.sin(timpul * 6));
    e.setAttribute('transform', `translate(${x} ${y}) scale(${cat})`);
    e.querySelector('.atins').setAttribute('transform', `scale(${1 / cat})`); // zona de atins rămâne la fel de mare
    if (fete[f] !== pornit) { fete[f] = pornit; e.querySelector('.fata').setAttribute('fill', pornit ? '#ffd54a' : '#fff'); }
  }
  function semnele(s) {
    const aproape = cadrul === 'parbriz' || Math.cos(rot.x) < 0.6 ? 0 : 1, claxon = ob?.cum === 'claxon' && !ob.fuge && ob.x < 30 && ob.x > 0, ocol = ['ocoleste', 'fereste'].includes(ob?.cum) && ob.banda === (trec?.din ?? banda) && ob.x < 70 && ob.x > 0;
    const vrea = { buson: m.benzina < 0.25 || !!alim, sterge: vreme.fel === 'ploaie', far: vreme.fel === 'noapte' || laTunel(), stanga: ocol && !ob.banda, dreapta: ocol && !!ob.banda, claxon };
    const rezolvat = { buson: !!alim, sterge: sterg, far: farul, stanga: !!trec, dreapta: !!trec, claxon: false }, pornit = { sterge: sterg, far: farul, stanga: aprins && semnal < 0, dreapta: aprins && semnal > 0 };
    for (const f of SAGETI) el[`s-${f}`].style.display = rep && rep.faza !== 'merge' ? 'none' : ''; // la reparat, ar sta peste unelte
    for (const [f, x, y] of BUTOANE) apareSemnul(f, vrea[f], rezolvat[f], !!pornit[f], el[`s-${f}`], x, y, s);
    vesteste();
    // Cât motorul e mare, o rază ușoară arată de unde vine.
    el.raza.style.display = mare > 0.05 && aproape ? '' : 'none';
    if (mare > 0.05 && aproape) {
      const mo = punct(d.motor[0], d.motor[1], cutie.max.z * 0.6), { x, y } = MOTOARE[felMotor].mare, u = Math.atan2(mo.y - y, mo.x - x), p = (k) => `${x + 190 * Math.cos(u + k)} ${y + 190 * Math.sin(u + k)}`;
      el.raza.setAttribute('d', `M${p(-0.75)}L${mo.x} ${mo.y}L${p(0.75)}Z`);
      el.raza.setAttribute('opacity', mare);
    }
    const colturi = [cutie.min.x, cutie.max.x].flatMap((x) => [cutie.min.z, cutie.max.z].flatMap((z) => [0.1, cutie.max.y].map((y) => ({ ...punct(x, y, z) }))));
    const xs = colturi.map((q) => q.x), ys0 = colturi.map((q) => q.y), x0 = Math.max(110, Math.min(...xs)), x1 = Math.max(x0 + 1, Math.min(1015, Math.max(...xs))), y1 = Math.min(545, Math.max(...ys0) + 6), ys = Math.min(y1 - 1, Math.max(120, Math.min(...ys0)));
    el['b-caroserie'].setAttribute('d', `M${x0} ${ys}H${x1}V${y1}H${x0}Z`);
    const i = TREPTE.indexOf(m.treapta === m.vrea ? m.vrea : m.treapta);
    if (i !== treaptaArat) { treaptaArat = i; gsap.to(cap, { y: i * PAS_TREAPTA, duration: 0.2, ease: 'power2.out' }); svg.querySelectorAll('.treapta').forEach((t, j) => t.setAttribute('color', j === i ? '#ffb52e' : '#aab4b8')); }
    el.nivel.setAttribute('stroke-dasharray', `${(m.benzina * 100).toFixed(1)} 200`);
    el.nivel.setAttribute('stroke', m.benzina > 0.2 ? '#35a853' : Math.sin(timpul * 7) > 0 ? '#e0331c' : '#ff9a7a');
  }

  // Trebuie frânat acum? Se arată pe pedală cât mașina merge mai repede decât ar trebui pentru ce urmează.
  const deFranat = () => !!ob && !rep && m.treapta === 'D' && ob.x > -ob.lung * 0.6 && (ob.deAproape ||= ob.x - (ob.loc ?? 0) < franeazaDe(m.v * PE_SECUNDA, ob.bine)) && ((m.vaca !== null && m.v * PE_SECUNDA > 3) || (ob.bine && m.v * PE_SECUNDA > ob.bine + 1));
  const laTunel = () => ob?.fel === 'tunel' && ob.x < 70 && ob.x > -ob.lung;
  let vestit = null;
  // Vestirea: indicatorul mare din dreapta, care crește cât ne apropiem, și cel de pe margine.
  function vesteste() {
    // Unde e de frânat, indicatorul mare vine odată cu cercul de pe frână: cine apasă atunci ajunge lângă obstacol. Din timp, rămâne cel de pe margine.
    const franat = !!(ob?.loc || ob?.bine), aproape = !franat || (deFranat(), !!ob.deAproape);
    const se = !!ob?.semn && aproape && ob.x < ANUNT && ob.x > (franat ? (ob.loc ?? 0) + 4 : 22) && !ob.liber && m.treapta === 'D' && !alim && !rep;
    if (se && vestit !== ob) { vestit = ob; el.vestire.innerHTML = indicator(ob.semn, ob.spre); sunet.clopot(); }
    el.vestire.style.display = se ? '' : 'none';
    if (se) { const u = 1 - ob.x / ANUNT; el.vestire.setAttribute('transform', `translate(985 ${220 + 12 * u}) scale(${0.72 + 0.5 * u + (deFranat() ? 0.04 * Math.sin(timpul * 9) : 0)})`); }
    const cere2 = deFranat() && !peFrana;
    el['cere-frana'].setAttribute('opacity', cere2 ? 0.55 + 0.4 * Math.sin(timpul * 9) : 0);
    if (cere2) { el['cere-frana'].setAttribute('cx', puncte.frana.x); el['cere-frana'].setAttribute('cy', puncte.frana.y); }
  }
  // Cerința de frânat dispare când a încetinit.
  const incetinit = () => { if (cerut === 'masina-frana' && !deFranat()) gata('masina-frana'); };
  const bucuros = () => { if (ob.singur && !ob.iute && !ob.laudat) { ob.laudat = true; sunet.bravo(); } };

  // Obstacolul vine spre mașină cu drumul; fiecare fel se rezolvă altfel.
  function drumulCuObstacole(s, dx) {
    const L = lungime();
    if (!ob) { if (pana.la - m.drum <= SE_VEDE) aparObstacol(pana); else if (pana.la - m.drum > SE_VEDE + 150) planifica(); }
    if (ob) {
      ob.x -= dx;
      const { o } = ob, g = o.g, iute = m.v * PE_SECUNDA;
      let z = ob.cum === 'fereste' || ob.cum === 'claxon' || ob.cum === 'ocoleste' || ob.fel === 'balta' ? -BANDA * ob.banda : 0, sus = 0, intors = 0;
      if (peFrana && ob.x < ANUNT && ob.x > 0) ob.singur = true;
      if (ob.x < ANUNT && ob.x > 0 && deFranat() && !spusa.has('masina-frana')) cere('masina-frana');
      if (m.v === 0 && ob.loc && ob.x < ANUNT / 2) bucuros();
      if (ob.cum === 'claxon' && ob.fuge) {
        ob.t += s; z -= ob.t * 4.6; sus = 0.12 * Math.abs(Math.sin(ob.t * 9));
        intors = ob.fel === 'rate' ? 0 : -Math.PI / 2;
        if (ob.t > 4.5) { scoateObstacolul(); return; }
      }
      if (ob.fel === 'semafor' && !ob.liber && ob.x < ob.loc + 5 && (ob.t += s) > 3) { elibereaza(null); sunet.clopot(); }
      if (ob.fel === 'urs' && ob.x < 17) { ob.cat = Math.min(1, ob.cat + s / 5); if (ob.cat > 0.93 && !ob.liber) elibereaza(null); }
      if (ob.cum === 'fereste') feresteTe(iute);
      if (ob.defect === 'incins' && ob.x < -ob.lung * 0.35) { caldura = Math.min(1, caldura + s / 2.5); if (ob.x < -ob.lung) { delete ob.defect; caldura = 1; strica('incins'); } }
      if ((ob.defect === 'moale' || ob.defect === 'rupta') && ob.x < -ob.lung - 1) { const f = ob.defect; delete ob.defect; strica(f); }
      if (ob.defect === 'baterie' && m.v === 0 && ob.t > 1.4 && m.M.stare === 'pornit' && m.benzina > 0.02) { delete ob.defect; strica('baterie'); }
      if (ob.fel === 'tren') treceTrenul(s);
      if (ob.cum === 'peste' || ob.cum === 'incet') trecePeste(s, iute);
      if (ob.fel === 'tunel') {
        inTunel = ob.x < 1 && ob.x > -ob.lung - L * 0.5;
        if (inTunel && farul) treaz += s; else if (!inTunel) treaz = 0;
        if (laTunel() && !farul && !ob.cerut) { ob.cerut = true; cere('masina-tunel', true); }
        if (ob.x < -ob.lung - L * 0.5 && !ob.iesit) { ob.iesit = true; gata('masina-tunel'); if (vreme.fel !== 'noapte') farul = false; }
      }
      // Trecut de mașină, semaforul ar ajunge între ea și cameră: se strânge.
      if (ob.fel === 'semafor') g.scale.setScalar(Math.max(0.001, Math.min(1, 1 + (ob.x + L * 0.8) / 2)));
      const x = nas() + ob.x;
      drum.aseaza(g, x, z, sus, intors);
      if (o.sageti) { // indicatoarele curbei stau pe drumul curb, deci fiecare la locul lui
        g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
        o.sageti.forEach((q, i) => { drum.aseaza(q, x + 14 + i * 7, ob.spre < 0 ? 3 : -7.2); const k = ob.spre < 0 ? Math.max(0.001, Math.min(1, (q.position.x + 3) / 3)) : 1; q.scale.set(k, k, -ob.spre * k); // cele de lângă cameră se strâng
        });
      }
      o.pas(timpul, ob.fuge, ob.liber, ob.cat, ob.fel === 'tunel' ? treaz : ob.fel === 'pod' ? (ob.iute ? 1 : Math.min(0.12, iute * 0.012)) : ob.jos, ob.x + nas());
      stalp.visible = !!ob.semn && ob.x - SEMN > -40;
      if (stalp.visible) { drum.aseaza(stalp, x - SEMN, 2.9); stalp.scale.setScalar(Math.max(0.001, Math.min(1, (x - SEMN + 4) / 3))); } // lângă cameră se strânge, altfel îi trece prin față
      if (sta() && ob.cum !== 'asteapta' && cerut !== cerinta()) cere(cerinta(), true);
      if (ob.x < -34 - L - ob.lung || ob.x > SE_VEDE + 30) scoateObstacolul();
    }
    incetinit();
    asazaMasina(s, dx);
  }
  // Cuiele și noroiul: ocolite, un „bravo”; călcate, roata se dezumflă sau geamul se murdărește.
  function feresteTe(iute) {
    if (ob.banda === banda && !trec && ob.x < 75 && ob.x > 6 && cerut !== 'masina-cuie') cere('masina-cuie');
    const x = ob.x + ob.lung * 0.5;
    if (x > 0 || ob.trecut) return;
    ob.trecut = true; m.incet = null; gata('masina-cuie');
    if (Math.abs(car.position.z + BANDA * ob.banda) > 1.7) { sunet.bravo(); return; }
    if (ob.fel === 'noroi') { sunet.pleosc(); for (let i = 0; i < 4; i++) arunca(nas() - 0.4 * i, '#5b3d24', 5, Math.max(9, iute)); }
    strica(ob.fel === 'cuie' ? 'pana' : 'murdar');
  }
  // Barierele coboară din timp; trenul vine când mașina a ajuns aproape.
  function treceTrenul(s) {
    const spre = ob.x < 70 && !ob.liber ? 1 : 0;
    ob.jos += Math.max(-s / 1.1, Math.min(s / 1.6, spre - ob.jos));
    if (spre && ob.jos < 1 || ob.cat > 0 && ob.cat < 1) { ob.t += s; if (ob.t > 0.7) { ob.t = 0; sunet.clopot(); } }
    if (ob.x < 26 && ob.cat < 1) {
      if (!ob.cat) sunet.tren();
      ob.cat = Math.min(1, ob.cat + s / 6.5);
      if (ob.cat > 0.3 && !ob.suna) { ob.suna = true; sunet.treceTren(); }
      if (ob.cat > 0.82 && !ob.liber) elibereaza(null);
    }
  }
  const hop = (cat) => { if (salt.y <= 0) { salt.v = cat; salt.y = 0.001; } };
  // Fiecare punte simte pragul, groapa sau balta la rândul ei. Luate prea repede: mașina sare, zboară pietre, scârțâie; apoi merge mai departe.
  let denivelare = [0, 0];
  function trecePeste(s, iute) {
    const osii = [Math.max(...roti.map((q) => q.position.x)), Math.min(...roti.map((q) => q.position.x))], la = (x) => x - nas() - ob.x, preaIute = ob.bine && iute > ob.bine * 1.2, u = la(0) / ob.lung;
    denivelare = [0, 0];
    if (ob.fel === 'prag') denivelare = osii.map((x) => 0.11 * Math.exp(-(((la(x) - 0.35) / 0.4) ** 2)));
    if (ob.fel === 'groapa') denivelare = osii.map((x) => -GROPI.reduce((t, [g]) => t + 0.075 * Math.exp(-(((la(x) - g) / 0.36) ** 2)), 0));
    if (ob.fel === 'pietris') denivelare = osii.map((x) => (la(x) > 0 && la(x) < ob.lung ? 0.018 * Math.sin(la(x) * 7) + 0.012 * Math.sin(la(x) * 17) : 0));
    if (ob.x < 0 && ob.x > -ob.lung && preaIute && ob.fel !== 'curba' && ob.fel !== 'deal') ob.iute = true;
    osii.forEach((x, i) => {
      const p = la(x), inauntru = p > 0 && p < ob.lung;
      if (inauntru && !ob.ude.has(i)) {
        ob.ude.add(i);
        if (ob.fel === 'balta') sunet.pleosc(); else if (ob.fel === 'prag') { sunet.buf(); if (preaIute) { hop(2.6); sunet.boing(); } } else if (ob.fel === 'pod') sunet.lemn();
      }
      if (ob.fel === 'groapa') GROPI.forEach(([g], j) => { const id = `${i}${j}`; if (p > g && p < g + 1 && !ob.ude.has(id)) { ob.ude.add(id); sunet.buf(); if (preaIute) { hop(1.7); if (j % 2) sunet.boing(); arunca(x, '#8a7a62', 5, iute); } } });
      if (!inauntru || iute < 1) return;
      if (ob.fel === 'balta') { const tare = Math.min(1, iute / 15); for (const zr of [1, -1]) fum.pune(loc.set(x, car.position.y + 0.1, car.position.z + zr * cutie.max.z), { cat: 2, raza: 0.16, marime: 0.32 + 0.35 * tare, culoare: '#cfe6f2', tare: 0.75, sus: 1 + 2.4 * tare, iute: 0.7, durata: 0.55, spre: spre.set(-1, 0, zr * (0.8 + 2 * tare)) }); }
      if (ob.fel === 'pietris' && Math.random() < s * iute * (preaIute ? 4 : 0.8)) { arunca(x, preaIute ? '#7d6a50' : '#a3937c', preaIute ? 4 : 1, iute); if (preaIute) sunet.poc(); }
      if (ob.fel === 'pod' && preaIute && Math.random() < s * 9) sunet.lemn();
    });
    if (ob.fel === 'curba') {
      // Forța din curbă: mașina se apleacă; prea repede, îi fug roțile spre marginea din afară, apoi revine.
      const k = cale.curbura(m.drum) * iute * iute;
      if (Math.abs(k) > 3.4 && !ob.iute) { ob.iute = true; sunet.scrasnet(); }
      if (ob.iute && Math.abs(k) > 2) for (const r of roti) if (Math.random() < s * 6) fum.pune(r.getWorldPosition(loc).setY(car.position.y + 0.08), { cat: 1, raza: 0.1, marime: 0.45, culoare: '#cfc6b4', tare: 0.25, sus: 0.6, iute: 0.3, durata: 0.9, spre: spre.set(-iute * 0.3, 0, 0) });
    }
    if (ob.fel === 'deal' && u > 0.5 && !ob.ude.has('varf')) { ob.ude.add('varf'); if (preaIute) { ob.iute = true; hop(3.4); sunet.boing(); } }
    if (m.incet && ob.x < -ob.lung * (ob.fel === 'curba' || ob.fel === 'deal' ? 0.7 : 1) - lungime() * 0.5) { m.incet = null; bucuros(); }
  }
  const arunca = (x, culoare, cat, iute) => { for (const zr of [1, -1]) fum.pune(loc.set(x, car.position.y + 0.08, car.position.z + zr * cutie.max.z * 0.8), { cat, raza: 0.15, marime: 0.2 + 0.02 * iute, culoare, tare: 0.85, sus: 1 + 0.12 * iute, iute: 0.6, durata: 0.6, spre: spre.set(-iute * 0.2, 0, zr * 0.8) }); };
  // Unde stă mașina: pe banda ei, pe panta drumului, sărită sau scoasă puțin din curbă.
  function asazaMasina(s, dx) {
    const iute = m.v * PE_SECUNDA, zi = peBanda(), osii = [Math.max(...roti.map((q) => q.position.x)), Math.min(...roti.map((q) => q.position.x))];
    if (trec) {
      trec.u += Math.max(0, dx) / trec.cat + (rep && rep.faza !== 'merge' && m.v === 0 ? s * 1.2 : 0); // oprită la mijloc, n-ar mai ajunge pe bandă și reparația n-ar începe
      if (trec.u >= 1) { trec = null; semnal = 0; }
    }
    m.panta = cale.panta(m.drum);
    const k = cale.curbura(m.drum) * iute * iute, afara = ob?.fel === 'curba' && ob.iute ? -Math.sign(k) * Math.min(1, Math.max(0, Math.abs(k) - 1.5) / 4) : 0;
    // În stânga e gardul, în dreapta iarba.
    const baza = peBanda(), tinta = Math.max(-4.5, Math.min(2.3, baza + afara * 2.3)) - baza, abDinainte = abate.x;
    apropie(abate, tinta, 3.2, s);
    if (!ob || (ob.cum !== 'incet' && ob.cum !== 'peste')) denivelare = [0, 0];
    if (salt.y > 0) { salt.v -= 9.8 * s; salt.y += salt.v * s; if (salt.y <= 0) { salt.y = 0; if (salt.v < -2.5) { salt.v *= -0.3; salt.y = 0.001; } sunet.buf(); } }
    const [f, sp] = denivelare, z = baza + abate.x;
    ridicat += ((rep && rep.faza !== 'pleaca' ? (rep.sus ?? 0) : 0) - ridicat) * Math.min(1, s * 6); // cât e pe cric
    car.position.set(0, (f + sp) / 2 + salt.y + 0.1 * ridicat, z);
    car.rotation.order = 'YZX';
    car.rotation.set(0, dx > 0.001 ? -Math.atan((peBanda() - zi + (abate.x - abDinainte) * 0.6) / dx) + abate.x * -0.07 : car.rotation.y * Math.exp(-4 * s) * (trec ? 0 : 1) + (trec ? car.rotation.y : 0), Math.atan(m.panta) + Math.atan((f - sp) / (osii[0] - osii[1])) + (salt.y > 0.02 ? salt.v * 0.012 : 0));
    tabla.rotation.x = 0.018 * moaleCat - 0.035 * ridicat + leaganRuliu.pas(s, Math.max(-0.07, Math.min(0.07, -k * 0.009)));
  }
  function treceVremea(s) {
    if (!rep) vreme.pas(s, { merge: m.M.stare === 'pornit' && !alim, sterg, far: farul });
    const acum = vreme.fel;
    if (acum !== vremeDinainte) {
      if (acum === 'zi') { if (vremeDinainte === 'ploaie') dupaPloaie = 14; gata(`masina-${vremeDinainte}`); farul = sterg = false; } else if (acum === 'ploaie' ? !sterg : !farul) cere(acum === 'ploaie' ? 'masina-ploaie' : 'masina-noapte', true);
      vremeDinainte = acum;
    }
    const cer = acum + inTunel; // sub boltă se întunecă, dar la capăt se vede vremea de afară
    if (cer !== cerDinainte) { L.cerul.vreme(acum, cer.endsWith('true') || cerDinainte.endsWith('true') ? 0.6 : 1.6, inTunel); cerDinainte = cer; }
    dupaPloaie = Math.max(0, dupaPloaie - s);
    curcubeu.arata(acum === 'zi' ? Math.min(1, dupaPloaie / 3, (14 - dupaPloaie) / 2) : 0);
  }

  function cadru(_, dt) {
    const s = Math.min(0.05, dt / 1000), M = m.M, nVechi = M.n, drumVechi = m.drum;
    timpul += s;
    tine = tinut ? tine + s : 0;
    const vrea = !tinut ? 0 : tras ?? Math.min(1, 0.4 + tine * 0.45);
    pedala += (vrea - pedala) * Math.min(1, s * (vrea > pedala ? 11 : 15));
    frana += ((peFrana || alim === 'opreste' ? 1 : 0) - frana) * Math.min(1, s * (peFrana ? 7 : 14));
    if (frana < 0.01) frana = 0;
    if (alim) alimenteaza(s);
    repara(s);
    if (asteaptaBecul) { if (vreme.fel !== 'noapte') asteaptaBecul = false; else if (farul && noapte > 0.8 && !trec && (!ob || ob.fel === 'balta')) { asteaptaBecul = false; strica('bec'); } }
    const gaz = alim || (rep && rep.faza !== 'merge') ? 0 : pedala;
    m.pas(s, gaz, frana);
    cut.pas(s, M, m.v, gaz, m.treapta === 'D');
    const dx = m.drum - drumVechi, vx = m.sens * m.v * PE_SECUNDA;
    if (dinainte === 'demaror' && M.stare === 'pornit') { sunet.vruum(); gata('masina-cere'); if (m.vrea === 'P') gsap.delayedCall(0.8, () => { if (!alim && m.vrea === 'P') cere('masina-mergi'); }); }
    if (dinainte !== 'oprit' && M.stare === 'oprit' && M.lipsa) { sunet.nuPorneste(); if (!alim) cere('masina-benzina', true); }
    dinainte = M.stare;

    // Motorul merge exact cât spune pedala.
    u += peEcran(cut.n) * s;
    mot.pune(u, M.stare === 'pornit' ? Math.min(1, 0.25 + M.plin) : M.n > 450 ? 0.5 : 0);
    asazaMotorul(s);
    prins += ((M.stare === 'demaror' ? 1 : 0) - prins) * Math.min(1, s * 18);
    mot.demaror(prins, -u * 7 * (Math.PI / 180));
    palete += s * (M.n > 0 ? 2 + 26 * M.turbo : 0);
    mot.turbina(palete, Math.min(1, M.turbo * 1.6));
    fierbinte += (Math.min(1, M.gaze * 1.5) - fierbinte) * Math.min(1, s * (M.gaze * 1.5 > fierbinte ? 0.45 : 0.18));
    mot.incalzeste(Math.max(fierbinte, caldura * 1.5));

    // Mașina: roțile se rostogolesc cât merge drumul, iar caroseria se lasă pe spate la plecare și pe bot la frână.
    drum.pune(m.drum, ochi.position.z);
    camp.pas(timpul, dx, ochi.position.z > -5);
    for (const r of roti) r.rotation.z -= dx / r.userData.roata;
    const zvac = s ? (m.sens * m.v - vDinainte) / s / 9000 : 0;
    vDinainte = m.sens * m.v;
    tabla.rotation.z = leagan.pas(s, Math.max(-0.035, Math.min(0.035, zvac * 0.09))) + (M.stare === 'pornit' ? 0.0011 * Math.sin(timpul * 60) * (1 - m.v / LIMITA) : 0) - 0.016 * moaleCat - (moaleCat && m.v > 30 ? 0.014 * moaleCat * Math.sin(m.drum * 3) : 0);

    // Luminile.
    noapte += ((vreme.fel === 'noapte' || inTunel ? 1 : 0) - noapte) * Math.min(1, s * 2.4);
    ochi.updateMatrixWorld();
    const slab = rep?.fel === 'baterie' && !rep.incarcata ? 0.2 + 0.06 * Math.sin(timpul * 9) : 1;
    lum.far(farul ? slab : 0, noapte, ochi, rep?.fel === 'bec' && !rep.bun);
    lum.stop(m.frana > 0.05 ? 1 : farul ? 0.3 : 0, ochi);
    lum.inapoi(m.treapta === 'R' ? 1 : 0, ochi);
    if (ceruta() && !trec && !rep && !alim && inMers && m.treapta === 'D') treci(semnal < 0 ? 1 : 0); // cerută mai devreme: trece când se poate
    if (semnal && !ceruta() && !trec && clipa > 5) semnal = 0; // fără motiv, se stinge singură
    if (semnal) { clipa += s; const acum = clipa % 0.72 < 0.36; if (acum !== aprins) { aprins = acum; if (acum) sunet.clic(); else sunet.cioc(); } } else aprins = false;
    if (rep && rep.faza !== 'merge') lum.avarii(timpul % 0.8 < 0.4 && !(vedere && apropiat > 0.2) ? slab : 0, ochi); else lum.semnal(aprins ? 1 : 0, ochi, semnal > 0);
    if (m.treapta === 'R' && M.stare === 'pornit') { bip -= s; if (bip <= 0) { bip = 0.8; sunet.ton(980); } } else bip = 0;
    if (girofar > 0) { girofar -= s; clipeste(timpul); }
    lampa.intensity = 5 + 5 * noapte;
    if (rep?.at && rep.fel !== 'incins') lampa.position.set(0.3, 0.3, -0.9); // la fel de bine luminate și uneltele
    luna.intensity = 13 * noapte;

    const intors = plo.pas(s, vreme.fel === 'ploaie' && !inTunel, sterg);
    if (intors && intors !== sensLama) { sensLama = intors; sunet.pufait(); }
    treceVremea(s);
    drumulCuObstacole(s, dx);
    bord.arata(cut.n, pedala, apasat, M.stare === 'oprit' ? '#ff2a12' : '#ff8a1a', m.frana);
    bord.pulsLumina(M.stare === 'oprit' && !alim && m.benzina && (!rep || rep.faza === 'start') ? 0.9 + 0.8 * Math.sin(timpul * 5) : 0.8);
    sunete(nVechi);
    abur(s);
    fum.cadru(s);
    L.cerul.cadru(timpul);
    camera(s);
    ochi.lookAt(tinta);
    semnele(s);
    L.deseneaza();
    const treapta = calitate.pas(dt);
    if (treapta) L.calitate(treapta);
  }
  let sensLama = 0;
  camera(0);
  ochi.lookAt(tinta);
  L.lumineaza(0, 0);
  ochi.updateMatrixWorld(true);
  asaza();
  addEventListener('resize', asaza);
  gsap.ticker.add(cadru);
  cere('masina-cere');
  adu(nr + 1).catch(() => {});
  return {
    // „?”: face ce e de făcut acum sau arată un buton neîncercat.
    pas() { const f = urmatorul(); if (f) apasa(f); },
    opreste() {
      inchis = true;
      gsap.ticker.remove(cadru);
      rep?.at?.scoate();
      moale?.curata(); // roata scoasă la mijlocul schimbării se pune la loc: modelul rămâne și pentru alte jocuri
      removeEventListener('resize', asaza);
      indiciu.opreste();
      gsap.killTweensOf([cap, rot, ...(P ? [P.g.position] : [])]);
      joacaGaz?.kill(); joacaFrana?.kill();
      clipeste(0);
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: 'joc', masina: d.fel, motor: m.M.stare, n: Math.round(cut.n), viteza: cut.viteza, treapta: m.treapta, vrea: m.vrea, v: Math.round(m.v), sens: m.sens, drum: m.drum, benzina: m.benzina, frana: m.frana, vaca: m.vaca, farul, sterg, semnal, alim, vreme: vreme.fel, rot: rot.x, z: car.position.z, banda, urmeaza: pana.fel, sant: [...Array(24)].some((_, i) => cale.rau(m.drum + i * 5 - 20) > 0.5), trec: !!trec, ajuta: m.ajuta, inTunel, salt: salt.y, abate: abate.x, y: car.position.y, ob: ob && { fel: ob.fel, x: ob.x, banda: ob.banda, spre: ob.spre, liber: ob.liber, fuge: ob.fuge, iute: ob.iute, singur: ob.singur, laudat: !!ob.laudat, cat: ob.cat }, vestire: el.vestire.style.display !== 'none', deFranat: deFranat(), semne: Object.keys(marimi).filter((f) => marimi[f] > 0.5), uzi: plo.uzi, cerut, mare, motorul: felMotor, urmatorul: urmatorul(), rep: rep && { fel: rep.fel, faza: rep.faza, pas: rep.at?.pas, mana: rep.faza === 'lucru' ? rep.at.mana() : null }, caldura, puncte: { ...puncte, schimba: SCHIMBA, ...Object.fromEntries(TREPTE.map((t) => [t, unde(t)])) } }),
    // Doar la probe: sare peste minute de mers.
    proba: (x) => { if ('benzina' in x) m.benzina = x.benzina; if (x.banda !== undefined) { banda = x.banda; trec = null; } if (x.ob) { scoateObstacolul(); planifica({ ...deFel(x.ob), spre: x.spre ?? 1, defect: x.defect }, x.la ?? SE_VEDE); } if (x.vreme) Object.assign(vreme, { fel: x.vreme, t: 0, bine: 0 }); },
  };
}
