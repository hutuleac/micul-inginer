// Cupa de la „Curse”.
import { M, cilindru, strunjit, grup, teava, topeste } from './unelte.js';

// Cupa de aur, cât o mașină de înaltă, cu două toarte și soclu negru.
export function cupa() {
  const profil = [[0, 0.62], [0.42, 0.62], [0.34, 0.74], [0.12, 0.86], [0.1, 1.2], [0.2, 1.32], [0.52, 1.56], [0.7, 1.95], [0.76, 2.5], [0.8, 2.55], [0.72, 2.55], [0.62, 1.98], [0.4, 1.62], [0, 1.5]];
  return topeste(grup(
    cilindru(0.62, 0.34, M.lucios, [0, 0.17, 0], 'y', 0.62, 32), cilindru(0.5, 0.3, M.lucios, [0, 0.47, 0], 'y', 0.46, 32),
    strunjit(profil, M.auriu, [0, 0, 0]),
    [-1, 1].map((k) => teava([[0, 2.35, k * 0.72], [0, 2.42, k * 1.08], [0, 2.1, k * 1.2], [0, 1.75, k * 0.98], [0, 1.6, k * 0.5]], 0.07, M.auriu)),
  ));
}
