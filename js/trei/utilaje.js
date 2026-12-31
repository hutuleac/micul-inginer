// „Șantierul”: copilul conduce utilajele. Întâi buldozerul, apoi excavatorul, articulație cu articulație.
import { santierul } from './etape.js';
import { T } from './santier.js';
import { impinge, cuLama } from './utilaje-lama.js';
import { nisipul, primaGroapa, singurPeSantier } from './utilaje-brat.js';

export const porneste = santierul({
  pasi: [impinge, cuLama, nisipul, primaGroapa, singurPeSantier],
  gataPana: () => new T.Group(),
  // Buldozerul umple jumătatea din dreapta a gropii; excavatorul începe pe pământ neted.
  sapat: (runda) => (runda < 2 ? [0, 0, 1, 1] : [0, 0, 0, 0]),
  lucruri: () => false,
  liber: () => (z, x) => Math.abs(z) > 7.6 || x > 14,
});
