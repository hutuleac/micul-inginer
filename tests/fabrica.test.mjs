import test from 'node:test';
import assert from 'node:assert/strict';
import { FORME, PERNE, PANZE, PANZA, SETURI, DE_ALES, MARFA, SACI, ceIese, asezare, conturTipar, lungime, peContur, taiePana, taieAtins, punctPerna, sectiune, contur, undeMerge, formaBuna, panzaBuna, CUSUT, coase, laColt, peHusa, iuteala, cumEGura, coaseAtins, DE_SPALAT, spala, PERETI, TREPTE, sorteaza, despartitura, MARIMI, CANTAR, limite, curgerea, cumEUmpluta, umpleAtins, inCutie, PODEA, SUS_FURCA, comanda, maiTrebuie, comandaGata, peRaft, PE_RAFT } from '../js/fabrica.js';

const aproape = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} ≠ ${b}`);

test('la fiecare pernă, un singur set dintre trei dă forma cerută', () => {
  for (const f of FORME) {
    assert.equal(DE_ALES[f].length, 3);
    assert.deepEqual(DE_ALES[f].filter((s) => ceIese(SETURI[s]) === f), [f]);
  }
});

test('de ce nu iese perna: gaură sau capac nepotrivit', () => {
  assert.equal(ceIese(SETURI['rotunda-scurta']), 'gaura');
  assert.equal(ceIese(SETURI['cilindrica-deschisa']), 'gaura');
  assert.equal(ceIese(SETURI['rotunda-capac']), 'capac');
  assert.equal(ceIese(SETURI['cilindrica-capac']), 'capac');
});

test('banda și foaia rulată înconjoară exact cercul lor', () => {
  aproape(SETURI.rotunda[0].l, 3.14159 * 1.1, 0.001); // diametrul pernei rotunde: 1,1 m
  aproape(SETURI.cilindrica[0].l, 2 * 3.14159 * 0.25, 0.001); // raza sulului: 25 cm
});

test('tiparele încap pe pânză și nu se suprapun', () => {
  for (const [nume, set] of Object.entries(SETURI)) {
    const cutii = set.map((p, i) => { const q = conturTipar(p, asezare(set)[i]), x = q.map((c) => c[0]), z = q.map((c) => c[1]); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; });
    for (const [a, b, c, d] of cutii) assert.ok(a >= -PANZA.l / 2 && b <= PANZA.l / 2 && c >= -PANZA.a / 2 - 0.02 && d <= PANZA.a / 2 + 0.02, `${nume}: ${[a, b, c, d]}`);
    cutii.forEach((p, i) => cutii.slice(i + 1).forEach((q) => assert.ok(p[1] <= q[0] + 1e-6 || q[1] <= p[0] + 1e-6 || p[3] <= q[2] + 1e-6 || q[3] <= p[2] + 1e-6, nume)));
  }
});

test('conturul are lungimea bucății', () => {
  aproape(lungime(conturTipar({ t: 'drept', l: 2, a: 1 })), 6, 1e-6);
  aproape(lungime(conturTipar({ t: 'cerc', r: 1 })), 6.283, 0.01);
});

test('foarfeca merge după deget, doar înainte, și ajunge la capăt', () => {
  for (const p of [SETURI.patrata[0], ...SETURI.rotunda.slice(0, 2), ...SETURI.cilindrica.slice(0, 2)]) {
    const c = conturTipar(p), tot = lungime(c);
    let s = 0;
    for (let q = 0; q <= tot + 0.1; q += 0.1) { const u = peContur(c, Math.min(q, tot)), n = taiePana(c, s, [u.x + 0.08, u.z - 0.08]); assert.ok(n >= s); s = n; }
    assert.equal(s, tot);
    assert.equal(taiePana(c, 0, [9, 9]), 0); // degetul e departe: stă
    let a = 0, ori = 0;
    while (a < tot) { a = taieAtins(c, a); ori++; }
    assert.ok(ori <= 4);
  }
});

test('degetul dus de la început direct la capăt nu sare peste contur', () => {
  const c = conturTipar(SETURI.rotunda[1]), capat = peContur(c, lungime(c) - 0.05);
  assert.ok(taiePana(c, 0, [capat.x, capat.z]) < 0.61);
});

test('perna stă pe masă, are grosimea ei, iar pânza nu se întinde', () => {
  for (const f of FORME) for (const k of [0, 0.5, 1]) {
    const y = []; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const p = punctPerna(f, i / 40, j / 40, k); assert.ok(p.every(Number.isFinite)); y.push(p[1]); }
    assert.ok(Math.min(...y) > -0.02, `${f} ${k}: ${Math.min(...y)}`);
    const gros = Math.max(...y) - Math.min(...y), plin = { patrata: PERNE.patrata.h, rotunda: PERNE.rotunda.h, cilindrica: 2 * PERNE.cilindrica.r }[f];
    if (k === 1) aproape(gros, plin, 0.05, f);
    if (k === 0) assert.ok(gros < 0.07, `${f}: ${gros}`);
  }
  for (const k of [0, 0.4, 1]) { const { a, b } = sectiune(0.25, k); aproape(contur(a, b), 2 * Math.PI * 0.25, 1e-3); }
});

test('marfa din camion: fiecare lucru are un loc', () => {
  assert.equal(MARFA.length, SACI + PANZE.length);
  assert.deepEqual([...new Set(MARFA.map(undeMerge))].sort(), ['lada', 'raft']);
});

test('ce e ținut în progres și nu se mai înțelege se înlocuiește', () => {
  assert.equal(formaBuna('stea'), 'patrata'); assert.equal(panzaBuna(undefined), 'dungi'); assert.equal(panzaBuna('flori'), 'flori');
});

test('mașina se oprește la fiecare colț, apoi gura rămâne deschisă între bolduri', () => {
  let s = 0; const opriri = [];
  for (let i = 0; i < 400 && s < CUSUT.tot; i++) { s = coase(s, 0.3); if (laColt(s)) opriri.push(s); }
  assert.deepEqual(opriri, CUSUT.colturi); assert.equal(s, CUSUT.tot);
  assert.equal(cumEGura(CUSUT.colturi[2]), 'departe'); assert.equal(cumEGura(CUSUT.tot), 'inchisa');
  // patru atingeri: trei laturi și până la bold
  s = 0; for (let i = 0; i < 4; i++) s = coaseAtins(s);
  assert.equal(cumEGura(s), 'deschisa');
});

test('degetul are cel puțin o secundă să se ridice cât gura e deschisă', () => {
  const [a, b] = CUSUT.gura; let t = 0;
  for (let s = a; s < b && cumEGura(s) === 'deschisa'; s += iuteala(s) * 0.01) t += 0.01;
  assert.ok(t > 1, `${t}`);
});

test('cusătura e pe marginea husei și se închide', () => {
  const l = CUSUT.l / 2;
  assert.deepEqual(peHusa(0).map((v) => +v.toFixed(6)), [l, -l].map((v) => +v.toFixed(6)));
  for (let s = 0; s <= CUSUT.tot; s += 0.07) aproape(Math.max(...peHusa(s).map(Math.abs)), l, 1e-6);
  aproape(peHusa(CUSUT.tot)[1], -l, 1e-6);
});

test('doar săpunul spală', () => assert.deepEqual(DE_SPALAT.filter(spala), ['sapun']));

test('turnul: la fiecare perete, o singură treaptă de aer trece doar puful', () => {
  const bune = Object.values(PERETI).map((p) => [1, 2, 3, 4].filter((a) => sorteaza(a, p) === 'bun'));
  assert.equal(TREPTE, 4); assert.deepEqual(bune, [[2], [3]]); // perete mai înalt: aer mai mult
  for (const p of Object.values(PERETI)) { assert.equal(sorteaza(0, p), 'slab'); assert.equal(sorteaza(1, p), 'slab'); assert.equal(sorteaza(4, p), 'tare'); }
  assert.deepEqual(['mare', 'mica', 'puf'].map((f) => despartitura(f, 2, PERETI.jos)), [0, 1, 2]);
  assert.deepEqual(['mare', 'mica', 'puf'].map((f) => despartitura(f, 3, PERETI.sus)), [0, 1, 2]);
});

test('cântarul: mărimile cer atât puf cât e volumul lor', () => {
  for (const m of Object.keys(MARIMI)) aproape(CANTAR[m] / CANTAR.medie, MARIMI[m] ** 3, 0.06, m); // 0,47 · 1 · 1,95
});

test('umplutul: o secundă întreagă pe verde, iar atingerile nimeresc semnul', () => {
  for (const t of Object.values(CANTAR)) {
    let pe = 0;
    for (let g = 0; g <= limite(t)[1]; g += curgerea(g, t) * 0.01) if (cumEUmpluta(g, t) === 'bun') pe += 0.01;
    assert.ok(pe >= 1, `${t}: ${pe}`);
    let g = 0, ori = 0; while (cumEUmpluta(g, t) === 'putin') { g = umpleAtins(g, t); ori++; }
    assert.equal(cumEUmpluta(g, t), 'bun'); assert.ok(ori <= 4);
  }
});

test('fiecare pernă are o singură cutie', () => {
  const m = Object.keys(MARIMI);
  for (const p of m) assert.deepEqual(m.filter((c) => inCutie(p, c) === 'bun'), [p]);
  assert.equal(inCutie('mare', 'mica'), 'mica'); assert.equal(inCutie('mica', 'mare'), 'mare');
  assert.ok(SUS_FURCA > PODEA);
});

test('comanda se încheie doar când are toate pernele', () => {
  const c = comanda(1, (l) => [...l]), f = {};
  assert.deepEqual(Object.values(comanda(0, (l) => [...l])), [2, 1, 0]); assert.deepEqual(Object.values(c), [3, 2, 1]);
  for (const x of FORME) while (maiTrebuie(c, f, x)) { assert.ok(!comandaGata(c, f)); f[x] = (f[x] ?? 0) + 1; }
  assert.ok(comandaGata(c, f)); assert.deepEqual(f, c);
});

test('raftul ține ultimele perne și le repară pe cele de neînțeles', () => {
  let r; for (let i = 0; i < 11; i++) r = peRaft(r, { forma: 'rotunda', marime: 'mare', panza: 'flori', umplutura: 'vata' });
  assert.equal(r.length, PE_RAFT);
  assert.deepEqual(peRaft([{ forma: 'cub' }], null)[0], { forma: 'patrata', marime: 'medie', panza: 'dungi', umplutura: 'puf' });
});
