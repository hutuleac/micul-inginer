// „Șantierul”, în 3D: copilul conduce buldozerul și excavatorul.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../utilaje.js';

export default scena3d({
  id: 'utilaje',
  runde: RUNDE,
  replici: ['utilaje-impinge', 'utilaje-lama', 'utilaje-peste', 'utilaje-neted', 'utilaje-brat', 'utilaje-cot', 'utilaje-cupa', 'utilaje-intoarce', 'utilaje-goleste', 'utilaje-gata', 'utilaje-sapa', 'utilaje-incarca', 'utilaje-singur'],
  incarca: () => import('../trei/utilaje.js'),
  modele: (runda) => import('../trei/santier.js').then((m) => m.incarcaUtilajele(runda < 2 ? ['buldozer'] : ['excavator', 'basculanta'])),
});
