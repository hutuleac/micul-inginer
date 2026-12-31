// „Șantierul”, în 3D: copilul conduce buldozerul și excavatorul.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../utilaje.js';

export default scena3d({
  id: 'utilaje',
  runde: RUNDE,
  replici: ['utilaje-impinge', 'utilaje-lama', 'utilaje-peste', 'utilaje-neted', 'utilaje-brat', 'utilaje-cot', 'utilaje-cupa', 'utilaje-intoarce', 'utilaje-goleste', 'utilaje-gata', 'utilaje-sapa', 'utilaje-incarca', 'utilaje-singur',
    'utilaje-inapoi', 'utilaje-bena', 'utilaje-umple', 'utilaje-mai', 'utilaje-varsa', 'utilaje-plin', 'utilaje-piatra',
    'utilaje-amesteca', 'utilaje-invarte', 'utilaje-beton', 'utilaje-toarna', 'utilaje-fundatie', 'utilaje-liber', 'utilaje-bravo'],
  incarca: () => import('../trei/utilaje.js'),
  modele: (runda) => import('../trei/santier.js').then((m) => m.incarcaUtilajele(runda === 8 ? ['excavator', 'basculanta', 'buldozer', 'betoniera'] : runda < 1 ? ['buldozer'] : runda === 5 ? ['basculanta'] : runda > 5 ? ['betoniera'] : ['excavator', 'basculanta'])),
});
