// Garajul și mașina familiei: doar formele. Originea garajului e în prag, jos, la mijlocul ușii; el se întinde spre −x.
import { T, S, grup, cutie, cilindru, corp, sir, topeste, suprafata } from './santier.js';
import { bara } from './macara.js';
import { geamul } from './casa-straturi.js';
import { culoareaCasei } from './casa-haina.js';
import { masina } from './masini.js';
import { GARAJ, GARAJE, MASINA } from '../creste.js';

const { a: LAT } = GARAJ, Z = LAT / 2 + 0.08, { l: L0, h: H0 } = GARAJE.bun;
// Scheletul de lemn: stâlpi, grinzi și câte o proptea pe fiecare parte.
export function schelet({ l, h }) {
  const n = Math.max(1, Math.round(l / 1.7)), g = 0.16, st = (x, z) => cutie(g, h, g, S.scandura, [x, h / 2, z]);
  return topeste(grup([-1, 1].map((k) => [sir(n + 1, (i) => st(-g / 2 - (i * (l - g)) / n, k * Z)), cutie(l, g, g, S.scandura2, [-l / 2, h - g / 2, k * Z]), cutie(l, 0.1, g, S.scandura2, [-l / 2, 0.05, k * Z]), bara([-l + g, 0.1, k * Z], [-l + g + (l - g) / n, h - g, k * Z], 0.09, S.scandura2)]),
    [0, 1].map((k) => cutie(g, k ? g : 0.24, 2 * Z, S.scandura2, [k ? -l + g / 2 : -g / 2, h - (k ? g / 2 : 0.12), 0])), cutie(g, 0.1, 2 * Z, S.scandura2, [-l + g / 2, 0.05, 0])));
}
const tencuit = () => { const m = S.tencuiala.clone(); m.color.set(culoareaCasei()); return m; };
// Peretele lung, cu geam; originea e la mijloc, jos.
export function lateral() {
  const m = tencuit(), l = L0 + 0.1, h = H0, [gl, gh, gy] = [1.5, 0.9, 1.35], d = 0.14, c = (a, b, y0, y1) => cutie(b - a, y1 - y0, d, m, [(a + b) / 2, (y0 + y1) / 2, 0]), o = geamul(gl, gh);
  o.position.y = gy;
  return grup(topeste(grup(c(-l / 2, -gl / 2, 0, h), c(gl / 2, l / 2, 0, h), c(-gl / 2, gl / 2, 0, gy), c(-gl / 2, gl / 2, gy + gh, h), cutie(l + 0.02, 0.3, d + 0.04, S.piatra2, [0, 0.15, 0]))), o);
}
export const spatele = () => { const m = tencuit(); return grup(topeste(grup(cutie(0.14, H0, 2 * Z + 0.3, m, [0, H0 / 2, 0]), cutie(0.18, 0.3, 2 * Z + 0.34, S.piatra2, [0, 0.15, 0])))); };
// Acoperișul în două ape, cu coama în lungul garajului. Originea e la baza lui.
export function acoperisGaraj() {
  const l = L0 + 0.7, z = Z + 0.42, u = 0.95, p = Math.atan(u / z), lung = Math.hypot(u, z), m = tencuit(), x = L0 / 2 + 0.02, dublu = Object.assign(m, { side: 2 }), b = Z + 0.07;
  return grup(topeste(grup([-1, 1].map((k) => [cutie(l, 0.09, lung + 0.06, S.scandura, [0, u / 2 - 0.02, (k * z) / 2], [k * p, 0, 0]),
    sir(6, (i) => cutie(l + 0.1, 0.07, lung / 6 + 0.09, i % 2 ? S.tigla : S.tigla2, [0, u - ((i + 0.5) * u) / 6 + 0.07, (k * (i + 0.5) * z) / 6], [k * (p + 0.09), 0, 0]))]),
  cilindru(0.12, l + 0.1, S.tigla, [0, u + 0.09, 0], 'x', 0.12, 12),
  [-1, 1].map((k) => suprafata({ puncte: [[k * x, 0, -b], [k * x, 0, b], [k * x, u * (b / z), 0]], fete: [0, 1, 2] }, dublu)))));
}
// Unde vine fiecare parte, față de prag.
export const PARTI = { lateral: [-L0 / 2, 0, Z + 0.08], departe: [-L0 / 2, 0, -Z - 0.08], spate: [-L0 - 0.02, 0, 0], acoperis: [-L0 / 2, H0, 0] };
export const placaGarajului = () => { const o = topeste(grup(cutie(6.6, 0.08, 3.7, S.beton, [GARAJ.x - 3.25, 0.04, GARAJ.z]), cutie(15, 0.05, 2.5, S.piatra2, [GARAJ.x + 7.4, 0.026, GARAJ.z]))); return o; };
export function garajulGata() {
  const la = (o, p) => { o.position.set(...p); return o; }, aproape = la(lateral(), PARTI.lateral), g = grup(schelet(GARAJE.bun), aproape, la(lateral(), PARTI.departe), la(spatele(), PARTI.spate), la(acoperisGaraj(), PARTI.acoperis));
  g.position.set(GARAJ.x, 0.08, GARAJ.z);
  return Object.assign(g, { aproape });
}
// ---- mașina ---- Botul spre +x. `la(x)` o mută și învârte roțile; `bagaje` sar separat.
export function masinaFamiliei(fel = 'bronco') {
  const m = masina(fel), roti = [], sus = MASINA.h - 0.5, s = -MASINA.spate;
  m.traverse((o) => { if (o.userData.roata) roti.push(o); });
  const valiza = (l, h, a, mat, x, z) => [cutie(l, h, a, mat, [x, h / 2 + 0.06, z]), [-1, 1].map((k) => cutie(0.05, h + 0.02, a + 0.02, S.galben, [x + k * l * 0.28, h / 2 + 0.06, z])), cutie(0.2, 0.05, 0.05, S.negru, [x, h + 0.08, z])];
  const bagaje = topeste(grup([-1, 1].map((k) => cutie(1.75, 0.05, 0.06, S.negru, [s + 0.86, 0.02, k * 0.55])), valiza(0.8, 0.4, 0.62, S.maro, s + 0.42, -0.3), valiza(0.62, 0.32, 0.5, S.rosu, s + 0.35, 0.35), valiza(0.66, 0.3, 1, S.usa2, s + 1.25, 0)));
  bagaje.position.y = sus;
  const o = grup(m, bagaje); let x = null;
  return Object.assign(o, { bagaje, corpul: m, cadru() { const d = x === null ? 0 : (o.position.x - x) * Math.cos(o.rotation.y); x = o.position.x; roti.forEach((r) => { r.rotation.z -= d / r.userData.roata; }); } });
}
