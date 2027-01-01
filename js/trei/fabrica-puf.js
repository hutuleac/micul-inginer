// Penele, puful și vata: fiecare fel e un singur desen pentru placa video, oricâte ar fi în aer.
import * as T from '../../lib/three.min.js';
import { corp } from './unelte.js';

const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const desen = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d'), l, h); return Object.assign(new T.CanvasTexture(c), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }); };
// O pană mică de gâscă: cotor, barbe strânse spre vârf și puf la bază.
function desenPana(c, l, h) {
  const r = zar(11), m = l / 2;
  c.lineCap = 'round';
  for (let i = 0; i < 260; i++) { // barbele: o foaie plină, cu câteva despicături
    const t = i / 260, y = h * (0.05 + 0.62 * t), larg = m * 0.86 * Math.sin(Math.min(1, 0.14 + t * 1.05) * Math.PI * 0.62) * (Math.abs(t - 0.38) < 0.012 || Math.abs(t - 0.66) < 0.014 ? 0.35 : 1);
    for (const k of [-1, 1]) { const g = 226 + r() * 29; c.strokeStyle = `rgb(${g},${g - 2},${g - 9})`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(m, y + h * 0.1); c.quadraticCurveTo(m + k * larg * 0.6, y + h * 0.06, m + k * larg * (0.95 + r() * 0.07), y); c.stroke(); }
  }
  for (let i = 0; i < 150; i++) { // puful de la bază
    const t = r(), y = h * (0.68 + 0.24 * t), k = r() < 0.5 ? -1 : 1, lung = m * (0.45 + r() * 0.5) * (1 - t * 0.35);
    c.strokeStyle = `rgba(250,248,241,${0.55 + r() * 0.45})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m, y); c.quadraticCurveTo(m + k * lung * 0.5, y + (r() - 0.7) * 26, m + k * lung, y + (r() - 0.35) * 44); c.stroke();
  }
  c.strokeStyle = '#e6d9bb'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(m, h * 0.985); c.lineTo(m, h * 0.12); c.stroke();
}
// Un fulg de puf: sute de fire subțiri din același punct, mai dese la mijloc, fără cotor.
function desenPuf(c, l) {
  const r = zar(5), m = l / 2, g = c.createRadialGradient(m, m, 0, m, m, m * 0.62);
  g.addColorStop(0, 'rgba(255,254,250,.95)'); g.addColorStop(0.45, 'rgba(253,251,246,.5)'); g.addColorStop(1, 'rgba(252,250,244,0)');
  c.fillStyle = g; c.fillRect(0, 0, l, l);
  c.lineCap = 'round';
  for (let i = 0; i < 190; i++) {
    const u = r() * 6.283, d = m * (0.55 + r() * 0.42), x = m + Math.cos(u) * d, y = m + Math.sin(u) * d, cx = m + Math.cos(u + (r() - 0.5) * 0.9) * d * 0.55, cy = m + Math.sin(u + (r() - 0.5) * 0.9) * d * 0.55;
    c.strokeStyle = `rgba(255,254,249,${0.4 + r() * 0.5})`; c.lineWidth = 0.9 + r() * 0.9; c.beginPath(); c.moveTo(m, m); c.quadraticCurveTo(cx, cy, x, y); c.stroke();
    for (const q of [0.55, 0.75, 0.9]) { const a = m + (x - m) * q, b = m + (y - m) * q; c.lineWidth = 0.7; c.beginPath(); c.moveTo(a, b); c.lineTo(a + (r() - 0.5) * 17, b + (r() - 0.5) * 17); c.stroke(); }
  }
}
// Pana e curbată pe lung și puțin pe lat, ca o lingură. Lungime 1, cu mijlocul în origine.
function foaie() {
  const g = new T.PlaneGeometry(0.5, 1, 4, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, y, 0.3 * (y * y - 0.1) - 0.5 * x * x); }
  g.computeVertexNormals();
  return g;
}
// Trei foi încrucișate: fulgul arată rotund din orice parte.
function ghem() { const a = [0, 1, 2].map((i) => { const g = new T.PlaneGeometry(1, 1); if (i === 1) g.rotateY(Math.PI / 2); if (i === 2) g.rotateX(Math.PI / 2); const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); return g; }); return T.mergeGeometries(a); }

// Lumina vine la fel pe ambele părți ale foii: altfel jumătate din fulgi ar fi cenușii.
const faraSpate = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; m.customProgramCacheKey = () => 'puf'; return m; };
let materiale = null;
function mat() {
  return (materiale ??= {
    pana: new T.MeshStandardMaterial({ map: desen(128, 256, desenPana), roughness: 0.85, metalness: 0, side: 2, alphaTest: 0.42, emissive: '#fff6e4', emissiveIntensity: 0.14 }),
    puf: faraSpate(new T.MeshStandardMaterial({ map: desen(160, 160, desenPuf), roughness: 1, metalness: 0, side: 2, transparent: true, depthWrite: false, emissive: '#fffaf0', emissiveIntensity: 0.16 })),
  });
}
const NEVAZUT = new T.Matrix4().makeScale(0, 0, 0);
// `cate` pene sau fulgi de puf. Fiecare are `x, y, z`, mărimea `m` și rotirile ei; `cadru()` le desenează.
export function roi(scena, fel, cate, marime = fel === 'pana' ? 0.2 : 0.17) {
  const o = new T.InstancedMesh(fel === 'pana' ? foaie() : ghem(), mat()[fel], cate), r = zar(cate * 31 + 7);
  o.frustumCulled = false; o.castShadow = fel === 'pana'; o.receiveShadow = true; o.raycast = () => {};
  if (fel === 'puf') o.renderOrder = 2;
  const lista = Array.from({ length: cate }, () => ({ x: 0, y: 0, z: 0, m: marime * (0.7 + r() * 0.6), a: r() * 6.28, b: r() * 6.28, c: r() * 6.28, da: 0, viu: false, r: r() }));
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
  for (let i = 0; i < cate; i++) o.setMatrixAt(i, NEVAZUT);
  scena.add(o);
  return Object.assign(o, { lista, cadru() {
    lista.forEach((p, i) => o.setMatrixAt(i, p.viu ? m.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e.set(p.a, p.b, p.c)), s.setScalar(p.m)) : NEVAZUT));
    o.instanceMatrix.needsUpdate = true;
  } });
}
// Un morman: o movilă moale, acoperită de pene și puf. `inalt` și `raza` în metri; `pune(k)` îl micșorează.
const sub = new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 1, metalness: 0 });
export function morman(scena, { raza = 0.8, inalt = 0.45, pene = 90, puf = 120, sz = 1, m = 0.19 } = {}) {
  const tot = new T.Group(), g = new T.SphereGeometry(1, 26, 12, 0, 2 * Math.PI, 0, Math.PI / 2), p = g.attributes.position, r = zar(raza * 991 | 1);
  for (let i = 0; i < p.count; i++) { const f = 0.93 + 0.09 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7) * Math.cos(p.getZ(i) * 11); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
  g.computeVertexNormals();
  const o = corp(g, sub); o.scale.set(raza * 0.93, inalt * 0.9, raza * sz * 0.93);
  const P = roi(tot, 'pana', pene, m), F = roi(tot, 'puf', puf, m * 1.15);
  for (const q of [P, F]) { q.lista.forEach((e) => { const u = r() * 6.283, y = r() ** 1.15 * 0.98, d = Math.sqrt(1 - y * y); Object.assign(e, { viu: true, x: Math.cos(u) * d * raza, z: Math.sin(u) * d * raza * sz, y: y * inalt + 0.015, a: -Math.PI / 2 + (r() - 0.5) * 1.5, c: r() * 6.28, b: (r() - 0.5) * 1.1 }); }); q.cadru(); }
  tot.add(o);
  scena.add(tot);
  return Object.assign(tot, { pune(k) { tot.visible = k > 0.01; tot.scale.set(0.4 + 0.6 * Math.sqrt(k), Math.max(0.01, k), 0.4 + 0.6 * Math.sqrt(k)); } });
}
