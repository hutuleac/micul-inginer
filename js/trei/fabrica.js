// „Fabrica de perne”, în 3D: o stație în fiecare rundă, de la camionul cu pene până la perna gata.
import { santierul } from './etape.js';
import { T } from './santier.js';
import { hala } from './fabrica-hala.js';
import { receptia, receptiaGoala, USA } from './fabrica-receptia.js';
import { croieste } from './fabrica-croit.js';
import { cusutul } from './fabrica-cusut.js';
import { spalatul } from './fabrica-spalat.js';
import { turnulDeSortat } from './fabrica-turn.js';
import { umplutul } from './fabrica-umplut.js';
import { proba } from './fabrica-proba.js';
import { ambalatul } from './fabrica-ambalat.js';
import { comenzile } from './fabrica-comanda.js';
import { fabricaMea } from './fabrica-libera.js';
import { FORME } from '../fabrica.js';

export const porneste = santierul({
  pasi: [receptia, ...FORME.map(croieste), cusutul, spalatul, turnulDeSortat, umplutul, proba, ambalatul, comenzile, fabricaMea],
  gataPana: (runda) => (runda ? new T.Group() : receptiaGoala()),
  hala: (runda) => (runda ? hala({ rafturi: [-7.4, 7.4] }) : hala({ usa: USA, rafturi: [7.6] })),
});
