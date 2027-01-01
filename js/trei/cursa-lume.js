// Lumea unei curse: drumul în bandă, dealurile din jur, decorul (desenat în serie), tribuna și vremea. Totul iese din circuitul calculat în js/circuit.js.
import * as T from '../../lib/three.min.js';
import { JUMATATE as H } from '../circuit.js';
import { CIRCUITE, circuit } from '../curse.js';

const C = (c) => new T.Color(c), V = (a) => new T.Vector3(...a);
const lin = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const zarul = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// `sol`: două culori de teren; `val`: cât de înalte sunt dealurile de departe; `plutesc`: drum fără pământ sub el.
export const FOND = {
  pajiste: { vreme: 'zi', sol: ['#6fb04a', '#93c75f'], drum: '#5b6268', borduri: ['#e2402f', '#ffffff'], linie: '#ffffff', val: 26, ceata: [110, 420] },
  plaja: { vreme: 'zi', sol: ['#f0d9a0', '#e6c884'], drum: '#7a7672', borduri: ['#1f93a8', '#ffffff'], linie: '#fff3c8', val: 7, ceata: [140, 460], mare: true },
  jucarii: { vreme: 'camera', sol: ['#d9a566', '#cf9757'], drum: '#ff7a1a', borduri: ['#ffd23c', '#ffd23c'], linie: '#ffffff', val: 0, ceata: [220, 620], plutesc: true, podea: true, picior: '#2f7fc1' },
  oras: { vreme: 'oras', sol: ['#4a5080', '#434a76'], drum: '#565c70', borduri: ['#ff4fa0', '#36d6ff'], linie: '#ffe14a', val: 0, ceata: [90, 380], noapte: true },
  noroi: { vreme: 'zi', sol: ['#a87b4c', '#8f673e'], drum: '#8a6340', borduri: ['#ffb21c', '#23292d'], linie: null, val: 18, ceata: [110, 400] },
  zapada: { vreme: 'frig', sol: ['#f3f8fc', '#dfeaf3'], drum: '#b9cad8', borduri: ['#2f7fc1', '#ffffff'], linie: null, val: 34, ceata: [90, 380] },
  canion: { vreme: 'canion', sol: ['#d98a4e', '#c06f3b'], drum: '#7d5a4b', borduri: ['#ffffff', '#c4402a'], linie: '#ffe9c0', val: 22, ceata: [130, 460] },
  spatiu: { vreme: 'spatiu', drum: '#4b3fa8', borduri: ['#38e0ff', '#ff5fd0'], linie: '#fff27a', val: 0, ceata: [260, 800], plutesc: true, noapte: true },
};

const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }), LUCE = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

// ---- forme mici, cu culoarea în puncte, ca tot decorul de un fel să fie un singur desen ----
export const cil = (r, h, k, loc, r2 = r, n = 9, rot) => ({ g: new T.CylinderGeometry(r2, r, h, n), k, loc, rot });
export const cub = (a, b, c, k, loc, rot) => ({ g: new T.BoxGeometry(a, b, c), k, loc, rot });
export const sfera = (r, k, loc, s, n = 10) => ({ g: new T.SphereGeometry(r, n, Math.ceil(n * 0.7)), k, loc, s });
export const con = (r, h, k, loc, n = 9, rot) => cil(r, h, k, loc, 0.01, n, rot);
export const tor = (r, g, k, loc, rot, n = 18) => ({ g: new T.TorusGeometry(r, g, 7, n), k, loc, rot });
export const luce = (p) => ({ ...p, luce: true });
export function forma(parti) {
  const face = (l) => {
    if (!l.length) return null;
    return T.mergeGeometries(l.map(({ g, k, loc = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1] }) => {
      const q = g.index ? g : g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)), c = C(k), n = q.attributes.position.count, cul = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) cul.set([c.r, c.g, c.b], i * 3);
      q.deleteAttribute('uv');
      q.setAttribute('color', new T.BufferAttribute(cul, 3));
      const o = new T.Object3D();
      o.position.set(...loc); o.rotation.set(...rot); o.scale.set(...s); o.updateMatrix();
      return q.applyMatrix4(o.matrix);
    }));
  };
  const l = parti.flat(3).filter(Boolean);
  return { mat: face(l.filter((p) => !p.luce)), luce: face(l.filter((p) => p.luce)) };
}
export function obiect(parti) {
  const f = forma(parti), g = new T.Group();
  if (f.mat) { const m = new T.Mesh(f.mat, MAT); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (f.luce) g.add(new T.Mesh(f.luce, LUCE));
  return g;
}
// `locuri`: [x, y, z, rotire, mărime].
function serie(parti, locuri, umbra = true) {
  const f = forma(parti), g = new T.Group(), m = new T.Matrix4(), q = new T.Quaternion(), sus = new T.Vector3(0, 1, 0);
  for (const [geo, mat] of [[f.mat, MAT], [f.luce, LUCE]]) {
    if (!geo || !locuri.length) continue;
    const o = new T.InstancedMesh(geo, mat, locuri.length);
    locuri.forEach(([x, y, z, a = 0, s = 1], i) => { q.setFromAxisAngle(sus, a); o.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), q, new T.Vector3(s, s, s))); });
    o.frustumCulled = false;
    o.castShadow = umbra && mat === MAT; o.receiveShadow = mat === MAT;
    g.add(o);
  }
  return g;
}

// ---- decorul ----
const COAJA = '#7a5230', P = {
  copac: (k = '#3f8f3a') => [cil(0.35, 2.6, COAJA, [0, 1.3, 0], 0.25, 7), sfera(1.9, k, [0, 4, 0], [1, 1, 1], 8), sfera(1.3, k, [1.1, 3.3, 0.4], [1, 1, 1], 8), sfera(1.2, k, [-0.9, 3.2, -0.6], [1, 1, 1], 8)],
  brad: (nins) => [cil(0.3, 1.6, COAJA, [0, 0.8, 0], 0.3, 6), [[2.2, 3, 2.6], [1.7, 2.6, 4.3], [1.1, 2.2, 5.9]].map(([r, h, y]) => [con(r, h, '#2f6e48', [0, y, 0], 9), nins && con(r * 0.72, h * 0.62, '#ffffff', [0, y + h * 0.22, 0], 9)])],
  tufa: () => [sfera(0.9, '#5fa548', [0, 0.5, 0], [1.2, 0.9, 1], 7), sfera(0.6, '#74b956', [0.8, 0.4, 0.3], [1, 1, 1], 7)],
  floare: (k) => [cil(0.05, 0.8, '#4d8f3a', [0, 0.4, 0], 0.05, 5), sfera(0.27, k, [0, 0.9, 0], [1, 0.6, 1], 7), sfera(0.12, '#ffd23c', [0, 1.04, 0], [1, 1, 1], 5)],
  balot: () => [cil(1.1, 1.7, '#e0b850', [0, 1.1, 0], 1.1, 14, [Math.PI / 2, 0, 0]), cil(0.6, 1.74, '#c99a38', [0, 1.1, 0], 0.6, 12, [Math.PI / 2, 0, 0])],
  hambar: () => [cub(9, 5, 7, '#c4402a', [0, 2.5, 0]), cub(6.4, 0.4, 7.8, '#6b7378', [-2.35, 6.3, 0], [0, 0, 0.62]), cub(6.4, 0.4, 7.8, '#6b7378', [2.35, 6.3, 0], [0, 0, -0.62]), cub(5.4, 2.2, 6.9, '#c4402a', [0, 5.6, 0]), cub(3, 3.6, 0.2, '#fff', [0, 1.8, 3.5]), cub(2.6, 3.2, 0.3, '#8d2c1c', [0, 1.7, 3.5])],
  palmier: () => [[0, 1, 2, 3, 4].map((i) => cil(0.36 - i * 0.03, 1.5, i % 2 ? '#a77c4d' : '#956b3f', [i * i * 0.09, 0.7 + i * 1.35, 0], 0.28 - i * 0.02, 7, [0, 0, -i * 0.09])), [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9; return { g: new T.SphereGeometry(1, 7, 5), k: i % 2 ? '#3f9b4c' : '#57b35a', loc: [1.5 + Math.cos(a) * 1.7, 6.2 - (i % 2) * 0.35, Math.sin(a) * 1.7], rot: [0, -a, -0.35], s: [1.9, 0.14, 0.45] }; }), sfera(0.3, '#6b4526', [1.3, 6.4, 0.35], [1, 1, 1], 7), sfera(0.3, '#6b4526', [1.7, 6.4, -0.3], [1, 1, 1], 7)],
  umbrela: (k) => [cil(0.08, 3.4, '#f3f1ea', [0, 1.7, 0], 0.08, 6), con(2.2, 1.1, k, [0, 3.4, 0], 10), cub(2.6, 0.12, 1.1, '#ffffff', [1.8, 0.2, 1.2]), cub(1, 0.12, 1.1, '#ffffff', [3.3, 0.6, 1.2], [0, 0, 0.8])],
  castel: () => [cub(4, 1.6, 4, '#e8c67e', [0, 0.8, 0]), [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].map(([x, z]) => [cil(0.85, 3, '#edd08e', [x, 1.5, z], 0.75, 10), con(1, 1.2, '#dcb766', [x, 3.6, z], 10)]), cil(1, 4.2, '#edd08e', [0, 2.1, 0], 0.9, 10), con(1.2, 1.4, '#dcb766', [0, 4.9, 0], 10), cil(0.05, 1.4, '#fff', [0, 6.2, 0], 0.05, 5), cub(0.9, 0.5, 0.05, '#e2402f', [0.45, 6.6, 0])],
  barca: () => [{ g: new T.SphereGeometry(1, 12, 8), k: '#ffffff', loc: [0, 0.2, 0], s: [3.4, 1, 1.3] }, cub(5, 0.3, 1.8, '#c4402a', [0, 0.8, 0]), cil(0.1, 6.5, '#8a6a45', [0.3, 4, 0], 0.1, 6), { g: new T.CylinderGeometry(0.01, 2.6, 5, 3), k: '#fff3e0', loc: [-0.9, 4, 0], rot: [0, 0, 0], s: [0.9, 1, 0.06] }],
  far: () => [0, 1, 2, 3].map((i) => cil(2.2 - i * 0.3, 3.4, i % 2 ? '#ffffff' : '#e2402f', [0, 1.7 + i * 3.4, 0], 1.9 - i * 0.3, 14)).concat([luce(cil(0.9, 1.5, '#fff2a8', [0, 14.4, 0], 0.9, 10)), con(1.5, 1.4, '#e2402f', [0, 15.9, 0], 12)]),
  creion: (k) => [cil(1.3, 16, k, [0, 8, 0], 1.3, 6), con(1.3, 3.2, '#f0cf9a', [0, 17.6, 0], 6), con(0.45, 1.1, k, [0, 18.7, 0], 6), cil(1.32, 1.2, '#c9d0d4', [0, 0.9, 0], 1.32, 10), cil(1.25, 1.4, '#f28da8', [0, 0.1, 0], 1.25, 10)],
  cuburi: (a, b, c) => [cub(6, 6, 6, a, [0, 3, 0]), cub(6.1, 3.6, 3.6, '#fff', [0, 3, 0]), cub(6.15, 2.6, 2.6, a, [0, 3, 0]), cub(5.4, 5.4, 5.4, b, [0.6, 8.7, 0.3], [0, 0.4, 0]), cub(4.6, 4.6, 4.6, c, [-0.4, 13.7, 0], [0, -0.3, 0])],
  rata: () => [sfera(5, '#ffd02e', [0, 4.25, 0], [1.25, 0.85, 1], 18), sfera(3.1, '#ffd02e', [4.2, 10, 0], [1, 1, 1], 16), { g: new T.SphereGeometry(1, 10, 7), k: '#f27a1a', loc: [7.5, 9.6, 0], s: [1.5, 0.5, 1.3] }, [-1, 1].map((k) => [sfera(0.55, '#ffffff', [6.6, 11.1, k * 1.3], [1, 1, 1], 9), sfera(0.35, '#1f2427', [7, 11.2, k * 1.45], [1, 1, 1], 8), sfera(2.4, '#f5bd12', [-1, 5, k * 4.4], [1.4, 0.8, 0.35], 10)]), con(1.6, 3.4, '#ffd02e', [-6, 6.6, 0], 8, [0, 0, 0.9])],
  carti: () => [cub(16, 2.4, 11, '#2f7fc1', [0, 1.2, 0]), cub(15.6, 1.8, 11.1, '#fffaf0', [0.4, 1.2, 0]), cub(14, 2.2, 10, '#c43d6b', [0.5, 3.5, 0], [0, 0.25, 0]), cub(13.7, 1.6, 10.1, '#fffaf0', [0.8, 3.5, 0], [0, 0.25, 0]), cub(12, 2, 9, '#2f9e58', [-0.4, 5.6, 0], [0, -0.2, 0])],
  bloc: (k, inalt, f) => [cub(12, inalt, 12, k, [0, inalt / 2, 0]), cub(12.6, 0.8, 12.6, '#23283f', [0, inalt, 0]), Array.from({ length: Math.floor(inalt / 3.4) - 1 }, (_, i) => [-4, -1.35, 1.35, 4].map((x, j) => ((i * 7 + j * 3 + f) % 5 < 3 ? [[x, 6.03, 0], [x, -6.03, 0], [6.03, x, 1], [-6.03, x, 1]].map(([a, b, l]) => luce(cub(l ? 0.1 : 1.5, 1.7, l ? 1.5 : 0.1, (i + j + f) % 4 ? '#ffe08a' : '#8fe3ff', [a, 3.4 + i * 3.4, b]))) : null)))],
  felinar: () => [cil(0.12, 6.4, '#2b3050', [0, 3.2, 0], 0.1, 6), cub(1.6, 0.12, 0.14, '#2b3050', [0.7, 6.4, 0]), luce(sfera(0.42, '#fff0b0', [1.4, 6.15, 0], [1, 0.8, 1], 8))],
  neon: (k, k2) => [cil(0.2, 6, '#2b3050', [-3, 3, 0], 0.2, 6), cil(0.2, 6, '#2b3050', [3, 3, 0], 0.2, 6), cub(9, 4.4, 0.4, '#1a1f3c', [0, 7.6, 0]), [[0, 9.7, 9, 0.22], [0, 5.5, 9, 0.22]].map(([x, y, l, h]) => luce(cub(l, h, 0.6, k, [x, y, 0]))), [-1, 1].map((s) => [luce(cub(1.1, 1.1, 0.6, k2, [s * 1.4, 7.1, 0])), luce(cub(3.4, 1, 0.6, k2, [0, 7.8, 0])), luce(cub(1.8, 0.8, 0.6, k2, [0, 8.5, 0]))])],
  container: (k) => [cub(8, 3.2, 3.2, k, [0, 1.6, 0]), Array.from({ length: 9 }, (_, i) => cub(0.18, 3, 3.34, '#00000', [-3.6 + i * 0.9, 1.6, 0])).map((p) => ({ ...p, k }))],
  movila: () => [{ g: new T.SphereGeometry(1, 10, 6), k: '#7b5733', s: [5, 3, 4.4] }, { g: new T.SphereGeometry(1, 9, 6), k: '#8d673f', loc: [3.4, 0, 1.6], s: [3, 1.8, 2.6] }],
  anvelope: () => [0, 1, 2, 3].map((i) => tor(0.62, 0.27, i % 2 ? '#e9e9e4' : '#23292d', [0, 0.27 + i * 0.5, 0], [Math.PI / 2, 0, 0], 12)),
  omzapada: () => [sfera(1.5, '#ffffff', [0, 1.3, 0], [1, 0.95, 1], 12), sfera(1.1, '#ffffff', [0, 3.2, 0], [1, 1, 1], 12), sfera(0.8, '#ffffff', [0, 4.7, 0], [1, 1, 1], 12), con(0.16, 0.9, '#f27a1a', [1, 4.7, 0], 7, [0, 0, -Math.PI / 2]), [-1, 1].map((k) => [sfera(0.12, '#1f2427', [0.72, 4.95, k * 0.3], [1, 1, 1], 6), cil(0.06, 1.8, COAJA, [0, 3.6, k * 1.6], 0.05, 5, [k * 1.1, 0, 0])]), cil(0.85, 0.3, '#c4402a', [0, 4, 0], 0.85, 12), cil(0.75, 0.12, '#23292d', [0, 5.35, 0], 0.75, 12), cil(0.5, 0.8, '#23292d', [0, 5.75, 0], 0.5, 12)],
  cabana: () => [cub(8, 4, 6.4, '#8a5a34', [0, 2, 0]), [-1, 1].map((k) => [cub(6, 0.6, 7.6, '#ffffff', [k * 2.2, 5.3, 0], [0, 0, -k * 0.66]), luce(cub(1.4, 1.4, 0.1, '#ffd76a', [k * 2.3, 2.2, 3.23]))]), cub(4.6, 2, 6.3, '#8a5a34', [0, 4.6, 0]), cub(1.5, 2.6, 0.2, '#5b3a20', [0, 1.3, 3.2]), cub(1, 2.4, 1, '#9b5b44', [2.4, 6.6, -1.4])],
  munte: (k, varf) => [con(62.8, 100, k, [0, 17, 0], 7), con(18.6, 29, varf, [0, 53.2, 0], 7)],
  cactus: () => [cil(0.6, 5, '#4f9150', [0, 2.5, 0], 0.55, 9), sfera(0.56, '#4f9150', [0, 5, 0], [1, 1, 1], 8), [-1, 1].map((k) => [cil(0.36, 1.5, '#5aa05a', [k * 1, 2.4 + k * 0.4, 0], 0.36, 7, [0, 0, Math.PI / 2]), cil(0.36, 1.9, '#5aa05a', [k * 1.7, 3.3 + k * 0.4, 0], 0.33, 7), sfera(0.34, '#ff7fae', [k * 1.7, 4.35 + k * 0.4, 0], [1, 0.7, 1], 7)])],
  stanca: () => [cil(7, 9, '#c9743f', [0, 4.5, 0], 6, 8), cil(6.3, 6, '#dd8f55', [0.4, 12, 0], 5.6, 8), cil(5.9, 5, '#b9602f', [0.2, 17.5, 0.3], 5, 8), cil(8.6, 2.4, '#b9602f', [0, 1, 0], 7.2, 8)],
  bolovani: () => [sfera(1.3, '#b9714a', [0, 0.7, 0], [1.2, 0.85, 1], 6), sfera(0.8, '#cf8557', [1.5, 0.4, 0.6], [1, 0.8, 1.1], 6)],
  asteroid: () => [{ g: new T.IcosahedronGeometry(2.4, 1), k: '#8d7fb8', s: [1.2, 0.9, 1] }, sfera(0.8, '#6d5f98', [1.6, 1.3, 0.4], [1, 0.5, 1], 7), sfera(0.6, '#6d5f98', [-1, -0.4, 2], [1, 1, 0.5], 7)],
  racheta: () => [cil(1.6, 8, '#f3f1ea', [0, 5, 0], 1.4, 14), con(1.4, 3.4, '#e2402f', [0, 10.7, 0], 14), [0, 1, 2].map((i) => cub(0.3, 3.2, 2.2, '#e2402f', [Math.sin(i * 2.09) * 1.9, 2, Math.cos(i * 2.09) * 1.9], [0, i * 2.09, 0])), luce(sfera(0.85, '#7fe3ff', [1.15, 7, 0], [0.6, 1, 1], 10)), luce(con(1.1, 3.6, '#ffb21c', [0, -0.8, 0], 10, [Math.PI, 0, 0]))],
  ozn: () => [sfera(4, '#c9d0e8', [0, 0, 0], [1, 0.28, 1], 16), luce(sfera(1.9, '#8dffcf', [0, 0.8, 0], [1, 0.9, 1], 12)), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => luce(sfera(0.32, i % 2 ? '#ffe14a' : '#ff5fd0', [Math.cos(i * 0.785) * 3.5, -0.25, Math.sin(i * 0.785) * 3.5], [1, 1, 1], 6)))],
};
// Ce se pune în fiecare lume: [forma, câte, de la câți metri de drum, până la câți, mărimea mică, mărimea mare].
const DECOR = {
  pajiste: [[P.copac(), 110, 13, 120, 0.8, 1.7], [P.copac('#5fae45'), 70, 13, 110, 0.7, 1.4], [P.brad(), 60, 20, 130, 1, 1.9], [P.tufa(), 90, 9, 50, 0.7, 1.3], [P.floare('#e8553d'), 160, 8.5, 26, 0.8, 1.4], [P.floare('#ffffff'), 160, 8.5, 26, 0.8, 1.4], [P.balot(), 26, 11, 45, 0.9, 1.2], [P.hambar(), 5, 26, 60, 1, 1.4]],
  plaja: [[P.palmier(), 95, 10, 70, 0.8, 1.5], [P.umbrela('#e2402f'), 24, 10, 34, 0.9, 1.1], [P.umbrela('#2f7fc1'), 24, 10, 34, 0.9, 1.1], [P.umbrela('#ffc42e'), 20, 10, 34, 0.9, 1.1], [P.castel(), 14, 12, 34, 0.8, 1.5], [P.tufa(), 40, 14, 70, 0.8, 1.6]],
  jucarii: [[P.creion('#e2402f'), 6, 18, 80, 1, 1.5], [P.creion('#2f9e58'), 6, 18, 80, 1, 1.5], [P.creion('#ffc42e'), 6, 18, 80, 1, 1.4], [P.cuburi('#e2402f', '#2f7fc1', '#ffc42e'), 9, 18, 70, 0.9, 1.5], [P.cuburi('#8a55b8', '#2f9e58', '#ff8a3c'), 9, 18, 70, 0.9, 1.5], [P.rata(), 4, 26, 60, 0.9, 1.5], [P.carti(), 8, 22, 80, 1, 1.6]],
  oras: [[P.bloc('#4a4f86', 34, 0), 26, 24, 120, 0.8, 1.2], [P.bloc('#5b4a86', 24, 2), 30, 22, 110, 0.8, 1.2], [P.bloc('#3f5f8a', 46, 1), 18, 34, 130, 0.8, 1.2], [P.felinar(), 0], [P.neon('#ff4fa0', '#36d6ff'), 9, 13, 20, 0.8, 1], [P.neon('#ffe14a', '#8dff8a'), 9, 13, 20, 0.8, 1]],
  noroi: [[P.movila(), 34, 13, 70, 0.7, 1.5], [P.container('#d9742a'), 9, 14, 40, 0.9, 1.1], [P.container('#2f7fc1'), 9, 14, 40, 0.9, 1.1], [P.anvelope(), 60, 8.6, 24, 0.9, 1.3], [P.brad(), 90, 24, 130, 1, 1.9], [P.bolovani(), 40, 10, 60, 0.7, 1.4]],
  zapada: [[P.brad(true), 200, 12, 130, 0.8, 1.9], [P.omzapada(), 20, 10, 32, 0.8, 1.2], [P.cabana(), 8, 20, 60, 1, 1.4], [P.munte('#8ea6bd', '#ffffff'), 9, 135, 190, 0.8, 1.3]],
  canion: [[P.stanca(), 40, 22, 130, 0.7, 1.9], [P.cactus(), 80, 10, 70, 0.8, 1.5], [P.bolovani(), 90, 9, 70, 0.7, 1.8]],
  spatiu: [[P.asteroid(), 70, 16, 110, 0.6, 2.6], [P.racheta(), 6, 18, 60, 1, 1.6], [P.ozn(), 8, 16, 50, 1, 1.6]],
};

function banda(c, f, prapastie) {
  const poz = [], cul = [], n = c.n, k = (h) => { const q = C(h); return [q.r, q.g, q.b]; };
  const drum = k(f.drum), drum2 = drum.map((q) => q * 0.93), b = f.borduri.map(k), linie = f.linie && k(f.linie), jos = f.sol ? k(f.sol[0]) : k('#2c246b'), alb = k('#ffffff'), negru = k('#1c2023');
  const loc = (i, x, h) => { const q = c.v[((i % n) + n) % n]; return [0, 1, 2].map((a) => q.p[a] + q.r[a] * x + q.u[a] * h); };
  const patru = (a, bb, cc, d, col) => { for (const p of [a, bb, cc, a, cc, d]) { poz.push(...p); cul.push(...col); } };
  const fasie = (i, x0, x1, h0, h1, col) => patru(loc(i, x0, h0), loc(i, x1, h1), loc(i + 1, x1, h1), loc(i + 1, x0, h0), col);
  const lipsa = (i) => prapastie && i * 2 >= prapastie.la && i * 2 < prapastie.la + prapastie.cat;
  for (let i = 0; i < n; i++) {
    if (lipsa(i)) continue;
    const q = c.v[i], w = b[(i >> 1) % 2];
    fasie(i, -H, H, 0, 0, (i >> 2) % 2 ? drum : drum2);
    fasie(i, -H - 0.9, -H, 0.12, 0.05, w); fasie(i, H, H + 0.9, 0.05, 0.12, w);
    if (linie && i % 4 < 2) fasie(i, -0.13, 0.13, 0.03, 0.03, linie);
    if (f.plutesc || q.bucla) { // marginea unei piste de jucărie: groasă și cu dedesubt
      fasie(i, -H - 0.9, -H - 0.9, -0.8, 0.12, w); fasie(i, H + 0.9, H + 0.9, 0.12, -0.8, w);
      fasie(i, H + 0.9, -H - 0.9, -0.8, -0.8, drum2);
    } else { // malul, până în pământ
      const mal = (x, i2) => { const a = c.v[((i2 % n) + n) % n], l = Math.hypot(a.r[0], a.r[2]); return [a.p[0] + (a.r[0] / l) * x, a.p[1] - 2.3, a.p[2] + (a.r[2] / l) * x]; };
      for (const s of [-1, 1]) { const x = s * (H + 0.9), e = [loc(i, x, 0.12), loc(i + 1, x, 0.12), mal(s * (H + 6.5), i + 1), mal(s * (H + 6.5), i)]; if (s > 0) e.reverse(); patru(...e, jos); }
    }
  }
  // Linia de start, în carouri.
  for (let r = 0; r < 3; r++) for (let j = 0; j < 14; j++) {
    const x0 = -H + (j * 2 * H) / 14, a = (x, s) => { const q = c.v[0]; return [0, 1, 2].map((m) => q.p[m] + q.r[m] * x + q.t[m] * s + q.u[m] * 0.04); };
    patru(a(x0, r * 0.7), a(x0 + H / 7, r * 0.7), a(x0 + H / 7, r * 0.7 + 0.7), a(x0, r * 0.7 + 0.7), (r + j) % 2 ? alb : negru);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(poz), 3));
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(cul), 3));
  g.computeVertexNormals();
  const o = new T.Mesh(g, f.noapte ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1, side: 2 }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: 2 }));
  o.receiveShadow = true; o.castShadow = !!f.plutesc;
  // Noaptea, bordurile luminează.
  return o;
}

// Pământul: lipit de drum lângă el, cu dealuri mai departe. `sub` spune înălțimea în orice loc.
function terenul(c, f, circ) {
  const pe = c.v.filter((q, i) => !q.bucla && i % 3 === 0).map((q) => q.p), { prapastie } = circ, g0 = prapastie && c.v[Math.round((prapastie.la + prapastie.cat / 2) / 2)];
  const val = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.027) + 0.22 * Math.sin(x * 0.047 + z * 0.033);
  function sub(x, z) {
    let d = 1e9, y = 0, s = 0, w = 0;
    for (const p of pe) { const q = (p[0] - x) ** 2 + (p[2] - z) ** 2, k = 1 / (q + 40) ** 2; if (q < d) { d = q; y = p[1]; } s += p[1] * k; w += k; }
    d = Math.sqrt(d);
    let h = y - 1.7 + (s / w - y) * lin(9, 40, d) + f.val * val(x, z) * lin(28, 130, d);
    if (f.mare) h -= 9 * lin(22, 60, -z);
    if (g0) { const a = (x - g0.p[0]) * g0.t[0] + (z - g0.p[2]) * g0.t[2], l = Math.abs((x - g0.p[0]) * g0.r[0] + (z - g0.p[2]) * g0.r[2]); h -= 17 * (1 - lin(prapastie.cat / 2 - 3, prapastie.cat / 2 + 1, Math.abs(a))) * (1 - lin(60, 80, l)); }
    return { h, d };
  }
  const xs = c.v.map((q) => q.p[0]), zs = c.v.map((q) => q.p[2]), E = 210, x0 = Math.min(...xs) - E, x1 = Math.max(...xs) + E, z0 = Math.min(...zs) - E, z1 = Math.max(...zs) + E, D = prapastie ? 5 : 6, nx = Math.ceil((x1 - x0) / D), nz = Math.ceil((z1 - z0) / D);
  const poz = new Float32Array((nx + 1) * (nz + 1) * 3), cul = new Float32Array(poz.length), idx = [], [a, b] = f.sol.map(C), t = new T.Color();
  for (let j = 0, i = 0; j <= nz; j++) for (let k = 0; k <= nx; k++, i++) {
    const x = x0 + k * D, z = z0 + j * D, { h } = sub(x, z);
    poz.set([x, h, z], i * 3);
    t.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(x * 0.09 + Math.sin(z * 0.07) * 2) * Math.cos(z * 0.11));
    cul.set([t.r, t.g, t.b], i * 3);
    if (j < nz && k < nx) idx.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(poz, 3)); g.setAttribute('color', new T.BufferAttribute(cul, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }));
  o.receiveShadow = true;
  // `jos` e înălțimea plasei desenate: între vârfuri trece pe sub `sub`, iar ce stă după `sub` rămâne în aer.
  const jos = (x, z) => {
    const u = (x - x0) / D, v = (z - z0) / D, k = Math.floor(u), j = Math.floor(v), a = u - k, b = v - j, h = (k, j) => poz[(j * (nx + 1) + k) * 3 + 1];
    return a + b <= 1 ? h(k, j) + a * (h(k + 1, j) - h(k, j)) + b * (h(k, j + 1) - h(k, j)) : h(k + 1, j + 1) + (1 - a) * (h(k, j + 1) - h(k + 1, j + 1)) + (1 - b) * (h(k + 1, j) - h(k + 1, j + 1));
  };
  return { o, sub, jos };
}

const PIELE = ['#f2c9a0', '#c98d5e', '#8a5a3a', '#ffdcb8'], HAINE = ['#e2402f', '#2f7fc1', '#ffc42e', '#2f9e58', '#8a55b8', '#ff8a3c', '#ffffff'];
function tribuna() {
  const rand = zarul(5), g = new T.Group(), oameni = [], sar = [];
  g.add(obiect([[0, 1, 2, 3].map((i) => cub(34, 1.1, 1.7, i % 2 ? '#dfe5e8' : '#c5ced3', [0, 0.55 + i * 1.1, -i * 1.7])), cub(36, 0.4, 9, '#e2402f', [0, 9.6, -3.4], [0.12, 0, 0]), [-17, 0, 17].map((x) => cil(0.2, 9.85, '#8b979d', [x, 4.925, -6.4], 0.2, 7))]));
  for (let i = 0; i < 4; i++) for (let k = 0; k < 19; k++) if (rand() < 0.86) oameni.push([-16 + k * 1.78 + rand() * 0.4, 1.1 + i * 1.1, -i * 1.7]);
  const corp = new T.InstancedMesh(new T.CylinderGeometry(0.26, 0.4, 1, 7), new T.MeshStandardMaterial({ roughness: 0.9 }), oameni.length), cap = new T.InstancedMesh(new T.SphereGeometry(0.3, 9, 7), new T.MeshStandardMaterial({ roughness: 0.8 }), oameni.length);
  oameni.forEach((_, i) => { corp.setColorAt(i, C(HAINE[Math.floor(rand() * HAINE.length)])); cap.setColorAt(i, C(PIELE[Math.floor(rand() * PIELE.length)])); sar.push(rand() * 6); });
  corp.frustumCulled = cap.frustumCulled = false;
  g.add(corp, cap);
  const m = new T.Matrix4();
  const cadru = (t, tare = 1) => { oameni.forEach(([x, y, z], i) => { const h = y + Math.abs(Math.sin(t * 6 + sar[i])) * 0.5 * tare; corp.setMatrixAt(i, m.makeTranslation(x, h + 0.5, z)); cap.setMatrixAt(i, m.makeTranslation(x, h + 1.25, z)); }); corp.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true; };
  cadru(0, 0.2);
  return { g, cadru };
}

// Ploaia și ninsoarea se mișcă pe placa video, într-o cutie care merge cu ochiul.
function vremea(fel) {
  const ploaie = fel === 'ploaie', N = ploaie ? 700 : 900, poz = new Float32Array(N * 6), cap = new Float32Array(N * 2), rand = zarul(9);
  for (let i = 0; i < N; i++) { const p = [rand() * 50, rand() * 30, rand() * 50]; poz.set([...p, ...p], i * 6); cap.set([0, 1], i * 2); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(poz, 3)); g.setAttribute('cap', new T.BufferAttribute(cap, 1));
  const u = { t: { value: 0 }, ochi: { value: new T.Vector3() } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform float t; uniform vec3 ochi; attribute float cap; void main(){ vec3 b = vec3(50., 30., 50.), p = position + vec3(${ploaie ? '0., -34. * t, 0.' : 'sin(t + position.y) * 1.5, -4. * t, cos(t * .8 + position.x) * 1.5'}); p = mod(p - ochi, b) + ochi - b * .5; p.y += cap * ${ploaie ? '1.1' : '0.'}; vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = 130. / max(1., -q.z); }`,
    fragmentShader: ploaie ? 'void main(){ gl_FragColor = vec4(.86, .93, 1., .42); }' : 'void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., 1., 1., smoothstep(1., .3, d) * .9); }' });
  const o = ploaie ? new T.LineSegments(g, m) : new T.Points(g, m);
  o.frustumCulled = false; o.raycast = () => {};
  return { o, cadru(t, ochi) { u.t.value = t; u.ochi.value.copy(ochi); } };
}

export function lumeaCursei(L, pe, { vreme } = {}) {
  const { scena } = L, circ = CIRCUITE[pe], c = circuit(pe), f = FOND[circ.fond], g = new T.Group(), zar = zarul(77), mobile = [];
  L.cerul.vreme(vreme === 'ploaie' ? 'ploaie' : vreme === 'ninge' ? 'frig' : f.vreme);
  L.cerul.nori.visible = false;
  Object.assign(scena.fog, { near: vreme ? f.ceata[0] * 0.6 : f.ceata[0], far: vreme ? f.ceata[1] * 0.75 : f.ceata[1] });
  g.add(banda(c, f, circ.prapastie));
  const cadreaza = (s, x) => { const q = c.v[Math.round(s / 2) % c.n], l = Math.hypot(q.r[0], q.r[2]); return { p: [q.p[0] + (q.r[0] / l) * x, q.p[1], q.p[2] + (q.r[2] / l) * x], a: Math.atan2(-q.t[2], q.t[0]) }; };
  let sub = () => ({ h: 0, d: 0 });
  let jos;
  if (f.sol && !f.podea) { const t = terenul(c, f, circ); g.add(t.o); sub = t.sub; jos = t.jos; }
  const departe = (x, z) => Math.sqrt(c.v.reduce((k, q) => Math.min(k, (q.p[0] - x) ** 2 + (q.p[2] - z) ** 2), 1e9));
  if (f.podea) {
    // Podeaua din camera copilului, în scânduri, și covorul.
    g.add(obiect([Array.from({ length: 26 }, (_, i) => cub(760, 1, 25, i % 2 ? f.sol[0] : f.sol[1], [30, -1.5, -280 + i * 25.2]))]));
    const covor = new T.Mesh(new T.CircleGeometry(52, 40), new T.MeshStandardMaterial({ color: '#7cc4e8', roughness: 1 })), covor2 = new T.Mesh(new T.CircleGeometry(40, 40), new T.MeshStandardMaterial({ color: '#fff3dc', roughness: 1 }));
    [covor, covor2].forEach((o, i) => { o.rotation.x = -Math.PI / 2; o.position.set(45, -0.9 + i * 0.1, 45); o.receiveShadow = true; g.add(o); });
    // Picioarele pistei.
    const pic = [];
    for (let i = 10; i < c.n; i += 14) if (!c.v[i].bucla && c.v[i].p[1] > 1.6) pic.push(c.v[i].p);
    g.add(obiect(pic.map(([x, y, z]) => [cil(0.9, y - 0.2, f.picior, [x, (y - 1.8) / 2, z], 0.7, 10), cil(2, 0.6, f.picior, [x, -0.8, z], 1.6, 12)])));
  }
  if (f.mare || circ.prapastie) {
    const apa = new T.Mesh(new T.PlaneGeometry(1200, 1200), new T.MeshStandardMaterial({ color: f.mare ? '#2fa3c7' : '#3a9ec2', roughness: 0.15, metalness: 0.1 }));
    apa.rotation.x = -Math.PI / 2; apa.position.y = f.mare ? -3.6 : -7;
    g.add(apa);
  }
  if (f.mare) {
    g.add(serie(P.barca(), [[-40, -3.4, -85, 0.5, 1.3], [60, -3.4, -110, -0.4, 1.7], [130, -3.4, -80, 0.9, 1.2], [10, -3.4, -140, 0.1, 2]]), obiect(P.far().map((p) => p)).translateX(190).translateZ(-40).translateY(-4));
  }
  // Decorul: la întâmplare, dar mereu la fel, departe de drum și de tribună.
  for (const [parti, cate, de, pana, m0, m1] of DECOR[circ.fond]) {
    const l = [];
    for (let k = 0; l.length < cate && k < cate * 14; k++) {
      const q = c.v[Math.floor(zar() * c.n)], x = (de + (pana - de) * zar() ** 1.6) * (zar() < 0.5 ? -1 : 1), z = Math.hypot(q.r[0], q.r[2]) || 1, px = q.p[0] + (q.r[0] / z) * x, pz = q.p[2] + (q.r[2] / z) * x;
      if (q.bucla || departe(px, pz) < de * 0.97 || (pz < 3 && pz > -40 && px > -45 && px < 65) || (f.mare && pz < -24)) continue;
      const y = f.podea ? -1 : f.plutesc ? q.p[1] + (zar() - 0.55) * 34 : (jos ? jos(px, pz) : sub(px, pz).h) - 0.15;
      if (circ.prapastie && y < q.p[1] - 5) continue;
      l.push([px, y, pz, zar() * 6.28, m0 + (m1 - m0) * zar()]);
    }
    g.add(serie(parti, l, de > 9.5)); // ce e mărunt, de lângă drum, nu face umbră
  }
  if (circ.fond === 'oras') { const l = []; for (let i = 4; i < c.n; i += 12) for (const s of [-1, 1]) { const x = s * (H + 0.95), q = cadreaza(i * 2, x); l.push([q.p[0], q.p[1] + c.v[i].r[1] * x, q.p[2], q.a + (s > 0 ? Math.PI / 2 : -Math.PI / 2), 1]); } g.add(serie(P.felinar(), l, false)); }
  if (circ.fond === 'pajiste') { // mori de vânt
    for (const [i, x] of [[0.3, 34], [0.62, -30], [0.86, 36]]) {
      const q = cadreaza(i * c.lung, x), m = obiect([cil(2.6, 11, '#fff6e6', [0, 5.5, 0], 1.7, 12), con(2.1, 2.4, '#c4402a', [0, 12.2, 0], 12), cub(1.4, 2.4, 0.2, '#6b4a2f', [0, 1.2, 2.5]), cil(0.25, 1.4, '#6b4a2f', [0, 10.6, 1.9], 0.25, 8, [Math.PI / 2, 0, 0])]), e = obiect([[0, 1, 2, 3].map((k) => [cub(0.22, 6.4, 0.16, '#6b4a2f', [Math.sin(k * 1.571) * 3.2, Math.cos(k * 1.571) * 3.2, 0], [0, 0, -k * 1.571]), cub(1.3, 4.8, 0.08, '#ffffff', [Math.sin(k * 1.571) * 3.8 + Math.cos(k * 1.571) * 0.7, Math.cos(k * 1.571) * 3.8 - Math.sin(k * 1.571) * 0.7, 0], [0, 0, -k * 1.571])])]);
      e.position.set(0, 10.6, 2.6); m.add(e); m.position.set(q.p[0], sub(q.p[0], q.p[2]).h - 0.3, q.p[2]); m.rotation.y = q.a + (x > 0 ? Math.PI : 0) - 0.5; g.add(m);
      mobile.push((t) => { e.rotation.z = t * 0.9; });
    }
  }
  if (circ.fond === 'spatiu') {
    const r = zarul(3), N = 900, poz = new Float32Array(N * 3), s = new T.BufferGeometry();
    for (let i = 0; i < N; i++) { const a = r() * 6.28, y = r() * 2 - 1, k = Math.sqrt(1 - y * y); poz.set([Math.cos(a) * k * 165, y * 165, Math.sin(a) * k * 165], i * 3); }
    s.setAttribute('position', new T.BufferAttribute(poz, 3));
    const stele = new T.Points(s, new T.ShaderMaterial({ depthWrite: false, depthTest: false, transparent: true, vertexShader: 'varying float k; void main(){ k = fract(position.x * 7.3); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 2. + 4. * k * k; }', fragmentShader: 'varying float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .96, .86 + .14 * k, 1. - d); }' }));
    stele.frustumCulled = false; stele.renderOrder = -1; L.cerul.bolta.add(stele);
    for (const [x, y, z, raza, k, k2, inel] of [[260, 60, -190, 52, '#ff9a5c', '#ffc18a', true], [-230, 20, -120, 34, '#5fd0c0', '#8debd8'], [120, 90, 320, 60, '#c77dff', '#e2b0ff', true], [-210, 90, 230, 28, '#ffe08a', '#fff0b8']]) {
      const o = obiect([sfera(raza, k, [0, 0, 0], [1, 1, 1], 30), tor(raza * 0.985, raza * 0.07, k2, [0, raza * 0.2, 0], [Math.PI / 2, 0, 0], 40), inel && { g: new T.TorusGeometry(raza * 1.6, raza * 0.14, 4, 50), k: k2, rot: [Math.PI / 2, 0, 0], s: [1, 1, 0.12] }]);
      o.position.set(x, y, z); o.rotation.set(0.35, 0, 0.3); g.add(o); o.children.forEach((m) => { m.castShadow = false; });
      mobile.push((t) => { o.rotation.y = t * 0.05; });
    }
  }
  // Săgețile de la curbele strânse, pe partea dinafară.
  const semne = [];
  for (let i = 0; i < c.n; i += 7) { const q = c.v[i]; if (Math.abs(q.cotit) > 1 / 46 && !q.bucla) { const s = -Math.sign(q.cotit), o = cadreaza(i * 2, s * (H + (f.plutesc ? 0.75 : 2.3))); semne.push([...o.p, o.a - Math.PI / 2, s]); } }
  for (const s of [-1, 1]) g.add(serie([cil(0.1, 2.2, '#5d666a', [0, 0.6, 0], 0.1, 6), cub(2.6, 1.7, 0.16, '#ffffff', [0, 2.2, 0]), cub(2.36, 1.46, 0.2, '#e2402f', [0, 2.2, 0]), [-1, 1].map((k) => cub(1.05, 0.34, 0.26, '#ffffff', [0, 2.2 + k * 0.33, 0], [0, 0, k * s * 0.72]))], semne.filter((q) => q[4] === s).map((q) => q.slice(0, 4))));
  // Poarta de start și tribuna, pe stânga, cu fața la drum.
  const p0 = cadreaza(0, 0), tr = tribuna(), pt = cadreaza(12, -H - 5.5);
  // În camera copilului pista e sus: poarta și tribuna au nevoie de ceva sub ele, până la podea.
  const sub0 = f.podea ? p0.p[1] + 1 : 0, poarta = obiect([[-1, 1].map((s) => [cil(0.35, 8 + sub0, '#e2402f', [0, 3.6 - sub0 / 2, s * (H + 1.6)], 0.35, 10), sfera(0.5, '#ffd23c', [0, 7.8, s * (H + 1.6)])]), Array.from({ length: 28 }, (_, i) => cub(0.5, 0.95, 0.95, (i + (i % 2 ? 0 : 0) + Math.floor(i / 14)) % 2 ? '#ffffff' : '#1c2023', [0, 6.4 + Math.floor(i / 14) * 0.95, -6.2 + (i % 14) * 0.955]))]);
  if (f.podea && pt.p[1] > 0.6) { const h = pt.p[1] - 0.6; tr.g.add(obiect([cub(36, h, 7.5, f.picior, [0, -0.8 - h / 2, -2.9])])); } // sub pod, până la podea
  poarta.position.set(...p0.p); poarta.rotation.y = p0.a;
  tr.g.position.set(pt.p[0], pt.p[1] - (f.plutesc ? 0.8 : 1.7), pt.p[2]); tr.g.rotation.y = pt.a;
  if (f.plutesc) { const pod = obiect([cub(38, 0.8, 11, f.borduri[0], [0, -0.4, -3])]); tr.g.add(pod); }
  g.add(poarta, tr.g);
  const vr = vreme && vremea(vreme);
  if (vr) g.add(vr.o);
  scena.add(g);
  return {
    c, f, grup: g, poarta,
    cadru(t, ochi, bucurie) {
      mobile.forEach((m) => m(t));
      L.cerul.bolta.position.copy(ochi.position);
      vr?.cadru(t, ochi.position);
      if (tr.g.position.distanceTo(ochi.position) < 130) tr.cadru(t, bucurie ? 1.6 : 0.7);
    },
    // Ploaia se poate opri la sfârșitul cursei.
    vreme(da) { if (vr) vr.o.visible = da; },
  };
}
export { P as FORME };
