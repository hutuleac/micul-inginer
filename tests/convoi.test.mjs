import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, sirul, grupuri, loculDin, PAS } from '../js/convoi.js';
import { convoiul } from '../js/desen-convoi.js';
import { readFileSync } from 'node:fs';
import { RUNDE_NOI, inceput, loculSir, nota } from '../js/sir.js';
import { piesa } from '../js/desen-sir.js';
import { LUMI } from '../js/lumi-sir.js';
import { FINALE } from '../js/final-sir.js';
import convoi from '../js/scene/convoi.js';

const fel = (v) => v.split(':')[0];
// Se repetă la fiecare p locuri, cu p cel mult jumătate din șir: grupul se vede cel puțin de două ori.
const seRepeta = (s) => Array.from({ length: Math.floor(s.length / 2) }, (_, i) => i + 1).some((p) => s.every((v, i) => i < p || v === s[i - p]));

test('ce lipsește, scris de mână pentru fiecare rundă', () => {
  assert.deepEqual(RUNDE.map((r) => r.lipsa.map((i) => fel(sirul(r)[i])).join(' ')), [
    'autobuz', 'camion', 'pompieri', 'porsche', 'autobuz', 'pompieri', 'porsche tractor', 'tractor', 'pompieri', 'masina camion', 'autobuz', 'masina masina camion',
  ]);
});

test('un singur răspuns bun: orice altă completare strică șirul', () => {
  for (const r of RUNDE) {
    let completari = [sirul(r)];
    for (const i of r.lipsa) completari = completari.flatMap((s) => r.tava.map((v) => s.with(i, v)));
    const bune = new Set(completari.filter(seRepeta).map((s) => s.join()));
    assert.deepEqual([...bune], [sirul(r).join()]);
  }
});

test('trei variante diferite, iar grupul întreg se vede măcar o dată înainte de gol', () => {
  for (const r of RUNDE) {
    assert.equal(new Set(r.tava).size, 3);
    assert.ok(r.lipsa.every((i) => r.tava.includes(sirul(r)[i])));
    assert.ok(r.lipsa[0] >= r.grup.length && r.n >= 2 * r.grup.length);
  }
});

test('convoiul încape pe ecran și fiecare vehicul are desen', () => {
  for (const r of RUNDE) {
    const x = loculDin(r.n);
    assert.ok(x(0) - PAS / 2 > 36 && x(r.n - 1) + PAS / 2 < 1080, String(r.n));
    assert.deepEqual(grupuri(r).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)), Array.from({ length: r.n }, (_, i) => i));
    for (const v of new Set([...r.grup, ...r.tava])) { assert.match(convoiul(v), /class="roata/); assert.doesNotMatch(convoiul(v), /\sid="|undefined|NaN/); }
  }
});

// ---- rundele 13–26 ----
const parti = (s, k) => s.map((v) => v.split(':')[k]);
const perioada = (s, p) => s.every((v, i) => i < p || v === s[i - p]);
const numere = (s) => parti(s, 1).map(Number);
// Rândul ține culoarea (a treia parte), coloana ține forma (a doua).
const patrat = (s) => { const f = parti(s, 1), c = parti(s, 2); return s.every((_, i) => c[i] === c[3 * Math.floor(i / 3)] && f[i] === f[i % 3]); };
// Regula fiecărei runde, scrisă aici din nou, nu luată din joc.
const REGULI = {
  omida: seRepeta, colier: seRepeta, roata: (s) => perioada([...s, ...s], 3), cor: seRepeta,
  turnuri: (s) => numere(s).every((v, i, l) => !i || v === l[i - 1] + 1), papusi: (s) => numere(s).every((v, i, l) => !i || v > l[i - 1]), // 1 e cea mai mare
  rachete: (s) => numere(s).every((v, i, l) => !i || v === (l[i - 1] + 90) % 360),
  fluture: (s) => [0, 1, 2, 3].every((i) => s[i] === s[i + 4]), rufe: (s) => s.every((v, i) => v === s[7 - i]),
  lampioane: (s) => perioada(parti(s, 1), 3) && perioada(parti(s, 2), 2), patura: patrat, cutie: patrat,
  fructe: (s) => /^MB(MMB)(MMMB)$/.test(s.map((v) => ({ mar: 'M', banana: 'B' })[v] ?? '?').join('')),
};
const cuReguli = RUNDE_NOI.filter((r) => !r.liber);

test('rundele noi: ce lipsește, scris de mână', () => {
  assert.equal(convoi.runde, 26);
  assert.deepEqual(RUNDE_NOI.map((r) => (r.liber ? 'liber' : r.lipsa.map((i) => r.sir[i]).join(' '))), [
    'segment:galben:mic', 'margea:stea:galben', 'turn:5 turn:6', 'margea:stea:galben margea:inima:rosu', 'racheta:270', 'papusa:4', 'cabina:rosu:urs cabina:albastru:pisica',
    'pantaloni:albastru rochie:rosu', 'lampion:rotund:galben lampion:casa:rosu', 'petic:cerc:galben petic:inima:albastru', 'banana', 'broasca', 'bomboana:patrat:galben', 'liber',
  ]);
});

test('rundele noi: din trei variante, una singură respectă regula', () => {
  for (const r of cuReguli) {
    let completari = [r.sir];
    for (const i of r.lipsa) completari = completari.flatMap((s) => r.tava.map((v) => s.with(i, v)));
    assert.equal(new Set(r.tava).size, 3, r.lume);
    assert.deepEqual(completari.filter(REGULI[r.lume]).map(String), [String(r.sir)], r.lume);
    // Nici ca șir care se repetă altfel nu merge altă variantă.
    if (r.lume !== 'cor') assert.ok(completari.filter(seRepeta).every((s) => String(s) === String(r.sir)), r.lume);
  }
});

test('intrusul: un singur loc și o singură piesă repară șirul', () => {
  const cu = RUNDE_NOI.filter((r) => r.intrus);
  assert.deepEqual(cu.map((r) => r.intrus.loc), [4, 4]);
  for (const r of cu) {
    const stricat = inceput(r), feluri = [...new Set([...r.sir, ...r.tava])];
    assert.ok(!REGULI[r.lume](stricat), r.lume);
    const reparari = stricat.flatMap((_, i) => feluri.filter((v) => REGULI[r.lume](stricat.with(i, v))).map((v) => `${i} ${v}`));
    assert.deepEqual(reparari, [`${r.intrus.loc} ${r.sir[r.intrus.loc]}`], r.lume);
  }
});

test('rundele noi: piesele au desen și notă, încap și nu se calcă', () => {
  for (const r of RUNDE_NOI) {
    const x = loculSir(r), locuri = r.sir.map((_, i) => x(i));
    for (const v of new Set([...r.sir.filter(Boolean), ...r.tava])) assert.doesNotMatch(piesa(v), /\sid="|undefined|NaN|data-lipsa/, v);
    for (const v of r.tava) for (const i of r.lipsa) assert.ok(nota(r, i, v) > 200, `${r.lume} ${v}`);
    for (const p of locuri) assert.ok(p.x > 100 && p.x < 1040 && p.y > 80 && p.y < 510, r.lume);
    const minim = Math.min(...locuri.flatMap((p, i) => locuri.slice(i + 1).map((q) => Math.hypot(p.x - q.x, p.y - q.y))));
    assert.ok(minim >= (r.intrus ? 128 : 92), `${r.lume} ${minim}`); // la intrus, fiecare piesă se atinge
    assert.ok(LUMI[r.lume] && FINALE[r.lume], r.lume);
    assert.deepEqual([...new Set(r.grupe.flat())].sort(), r.sir.map((_, i) => i), r.lume);
  }
});

test('replicile rundelor noi sunt declarate', () => {
  const cod = ['sir', 'joc-sir'].map((f) => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('');
  for (const [, id] of cod.matchAll(/'(convoi-[a-z]+)'/g)) assert.ok(convoi.replici.includes(id), id);
});
