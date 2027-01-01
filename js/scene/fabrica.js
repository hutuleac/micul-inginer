// „Fabrica de perne”, în 3D: de la pene și pânză până la perna gata.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../fabrica.js';

export default scena3d({
  id: 'fabrica',
  runde: RUNDE,
  replici: ['fabrica-descarca', 'fabrica-nu-aici', 'fabrica-absoarbe', 'fabrica-receptie',
    'fabrica-panza', 'fabrica-tipare-patrata', 'fabrica-tipare-rotunda', 'fabrica-tipare-lunga', 'fabrica-altfel', 'fabrica-gaura', 'fabrica-capac', 'fabrica-taie', 'fabrica-husa',
    'fabrica-ata', 'fabrica-coase', 'fabrica-intoarce', 'fabrica-gura-husei', 'fabrica-inchisa', 'fabrica-cusuta',
    'fabrica-sapun', 'fabrica-colorate', 'fabrica-invarte', 'fabrica-usuca', 'fabrica-curate',
    'fabrica-aer', 'fabrica-slab', 'fabrica-tare', 'fabrica-pereti', 'fabrica-sortat',
    'fabrica-umple', 'fabrica-prea-mult', 'fabrica-umplute',
    'fabrica-inchide', 'fabrica-proba', 'fabrica-prea-moale', 'fabrica-deschisa', 'fabrica-sare',
    'fabrica-cutia', 'fabrica-nu-incape', 'fabrica-prea-mare', 'fabrica-ridica', 'fabrica-incarca', 'fabrica-plecat',
    'fabrica-comanda', 'fabrica-destule', 'fabrica-comanda-gata',
    'fabrica-forma', 'fabrica-marimea', 'fabrica-desenul', 'fabrica-umplutura', 'fabrica-a-mea', 'fabrica-mea-gata'],
  incarca: () => import('../trei/fabrica.js'),
  modele: () => import('../trei/santier.js').then((m) => m.incarcaUtilajele([])),
});
