// „Casa mea crește”, în 3D: piscina de lângă casă.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../creste.js';

export default scena3d({
  id: 'creste',
  runde: RUNDE,
  replici: ['creste-forma', 'creste-nu-incape', 'creste-pune', 'creste-piscina',
    'creste-umple', 'creste-varsa', 'creste-pluteste', 'creste-fund', 'creste-plutesc',
    'creste-frunze', 'creste-circuit', 'creste-verde', 'creste-sta', 'creste-baie', 'creste-curata',
    'creste-garaj', 'creste-garaj-scurt', 'creste-garaj-scund', 'creste-pereti', 'creste-garaj-gata',
    'creste-usa', 'creste-usa-motor', 'creste-usa-sina', 'creste-usa-role', 'creste-usa-inchide', 'creste-usa-gata',
    'creste-deschide', 'creste-parcheaza', 'creste-bum', 'creste-incarca', 'creste-parcata',
    'creste-copac', 'creste-copac-subtire', 'creste-copac-uscat', 'creste-podea', 'creste-drept', 'creste-casuta', 'creste-copac-gata',
    'creste-trepte', 'creste-treapta-departe', 'creste-gard', 'creste-gard-scara', 'creste-scara-gata',
    'creste-trage', 'creste-lada', 'creste-greu', 'creste-roata', 'creste-scripete-gata',
    'creste-stalpi', 'creste-acoperis', 'creste-apleaca', 'creste-muta', 'creste-foisor',
    'creste-scaune', 'creste-farfurii', 'creste-putine', 'creste-multe', 'creste-becuri', 'creste-bec-gol', 'creste-petrecere',
    'creste-curte', 'creste-curte-gata'],
  incarca: () => import('../trei/creste.js'),
  // Mașina familiei vine de la runda garajului.
  modele: (runda) => Promise.all([import('../trei/santier.js').then((m) => m.incarcaUtilajele([])), runda > 2 && import('../trei/masini.js').then((m) => m.incarcaMasinile(['bronco']))]),
});
