// „Ferma noastră”: fiecare rundă e o treabă de la fermă. Ce s-a făcut înainte e deja la locul lui.
import { santierul } from './etape.js';
import { relief } from './materiale.js';
import { fermaPana } from './ferma-straturi.js';
import { r1, r2, r3, r4 } from './ferma-construit.js';
import { r5, r6, r7, r8 } from './ferma-camp.js';
import { r9, r10, r11, r12, r13, suna } from './ferma-ingrijit.js';
import { r14, r15, r16 } from './ferma-parau.js';
import { r17, r18 } from './ferma-moara.js';
import { r19, r20, r21 } from './ferma-livada.js';
import { r22, r23 } from './ferma-furtuna.js';
import { libera } from './ferma-libera.js';
import { poanta } from './ferma-reactii.js';
import { ETAPE } from '../ferma.js';
import { punctSvg } from '../atinge.js';

// Animalele de care are nevoie runda nu fac poante în ea: s-ar mișca de sub mâna copilului. La ferma liberă, runda le are ea pe toate.
const TOATE = ['vaca', 'porc', 'oaie', 'gaina', 'iepure'], OCUPATE = { 1: ['vaca'], 3: ['oaie'], 9: ['vaca', 'porc', 'gaina', 'iepure'], 10: ['vaca'], 11: ['gaina'], 13: TOATE, 15: ['vaca', 'oaie'], 19: ['porc'], 22: ['gaina', 'vaca'], 23: TOATE, [ETAPE.length]: TOATE };
const cerut = new URLSearchParams(location.search).get('relief'); // '' = fără număr
relief.tare = cerut === null ? 0 : Math.min(10, +cerut || 3);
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

export const porneste = santierul({ pasi: [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14, r15, r16, r17, r18, r19, r20, r21, r22, r23, libera], gataPana: fermaPana, curat: true, joaca, liber: (n) => (z, x) => z < -9.6 || z > 12.5 || x < -11 || x > (n < 13 ? 11 : 37) });
