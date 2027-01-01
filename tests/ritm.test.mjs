import test from 'node:test';
import assert from 'node:assert/strict';
import { cadenta, felul, inScena, creeazaDegetul, creeazaEcranul, PAUZA, VIU, IUTE, BLAND, STA } from '../js/ritm.js';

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

test('pe un ecran de 60 Hz iese 60 sau 30, pe unul de 120 Hz, 40 sau 30', () => {
  const peSecunda = (hz, pas) => { let n = 0, trecut = 0; for (let i = 0; i < hz; i++) { trecut += 1000 / hz; if (trecut >= pas) { n++; trecut = 0; } } return n; };
  assert.equal(peSecunda(60, VIU), 60);
  assert.equal(peSecunda(120, IUTE), 40);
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

test('ecranul iute se află din treizeci de cadre și rămâne așa', () => {
  const e = creeazaEcranul(), merge = (ms, n) => { let r; for (let i = 0; i < n; i++) r = e(ms); return r; };
  assert.equal(merge(16.7, 60), false);
  assert.equal(merge(8.3, 30), true);
  assert.equal(merge(33, 90), true);
  assert.equal(cadenta({ deget: true, iute: true }), IUTE);
  assert.equal(cadenta({ iute: true }), BLAND);
});

test('jocul e lăsat singur după trei minute fără deget', () => {
  const d = creeazaDegetul();
  assert.equal(d.parasit(PAUZA - 1), false);
  assert.equal(d.parasit(PAUZA + 1), true);
  d.apasa(1, PAUZA); assert.equal(d.parasit(PAUZA * 5), false); // ține apăsat
  d.ridica(1, PAUZA * 5); assert.equal(d.parasit(PAUZA * 6), false);
  assert.equal(d.parasit(PAUZA * 6 + 1), true);
});
