import test from 'node:test';
import assert from 'node:assert/strict';
import { FORME, GOL, UNGHIURI, raza, laGol, incape, formaBuna } from '../js/creste.js';

const aproape = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('piscina: în fiecare groapă încape o singură formă', () => {
  for (const g of FORME) assert.deepEqual(FORME.filter((f) => incape(f, g)), [g]);
});
test('piscina: marginile, din măsurile formelor', () => {
  aproape(raza('rotunda', 1), 2.15); aproape(raza('lunga', 0), 3.2); aproape(raza('lunga', Math.PI / 2), 1.35);
  aproape(raza('fasole', Math.PI / 2), 0.7); aproape(raza('fasole', -Math.PI / 2), 2.05); // 2,05 − 1,35 în față
});
test('piscina: orice groapă stă în golul din iarbă, cu loc de margine', () => {
  for (const f of FORME) for (const u of UNGHIURI) assert.ok(raza(f, u) + 0.25 < Math.hypot(...laGol(u)), `${f} ${u}`);
  aproape(laGol(0)[0], GOL.l / 2);
});
test('piscina: o formă necunoscută din memorie nu strică runda', () => { assert.equal(formaBuna('patrat'), 'fasole'); assert.equal(formaBuna(undefined), 'fasole'); assert.equal(formaBuna('lunga'), 'lunga'); });
