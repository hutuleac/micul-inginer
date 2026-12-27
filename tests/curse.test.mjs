import test from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITE, circuit, lucrurile, LUCRURI, GARAJ, RUNDE, ROTI, deAles, creeazaCursa } from '../js/curse.js';
import { JUMATATE, peCircuit } from '../js/circuit.js';

const DT = 1 / 60, departe = (a, b) => Math.hypot(...a.map((q, i) => q - b[i]));
// Cum conduce un copil: deloc, bine (ia fulgerele și apasă turbo) sau la întâmplare.
const CUM = { deloc: () => null, bine: (k) => { k.turbo(); return k.sfat(); }, aiurea: (k, t) => Math.sin(t * 1.3) * 5 };
function joaca(R, cum, pe) {
  const k = creeazaCursa(R, pe), n = {};
  let t = 0;
  for (; !k.gata && t < 200; t += DT) k.pas(DT, CUM[cum](k, t)).forEach((e) => { n[e.fel] = (n[e.fel] ?? 0) + 1; });
  return { k, n, t };
}
const curse = RUNDE.filter((R) => !R.liber);

test('circuitele se închid, fără trepte și fără viraje mai strânse decât drumul', () => {
  for (const id in CIRCUITE) {
    const { v, n, lung } = circuit(id);
    assert.ok(lung > 300, id);
    v.forEach((q, i) => {
      const d = departe(q.p, v[(i + 1) % n].p);
      assert.ok(d > 1.5 && d < 2.5, `${id} ${i}: ${d}`); // un pas are 2 m
      if (!q.bucla) assert.ok(Math.abs(q.cotit) < 1 / (JUMATATE + 3), `${id} ${i}`);
    });
    // Același loc de pe drum, un tur mai târziu.
    assert.ok(departe(peCircuit(circuit(id), 10, 2, 0).p, peCircuit(circuit(id), 10 + lung, 2, 0).p) < 0.01, id);
  }
});

test('în vârful loopingului mașina stă cu capul în jos', () => {
  for (const id of ['jucarii', 'spatiu']) assert.ok(circuit(id).v.some((q) => q.u[1] < -0.95), id);
});

test('fiecare cursă se termină, oricum ar conduce copilul, iar el nu e niciodată ultimul', () => {
  for (const R of curse) for (const cum in CUM) {
    const { k, t } = joaca(R, cum);
    assert.ok(k.gata, `${R.id} ${cum}`);
    assert.ok(t > 15 && t < 95, `${R.id} ${cum}: ${t.toFixed(0)} s`);
    assert.ok(k.locul() <= 2, `${R.id} ${cum}: locul ${k.locul()}`);
  }
});

test('cine conduce ajunge primul, iar cine doar se uită, al doilea', () => {
  for (const R of curse.filter((q) => q.rivali.length)) {
    assert.equal(joaca(R, 'bine').k.locul(), 1, R.id);
    assert.equal(joaca(R, 'deloc').k.locul(), 2, R.id);
  }
});

test('toate pistele merg și în cursa liberă', () => {
  const R = RUNDE.at(-1);
  assert.ok(R.liber);
  for (const id in CIRCUITE) assert.ok(joaca(R, 'aiurea', id).k.gata, id);
});

test('peste prăpastie se ajunge mereu dincolo', () => {
  const { la, cat } = CIRCUITE.canion.prapastie, R = RUNDE.find((q) => q.id === 'canion');
  for (const cum in CUM) {
    const k = creeazaCursa(R);
    for (let t = 0; !k.gata && t < 200; t += DT) {
      k.pas(DT, CUM[cum](k, t));
      const s = k.eu.s % k.lung;
      if (s > la + 0.8 && s < la + cat) assert.ok(k.eu.aer, `${cum}: la ${s.toFixed(1)} m e pe gol`);
    }
  }
});

test('pe rampă mașina urcă, nu trece prin ea', () => {
  const k = creeazaCursa(RUNDE.find((q) => q.id === 'canion')), varf = CIRCUITE.canion.prapastie.la - 1;
  let mijloc = null, sus = 0;
  while (k.eu.s < varf) { k.pas(DT, null); if (k.eu.s > varf - 3.5 && mijloc === null) mijloc = k.eu.h; if (!k.eu.aer) sus = Math.max(sus, k.eu.h); }
  // Rampa are 7 m lungime și 1,7 m înălțime: la jumătate, 0,85 m.
  assert.ok(mijloc > 0.84 && mijloc < 1.05, String(mijloc));
  assert.ok(sus > 1.4, String(sus));
});

test('lucrurile de pe drum există și stau pe el', () => {
  for (const id in CIRCUITE) for (const l of lucrurile(id)) {
    assert.ok(l.fel === 'prag' || LUCRURI[l.fel] || l.fel === 'fulger', `${id} ${l.fel}`);
    assert.ok(Math.abs(l.x) < JUMATATE, `${id} ${l.fel}`);
  }
});

test('la boxe sunt trei cauciucuri diferite, iar cel cerut e printre ele', () => {
  for (const cere of ROTI) { const t = deAles(cere); assert.equal(new Set(t).size, 3); assert.ok(t.includes(cere)); }
  // Ploaia cere roți de ploaie, ninsoarea, roți de iarnă.
  assert.equal(RUNDE.find((R) => R.vreme === 'ploaie').roti.cere, 'ploaie');
  assert.equal(RUNDE.find((R) => R.vreme === 'ninge').roti.cere, 'iarna');
});

test('garajul: cel mult trei mașini pe pagină, fiecare o singură dată', () => {
  assert.ok(GARAJ.every((p) => p.length <= 3));
  assert.equal(new Set(GARAJ.flat()).size, GARAJ.flat().length);
});

test('adversarii nu merg unul prin altul', () => {
  for (const R of curse.filter((q) => q.rivali.length)) for (const cum of ['deloc', 'bine']) {
    const k = creeazaCursa(R);
    let peste = 0, pasi = 0;
    for (let t = 0; !k.gata && t < 200; t += DT) {
      k.pas(DT, CUM[cum](k, t));
      pasi++;
      // O mașină are cam 4,4 m lungime și 1,9 m lățime.
      if (k.rivali.some((a, i) => k.rivali.slice(i + 1).some((b) => Math.abs(a.s - b.s) < 4 && Math.abs(a.x - b.x) < 1.7 && Math.abs(a.h - b.h) < 1))) peste++;
    }
    assert.ok(peste / pasi < 0.03, `${R.id} ${cum}: ${((100 * peste) / pasi).toFixed(1)}% din timp`);
  }
});
