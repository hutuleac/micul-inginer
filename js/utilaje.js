// Jocul „Șantierul”, fără DOM: ce unghiuri poate face fiecare articulație, unde ajunge cupa, pozele de săpat și grămezile împinse.
import { BRAT, EXCAVATOR } from './santier.js';

export const RUNDE = 5;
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

// Buldozerul: benzile pe care merge, unde stau grămezile și unde cad în groapă.
export const BENZI = [-1.6, 1.6], PORNIRE = -10.4, GRAMADA = -4.4, LAMA = 3.25, RAZA = 1.45, CAPAT = 2;
// Lama împinge grămada din spate; ea nu se întoarce singură.
export const impinsa = (x, dozer) => Math.min(CAPAT, Math.max(x, dozer + LAMA + RAZA * 0.62));
// Cât din groapă a umplut o grămadă ajunsă la `x`.
export const umplut = (x) => Math.max(0, Math.min(1, (x - 0.1) / (CAPAT - 0.1)));
export const OPRIRE = CAPAT - LAMA - RAZA * 0.62;
