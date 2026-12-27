import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../js/ferma.js';

test('clădirile, țarcul și câmpul nu se calcă și încap între gardul din spate și drum', () => {
  const l = Object.entries(F.LOC);
  for (const [n, o] of l) assert.ok(Math.abs(o.x) + o.l / 2 <= 11 && o.z - o.a / 2 > -8 && o.z + o.a / 2 < F.DRUM_Z - 1, n);
  l.forEach(([n, a], i) => l.slice(i + 1).forEach(([m, b]) => assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 || Math.abs(a.z - b.z) >= (a.a + b.a) / 2, `${n} și ${m}`)));
});
test('câmpul trece prin arat, semănat, copt și miriște', () => {
  assert.deepEqual(F.ETAPE.map((_, n) => F.campul(n)), [0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, ...Array(12).fill(3)]);
  for (let n = 4; n < 8; n++) assert.equal(F.campul(n + 1), F.campul(n) + 1);
});
test('fâșiile umplu câmpul', () => {
  assert.ok(Math.abs(F.fasieZ(0) - F.FASIE / 2 - (F.LOC.camp.z - F.LOC.camp.a / 2)) < 1e-9);
  assert.ok(Math.abs(F.fasieZ(2) + F.FASIE / 2 - (F.LOC.camp.z + F.LOC.camp.a / 2)) < 1e-9);
});
test('tractorul merge după deget, cu viteza lui și niciodată înapoi', () => {
  assert.equal(F.inainteaza(0.5, 0.2, 0.05), 0.5);
  assert.equal(F.inainteaza(0.99, 5, 1), 1);
  assert.ok(Math.abs(F.inainteaza(0, 1, 1, 4.2) - 0.5) < 1e-9); // 4,2 m din 8,4
  assert.equal(F.inainteaza(0, 0.1, 1), 0.1);
});
test('prin ușa grajdului încape vaca doar la una din trei', () => {
  assert.deepEqual(F.USI.filter(F.incape).map((u) => u.fel), ['buna']);
});
test('fiecare gol din gard are scândura lui, iar celelalte sunt prea scurte sau prea lungi', () => {
  const l = F.GOLURI.map((g) => g.l);
  assert.equal(new Set(l).size, 3);
  assert.equal(F.potrivire(2.2, 1), -1); assert.equal(F.potrivire(1, 1.6), 1); assert.equal(F.potrivire(1.6, 1.6), 0);
  F.GOLURI.forEach((g, i) => { const n = F.GOLURI[i + 1]; if (n) assert.ok(g.x + g.l < n.x); assert.ok(g.x >= F.LOC.tarc.x - F.LOC.tarc.l / 2 && g.x + g.l <= F.LOC.tarc.x + F.LOC.tarc.l / 2); });
});
test('doar sub sticlă e și lumină, și cald', () => assert.deepEqual(Object.keys(F.HUSE).filter(F.cresc), ['sticla']));
test('un singur loc al aspersorului udă toate fâșiile, celelalte măcar una', () => {
  const n = F.ASPERSOR.map((p) => F.udate(p).length);
  assert.equal(n[0], 3);
  assert.ok(n.slice(1).every((k) => k > 0 && k < 3), String(n));
});
test('fiecare animal are altă mâncare', () => assert.equal(new Set(Object.values(F.MANCARE)).size, 4));
test('ouăle se numără până la patru, iar un cuib e fără ouă', () => { assert.equal(F.totalOua, 4); assert.equal(F.OUA.filter((n) => !n).length, 1); });
test('comenzile de la piață cer 2 sau 3 lucruri, iar ce mai trebuie scade', () => {
  for (const c of F.COMENZI) assert.ok(c.length >= 2 && c.length <= 3 && c.every((m) => F.MARFA.includes(m)));
  assert.deepEqual(F.maiTrebuie(['oua', 'oua', 'lapte'], ['oua']), ['lapte', 'oua']);
  assert.deepEqual(F.maiTrebuie(['oua'], ['oua']), []);
});
test('la ferma liberă, treburile se țin lanț: arat, semănat, udat, tăiat și iar arat', () => {
  let s = 0; const facute = [];
  for (let i = 0; i < 6; i++) { facute.push(F.TREABA[s]); s = F.dupaTreaba(s); }
  assert.deepEqual(facute, ['ara', 'seamana', 'uda', 'taie', 'ara', 'seamana']);
});
test('un lucru ajunge mereu pe iarbă, oricât de aiurea e lăsat', () => {
  assert.ok(!F.ePeIarba(F.LOC.grajd.x, F.LOC.grajd.z)); assert.ok(!F.ePeIarba(F.LOC.camp.x, F.LOC.camp.z)); assert.ok(!F.ePeIarba(0, F.DRUM_Z)); assert.ok(F.ePeIarba(F.LOC.tarc.x, F.LOC.tarc.z));
  for (let x = -20; x <= 20; x += 2.5) for (let z = -12; z <= 14; z += 2) { const p = F.locBun(x, z); assert.ok(F.ePeIarba(p.x, p.z), `${x},${z}`); }
  assert.deepEqual(F.locBun(-1, 6), { x: -1, z: 6 });
});
test('locul dat unui lucru rămâne bun și după salvare, iar cele puse singure nu se calcă', () => {
  for (let i = 0; i < 1500; i++) { const p = F.locBun(((i * 7.31) % 22) - 11, ((i * 3.17) % 18) - 9), q = F.citita({ puse: [{ fel: 'oaie', ...JSON.parse(JSON.stringify(p)) }] }).puse[0]; assert.ok(q && q.x === p.x && q.z === p.z, `${p.x},${p.z}`); assert.equal(p.x, +p.x.toFixed(2)); }
  const puse = []; for (let i = 0; i < F.CEL_MULT; i++) puse.push(F.locBun(-1, 6, puse));
  puse.forEach((a, i) => puse.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 1)));
});
test('ferma salvată se citește și când datele sunt stricate', () => {
  assert.deepEqual(F.citita(null), { fasii: [3, 3, 3], puse: [] });
  assert.deepEqual(F.citita({ fasii: [1, 9, 'x'], puse: [{ fel: 'vaca', x: -1, z: 6 }, { fel: 'dragon', x: 0, z: 6 }, { fel: 'oaie', x: 4.4, z: 2 }, null] }), { fasii: [1, 3, 3], puse: [{ fel: 'vaca', x: -1, z: 6 }] });
  assert.equal(F.citita({ puse: Array(40).fill({ fel: 'oaie', x: 0, z: 6 }) }).puse.length, F.CEL_MULT);
});

// ---- pământul nou, rundele 14–23 ----
test('ferma are 24 de runde, iar cea liberă e ultima', () => { assert.equal(F.ETAPE.length, 24); assert.equal(F.ETAPE.at(-1), 'libera'); });
test('pe pământul nou nimic nu se calcă, totul e dincolo de pârâu și în fața drumului', () => {
  const l = Object.entries(F.LOC2);
  for (const [n, o] of l) assert.ok(o.x - o.l / 2 > F.PARAU.x + F.PARAU.l / 2 && o.z + o.a / 2 < F.DRUM_Z - 1, n);
  l.forEach(([n, a], i) => l.slice(i + 1).forEach(([m, b]) => assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 - 1e-9 || Math.abs(a.z - b.z) >= (a.a + b.a) / 2 - 1e-9, `${n} și ${m}`)));
  assert.ok(F.PARAU.x - F.PARAU.l / 2 > 11);
});
test('podul: o singură grindă ajunge pe celălalt mal și ține tractorul', () => {
  const l = Object.keys(F.GRINZI);
  assert.deepEqual(l.filter(F.ajunge), ['subtire', 'groasa']); assert.deepEqual(l.filter((g) => F.ajunge(g) && F.tine(g)), ['groasa']);
  assert.equal(F.STALPI.map(F.faraSprijin).indexOf(Math.min(...F.STALPI.map(F.faraSprijin))), 1);
  assert.equal(F.faraSprijin(0), 1.3);
  assert.equal(F.inaltPod(0), 0.5); assert.equal(F.inaltPod(4), 0); assert.ok(Math.abs(F.inaltPod(-2.5) - 0.25) < 1e-9);
});
test('un singur dop e cât gaura', () => assert.deepEqual(Object.keys(F.DOPURI).filter((d) => F.DOPURI[d] === F.GAURA), ['bun']));
test('niciun stăvilar nu udă stratul din dreptul lui, iar fiecare strat are unul', () => {
  assert.deepEqual([0, 1, 2].map(F.stavilarul), [2, 0, 1]);
  F.SANTURI.forEach((s, i) => assert.notEqual(s, i));
});
test('moara: în fiecare gol intră o singură roată', () => {
  assert.deepEqual([0, 1, 2].map((i) => Math.round(F.intreAxe(i) * 100)), [112, 108, 92]);
  assert.deepEqual(Object.keys(F.ROTI).map((r) => F.angrenaj(F.intreAxe(0), F.AX.sus, F.ROTI[r])), [-1, -1, 0]);
  assert.deepEqual(['mica', 'mijlocie'].map((r) => F.angrenaj(F.intreAxe(1), F.ROTI.mare, F.ROTI[r])), [0, 1]);
  assert.equal(F.angrenaj(F.intreAxe(2), F.ROTI.mica, F.AX.jos), 0);
  assert.deepEqual([0.4, 0.72, 0.36, 0.56].map(F.dintii), [10, 18, 9, 14]);
  assert.equal(F.invarte(1, 0.72, 0.36), -2); // roata de două ori mai mică se învârte de două ori mai repede, invers
});
test('pâinea iese rumenă doar la mijloc, iar focul arde doar cu lemne uscate', () => {
  assert.deepEqual(F.LA_FOC.map(F.coace), ['arsa', 'rumena', 'cruda']);
  assert.equal(Object.values(F.ALUAT).filter(Boolean).length, 3); assert.equal(Object.values(F.LEMNE).filter((l) => l === 'arde').length, 1);
});
test('sitele sortează merele doar de la gaura mică la cea mare', () => {
  assert.deepEqual(F.MERE.map((m) => F.cade(m, F.SITE_BUNE)), [0, 1, 2, 1, 0, 2, 0, 1, 1]);
  assert.ok(F.MERE.every((m) => F.cade(m, ['mare', 'mica', 'mijlocie']) === 0));
});
test('centrifuga stă liniștită doar cu ramele față în față', () => { assert.equal(F.dezechilibru([0, 2]), false); assert.equal(F.dezechilibru([0, 1]), true); assert.equal(F.dezechilibru([0, 3]), true); assert.equal(F.dezechilibru([0]), true); });
test('la fiecare pas, un singur loc îndreaptă remorca', () => {
  assert.deepEqual(F.REMORCA.map(F.drept), [1.1, -0.4, -0.75]);
  for (const r of F.REMORCA) assert.equal(r.locuri.filter((x) => F.inclinare([...r.pusi, x]) === 0).length, 1);
  assert.ok(Math.abs(F.inclinare([-1.1]) + 0.132) < 1e-9); assert.equal(F.inclinare([1.1, 1.1]), 0.16);
});
test('un singur petic oprește ploaia și un singur zăvor ține vântul', () => {
  assert.deepEqual(Object.keys(F.PETICE).filter(F.nuPloua), ['bun']); assert.deepEqual(Object.keys(F.ZAVOARE).filter((z) => F.ZAVOARE[z] >= F.VANT), ['bara']);
});
test('la cântar, o singură greutate îl îndreaptă', () => {
  assert.deepEqual(F.CANTAR.map((c) => F.GREUTATI.filter((g) => F.maiGreu(c, g) === 0)), [[2], [3]]);
  assert.equal(F.maiGreu({ dovleac: 3, pus: 1 }, 3), 1); assert.equal(F.maiGreu({ dovleac: 3, pus: 1 }, 1), -1);
});
test('steagurile se repetă din trei în trei, iar cele care lipsesc au în stânga tot modelul', () => {
  F.FANIOANE.forEach((c, i) => { if (i > 2) assert.equal(c, F.FANIOANE[i - 3]); });
  F.LIPSA.forEach((i) => assert.ok(i >= 3));
});

test('baloții de deasupra stau pe rândul al doilea, nu în aer', () => {
  assert.equal(F.rand([], 0), 0);
  assert.equal(F.rand([-1.1, 1.1, 0.4, -0.4], 0.75), 1); // pe doi baloți deodată
  assert.equal(F.rand([-1.1, 1.1, 0.4, -0.4, 0.75], -0.75), 1);
  assert.equal(F.rand([0, 0], 0), 2);
});
