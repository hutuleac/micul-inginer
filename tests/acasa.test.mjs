import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { JOCURI, DOSARE, dosarulLui } from '../js/acasa.js';
import { arataDosar, locInDosar } from '../js/loc.js';
import { arataAcasa, LOCURI, eSeara } from '../js/harta.js';

const scene = await Promise.all(readdirSync(new URL('../js/scene/', import.meta.url)).map(async (f) => (await import(`../js/scene/${f}`)).default));
// Remorca și roțile duble nu au fișier în js/scene: sunt făcute în js/aduna.js.
const IDURI = [...scene.map((s) => s.id), 'remorca', 'perechi'];
const LIBERE = ['liber', 'masina', 'construiesc', 'blocul', 'oras'];
const stadii = Object.fromEntries(IDURI.filter((id) => !LIBERE.includes(id)).map((id) => [id, { total: 3, facute: [], acum: null, gata: false }]));
const ecran = (arata, ...rest) => { const svg = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null }; arata(svg, ...rest); return svg.innerHTML; };
const carduri = (html) => [...html.matchAll(/data-joc="(\w+)"/g)].map((m) => m[1]);

test('acasă sunt doar cele patru locuri, iar fiecare joc e într-unul singur', () => {
  assert.deepEqual(carduri(ecran(arataAcasa, { stadii, ora: 12 })).sort(), ['atelier', 'construim', 'drumuri', 'numere']);
  assert.deepEqual(Object.keys(LOCURI).sort(), Object.keys(DOSARE).sort());
  const jocuri = Object.keys(DOSARE).flatMap((d) => carduri(ecran(arataDosar, () => {}, stadii, d)));
  assert.deepEqual(jocuri.sort(), [...IDURI].sort());
  for (const d of Object.keys(DOSARE)) assert.ok(!JOCURI[d], `${d} e și joc`);
  assert.equal(dosarulLui('roti'), 'atelier');
  assert.equal(dosarulLui('convoi'), 'numere');
});

test('ultimul joc jucat apare acasă doar dacă există', () => {
  assert.ok(!ecran(arataAcasa, { stadii, ora: 12 }).includes('data-continua'));
  assert.ok(ecran(arataAcasa, { stadii, ora: 12, ultimul: 'casa' }).includes('data-continua="casa"'));
});

test('cardurile dintr-un loc încap pe ecran, deasupra butoanelor, și după ce vin jocuri noi', () => {
  for (let n = 1; n <= 12; n++) {
    const locuri = Array.from({ length: n }, (_, i) => locInDosar(i, n));
    for (const [i, a] of locuri.entries()) {
      assert.ok(a.l >= 128 && a.h >= 128, `${n}: card prea mic`);
      assert.ok(a.x - a.l / 2 >= 10 && a.x + a.l / 2 <= 1123 && a.y - a.h >= 180 && a.y + 42 * a.marime <= 655, `${n}/${i} iese din ecran`);
      for (const b of locuri.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= a.l + 8 || Math.abs(a.y - b.y) >= Math.max(a.h, b.h) + 42, `${n}/${i} se suprapune`);
    }
  }
});

test('fiecare joc și fiecare loc își are imaginea', async () => {
  const { existsSync } = await import('node:fs');
  for (const d of Object.keys(DOSARE)) for (const seara of [false, true]) for (const [, f] of ecran(arataDosar, () => {}, stadii, d, seara).matchAll(/href="([^"]+)"/g)) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
});

test('seara ține de la 19 la 7', () => {
  assert.deepEqual([0, 6, 7, 12, 18, 19, 23].map(eSeara), [true, true, false, false, false, true, true]);
});

test('fiecare joc are gazda locului lui, iar ursul din mașina mică n-are și fața mirată', async () => {
  const { gazdaJocului, gazda } = await import('../js/acasa.js'), { MASINA_MICA } = await import('../js/scene/roti.js'), { existsSync } = await import('node:fs');
  for (const id of IDURI) for (const [, f] of gazda(gazdaJocului(id), 0, 0, 100).matchAll(/href="([^"]+)"/g)) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${id}: ${f}`);
  assert.ok(MASINA_MICA.includes('urs-cap.webp') && !MASINA_MICA.includes('urs-cap-mirat'));
});
