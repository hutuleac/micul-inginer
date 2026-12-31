// Jocul „Șantierul”, fără DOM: ce unghiuri poate face fiecare articulație, unde ajunge cupa, pozele de săpat și grămezile împinse.
import { BRAT, EXCAVATOR, GROAPA, zonaLibera } from './santier.js';

export const RUNDE = 9;
// Unghiurile articulațiilor, față de poza din model. La toate, tijele rămân în cămăși (test).
export const LIMITE = { brat: [-0.75, 0.62], cot: [-0.88, 0.48], cupa: [-0.45, 1.65] };
export const PARTI = Object.keys(LIMITE);
export const tine = (parte, u) => Math.max(LIMITE[parte][0], Math.min(LIMITE[parte][1], u));

const roteste = ([a, b], u) => [a * Math.cos(u) - b * Math.sin(u), a * Math.sin(u) + b * Math.cos(u)];
// Unde ajunge balamaua cupei, în metri de model: [înainte, în sus], de la axa cabinei.
export function balamaua({ brat, cot }) {
  const a = roteste(BRAT.cot, brat), b = roteste(BRAT.cupa, brat + cot);
  return [BRAT.umar[0] + a[0] + b[0], BRAT.umar[1] + a[1] + b[1]];
}
// Înclinarea cupei față de pământ: se schimbă și când se mișcă doar brațul.
export const inclinarea = ({ brat, cot, cupa }) => cupa - brat - cot;
// Cât de sus sunt dinții și cât de departe de cabină, în metri de scenă.
export const dintii = (j) => (balamaua(j)[1] - EXCAVATOR.cupa) * EXCAVATOR.marime;
export const departarea = (j) => balamaua(j)[0] * EXCAVATOR.marime;

// Pozele: sus, în așteptare; cupa înfiptă; trasă spre cabină; strânsă; deasupra camionului; golită.
export const SUS = { brat: 0.35, cot: 0.1, cupa: 0 }, STRANSA = 1.5, DESCHISA = -0.45;
export const CAMION = { x: -0.6, z: -5.7 }, LA_CAMION = { brat: 0.5, cot: 0.4, cupa: STRANSA }, TURA = 0.79;
// `adanc`: în groapă dinții intră în pământ; altfel trec prin grămada de deasupra lui.
export const sapa = (adanc) => ({ brat: adanc ? -0.12 : 0, cot: -0.7 });
// O articulație a ajuns: a trecut de cea mai mare parte a drumului ei, de la `de` la `la`.
export const ajuns = (u, de, la) => (u - de) / (la - de) > 0.82;

// Buldozerul: benzile pe care merge, unde stau grămezile și până unde le duce, la movila de la margine.
export const BENZI = [-1.6, 1.6], PORNIRE = -8.6, GRAMADA = -2.6, LAMA = 3.25, RAZA = 1.45, CAPAT = 5.2, MOVILA = 7;
// Lama împinge grămada din spate; ea nu se întoarce singură.
export const impinsa = (x, dozer) => Math.min(CAPAT, Math.max(x, dozer + LAMA + RAZA * 0.62));
export const OPRIRE = CAPAT - LAMA - RAZA * 0.62;

// Basculanta: vine cu spatele până la groapă; bena ridicată tot mai sus lasă pământul să curgă.
export const DEPARTE = 10.9, LANGA = 8.2, PLINA = 3, INCAP = 5;
// Cât a rămas în benă când e ridicată la `k` (0 = jos, 1 = sus): pământul pornește abia de la o treime.
export const ramas = (k) => Math.max(0, Math.min(1, 1 - (k - 0.3) / 0.65));
// Cu câte cupe pleacă: goală nu pleacă, cu puține mai încape, cu prea multe se varsă la hop.
export const incarcata = (cupe) => (cupe === 0 ? 'goala' : cupe < PLINA ? 'mai' : cupe === PLINA ? 'plina' : 'varsa');

// Betonul: trei fâșii de turnat peste piatră. Ce curge peste o fâșie plină trece în vecina cea mai goală, deci nimic nu se pierde.
export const FASII = [-2.05, 0, 2.05], TURE = 12;
export function toarna(nivele, z, cat) {
  const aproape = FASII.map((f, i) => ({ i, d: Math.abs(f - z) })).sort((a, b) => a.d - b.d).map((o) => o.i);
  let i = aproape[0];
  if (nivele[i] >= 1) i = nivele.indexOf(Math.min(...nivele));
  const noi = [...nivele];
  noi[i] = Math.min(1, noi[i] + cat);
  return noi;
}

// Șantierul liber: pământul se plimbă în cerc, groapă → camion → grămadă → groapă, deci nu se termină și nu se pierde.
// `CURTE`: pe unde merge buldozerul; `LOC_GRAMADA`: pe unde pot sta grămezile, ca lama să ajungă în spatele oricăreia.
export const CURTE = { x: [6.7, 15.8], z: [-2.9, 4.2] }, LOC_GRAMADA = { x: [5.1, 10.6], z: [-2.6, 2.9] }, LATIME = 2;
export const razaLui = (n) => 0.95 + 0.17 * n;
const intre = (v, [a, b]) => Math.max(a, Math.min(b, v));
// Încotro arată botul: `u` e rotirea buldozerului.
export const bot = (u) => ({ x: Math.cos(u), z: -Math.sin(u) });
// Unde ajunge o grămadă atinsă de lamă; null = nu se poate, deci buldozerul se oprește. `gol`: e loc în groapă.
export function impinge(g, { x, z, u }, gol) {
  const d = bot(u), f = (g.x - x) * d.x + (g.z - z) * d.z, l = (g.z - z) * d.x - (g.x - x) * d.z, vrea = LAMA + razaLui(g.n) * 0.62;
  if (Math.abs(l) > LATIME || f < -2.6 || f >= vrea) return g;
  // Pe lângă șenile, grămada se dă la o parte.
  if (f < 1.5) { const k = (l < 0 ? -1 : 1) * LATIME - l; return { ...g, x: intre(g.x - d.z * k, LOC_GRAMADA.x), z: intre(g.z + d.x * k, LOC_GRAMADA.z) }; }
  const la = { x: g.x + d.x * (vrea - f), z: g.z + d.z * (vrea - f) }, bun = { x: intre(la.x, [gol ? GROAPA.l / 2 : LOC_GRAMADA.x[0], LOC_GRAMADA.x[1]]), z: intre(la.z, LOC_GRAMADA.z) };
  return Math.hypot(la.x - bun.x, la.z - bun.z) > 0.3 ? null : { ...g, ...bun };
}
// O grămadă ajunsă la mal cade în zonele goale cele mai apropiate; ce nu încape rămâne grămadă.
export function cadeInGroapa(g, facut) {
  const noi = [...facut];
  let n = g.n;
  for (let i; n && (i = zonaLibera(g.x, g.z, noi.map((k) => 1 - k))) >= 0; n--) noi[i] = 0;
  return { facut: noi, n };
}
