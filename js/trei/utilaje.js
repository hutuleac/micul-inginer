// „Șantierul”: copilul conduce utilajele. Întâi buldozerul, apoi excavatorul, articulație cu articulație.
import { santierul } from './etape.js';
import { T } from './santier.js';
import { curataTerenul } from './utilaje-lama.js';
import { faBetonul, toarnaFundatia } from './utilaje-beton.js';
import { santierLiber } from './utilaje-liber.js';
import { catIncape, aducePiatra } from './utilaje-camion.js';
import { prinGramada, primaGroapa, singurPeSantier } from './utilaje-brat.js';

export const porneste = santierul({
  // Fiecare rundă începe de unde s-a oprit cealaltă: teren curățat, grămada dusă, groapa săpată, piatra pe fund. Ultima e pe locul de alături.
  pasi: [curataTerenul, prinGramada, catIncape, primaGroapa, singurPeSantier, aducePiatra, faBetonul, toarnaFundatia, santierLiber],
  gataPana: () => new T.Group(),
  sapat: (runda) => (runda < 4 || runda === 8 ? [0, 0, 0, 0] : runda === 4 ? [1, 1, 0, 0] : [1, 1, 1, 1]),
  lucruri: () => false,
  liber: (runda) => (z, x) => (runda === 8 ? z > 7 || z < -13.8 || x > 24 : Math.abs(z) > 7.6 || x > 14),
});
