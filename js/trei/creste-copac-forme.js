// Casa în copac: doar formele. Originea fiecărui copac e jos, la mijlocul trunchiului; a podelei și a căsuței, pe fața de sus a podelei.
import { T, S, grup, cutie, cilindru, corp, sir, topeste, suprafata } from './santier.js';
import { COPACI, COPAC_B, PODEA, SCARA_C, LOCURI_GARD, L_GARD, xCopac, locTreapta } from '../creste.js';

const V = (x, y, z) => new T.Vector3(x, y, z), SUS = V(0, 1, 0);
const vopsea = (c, r = 0.9) => new T.MeshStandardMaterial({ color: c, roughness: r });
const uscata = S.trunchi.clone(), coaja = S.trunchi.clone(), M = { gol: vopsea('#2a2019', 1), miez: vopsea('#d9c4a0'), geam: vopsea('#ffe9a8', 0.4) };
uscata.color.set('#a39a90'); coaja.color.set('#94a06a');
// O creangă de la `a` la `b`, mai subțire spre vârf.
export function creanga(a, b, r1, r2, m = S.trunchi, laturi = 10) {
  const p = V(...a), d = V(...b).sub(p), o = corp(new T.CylinderGeometry(r2, r1, d.length(), laturi), m, p.clone().addScaledVector(d, 0.5).toArray());
  o.quaternion.setFromUnitVectors(SUS, d.normalize());
  return o;
}
const smoc = (r, m, loc) => corp(new T.IcosahedronGeometry(r, 3), m, loc);
// De unde se agață ursul, față de jos.
export const AGAT = { bun: [-1.9, 4.3, 0.55], uscat: [-1.75, 3.45, 0.5], subtire: [0, 3.2, 0.12] };

function bunul() {
  const { r, h } = COPACI.bun;
  return topeste(grup(
    cilindru(r, 3.6, S.trunchi, [0, 1.8, 0], 'y', 0.33, 16), sir(5, (i) => { const u = i * 1.257 + 0.3; return creanga([0.2 * Math.cos(u), 0.5, 0.2 * Math.sin(u)], [0.75 * Math.cos(u), -0.03, 0.75 * Math.sin(u)], 0.2, 0.09); }),
    creanga([0, 3.5, 0], [0.1, h - 1, -0.1], 0.33, 0.14), creanga([0, 3.3, 0], [-1.6, 4.2, 0.45], 0.24, 0.18), creanga([-1.55, 4.18, 0.43], [-3.25, 4.75, 0.8], 0.18, 0.1), creanga([0.05, 3.5, -0.1], [1.2, 5.6, -1], 0.24, 0.12),
    [[0, 6.35, 0, 1.15], [-1.15, 5.95, -0.2, 0.95], [1.2, 6, -0.3, 1.05], [0.2, 5.75, -1, 1], [0.55, 6, 0.75, 0.85], [-0.55, 6.05, 0.75, 0.85], [-2.05, 5.5, -0.3, 0.68], [2.05, 5.75, -0.6, 0.72]].map(([x, y, z, k], i) => smoc(k, i % 3 ? S.frunze : S.frunze2, [x, y, z])),
    [[-3.2, 5.05, 0.75, 0.42], [-2.6, 5, 0.35, 0.36]].map(([x, y, z, k]) => smoc(k, S.frunze2, [x, y, z]))));
}
// Copacul subțire: bucăți care se îndoaie una din alta. `indoaie(u)`: cât se pleacă vârful, în radiani.
function subtirele() {
  const { r, h } = COPACI.subtire, n = 10, p = (h - 1) / n, oase = [];
  let tata = null;
  for (let i = 0; i < n; i++) {
    const k = 1 - i / (n + 4), o = grup(topeste(grup(cilindru(r * k, p + 0.05, coaja, [0, p / 2, 0], 'y', r * (1 - (i + 1) / (n + 4)), 10), i > 5 ? [[0.34, 0.2, 0.55], [-0.4, 0.5, 0.5]].map(([x, y, q], j) => smoc(q * (1 - (i - 6) * 0.1), S.frunze2, [x * (i % 2 ? 1 : -1), y, (j - 0.5) * 0.4])) : [], i === n - 1 ? smoc(0.45, S.frunze2, [0, p, 0]) : [])));
    if (tata) { o.position.y = p; tata.add(o); }
    oase.push(o); tata = o;
  }
  // Jos se îndoaie mai tare; pleacă spre stânga și spre noi, ca să nu lovească vecinul.
  const tot = oase.reduce((s, _, i) => s + (i ? (n - i) ** 1.4 : 0), 0), g = grup(oase[0]), prins = new T.Group();
  // Bucata de care se ține ursul.
  const j = Math.floor(AGAT.subtire[1] / p); prins.position.y = AGAT.subtire[1] - j * p; oase[j].add(prins); g.rotation.y = 0.8;
  return Object.assign(g, { prins, indoaie(u) { oase.forEach((o, i) => { o.rotation.z = (u * (i ? (n - i) ** 1.4 : 0)) / tot; }); } });
}
// Copacul uscat: gros, fără frunze, cu vârful rupt și o scorbură. `lasa(u)`: cât se lasă creanga din stânga.
function uscatul() {
  const { r, h } = COPACI.uscat, c = (a, b, r1, r2) => creanga(a, b, r1, r2, uscata, 9), B = [0, 2.95, 0.1], dela = (p) => p.map((v, i) => v - B[i]);
  const ram = topeste(grup(c([0, 0, 0], dela([-1.35, 3.35, 0.4]), 0.24, 0.15), c(dela([-1.3, 3.33, 0.39]), dela([-2.6, 3.95, 0.7]), 0.15, 0.05), c(dela([-1.7, 3.5, 0.48]), dela([-2.35, 3.3, 0.9]), 0.07, 0.025))), g = grup(topeste(grup(
    cilindru(r, 3.7, uscata, [0, 1.85, 0], 'y', 0.42, 14), sir(5, (i) => { const u = i * 1.257; return c([0.3 * Math.cos(u), 0.45, 0.3 * Math.sin(u)], [0.98 * Math.cos(u), -0.03, 0.98 * Math.sin(u)], 0.24, 0.08); }),
    sir(6, (i) => { const u = i * 1.05; return corp(new T.CylinderGeometry(0, 0.16, 0.5 + (i % 3) * 0.28, 5), uscata, [0.27 * Math.cos(u), 3.85 + (i % 3) * 0.1, 0.27 * Math.sin(u)]); }), cilindru(0.3, 0.03, M.miez, [0, 3.71, 0], 'y', 0.3, 12),
    c([0.1, 3, 0], [1.5, 4.1, 0.3], 0.24, 0.12), c([1.45, 4.07, 0.29], [2.1, h, 0.2], 0.12, 0.03), c([1.45, 4.07, 0.29], [2.55, 4.4, 0.7], 0.1, 0.03), c([0, 3.4, -0.1], [-0.7, 4.7, -0.7], 0.18, 0.05), c([0.85, 3.6, 0.15], [0.8, 4.6, 0.4], 0.09, 0.03),
    scorbura(),
    [[0.2, 0.9, 0.55, 0.5], [-0.28, 1.4, 0.44, 0.7], [0.3, 2.6, 0.38, 0.4]].map(([x, y, z, l]) => cutie(0.035, l, 0.05, M.gol, [x, y, z], [-0.04, 0, 0.08])))));
  const creangaL = grup(ram); creangaL.position.set(...B); g.add(creangaL);
  const prins = new T.Group(); prins.position.set(...dela(AGAT.uscat)); creangaL.add(prins);
  return Object.assign(g, { prins, lasa(u) { creangaL.rotation.z = u; } });
}
const scorbura = () => { const o = corp(new T.SphereGeometry(0.24, 16, 12), M.gol, [0.04, 1.95, 0.42]); o.scale.set(0.8, 1.25, 0.5); return o; };
const FA = { bun: bunul, subtire: subtirele, uscat: uscatul };
export function copacul(fel) {
  const o = FA[fel]();
  if (!o.prins) { o.prins = new T.Group(); o.prins.position.set(...AGAT[fel]); o.add(o.prins); }
  return Object.assign(o, { fel });
}
// Toți trei, la locurile lor.
export function copacii(ordine) {
  const pe = Object.fromEntries(ordine.map((f) => { const o = copacul(f); o.position.set(xCopac(ordine, f), 0, COPAC_B.z); return [f, o]; }));
  return Object.assign(grup(Object.values(pe)), { pe });
}
// ---- podeaua ---- Scânduri pe două grinzi, cu gaură pentru trunchi.
const GROS = 0.09;
export function podeaua() {
  const { l, a, z } = PODEA, n = 11, p = l / n;
  return topeste(grup(sir(n, (i) => cutie(p - 0.03, GROS, a, i % 2 ? S.scandura : S.scandura2, [-l / 2 + (i + 0.5) * p, -GROS / 2, z])), [-0.75, 0.75].map((k) => cutie(l - 0.1, 0.16, 0.14, S.scandura2, [0, -GROS - 0.08, z + k]))));
}
// Proptelele: de la trunchi până sub capetele podelei.
export const proptele = () => [-1, 1].map((k) => topeste(grup([-0.35, 0.95].map((z) => creanga([k * 0.25, 1.25, 0.15 + (z - 0.15) * 0.2], [k * 1.75, PODEA.y - GROS - 0.12, z], 0.085, 0.085, S.scandura2, 8)), cutie(0.12, 0.12, 1.7, S.scandura2, [k * 1.75, PODEA.y - GROS - 0.2, 0.3]))));
export const mingea = () => topeste(grup(sir(6, (i) => corp(new T.SphereGeometry(0.21, 6, 14, (i * Math.PI) / 3, Math.PI / 3), i % 2 ? S.toc : S.rosu))));
// ---- căsuța ---- Ușa e spre noi, ca să se vadă cine iese.
export const CASUTA = { l: 1.65, a: 1.5, h: 1.4, x: 1.32, z: 0.42 };
export function casuta() {
  const { l, a, h } = CASUTA, u = 0.72, z = l / 2 + 0.2, p = Math.atan(u / z), lung = Math.hypot(u, z), sc = (i) => (i % 2 ? S.galben : S.scandura), n = 7, f = a / 2, usaL = 0.72, usaH = 1.06;
  const perete = (x, zz, lat, rot) => sir(n, (i) => cutie(lat, h / n - 0.012, 0.08, sc(i), rot ? [x, (i + 0.5) * (h / n), 0] : [0, (i + 0.5) * (h / n), zz], [0, rot ? Math.PI / 2 : 0, 0]));
  const doua = Object.assign(S.galben.clone(), { side: 2 }), fronton = [-1, 1].map((k) => suprafata({ puncte: [[-l / 2, h, k * (f - 0.01)], [l / 2, h, k * (f - 0.01)], [0, h + u - 0.06, k * (f - 0.01)]], fete: [0, 1, 2] }, doua));
  return topeste(grup(perete(0, -f, l), perete(0, f, l), perete(-l / 2, 0, a, true), perete(l / 2, 0, a, true), fronton,
    cutie(usaL + 0.14, usaH + 0.07, 0.05, S.toc, [0, (usaH + 0.07) / 2, f + 0.04]), cutie(usaL, usaH, 0.05, M.gol, [0, usaH / 2, f + 0.06]),
    cilindru(0.17, 0.05, S.toc, [0, h + 0.24, f + 0.02], 'z', 0.17, 20), cilindru(0.12, 0.05, M.geam, [0, h + 0.24, f + 0.04], 'z', 0.12, 20),
    [-1, 1].map((k) => [cutie(0.05, 0.62, 0.62, S.toc, [k * (l / 2 + 0.04), 0.82, 0]), cutie(0.05, 0.48, 0.48, M.geam, [k * (l / 2 + 0.06), 0.82, 0])]),
    [-1, 1].map((k) => sir(4, (i) => { const s = (i + 0.5) / 4; return cutie(lung / 4 + 0.07, 0.06, a + 0.5, i % 2 ? S.tigla : S.tigla2, [k * z * s, h + u * (1 - s) + 0.03, 0], [0, 0, -k * (p + 0.06)]); })), cilindru(0.08, a + 0.52, S.tigla, [0, h + u + 0.05, 0], 'z', 0.08, 10)));
}
// ---- scara ---- Stâlpii ei, sprijiniți de podea și ridicați puțin peste ea; treptele se pun separat. Originea e la copac, jos.
export const stalpiiScarii = () => { const { x, l, jos, sus } = SCARA_C, y = 3.25, z = jos + ((sus - jos) * y) / PODEA.y; return topeste(grup([-1, 1].map((k) => creanga([x + (k * l) / 2, 0, jos], [x + (k * l) / 2, y, z], 0.065, 0.06, S.scandura2, 10)))); };
export const treapta = (m = S.scandura) => grup(cilindru(0.06, SCARA_C.l + 0.12, m, [0, 0, 0], 'x', 0.06, 12));
export const scaraGata = (trepte) => topeste(grup(stalpiiScarii(), trepte.map((k) => { const o = treapta(), q = locTreapta(k); o.position.set(SCARA_C.x, q.y, q.z); return o; })));
// ---- balustrada ---- Un panou de lungimea `l`; originea e la mijloc, pe podea.
export const gardut = (l = L_GARD, m = S.toc) => { const n = Math.max(2, Math.round(l / 0.36)); return grup(topeste(grup([-1, 1].map((k) => cutie(0.1, 0.84, 0.1, m, [k * (l / 2 - 0.05), 0.42, 0])), [0.16, 0.74].map((y) => cutie(l - 0.1, 0.08, 0.06, m, [0, y, 0])), sir(n - 1, (i) => cutie(0.05, 0.6, 0.04, m, [-l / 2 + ((i + 1) * l) / n, 0.45, 0]))))); };
export const Z_GARD = PODEA.z + PODEA.a / 2 - 0.07;
// Laturile și spatele: le pune ursul.
export const LATURI = [[PODEA.l - 0.1, 0, PODEA.z - PODEA.a / 2 + 0.07, 0], [PODEA.a - 0.2, -PODEA.l / 2 + 0.07, PODEA.z, Math.PI / 2], [PODEA.a - 0.2, PODEA.l / 2 - 0.07, PODEA.z, Math.PI / 2]];
export const latura = ([l, x, z, u]) => { const o = gardut(l); o.position.set(x, 0, z); o.rotation.y = u; return o; };
// ---- scripetele ---- Atârnă de creanga din stânga a copacului bun. Originea e la copac, jos.
const F = { x: -3.3, y: 4.35, z: 1.35, r: 0.2 }, COS = { x: -3.05, carlig: 1.12 };
export const MANER = [-4.1, 2.05, 2.1];
export const roata = () => { const o = topeste(grup(corp(new T.TorusGeometry(0.2, 0.06, 10, 28), S.rosu), cilindru(0.18, 0.06, S.toc, [0, 0, 0], 'z', 0.18, 24), sir(3, (i) => cutie(0.36, 0.05, 0.08, S.rosu, [0, 0, 0], [0, 0, (i * Math.PI) / 3])), cilindru(0.05, 0.2, S.negru, [0, 0, 0], 'z', 0.05, 12))); return o; };
const cosul = () => { const l = 0.84, a = 0.7, h = 0.42, z = a / 2; return topeste(grup(cutie(l, 0.06, a, S.scandura2, [0, 0.03, 0]), [0.14, 0.27, 0.4].map((y, i) => [[-1, 1].map((k) => [cutie(l + 0.04, 0.1, 0.05, i % 2 ? S.scandura2 : S.scandura, [0, y, k * z]), cutie(0.05, 0.1, a, i % 2 ? S.scandura2 : S.scandura, [(k * l) / 2, y, 0])])]), [-1, 1].map((k) => [-1, 1].map((j) => creanga([(k * l) / 2, h, j * z], [0, COS.carlig - 0.06, 0], 0.018, 0.018, S.sac, 6))), corp(new T.TorusGeometry(0.07, 0.025, 8, 16), S.tabla, [0, COS.carlig, 0]))); };
// `pune(h, r, tras)`: coșul la înălțimea `h`, `r` metri de frânghie trecuți peste roți, mânerul tras în jos cu `tras`.
export function scripetele() {
  const w1 = roata(), w2 = roata(), cos = grup(cosul(), w2), fir = sir(3, () => cilindru(0.032, 1, S.sac, [0, 0, 0], 'y', 0.032, 7)), maner = grup(topeste(grup(corp(new T.TorusGeometry(0.21, 0.06, 10, 26), S.portocaliu, [0, -0.2, 0]), cilindru(0.07, 0.14, S.sac, [0, 0.05, 0], 'y', 0.05, 10))));
  const g = grup(topeste(grup(creanga([-3.12, 4.7, 0.6], [-3.12, 4.72, 1.62], 0.075, 0.07, S.trunchi), creanga([F.x, 4.7, F.z], [F.x, F.y, F.z], 0.035, 0.035, S.tabla, 8), cutie(0.7, 0.09, 0.09, S.scandura2, [-3.07, 4.67, F.z]))), w1, cos, fir, maner);
  w1.position.set(F.x, F.y, F.z); w2.position.y = COS.carlig + 0.25; w2.visible = false;
  const intre = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(SUS, d.normalize()); };
  return Object.assign(g, { cos, maner, w2, carlig: () => V(COS.x, cos.position.y + COS.carlig + 0.25, F.z), pune(h, r, tras) {
    const doua = w2.visible, y = h + COS.carlig;
    cos.position.set(COS.x, h, F.z); maner.position.set(MANER[0], MANER[1] - tras, MANER[2]);
    w1.rotation.z = r / F.r; w2.rotation.z = -r / 2 / F.r;
    fir[1].visible = doua;
    if (doua) { intre(fir[0], V(COS.x + F.r, y + 0.25, F.z), V(-2.85, 4.62, F.z)); intre(fir[1], V(COS.x - F.r, y + 0.25, F.z), V(F.x + F.r, F.y, F.z)); } else intre(fir[0], V(COS.x, y, F.z), V(F.x + F.r, F.y, F.z));
    intre(fir[2], V(F.x - F.r, F.y, F.z), maner.position.clone().add(V(0, 0.1, 0)));
  } });
}
const mic = (r, m, x, y, z) => corp(new T.SphereGeometry(r, 14, 10), m, [x, y, z]);
export const gustarea = () => topeste(grup(cutie(0.6, 0.05, 0.46, S.usa2, [0, 0.03, 0]), [[-0.17, -0.08], [0.02, 0.1], [-0.12, 0.13]].map(([x, z]) => [mic(0.1, S.rosu, x, 0.15, z), cilindru(0.012, 0.07, S.trunchi, [x, 0.27, z], 'y', 0.012, 6)]), [0, 1, 2].map((i) => cutie(0.26, 0.055, 0.24, [S.scandura, S.frunze2, S.scandura][i], [0.16, 0.085 + i * 0.058, -0.06])), cilindru(0.055, 0.24, S.portocaliu, [0.18, 0.17, 0.15], 'y', 0.055, 14), cilindru(0.01, 0.14, S.toc, [0.18, 0.34, 0.15], 'y', 0.01, 6)));
export const ladaJucarii = () => topeste(grup(cutie(0.72, 0.42, 0.56, S.usa2, [0, 0.21, 0]), [-0.26, 0.26].map((x) => cutie(0.07, 0.44, 0.58, S.galben, [x, 0.21, 0])), cutie(0.15, 0.13, 0.04, S.galben, [0, 0.28, 0.29]), cutie(0.22, 0.22, 0.22, S.rosu, [-0.2, 0.5, 0.05], [0, 0.5, 0.15]), cutie(0.2, 0.2, 0.2, S.frunze2, [0.05, 0.5, -0.1], [0.1, 0.2, 0]), corp(new T.CylinderGeometry(0, 0.13, 0.28, 16), S.portocaliu, [0.05, 0.54, 0.16]), mic(0.14, S.galben, 0.23, 0.52, 0.04)));
// Unde rămân sus gustarea și lada, față de podea.
export const LOC_SUS = { gustare: [0.35, 0, 1.3], lada: [-0.98, 0, -0.42] };
// Tot ce e gata după runda 7: copacii, podeaua dreaptă, proptelele, căsuța și mingea; cu `trepte`, și ce s-a pus la runda 8.
export function casaInCopac(ordine, trepte, cuScripete) {
  const g = copacii(ordine), sus = grup(podeaua(), casuta(), mingea()), [, cas, m] = sus.children, p = grup(proptele());
  sus.position.set(COPAC_B.x, PODEA.y, COPAC_B.z); p.position.set(COPAC_B.x, 0, COPAC_B.z);
  cas.position.set(CASUTA.x, 0, CASUTA.z); m.position.set(-1.9, 0.21, -0.5);
  if (trepte) { p.add(scaraGata(trepte)); sus.add(topeste(grup(LATURI.map(latura), LOCURI_GARD.filter((q) => q.bun).map((q) => latura([L_GARD, q.x, Z_GARD, 0]))))); }
  if (!cuScripete) { g.add(sus, p); return Object.assign(g, { sus, minge: m, casuta: cas }); }
  // De aici încolo nu se mai mișcă nimic, în afară de scripete: totul se topește, ca să se deseneze dintr-o dată.
  const s = scripetele(), a = gustarea(), b = ladaJucarii(), q = grup(s);
  s.w2.visible = true; s.pune(0, 0, 0); a.position.set(...LOC_SUS.gustare); b.position.set(...LOC_SUS.lada); sus.add(a, b);
  // Frânghiile și roțile sunt subțiri: umbra lor nu se vede.
  s.traverse((o) => { o.castShadow = false; });
  q.position.copy(p.position); g.add(topeste(grup(sus, p)), q);
  return Object.assign(g, { scripete: s });
}
