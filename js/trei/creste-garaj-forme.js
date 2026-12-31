// Garajul și mașina familiei: doar formele. Originea garajului e în prag, jos, la mijlocul ușii; el se întinde spre −x.
import { T, S, grup, cutie, cilindru, corp, bila, sir, topeste, suprafata } from './santier.js';
import { bara } from './macara.js';
import { teava } from './unelte.js';
import { geamul } from './casa-straturi.js';
import { culoareaCasei } from './casa-haina.js';
import { masina } from './masini.js';
import { GARAJ, GARAJE, MASINA, USA_G, PIESE_USA, PARCARE, peSina, panoul } from '../creste.js';

const { a: LAT } = GARAJ, Z = LAT / 2 + 0.08, { l: L0, h: H0 } = GARAJE.bun;
// Scheletul de lemn: stâlpi, grinzi și câte o proptea pe fiecare parte.
export function schelet({ l, h }) {
  const n = Math.max(1, Math.round(l / 1.7)), g = 0.16, st = (x, z) => cutie(g, h, g, S.scandura, [x, h / 2, z]);
  return topeste(grup([-1, 1].map((k) => [sir(n + 1, (i) => st(-g / 2 - (i * (l - g)) / n, k * Z)), cutie(l, g, g, S.scandura2, [-l / 2, h - g / 2, k * Z]), cutie(l, 0.1, g, S.scandura2, [-l / 2, 0.05, k * Z]), bara([-l + g, 0.1, k * Z], [-l + g + (l - g) / n, h - g, k * Z], 0.09, S.scandura2)]),
    [0, 1].map((k) => cutie(g, k ? g : 0.24, 2 * Z, S.scandura2, [k ? -l + g / 2 : -g / 2, h - (k ? g / 2 : 0.12), 0])), cutie(g, 0.1, 2 * Z, S.scandura2, [-l + g / 2, 0.05, 0])));
}
const tencuit = () => { const m = S.tencuiala.clone(); m.color.set(culoareaCasei()); return m; };
// Peretele lung, cu geam; originea e la mijloc, jos.
export function lateral() {
  const m = tencuit(), l = L0 + 0.1, h = H0, [gl, gh, gy] = [1.5, 0.9, 1.35], d = 0.14, c = (a, b, y0, y1) => cutie(b - a, y1 - y0, d, m, [(a + b) / 2, (y0 + y1) / 2, 0]), o = geamul(gl, gh);
  o.position.y = gy;
  return grup(topeste(grup(c(-l / 2, -gl / 2, 0, h), c(gl / 2, l / 2, 0, h), c(-gl / 2, gl / 2, 0, gy), c(-gl / 2, gl / 2, gy + gh, h), cutie(l + 0.02, 0.3, d + 0.04, S.piatra2, [0, 0.15, 0]))), o);
}
export const spatele = () => { const m = tencuit(); return grup(topeste(grup(cutie(0.14, H0, 2 * Z + 0.3, m, [0, H0 / 2, 0]), cutie(0.18, 0.3, 2 * Z + 0.34, S.piatra2, [0, 0.15, 0])))); };
// Acoperișul în două ape, cu coama în lungul garajului. Originea e la baza lui.
export function acoperisGaraj() {
  const l = L0 + 0.7, z = Z + 0.42, u = 0.95, p = Math.atan(u / z), lung = Math.hypot(u, z), m = tencuit(), x = L0 / 2 + 0.02, dublu = Object.assign(m, { side: 2 }), b = Z + 0.07;
  return grup(topeste(grup([-1, 1].map((k) => [cutie(l, 0.09, lung + 0.06, S.scandura, [0, u / 2 - 0.02, (k * z) / 2], [k * p, 0, 0]),
    sir(6, (i) => cutie(l + 0.1, 0.07, lung / 6 + 0.09, i % 2 ? S.tigla : S.tigla2, [0, u - ((i + 0.5) * u) / 6 + 0.07, (k * (i + 0.5) * z) / 6], [k * (p + 0.09), 0, 0]))]),
  cilindru(0.12, l + 0.1, S.tigla, [0, u + 0.09, 0], 'x', 0.12, 12),
  [-1, 1].map((k) => suprafata({ puncte: [[k * x, 0, -b], [k * x, 0, b], [k * x, u * (b / z), 0]], fete: [0, 1, 2] }, dublu)))));
}
// Unde vine fiecare parte, față de prag.
export const PARTI = { lateral: [-L0 / 2, 0, Z + 0.08], departe: [-L0 / 2, 0, -Z - 0.08], spate: [-L0 - 0.02, 0, 0], acoperis: [-L0 / 2, H0, 0] };
export const placaGarajului = () => { const o = topeste(grup(cutie(6.6, 0.08, 3.7, S.beton, [GARAJ.x - 3.25, 0.04, GARAJ.z]), cutie(15, 0.05, 2.5, S.piatra2, [GARAJ.x + 7.4, 0.026, GARAJ.z]))); return o; };
export function garajulGata(cuUsa) {
  const la = (o, p) => { o.position.set(...p); return o; }, aproape = la(lateral(), PARTI.lateral), g = grup(schelet(GARAJE.bun), aproape, la(lateral(), PARTI.departe), la(spatele(), PARTI.spate), la(acoperisGaraj(), PARTI.acoperis));
  g.position.set(GARAJ.x, 0.08, GARAJ.z);
  if (cuUsa) { g.usa = usaGaraj(); g.usa.are(PIESE_USA); g.usa.deschide(0); g.add(g.usa); }
  // Peretele dinspre noi coboară, ca să se vadă înăuntru; la sfârșit se ridică la loc.
  return Object.assign(g, { aproape, arata(da, durata = 0.8) { if (da) aproape.visible = true; gsap.to(aproape.position, { y: da ? 0 : -3.3, duration: durata, ease: 'power2.inOut', onComplete: () => { aproape.visible = da; } }); } });
}
// Priza mașinii, pe aripa din față, spre noi.
export const PRIZA_M = [1.2, 1, 0.93];
// ---- mașina ---- Botul spre +x. `la(x)` o mută și învârte roțile; `bagaje` sar separat.
export function masinaFamiliei(fel = 'bronco') {
  const m = masina(fel), roti = [], sus = MASINA.h - 0.5, s = -MASINA.spate;
  m.traverse((o) => { if (o.userData.roata) roti.push(o); });
  const valiza = (l, h, a, mat, x, z) => [cutie(l, h, a, mat, [x, h / 2 + 0.06, z]), [-1, 1].map((k) => cutie(0.05, h + 0.02, a + 0.02, S.galben, [x + k * l * 0.28, h / 2 + 0.06, z])), cutie(0.2, 0.05, 0.05, S.negru, [x, h + 0.08, z])];
  const bagaje = topeste(grup([-1, 1].map((k) => cutie(1.75, 0.05, 0.06, S.negru, [s + 0.86, 0.02, k * 0.55])), valiza(0.8, 0.4, 0.62, S.maro, s + 0.42, -0.3), valiza(0.62, 0.32, 0.5, S.rosu, s + 0.35, 0.35), valiza(0.66, 0.3, 1, S.usa2, s + 1.25, 0)));
  bagaje.position.y = sus;
  const o = grup(m, bagaje); let x = null, z = 0;
  o.add(cilindru(0.13, 0.05, S.negru, PRIZA_M, 'z', 0.13, 20), cilindru(0.08, 0.06, S.toc, PRIZA_M, 'z', 0.08, 16));
  return Object.assign(o, { bagaje, corpul: m, cadru() { const u = o.rotation.y, d = x === null ? 0 : (o.position.x - x) * Math.cos(u) - (o.position.z - z) * Math.sin(u); x = o.position.x; z = o.position.z; roti.forEach((r) => { r.rotation.z -= d / r.userData.roata; }); } });
}

export const CUTIE = new T.Vector3(7.62, 1.35, 7.05);
export const stecherul = () => topeste(grup(cilindru(0.13, 0.3, S.negru, [0, 0, 0.08], 'z', 0.15, 16), cilindru(0.1, 0.06, S.usa2, [0, 0, 0.25], 'z', 0.1, 16), [-1, 1].map((k) => cilindru(0.025, 0.12, S.tabla, [k * 0.05, 0, -0.11], 'z', 0.025, 8))));
// Cutia de încărcat și cauciucul care oprește mașina, pe peretele din spate.
export function dinGaraj() {
  const lampa = new T.MeshStandardMaterial({ color: '#3a4a44', emissive: '#45e06a', emissiveIntensity: 0 }), g = grup(topeste(grup(cutie(0.22, 0.7, 0.5, S.toc, [CUTIE.x, CUTIE.y, CUTIE.z]), cilindru(0.09, 0.06, S.negru, [CUTIE.x + 0.12, CUTIE.y - 0.2, CUTIE.z], 'x', 0.09, 14), corp(new T.TorusGeometry(0.28, 0.1, 10, 24), S.negru, [7.56, 0.75, GARAJ.z - 0.2], [0, Math.PI / 2, 0]))), cutie(0.03, 0.12, 0.3, lampa, [CUTIE.x + 0.12, CUTIE.y + 0.18, CUTIE.z]));
  return Object.assign(g, { aprinde(k) { lampa.emissiveIntensity = 1.8 * k; } });
}
// Mașina lăsată la încărcat după runda 6, cu cablul pus.
export function masinaParcata() {
  const m = masinaFamiliei(), c = dinGaraj(), s = stecherul(), x = PARCARE.loc + PRIZA_M[0], y = 0.05 + PRIZA_M[1], z = GARAJ.z + PRIZA_M[2] + 0.12;
  m.position.set(PARCARE.loc, 0.05, GARAJ.z); s.position.set(x, y, z); c.aprinde(1);
  const fir = teava([[CUTIE.x + 0.12, CUTIE.y - 0.3, CUTIE.z], [CUTIE.x + 0.9, 0.35, CUTIE.z + 0.12], [x - 0.9, 0.35, z + 0.4], [x, y, z + 0.3]], 0.045, S.portocaliu, 30, 8);
  // `leaga(da)`: cablul e pus sau scos.
  return Object.assign(grup(m, c, s, fir), { masina: m, leaga(da) { s.visible = fir.visible = da; c.aprinde(da ? 1 : 0); } });
}

// ---- ușa ---- `deschide(k)`: 0 = închisă, 1 = sub tavan. Șina, rolele și motorul se văd abia montate (`are`).
const FATA_USA = 2.76, ZS = 1.47, SINA = 28;
export const sina = () => { const fir = (z) => { const c = new T.CatmullRomCurve3(sir(SINA + 1, (i) => { const p = peSina((i * (USA_G.sus + USA_G.lung - 0.3)) / SINA); return new T.Vector3(p.x, p.y, z); })); return corp(new T.TubeGeometry(c, 60, 0.065, 8), S.tabla); }; return topeste(grup([-1, 1].map((k) => fir(k * ZS)), cutie(0.07, 0.07, 2 * ZS, S.tabla, [USA_G.x - USA_G.lung + 0.35, USA_G.sus, 0]))); };
export const rola = () => grup(cilindru(0.1, 0.09, S.galben, [0, 0, 0], 'z', 0.1, 16), cilindru(0.035, 0.24, S.negru, [0, 0, 0], 'z', 0.035, 8));
// Motorul stă sus, pe peretele din spate, unde nu-l acoperă streașina, și trage ușa cu un lanț, pe bara lui.
export function motorul(scurt) {
  const bec = new T.MeshStandardMaterial({ color: '#fff3c4', roughness: 0.4, emissive: '#ffd860', emissiveIntensity: 0 });
  return Object.assign(grup(topeste(grup(cutie(0.5, 0.5, 0.8, S.usa2, [-4.8, 2.2, 0]), cilindru(0.16, 0.1, S.rosu, [-4.8, 2.2, 0.44], 'z', 0.16, 18), scurt ? cutie(0.8, 0.12, 0.14, S.negru, [-4.2, 2.3, 0]) : [cutie(0.1, 0.4, 0.12, S.negru, [-4.7, 2.6, 0]), cutie(4.5, 0.06, 0.1, S.negru, [-2.45, 2.76, 0])])), bila(0.12, bec, [-4.5, 2.05, 0.2])), { bec(k) { bec.emissiveIntensity = 2.2 * k; } });
}
export function usaGaraj(are = PIESE_USA) {
  const P = sir(USA_G.panouri, (i) => { const role = grup([-1, 1].map((k) => { const o = rola(); o.position.set(0, 0, k * ZS); return o; })), o = grup(topeste(grup(cutie(0.07, USA_G.pas - 0.02, FATA_USA, S.usaPanou), sir(3, (j) => cutie(0.03, USA_G.pas - 0.2, FATA_USA / 3 - 0.2, S.usa, [0.04, 0, ((j - 1) * FATA_USA) / 3])), i ? [] : cutie(0.06, 0.05, 0.5, S.tabla, [0.08, 0, 0]))), role); return Object.assign(o, { role }); });
  const parti = { sina: sina(), motor: motorul() }, foaie = grup(P), g = grup(foaie, parti.sina, parti.motor);
  return Object.assign(g, { foaie, motor: parti.motor, panouri: P,
    are(l) { parti.sina.visible = l.includes('sina'); parti.motor.visible = l.includes('motor'); P.forEach((p) => { p.role.visible = l.includes('role'); }); },
    deschide(k) { P.forEach((p, i) => { const q = panoul(i, k); p.position.set(q.x, q.y, 0); p.rotation.z = q.u; p.role.rotation.z = -k * 14; }); } });
}
// Telecomanda: un singur buton mare. Originea e la mijlocul ei.
export function telecomanda() {
  const lampa = new T.MeshStandardMaterial({ color: '#7a1c14', emissive: '#ff3a20', emissiveIntensity: 0 }), buton = cilindru(0.34, 0.16, S.frunze2, [0, -0.12, 0.2], 'z', 0.34, 28);
  const o = grup(topeste(grup(corp(new T.RoundedBoxGeometry(1.05, 1.6, 0.3, 3, 0.12), S.negru), cilindru(0.42, 0.04, S.toc, [0, -0.12, 0.16], 'z', 0.42, 28), cilindru(0.03, 0.4, S.tabla, [0.35, 0.95, 0], 'y', 0.03, 8))), buton, bila(0.08, lampa, [0, 0.55, 0.16]));
  return Object.assign(o, { apasa() { gsap.fromTo(buton.position, { z: 0.2 }, { z: 0.12, duration: 0.1, repeat: 1, yoyo: true }); gsap.fromTo(lampa, { emissiveIntensity: 3 }, { emissiveIntensity: 0, duration: 0.7 }); } });
}
