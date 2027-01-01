// „Fabrica de perne”, în 3D: de la pene și pânză până la perna gata.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../fabrica.js';

export default scena3d({
  id: 'fabrica',
  runde: RUNDE,
  replici: ['fabrica-descarca', 'fabrica-nu-aici', 'fabrica-absoarbe', 'fabrica-receptie',
    'fabrica-panza', 'fabrica-tipare-patrata', 'fabrica-tipare-rotunda', 'fabrica-tipare-lunga', 'fabrica-altfel', 'fabrica-gaura', 'fabrica-capac', 'fabrica-taie', 'fabrica-husa'],
  incarca: () => import('../trei/fabrica.js'),
  modele: () => import('../trei/santier.js').then((m) => m.incarcaUtilajele([])),
});
