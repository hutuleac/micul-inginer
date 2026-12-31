// „Casa mea crește”: ce e gata înainte de fiecare rundă. Casa locuită întreagă, iar în stânga ei piscina.
import { T, S, grup, corp, cutie, cilindru, suprafata, sir, topeste } from './santier.js';
import { teava } from './unelte.js';
import { gataPana as casaPana } from './casa-straturi.js';
import { placaGarajului, garajulGata, masinaParcata } from './creste-garaj-forme.js';
import { petrecereaGata } from './creste-petrecere-forme.js';
import { foisorul } from './creste-foisor-forme.js';
import { casaInCopac } from './creste-copac-forme.js';
import { GOL, ADANC, UNGHIURI, FORME, raza, laGol, formaBuna, FUNDUL, DUNGA, nivelul, LUCRURI, PE_APA, PE_FUND, jucariile, ordineaPompei, ordineaCopacilor, trepteleBune, stalpiiBuni, musafiriBuni } from '../creste.js';
import { amesteca } from '../logica.js';
import * as progres from '../progres.js';

const cuDosul = (m) => Object.assign(m.clone(), { side: 2 }), N = UNGHIURI.length;
const M = { bazin: new T.MeshStandardMaterial({ color: '#cdeaf0', roughness: 0.35, side: 2 }), rama: new T.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.5, side: 2 }), dunga: new T.MeshStandardMaterial({ color: '#e2402f', roughness: 0.5, side: 2 }) };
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
export function piscina(forma) {
  const g = grup(banda(inel(forma, -0.04, 0.05), inel(forma, -0.2, FUNDUL), M.bazin), banda(inel(forma, -0.2, FUNDUL), mijloc(FUNDUL), M.bazin),
    banda(inel(forma, -0.105, DUNGA + 0.07), inel(forma, -0.125, DUNGA - 0.07), M.dunga),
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

// Apa: `nivel(k)` o ridică; `m` e materialul ei, ca să se poată înverzi și limpezi.
export function apaPiscinei(forma) {
  const m = new T.MeshStandardMaterial({ color: '#3fb2ff', roughness: 0.08, transparent: true, opacity: 0.62, emissive: '#1b7fd0', emissiveIntensity: 0.35 }), o = discul(forma, m, -0.1), g = grup(o);
  o.renderOrder = 1; o.receiveShadow = false;
  g.position.set(GOL.x, 0, GOL.z);
  return Object.assign(g, { m, nivel(k) { g.visible = k > 0; g.position.y = nivelul(k); } });
}
// ---- ce se pune în apă ---- Originea e la linia apei, deci cele care plutesc stau pe jumătate în ea.
const vopsea = (c, r = 0.5) => new T.MeshStandardMaterial({ color: c, roughness: r }), V = { portocaliu: vopsea('#f58a1f'), galben: vopsea('#ffd23a', 0.4), alb: vopsea('#fbf7ee'), negru: vopsea('#1d2326', 0.3) };
const FEL = {
  minge: () => sir(6, (i) => corp(new T.SphereGeometry(0.42, 8, 16, (i * Math.PI) / 3, Math.PI / 3), [S.rosu, V.alb, S.usa2][i % 3], [0, 0.22, 0], [0.4, 0, 0.3])),
  ratusca: () => [bilaT(0.34, V.galben, [0, 0.12, 0], [1.25, 0.8, 0.95]), bilaT(0.23, V.galben, [0.24, 0.5, 0]), bilaT(0.1, V.portocaliu, [0.48, 0.46, 0], [1.2, 0.5, 1]), [-1, 1].map((k) => [bilaT(0.035, V.negru, [0.4, 0.57, k * 0.11]), bilaT(0.2, V.galben, [-0.08, 0.2, k * 0.28], [1.1, 0.55, 0.4])]), bilaT(0.12, V.galben, [-0.42, 0.3, 0], [1.1, 0.7, 0.7])],
  mar: () => [bilaT(0.3, S.rosu, [0, 0.12, 0], [1, 0.92, 1]), cilindru(0.02, 0.18, S.trunchi, [0.02, 0.44, 0], 'y', 0.02, 6), bilaT(0.09, S.frunze2, [0.11, 0.48, 0], [1.3, 0.3, 0.7])],
  bustean: () => [cilindru(0.3, 1.3, S.trunchi, [0, 0.06, 0], 'x', 0.3, 18), [-1, 1].map((k) => cilindru(0.26, 0.02, S.scandura, [k * 0.655, 0.06, 0], 'x', 0.26, 18))],
  barcuta: () => [cutie(0.95, 0.24, 0.5, S.rosu, [0, 0.06, 0]), corp(new T.CylinderGeometry(0.25, 0.25, 0.24, 20), S.rosu, [0.475, 0.06, 0]), cilindru(0.025, 0.85, S.scandura, [0, 0.55, 0], 'y', 0.025, 8), cutie(0.46, 0.55, 0.02, V.alb, [0.26, 0.62, 0])],
  piatra: () => [corp(new T.IcosahedronGeometry(0.34, 1), S.piatra, [0, 0.24, 0], [0.4, 0.8, 0])],
  cheie: () => [cutie(0.8, 0.07, 0.16, S.tabla, [0, 0.05, 0]), [-1, 1].map((k) => corp(new T.TorusGeometry(0.15, 0.055, 8, 18), S.tabla, [k * 0.5, 0.05, 0], [Math.PI / 2, 0, 0]))],
  moneda: () => [cilindru(0.24, 0.06, S.galben, [0, 0.05, 0], 'y', 0.24, 26), cilindru(0.17, 0.02, S.scandura2, [0, 0.085, 0], 'y', 0.17, 26)],
};
const bilaT = (r, m, loc, k = [1, 1, 1]) => { const o = corp(new T.SphereGeometry(r, 18, 12), m, loc); o.scale.set(...k); return o; };
export const lucrul = (fel) => Object.assign(grup(topeste(grup(FEL[fel]()))), { fel });
// Al câtelea loc din apă sau de pe fund îi revine; `leagana` ține pe apă ce plutește.
export const locIn = (fel, i) => { const [x, z] = (LUCRURI[fel] ? PE_APA : PE_FUND)[i]; return new T.Vector3(GOL.x + x, LUCRURI[fel] ? DUNGA : FUNDUL, GOL.z + z); };
export function leagana(lista, timp) { lista.forEach((o, i) => { o.position.y = DUNGA + 0.04 * Math.sin(timp * 1.7 + i * 2); o.rotation.z = 0.07 * Math.sin(timp * 1.3 + i); o.rotation.x = 0.06 * Math.cos(timp * 1.1 + i * 1.7); }); }

// ---- pompa și filtrul ---- `k`: cât de verde e apa; 1 = plină de alge, 0 = curată.
const V3 = (x, y, z) => new T.Vector3(x, y, z), ALBASTRU = new T.Color('#3fb2ff'), ALGE = new T.Color('#5f8f2c');
export const inverzeste = (apa, k) => { apa.m.color.copy(ALBASTRU).lerp(ALGE, k); apa.m.emissive.set('#1b7fd0').lerp(new T.Color('#2c4a10'), k); apa.m.opacity = 0.62 + 0.3 * k; };
const POMPA_P = V3(GOL.x - 2.3, 0, GOL.z + 4), FILTRU = V3(GOL.x + 2.1, 0, GOL.z + 4);
export function pompa() {
  const elice = topeste(grup(sir(3, (i) => { const o = cutie(0.12, 0.52, 0.03, S.rosu); o.rotation.z = (i * Math.PI) / 3; return o; })));
  elice.position.set(0, 0.62, 0.47); elice.userData.invarte = true;
  const g = grup(topeste(grup(cutie(1.5, 0.12, 0.9, S.beton, [0, 0.06, 0]), cilindru(0.42, 0.85, S.usa2, [0, 0.62, 0], 'z', 0.42, 24), cilindru(0.33, 0.04, S.toc, [0, 0.62, 0.43], 'z', 0.33, 24), [-1, 1].map((k) => cilindru(0.13, 0.4, S.tabla, [k * 0.55, 0.55, 0], 'x', 0.13, 14)))), elice);
  g.position.copy(POMPA_P);
  return Object.assign(g, { elice });
}
// Filtrul: apa trece prin nisip, iar mizeria rămâne sus.
export function filtrul() {
  const sticla = new T.MeshStandardMaterial({ color: '#d8eef4', roughness: 0.1, transparent: true, opacity: 0.35 }), murdar = new T.MeshStandardMaterial({ color: '#4f6b26', roughness: 1 });
  const mal = cilindru(0.5, 0.16, murdar, [0, 0, 0], 'y', 0.5, 24);
  mal.position.y = 0.98; mal.scale.y = 0.01;
  const g = grup(topeste(grup(cilindru(0.66, 0.12, S.beton, [0, 0.06, 0], 'y', 0.66, 28), cilindru(0.5, 0.78, S.nisip, [0, 0.52, 0], 'y', 0.5, 28), cilindru(0.56, 0.12, S.usa2, [0, 1.46, 0], 'y', 0.5, 28), cilindru(0.57, 0.1, S.usa2, [0, 0.17, 0], 'y', 0.57, 28), [-1, 1].map((k) => cilindru(0.12, 0.3, S.tabla, [k * 0.62, k < 0 ? 1.2 : 0.35, 0], 'x', 0.12, 14)))), cilindru(0.55, 1.25, sticla, [0, 0.8, 0], 'y', 0.55, 28), mal);
  g.position.copy(FILTRU);
  return Object.assign(g, { strange(k) { mal.scale.y = Math.max(0.01, k); } });
}
// Pe unde intră (`de`) și iese (`la`) apa din fiecare; piscina are gura din stânga și pe cea din dreapta.
export function noduri(forma) {
  const mal = (u) => { const r = raza(forma, u) + 0.12; return V3(GOL.x + r * Math.cos(u), 0.2, GOL.z + r * Math.sin(u)); }, p = (q, x, y) => q.clone().add(V3(x, y, 0));
  return { bazin: { la: mal(2.35), de: mal(0.8), arata: mal(0.8) }, pompa: { de: p(POMPA_P, -0.75, 0.55), la: p(POMPA_P, 0.75, 0.55), arata: p(POMPA_P, 0, 0.6) }, filtru: { de: p(FILTRU, -0.77, 1.2), la: p(FILTRU, 0.77, 0.35), arata: p(FILTRU, 0, 0.8) } };
}
export const gura = (v) => topeste(grup(cilindru(0.17, 0.34, S.tabla, [v.x, 0.16, v.z], 'y', 0.17, 18), corp(new T.TorusGeometry(0.2, 0.05, 8, 20), S.galben, [v.x, 0.33, v.z], [Math.PI / 2, 0, 0])));
export function teavaIntre(nod, de, la) {
  const a = nod[de].la, b = nod[la].de, h = Math.max(a.y, b.y) + 0.12, m = new T.MeshStandardMaterial({ color: '#e9ecec', roughness: 0.4 }), pct = [a.toArray(), [a.x + (b.x - a.x) * 0.3, h, a.z + (b.z - a.z) * 0.3 + 0.1], [a.x + (b.x - a.x) * 0.7, h, a.z + (b.z - a.z) * 0.7 + 0.1], b.toArray()];
  return Object.assign(teava(pct, 0.1, m, 30, 10), { pct });
}
// Circuitul legat de copil la runda 3, în ordinea lui.
function circuitulGata(forma, prin) {
  const nod = noduri(forma), drum = ['bazin', ...prin, 'bazin'], f = filtrul();
  f.strange(1);
  return topeste(grup(pompa(), f, gura(nod.bazin.la), gura(nod.bazin.de), drum.slice(1).map((la, i) => teavaIntre(nod, drum[i], la))));
}

export function gataPana(n) {
  const g = casaPana(18), forma = n ? formaBuna(progres.tinut('creste')?.forma) : amesteca(FORME)[0];
  g.forma = forma;
  g.add(groapa(forma));
  if (n > 0) { const p = piscina(forma); p.position.set(GOL.x, 0, GOL.z); g.add(p, pune(forma, scarita(), LOC_SCARITA), g.tobogan = pune(forma, toboganul(), LOC_TOBOGAN)); }
  if (n > 1) {
    g.add(g.apa = apaPiscinei(forma)); g.apa.nivel(1);
    const cate = { true: 0, false: 0 };
    g.lucruri = jucariile(progres.tinut('creste')?.lucruri ?? ['minge', 'ratusca', 'bustean', 'piatra']).map((f) => { const o = lucrul(f); o.position.copy(locIn(f, cate[LUCRURI[f]]++)); g.add(o); return o; });
  }
  if (n > 2) g.add(circuitulGata(forma, ordineaPompei(progres.tinut('creste')?.prin)), placaGarajului());
  if (n > 3) g.add(g.garaj = garajulGata(n > 4));
  if (n > 5) g.add(g.parcata = masinaParcata());
  if (n > 6) g.add(g.copac = casaInCopac(ordineaCopacilor(progres.tinut('creste')?.copaci), n > 7 && trepteleBune(progres.tinut('creste')?.trepte), n > 8));
  if (n > 9) g.add(g.foisor = foisorul(stalpiiBuni(progres.tinut('creste')?.stalpi)));
  if (n > 10) g.add(g.petrecere = petrecereaGata(musafiriBuni(progres.tinut('creste')?.musafiri)));
  return g;
}
