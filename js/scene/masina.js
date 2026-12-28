// „Mașina mea”: joc liber, fără runde. O mașină întreagă, cu motorul ei la vedere: pedale, trepte, faruri, ștergătoare, semnalizare, claxon, benzină.
import { scena3d } from '../scena3d.js';
import { MASINI } from '../masina.js';
import * as progres from '../progres.js';

export default scena3d({
  id: 'masina',
  runde: 1,
  replici: ['masina-cere', 'masina-mergi', 'masina-benzina', 'masina-vaca', 'masina-animal', 'masina-ocol', 'masina-dreapta', 'masina-frana', 'masina-tunel', 'masina-ploaie', 'masina-noapte', 'masina-cuie', 'masina-pana', 'masina-incins', 'masina-baterie', 'masina-murdar', 'masina-bec', 'masina-moale', 'masina-rupta'],
  incarca: () => import('../trei/masina.js'),
  modele: () => import('../trei/masini.js').then((m) => m.incarcaMasinile([(MASINI.find((d) => d.fel === progres.tinut('masina')?.fel) ?? MASINI[0]).fel])),
});
