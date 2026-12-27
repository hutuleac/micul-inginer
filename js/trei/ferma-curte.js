// Pământul nou, de peste pârâu: formele rundelor 14–23 și `curteaNoua(n)`, cum arată curtea la începutul rundei `n`. Fiecare formă stă cu originea la locul ei din `LOC2`.
import { T, S, grup, cutie, cilindru, corp, bila, sir, topeste, intins } from './santier.js';
import { teava as fir } from './unelte.js';
import { detaliu } from './materiale.js';
import { seVopseste } from './alese.js';
import { remorca } from './ferma-utilaje.js';
import { planta } from './casa-gradina.js';
import { copac } from './bloc-parc.js';
import { PARAU, LOC2, DRUM_Z, GRINZI, PE_POD, PUNTE, GAURA, DOPURI, SANTURI, AXE, ROTI, AX, DINTE, dintii, invarte, intreAxe, ROTI_BUNE, REMORCA, rand, drept, FANIOANE, SITE, SITE_BUNE } from '../ferma.js';

const V = (x, y, z) => new T.Vector3(x, y, z), mat = (c, r = 0.8, plus) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...plus });
const mal = detaliu(mat('#8a6a48', 1), 'pamant', 0.6, 1), apaM = mat('#4aa9df', 0.12), spuma = mat('#d9f1fb', 0.5), caramida = detaliu(mat('#b5573a', 0.85), 'beton', 0.9, 1.6), alb = detaliu(mat('#f1ead9', 0.9), 'tencuiala', 0.7, 1.4), panza = mat('#fbf6e8', 0.9, { side: 2 }), intuneric = mat('#1d1410', 1), paie = detaliu(mat('#dcb65c', 1), 'iarba', 1.2, 1), miere = mat('#f0a31c', 0.18, { emissive: '#7a3f00', emissiveIntensity: 0.35 }), ceara = mat('#e8b54a', 0.6), albina = mat('#ffc928', 0.6), brazda = detaliu(mat('#5f3c23', 1), 'pamant', 0.6, 1), coaja = mat('#c98a45', 0.75), vapsea = ['#d8382a', '#2f74b8', '#f0c02c'].map((c) => mat(c, 0.55));
seVopseste('moara', panza);
export const CM = { apaM, miere, paie, intuneric, coaja, panza, ceara };
export const VAPSEA = { rosu: vapsea[0], albastru: vapsea[1], galben: vapsea[2] };
const la = (o, l) => { o.position.set(l.x, 0, l.z); return o; };
const faraUmbra = (o) => { o.traverse((q) => { q.castShadow = false; }); return o; };
// Ce se mișcă singur, cât se vede. Se oprește odată cu runda, ca toate animațiile.
const mereu = (f) => gsap.to({}, { duration: 60, repeat: -1, onUpdate: f });

// ---- pârâul ---- Curge spre privitor; malurile sunt puțin ridicate.
export function paraul() {
  const { x, l } = PARAU, valuri = faraUmbra(topeste(grup(sir(22, (i) => intins(0.5 + (i % 3) * 0.25, 0.05, spuma, x + ((i * 0.77) % 1.9) - 0.95, 0.05, -14 + i * 1.4)))));
  mereu(() => { valuri.position.z = (gsap.ticker.time * 0.7) % 1.4; });
  const pietre = sir(26, (i) => { const k = i % 2 ? 1 : -1, r = 0.13 + ((i * 7) % 5) * 0.035, z = -14 + i * 1.25, o = corp(new T.IcosahedronGeometry(1, 1), i % 3 ? S.piatra : S.piatra2, [x + k * (l / 2 + 0.12 + ((i * 3) % 4) * 0.06), r * 0.35, Math.abs(z - DRUM_Z) < 1.3 ? z + 3 : z]); o.scale.set(r * 1.3, r * 0.8, r); return o; });
  const papura = sir(16, (i) => { const k = i % 2 ? 1 : -1, z = -9 + i * 0.95, px = x + k * (l / 2 + 0.35 + (i % 3) * 0.1); return Math.abs(z - DRUM_Z) < 1.6 ? [] : [cilindru(0.02, 0.8, S.tufa, [px, 0.4, z], 'y', 0.015, 5), cilindru(0.045, 0.2, S.maro, [px, 0.8, z], 'y', 0.045, 7)]; });
  return grup(faraUmbra(topeste(grup(intins(l + 0.7, 32, mal, x, 0.022, 2), intins(l, 32, apaM, x, 0.034, 2)))), valuri, topeste(grup(pietre, papura.flat())));
}

// ---- 14. podul ---- Originea e în mijlocul pârâului, pe drum. Grinzile stau de-a lungul drumului, scândurile de-a curmezișul.
const [gl] = [GRINZI.groasa.l];
export const GROS = { scurta: 0.2, subtire: 0.08, groasa: 0.24 }, Z_GRINDA = [-0.6, 0.6], Y_GRINDA = PE_POD - 0.18;
export const grinda = (fel) => topeste(grup(cutie(GRINZI[fel].l, GROS[fel], 0.24, fel === 'subtire' ? S.scandura : S.scandura2, [0, 0, 0]), fel === 'subtire' ? [] : [-1, 1].map((k) => cutie(0.02, GROS[fel] * 0.8, 0.2, S.scandura, [k * (GRINZI[fel].l / 2 + 0.005), 0, 0]))));
export const capete = () => topeste(grup([-1, 1].map((k) => [cutie(0.55, Y_GRINDA - 0.1, 1.9, S.piatra2, [k * 1.6, (Y_GRINDA - 0.1) / 2, 0]), cutie(0.62, 0.06, 1.98, S.beton, [k * 1.6, Y_GRINDA - 0.12, 0])])));
export const stalpul = () => topeste(grup(sir(2, (i) => cilindru(0.13, Y_GRINDA - 0.12, S.trunchi, [0, (Y_GRINDA - 0.12) / 2, Z_GRINDA[i]], 'y', 0.13, 12)), cutie(0.24, 0.1, 1.7, S.scandura2, [0, Y_GRINDA - 0.17, 0])));
const LAT = gl / PUNTE;
export const scandura = (i) => { const o = cutie(LAT - 0.05, 0.07, 1.75, i % 2 ? S.scandura : S.scandura2); o.position.set(-gl / 2 + LAT * (i + 0.5), PE_POD - 0.02, 0); return o; };
export const rampe = () => topeste(grup([-1, 1].map((k) => cutie(1.52, 0.07, 1.7, S.scandura2, [k * 2.5, PE_POD / 2 - 0.03, 0], [0, 0, -k * Math.atan2(PE_POD, 1.4)]))));
export const podul = () => { const g = topeste(grup(capete(), Z_GRINDA.map((z) => { const o = grup(grinda('groasa')); o.position.set(0, Y_GRINDA, z); return o; }), stalpul(), sir(PUNTE, scandura), rampe(), [-1, 1].map((k) => [cutie(gl, 0.09, 0.09, S.toc, [0, PE_POD + 0.42, k * 0.86]), sir(4, (i) => cutie(0.09, 0.5, 0.09, S.toc, [-1.6 + i * 1.066, PE_POD + 0.2, k * 0.86]))]))); g.position.set(PARAU.x, 0, DRUM_Z); return g; };

// ---- 15. fântâna ---- Pompa e în stânga, jgheabul în dreapta. `TEAVA`: unde stă fiecare bucată, cu capătul din stânga (sau de sus) în origine.
const YT = 1.25, RT = 0.1;
export const TEAVA = { lunga: [-1.3, YT, 0], cot: [0.1, YT, 0], scurta: [0.42, YT - 0.32, 0] };
const mufa = (x, y, axa) => cilindru(RT + 0.035, 0.1, S.alama, [x, y, 0], axa, RT + 0.035, 16);
export const teava = (fel) => topeste(grup({
  lunga: () => [cilindru(RT, 1.4, S.teava, [0.7, 0, 0], 'x', RT, 18), mufa(0.05, 0, 'x'), mufa(1.35, 0, 'x')],
  cot: () => [corp(new T.TorusGeometry(0.32, RT, 12, 14, Math.PI / 2), S.teava, [0, -0.32, 0]), mufa(0.02, 0, 'x'), mufa(0.32, -0.3, 'y')],
  scurta: () => [cilindru(RT, 0.36, S.teava, [0, -0.18, 0], 'y', RT, 18), mufa(0, -0.05, 'y')],
  sparta: () => [cilindru(RT, 0.6, S.teava, [0.3, 0, 0], 'x', RT, 18), cilindru(RT, 0.45, S.teava, [1.15, 0.05, 0], 'x', RT, 18), mufa(0.05, 0, 'x'), mufa(1.35, 0.05, 'x')],
}[fel]()));
export const GAURA_LA = V(1.5, 0.3, 0.46);
export function jgheabul() {
  const apa = cutie(1.86, 0.02, 0.66, apaM, [1.15, 0.2, 0]);
  apa.castShadow = false; apa.visible = false;
  return Object.assign(grup(topeste(grup(cutie(2.1, 0.12, 0.9, S.beton, [1.15, 0.1, 0]), [-1, 1].map((k) => [cutie(2.1, 0.5, 0.12, S.piatra2, [1.15, 0.35, k * 0.4]), cutie(0.12, 0.5, 0.9, S.piatra2, [1.15 + k * 1, 0.35, 0])]))), apa), {
    // Cât e de plin, 0–1.
    plin(k) { apa.visible = k > 0.01; apa.position.y = 0.17 + 0.36 * k; },
  });
}
export const gaura = () => faraUmbra(cilindru(GAURA, 0.02, intuneric, [GAURA_LA.x, GAURA_LA.y, GAURA_LA.z + 0.002], 'z', GAURA, 20));
export const dopul = (fel) => topeste(grup(cilindru(DOPURI[fel] * 1.05, 0.16, S.scandura2, [0, 0, -0.01], 'z', DOPURI[fel] * 0.92, 18), cilindru(DOPURI[fel] * 1.12, 0.05, S.rosu, [0, 0, 0.09], 'z', DOPURI[fel] * 1.12, 18)));
export function pompa() {
  const maneta = grup(topeste(grup(cutie(1.15, 0.09, 0.09, S.rosu, [-0.5, 0, 0]), bila(0.1, S.negru, [-1.1, 0, 0]), cutie(0.3, 0.07, 0.07, S.rosu, [0.15, 0, 0]))));
  maneta.position.set(-1.72, 1.72, 0); maneta.rotation.z = -0.35;
  return Object.assign(grup(topeste(grup(cilindru(0.62, 0.3, S.piatra, [-1.65, 0.15, 0], 'y', 0.58, 24), cilindru(0.45, 0.32, S.apa, [-1.65, 0.16, 0], 'y', 0.45, 20), cilindru(0.17, 1.35, S.albastru, [-1.65, 0.9, 0], 'y', 0.15, 20), cilindru(0.21, 0.1, S.albastru, [-1.65, 1.58, 0], 'y', 0.21, 20), cilindru(0.05, 0.3, S.tabla, [-1.65, 1.72, 0], 'y', 0.05, 10), cilindru(0.105, 0.3, S.albastru, [-1.42, YT, 0], 'x', 0.105, 16), cutie(0.08, YT - 0.1, 0.08, S.scandura2, [-0.6, YT / 2 - 0.05, 0]))), maneta), { maneta });
}
export function fantana() {
  const p = pompa(), j = jgheabul(), tevi = topeste(grup(Object.entries(TEAVA).map(([fel, l]) => { const o = grup(teava(fel)); o.position.set(...l); return o; }))), d = dopul('bun');
  d.position.copy(GAURA_LA); j.plin(1);
  return la(Object.assign(grup(p, j, tevi, d), { maneta: p.maneta, jgheab: j }), LOC2.fantana);
}

// ---- 16. grădina ---- Coordonate din lume: șanțul mare, trei stăvilare și trei straturi. Al treilea șanț trece peste celelalte, printr-un jgheab de lemn.
export const POARTA_X = [16, 18.6, 21.2], Z_CANAL = 4, STRAT_Z = -1.35;
const RUTE = [[[16, 3.6], [16, 2.5], [17.9, 2.5], [17.9, -0.2]], [[18.6, 3.6], [18.6, 1.6], [20.5, 1.6], [20.5, -0.2]], [[21.2, 3.6], [21.2, 0.7], [16, 0.7], [16, -0.2]]];
const CANAL = [[PARAU.x + PARAU.l / 2 - 0.1, Z_CANAL], [21.55, Z_CANAL]];
// Bucățile unui traseu, `[x0, z0, x1, z1]`.
const bucati = (r) => r.slice(1).map((p, i) => [...r[i], ...p]);
const peSus = (r, i) => r === RUTE[2] && i === 1;
const YS = 0.42;
function sant([x0, z0, x1, z1], sus) {
  const l = Math.hypot(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, u = Math.abs(x1 - x0) > 0.01 ? 0 : Math.PI / 2, o = sus
    ? grup(cutie(l + 0.44, 0.05, 0.4, S.scandura2, [0, YS, 0]), [-1, 1].map((k) => cutie(l + 0.44, 0.18, 0.05, S.scandura, [0, YS + 0.08, k * 0.2])), sir(4, (i) => cutie(0.09, YS, 0.3, S.scandura2, [-l / 2 + 0.05 + (i * (l - 0.1)) / 3, YS / 2, 0])))
    : grup(cutie(l + 0.36, 0.03, 0.36, brazda, [0, 0.02, 0]), [-1, 1].map((k) => corp(new T.CylinderGeometry(0.09, 0.09, l + 0.2, 8), mal, [0, 0.04, k * 0.23], [0, 0, Math.PI / 2])));
  o.position.set(x, 0, z); o.rotation.y = u;
  return o;
}
// Apa dintr-un traseu, arătată până la `k` (0–1) pe lungime.
export function firul(ruta) {
  const b = bucati(ruta), l = b.map(([a, c, d, e]) => Math.hypot(d - a, e - c)), tot = l.reduce((a, c) => a + c, 0), g = grup(b.map(([x0, z0, x1, z1], i) => { const q = cutie(Math.abs(x1 - x0) + 0.3, 0.03, Math.abs(z1 - z0) + 0.3, apaM); q.castShadow = false; q.visible = false; return q; }));
  return Object.assign(g, {
    curge(k) {
      let r = k * tot;
      b.forEach(([x0, z0, x1, z1], i) => { const q = g.children[i], t = Math.min(1, r / l[i]), sx = Math.abs(x1 - x0) > 0.01; q.visible = r > 0.02; q.position.set(x0 + ((x1 - x0) * t) / 2, peSus(ruta, i) ? YS + 0.09 : 0.055 + i * 0.002, z0 + ((z1 - z0) * t) / 2); q.scale.set(sx ? Math.max(0.01, t) : 1, 1, sx ? 1 : Math.max(0.01, t)); r = Math.max(0, r - l[i]); });
    },
    la(k) { let r = k * tot, i = 0; while (i < l.length - 1 && r > l[i]) r -= l[i++]; const [x0, z0, x1, z1] = b[i], t = Math.min(1, r / l[i]); return V(x0 + (x1 - x0) * t, peSus(ruta, i) ? YS + 0.2 : 0.15, z0 + (z1 - z0) * t); },
  });
}
export const santMare = () => topeste(grup(bucati(CANAL).map((q) => sant(q))));
export const santuri = () => topeste(grup(RUTE.flatMap((r) => bucati(r).map((q, i) => sant(q, peSus(r, i))))));
export function stavilarele() {
  return POARTA_X.map((x) => {
    const placa = grup(topeste(grup(cutie(0.46, 0.5, 0.07, S.rosu, [0, 0.25, 0]), cutie(0.08, 0.55, 0.05, S.toc, [0, 0.7, 0]), cutie(0.42, 0.09, 0.09, S.toc, [0, 1, 0])))), g = grup(topeste(grup([-1, 1].map((k) => cutie(0.1, 0.95, 0.14, S.scandura2, [k * 0.3, 0.47, 0])), cutie(0.72, 0.09, 0.14, S.scandura2, [0, 0.95, 0]))), placa);
    g.position.set(x, 0, 3.6);
    return Object.assign(g, { placa });
  });
}
const CULTURI = ['rosii', 'floarea', 'feriga'];
export function straturile(cresc = 1) {
  return POARTA_X.map((x, i) => {
    const pamantul = topeste(grup(cutie(2.05, 0.2, 2.1, S.scandura2, [0, 0.1, 0]), cutie(1.9, 0.06, 1.95, brazda, [0, 0.2, 0]))), plante = sir(6, (j) => { const p = planta(CULTURI[i]); p.remove(p.children[0]); p.position.set(-0.6 + (j % 3) * 0.6, 0.14, j < 3 ? 0.45 : -0.45); p.scale.setScalar(0.5 + 0.45 * cresc); return p; });
    const g = grup(pamantul, plante);
    g.position.set(x, 0, STRAT_Z);
    return Object.assign(g, { plante });
  });
}
export function gradina() {
  const c = firul(CANAL), porti = stavilarele(), fire = RUTE.map((r) => firul(r));
  c.curge(1);
  const s = straturile(1);
  return Object.assign(grup(santMare(), santuri(), c, porti, fire, topeste(grup(s))), { porti, fire });
}
export const canalul = () => ({ CANAL, RUTE });

// ---- 17. moara ---- Roțile dințate stau pe perete, la vedere: aripile, două roți, apoi piatra.
const ZR = 1.72;
export function roataDintata(r, m) {
  const n = dintii(r), g = topeste(grup(cilindru(r - 0.045, 0.14, m, [0, 0, 0], 'z', r - 0.045, 30), sir(n, (i) => { const u = (i / n) * 2 * Math.PI; return cutie(0.13, 0.095, 0.14, m, [Math.cos(u) * r, Math.sin(u) * r, 0], [0, 0, u]); }), cilindru(r * 0.62, 0.02, S.scandura, [0, 0, 0.075], 'z', r * 0.62, 24), cilindru(0.08, 0.24, S.negru, [0, 0, 0.02], 'z', 0.08, 12), sir(4, (i) => cutie(r * 1.15, 0.05, 0.03, m, [0, 0, 0.09], [0, 0, (i * Math.PI) / 4]))));
  return Object.assign(g, { r });
}
export const ROATA_M = { mica: S.galben, mijlocie: S.albastru, mare: S.rosu };
export const LA_AX = (i) => V(LOC2.moara.x + AXE[i][0], AXE[i][1], LOC2.moara.z + ZR);
export function aripa(fel = 'buna') {
  const k = fel === 'mica' ? 0.5 : 1, L = 2 * k, g = grup(topeste(grup(cutie(0.09, L, 0.07, S.scandura2, [0, L / 2 + 0.1, 0]), sir(5, (i) => cutie(0.62 * k, 0.045, 0.045, S.scandura2, [0.26 * k, 0.45 * k + (i * (L - 0.5 * k)) / 4 + 0.05, 0])), cutie(0.045, L - 0.45 * k, 0.045, S.scandura2, [0.56 * k, L / 2 + 0.25 * k, 0]), fel === 'goala' ? [] : cutie(0.5 * k, L - 0.5 * k, 0.02, panza, [0.29 * k, L / 2 + 0.26 * k, 0.03]))));
  return g;
}
export function turnul() {
  const g = topeste(grup(cilindru(1.62, 4.7, alb, [0, 2.35, 0], 'y', 1.18, 10), cilindru(1.72, 0.35, S.piatra2, [0, 0.17, 0], 'y', 1.68, 10), corp(new T.CylinderGeometry(0.05, 1.42, 1.15, 10), S.tigla, [0, 5.25, 0]), cilindru(0.09, 1.15, S.negru, [0, AXE[0][1], 1.62], 'z', 0.09, 12), AXE.slice(1).map(([x, y]) => cilindru(0.07, 0.75, S.negru, [x, y, 1.45], 'z', 0.07, 12)),
    cutie(1, 0.7, 0.6, S.scandura2, [0.1, 0.6, 1.62]), [-0.36, 0.56].map((x) => cutie(0.1, 1.1, 0.5, S.scandura2, [x, 1.2, 1.5])), cutie(0.36, 0.12, 0.5, S.scandura, [0.1, 0.42, 2.02], [0.5, 0, 0])));
  return la(g, LOC2.moara);
}
export const morisca = () => { const g = grup(topeste(grup(cilindru(0.2, 0.2, S.rosu, [0, 0, 0], 'z', 0.14, 18)))); g.position.copy(LA_AX(0)).add(V(0, 0, 0.42)); return g; };
export const PALETE = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2);
export function roataNr(i, r, m) { const o = grup(roataDintata(r, m)); o.position.copy(LA_AX(i)); return Object.assign(o, { r }); }
export const piatraMorii = () => { const o = grup(topeste(grup(cilindru(0.5, 0.26, S.piatra, [0, 0, -0.02], 'z', 0.5, 26), sir(4, (i) => cutie(0.8, 0.05, 0.03, S.beton, [0, 0, 0.12], [0, 0, (i * Math.PI) / 4]))))); o.position.copy(LA_AX(3)).add(V(0, -0.02, -0.24)); return o; };
// Întoarce roțile legate între ele: `roti[i]` null rupe lanțul. Dintele uneia cade între dinții celeilalte.
export function invarteRotile(roti, unghi) {
  let u = unghi;
  roti[0].rotation.z = u;
  for (let i = 1; i < roti.length; i++) {
    const a = roti[i - 1], b = roti[i];
    if (!a || !b) return i - 1;
    const f = Math.atan2(AXE[i][1] - AXE[i - 1][1], AXE[i][0] - AXE[i - 1][0]);
    u = f + Math.PI + Math.PI / dintii(b.r) + invarte(u - f, a.r, b.r);
    b.rotation.z = u;
  }
  return roti.length - 1;
}
export function moara() {
  const m = morisca(), roti = [roataNr(0, AX.sus, S.usa2), roataNr(1, ROTI[ROTI_BUNE[0]], ROATA_M[ROTI_BUNE[0]]), roataNr(2, ROTI[ROTI_BUNE[1]], ROATA_M[ROTI_BUNE[1]]), roataNr(3, AX.jos, S.usa2)], p = piatraMorii(), v = { v: 0.5, u: 0 };
  m.add(topeste(grup(PALETE.map((u) => { const a = aripa(); a.rotation.z = u; return a; }))));
  let t0 = gsap.ticker.time;
  mereu(() => { const t = gsap.ticker.time; v.u += v.v * Math.min(0.1, t - t0); t0 = t; m.rotation.z = -v.u; invarteRotile(roti, -v.u); p.rotation.z = roti[3].rotation.z; });
  return Object.assign(grup(turnul(), m, ...roti, p), { vant: v, morisca: m });
}

// ---- 18. cuptorul ---- Bolta e deschisă în față: în stânga arde focul, pâinile stau pe vatră, spre dreapta.
export const Y_VATRA = 0.92, FOC_X = -1.05;
export function flacari() {
  const g = grup(sir(5, (i) => corp(new T.CylinderGeometry(0.01, 0.13 - (i % 2) * 0.03, 0.55 - (i % 3) * 0.12, 7), new T.MeshStandardMaterial({ color: i % 2 ? '#ffc93a' : '#ff7a1c', emissive: i % 2 ? '#ffb020' : '#ff5a10', emissiveIntensity: 1.4 }), [(i - 2) * 0.12, 0.26, (i % 2) * 0.14 - 0.05])));
  faraUmbra(g);
  mereu(() => { if (g.visible) g.children.forEach((q, i) => { q.scale.y = 0.8 + 0.3 * Math.sin(gsap.ticker.time * (9 + i) + i * 2); }); });
  g.position.set(FOC_X, Y_VATRA + 0.08, 0.1);
  return g;
}
export const lemnele = (fel = 'uscate') => (fel === 'piatra' ? topeste(grup([[-0.2, 0.16, 0, 0.2], [0.18, 0.14, 0.05, 0.18], [0, 0.36, 0, 0.17]].map(([x, y, z, r]) => { const o = corp(new T.IcosahedronGeometry(r, 1), S.piatra, [x, y, z]); return o; })))
  : topeste(grup([[-0.12, 0.09, 0.1], [0.12, 0.09, -0.08], [0, 0.24, 0]].map(([x, y, z], i) => [cilindru(0.085, 0.75, fel === 'ude' ? S.pamantUd : S.trunchi, [0, y, z + x], 'x', 0.085, 10), [-1, 1].map((k) => cilindru(0.07, 0.01, fel === 'ude' ? S.scandura2 : S.scandura, [k * 0.378, y, z + x], 'x', 0.07, 10))]), fel === 'ude' ? sir(6, (i) => bila(0.035, apaM, [-0.3 + i * 0.12, 0.3 - (i % 2) * 0.1, 0.12], [0.8, 1.3, 0.8])) : [])));
export function cuptorul() {
  const R = 0.98, bolta = (r, m, z0, z1) => { const s = new T.Shape(); for (let i = 0; i <= 16; i++) { const u = (i / 16) * Math.PI, p = [Math.cos(u) * r * 1.5, Math.sin(u) * r]; if (i) s.lineTo(...p); else s.moveTo(...p); } return corp(new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), m, [0, Y_VATRA, z0]); };
  // Un arc de cărămidă peste gură, cu interiorul întunecat în spate.
  const arc = sir(13, (i) => { const u = (i / 12) * Math.PI; return cutie(0.34, 0.26, 0.24, i % 2 ? caramida : S.tigla2, [Math.cos(u) * (R * 1.5 - 0.04), Y_VATRA + 0.03 + Math.sin(u) * (R - 0.02), 0.62], [0, 0, Math.atan2(Math.sin(u) * 1.5, Math.cos(u))]); });
  return grup(topeste(grup(cutie(3.1, Y_VATRA - 0.06, 1.7, caramida, [0, (Y_VATRA - 0.06) / 2, 0]), cutie(3.3, 0.1, 2, S.piatra2, [0, Y_VATRA - 0.03, 0.05]), bolta(R - 0.1, intuneric, -0.5, -0.45), bolta(R, caramida, -0.95, -0.5), sir(7, (i) => { const u = ((i + 0.5) / 7) * Math.PI; return cutie(0.72, 0.12, 1.15, alb, [Math.cos(u) * R * 1.52, Y_VATRA + Math.sin(u) * (R + 0.02), 0], [0, 0, Math.atan2(Math.sin(u) * 1.5, Math.cos(u)) + Math.PI / 2]); }), arc, cutie(0.5, 1.2, 0.5, caramida, [-0.75, 2.2, -0.55]), cutie(0.6, 0.12, 0.6, S.piatra2, [-0.75, 2.82, -0.55]), cutie(1, 0.5, 0.12, intuneric, [0, 0.4, 0.86]))));
}
const crestatura = mat('#e3b878', 0.9);
export const painea = (m = coaja) => { const p = grup(topeste(grup(bila(0.3, m, [0, 0.14, 0], [1.05, 0.62, 0.8]), sir(3, (i) => cutie(0.035, 0.02, 0.26, crestatura, [-0.14 + i * 0.14, 0.315 - Math.abs(i - 1) * 0.03, 0], [0, 0.4, 0]))))); return p; };
export const BRUTARIE = V(LOC2.cuptor.x, 0, LOC2.cuptor.z);
export function brutaria() {
  const f = flacari(), l = grup(lemnele()), p = [0.05, 0.75].map((x) => { const q = painea(); q.position.set(x, Y_VATRA + 0.02, 0.25); return q; });
  l.position.set(FOC_X, Y_VATRA + 0.02, 0.1); l.scale.setScalar(0.7);
  return la(Object.assign(grup(cuptorul(), l, f, topeste(grup(p))), { foc: f }), LOC2.cuptor);
}

// ---- 19. livada ---- Trei meri; al din mijloc, mai în față, se scutură.
export const POMI = [{ x: -1.35, z: -1.2 }, { x: 1.35, z: -1.35 }, { x: 0, z: 0.75 }];
const mar = (r, x, y, z) => [corp(new T.SphereGeometry(r, 10, 8), S.rosu, [x, y, z]), cilindru(0.012, 0.08, S.maro, [x, y + r, z], 'y', 0.012, 4)];
export const merele = () => topeste(grup([[0.5, 2.05, 0.5], [-0.55, 2.1, 0.45], [0.05, 2.35, 0.78], [-0.2, 2.8, 0.7], [0.45, 2.75, 0.55], [0.82, 2.4, 0.2], [-0.85, 2.45, 0.15], [0.1, 1.95, 0.55], [-0.4, 2.45, 0.7]].map(([x, y, z]) => mar(0.1, x, y, z))));
export const marul = (r) => { const o = grup(topeste(grup(mar(r, 0, 0, 0)))); return Object.assign(o, { r }); };
export function pomul(p, cu = true) { const g = grup(copac({ x: 0, z: 0 })), m = merele(); m.visible = cu; g.add(m); g.position.set(p.x, 0, p.z); return Object.assign(g, { mere: m }); }
export function livada() { const p = POMI.map((q) => pomul(q)); return la(Object.assign(grup(p), { pomi: p }), LOC2.livada); }
export const lada = (l = 0.95) => topeste(grup(cutie(l, 0.06, 0.8, S.scandura2, [0, 0.05, 0]), [-1, 1].map((k) => [[0.14, 0.36].map((y) => [cutie(l, 0.17, 0.05, S.scandura, [0, y, k * 0.4]), cutie(0.05, 0.17, 0.8, S.scandura, [(k * l) / 2, y, 0])])])));
// Masa de sortat: un jgheab înclinat, cu trei goluri în care vin sitele, și câte o ladă sub fiecare.
export const SITA_X = [-1.5, 0, 1.5], SITA_L = 1.3, Y_SITA = (x) => 1.45 - x * 0.16, INCLIN = -Math.atan(0.16);
export function sita(fel) {
  const r = SITE[fel] / 2, s = new T.Shape(), h = 0.7; s.moveTo(-SITA_L / 2, -h / 2); s.lineTo(SITA_L / 2, -h / 2); s.lineTo(SITA_L / 2, h / 2); s.lineTo(-SITA_L / 2, h / 2);
  const cate = { mica: [[-0.36, -0.16], [0.36, -0.16], [0, 0], [-0.36, 0.17], [0.36, 0.17]], mijlocie: [[-0.32, 0], [0.32, 0]], mare: [[0, 0]] }[fel], tabla = topeste(grup(cutie(SITA_L, 0.06, h, { mica: vapsea[2], mijlocie: vapsea[1], mare: vapsea[0] }[fel]), cate.map(([x, z]) => cilindru(r, 0.07, intuneric, [x, 0.002, z], 'y', r, 22)), [-1, 1].map((k) => cutie(0.05, 0.12, h, S.toc, [k * (SITA_L / 2 - 0.02), 0.03, 0]))));
  return tabla;
}
export const sortare = () => topeste(grup([-1, 1].map((k) => cutie(4.6, 0.26, 0.07, S.scandura, [0, 1.47, k * 0.42], [0, 0, INCLIN])), [-2.25, -0.75, 0.75, 2.25].map((x) => [cutie(0.16, 0.05, 0.8, S.scandura2, [x, Y_SITA(x), 0], [0, 0, INCLIN]), [-1, 1].map((k) => cutie(0.1, Y_SITA(x), 0.1, S.scandura2, [x, Y_SITA(x) / 2, k * 0.42]))]), cutie(0.9, 0.05, 0.8, S.scandura2, [-2.6, Y_SITA(-2.6) + 0.1, 0], [0, 0, -0.35])));

// ---- 20. stupii ---- Trei stupi, florile din față și centrifuga pentru miere.
export const STUPI_X = [-1.5, -0.45, 0.6];
const stup = (x, m) => [[-1, 1].flatMap((a) => [-1, 1].map((b) => cutie(0.07, 0.3, 0.07, S.scandura2, [x + a * 0.28, 0.15, b * 0.24 - 0.6]))), cutie(0.8, 0.42, 0.66, m, [x, 0.5, -0.6]), cutie(0.8, 0.36, 0.66, m, [x, 0.91, -0.6]), cutie(0.84, 0.03, 0.7, S.toc, [x, 0.72, -0.6]), cutie(0.95, 0.09, 0.82, S.tabla, [x, 1.14, -0.6]), cutie(0.42, 0.06, 0.03, intuneric, [x, 0.36, -0.26]), cutie(0.55, 0.04, 0.16, S.scandura, [x, 0.3, -0.2])];
export const stupii = () => la(topeste(grup(STUPI_X.map((x, i) => stup(x, vapsea[i])))), LOC2.stupi);
export const URDINIS = (i) => V(LOC2.stupi.x + STUPI_X[i], 0.4, LOC2.stupi.z - 0.12);
const bob = (r, m, loc, [a, b, c]) => { const o = corp(new T.SphereGeometry(r, 12, 8), m, loc); o.scale.set(a, b, c); return o; };
export const floareMare = (m, k = 1) => { const g = grup(topeste(grup(cilindru(0.025, 0.62, S.tufa, [0, 0.31, 0], 'y', 0.02, 6), bob(0.09, S.tufa, [0.1, 0.22, 0], [1.5, 0.3, 0.8]), sir(6, (i) => bob(0.105, m, [Math.cos(i * 1.047) * 0.14, 0.64 + Math.sin(i * 1.047) * 0.14, 0], [1, 1, 0.45])), bob(0.085, S.galben, [0, 0.64, 0.05], [1, 1, 0.7])))); g.scale.setScalar(k); return g; };
export const pajistea = () => la(topeste(grup([[-1.7, 1.15], [-1.2, 0.7], [-0.7, 1.2], [-0.2, 0.75], [0.35, 1.2], [0.8, 0.7]].map(([x, z], i) => { const f = floareMare(vapsea[i % 3 ? (i % 3) - 1 : 2], 0.75); f.position.set(x, 0, z); return f; }))), LOC2.stupi);
// Roiul: fiecare albină zboară în cercul ei. `spre(p)` trimite una după un punct.
export function roiul(cate = 9) {
  const trup = T.mergeGeometries([new T.SphereGeometry(0.055, 8, 6).scale(1.35, 1, 1).toNonIndexed(), new T.SphereGeometry(0.05, 6, 4).scale(0.5, 0.15, 1.3).translate(0, 0.055, 0.04).toNonIndexed(), new T.SphereGeometry(0.05, 6, 4).scale(0.5, 0.15, 1.3).translate(0, 0.055, -0.04).toNonIndexed()]), o = new T.InstancedMesh(trup, albina, cate), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(0, 0, 0), unu = V(1, 1, 1);
  o.frustumCulled = false; o.castShadow = false;
  const { x, z } = LOC2.stupi;
  mereu(() => { if (!o.visible) return; const t = gsap.ticker.time; for (let i = 0; i < cate; i++) { const u = t * (1.1 + (i % 4) * 0.3) + i * 2.4, r = 0.5 + (i % 3) * 0.35; o.setMatrixAt(i, m.compose(p.set(x - 1.2 + (i % 3) * 1.1 + Math.cos(u) * r, 0.75 + (i % 4) * 0.22 + Math.sin(u * 2.3) * 0.12, z + 0.3 + Math.sin(u) * r * 0.8), q.setFromEuler(e.set(0, -u - Math.PI / 2, 0)), unu)); } o.instanceMatrix.needsUpdate = true; });
  return o;
}
export const albinuta = () => { const b = grup(topeste(grup(bila(0.12, albina, [0, 0, 0], [1.35, 1, 1]), [-0.05, 0.06].map((x) => cilindru(0.118, 0.035, S.negru, [x, 0, 0], 'x', 0.118, 14)), bila(0.07, S.negru, [0.17, 0.01, 0])))), aripi = [-1, 1].map((k) => { const a = corp(new T.SphereGeometry(0.1, 10, 6), S.sticla, [-0.02, 0.13, k * 0.08]); a.scale.set(0.6, 0.15, 1.3); a.castShadow = false; return a; }); b.add(...aripi); mereu(() => { aripi.forEach((a, i) => { a.rotation.x = Math.sin(gsap.ticker.time * 60) * 0.5 * (i ? 1 : -1); }); }); return b; };
// Rama cu faguri și centrifuga văzută de sus: coșul se învârte, mierea curge prin robinet.
export const rama = (plina = true) => topeste(grup(cutie(0.72, 0.07, 0.1, S.scandura2, [0, 0.5, 0]), cutie(0.6, 0.06, 0.08, S.scandura2, [0, 0.03, 0]), [-1, 1].map((k) => cutie(0.06, 0.5, 0.08, S.scandura2, [k * 0.3, 0.26, 0])), cutie(0.55, 0.42, 0.05, plina ? miere : ceara, [0, 0.27, 0]), sir(8, (i) => cilindru(0.05, 0.012, ceara, [-0.2 + (i % 4) * 0.135, 0.17 + Math.floor(i / 4) * 0.18, 0.03], 'z', 0.05, 6))));
const geamul = mat('#dff1f7', 0.06, { transparent: true, opacity: 0.2, metalness: 0 });
export const CENTRIFUGA = V(28.2, 0, 1.6), R_COS = 0.62;
export const locRama = (i) => V(Math.cos((i * Math.PI) / 2) * R_COS, 0.44, -Math.sin((i * Math.PI) / 2) * R_COS);
export function centrifuga() {
  const cos = grup(topeste(grup(cilindru(0.045, 1.35, S.tabla, [0, 0.95, 0], 'y', 0.045, 10), [0.45, 1.25].map((y) => corp(new T.TorusGeometry(0.85, 0.025, 6, 30), S.tabla, [0, y, 0], [Math.PI / 2, 0, 0])), sir(4, (i) => { const u = ((i + 0.5) * Math.PI) / 2; return [cutie(1.7, 0.035, 0.035, S.tabla, [0, 0.45, 0], [0, (i * Math.PI) / 4, 0]), cilindru(0.02, 0.8, S.tabla, [Math.cos(u) * 0.85, 0.85, Math.sin(u) * 0.85], 'y', 0.02, 6)]; }))));
  const manivela = grup(topeste(grup(cilindru(0.04, 0.3, S.negru, [0, 0, 0.1], 'z', 0.04, 8), cutie(0.08, 0.5, 0.06, S.rosu, [0, 0.22, 0.26]), cilindru(0.055, 0.24, S.negru, [0, 0.44, 0.38], 'z', 0.055, 10)))), miereJos = cilindru(0.92, 0.03, miere, [0, 0.34, 0], 'y', 0.92, 30);
  manivela.position.set(0, 0.62, 1.0); miereJos.visible = false; miereJos.castShadow = false;
  const tabla = new T.MeshStandardMaterial({ color: '#c3ccd0', roughness: 0.35, metalness: 0.5, side: 2, transparent: true, opacity: 0.38 });
  const g = grup(corp(new T.CylinderGeometry(1, 1, 1.05, 34, 1, true), tabla, [0, 0.82, 0]), topeste(grup(corp(new T.TorusGeometry(1, 0.04, 8, 36), S.tabla, [0, 1.35, 0], [Math.PI / 2, 0, 0]), corp(new T.TorusGeometry(1, 0.04, 8, 36), S.tabla, [0, 0.3, 0], [Math.PI / 2, 0, 0]), cilindru(1, 0.05, S.tabla, [0, 0.29, 0], 'y', 1, 34), sir(3, (i) => cilindru(0.05, 0.3, S.negru, [Math.cos(i * 2.09 + 0.5) * 0.9, 0.14, Math.sin(i * 2.09 + 0.5) * 0.9], 'y', 0.05, 8)), cilindru(0.06, 0.26, S.alama, [1.08, 0.42, 0.1], 'x', 0.06, 12), cilindru(0.05, 0.12, S.alama, [1.18, 0.36, 0.1], 'y', 0.05, 12), cutie(0.04, 0.2, 0.04, S.rosu, [1.1, 0.55, 0.1]))), miereJos, cos, manivela);
  g.position.copy(CENTRIFUGA);
  return Object.assign(g, { cos, manivela, miere: miereJos });
}
export const borcanul = (plin = 1) => { const b = topeste(grup(cilindru(0.2, 0.42, geamul, [0, 0.22, 0], 'y', 0.2, 20), cilindru(0.18, 0.02, geamul, [0, 0.02, 0], 'y', 0.18, 18))), m = cilindru(0.165, 0.36, miere, [0, 0.2, 0], 'y', 0.165, 18); m.castShadow = false; const capac = cilindru(0.17, 0.05, S.toc, [0, 0.46, 0], 'y', 0.17, 18), g = grup(b, m, capac), pune = (k) => { m.visible = k > 0.02; capac.visible = k > 0.98; m.scale.y = Math.max(0.02, k); m.position.y = 0.03 + 0.18 * k; }; pune(plin); return Object.assign(g, { plin: pune }); };
export const mierea = () => { const g = topeste(grup(cutie(1.5, 0.08, 0.5, S.scandura, [0, 0.46, 0]), [-1, 1].map((k) => cutie(0.1, 0.44, 0.44, S.scandura2, [k * 0.6, 0.22, 0])), sir(4, (i) => [cilindru(0.15, 0.36, miere, [-0.54 + i * 0.36, 0.69, 0], 'y', 0.15, 16), cilindru(0.155, 0.06, vapsea[i % 3], [-0.54 + i * 0.36, 0.9, 0], 'y', 0.155, 16)]))); g.position.set(LOC2.stupi.x + 1.65, 0, LOC2.stupi.z + 0.6); return g; };

// ---- 21. fânul ---- Balotul e lung de-a lungul remorcii; al doilea rând stă peste primul.
export const BALOT = [0.68, 0.46, 0.9];
export const balot = () => topeste(grup(cutie(...BALOT, paie, [0, BALOT[1] / 2, 0]), [-0.16, 0.16].map((x) => cutie(0.03, BALOT[1] + 0.012, BALOT[2] + 0.012, S.scandura2, [x, BALOT[1] / 2, 0]))));
export const Y_PAT = 0.66;
// Remorca lungă, cu osia la mijloc: platforma se leagănă pe ea.
export function platforma() {
  const r = [-1, 1].map((k) => { const o = topeste(grup(cilindru(0.34, 0.2, S.negru, [0, 0, 0], 'z', 0.34, 22), cilindru(0.2, 0.23, S.rosu, [0, 0, 0], 'z', 0.2, 16), sir(4, (i) => cutie(0.36, 0.06, 0.25, S.toc, [0, 0, 0], [0, 0, (i * Math.PI) / 4])))); o.position.set(0, 0.34, k * 0.62); return o; }), pat = grup(topeste(grup(cutie(3.3, 0.1, 1.1, S.scandura2, [0, 0.16, 0]), sir(5, (i) => cutie(0.62, 0.03, 1.12, S.scandura, [-1.3 + i * 0.65, 0.215, 0])), [-1, 1].map((k) => cutie(0.09, 0.42, 1.1, S.scandura2, [k * 1.62, 0.36, 0])), cutie(0.8, 0.09, 0.12, S.tabla, [2, 0.1, 0]))));
  pat.position.y = Y_PAT - 0.23;
  return Object.assign(grup(...r, topeste(grup(cilindru(0.07, 1.3, S.negru, [0, 0.34, 0], 'z', 0.07, 10), cutie(0.2, 0.16, 0.6, S.tabla, [0, 0.46, 0]))), pat), { pat, roti: r });
}
export const TOTI_BALOTII = [...REMORCA.at(-1).pusi, drept(REMORCA.at(-1))];
export function remorcaPlina() {
  const p = platforma(), pusi = [];
  const b = TOTI_BALOTII.map((x) => { const o = grup(balot()); o.position.set(x, 0.23 + rand(pusi, x) * BALOT[1], 0); pusi.push(x); return o; });
  p.pat.add(topeste(grup(b)));
  return la(p, LOC2.fan);
}

// ---- 23. sărbătoarea ---- Cântarul cu două talere, lada cu mere și steagurile.
export function cantarul() {
  const taler = () => topeste(grup(cilindru(0.52, 0.05, S.alama, [0, -0.72, 0], 'y', 0.6, 26), sir(3, (i) => { const u = i * 2.094 + 0.5; return fir([[Math.cos(u) * 0.46, -0.71, Math.sin(u) * 0.46], [0, 0, 0]], 0.012, S.negru, 1, 5); }))), parghie = grup(topeste(grup(cutie(2.9, 0.1, 0.12, S.negru, [0, 0, 0]), bila(0.12, S.rosu, [0, 0, 0]), cutie(0.05, 0.42, 0.04, S.rosu, [0, -0.24, 0.12])))), t = [-1, 1].map((k) => { const o = grup(taler()); o.position.set(k * 1.4, 0, 0); parghie.add(o); return o; });
  parghie.position.y = 1.95;
  const g = grup(topeste(grup(cutie(1.3, 0.12, 0.8, S.scandura2, [0, 0.06, 0]), cilindru(0.08, 1.9, S.scandura2, [0, 1, 0], 'y', 0.06, 12), corp(new T.TorusGeometry(0.34, 0.02, 6, 20, 1.4), S.negru, [0, 1.95, 0.08], [0, 0, -Math.PI / 2 - 0.7]))), parghie);
  // `k`: −1…1, spre ce parte e mai greu (1 = dreapta coboară). Talerele rămân drepte.
  const o = { k: 0 }, pune = () => { parghie.rotation.z = -o.k * 0.2; t.forEach((q) => { q.rotation.z = o.k * 0.2; }); };
  return Object.assign(g, { talere: t, inclina(k, durata = 0.8) { gsap.killTweensOf(o); gsap.to(o, { k, duration: durata, ease: 'elastic.out(1, .45)', onUpdate: pune }); } });
}
export const greutatea = (n) => { const r = 0.14 + n * 0.045, h = 0.16 + n * 0.08; return topeste(grup(cilindru(r, h, S.negru, [0, h / 2, 0], 'y', r * 0.88, 20), cilindru(0.05, 0.08, S.alama, [0, h + 0.04, 0], 'y', 0.05, 10), bila(0.07, S.alama, [0, h + 0.1, 0]), sir(n, (i) => bila(0.036, S.galben, [(i - (n - 1) / 2) * 0.1, h * 0.55, r * 0.95])))); };
// Sfoara cu steaguri dintre doi stâlpi; un steag are locul lui, `fanionLa(i)`.
const SFOARA = { l: 6.2, y: 3.1, z: 0 };
export const fanionLa = (i) => { const k = (i + 0.5) / FANIOANE.length, x = (k - 0.5) * SFOARA.l; return V(x, SFOARA.y - 0.75 * (1 - (2 * k - 1) ** 2), 0); };
export const fanion = (culoare) => { const s = new T.Shape(); s.moveTo(-0.27, 0); s.lineTo(0.27, 0); s.lineTo(0, -0.62); const o = corp(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), VAPSEA[culoare]); return o; };
export const SARBATOARE = V(LOC2.masa.x, 0, LOC2.masa.z - 1.4);
export function sfoara(lipsa = []) {
  const p = sir(FANIOANE.length + 1, (i) => { const k = i / FANIOANE.length; return V((k - 0.5) * SFOARA.l, SFOARA.y - 0.75 * (1 - (2 * k - 1) ** 2) + 0.01, 0); });
  const g = topeste(grup([-1, 1].map((k) => [cilindru(0.07, SFOARA.y + 0.2, S.scandura2, [(k * SFOARA.l) / 2, SFOARA.y / 2 + 0.1, 0], 'y', 0.06, 10), bila(0.12, S.galben, [(k * SFOARA.l) / 2, SFOARA.y + 0.26, 0])]), corp(new T.TubeGeometry(new T.CatmullRomCurve3(p), 30, 0.018, 5), S.toc), FANIOANE.map((c, i) => { if (lipsa.includes(i)) return []; const f = fanion(c); f.position.copy(fanionLa(i)); return f; })));
  g.position.copy(SARBATOARE);
  return g;
}
export const ladaCuMere = () => { const g = topeste(grup(lada(1.5), sir(10, (i) => mar(0.13, -0.56 + (i % 5) * 0.28, 0.42, i < 5 ? 0.17 : -0.17)))); g.position.set(LOC2.masa.x + 2, 0, LOC2.masa.z + 0.9); return g; };

// Marginea pământului nou: gardul din spate continuă, plus câteva tufe.
const margini = () => topeste(grup(sir(9, (i) => [cutie(0.12, 1.3, 0.12, S.toc, [28 + i * 2.5, 0.65, -14]), [0.5, 1].map((y) => cutie(2.5, 0.16, 0.05, S.toc, [29.25 + i * 2.5, y, -14]))]), [[15, -7.6, 0.5], [21, -7.9, 0.6], [27, -7.6, 0.45], [37.2, -2.4, 0.55], [36.4, 4.4, 0.45]].map(([x, z, r]) => [bila(r, S.frunze2, [x, r * 0.7, z], [1, 0.85, 1]), bila(r * 0.7, S.frunze2, [x + r * 0.7, r * 0.5, z + 0.1])])));

// `n` e numărul rundei de la 0: ce s-a făcut în runda 14 (n = 13) se vede de la n = 14.
export function curteaNoua(n) {
  const g = new T.Group(), pune = (o) => { g.add(o); return o; };
  if (n < 13) return g;
  g.parau = pune(paraul());
  if (n > 13) { g.pod = pune(podul()); pune(margini()); }
  if (n > 14) g.fantana = pune(fantana());
  if (n > 15) g.gradina = pune(gradina());
  if (n > 16) g.moara = pune(moara());
  if (n > 17) g.brutarie = pune(brutaria());
  if (n > 18) g.livada = pune(livada());
  if (n > 19) { pune(stupii()); pune(pajistea()); g.roi = pune(roiul()); g.miere = pune(mierea()); }
  if (n > 20) g.fan = pune(remorcaPlina());
  if (n > 22) { g.steaguri = pune(sfoara()); g.lada = pune(ladaCuMere()); g.cantar = pune(cantarul()); g.cantar.position.set(LOC2.masa.x, 0, LOC2.masa.z + 0.6); }
  return g;
}
