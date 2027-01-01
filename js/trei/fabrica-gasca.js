// Gâsca croitoreasă, stăpâna fabricii de perne: salopetă albastră, ochelari rotunzi și metrul de croitorie la gât.
// Răspunde la aceleași gesturi ca ursul: `saluta()`, `sare()`. Înaltă de circa 1,45 m, cu fața spre +z.
import { T, grup, topeste } from './santier.js';
import { cilindru, corp, cutie, teava, strunjit, M } from './unelte.js';
import { detaliu } from './materiale.js';

const mat = (color, roughness = 0.9) => detaliu(new T.MeshStandardMaterial({ color, roughness, metalness: 0 }), 'iarba', 1.8, 0.3);
const pene = mat('#f7f3e8'), umbra = mat('#e3dccb'), cioc = new T.MeshStandardMaterial({ color: '#f08a1d', roughness: 0.5 }), ciocJos = new T.MeshStandardMaterial({ color: '#cf6a12', roughness: 0.6 }), salopeta = mat('#2f6fc0'), buzunar = mat('#245a9f'), ochi = new T.MeshStandardMaterial({ color: '#14100e', roughness: 0.12 }), alb = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }), obraz = mat('#f6b7a0'), metru = new T.MeshStandardMaterial({ color: '#ffd83a', roughness: 0.6, side: 2 }), rama = new T.MeshStandardMaterial({ color: '#c8342b', roughness: 0.35 });

// Bilele mici sunt mai simple: nu se vede, iar gâsca stă în toate rundele.
const bila = (r, m, loc, k = [1, 1, 1], rot) => { const mare = r > 0.15, o = corp(new T.SphereGeometry(r, mare ? 26 : r > 0.05 ? 14 : 9, mare ? 18 : r > 0.05 ? 10 : 7), m, loc, rot); o.scale.set(...k); return o; };
const inel = (r, gros, m, loc, rot) => corp(new T.TorusGeometry(r, gros, 7, 24), m, loc, rot);

// O aripă, din trei rânduri de pene; originea e în umăr.
function aripa(k) {
  const o = grup(topeste(grup(bila(0.12, pene, [0, -0.1, 0], [0.62, 1.25, 1.1]), [[0.3, 0.02, 0.36], [0.36, -0.05, 0.28], [0.38, -0.12, 0.2]].map(([y, z, l], i) => bila(0.085, i ? umbra : pene, [k * 0.015 * i, -y + 0.02, z], [0.38, l * 6.2, 0.85], [0.18 + i * 0.16, 0, 0])))));
  o.position.set(k * 0.3, 0.84, 0);
  o.rotation.z = k * 0.22;
  return o;
}
function laba(k) {
  const o = grup(topeste(grup(cilindru(0.032, 0.26, cioc, [0, -0.12, 0], 'y', 0.03, 12), [-0.5, 0, 0.5].map((u) => bila(0.05, cioc, [Math.sin(u) * 0.11, -0.262, 0.04 + Math.cos(u) * 0.1], [0.55, 0.3, 2.1], [0, u, 0])), corp(new T.CylinderGeometry(0.155, 0.155, 0.018, 16, 1, false, -0.62, 1.24), cioc, [0, -0.268, 0.02]))));
  o.position.set(k * 0.14, 0.28, 0);
  return o;
}
export function gasca() {
  const trup = topeste(grup(
    bila(0.34, pene, [0, 0.6, -0.03], [0.98, 1.08, 1.05]), bila(0.2, pene, [0, 0.52, -0.36], [0.9, 0.7, 1], [0.5, 0, 0]), [-1, 0, 1].map((i) => bila(0.07, i ? umbra : pene, [i * 0.075, 0.66, -0.53], [0.7, 0.5, 2], [-0.75, i * 0.35, 0])), // coada în sus
    // salopeta: pantaloni, piept, bretele, nasturi, buzunar cu foarfecă
    bila(0.352, salopeta, [0, 0.545, -0.02], [1, 0.92, 1.04]), corp(new T.SphereGeometry(0.37, 24, 16, Math.PI / 2 - 0.62, 1.24, 1.12, 0.75), salopeta, [0, 0.64, -0.005], [0, 0, 0]),
    [-1, 1].map((k) => [teava([[k * 0.15, 0.83, 0.27], [k * 0.19, 0.95, 0.13], [k * 0.17, 0.95, -0.1], [k * 0.12, 0.78, -0.31]], 0.024, salopeta, 16, 8), cilindru(0.032, 0.02, M.auriu, [k * 0.15, 0.815, 0.3], 'z', 0.032, 16)]),
    cutie(0.2, 0.13, 0.05, buzunar, [0, 0.62, 0.362], [0.12, 0, 0]), [-1, 1].map((k) => inel(0.026, 0.009, M.rosu, [0.05 + k * 0.028, 0.73, 0.35], [0.1, 0, 0])), cutie(0.03, 0.06, 0.012, M.prelucrat, [0.05, 0.69, 0.35]),
  ));
  // Gâtul lung și capul se mișcă împreună, din baza gâtului.
  const fata = topeste(grup(
    strunjit([[0.185, -0.1], [0.145, 0.05], [0.108, 0.2], [0.1, 0.34], [0.112, 0.44]], pene, [0, 0, 0], 'y', 26),
    bila(0.168, pene, [0, 0.52, 0.02], [0.98, 0.97, 1.08]), [[0, 0.72, -0.02, 0], [-0.03, 0.7, -0.05, 0.5], [0.035, 0.7, -0.04, -0.5]].map(([x, y, z, u]) => bila(0.024, pene, [x, y, z], [0.8, 2.4, 0.8], [-0.35, 0, u])), // smocul
    bila(0.085, cioc, [0, 0.49, 0.235], [0.92, 0.5, 1.5], [0.1, 0, 0]), bila(0.07, ciocJos, [0, 0.455, 0.215], [0.85, 0.36, 1.4], [0.16, 0, 0]), [-1, 1].map((k) => bila(0.009, ciocJos, [k * 0.022, 0.53, 0.29])),
    [-1, 1].map((k) => [bila(0.036, ochi, [k * 0.082, 0.56, 0.155], [1, 1.15, 0.7]), bila(0.012, alb, [k * 0.082 + 0.012, 0.577, 0.179]), bila(0.036, obraz, [k * 0.125, 0.475, 0.115], [0.9, 0.6, 0.5]), inel(0.062, 0.008, rama, [k * 0.084, 0.558, 0.187], [0, k * 0.25, 0])]), cilindru(0.007, 0.05, rama, [0, 0.565, 0.197], 'x', 0.007, 8),
  ));
  // Metrul: pe după gât, cu două capete lăsate pe piept.
  const c = [[-0.11, -0.36, 0.3], [-0.12, -0.14, 0.27], [-0.17, 0.02, 0.12], [-0.13, 0.08, -0.08], [0, 0.1, -0.15], [0.13, 0.08, -0.08], [0.17, 0.02, 0.12], [0.11, -0.12, 0.275], [0.1, -0.26, 0.315]], panglica = teava(c, 0.024, metru, 40, 6);
  const gat = grup(fata, topeste(grup(panglica, [0.08, 0.16, 0.84, 0.92].map((t) => { const p = new T.CatmullRomCurve3(c.map((q) => new T.Vector3(...q))).getPointAt(t); return cutie(0.05, 0.006, 0.006, ochi, [p.x, p.y, p.z + 0.024]); }))));
  gat.position.set(0, 0.92, 0.06);
  const brate = [-1, 1].map(aripa), picioare = [-1, 1].map(laba), sus = grup(trup, gat, ...brate), tot = grup(sus, ...picioare);
  gsap.to(trup.scale, { x: 1.02, z: 1.03, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  // Se uită într-o parte și în alta, scurt, ca gâștele.
  gsap.timeline({ repeat: -1, repeatDelay: 1.6 }).to(gat.rotation, { y: 0.45, duration: 0.25, delay: 1.2 }).to(gat.rotation, { y: -0.3, duration: 0.3, delay: 0.9 }).to(gat.rotation, { y: 0, duration: 0.25, delay: 0.7 });
  return Object.assign(tot, {
    gat, brate, picioare,
    saluta() {
      gsap.fromTo(brate[1].rotation, { z: 2.1 }, { z: 2.75, duration: 0.2, repeat: 7, yoyo: true, onComplete: () => gsap.to(brate[1].rotation, { z: 0.22, duration: 0.3 }) });
      gsap.fromTo(gat.rotation, { z: -0.12 }, { z: 0.12, duration: 0.28, repeat: 5, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(gat.rotation, { z: 0, duration: 0.2 }) });
    },
    // Sare și dă din aripi.
    sare(ori = 3) {
      gsap.to(tot.position, { y: '+=0.32', duration: 0.2, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' });
      brate.forEach((b, i) => gsap.fromTo(b.rotation, { z: (i ? 1 : -1) * 0.9 }, { z: (i ? 1 : -1) * 2.3, duration: 0.1, repeat: ori * 4 - 1, yoyo: true, onComplete: () => gsap.to(b.rotation, { z: (i ? 1 : -1) * 0.22, duration: 0.25 }) }));
      gsap.to(gat.scale, { y: 1.12, duration: 0.2, repeat: ori * 2 - 1, yoyo: true });
    },
  });
}
