// „Casa mea crește”: casa gata primește, pe rând, lucruri noi în curte. Fiecare rundă începe de unde s-a oprit cealaltă.
import { santierul } from './etape.js';
import { gataPana } from './creste-straturi.js';
import { alegePiscina, apaSiJucarii } from './creste-piscina.js';
import { baiaUrsilor } from './creste-apa.js';
import { garajul } from './creste-garaj.js';
import { usaGarajului } from './creste-usa.js';
import { parcarea } from './creste-parcare.js';
import { copacul } from './creste-copac.js';
import { scaraCopacului } from './creste-scara.js';
import { ridicatul } from './creste-scripete.js';
import { foisorulNou } from './creste-foisor.js';
import { petrecerea } from './creste-petrecere.js';
import { curtea } from './creste-curte.js';
import { GOL } from '../creste.js';

export const porneste = santierul({
  pasi: [alegePiscina, apaSiJucarii, baiaUrsilor, garajul, usaGarajului, parcarea, copacul, scaraCopacului, ridicatul, foisorulNou, petrecerea, curtea], gataPana, gol: GOL, zid: () => true, lucruri: () => true,
  // Fără pietre și smocuri prin curte și prin piscină.
  liber: () => (z, x) => z < -9 || z > 13 || x < -34 || x > 35,
});
