// „Casa mea crește”, în 3D: piscina de lângă casă.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../creste.js';

export default scena3d({
  id: 'creste',
  runde: RUNDE,
  replici: ['creste-forma', 'creste-nu-incape', 'creste-pune', 'creste-piscina',
    'creste-umple', 'creste-varsa', 'creste-pluteste', 'creste-fund', 'creste-plutesc',
    'creste-frunze', 'creste-circuit', 'creste-verde', 'creste-sta', 'creste-baie', 'creste-curata'],
  incarca: () => import('../trei/creste.js'),
  modele: () => import('../trei/santier.js').then((m) => m.incarcaUtilajele([])),
});
