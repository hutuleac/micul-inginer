import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.min.js';
import { creeazaPaza } from '../js/trei/umbre.js';
import { topeste, strunjit, cutie, grup } from '../js/trei/unelte.js';

const lume = () => {
  const scena = new T.Scene(), soare = new T.DirectionalLight('#fff', 1), cub = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial());
  soare.shadow.mapSize.setScalar(1024); soare.shadow.camera.right = 5.12; // pragul: 5 mm
  soare.shadow.map = {}; cub.castShadow = true; scena.add(soare, soare.target, cub);
  const paza = creeazaPaza(scena, soare), pas = () => { scena.updateMatrixWorld(); return paza(); };
  return { scena, soare, cub, pas };
};

test('umbrele se refac doar când se mișcă ceva care le face', () => {
  const { scena, soare, cub, pas } = lume();
  assert.equal(pas(), true);
  assert.equal(pas(), false);
  cub.position.x = 0.003; assert.equal(pas(), false);
  cub.position.x = 0.006; assert.equal(pas(), true); // se adună de la ultima umbră, nu de la ultimul cadru
  assert.equal(pas(), false);
  cub.rotation.y = 0.1; assert.equal(pas(), true);
  soare.position.x = 2; assert.equal(pas(), true);
  cub.visible = false; assert.equal(pas(), true);
  assert.equal(pas(), false);
  cub.visible = true; assert.equal(pas(), true);
  const fara = new T.Mesh(cub.geometry, cub.material); scena.add(fara); assert.equal(pas(), false); // nu face umbră
  cub.geometry.attributes.position.needsUpdate = true; assert.equal(pas(), true);
  soare.shadow.map = null; assert.equal(pas(), true);
});

test('piesele lipite împart punctele și nu au triunghiuri turtite', () => {
  const m = new T.MeshStandardMaterial(), arie = (g) => { const p = g.attributes.position, ix = g.index?.array ?? [...Array(p.count).keys()], v = (i) => new T.Vector3().fromBufferAttribute(p, ix[i]); let s = 0, mic = Infinity; for (let i = 0; i < ix.length; i += 3) { const a = v(i), x = v(i + 1).sub(a).cross(v(i + 2).sub(a)).length() / 2; s += x; mic = Math.min(mic, x); } return { s, mic }; };
  const c = cutie(1, 2, 3, m), o = topeste(grup(c)).children[0].geometry;
  assert.equal(o.index.count, 36);
  assert.equal(o.attributes.position.count, 24);
  assert.ok(Math.abs(arie(o).s - 22) < 1e-5);
  // Un cilindru plin, cu colțurile dublate: două capace și o latură, câte 40 de felii.
  const s = topeste(grup(strunjit([[0, 0], [1, 0], [1, 1], [0, 1]], m))).children[0].geometry, a = arie(s);
  assert.ok(a.mic > 0);
  assert.ok(s.index.count / 3 <= 40 * 6);
  assert.ok(Math.abs(a.s - (2 * 20 * Math.sin(Math.PI / 20) + 80 * Math.sin(Math.PI / 40))) < 1e-3);
});
