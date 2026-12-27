import test from 'node:test';
import assert from 'node:assert/strict';
import { bucati, plutesc } from '../tools/artefacte.js';

// Un cub de latură `l`, cu colțul de jos în (x, y, z): 12 triunghiuri.
function cub(x, y, z, l = 1) {
  const c = (i) => [x + (i & 1 ? l : 0), y + (i & 2 ? l : 0), z + (i & 4 ? l : 0)];
  const fete = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  return new Float32Array(fete.flatMap(([a, b, d, e]) => [a, b, d, a, d, e].flatMap(c)));
}
const lipite = (...l) => new Float32Array(l.flatMap((t) => [...t]));

test('o plasă lipită se desface în piesele ei', () => {
  assert.equal(bucati(lipite(cub(0, 0, 0), cub(5, 0, 0))).length, 2);
});

test('stiva așezată stă, balotul cu gol sub el plutește', () => {
  const piese = [{ t: cub(0, 0, 0), nume: 'jos' }, { t: cub(0.2, 1, 0.2, 0.6), nume: 'sus' }, { t: cub(3, 1.3, 0), nume: 'aer' }];
  const r = plutesc(piese);
  assert.equal(r.length, 1);
  assert.equal(r[0].nume, 'aer');
  assert.equal(r[0].gol, 1.3);
});

test('ce se sprijină pe ceva care plutește plutește și el, într-un singur grup', () => {
  const r = plutesc([{ t: cub(0, 2, 0), nume: 'a' }, { t: cub(0, 3, 0), nume: 'b' }]);
  assert.equal(r.length, 1);
  assert.equal(r[0].bucati, 2);
});

test('pe un deal se stă pe teren, nu pe y = 0; ce e deasupra lui tot plutește', () => {
  // O pantă lată: y = x / 10. Cuburile au fața de jos atinsă de ea într-un colț.
  const teren = new Float32Array([0, 0, -50, 100, 10, -50, 100, 10, 50, 0, 0, -50, 100, 10, 50, 0, 0, 50]);
  const piese = [{ t: cub(20, 2, 0), nume: 'pe deal' }, { t: cub(40, 4.6, 0), nume: 'aer' }];
  assert.deepEqual(plutesc(piese, { teren: [teren] }).map((g) => g.nume), ['aer']);
});

test('ce e lat și mult deasupra (un nor, un acoperiș) nu ține nimic', () => {
  const nor = new Float32Array([0, 20, -50, 100, 20, -50, 100, 20, 50]);
  assert.equal(plutesc([{ t: cub(60, 5, -40), nume: 'aer' }], { teren: [nor] }).length, 1);
});

test('unde terenul coboară sub zero, hotărăște golul până la el, nu y = 0', () => {
  const vale = new Float32Array([0, -2, -50, 100, -2, -50, 100, -2, 50]);
  const piese = [{ t: cub(60, -2, -40), nume: 'jos' }, { t: cub(80, -0.5, -40), nume: 'aer' }];
  assert.deepEqual(plutesc(piese, { teren: [vale] }).map((g) => g.nume), ['aer']);
});
