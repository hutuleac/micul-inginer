// Ce întâlnește „Mașina mea” pe drum (animale, lucrări, semafor, ursul de pe trecere, trenul, băltoacă, prag, gropi, pietriș, pod, tunel) și ce se vede pe câmp. Toate stau cu baza la x = 0 și se întind spre +x.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, bila, inel, grup, sir, profil, topeste } from './unelte.js';
import { F, plan } from './pista.js';
import { OBSTACOLE } from '../masina.js';
import { vaca } from './masina-piese.js';
import { ursul } from './casa-urs.js';

const mat = (color, roughness = 0.8, alt) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...alt });
const LANA = mat('#f3efe4', 1), GALBEN = mat('#ffc928'), CIOC = mat('#f08a1c'), FAN = mat('#dcb24a', 1), FAN2 = mat('#b98c30', 1), COAJA = mat('#7a4f2e', 1), LEMN = mat('#d9b27c'), APA = mat('#5f93b5', 0.06), ZID = mat('#f2e3c4'), TIGLA = mat('#b8452e'), GEAMURI = mat('#5d7f92', 0.2);
const mobil = (o, x, y, z) => { o.position.set(x, y, z); o.userData.invarte = true; return o; };
// Picioarele se mișcă doar când fuge.
const alearga = (picioare, t, fuge, cat = 0.75) => picioare.forEach((p, i) => { p.rotation.z = fuge ? cat * Math.sin(t * 17 + (i % 3 ? 0 : Math.PI)) : 0; });

function oaie(k) {
  const p = [[-0.3, 0.17], [0.3, 0.17], [-0.3, -0.17], [0.3, -0.17]].map(([x, z]) => mobil(grup(cilindru(0.05, 0.44, F.negru, [0, -0.2, 0], 'y', 0.05, 8)), x, 0.44, z));
  const cap = mobil(grup(rotunjit(0.34, 0.27, 0.24, 0.1, F.negru, [0.12, 0, 0]), bila(0.15, LANA, [-0.02, 0.12, 0]), [-1, 1].map((s) => [bila(0.035, F.alb, [0.2, 0.06, s * 0.11]), bila(0.07, F.negru, [0, 0.04, s * 0.18], [0.6, 0.5, 1])])), 0.55, 0.86, 0);
  const g = topeste(grup(bila(0.42, LANA, [0, 0.76, 0], [1.25, 0.85, 0.85]), sir(16, (i) => { const u = i * 2.4, y = 1 - (i / 15) * 1.3, r = Math.sqrt(1 - Math.min(1, y * y)); return bila(0.17, LANA, [Math.cos(u) * r * 0.45, 0.76 + y * 0.28, Math.sin(u) * r * 0.3]); }), ...p, cap));
  g.scale.setScalar(k);
  return { g, pas(t, fuge) { alearga(p, t, fuge); cap.rotation.z = fuge ? 0.1 : 0.1 * Math.sin(t * 1.7 + k * 9); } };
}

function turma() {
  const l = [oaie(1.15), oaie(0.95), oaie(0.62)];
  [[0.6, 0.25], [1.5, -0.55], [0.5, -0.85]].forEach(([x, z], i) => { l[i].g.position.set(x, 0, z); l[i].g.rotation.y = Math.PI + [0.3, -0.5, 0.2][i]; });
  return { g: grup(l.map((o) => o.g)), pas(t, fuge) { l.forEach((o, i) => { o.pas(t + i, fuge); o.g.position.y = fuge ? 0.1 * Math.abs(Math.sin(t * 9 + i)) : 0; }); } };
}
function rate() {
  const una = () => topeste(grup(bila(0.2, GALBEN, [0, 0.24, 0], [1.3, 0.85, 0.9]), bila(0.13, GALBEN, [0.2, 0.5, 0]), rotunjit(0.13, 0.05, 0.1, 0.02, CIOC, [0.35, 0.48, 0]), bila(0.08, GALBEN, [-0.27, 0.32, 0], [1.3, 0.7, 0.8]), [-1, 1].map((s) => [bila(0.022, F.negru, [0.28, 0.55, s * 0.08]), cilindru(0.018, 0.12, CIOC, [0, 0.05, s * 0.07], 'y', 0.018, 6)])));
  const l = [1.9, 1, 1, 1].map((k) => { const o = una(); o.scale.setScalar(k); return o; });
  const g = grup(l);
  l.forEach((o, i) => { o.position.set(0.5 + (i ? 0.25 + i * 0.42 : 0), 0, -0.5 + (i ? 0.2 + i * 0.3 : 0)); o.rotation.y = Math.PI * 0.72; });
  return { g, pas(t, fuge) { l.forEach((o, i) => { o.rotation.x = 0.13 * Math.sin(t * (fuge ? 15 : 4) + i); o.position.y = fuge ? 0.07 * Math.abs(Math.sin(t * 13 + i)) : 0; }); } };
}
function semafor() {
  const becuri = ['#ff2a1c', '#ffb31c', '#2fe05a'].map((c) => mat(c, 0.4, { emissive: c, emissiveIntensity: 0 }));
  const stalp = topeste(grup(cilindru(0.09, 3.2, F.negru, [0, 1.6, 0]), rotunjit(0.62, 1.75, 0.5, 0.1, F.negru, [0, 3.7, 0]), cutie(0.5, 0.12, 0.5, F.beton, [0, 0.06, 0])));
  // Se vede și din mașină, și dinspre noi.
  const lampi = becuri.map((m, i) => grup(cilindru(0.2, 0.08, m, [0, 4.22 - i * 0.52, 0.25], 'z'), cilindru(0.2, 0.08, m, [-0.31, 4.22 - i * 0.52, 0], 'x')));
  const g = new T.Group(), s = grup(stalp, lampi);
  s.position.set(0.7, 0, 2.5); s.scale.setScalar(0.62); // pe dreapta: în stânga l-ar acoperi motorul; mai înalt, ar ieși din cadru
  g.add(s, plan(0.35, 7.2, F.alb, 0.1, 0.03, -2));
  return { g, pas(t, _, verde) { becuri.forEach((m, i) => { const e = verde ? i === 2 : i === 0; m.emissiveIntensity = e ? 1.7 : 0; m.color.set(e ? ['#ff2a1c', '#ffb31c', '#2fe05a'][i] : ['#4a1512', '#4a3a12', '#123f1d'][i]); }); } };
}
function trecere() {
  const u = ursul(), g = grup(sir(7, (i) => plan(2.2, 0.55, F.alb, 1.2, 0.028, 1.2 - i * 1.02)), u), o = u;
  o.scale.setScalar(1.25);
  // `cat`: 0 = pe marginea de dincolo, 1 = a trecut
  return { g, pas(t, _, __, cat = 0) { o.position.set(1.2, 0.05 * Math.abs(Math.sin(cat * 40)), -6.4 + 9.6 * cat); const p = cat > 0 && cat < 1 ? Math.sin(cat * 40) : 0; o.rotation.z = 0.05 * p; [...u.picioare, ...u.brate].forEach((x, i) => { x.rotation.x = [0.7, -0.7, -0.6, 0.6][i] * p; }); } };
}
const con = (x, z) => [cilindru(0.24, 0.72, CIOC, [x, 0.4, z], 'y', 0.05, 18), cilindru(0.175, 0.16, F.alb, [x, 0.42, z], 'y', 0.13, 18), cutie(0.56, 0.06, 0.56, CIOC, [x, 0.04, z])];
const FACE = {
  vaca() { const v = vaca(), g = grup(v.g); v.g.position.x = 0.9; v.g.rotation.y = Math.PI; return { g, pas: v.pas }; },
  oi: turma, rate, semafor, urs: trecere,
  conuri: () => ({ g: topeste(grup([[0.3, -0.7], [0.3, 0], [0.3, 0.7], [3, -0.75], [3, 0.6]].map(([x, z]) => con(x, z)), plan(1.7, 1.1, F.negru, 1.7, 0.03, 0), bila(0.5, COAJA, [2.5, 0, 0.2], [1, 0.7, 1]), cutie(0.08, 1, 0.08, F.alb, [0.7, 0.5, -0.7]), cutie(0.08, 1, 0.08, F.alb, [0.7, 0.5, 0.7]), sir(6, (i) => cutie(0.06, 0.3, 0.27, i % 2 ? F.alb : F.rosu, [0.66, 0.95, -0.675 + i * 0.27])))) }),
  bustean: () => ({ g: topeste(grup(cilindru(0.34, 2, COAJA, [0.5, 0.33, 0], 'z', 0.3, 18), [-1, 1].map((k) => cilindru(0.27, 0.03, LEMN, [0.5, 0.33, k * 1.005], 'z', 0.27, 18)), cilindru(0.07, 0.6, COAJA, [0.5, 0.8, 0.3], 'y', 0.05, 8), bila(0.24, F.frunze, [0.5, 1.15, 0.3]), bila(0.17, F.frunze2, [0.62, 1, 0.5]))) }),
  baloti: () => { const b = (x, y, z) => [cilindru(0.58, 0.95, FAN, [x, y, z], 'z', 0.58, 22), [-1, 1].map((k) => [inel(0.4, 0.03, FAN2, [x, y, z + k * 0.48]), inel(0.2, 0.03, FAN2, [x, y, z + k * 0.48])])]; return { g: topeste(grup(b(0.62, 0.58, -0.5), b(0.62, 0.58, 0.5), b(1.8, 0.58, 0), b(1.2, 1.55, 0))) }; },
  balta: () => ({ g: grup([[1.3, 0, 1.3, 1], [0.7, 0.55, 0.7, 0.5], [2, -0.6, 0.65, 0.45]].map(([x, z, a, b], i) => { const o = new T.Mesh(new T.CircleGeometry(1, 30), APA); o.rotation.x = -Math.PI / 2; o.scale.set(a, b, 1); o.position.set(x, 0.026 + i * 0.001, z); o.receiveShadow = true; return o; })) }),
  prag: () => ({ g: topeste(grup(sir(17, (i) => { const o = cilindru(0.35, 0.44, i % 2 ? F.negru : GALBEN, [0.35, 0, 1.4 - i * 0.44], 'z', 0.35, 20); o.position.y = -0.24; return o; }))) }),
};
// ---- drum stricat ----
const PAMANT = mat('#6b5640', 1), ROCA = mat('#8b8478', 1), ROCA2 = mat('#a39c8e', 0.95), INAUNTRU = mat('#6f6a62', 0.95, { side: 1 }), SCANDURA = mat('#a8743f', 0.9), SCANDURA2 = mat('#8f5f33', 0.95), RAU = mat('#3f88b8', 0.08), LAMPA = mat('#ffe2a0', 0.5, { emissive: '#ffd070', emissiveIntensity: 1.2 });
const pata = (x, z, a, b, m, sus) => { const o = new T.Mesh(new T.CircleGeometry(1, 22), m); o.rotation.x = -Math.PI / 2; o.scale.set(a, b, 1); o.position.set(x, sus, z); o.receiveShadow = true; return o; };
export const GROPI = [[1, 0.35], [2.7, -3], [4.1, -0.5], [5.6, -3.7], [6.2, 0.5]]; // unde e fiecare [x, z]
const pseudo = (i, k) => (i * k) % 1;
const piatra = (r, m, x, z) => corp(new T.SphereGeometry(r, 7, 5), m, [x, 0.04, z]);
FACE.groapa = () => ({ g: topeste(grup(GROPI.map(([x, z], i) => [pata(x, z, 0.62, 0.52, ROCA2, 0.024), pata(x, z, 0.5, 0.41, F.negru, 0.027), pata(x + 0.05, z, 0.3, 0.22, i % 2 ? PAMANT : F.glod, 0.03), sir(5, (j) => piatra(0.05 + 0.03 * pseudo(j + i, 0.618), ROCA, x + 0.75 * Math.cos(j * 1.3 + i), z + 0.62 * Math.sin(j * 1.3 + i)))]))) });
FACE.pietris = () => ({ g: topeste(grup(plan(16, 7.4, PAMANT, 8, 0.025, -2), sir(150, (i) => piatra(0.04 + 0.07 * pseudo(i, 0.367), i % 3 ? ROCA : ROCA2, 0.2 + 15.6 * pseudo(i, 0.618), -5.5 + 7 * pseudo(i, 0.4142))))) });
// O scândură veche și cuiele căzute din ea; mult mai mari decât în realitate, ca să se vadă din timp.
FACE.cuie = () => ({ g: topeste(grup(cutie(0.3, 0.07, 1.5, SCANDURA, [0.5, 0.05, -0.2], [0, 0.35, 0]), sir(5, (i) => cilindru(0.022, 0.3, M.crom, [0.35 + i * 0.09, 0.2, -0.75 + i * 0.28], 'y', 0.004, 8)), sir(16, (i) => { const x = 0.1 + 2 * pseudo(i, 0.618), z = -1 + 2 * pseudo(i, 0.4142), o = grup(cilindru(0.02, 0.34, M.crom, [0, 0.17, 0], 'y', 0.004, 8), cilindru(0.065, 0.02, M.crom, [0, 0, 0], 'y', 0.065, 12)); o.position.set(x, 0.03, z); o.rotation.set(i % 3 ? 1.35 : 0.2, i * 2.1, 0, 'YXZ'); return o; }))) });
FACE.noroi = () => ({ g: topeste(grup([[1.7, 0, 1.7, 1.15], [0.8, 0.7, 0.8, 0.5], [2.7, -0.7, 0.8, 0.5]].map(([x, z, a, b], i) => pata(x, z, a, b, F.glod, 0.026 + i * 0.001)), sir(26, (i) => { const u = i * 2.4, o = bila(0.1 + 0.1 * pseudo(i, 0.618), F.noroi, [1.7 + 1.75 * Math.cos(u) * (0.7 + 0.35 * pseudo(i, 0.27)), 0.03, 1.15 * Math.sin(u) * (0.75 + 0.3 * pseudo(i, 0.27))], [1.3, 0.45, 1]); return o; }))) });
// Sageți pe marginea din afară a curbei; `drum.aseaza` le pune pe rând.
FACE.curba = () => { const l = sir(6, () => topeste(grup(cilindru(0.05, 1.1, F.beton, [0, 0.55, 0], 'y', 0.05, 8), cutie(0.08, 0.7, 0.9, F.rosu, [0, 1.3, 0]), [-1, 1].map((k) => cutie(0.02, 0.44, 0.14, F.alb, [-0.05, 1.3 + k * 0.13, 0], [k * 0.75, 0, 0]))))); return { g: grup(l), sageti: l }; };
FACE.deal = () => ({ g: new T.Group() });
// Podul: scânduri care sar când mașina trece prea repede.
FACE.pod = () => {
  const l = sir(28, (i) => mobil(grup(cutie(0.46, 0.09, 7.7, i % 2 ? SCANDURA : SCANDURA2)), 0.25 + i * 0.5, 0.03, -2));
  const sub = topeste(grup([-1, 1].map((k) => [cutie(15, 0.34, 0.24, SCANDURA2, [7, -0.2, -2 + k * 3.1]), sir(8, (i) => cutie(0.16, 1.2, 0.16, SCANDURA, [i * 2, 0.55, -2 + k * 4])), cutie(14.4, 0.13, 0.16, SCANDURA, [7, 1.12, -2 + k * 4]), cutie(14.4, 0.11, 0.1, SCANDURA, [7, 0.66, -2 + k * 4]), sir(3, (i) => cutie(0.3, 2.2, 0.3, SCANDURA2, [4 + i * 3, -1.2, -2 + k * 3]))]), plan(13.5, 170, RAU, 7, -1.15, -2)));
  return { g: grup(sub, l), pas(t, _, __, ___, tremur = 0, x = 0) { l.forEach((o, i) => { const d = Math.abs(o.position.x + x); o.position.y = 0.03 + (d < 2.6 ? tremur * 0.13 * Math.abs(Math.sin(t * 23 + i * 1.9)) : 0); }); } };
};
// Tunelul: bolta se vede doar pe dinăuntru, deci camera din lateral vede mașina prin perete. Dealul de deasupra se ascunde cât mașina e sub el.
const TUNEL = OBSTACOLE.find((o) => o.fel === 'tunel').lung, BOLTA = [4.7, 5.1], MOVILA = [17, 9];
FACE.tunel = () => {
  const arc = (a, b, n, invers) => sir(n + 1, (i) => { const u = (Math.PI * (invers ? n - i : i)) / n; return [a * Math.cos(u), b * Math.sin(u)]; });
  const poarta = (x) => { const o = profil((p) => { [...arc(...MOVILA, 30), ...arc(...BOLTA, 24, true)].forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); }, 0.6, ROCA, 0); o.rotation.y = Math.PI / 2; o.position.set(x, 0, -2); return o; };
  const boltari = (x) => sir(15, (i) => { const u = (Math.PI * (i + 0.5)) / 15; return cutie(0.8, 0.95, 1.06, i % 2 ? ROCA2 : F.beton, [x, (BOLTA[1] + 0.25) * Math.sin(u), -2 - (BOLTA[0] + 0.25) * Math.cos(u)], [u - Math.PI / 2, 0, 0]); });
  const teava = (a, b, m, l) => { const o = corp(new T.CylinderGeometry(1, 1, l, 40, 1, true, 0, Math.PI), m, [TUNEL / 2, 0, -2], [0, 0, Math.PI / 2]); o.scale.set(b, 1, a); return o; };
  const inauntru = teava(...BOLTA, INAUNTRU, TUNEL), movila = teava(...MOVILA, F.iarbaDeal, TUNEL - 0.4);
  inauntru.castShadow = false;
  const lampi = topeste(grup(sir(9, (i) => cutie(0.7, 0.08, 0.3, LAMPA, [5 + i * 10, BOLTA[1] - 0.12, -2]))));
  // Lilieci somnoroși: se văd doar ochii, până se aprind farurile.
  const ochi = sir(5, (i) => { const g = grup([-1, 1].map((k) => bila(0.07, LAMPA, [-0.12, 0, k * 0.11])), bila(0.2, F.negru, [0, -0.02, 0], [0.8, 1.1, 1]), [-1, 1].map((k) => cutie(0.05, 0.26, 0.5, F.negru, [0.05, 0, k * 0.34]))); g.position.set(14 + i * 13, 3.3 + (i % 2) * 0.4, -2 + (i % 2 ? 2.6 : -2.6)); g.userData.y = g.position.y; return g; });
  const pietre = topeste(grup(poarta(0), poarta(TUNEL), boltari(-0.2), boltari(TUNEL + 0.2)));
  return { g: grup(pietre, inauntru, movila, lampi, ochi), movila, pas(t, _, __, ___, treaz = 0) { ochi.forEach((o, i) => { const z = Math.max(0, treaz - i * 0.5); o.position.x = 14 + i * 13 + z * 9; o.position.y = o.userData.y + 0.2 * Math.sin(t * 9 + i) * Math.min(1, z); o.children[3].rotation.x = o.children[4].rotation.x = z ? 0.7 * Math.sin(t * 26 + i) : 0; o.scale.y = !z && (t + i * 0.7) % 2.6 < 0.13 ? 0.15 : 1; }); } };
};
// Calea ferată: barierele coboară, trece trenul, barierele se ridică.
FACE.tren = () => {
  const rosu = mat('#ff2a1c', 0.4, { emissive: '#ff2a1c', emissiveIntensity: 0 }), X = 4.4;
  const sine = topeste(grup(plan(3.2, 170, ROCA, X, 0.012, 0), plan(3.4, 7.6, F.beton, X, 0.026, -2), sir(80, (i) => (Math.abs(i * 2 - 80 + 2) < 4.4 ? [] : cutie(2.3, 0.08, 0.35, COAJA, [X, 0.03, i * 2 - 80]))), [-1, 1].map((k) => cutie(0.1, 0.12, 170, M.otelInchis, [X + k * 0.72, 0.07, 0])), plan(0.35, 7.2, F.alb, -1, 0.03, -2)));
  const brate = [2.5, -6.5].map((z) => { const k = z > 0 ? -1 : 1, b = topeste(grup(sir(8, (i) => cutie(0.12, 0.16, 0.5, i % 2 ? F.alb : F.rosu, [0, 0, k * (0.35 + i * 0.5)])))); b.userData.invarte = true; b.position.set(0, 1, z); return { b, k, s: topeste(grup(cilindru(0.1, 1.9, F.beton, [0, 0.95, z], 'y', 0.1, 10), cutie(0.1, 0.42, 0.42, F.negru, [-0.02, 1.75, z]), bila(0.14, rosu, [-0.1, 1.75, z], [0.5, 1, 1]))) }; });
  const roti = (z) => sir(2, (i) => [-1, 1].map((k) => cilindru(0.36, 0.12, F.negru, [k * 0.72, 0.45, z + (i ? 1.4 : -1.4)], 'x', 0.36, 16)));
  const cutiaV = (z, m) => [rotunjit(2.2, 2, 5.4, 0.18, m, [0, 1.8, z]), cutie(2.24, 0.24, 5, F.alb, [0, 1.35, z]), sir(3, (i) => cutie(2.24, 0.62, 1, GEAMURI, [0, 2.15, z - 1.6 + i * 1.6])), roti(z)];
  const loco = [rotunjit(2, 1.5, 4.2, 0.4, F.rosu, [0, 1.5, 0.7]), rotunjit(2.3, 2.5, 1.9, 0.15, F.rosu, [0, 2, -1.9]), cutie(2.34, 0.7, 1.1, GEAMURI, [0, 2.55, -1.9]), cilindru(0.26, 0.9, F.negru, [0, 2.6, 1.9]), bila(0.24, LAMPA, [0, 1.8, 2.8]), cutie(2, 0.5, 0.4, F.negru, [0, 0.6, 2.8]), roti(0.7), roti(-1.6)];
  const tren = topeste(grup(loco, [F.galben, F.albastru, F.portocaliu].map((m, i) => cutiaV(-6.2 - i * 6, m)), sir(3, (i) => cutie(0.3, 0.2, 0.8, F.negru, [0, 0.8, -3.2 - i * 6]))));
  tren.position.x = X;
  return { g: grup(sine, brate.map(({ b, s }) => [b, s]), tren), pas(t, _, liber, cat = 0, jos = 0, x = 9) { brate.forEach(({ b, s, k }) => { b.rotation.x = -k * 1.35 * (1 - jos); if (k < 0) for (const o of [b, s]) o.scale.setScalar(Math.max(0.001, Math.min(1, (x + 3.5) / 3))); }); /* cea din dreapta ar trece prin fața camerei */ rosu.emissiveIntensity = jos > 0.05 && t % 0.8 < 0.4 ? 2 : 0; tren.visible = cat > 0 && cat < 1; tren.position.z = -75 + 170 * cat; tren.position.y = 0.02 * Math.sin(t * 31); } };
};
// Indicatorul de pe margine: un triunghi care vestește ce urmează.
export function indicatorul() {
  const tri = (a, m, x) => { const o = corp(new T.CylinderGeometry(a, a, 0.05, 3), m, [x, 2, 0]); o.rotation.set(0, Math.PI / 2, Math.PI / 2, 'ZYX'); return o; };
  const g = topeste(grup(cilindru(0.06, 1.7, F.beton, [0, 0.85, 0], 'y', 0.06, 10), tri(0.72, F.rosu, 0), tri(0.52, F.alb, -0.02), cutie(0.04, 0.34, 0.1, F.negru, [-0.05, 2.06, 0]), bila(0.06, F.negru, [-0.05, 1.8, 0])));
  g.visible = false;
  return g;
}
export function obstacolul(fel) { const o = FACE[fel](); o.pas ??= () => {}; o.g.visible = false; return o; }

// ---- câmpul: ceva nou din când în când, dincolo de gard ----
function casuta() {
  return { g: topeste(grup(cutie(5, 3, 4, ZID, [0, 1.5, 0]), [-1, 1].map((k) => cutie(5.6, 0.22, 2.9, TIGLA, [0, 3.75, k * 1.17], [k * 0.66, 0, 0])), [-1.5, 1.5].map((x) => cutie(1, 1, 0.1, GEAMURI, [x, 1.75, 2.01])), cutie(1, 2, 0.1, COAJA, [0, 1, 2.01]), cutie(0.5, 1.3, 0.5, TIGLA, [1.6, 4.6, 0]), cutie(5, 1.2, 0.05, ZID, [0, 3.2, 0]))) };
}
function moara(vant) {
  const pale = mobil(grup(sir(vant ? 3 : 4, (i) => { const o = grup(vant ? cutie(0.42, 5, 0.1, F.alb, [0, 2.6, 0]) : [cutie(0.14, 4, 0.1, COAJA, [0, 2, 0]), cutie(0.9, 2.9, 0.05, F.alb, [0.35, 2.4, 0])]); o.rotation.z = (i * 2 * Math.PI) / (vant ? 3 : 4); return o; }), bila(0.36, F.alb, [0, 0, 0.1])), 0, vant ? 11 : 6.4, vant ? 0.7 : 1.95);
  const g = topeste(grup(vant ? [cilindru(0.42, 11, F.alb, [0, 5.5, 0], 'y', 0.24, 18), rotunjit(0.8, 0.8, 1.6, 0.2, F.alb, [0, 11, 0])] : [cilindru(2.1, 6.4, ZID, [0, 3.2, 0], 'y', 1.4, 24), cilindru(1.7, 1.7, TIGLA, [0, 7.2, 0], 'y', 0.05, 24), cutie(1, 1.9, 0.2, COAJA, [0, 0.95, 2]), cutie(0.7, 0.8, 0.2, GEAMURI, [0, 3.7, 1.72])], pale));
  return { g, pas(t) { pale.rotation.z = -t * (vant ? 0.9 : 0.6); } };
}
const CAMP = [
  { z: -29, f: casuta }, { z: -31, f: () => moara(false) }, { z: -36, f: () => moara(true) },
  { z: -7.6, f: () => { const o = oaie(1), a = oaie(0.8); a.g.position.set(1.7, 0, -0.4); a.g.rotation.y = 2.5; return { g: grup(o.g, a.g), pas(t) { o.pas(t, false); a.pas(t, false); } }; } },
  { z: -7.6, f: () => ({ g: topeste(grup(sir(14, (i) => { const x = ((i * 0.618) % 1) * 4, z = ((i * 0.41) % 1) * 1.2, c = [F.rosu, F.galben, F.alb, CIOC][i % 4]; return [cilindru(0.025, 0.5, F.frunze, [x, 0.25, z], 'y', 0.02, 6), bila(0.13, c, [x, 0.55, z], [1, 0.6, 1])]; }))) }) },
  { z: -7.7, f: () => FACE.baloti() },
  { z: -8, f: () => { const v = vaca(); v.g.rotation.y = 0.4; return { g: v.g, pas: (t) => v.pas(t, false) }; } },
];
export function campul(scena, drum, liber, zar = Math.random) {
  const facute = CAMP.map(() => null), aici = [];
  let pana = 5, ultim = -1;
  return { pas(t, dx, vizibil) {
    pana -= Math.abs(dx);
    const l = pana <= 0 && dx ? CAMP.map((_, i) => i).filter((i) => i !== ultim && !aici.includes(i)) : [];
    if (l.length) {
      const i = l[Math.floor(zar() * l.length)];
      pana = 16 + 22 * zar(); ultim = i;
      if (!facute[i]) { facute[i] = CAMP[i].f(); facute[i].g.position.z = CAMP[i].z; facute[i].g.traverse((o) => { o.castShadow = false; }); scena.add(facute[i].g); }
      facute[i].x = dx > 0 ? 95 : -60; aici.push(i);
    }
    for (let j = aici.length - 1; j >= 0; j--) {
      const o = facute[aici[j]];
      const x = (o.x -= dx), u = drum.loc(x, CAMP[aici[j]].z);
      o.g.position.set(u.x, u.y, u.z);
      o.g.visible = vizibil && x > -62 && x < 97 && liber(x);
      if (x < -62 || x > 97) { aici.splice(j, 1); o.g.visible = false; } else o.pas?.(t, false);
    }
  } };
}

// Curcubeul de după ploaie.
export function curcubeul(scena) {
  const g = grup(['#e8413a', '#f58f2a', '#ffd93b', '#4fc05a', '#3f8fe0', '#8458c9'].map((c, i) => new T.Mesh(new T.TorusGeometry(27 - i * 1.1, 0.56, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false, depthWrite: false }))));
  g.position.set(-8, -3, -76); g.visible = false;
  scena.add(g);
  return { arata(cat) { g.visible = cat > 0.01; g.children.forEach((o) => { o.material.opacity = 0.5 * cat; }); } };
}
