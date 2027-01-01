// Hala: podea, pereți, stâlpi galbeni, tubulatură și rafturi cu perne, ca în fabricile filmate. Fără nimic de atins.
import { S, T, grup, cutie, cilindru, sir, topeste, intins } from './santier.js';
import { M, teava, rotunjit, inel } from './unelte.js';
import { detaliu } from './materiale.js';
import { perna } from './fabrica-perna.js';

const mat = (color, roughness, plus) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...plus });
export const H = {
  podea: detaliu(mat('#68736e', 0.62), 'beton', 0.35, 1.1), perete: detaliu(mat('#5f7c86', 0.9), 'tencuiala', 0.5, 0.5), soclu: mat('#3d565f', 0.8), stalp: mat('#f0b71d', 0.5), verde: mat('#1f7a4a', 0.45), verdeInchis: mat('#145436', 0.5), tabla: mat('#b9c3c6', 0.35, { metalness: 0.65 }), lemn: detaliu(mat('#b98a52', 0.8), 'beton', 0.9, 1.2), lemnInchis: detaliu(mat('#5d3d24', 0.85), 'beton', 0.9, 1.2), hartie: detaliu(mat('#c9a06a', 0.9), 'tencuiala', 1.2, 0.35), carton: detaliu(mat('#c08d53', 0.95), 'tencuiala', 1.5, 0.5),
  // Masa de croit: covoraș verde, pe care se văd și cartonul, și pânza.
  covoras: detaliu(mat('#1f6358', 0.75), 'tencuiala', 1.2, 0.3), caroiaj: mat('#4d9486', 0.8),
  // Țeava prin care se văd penele.
  clar: mat('#dff3f7', 0.06, { transparent: true, opacity: 0.24, depthWrite: false, side: 2 }), intuneric: mat('#20302f', 0.9),
};
// Un raft înalt, cu perne albe și cutii, văzut din spate.
function raft(x, z) {
  const perne = sir(2, (r) => sir(3, (i) => { const p = perna('patrata', { k: 0.85, mic: true }); p.scale.set(0.95, 0.9, 0.72); p.position.set(x - 1.15 + i * 1.15, 0.5 + r * 1.35, z); p.updateMatrix(); return p; }));
  return [[-1.8, 1.8].map((k) => [-0.5, 0.5].map((q) => cutie(0.09, 3.9, 0.09, S.portocaliu, [x + k, 1.95, z + q]))), sir(3, (i) => cutie(3.7, 0.08, 1.1, S.tabla, [x, 0.42 + i * 1.35, z])), perne, sir(3, (i) => cutie(0.95, 0.7, 0.9, H.carton, [x - 1.15 + i * 1.15, 3.52, z]))];
}
// `usa`: { x, l }, un gol în perete, pentru camion. `rafturi`: unde stau, pe x.
export function hala({ usa = null, rafturi = [] } = {}) {
  const Z = -5.5, L = 30, sus = 6.2, st = usa ? usa.x - usa.l / 2 : 0, dr = usa ? usa.x + usa.l / 2 : 0;
  const zid = (a, b, y0, y1) => [cutie(b - a, y1 - y0, 0.2, H.perete, [(a + b) / 2, (y0 + y1) / 2, Z]), y0 === 0 && cutie(b - a, 0.9, 0.06, H.soclu, [(a + b) / 2, 0.45, Z + 0.12])].filter(Boolean);
  const pereti = usa ? [zid(-L / 2, st, 0, sus), zid(dr, L / 2, 0, sus), zid(st, dr, 3, sus)] : zid(-L / 2, L / 2, 0, sus);
  const liber = (x) => !usa || x < st - 0.4 || x > dr + 0.4;
  const g = grup(
    pereti, sir(7, (i) => -12 + i * 4).filter(liber).map((x) => [cutie(0.3, sus, 0.3, H.stalp, [x, sus / 2, Z + 0.35]), cutie(0.44, 0.16, 0.44, H.stalp, [x, 0.08, Z + 0.35])]),
    cutie(L, 0.3, 0.22, H.stalp, [0, 5.1, Z + 0.35]), sir(10, (i) => cutie(0.05, sus, 0.05, H.soclu, [-13.5 + i * 3, sus / 2, Z + 0.1])).filter((o) => liber(o.position.x)),
    // tubulatura de sub tavan
    cilindru(0.3, L, H.tabla, [0, 4.45, Z + 1.1], 'x', 0.3, 20), sir(15, (i) => inel(0.305, 0.022, H.tabla, [-14 + i * 2, 4.45, Z + 1.1], [0, Math.PI / 2, 0])),
    sir(5, (i) => [cutie(2.1, 0.07, 0.24, M.lumina, [-9 + i * 4.5, 5.6, Z + 2.4]), [-0.8, 0.8].map((k) => cutie(0.02, 1.2, 0.02, H.tabla, [-9 + i * 4.5 + k, 6.2, Z + 2.4]))]),
    cutie(L, 0.02, 0.09, H.stalp, [0, 0.01, -3.1]), rafturi.map((x) => raft(x, Z + 1)),
  );
  const t = topeste(g), jos = intins(L, 26, H.podea, 0, 0, 3);
  t.traverse((o) => { if (o.material === M.lumina) o.castShadow = false; });
  return grup(t, jos);
}
// Țeava străvezie cu inele de tablă: penele se văd trecând. `puncte`: pe unde merge.
export function tubClar(puncte, r = 0.24) {
  const c = new T.CatmullRomCurve3(puncte.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.3), n = Math.round(c.getLength() / 0.9), o = teava(puncte, r, H.clar, 60, 20), X = new T.Vector3(0, 0, 1);
  o.castShadow = false; o.geometry.dispose(); o.geometry = new T.TubeGeometry(c, 60, r, 20); o.renderOrder = 4;
  const inele = topeste(grup(sir(n + 1, (i) => { const q = inel(r * 1.03, 0.028, H.tabla); q.position.copy(c.getPointAt(i / n)); q.quaternion.setFromUnitVectors(X, c.getTangentAt(i / n)); return q; })));
  return Object.assign(grup(inele, o), { cale: c });
}
// Lada de lemn în care se golesc sacii, cu fundul închis la culoare, ca puful să se vadă.
export const lada = (l, h, a) => topeste(grup(cutie(l, 0.08, a, H.lemnInchis, [0, 0.04, 0]), [-1, 1].map((k) => [cutie(l, h, 0.07, H.lemnInchis, [0, h / 2, k * a / 2]), cutie(0.07, h, a, H.lemnInchis, [k * l / 2, h / 2, 0]), cutie(l + 0.14, 0.07, 0.13, H.lemn, [0, h, k * a / 2]), cutie(0.13, 0.07, a, H.lemn, [k * l / 2, h, 0])])));
export { M, rotunjit };
