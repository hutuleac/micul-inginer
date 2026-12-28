import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaMasina, creeazaCutia, stergator, sterge, MASINI, OBSTACOLE, DEFECTE, creeazaDrumul, BANDA, creeazaObstacolele, creeazaVremea, creeazaCalea, trecere, lungimeaTrecerii, sePoateTrece, PE_SECUNDA, ANUNT, franeazaDe, SE_VEDE } from '../js/masina.js';
import { LIMITA } from '../js/turatie.js';

const mers = (m, secunde, gaz = 0, frana = 0, vezi = () => {}) => { for (let t = 0; t < secunde; t += 1 / 60) { m.pas(1 / 60, gaz, frana); vezi(m); } };
const pornita = (date) => { const m = creeazaMasina(date); m.start(); mers(m, 4); assert.equal(m.M.stare, 'pornit'); return m; };

for (const date of MASINI) test(`${date.fel}: la liber urcă tare și stă acolo lin, fără tăieri, și nu pleacă de pe loc`, () => {
  const m = pornita(date);
  m.schimba('N');
  let sus = 0;
  mers(m, 6, 1, 0, () => { assert.ok(!m.M.taie && m.M.n >= sus - 1, `${m.M.n} ${sus}`); sus = Math.max(sus, m.M.n); });
  assert.ok(sus > 5500 && sus < LIMITA, `${sus}`);
  assert.equal(m.drum, 0);
});

for (const date of MASINI) test(`${date.fel}: în mers urcă prin trepte, fără să ajungă în roșu; când ridici piciorul, turația cade`, () => {
  const m = pornita(date), c = creeazaCutia(), trepte = [];
  m.schimba('D');
  const cu = (gaz) => (m) => { c.pas(1 / 60, m.M, m.v, gaz, true); if (trepte.at(-1) !== c.viteza) trepte.push(c.viteza); assert.ok(c.n < 5500 && !m.M.taie, `${c.n}`); };
  mers(m, 25, 1, 0, cu(1));
  assert.deepEqual(trepte, [1, 2, 3, 4, 5]);
  const sus = c.n;
  mers(m, 0.6, 0, 0, cu(0));
  assert.ok(c.n < sus, `${c.n} ${sus}`);
  mers(m, 6, 0, 1, cu(0));
  assert.equal(c.viteza, 1);
});

test('cu pedala ținută lângă un obstacol, apoi la drum: acul nu sare în roșu', () => {
  const m = pornita(), c = creeazaCutia();
  m.schimba('D'); mers(m, 8, 1); m.vaca = 20; mers(m, 12, 1, 0, (q) => c.pas(1 / 60, q.M, q.v, 1, true));
  assert.equal(m.v, 0);
  m.vaca = null;
  mers(m, 6, 1, 0, (q) => { c.pas(1 / 60, q.M, q.v, 1, true); assert.ok(c.n < 5500, `${c.n}`); });
});

test('cutia: piciorul ridicat în plină accelerație schimbă în sus', () => {
  const c = creeazaCutia(), M = { n: 4000, stare: 'pornit' };
  for (let i = 0; i < 60; i++) c.pas(1 / 60, M, 1250, 1, true); // 1250 × 3,2 = 4000 rot/min, sub 5200
  assert.equal(c.viteza, 1);
  c.pas(1 / 60, M, 1250, 0, true); // fără gaz, pragul e 2900
  assert.equal(c.viteza, 2);
});

for (const date of MASINI) test(`${date.fel}: în D merge înainte, în R înapoi și mai încet, iar frâna o oprește`, () => {
  const m = pornita(date);
  m.schimba('D');
  mers(m, 6, 1);
  const iute = m.v, drum = m.drum;
  assert.ok(iute > 1500 && drum > 10, `${iute} ${drum}`);
  mers(m, 4, 0, 1);
  assert.equal(m.v, 0);
  assert.ok(m.cald > 0);
  const de = m.drum;
  m.schimba('R');
  mers(m, 6, 1);
  assert.ok(m.drum < de - 3 && m.v < iute * 0.6, `${m.v}`);
});

test('din mers, marșarierul așteaptă până se oprește mașina', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 5, 1);
  m.schimba('R');
  mers(m, 0.1);
  assert.equal(m.treapta, 'D');
  mers(m, 5, 0, 0, () => { if (m.treapta === 'R' && m.sens > 0) assert.ok(m.v < 60); });
  assert.equal(m.treapta, 'R');
});

test('pe loc, în D, fără pedală, mașina așteaptă', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 5);
  assert.ok(m.drum < 0.5, `${m.drum}`);
});

test('fără benzină motorul se oprește și nu pornește; după alimentare, da', () => {
  const m = pornita();
  m.benzina = 0.0001;
  mers(m, 8, 1);
  assert.equal(m.M.stare, 'oprit');
  m.start();
  mers(m, 5);
  assert.equal(m.M.stare, 'oprit');
  m.umple(1);
  m.start();
  mers(m, 4);
  assert.equal(m.M.stare, 'pornit');
});

test('nu atinge niciodată vaca, oricât apasă; după ce pleacă ea, merge mai departe', () => {
  for (const date of MASINI) for (const departe of [12, 30, 60]) {
    const m = pornita(date);
    m.schimba('D');
    if (departe > 20) mers(m, 8, 1);
    m.vaca = departe;
    mers(m, 25, 1, 0, () => assert.ok(m.vaca > 1.5, `${date.fel} ${departe}: ${m.vaca}`));
    assert.ok(m.vaca < 6, `${date.fel} ${departe}: ${m.vaca}`);
    m.vaca = null;
    const de = m.drum;
    mers(m, 4, 1);
    assert.ok(m.drum > de + 3);
  }
});

test('obstacolele: vaca întâi, apoi toate, amestecate, niciodată două de același fel la rând', () => {
  const ordini = new Set();
  for (let j = 0; j < 40; j++) {
    const urmatorul = creeazaObstacolele(), l = Array.from({ length: 40 }, urmatorul);
    assert.equal(l[0].fel, 'vaca');
    assert.equal(new Set(l.slice(0, OBSTACOLE.length).map((o) => o.fel)).size, OBSTACOLE.length);
    l.forEach((o, i) => { assert.ok(o.dupa > SE_VEDE && o.dupa <= SE_VEDE + 60); if (i) assert.notEqual(o.fel, l[i - 1].fel); });
    ordini.add(l.slice(0, 5).map((o) => o.fel).join());
  }
  assert.ok(ordini.size > 25);
});

test('defectele: rare, întâi pana, toate șapte pe rând, fiecare cu cauza lui pe drum', () => {
  for (let j = 0; j < 40; j++) {
    const urmatorul = creeazaDrumul(), l = Array.from({ length: 120 }, urmatorul), unde = l.flatMap((o, i) => (o.defect ? [i] : [])), fel = unde.map((i) => l[i].defect);
    assert.equal(unde[0], 4);
    assert.deepEqual(fel.slice(0, 3), ['pana', 'rupta', 'moale']); // cele de la roată întâi, ca să nu se aștepte mult
    unde.slice(1).forEach((x, i) => { const cat = x - unde[i]; assert.ok(cat >= 6 && cat <= 8, `${cat}`); assert.notEqual(fel[i + 1], fel[i]); });
    assert.equal(new Set(fel.slice(0, 7)).size, 7);
    for (const i of unde) { assert.equal(l[i].fel, DEFECTE.find((d) => d.fel === l[i].defect).peste); assert.ok(l[i].dupa > SE_VEDE && l[i].semn !== null); }
  }
});

test('cuiele se pot ocoli din mers, de pe orice bandă', () => {
  const cuie = { cum: 'fereste', fel: 'cuie', banda: 0, x: 40, lung: 2.2 };
  assert.ok(sePoateTrece(1, cuie, 4.4));
  assert.ok(lungimeaTrecerii(12, 40) < 40);
});

test('se oprește și mai departe, cât să aibă loc să ocolească', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 8, 1);
  Object.assign(m, { vaca: 45, loc: 12 });
  mers(m, 25, 1);
  assert.ok(m.vaca > 11.5 && m.vaca < 12.4, `${m.vaca}`);
});

test('trecerea pe cealaltă bandă nu atinge obstacolul și nu iese de pe drum, din orice parte și de la orice distanță', () => {
  // mașina e un dreptunghi care se rotește după cum virează; obstacolul stă în banda ei, lat de 2 m. Asfaltul ține de la -5,8 la 1,8; colțul caroseriei poate trece cu 5 cm, roțile nu
  for (const [lungime, lat] of [[4.4, 0.98], [6.8, 1.25]]) for (const din of [0, 1]) for (const v of [0, 10, 22]) for (const x0 of [11.6, 12, 20, 60]) for (const { lung } of OBSTACOLE.filter((o) => o.cum === 'ocoleste')) {
    const cat = lungimeaTrecerii(v, x0), z = (x) => trecere(din, 1 - din, (x0 - x) / cat), zo = -BANDA * din;
    assert.ok(Math.abs(z(x0) - zo) < 1e-9);
    for (let x = x0; x > -lung - lungime - 3; x -= 0.05) {
      const u = -Math.atan((z(x - 0.01) - z(x + 0.01)) / 0.02), xo = x + lungime / 2;
      assert.ok(Math.abs(u) < 0.52, `virează prea tare: ${u}`);
      for (let i = -1; i <= 1; i += 0.1) for (const j of [-1, 1]) {
        const a = (i * lungime) / 2, b = j * lat, px = a * Math.cos(u) + b * Math.sin(u), pz = z(x) - a * Math.sin(u) + b * Math.cos(u);
        assert.ok(!(px > xo && px < xo + lung && Math.abs(pz - zo) < 1), `atinge la ${x} (${lungime} ${din} ${v} ${x0})`);
        assert.ok(pz > -5.85 && pz < 1.85, `iese la ${x}: ${pz}`);
      }
    }
  }
});

test('nu trece pe banda ocupată și nici pe pod sau în tunel', () => {
  const con = { cum: 'ocoleste', fel: 'conuri', banda: 1, x: 40, lung: 3 };
  assert.ok(!sePoateTrece(1, con, 4.4) && sePoateTrece(0, con, 4.4));
  assert.ok(sePoateTrece(1, { ...con, x: -12 }, 4.4) && sePoateTrece(1, null, 4.4));
  assert.ok(!sePoateTrece(1, { cum: 'incet', fel: 'pod', x: 5, lung: 14 }, 4.4) && sePoateTrece(1, { cum: 'incet', fel: 'pod', x: 60, lung: 14 }, 4.4));
});

for (const date of MASINI) test(`${date.fel}: accelerează până aproape de obstacol; frâna singură vine abia la capăt`, () => {
  const plina = () => { const m = pornita(date); m.schimba('D'); mers(m, 20, 1); Object.assign(m, { vaca: ANUNT, loc: 2 }); return m; };
  const m = plina(), iute = m.v * PE_SECUNDA;
  // La cel mult 24 m/s și 11 m/s², frâna singură are nevoie de cel mult 26 m, plus cei 2 ai locului.
  while (m.vaca > 32) { mers(m, 1 / 60, 1); assert.equal(m.frana, 0, `frânează de la ${m.vaca} m`); }
  assert.ok(m.v * PE_SECUNDA >= iute - 0.5, 'n-a încetinit pe drum');
  mers(m, 20, 1, 0, () => assert.ok(m.vaca > 1.5));
  assert.ok(m.v === 0 && m.vaca < 4, `oprită lângă obstacol: ${m.vaca}`);
});

for (const date of MASINI) test(`${date.fel}: oricât de devreme apasă copilul frâna la semn, mașina se oprește lângă obstacol, nu departe`, () => {
  for (const gaz of [1, 0.35]) {
    const m = pornita(date); m.schimba('D'); mers(m, 20, gaz); Object.assign(m, { vaca: ANUNT, loc: 2 });
    while (m.vaca - m.loc > franeazaDe(m.v * PE_SECUNDA)) mers(m, 1 / 60, gaz);
    mers(m, 12, 0, 1, () => assert.ok(m.vaca > 1.5));
    assert.ok(m.v === 0 && m.vaca < 8, `${gaz}: ${m.vaca}`);
  }
});

test('semnul de frânat vine după viteză: mai aproape când mașina merge încet', () => {
  // v²-ținta², la 9 m/s², plus 1,4 s de gândit: 23²/18 + 32,2 = 61,6; la 8 m/s: 3,6 + 11,2 = 14,8.
  assert.ok(Math.abs(franeazaDe(23) - 61.6) < 0.1);
  assert.ok(Math.abs(franeazaDe(8) - 14.8) < 0.1);
  assert.equal(franeazaDe(2), 10);
});

test('unde trebuie mers încet (și la cuie), mașina ajută abia în ultimii 25 m, iar restul îl face copilul', () => {
  for (const v of [8, 6]) {
    const m = pornita(); m.schimba('D'); mers(m, 20, 1); m.incet = { x: ANUNT, v };
    while (m.incet.x > 25.5) { mers(m, 1 / 60, 1); assert.equal(m.frana, 0, `frânează de la ${m.incet.x} m`); }
    const iute = m.v * PE_SECUNDA;
    while (m.incet.x > 0) mers(m, 1 / 60, 1);
    assert.ok(m.v * PE_SECUNDA < iute - 2 && m.v * PE_SECUNDA > v + 3, `ajută, dar nu ajunge: ${m.v * PE_SECUNDA}`);
  }
  const n = pornita(); n.schimba('D'); mers(n, 20, 1); n.incet = { x: ANUNT, v: 8 };
  mers(n, 3, 0, 1);
  assert.ok(n.v * PE_SECUNDA < 8.2, `${n.v * PE_SECUNDA}`);
});

test('la vale mașina prinde viteză, la deal pierde', () => {
  const cu = (panta) => { const m = pornita(); m.schimba('D'); mers(m, 6, 0.6); m.panta = panta; mers(m, 3, 0); return m.v; };
  assert.ok(cu(-0.1) > cu(0) && cu(0) > cu(0.1));
});

test('forma drumului: lină, dreaptă la mașină; după curbă și deal, iar dreaptă și la loc', () => {
  const h = 0.01;
  for (const [o, s0] of [[{ fel: 'curba', spre: -1, lung: 60 }, 100], [{ fel: 'deal', lung: 90 }, 220]]) {
    const c = creeazaCalea();
    c.pune(o, s0);
    for (let s = 0; s < 400; s += 7) {
      assert.deepEqual(Object.values(c.fata(s, 0)).map((v) => Math.abs(v)), [0, 0, 0]);
      assert.ok(Math.abs(c.fata(s, h).z) < 1e-4);
      for (const x of [-10, 30, 90]) {
        const [a, b] = [c.fata(s, x - h), c.fata(s, x + h)], e = c.fata(s, x);
        assert.ok(Math.abs((b.z - a.z) / (2 * h) - e.t) < 1e-5, 'direcția e panta drumului văzut de sus');
        assert.ok(Math.abs((b.y - a.y) / (2 * h) - c.panta(s + x)) < 1e-4);
      }
    }
    if (o.fel === 'curba') { assert.ok(c.fata(90, 80).z < -5, 'curba la stânga duce spre stânga'); assert.ok(Math.abs(c.fata(170, 40).z) < 1e-9); } else assert.ok(Math.abs(c.fata(220, 45).y - 3) < 1e-9 && Math.abs(c.fata(220, 90).y) < 1e-9);
  }
});

test('un obstacol nou ia locul formei celui abandonat: niciun râu fără pod, nicio curbă uitată', () => {
  const c = creeazaCalea();
  c.pune({ fel: 'pod', lung: 14 }, 80);
  assert.ok(c.rau(87) > 1.5 && !c.liber(87));
  c.pune({ fel: 'curba', spre: 1, lung: 60 }, 150); // a schimbat mașina înainte de pod
  assert.ok(c.rau(87) === 0 && c.liber(87) && c.fata(0, 230).z > 5);
  c.pune({ fel: 'vaca', lung: 2 }, 200);
  assert.ok(Math.abs(c.fata(0, 230).z) === 0);
});

test('lângă animale nu se schimbă banda: ele se alungă cu claxonul', () => {
  const vaca = { cum: 'claxon', fel: 'vaca', banda: 0, x: 20, lung: 2 };
  assert.ok(!sePoateTrece(1, vaca, 4.4) && sePoateTrece(1, { ...vaca, fuge: true }, 4.4));
});

test('vremea: vine doar cu motorul pornit; cu ștergătoarele sau farurile pornite trece repede, altfel trece și singură', () => {
  const trece = (w, s, st) => { for (let i = 0; i < s * 20; i++) w.pas(0.05, st); return w.fel; };
  assert.equal(trece(creeazaVremea(), 300, {}), 'zi');
  for (const [zar, fel] of [[0.1, 'ploaie'], [0.9, 'noapte']]) {
    const w = creeazaVremea(() => zar);
    for (let i = 0; i < 20 * 40 && w.fel === 'zi'; i++) w.pas(0.05, { merge: true });
    assert.equal(w.fel, fel);
    assert.equal(trece(w, 14, { sterg: true, far: true }), fel);
    assert.equal(trece(w, 4, { sterg: true, far: true }), 'zi');
  }
  const w = creeazaVremea(() => 0.1);
  trece(w, 30, { merge: true });
  assert.notEqual(w.fel, 'zi');
  trece(w, 70, {}); // 75 s de la început
  assert.equal(w.fel, 'zi');
});

test('ștergătorul merge dus-întors și șterge doar ce atinge', () => {
  assert.ok(stergator(0) < 0.1 && stergator(Math.PI / 3.6) > 1.7);
  assert.ok(sterge(0.3, 0.3, 0.7, 0.9, 0.6)); // 45° = 0,785
  assert.ok(!sterge(0.3, 0.3, 0.1, 0.3, 0.6));
  assert.ok(!sterge(0.6, 0.6, 0.7, 0.9, 0.6)); // prea departe de ax
});

test('jocul rostește exact replicile declarate', async () => {
  const { readFileSync } = await import('node:fs'), { default: scena } = await import('../js/scene/masina.js');
  const cod = readFileSync(new URL('../js/trei/masina.js', import.meta.url), 'utf8');
  assert.deepEqual([...new Set([...cod.matchAll(/'(masina-[a-z]+)'/g)].map(([, id]) => id))].sort(), [...scena.replici].sort());
});

test('din R în D, cu pedala ținută, mașina pornește înainte', () => {
  const m = pornita();
  m.schimba('R');
  mers(m, 4, 1);
  assert.ok(m.sens < 0 && m.v > 100);
  m.schimba('D');
  mers(m, 3, 1);
  const de = m.drum;
  mers(m, 3, 1);
  assert.ok(m.treapta === 'D' && m.sens > 0 && m.drum > de + 3, `${m.sens} ${m.drum - de}`);
});

for (const date of [MASINI[0], MASINI[2]]) test(`${date.fel}: la prag sau curbă, frâna ținută de la semn aduce mașina la viteza bună lângă obstacol, nu departe`, () => {
  for (const v of [7, 10]) for (const gaz of [1, 0.35]) {
    const m = pornita(date); m.schimba('D'); mers(m, 20, gaz); m.incet = { x: ANUNT, v };
    while (m.incet.x > franeazaDe(m.v * PE_SECUNDA, v)) mers(m, 1 / 60, gaz);
    mers(m, 20, 0, 1);
    assert.ok(m.v === 0 && m.incet.x < 8 && m.incet.x > -4, `${v} ${gaz}: oprit la ${m.incet.x} m`);
  }
});
