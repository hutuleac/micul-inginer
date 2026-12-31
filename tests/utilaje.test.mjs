import test from 'node:test';
import assert from 'node:assert/strict';
import { brat, CILINDRI, EXCAVATOR, GROAPA, ZONE } from '../js/santier.js';
import { LIMITE, balamaua, inclinarea, dintii, departarea, SUS, STRANSA, DESCHISA, CAMION, LA_CAMION, TURA, sapa, ajuns, impinsa, PORNIRE, GRAMADA, CAPAT, OPRIRE, LANGA, ramas, incarcata, toarna, impinge, cadeInGroapa, razaLui, LAMA, CURTE, LOC_GRAMADA } from '../js/utilaje.js';

const aproape = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const pasi = ([a, b], n = 8) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

test('balamaua cupei, din măsurile modelului: 1 + 3,95 + 0,6 înainte și 1,5 + 1,45 − 1,97 în sus', () => {
  const [x, y] = balamaua({ brat: 0, cot: 0 });
  aproape(x, 5.55); aproape(y, 0.98);
});
test('orice unghi permis se poate face: cilindrii rămân în cămăși, iar brațul ajunge exact acolo', () => {
  for (const b of pasi(LIMITE.brat)) for (const c of pasi(LIMITE.cot)) for (const k of pasi(LIMITE.cupa)) {
    const j = { brat: b, cot: c, cupa: k }, q = brat(...balamaua(j), inclinarea(j));
    aproape(q.ridicat, b, 1e-6); aproape(q.strans, c, 1e-6); aproape(q.intoarsa, k, 1e-6);
    for (const [id, z] of Object.entries(CILINDRI)) assert.ok(q.lungimi[id] > Math.max(z.camasa, z.tija) + 0.02 && q.lungimi[id] < z.camasa + z.tija - 0.04, `${id}: ${JSON.stringify(j)}`);
  }
});
test('pozele: cupa stă deasupra pământului, coboară la el, apoi vine spre cabină', () => {
  assert.ok(dintii(SUS) > 2);
  const jos = { ...SUS, brat: sapa(false).brat }, tras = { ...jos, cot: sapa(false).cot };
  assert.ok(dintii(jos) > 0 && dintii(jos) < 0.6 && dintii(tras) > 0 && dintii(tras) < 0.6);
  assert.ok(departarea(tras) < departarea(jos) - 1.5);
  assert.ok(dintii({ ...SUS, brat: sapa(true).brat }) < -0.2);
});
test('la camion, cupa e deasupra benei', () => {
  const d = departarea(LA_CAMION), x = EXCAVATOR.x + d * Math.cos(TURA), z = -d * Math.sin(TURA);
  assert.ok(Math.abs(x - (CAMION.x - 0.86)) < 1 && Math.abs(z - CAMION.z) < 0.6, `${x} ${z}`);
  assert.ok(dintii(LA_CAMION) > 3.4);
});
test('cupa strânsă ține pământul, cea deschisă îl varsă', () => {
  assert.ok(inclinarea({ ...LA_CAMION, cupa: STRANSA }) > 0.4);
  assert.ok(inclinarea({ ...LA_CAMION, cupa: DESCHISA }) < -1);
  assert.ok(ZONE.every((z) => Math.abs(z.z) < 2));
});
test('o articulație ajunge în orice sens', () => {
  assert.ok(ajuns(-0.69, 0.1, -0.7) && !ajuns(-0.2, 0.1, -0.7));
  assert.ok(ajuns(1.4, 0, 1.5) && !ajuns(0.5, 0, 1.5));
});
test('buldozerul: grămada stă până o atinge lama, nu vine înapoi și ajunge la margine', () => {
  assert.equal(impinsa(GRAMADA, PORNIRE), GRAMADA);
  assert.ok(impinsa(GRAMADA, -3) > GRAMADA);
  assert.equal(impinsa(1, PORNIRE), 1);
  aproape(impinsa(GRAMADA, OPRIRE), CAPAT);
});
test('basculanta se oprește la marginea gropii, nu în ea', () => {
  const spate = LANGA - 3.95 * 0.86;
  assert.ok(spate > GROAPA.l / 2 && spate < GROAPA.l / 2 + 1, String(spate));
});
test('bena: pământul stă până se ridică destul și curge tot până sus', () => {
  assert.equal(ramas(0), 1); assert.equal(ramas(0.3), 1);
  aproape(ramas(0.625), 0.5);
  assert.equal(ramas(1), 0);
});
test('camionul: trei cupe îl umplu; cu una mai mult se varsă', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(incarcata), ['goala', 'mai', 'mai', 'plina', 'varsa', 'varsa']);
});
test('betonul: umple fâșia de sub jgheab; peste una plină curge în cea mai goală', () => {
  assert.deepEqual(toarna([0, 0, 0], -1.9, 0.2), [0.2, 0, 0]);
  assert.deepEqual(toarna([0.5, 1, 0.1], 0, 0.2), [0.5, 1, 0.1 + 0.2]);
  assert.deepEqual(toarna([1, 0.95, 1], 2, 0.2), [1, 1, 1]);
});

test('liber: lama împinge grămada din fața ei, pe cea de alături nu', () => {
  const g = { x: 8, z: 0, n: 1 }, dozer = { x: 11, z: 0, u: Math.PI }; // privește spre stânga, grămada e la 3 m
  aproape(impinge(g, dozer, true).x, 11 - LAMA - razaLui(1) * 0.62);
  assert.equal(impinge({ ...g, z: 2.1 }, dozer, true).x, 8);
  assert.equal(impinge({ ...g, x: 14 }, dozer, true).x, 14); // în spatele lui
  aproape(impinge({ x: 10, z: 0.5, n: 1 }, dozer, true).z, 2); // lângă șenile: iese pe partea ei
});
test('liber: cu groapa plină, grămada se oprește la mal și ține buldozerul pe loc', () => {
  const g = { x: 5.1, z: 0, n: 1 }, dozer = { x: 8.2, z: 0, u: Math.PI }; // lama ajunge la 4,95 m, grămada ar veni la 4,26
  assert.equal(impinge(g, dozer, false), null);
  assert.ok(impinge(g, dozer, true).x < 5.1);
});
test('liber: pământul nu se pierde, nici când nu încape tot', () => {
  const cat = (f) => f.reduce((a, b) => a + b, 0);
  for (const facut of [[1, 1, 1, 1], [0, 0, 1, 0], [1, 0, 0, 1], [0, 0, 0, 0]]) for (const n of [1, 2, 3, 4]) { const r = cadeInGroapa({ x: 4.3, z: -1, n }, facut); assert.equal(cat(facut) - cat(r.facut), n - r.n); assert.ok(r.n === 0 || cat(r.facut) === 0); }
  assert.deepEqual(cadeInGroapa({ x: 4.3, z: 1.4, n: 1 }, [1, 1, 1, 1]).facut, [1, 1, 1, 0]); // întâi lângă mal, în față
});
test('liber: în spatele oricărei grămezi e loc de buldozer', () => {
  assert.ok(CURTE.x[1] >= LOC_GRAMADA.x[1] + LAMA + razaLui(4) * 0.62 && CURTE.z[0] <= LOC_GRAMADA.z[0] && CURTE.z[1] >= LOC_GRAMADA.z[1]);
});
