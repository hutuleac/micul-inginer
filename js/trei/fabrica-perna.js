// Perna: aceeași husă, de la goală la plină, în trei forme, cu pânza ei.
import * as T from '../../lib/three.min.js';
import { corp, grup } from './unelte.js';
import { PERNE, MARIMI, punctPerna } from '../fabrica.js';

// ---- pânza ---- Țesătura și desenul ei, făcute aici, fără fișiere. Un metru de pânză = o dată desenul.
const N = 512;
const DESEN = {
  dungi(c) { c.fillStyle = '#fbf8ef'; c.fillRect(0, 0, N, N); for (let i = 0; i < 8; i++) { c.fillStyle = '#2f6fb4'; c.fillRect(i * 64 + 14, 0, 17, N); c.fillStyle = '#8fb6dc'; c.fillRect(i * 64 + 38, 0, 5, N); } },
  buline(c) { c.fillStyle = '#7d55c4'; c.fillRect(0, 0, N, N); c.fillStyle = '#fffaf0'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.beginPath(); c.arc(i * 64 + 32, j * 64 + (i % 2 ? 0 : 32), 15, 0, 7); c.fill(); if (i % 2 && !j) { c.beginPath(); c.arc(i * 64 + 32, N, 15, 0, 7); c.fill(); } } },
  flori(c) { c.fillStyle = '#f9dbe0'; c.fillRect(0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 64, y = j * 128 + (i % 2 ? 32 : 84); c.strokeStyle = '#5f9a53'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + 26, x - 6, y + 42); c.stroke(); for (let p = 0; p < 5; p++) { c.fillStyle = (i + j) % 2 ? '#d2476f' : '#8f5bb5'; c.beginPath(); c.arc(x + 15 * Math.cos(p * 1.257), y + 15 * Math.sin(p * 1.257), 11, 0, 7); c.fill(); } c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } },
  alba(c) { c.fillStyle = '#f8f5ec'; c.fillRect(0, 0, N, N); },
};
// Firele țesute, peste și pe sub: ridicături fine.
function tesatura() {
  const d = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const peste = ((x >> 3) + (y >> 3)) % 2, h = Math.sin((((peste ? y : x) % 8) + 0.5) / 8 * Math.PI) * (peste ? 1 : 0.8); d.set([h * 255, h * 255, h * 255, 255], (y * 64 + x) * 4); }
  const t = new T.DataTexture(d, 64, 64);
  return Object.assign(t, { wrapS: 1000, wrapT: 1000, magFilter: 1006, minFilter: 1008, generateMipmaps: true, anisotropy: 4, needsUpdate: true, repeat: new T.Vector2(14, 14) });
}
const fire = tesatura(), panze = {};
export function panza(fel) {
  if (panze[fel]) return panze[fel];
  const c = document.createElement('canvas');
  c.width = c.height = N;
  DESEN[fel](c.getContext('2d'));
  const map = Object.assign(new T.CanvasTexture(c), { wrapS: 1000, wrapT: 1000, anisotropy: 8, colorSpace: T.SRGBColorSpace });
  return (panze[fel] = new T.MeshPhysicalMaterial({ map, bumpMap: fire, bumpScale: 0.35, roughness: 0.92, metalness: 0, sheen: 0.12, sheenRoughness: 0.5, sheenColor: '#ffffff', envMapIntensity: 0.55, side: 2 }));
}
const SNUR = { dungi: '#2f6fb4', buline: '#e9defa', flori: '#d2476f', alba: '#d9d2c2' }, snururi = {};
const snurul = (fel) => (snururi[fel] ??= new T.MeshStandardMaterial({ color: SNUR[fel], roughness: 0.8, metalness: 0 }));

// ---- forma ----
const GRILA = { patrata: [41, 82], rotunda: [73, 41], cilindrica: [49, 45] };
// Coordonatele desenului, în metri de pânză: dungile merg drept pe fiecare bucată croită.
function uvPentru(forma, u, v, [x, , z]) {
  if (forma === 'patrata') return [x, z];
  const P = PERNE[forma];
  if (forma === 'rotunda') return v >= 0.35 && v <= 0.65 ? [u * Math.PI * P.l, ((v - 0.35) / 0.3) * P.banda] : [x, z];
  return v >= 0.18 && v <= 0.82 ? [((v - 0.18) / 0.64) * P.l, u * 2 * Math.PI * P.r] : [Math.cos(u * 6.2832) * P.r * (v < 0.5 ? v / 0.18 : (1 - v) / 0.18), Math.sin(u * 6.2832) * P.r * (v < 0.5 ? v / 0.18 : (1 - v) / 0.18)];
}
// Cusătura cu șnur: un tub care urmează marginea, refăcut odată cu perna.
const LINII = {
  patrata: [(t) => { const q = t * 4, i = Math.min(3, Math.floor(q)), f = q - i, [u, w] = [[f, 0], [1, f], [1 - f, 1], [0, 1 - f]][i]; return [u, w / 2]; }],
  rotunda: [(t) => [t, 0.35], (t) => [t, 0.65]], cilindrica: [(t) => [t, 0.18], (t) => [t, 0.82]],
};
const LATURI = 6;
function snur(forma, linie, gros, m, PASI) {
  const g = new T.BufferGeometry(), loc = new Float32Array((PASI + 1) * LATURI * 3), idx = [];
  for (let i = 0; i < PASI; i++) for (let j = 0; j < LATURI; j++) { const a = i * LATURI + j, b = i * LATURI + ((j + 1) % LATURI); idx.push(a, b, a + LATURI, b, b + LATURI, a + LATURI); }
  g.setAttribute('position', new T.BufferAttribute(loc, 3)); g.setIndex(idx);
  const o = corp(g, m), p = new T.Vector3(), q = new T.Vector3(), d = new T.Vector3(), n = new T.Vector3(), SUS = new T.Vector3(0, 1, 0);
  return { o, pune(k) {
    for (let i = 0; i <= PASI; i++) {
      p.set(...punctPerna(forma, ...linie(i / PASI), k)); q.set(...punctPerna(forma, ...linie(((i + 1) % PASI) / PASI), k));
      d.copy(q).sub(p).normalize(); n.crossVectors(d, SUS).normalize(); if (n.lengthSq() < 0.1) n.set(1, 0, 0); const b = new T.Vector3().crossVectors(n, d);
      for (let j = 0; j < LATURI; j++) { const a = (j / LATURI) * 6.2832, c = Math.cos(a) * gros, s = Math.sin(a) * gros; loc.set([p.x + n.x * c + b.x * s, Math.max(0.002, p.y + n.y * c + b.y * s), p.z + n.z * c + b.z * s], (i * LATURI + j) * 3); }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  } };
}
// O pernă: `pune(k)` o umple, 0 = husă goală, 1 = plină. `stoarce(s)` o turtește cu totul, fără să-i schimbe umplutura.
// `mic: true`: văzută de departe, din de zece ori mai puține triunghiuri.
export function perna(forma, { panza: fel = 'alba', marime = 'medie', k = 1, mic = false } = {}) {
  const [n, m] = mic ? [13, 26] : GRILA[forma], g = new T.BufferGeometry(), loc = new Float32Array(n * m * 3), uv = new Float32Array(n * m * 2), idx = [];
  const la = (i, j) => [i / (n - 1), j / (m - 1)];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    // La pătrată, rândul din mijloc e dublu: fețele se ating pe cusătură fără să se netezească una în alta.
    const [u, v] = la(i, j), p = punctPerna(forma, u, v, 1);
    uv.set(uvPentru(forma, u, v, p), (i * m + j) * 2);
    if (i < n - 1 && j < m - 1) { const a = i * m + j, b = a + m; if (forma === 'patrata') idx.push(a, a + 1, b, a + 1, b + 1, b); else if (forma === 'rotunda') idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  g.setAttribute('position', new T.BufferAttribute(loc, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  const o = corp(g, panza(fel)), fire = LINII[forma].map((l) => snur(forma, l, 0.011, snurul(fel), mic ? 24 : 96)), miez = grup(o, fire.map((f) => f.o)), tot = grup(miez);
  tot.scale.setScalar(MARIMI[marime]);
  let plin = -1;
  const P = Object.assign(tot, { forma, miez, pune(nou) {
    if (Math.abs(nou - plin) < 1e-4) return;
    plin = nou;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) loc.set(punctPerna(forma, ...la(i, j), plin), (i * m + j) * 3);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    if (forma !== 'patrata') coase(g.attributes.normal, n, m);
    fire.forEach((f) => f.pune(plin));
  } });
  // `Object.assign` ar copia valoarea de acum, nu și schimbările ei.
  Object.defineProperty(P, 'plin', { get: () => plin });
  P.pune(k);
  return P;
}
// Prima și ultima coloană sunt același loc: fără asta se vede o dungă.
function coase(nor, n, m) {
  for (let j = 0; j < m; j++) { const b = (n - 1) * m + j, x = nor.getX(j) + nor.getX(b), y = nor.getY(j) + nor.getY(b), z = nor.getZ(j) + nor.getZ(b), l = Math.hypot(x, y, z) || 1; nor.setXYZ(j, x / l, y / l, z / l); nor.setXYZ(b, x / l, y / l, z / l); }
}
