// „Ferma noastră”, în 3D: o treabă de la fermă în fiecare rundă.
import { scena3d } from '../scena3d.js';
import { ETAPE } from '../ferma.js';

export default scena3d({
  id: 'ferma',
  runde: ETAPE.length,
  replici: ['ferma-bravo', 'ferma-grajd', 'ferma-cade', 'ferma-usa', 'ferma-nu-incape', 'ferma-siloz', 'ferma-aluneca', 'ferma-gard', 'ferma-fuge', 'ferma-lunga', 'ferma-husa', 'ferma-intuneric', 'ferma-inghet',
    'ferma-unealta', 'ferma-nu-ara', 'ferma-condu', 'ferma-samanta', 'ferma-alta', 'ferma-apa', 'ferma-uscat', 'ferma-copt', 'ferma-verde', 'ferma-combina', 'ferma-boabe', 'ferma-ude',
    'ferma-hrana', 'ferma-nu-mananca', 'ferma-galeata', 'ferma-varsata', 'ferma-mulge', 'ferma-oua', 'ferma-pui', 'nr-1', 'nr-2', 'nr-3', 'nr-4', 'ferma-piata', 'ferma-nu-cere', 'ferma-seara', 'ferma-nu-casa',
    'nr-5', 'nr-6', 'nr-7', 'nr-8', 'nr-9', 'nr-10',
    'ferma-pod', 'ferma-scurta', 'ferma-se-rupe', 'ferma-stalp', 'ferma-stalp-nu', 'ferma-scanduri', 'ferma-trece', 'ferma-tevi', 'ferma-tasneste', 'ferma-pompa', 'ferma-dop', 'ferma-dop-nu',
    'ferma-sapa', 'ferma-stavilar', 'ferma-prea-uda', 'ferma-aripa', 'ferma-aripa-nu', 'ferma-roata', 'ferma-roata-nu', 'ferma-macina', 'ferma-aluat', 'ferma-aluat-nu', 'ferma-framanta', 'ferma-foc',
    'ferma-foc-nu', 'ferma-coace', 'ferma-coace-nu', 'ferma-panza', 'ferma-panza-nu', 'ferma-scutura', 'ferma-site', 'ferma-sita-nu', 'ferma-sorteaza', 'ferma-nectar', 'ferma-boboc', 'ferma-rama',
    'ferma-rama-nu', 'ferma-invarte', 'ferma-borcane', 'ferma-fan', 'ferma-baloti', 'ferma-baloti-nu', 'ferma-petic', 'ferma-petic-nu', 'ferma-pui-cauta', 'ferma-zavor', 'ferma-zavor-nu', 'ferma-cantar',
    'ferma-prea-greu', 'ferma-prea-usor', 'ferma-zece', 'ferma-steag', 'ferma-steag-nu', 'ferma-petrecere',
    'ferma-libera'],
  incarca: () => import('../trei/ferma.js'),
  modele: () => Promise.all([import('../trei/materiale.js').then((m) => m.incarcaTexturile()), import('../trei/ferma-schelet.js').then((m) => m.incarcaAnimalele())]),
});
