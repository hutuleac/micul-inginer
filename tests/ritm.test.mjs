import test from 'node:test';
import assert from 'node:assert/strict';
import { cadenta, felul, inScena, creeazaDegetul, VIU, BLAND, STA } from '../js/ritm.js';

const anim = (activa, tine) => ({ isActive: () => activa, totalDuration: () => tine });

test('o mișcare cu sfârșit cere tot ritmul, una fără sfârșit nu', () => {
  assert.equal(felul([]), null);
  assert.equal(felul([anim(false, 2)]), null);
  assert.equal(felul([anim(true, 1e12)]), 'bland');
  assert.equal(felul([anim(true, 1e12), anim(true, 2)]), 'viu');
  assert.equal(felul([anim(true, 2), anim(true, 1e12)]), 'viu');
});

test('ce se mișcă doar în desen nu cere scena 3D din nou', () => {
  const pe = (tinte, vars = {}) => ({ ...anim(true, 2), vars, targets: () => tinte }), desen = { nodeType: 1 }, piesa = { x: 0 };
  const lant = (...copii) => ({ ...anim(true, 2), getChildren: () => copii });
  assert.equal(inScena(pe([desen])), false);
  assert.equal(inScena(pe([desen, piesa])), true);
  assert.equal(inScena(pe([desen], { onUpdate() {} })), true);
  assert.equal(inScena(lant(pe([desen]))), false);
  assert.equal(inScena(lant(pe([desen]), pe([piesa]))), true);
  assert.equal(felul([pe([desen])], inScena), null);
});

test('cât de des se desenează', () => {
  assert.equal(cadenta({ deget: true, linistita: true }), VIU);
  assert.equal(cadenta({ misca: true }), VIU);
  assert.equal(cadenta({ animatii: 'viu', linistita: true }), VIU);
  assert.equal(cadenta({ animatii: 'bland', linistita: true }), BLAND);
  assert.equal(cadenta({}), BLAND);
  assert.equal(cadenta({ linistita: true }), STA);
});

test('pe un ecran de 60 Hz iese 60 sau 30, pe unul de 120 Hz la fel', () => {
  const peSecunda = (hz, pas) => { let n = 0, trecut = 0; for (let i = 0; i < hz; i++) { trecut += 1000 / hz; if (trecut >= pas) { n++; trecut = 0; } } return n; };
  assert.equal(peSecunda(60, VIU), 60);
  assert.equal(peSecunda(120, VIU), 60);
  assert.equal(peSecunda(60, BLAND), 30);
  assert.equal(peSecunda(120, BLAND), 30);
});

test('degetul ține ritmul cât e pe ecran și încă puțin după', () => {
  const d = creeazaDegetul();
  assert.equal(d.aici(0), false);
  d.apasa(1, 100); d.apasa(2, 200); d.ridica(2, 300);
  assert.equal(d.aici(60000), true); // primul încă ține
  d.ridica(1, 60000);
  assert.equal(d.aici(61000), true);
  assert.equal(d.aici(62000), false);
});
