// „Ferma noastră”: fiecare rundă e o treabă de la fermă. Ce s-a făcut înainte e deja la locul lui.
import { santierul } from './etape.js';
import { fermaPana } from './ferma-straturi.js';
import { r1, r2, r3, r4 } from './ferma-construit.js';
import { r5, r6, r7, r8 } from './ferma-camp.js';
import { r9, r10, r11, r12, r13, suna } from './ferma-ingrijit.js';
import { r14 } from './ferma-libera.js';
import { poanta } from './ferma-reactii.js';
import { punctSvg } from '../atinge.js';

// Animalele de care are nevoie runda nu fac poante în ea: s-ar mișca de sub mâna copilului. La ferma liberă, runda le are ea pe toate.
const TOATE = ['vaca', 'porc', 'oaie', 'gaina', 'iepure'], OCUPATE = { 1: ['vaca'], 3: ['oaie'], 9: ['vaca', 'porc', 'gaina', 'iepure'], 10: ['vaca'], 11: ['gaina'], 13: TOATE, 14: TOATE };
const LANGA = 64; // cât de aproape de o piesă sau de un loc al rundei e tot atingerea rundei

const puncte = (o, l = []) => { if (o && typeof o === 'object') { if (typeof o.x === 'number' && typeof o.y === 'number') l.push(o); Object.values(o).forEach((q) => puncte(q, l)); } return l; };
function joaca(A, runda, proba) {
  const { animale, gainile } = A.facut, vii = [...new Set([...Object.values(animale), ...gainile])].filter((a) => !OCUPATE[runda + 1]?.includes(a.fel));
  A.vii = () => vii.filter((a) => a.visible);
  return (e) => {
    const p = punctSvg(A.svg, e.clientX, e.clientY);
    if (puncte(proba()).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < LANGA)) return null;
    const a = A.L.ceAtinge(e, A.vii(), 26);
    return a && (() => { if (!poanta(A, a)) suna(a.fel); });
  };
}

export const porneste = santierul({ pasi: [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14], gataPana: fermaPana, curat: true, joaca, liber: () => (z, x) => z < -9.6 || z > 12.5 || Math.abs(x) > 11 });
