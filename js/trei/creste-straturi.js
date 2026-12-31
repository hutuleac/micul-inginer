// „Casa mea crește”: ce e gata înainte de fiecare rundă. Casa locuită întreagă, iar în stânga ei piscina.
import { T, S, grup, corp, cutie, cilindru, suprafata, sir, topeste } from './santier.js';
import { teava } from './unelte.js';
import { gataPana as casaPana } from './casa-straturi.js';
import { GOL, ADANC, UNGHIURI, FORME, raza, laGol, formaBuna } from '../creste.js';
import { amesteca } from '../logica.js';
import * as progres from '../progres.js';

const cuDosul = (m) => Object.assign(m.clone(), { side: 2 }), N = UNGHIURI.length;
const M = { bazin: new T.MeshStandardMaterial({ color: '#5cc4e8', roughness: 0.35, side: 2 }), rama: new T.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.5, side: 2 }) };
// O bandă între două inele de puncte; `spre`: [x, y, z] la unghiul `u`.
const banda = (a, b, m) => suprafata({ puncte: [...UNGHIURI.map(a), ...UNGHIURI.map(b)], fete: UNGHIURI.flatMap((_, i) => { const j = (i + 1) % N; return [i, N + i, j, j, N + i, N + j]; }) }, m);
const inel = (forma, plus, y, x = 0, z = 0) => (u) => { const r = raza(forma, u) + plus; return [x + r * Math.cos(u), y, z + r * Math.sin(u)]; };
const mijloc = (y, x = 0, z = 0) => () => [x, y, z];
// Un disc de forma asta: apa, locul care clipește.
export const discul = (forma, m, plus = 0) => { const o = banda(inel(forma, plus, 0), mijloc(0), m); o.castShadow = false; return o; };

// Groapa din iarbă; punctele sunt în lume, ca iarba să se lege cu cea din jur.
export function groapa(forma) {
  const { x, z } = GOL, pamant = cuDosul(S.pamantUd), iarba = banda(inel(forma, 0, 0, x, z), (u) => { const [a, b] = laGol(u); return [x + a, 0, z + b]; }, cuDosul(S.teren));
  const g = grup(iarba, banda(inel(forma, 0, 0, x, z), inel(forma, -0.12, -ADANC, x, z), pamant), banda(inel(forma, -0.12, -ADANC, x, z), mijloc(-ADANC, x, z), pamant));
  g.children.forEach((o) => { o.castShadow = false; });
  return g;
}
// Piscina: cuva și rama ei. Originea e la nivelul ierbii.
export const FUND_APA = -ADANC + 0.12;
export function piscina(forma) {
  const g = grup(banda(inel(forma, -0.04, 0.05), inel(forma, -0.2, FUND_APA), M.bazin), banda(inel(forma, -0.2, FUND_APA), mijloc(FUND_APA), M.bazin),
    banda(inel(forma, -0.06, 0.1), inel(forma, 0.2, 0.1), M.rama), banda(inel(forma, 0.2, 0.1), inel(forma, 0.2, 0), M.rama), banda(inel(forma, -0.06, 0.1), inel(forma, -0.06, -0.06), M.rama));
  return Object.assign(g, { fel: forma });
}
// Scărița se agață de margine, cu brațele îndoite; toboganul stă pe picioare și se termină deasupra apei. Amândouă au apa spre −x.
export const scarita = () => topeste(grup([-1, 1].map((k) => teava([[0.35, 0.08, k * 0.3], [0.32, 0.62, k * 0.3], [0, 0.78, k * 0.3], [-0.3, 0.6, k * 0.3], [-0.34, -0.85, k * 0.3]], 0.045, S.tabla, 26, 8)), [-0.1, -0.4, -0.7].map((y) => cutie(0.16, 0.05, 0.6, S.toc, [-0.34, y, 0]))));
export const SUS_TOBOGAN = [1.55, 1.62, 0];
export function toboganul() {
  const drum = [[1.75, 1.6, 0], [1.3, 1.55, 0], [0.5, 0.85, 0], [-0.15, 0.36, 0], [-0.6, 0.3, 0]], c = new T.CatmullRomCurve3(drum.map((p) => new T.Vector3(...p))), n = 26, p = [], f = [];
  for (let i = 0; i <= n; i++) { const q = c.getPoint(i / n); for (const [z, y] of [[-0.42, 0.26], [-0.34, 0], [0.34, 0], [0.42, 0.26]]) p.push([q.x, q.y + y, z]); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k; f.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
  const rosu = Object.assign(S.rosu.clone(), { side: 2 });
  return Object.assign(topeste(grup(suprafata({ puncte: p, fete: f }, rosu), [-1, 1].map((k) => [cilindru(0.05, 1.6, S.tabla, [1.35, 0.8, k * 0.36], 'y', 0.05, 10), cilindru(0.05, 2.1, S.tabla, [1.95, 1.05, k * 0.36], 'y', 0.05, 10)]), sir(5, (i) => cutie(0.08, 0.05, 0.72, S.toc, [1.95, 0.3 + i * 0.32, 0])))), { drum: c });
}
// Unde stă un lucru pe margine: `u` = direcția, văzută din mijloc.
export const pune = (forma, o, u, afara = 0) => { const r = raza(forma, u) + afara; o.position.set(GOL.x + r * Math.cos(u), 0, GOL.z + r * Math.sin(u)); o.rotation.y = -u; return o; };
export const LOC_SCARITA = 0, LOC_TOBOGAN = Math.PI;

export function gataPana(n) {
  const g = casaPana(18), forma = n ? formaBuna(progres.tinut('creste')?.forma) : amesteca(FORME)[0];
  g.forma = forma;
  g.add(groapa(forma));
  if (n > 0) { const p = piscina(forma); p.position.set(GOL.x, 0, GOL.z); g.add(p, pune(forma, scarita(), LOC_SCARITA), g.tobogan = pune(forma, toboganul(), LOC_TOBOGAN)); }
  return g;
}
