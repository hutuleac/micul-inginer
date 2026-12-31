// Petrecerea din foișor: masa, scaunele, farfuriile și șirul de becuri. Originea e la mijlocul foișorului, pe iarbă.
import { T, S, grup, cutie, cilindru, corp, sir, topeste } from './santier.js';
import { creanga } from './creste-copac-forme.js';
import { FOISOR, BECURI, laMasa, unghiScaun, peSir, tBec } from '../creste.js';

const mat = (c, r = 0.5) => new T.MeshStandardMaterial({ color: c, roughness: r });
const M = { panza: mat('#f6f1e4', 0.8), bej: mat('#f3d79a', 0.7), crema: mat('#ff9fbe', 0.6), farfurie: mat('#fdfbf5', 0.25), dunga: mat('#2f74b8', 0.4) };
export const PE_JOS = FOISOR.jos + 0.025, BLAT = PE_JOS + 0.66, SEZUT = 0.36, R_SCAUN = 1.25, R_FARFURIE = 0.52;
export const masa = () => topeste(grup(cilindru(0.8, 0.07, M.panza, [0, 0.625, 0], 'y', 0.8, 32), corp(new T.CylinderGeometry(0.8, 0.84, 0.2, 32, 1, true), S.usa2, [0, 0.52, 0]), cilindru(0.09, 0.6, S.scandura2, [0, 0.3, 0], 'y', 0.09, 12), cilindru(0.36, 0.06, S.scandura2, [0, 0.03, 0], 'y', 0.3, 20)));
// Fața scaunului e spre +z.
export const scaunul = () => topeste(grup(cutie(0.5, 0.06, 0.46, S.galben, [0, SEZUT - 0.03, 0]), [-1, 1].map((k) => [cutie(0.06, SEZUT - 0.05, 0.06, S.scandura2, [k * 0.2, (SEZUT - 0.05) / 2, 0.18]), cutie(0.06, 0.82, 0.06, S.scandura2, [k * 0.2, 0.41, -0.2])]), [0.58, 0.74].map((y) => cutie(0.46, 0.09, 0.04, S.galben, [0, y, -0.2]))));
export function farfuria() {
  const tort = topeste(grup(cutie(0.17, 0.07, 0.14, M.bej, [0, 0.055, 0]), cutie(0.17, 0.03, 0.14, M.crema, [0, 0.105, 0]), cutie(0.17, 0.05, 0.14, M.bej, [0, 0.145, 0]), cutie(0.18, 0.025, 0.15, M.crema, [0, 0.182, 0]), corp(new T.SphereGeometry(0.035, 10, 8), S.rosu, [0, 0.22, 0])));
  tort.visible = false;
  return Object.assign(grup(topeste(grup(cilindru(0.1, 0.02, M.farfurie, [0, 0.01, 0], 'y', 0.19, 24), cilindru(0.192, 0.012, M.dunga, [0, 0.024, 0], 'y', 0.192, 24), cilindru(0.17, 0.014, M.farfurie, [0, 0.026, 0], 'y', 0.17, 24))), tort), { tort });
}
// Farfuriile stau pe rânduri de câte trei, ca pe un zar: se numără dintr-o privire.
export const peTava = (i) => [(i % 3) * 0.44 - 0.44, 0.06, i < 3 ? -0.22 : 0.22];
export function tava(k) {
  const f = sir(k, (i) => { const o = farfuria(); o.position.set(...peTava(i)); return o; }), fund = topeste(grup(cutie(1.44, 0.05, 0.96, S.scandura, [0, 0.03, 0]), [-1, 1].map((q) => [cutie(1.5, 0.1, 0.05, S.scandura2, [0, 0.05, q * 0.48]), cutie(0.05, 0.1, 0.96, S.scandura2, [q * 0.74, 0.05, 0])])));
  return Object.assign(grup(fund, f), { fel: k, farfurii: f, fund });
}
// ---- becurile ----
const CULORI = ['#ffd860', '#ff8f6a', '#8fe08a', '#7cc4ff', '#ffd860', '#ff9ac0'], SUS = PE_JOS + FOISOR.h + 0.03;
export const punctSir = (t) => { const [x, z] = peSir(t, FOISOR.acoperis + 0.06); return new T.Vector3(x, SUS - 0.04 - 0.1 * Math.sin(((t * 3) % 1) * Math.PI), z); };
export function becul(i) {
  const m = new T.MeshStandardMaterial({ color: CULORI[i], roughness: 0.25, emissive: CULORI[i], emissiveIntensity: 0 });
  return Object.assign(grup(corp(new T.SphereGeometry(0.13, 18, 14), m, [0, -0.2, 0]), cilindru(0.06, 0.1, S.tabla, [0, -0.06, 0], 'y', 0.06, 12)), { aprinde(k) { m.emissiveIntensity = 2.4 * k; } });
}
// Firul de pe marginea acoperișului, dulia fiecărui bec și bateria de jos.
export const BATERIE = [-3.05, 0, 0.55];
export function sirul() {
  const n = 36, fir = sir(n, (i) => creanga(punctSir(i / n).toArray(), punctSir(Math.min(0.9999, (i + 1) / n)).toArray(), 0.022, 0.022, S.negru, 6)), cap = punctSir(0).toArray(), [x, , z] = BATERIE;
  return topeste(grup(fir, creanga([x, 0.55, z], cap, 0.022, 0.022, S.negru, 6), sir(BECURI, (i) => cilindru(0.075, 0.1, S.negru, punctSir(tBec(i)).toArray(), 'y', 0.075, 12)),
    cutie(0.5, 0.5, 0.36, S.usa2, [x, 0.25, z]), cutie(0.36, 0.2, 0.02, S.galben, [x, 0.27, z + 0.19]), [-0.13, 0.13].map((k) => cilindru(0.05, 0.08, k < 0 ? S.rosu : S.tabla, [x + k, 0.54, z], 'y', 0.05, 12))));
}
export const laLoc = (o, i, n, r, y) => { const [x, z] = laMasa(i, n, r); o.position.set(x, y, z); o.rotation.y = -unghiScaun(i, n) - Math.PI / 2; return o; };
// Tot ce rămâne după petrecere: masa pusă, scaunele și becurile, stinse ziua.
export function petrecereaGata(n) {
  const m = masa(), b = sir(BECURI, (i) => { const o = becul(i); o.position.copy(punctSir(tBec(i))); return o; }), farfurii = sir(n, (i) => { const f = farfuria(); f.remove(f.tort); return laLoc(f, i, n, R_FARFURIE, BLAT); });
  m.position.y = PE_JOS;
  // Doar becurile se mai schimbă; restul se desenează dintr-o dată.
  const g = grup(topeste(grup(m, sir(n, (i) => laLoc(scaunul(), i, n, R_SCAUN, PE_JOS)), farfurii, sirul())), b);
  b.forEach((o) => o.traverse((q) => { q.castShadow = false; }));
  g.position.set(FOISOR.x, 0, FOISOR.z);
  return Object.assign(g, { becuri: b, n });
}
