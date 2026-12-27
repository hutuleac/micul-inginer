// „Curse”, în 3D: copilul își alege mașina și o conduce pe circuit.
import { scena3d } from '../scena3d.js';
import { RUNDE, GARAJ } from '../curse.js';

export default scena3d({
  id: 'curse',
  runde: RUNDE.length,
  replici: ['curse-alege', 'curse-condu', 'curse-pui', 'curse-rascruce', 'curse-inghetata', 'curse-rabla', 'curse-inel', 'curse-turbo', 'curse-boxe', 'curse-roti', 'curse-prinde', 'curse-foc', 'curse-stinge', 'curse-pista', 'curse-iar', 'curse-gata'],
  incarca: () => import('../trei/cursa.js'),
  // Mașinile de ales; adversarii vin cât se uită copilul la ele.
  modele: (runda) => import('../trei/masini.js').then((m) => { const r = RUNDE[runda], ale = r.liber ? GARAJ[0] : r.masini; m.incarcaMasinile(r.rivali).catch(() => {}); return m.incarcaMasinile(ale); }),
});
