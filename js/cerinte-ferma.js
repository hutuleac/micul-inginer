import { la, sageata, golul, deget } from './cerinte-bucati.js';
import { LINIE, SOARE } from './cerinte-bloc.js';

// Desenele jocului „Ferma noastră”: cerințele din balon și semnele rotunde de peste scenă, fiecare în jurul lui (0, 0).
const G = '#23404a', gros = (w, c = G) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"`;
export const PLANTA = {
  grau: `<path ${gros(6, '#b98a2c')} d="M0 44V-10"/>${[[0, -30], [-11, -16], [11, -16], [-11, 2], [11, 2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="12" transform="rotate(${x * 2} ${x} ${y})" fill="#f0bf3c" stroke="${G}" stroke-width="3"/>`).join('')}`,
  porumb: `<path fill="#ffd23a" ${LINIE} d="M0 -42Q20 -30 16 24H-16Q-20 -30 0 -42Z"/><path ${gros(2.5, '#c98f1c')} d="M-7 -28V20M7 -28V20M-14 -14H14M-16 0H16M-16 13H16"/><path fill="#5f9a35" ${LINIE} d="M0 44Q-32 30 -26 -10Q-10 6 0 30Q10 6 26 -10Q32 30 0 44Z"/>`,
  floare: `<path ${gros(7, '#5c9440')} d="M0 46V0"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse transform="translate(0 -10) rotate(${r}) translate(21 0)" rx="12" ry="8" fill="#ffce3a" stroke="${G}" stroke-width="3"/>`).join('')}<circle cy="-10" r="14" fill="#5b3a1e" ${LINIE}/>`,
};
// Aceeași plantă, încă necoaptă.
export const verde = (fel) => PLANTA[fel].replace(/#(b98a2c|f0bf3c|ffd23a|c98f1c|ffce3a|5b3a1e)/g, '#8fc46a');
const bob = (x, y, r, f, extra = '') => `<g transform="translate(${x} ${y}) rotate(${r})">${f}${extra}</g>`;
export const SAMANTA = {
  grau: [[-16, -14, 20], [14, -18, -25], [0, 8, 10], [-18, 24, -30], [20, 20, 40]].map((q) => bob(...q, `<ellipse rx="8" ry="14" fill="#e0a83c" stroke="${G}" stroke-width="3"/><path stroke="${G}" stroke-width="2" d="M0 -8V8"/>`)).join(''),
  porumb: [[-17, -14, 10], [15, -16, -15], [0, 12, 0], [-24, 22, 25], [24, 18, -20]].map((q) => bob(...q, `<path d="M-11 -10Q0 -16 11 -10Q12 6 0 15Q-12 6 -11 -10Z" fill="#ffc928" stroke="${G}" stroke-width="3"/>`)).join(''),
  floare: [[-17, -12, 15], [15, -16, -20], [2, 14, 5], [-24, 24, -25], [25, 20, 30]].map((q) => bob(...q, `<path d="M0 -17Q13 4 0 16Q-13 4 0 -17Z" fill="#fff" stroke="${G}" stroke-width="3"/><path stroke="${G}" stroke-width="3.5" d="M-4 -4V10M4 -4V10"/>`)).join(''),
};
export const GRAJD_MIC = `<path fill="#a93326" ${LINIE} d="M-42 40V-10H42V40Z"/><path fill="#cf4a34" ${LINIE} d="M-52 -8L0 -46L52 -8Z"/><path fill="#7a241b" stroke="#fff" stroke-width="4" d="M-15 40V8H15V40"/>`;
const SCHELET = `<path ${gros(8, '#9c6a37')} d="M-40 40V-8L0 -40L40 -8V40M-40 -8H40"/>`;
export const VACUTA = `<ellipse cx="-6" cy="4" rx="40" ry="24" fill="#f6f1e6" ${LINIE}/><path fill="#3a302b" d="M-32 -10Q-14 -20 -8 -4Q-18 12 -30 6ZM10 8Q24 2 26 16Q16 24 8 18Z"/><path ${gros(8)} d="M-32 24V42M-14 28V42M8 28V42M24 22V42"/><path fill="#f6f1e6" ${LINIE} d="M26 -30H54V-2Q40 10 26 -2Z"/><ellipse cx="40" cy="-1" rx="15" ry="9" fill="#eea39a" ${LINIE}/><circle cx="34" cy="-18" r="3.5"/><circle cx="47" cy="-18" r="3.5"/><path ${gros(5)} d="M28 -32L22 -42M52 -32L58 -42"/>`;
const usita = (l, h) => `<path fill="#a93326" stroke="#fff" stroke-width="4" d="M${-l / 2} 40V${40 - h}H${l / 2}V40Z"/>`;
const inel = (w, y) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="24" fill="#a9b3b7" ${LINIE}/>`, capac = (w, y) => `<path fill="#d8382a" ${LINIE} d="M${-w / 2} ${y}Q0 ${y - w * 0.7} ${w / 2} ${y}Z"/>`;
const scandura = (l) => `<path fill="#fff" ${LINIE} d="M${-l / 2} -14H${l / 2}V-2H${-l / 2}ZM${-l / 2} 10H${l / 2}V22H${-l / 2}Z"/>`, stalpul = '<path fill="#fff" stroke="#23404a" stroke-width="4" d="M-7 36V-28H7V36Z"/>';
const SERA = '<path fill="#c9ecfa" stroke="#23404a" stroke-width="4" d="M-46 36V-4Q0 -58 46 -4V36Z"/><path stroke="#23404a" stroke-width="3" d="M-16 36V-27M16 36V-27M-46 6H46"/>';
const ROSIE = `<path ${gros(6, '#5c9440')} d="M0 40V-26M0 6Q-18 0 -20 -14M0 -4Q18 -10 20 -24"/><circle cx="-20" cy="-6" r="11" fill="#d8382a" ${LINIE}/><circle cx="20" cy="-14" r="11" fill="#d8382a" ${LINIE}/><circle cy="-30" r="11" fill="#d8382a" ${LINIE}/>`;
export const TRACTOR = `<path fill="#3c8f3a" ${LINIE} d="M-44 12V-8H-34V-44H8V-12H48V16Z"/><path fill="#c9ecfa" ${LINIE} d="M-26 -36H0V-12H-26Z"/><path ${gros(6)} d="M30 -14V-34"/><circle cx="-24" cy="18" r="24" fill="#25292c"/><circle cx="-24" cy="18" r="11" fill="#eeb01c"/><circle cx="34" cy="26" r="15" fill="#25292c"/><circle cx="34" cy="26" r="7" fill="#eeb01c"/>`;
export const COMBINA = `<path fill="#cf3527" ${LINIE} d="M-50 14V-28H8V-44H34V0L48 14Z"/><path fill="#c9ecfa" ${LINIE} d="M12 -38H30V-8H12Z"/><g ${gros(5, '#eeb01c')}><circle cx="58" cy="20" r="15"/><path d="M43 20H73M58 5V35"/></g><circle cx="8" cy="22" r="19" fill="#25292c"/><circle cx="8" cy="22" r="9" fill="#eeb01c"/><circle cx="-34" cy="28" r="12" fill="#25292c"/>`;
const BRAZDE = '<path fill="#6d4527" stroke="#23404a" stroke-width="4" d="M-60 22L-44 -18H44L60 22Z"/><path stroke="#4a2d18" stroke-width="6" d="M-26 -14L-36 18M0 -14V18M26 -14L36 18"/>';
const sac = (d) => `<path fill="#d9caa6" ${LINIE} d="M-32 42Q-44 0 -20 -26L-26 -42H26L20 -26Q44 0 32 42Z"/>${la(0, 12, 0.62, d)}`;
const STROPI = (l) => l.map(([x, y]) => la(x, y, 0.9, '<path d="M0 -14Q11 0 0 10Q-11 0 0 -14Z" fill="#3fb2ff" stroke="#23404a" stroke-width="3"/>', 'balon-pic')).join('');
const ASPERSOR = `<path ${gros(8, '#7b8a90')} d="M0 38V-8M-16 40H16M-16 -10H16"/>`;
export const SILOZ = `${inel(56, 16)}${inel(48, -8)}${capac(48, -8)}`;
export const COTET = `<path fill="#eeb01c" ${LINIE} d="M-32 26V-10H32V26Z"/><path fill="#9c3a22" ${LINIE} d="M-42 -8L0 -40L42 -8Z"/><circle cx="0" cy="8" r="11" fill="#2b1c14"/><path ${gros(6, '#9c6a37')} d="M-24 28V42M24 28V42"/>`;
export const DESENE_FERMA = {
  'ferma-grajd': `${la(-150, 0, 0.8, SCHELET, 'balon-pleaca')}${la(-56, 0, 0.8, `<path fill="#cf4a34" ${LINIE} d="M-52 16L0 -22L52 16Z"/>`, 'balon-pleaca')}${sageata(20)}${la(112, 0, 1, GRAJD_MIC)}`,
  'ferma-usa': `${la(-120, 0, 1, VACUTA, 'balon-pleaca')}${sageata(-34)}${la(34, 0, 0.9, usita(38, 32))}${la(92, 0, 0.9, usita(20, 76))}${la(148, 0, 0.9, usita(42, 76))}`,
  'ferma-siloz': `${la(-160, 0, 0.8, inel(44, -12))}${la(-104, 0, 0.8, capac(44, 8))}${la(-44, 0, 0.8, inel(66, -12))}${sageata(20)}${golul(98, 28, 72, 24)}${golul(98, 2, 60, 24)}${golul(98, -24, 48, 24)}`,
  'ferma-gard': `${la(-150, -26, 0.8, scandura(34), 'balon-pleaca')}${la(-130, 22, 0.8, scandura(92), 'balon-pleaca')}${sageata(-46)}${la(20, 0, 1, stalpul)}${golul(68, 2, 70, 50)}${la(116, 0, 1, stalpul)}${la(170, 6, 0.6, VACUTA)}`,
  'ferma-husa': `${la(-140, 0, 1, SERA, 'balon-pleaca')}${sageata(-62)}${la(4, 4, 0.55, ROSIE)}${sageata(56)}${la(120, 0, 1, ROSIE, 'balon-sare')}`,
  'ferma-unealta': `${la(-150, 0, 0.9, TRACTOR)}${golul(-66, 10, 56, 48)}${sageata(-4)}${la(110, 0, 1.1, BRAZDE)}`,
  'ferma-condu': `${la(-96, -4, 0.9, TRACTOR, 'balon-pleaca')}${deget(-84, 18)}${sageata(-14)}${la(100, 0, 1.2, BRAZDE)}`,
  'ferma-samanta': `${la(-150, 0, 0.95, sac(SAMANTA.porumb))}${la(-66, 0, 0.95, sac(SAMANTA.grau))}${sageata(6)}${la(70, 0, 0.9, PLANTA.porumb, 'balon-sare')}${la(130, 0, 0.9, PLANTA.grau, 'balon-sare')}`,
  'ferma-apa': `${la(-136, 0, 1, ASPERSOR, 'balon-pleaca')}${STROPI([[-168, -22], [-104, -22], [-150, -38], [-122, -38]])}${sageata(-52)}${la(80, 6, 1.4, BRAZDE)}${STROPI([[24, -24], [80, -30], [136, -24]])}`,
  'ferma-copt': `${la(-136, 0, 0.95, COMBINA, 'balon-pleaca')}${sageata(-34)}${la(36, 0, 1, PLANTA.grau, 'balon-sare')}${la(120, 0, 0.8, SOARE)}`,
  'ferma-combina': `${la(-100, 0, 0.95, COMBINA, 'balon-pleaca')}${deget(-80, 20)}${sageata(2)}${la(66, 0, 0.95, PLANTA.grau)}${la(110, 0, 0.95, PLANTA.grau)}${la(154, 0, 0.95, PLANTA.grau)}`,
  'ferma-boabe': `${la(-140, 0, 0.95, SAMANTA.grau, 'balon-pleaca')}${sageata(-70)}${la(4, 0, 0.9, SERA)}${la(92, 0, 0.9, COTET)}${la(166, 0, 0.95, SILOZ)}`,
};

// ---- animalele, mâncarea, marfa ----
export const OITA = `${[[-24, -4], [-10, -16], [8, -16], [22, -4], [10, 8], [-10, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#f3ecdc" ${LINIE}/>`).join('')}<circle cy="-3" r="19" fill="#f3ecdc"/><path ${gros(8)} d="M-16 22V40M12 22V40"/><ellipse cx="34" cy="-8" rx="13" ry="16" fill="#38322f"/><circle cx="37" cy="-12" r="3.5" fill="#fff"/>`;
export const PORCUSOR = `<ellipse cx="-6" cy="2" rx="38" ry="27" fill="#f0a3a0" ${LINIE}/><path ${gros(8)} d="M-26 26V40M8 26V40"/><circle cx="28" cy="-6" r="21" fill="#f0a3a0" ${LINIE}/><path fill="#dd817f" ${LINIE} d="M16 -22L18 -38L30 -26Z"/><ellipse cx="42" cy="-3" rx="8" ry="10" fill="#dd817f" ${LINIE}/><circle cx="28" cy="-12" r="3.5"/>`;
export const GAINUSA = `<path fill="#c96f35" ${LINIE} d="M-40 -26Q-30 -4 -6 -8Q2 -40 22 -38Q38 -34 34 -14Q36 26 0 28Q-34 26 -40 -26Z"/><path fill="#d8332a" ${LINIE} d="M10 -36Q8 -50 18 -48Q24 -56 30 -46Q38 -44 32 -34Z"/><path fill="#f0a52a" ${LINIE} d="M36 -28L52 -21L36 -15Z"/><circle cx="26" cy="-26" r="3.5"/><path ${gros(5, '#d98a1c')} d="M-6 28V42M8 28V42"/>`;
export const IEPURAS = `<path fill="#b59a80" ${LINIE} d="M6 -14Q-6 -52 6 -52Q16 -50 16 -18ZM20 -18Q24 -54 34 -50Q42 -44 30 -14Z"/><ellipse cx="-8" cy="20" rx="30" ry="22" fill="#b59a80" ${LINIE}/><circle cx="20" cy="-4" r="20" fill="#b59a80" ${LINIE}/><circle cx="-38" cy="20" r="9" fill="#efe3d2" ${LINIE}/><circle cx="26" cy="-8" r="3.5"/><circle cx="38" cy="-1" r="4" fill="#eea39a"/>`;
const FAN = `<circle r="32" fill="#e2b85a" ${LINIE}/><path ${gros(4, '#a87a26')} d="M0 0Q10 -8 14 4Q8 20 -10 14Q-24 0 -10 -16Q12 -28 24 -6"/>`;
const MORCOV = `<path fill="#f28a2a" ${LINIE} d="M-14 -14Q0 -24 14 -14Q12 18 0 42Q-12 18 -14 -14Z"/><path ${gros(6, '#4f9a35')} d="M0 -18V-42M-2 -18L-14 -38M2 -18L14 -38"/>`;
const MAR = `<path fill="#d8332a" ${LINIE} d="M0 -14Q24 -28 32 -4Q34 32 6 34Q0 30 -6 34Q-34 32 -32 -4Q-24 -28 0 -14Z"/><path ${gros(5, '#7a4320')} d="M0 -14Q0 -28 8 -34"/>`;
export const GALEATA = `<path fill="#a9b3b7" ${LINIE} d="M-30 -18H30L22 34H-22Z"/><ellipse cy="-18" rx="30" ry="9" fill="#fff" ${LINIE}/><path ${gros(4)} d="M-30 -18Q0 -62 30 -18"/>`;
export const BIDON = `<path fill="#c3ccd0" ${LINIE} d="M-24 38V-8L-12 -24V-36H12V-24L24 -8V38Z"/><path fill="#fff" ${LINIE} d="M-24 4H24V22H-24Z"/>`;
export const OU = '<path fill="#fbf1dd" stroke="#23404a" stroke-width="4" d="M0 -22Q18 -8 16 8Q14 22 0 22Q-14 22 -16 8Q-18 -8 0 -22Z"/>';
export const COFRAJ = `${[-26, 0, 26].map((x) => la(x, -8, 0.72, OU)).join('')}<path fill="#9aa7ad" ${LINIE} d="M-42 0H42L36 30H-36Z"/>`;
export const DOVLEAC = `<ellipse cx="-17" cy="6" rx="18" ry="25" fill="#ee8424" ${LINIE}/><ellipse cx="17" cy="6" rx="18" ry="25" fill="#ee8424" ${LINIE}/><ellipse cy="6" rx="17" ry="27" fill="#f69a3a" ${LINIE}/><path ${gros(8, '#5c8a3a')} d="M0 -20Q0 -32 8 -36"/>`;
export const MARFA_MICA = { lapte: BIDON, oua: COFRAJ, dovleac: DOVLEAC };
const CAMION_F = `<path fill="#c98f4e" ${LINIE} d="M-60 -8H20V18H-60Z"/><path fill="#2b6fd0" ${LINIE} d="M22 18V-28H44L58 -4V18Z"/><circle cx="-36" cy="24" r="14" fill="#25292c"/><circle cx="38" cy="24" r="14" fill="#25292c"/>`;
const LUNA = `<path fill="#ffe08a" ${LINIE} d="M10 -30A32 32 0 1 0 28 16A26 26 0 0 1 10 -30Z"/>`;
const POM = `<path ${gros(12, '#7c5a3d')} d="M0 42V6"/><circle cy="-14" r="28" fill="#5c9440" ${LINIE}/>`;
export const DE_PUS_MIC = { vaca: VACUTA, oaie: OITA, porc: PORCUSOR, gaina: GAINUSA, iepure: IEPURAS, copac: POM, dovleac: DOVLEAC };
const CUIB = '<path fill="#c98f4e" stroke="#23404a" stroke-width="4" d="M-42 8Q0 -8 42 8Q34 34 0 34Q-34 34 -42 8Z"/>';
Object.assign(DESENE_FERMA, {
  'ferma-hrana': `${la(-160, 0, 0.7, FAN)}${la(-104, 0, 0.75, MORCOV, 'balon-pleaca')}${la(-50, 0, 0.7, MAR)}${sageata(4)}${la(72, 0, 0.75, VACUTA)}${la(148, 0, 0.75, GAINUSA)}`,
  'ferma-galeata': `${la(-130, 0, 1, GALEATA, 'balon-pleaca')}${sageata(-56)}${la(60, 0, 1.15, VACUTA)}${golul(4, 34, 34, 20)}${golul(60, 40, 34, 20)}${golul(116, 34, 34, 20)}`,
  'ferma-mulge': `${la(-110, 0, 1, VACUTA)}${deget(-104, 26)}${sageata(-14)}${STROPI([[36, -26], [36, -4]]).replaceAll('#3fb2ff', '#fff')}${la(96, 4, 1, GALEATA)}`,
  'ferma-oua': `${la(-120, -6, 0.95, GAINUSA, 'balon-sare')}${la(-120, 22, 0.9, CUIB)}${sageata(-36)}${la(20, 0, 0.9, OU, 'balon-pleaca')}${sageata(76)}${la(146, 0, 0.9, COFRAJ)}`,
  'ferma-piata': `${la(-150, 0, 0.75, BIDON)}${la(-96, 0, 0.75, DOVLEAC)}${la(-34, 0, 0.75, COFRAJ, 'balon-pleaca')}${sageata(30)}${la(122, 0, 1, CAMION_F)}`,
  'ferma-seara': `${la(-160, -6, 0.65, LUNA)}${la(-96, 0, 0.75, VACUTA, 'balon-pleaca')}${la(-24, 0, 0.75, GAINUSA, 'balon-pleaca')}${sageata(38)}${la(104, 0, 0.85, COTET)}${la(172, 0, 0.7, GRAJD_MIC)}`,
  'ferma-libera': `${la(-130, 0, 0.9, VACUTA, 'balon-pleaca')}${deget(-116, 18)}${sageata(-44)}${la(36, 0, 1, GRAJD_MIC)}${la(124, 0, 0.9, TRACTOR, 'balon-sare')}`,
});

// ---- pământul nou, rundele 14–23 ----
export const STROP_MARE = `<path fill="#3fb2ff" ${LINIE} d="M0 -38Q30 0 26 14A26 26 0 0 1 -26 14Q-30 0 0 -38Z"/><path ${gros(5, '#fff')} d="M-12 14Q-10 24 0 26"/>`;
const APA = '<path fill="#4aa9df" d="M-46 20Q-34 12 -23 20T0 20T23 20T46 20V44H-46Z"/>', MALURI = `<path fill="#8a6a48" ${LINIE} d="M-84 -2H-44L-36 44H-84ZM84 -2H44L36 44H84Z"/>`, PARAIAS = `${APA}${MALURI}`;
const barna = (l, h = 14) => `<rect x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="3" fill="#b9803f" ${LINIE}/>`;
const PODEA = `${PARAIAS}<rect x="-60" y="-16" width="120" height="14" rx="3" fill="#b9803f" ${LINIE}/>`;
const POMPA_D = `<path fill="#2f74b8" ${LINIE} d="M-14 42V-26H14V42ZM14 -16H38V-4H14Z"/><path ${gros(8, '#d8382a')} d="M0 -32L-40 -44"/>`, JGHEAB = `<path fill="#a59f90" ${LINIE} d="M-44 -8H44L36 32H-36Z"/><path fill="#4aa9df" d="M-36 -2H36L34 10H-34Z"/>`;
const TEAVA_D = `<path fill="none" stroke="#23404a" stroke-width="22" d="M-34 0H34"/><path fill="none" stroke="#d98a4a" stroke-width="14" d="M-34 0H34"/>`, COT_D = `<path fill="none" stroke="#23404a" stroke-width="22" d="M-22 -14H4Q16 -14 16 0V26"/><path fill="none" stroke="#d98a4a" stroke-width="14" d="M-22 -14H4Q16 -14 16 0V26"/>`;
const STAVILAR = `<path ${gros(9, '#9c6a37')} d="M-28 42V-34H28V42"/><path fill="#d8382a" ${LINIE} d="M-20 -4H20V38H-20Z"/><path ${gros(6, '#f0ece0')} d="M0 -8V-26M-12 -26H12"/>`;
const PLANTA_USCATA = `<path ${gros(6, '#a98a4a')} d="M0 42V10Q0 -14 26 -12"/><path fill="#c4a35c" ${LINIE} d="M22 -16Q44 -14 38 12Q22 4 22 -16ZM0 14Q-22 10 -26 28Q-8 34 0 14Z"/>`;
const PLANTA_VERDE = `<path ${gros(6, '#5c9440')} d="M0 42V-26"/><path fill="#6fae45" ${LINIE} d="M0 8Q-28 4 -30 -18Q-6 -18 0 8ZM0 -6Q28 -8 30 -30Q6 -32 0 -6Z"/>`;
const ARIPA_D = `<path ${gros(6, '#9c6a37')} d="M0 44V-44"/><path fill="#fbf6e8" ${LINIE} d="M3 -42H26V14H3Z"/>`, MOARA_D = `<path fill="#f1ead9" ${LINIE} d="M-22 44L-14 -18H14L22 44Z"/><path fill="#9c3a22" ${LINIE} d="M-18 -18L0 -40L18 -18Z"/>`, ARIPILE = `<path ${gros(6, '#9c6a37')} d="M-30 -48L30 12M30 -48L-30 12"/>`;
const roata = (r, n, c) => `${Array.from({ length: n }, (_, i) => `<rect x="-5" y="${-r - 7}" width="10" height="12" transform="rotate(${(i * 360) / n})" fill="${c}" stroke="${G}" stroke-width="3"/>`).join('')}<circle r="${r}" fill="${c}" ${LINIE}/><circle r="${r * 0.3}" fill="${G}"/>`;
const PAINE = `<path fill="#c98a45" ${LINIE} d="M-40 26Q-46 -22 0 -24Q46 -22 40 26Z"/><path ${gros(5, '#f6e9cf')} d="M-18 -8L-10 8M-2 -12L6 6M16 -8L24 8"/>`, CASTRON_D = `<path fill="#fffdf4" ${LINIE} d="M-32 -6Q-28 -30 0 -30Q28 -30 32 -6Z"/><path fill="#2b6fd0" ${LINIE} d="M-42 -8H42Q38 34 0 34Q-38 34 -42 -8Z"/>`;
const FOC_D = `<path fill="#ff7a1c" ${LINIE} d="M0 -42Q8 -18 24 -8Q34 30 0 36Q-34 30 -22 -4Q-12 -8 -10 -24Q-2 -24 0 -42Z"/><path fill="#ffd23a" d="M2 -8Q16 8 10 24Q0 32 -10 24Q-14 8 2 -8Z"/>`;
const CUPTOR = `<path fill="#b5573a" ${LINIE} d="M-52 40V6Q-48 -42 0 -42Q48 -42 52 6V40Z"/><path fill="#1d1410" d="M-34 30V8Q-30 -20 0 -20Q30 -20 34 8V30Z"/>`;
const POM_MERE = `<path ${gros(12, '#7c5a3d')} d="M0 44V6"/><circle cy="-14" r="30" fill="#5c9440" ${LINIE}/>${[[-14, -20], [10, -28], [14, -4], [-8, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#d8382a" stroke="${G}" stroke-width="2.5"/>`).join('')}`;
const SITA_D = (n, c) => `<rect x="-36" y="-22" width="72" height="44" rx="5" fill="${c}" ${LINIE}/>${n.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/>`).join('')}`;
const LADA_D = `<path fill="#c98f4e" ${LINIE} d="M-44 -14H44V34H-44Z"/><path ${gros(4, '#7c5a3d')} d="M-44 10H44"/>`;
const ALBINA = `<ellipse cx="-4" cy="-20" rx="12" ry="17" transform="rotate(-20 -4 -20)" fill="#e4f4fb" ${LINIE}/><ellipse rx="30" ry="19" cy="4" fill="#ffc928" ${LINIE}/><path stroke="${G}" stroke-width="8" d="M-10 -13V21M6 -14V22"/><circle cx="20" cy="0" r="4"/>`;
const FLOARE = `<path ${gros(6, '#5c9440')} d="M0 44V4"/>${[0, 60, 120, 180, 240, 300].map((r) => `<circle transform="rotate(${r} 0 -12) translate(0 -29)" r="11" fill="#ff8fb0" stroke="${G}" stroke-width="3"/>`).join('')}<circle cy="-12" r="10" fill="#ffce3a" ${LINIE}/>`;
const RAMA = `<rect x="-32" y="-22" width="64" height="48" fill="#f0a31c" stroke="#9c6a37" stroke-width="9"/><path ${gros(8, '#9c6a37')} d="M-44 -24H44"/>`, TAMBUR = `<circle r="40" fill="#c3ccd0" ${LINIE}/><circle r="5"/><path ${gros(4)} d="M-40 0H40M0 -40V40"/>`;
const BORCAN = `<path fill="#f0a31c" ${LINIE} d="M-22 38V-14Q-22 -22 -14 -24H14Q22 -22 22 -14V38Z"/><rect x="-19" y="-38" width="38" height="14" rx="3" fill="#d8382a" ${LINIE}/>`;
const BALOT_D = `<rect x="-26" y="-16" width="52" height="32" rx="4" fill="#e2b85a" ${LINIE}/><path ${gros(4, '#a87a26')} d="M-10 -16V16M10 -16V16"/>`, REMORCA_D = `<path fill="#9c6a37" ${LINIE} d="M-66 0H66V12H-66Z"/><circle cy="24" r="15" fill="#25292c"/><circle cy="24" r="6" fill="#d8382a"/>`;
const NOR_PLOAIE = `<path fill="#8fa6b2" ${LINIE} d="M-32 2A17 17 0 0 1 -22 -28A24 24 0 0 1 22 -26A15 15 0 0 1 30 2Z"/><path ${gros(6, '#3fb2ff')} d="M-18 14L-22 28M2 14L-2 28M20 14L16 28"/>`, PUISOR = `<circle cy="10" r="25" fill="#ffd84a" ${LINIE}/><circle cx="14" cy="-16" r="17" fill="#ffd84a" ${LINIE}/><path fill="#f0a52a" ${LINIE} d="M29 -20L43 -14L29 -8Z"/><circle cx="18" cy="-20" r="3.5"/>`;
const cantar = (u) => `<path ${gros(8, '#9c6a37')} d="M0 44V-30M-24 44H24"/><g transform="rotate(${u} 0 -30)"><path ${gros(7, '#e2b13c')} d="M-52 -30H52"/></g>${[-1, 1].map((k) => { const y = -30 + k * Math.sin((u * Math.PI) / 180) * 52; return `<path fill="#e2b13c" stroke="${G}" stroke-width="3" d="M${k * 52 - 22} ${y + 30}H${k * 52 + 22}Q${k * 52} ${y + 46} ${k * 52 - 22} ${y + 30}Z"/><path ${gros(2.5)} d="M${k * 52} ${y}L${k * 52 - 18} ${y + 30}M${k * 52} ${y}L${k * 52 + 18} ${y + 30}"/>`; }).join('')}`;
const steag = (c) => `<path fill="${c}" ${LINIE} d="M-20 -24H20L0 24Z"/>`, ZAVOR = `<path fill="#a93326" stroke="#fff" stroke-width="5" d="M-34 42V-40H34V42Z"/>`;
Object.assign(DESENE_FERMA, {
  'ferma-pod': `${la(-122, 0, 1, barna(76), 'balon-pleaca')}${sageata(-46)}${la(84, 0, 1, PARAIAS)}${golul(84, -10, 116, 18)}`,
  'ferma-stalp': `${la(-140, 0, 1, '<path fill="#7c5a3d" stroke="#23404a" stroke-width="4" d="M-9 -30H9V34H-9Z"/>', 'balon-pleaca')}${sageata(-86)}${la(56, 0, 1.1, PODEA)}${[24, 56, 88].map((x) => golul(x, 24, 20, 40)).join('')}`,
  'ferma-scanduri': `${la(-130, -14, 0.8, barna(70), 'balon-pleaca')}${la(-130, 14, 0.8, barna(70))}${sageata(-58)}${la(72, 0, 1, PODEA)}`,
  'ferma-trece': `${la(-104, -6, 0.9, TRACTOR, 'balon-pleaca')}${deget(-92, 18)}${sageata(-20)}${la(88, 0, 1, PODEA)}`,
  'ferma-tevi': `${la(-150, -20, 0.8, TEAVA_D, 'balon-pleaca')}${la(-146, 24, 0.8, COT_D)}${sageata(-84)}${la(-12, 0, 0.95, POMPA_D)}${golul(66, -10, 66, 22)}${la(140, 10, 0.9, JGHEAB)}`,
  'ferma-pompa': `${la(-90, 0, 1, POMPA_D, 'balon-pleaca')}${deget(-126, -26)}${sageata(-4)}${la(74, 0, 0.8, STROP_MARE, 'balon-sare')}${la(142, 4, 0.8, JGHEAB)}`,
  'ferma-dop': `${[[-164, 9], [-122, 15], [-70, 22]].map(([x, r]) => la(x, 0, 1, `<circle r="${r}" fill="#d8382a" ${LINIE}/><circle r="${r * 0.6}" fill="#9c6a37"/>`, 'balon-pleaca')).join('')}${sageata(-14)}${la(96, 0, 1.4, `${JGHEAB}<circle cy="14" r="10" fill="#1d1410"/><path ${gros(5, '#3fb2ff')} d="M0 18Q2 34 14 38"/>`)}`,
  'ferma-sapa': `${la(-110, -4, 0.9, TRACTOR, 'balon-pleaca')}${deget(-98, 18)}${sageata(-28)}${la(86, 0, 1.2, `<path fill="#6d4527" ${LINIE} d="M-70 -14H70V14H-70Z"/><path fill="#4aa9df" d="M-68 -6H20V6H-68Z"/>`)}`,
  'ferma-stavilar': `${la(-160, 0, 0.75, STAVILAR)}${la(-106, 0, 0.75, STAVILAR, 'balon-pleaca')}${la(-52, 0, 0.75, STAVILAR)}${sageata(-2)}${la(70, 0, 0.75, STROP_MARE)}${la(136, 0, 1, PLANTA_USCATA)}`,
  'ferma-aripa': `${la(-130, 0, 1, ARIPA_D, 'balon-pleaca')}${sageata(-66)}${la(60, 0, 1.1, `${MOARA_D}<circle cy="-18" r="6"/>`)}${golul(60, -44, 24, 40)}${golul(88, -14, 40, 24)}`,
  'ferma-roata': `${la(-160, 0, 1, roata(13, 8, '#f0c02c'))}${la(-110, 0, 1, roata(20, 11, '#2f74b8'), 'balon-pleaca')}${la(-46, 0, 1, roata(28, 15, '#d8382a'))}${sageata(12)}${la(66, 0, 1, roata(18, 10, '#a9b3b7'))}${golul(112, 0, 36, 46)}${la(158, 0, 1, roata(18, 10, '#a9b3b7'))}`,
  'ferma-macina': `${la(-150, 0, 0.9, sac(SAMANTA.grau), 'balon-pleaca')}${sageata(-84)}${la(4, 0, 1, `${MOARA_D}<g transform="translate(0 0)">${ARIPILE}</g>`)}${sageata(80)}${la(146, 0, 0.9, sac(''))}`,
  'ferma-aluat': `${la(-156, 0, 0.75, sac(PLANTA.grau), 'balon-pleaca')}${la(-96, 0, 0.75, STROP_MARE)}${la(-44, 0, 0.9, '<path fill="#e2402f" stroke="#23404a" stroke-width="4" d="M-16 -30H8V6H24V28H-16Z"/>')}${sageata(8)}${la(104, 0, 1.1, CASTRON_D)}`,
  'ferma-framanta': `${la(-56, 0, 1.1, CASTRON_D, 'balon-sare')}${deget(-46, -6)}${sageata(34)}${la(116, 0, 1.2, CASTRON_D)}`,
  'ferma-foc': `${la(-156, 0, 0.8, `<path fill="#7c5a3d" ${LINIE} d="M-34 -4H34V14H-34ZM-34 18H34V36H-34Z"/>`, 'balon-pleaca')}${la(-84, 4, 0.9, `<path fill="#8b8c88" ${LINIE} d="M-30 22Q-34 -14 -4 -20Q30 -20 30 22Z"/>`, 'balon-pleaca')}${sageata(-26)}${la(60, 0, 1, CUPTOR)}${la(150, 0, 0.9, FOC_D, 'balon-sare')}`,
  'ferma-coace': `${la(-130, 0, 0.9, PAINE.replace('#c98a45', '#f6e9cf').replace('#f6e9cf" stroke-width="5', '#c9b48a" stroke-width="5'), 'balon-pleaca')}${sageata(-64)}${la(62, 0, 1.45, CUPTOR)}${la(26, 22, 0.42, FOC_D)}${[52, 78, 104].map((x) => golul(x, 32, 20, 16)).join('')}`,
  'ferma-panza': `${la(-130, 0, 1, `<path fill="#fbf6e8" ${LINIE} d="M-44 20L-26 -16H44L28 20Z"/>`, 'balon-pleaca')}${sageata(-58)}${la(74, -10, 0.95, POM_MERE)}${[4, 74, 144].map((x) => golul(x, 40, 52, 14)).join('')}`,
  'ferma-scutura': `${la(-60, 0, 1.05, POM_MERE, 'balon-pleaca')}${deget(-52, 26)}${sageata(14)}${la(90, 0, 0.7, MAR, 'balon-sare')}${la(138, 10, 0.7, MAR, 'balon-sare')}`,
  'ferma-site': `${la(-150, 0, 0.85, SITA_D([[-18, -8, 5], [0, 6, 5], [18, -8, 5]], '#f0c02c'))}${la(-76, 0, 0.85, SITA_D([[0, 0, 16]], '#d8382a'), 'balon-pleaca')}${la(-2, 0, 0.85, SITA_D([[-14, 0, 10], [14, 0, 10]], '#2f74b8'))}${sageata(58)}${golul(134, 0, 84, 40)}`,
  'ferma-sorteaza': `${la(-150, 0, 0.4, MAR, 'balon-pleaca')}${la(-116, 0, 0.6, MAR, 'balon-pleaca')}${la(-68, 0, 0.8, MAR, 'balon-pleaca')}${sageata(-8)}${[56, 114, 172].map((x, i) => `${la(x, -10, 0.35 + i * 0.15, MAR)}${la(x, 18, 0.56, LADA_D)}`).join('')}`,
  'ferma-nectar': `${la(-120, 0, 1, ALBINA, 'balon-pleaca')}${sageata(-46)}${la(34, 0, 1, FLOARE, 'balon-sare')}${la(98, 0, 1, FLOARE.replaceAll('#ff8fb0', '#6fb7ff'))}`,
  'ferma-rama': `${la(-120, 0, 0.9, RAMA, 'balon-pleaca')}${sageata(-46)}${la(66, 0, 1.1, TAMBUR)}${la(98, 0, 0.32, RAMA)}${golul(66, -30, 28, 20)}${golul(34, 0, 28, 20)}${golul(66, 30, 28, 20)}`,
  'ferma-invarte': `${la(-70, 0, 1.1, TAMBUR, 'balon-sare')}<path class="balon-sageata" d="M-112 -20A48 48 0 0 1 -40 -38"/>${deget(-40, 10)}${sageata(20)}${la(100, 0, 0.8, STROP_MARE.replace('#3fb2ff', '#f0a31c'), 'balon-sare')}`,
  'ferma-borcane': `${la(-120, 0, 0.9, STROP_MARE.replace('#3fb2ff', '#f0a31c'))}${sageata(-60)}${la(20, 0, 0.95, BORCAN, 'balon-pleaca')}${la(76, 0, 0.95, BORCAN)}${la(132, 0, 0.95, BORCAN)}`,
  'ferma-fan': `${la(-110, -4, 0.9, TRACTOR, 'balon-pleaca')}${deget(-98, 18)}${sageata(-28)}${la(44, 12, 1, `<path fill="#e2b85a" ${LINIE} d="M-34 18Q-30 -14 0 -14Q30 -14 34 18Z"/>`)}${la(130, 6, 1.1, BALOT_D, 'balon-sare')}`,
  'ferma-baloti': `${la(-130, 0, 1, BALOT_D, 'balon-pleaca')}${sageata(-68)}${la(70, 14, 1.35, REMORCA_D)}${[8, 70, 132].map((x) => golul(x, -8, 44, 28)).join('')}`,
  'ferma-petic': `${la(-150, 0, 0.75, barna(50, 44), 'balon-pleaca')}${la(-92, 0, 0.75, `<path ${gros(4, '#7b8a90')} d="M-26 -26H26V26H-26ZM-9 -26V26M9 -26V26M-26 -9H26M-26 9H26"/>`, 'balon-pleaca')}${sageata(-34)}${la(48, 0, 0.95, `${GRAJD_MIC}<path fill="#17100c" d="M14 -30L30 -18L22 -12L8 -24Z"/>`)}${la(140, 0, 0.85, NOR_PLOAIE)}`,
  'ferma-pui-cauta': `${la(-150, -4, 0.8, NOR_PLOAIE)}${la(-62, 0, 0.85, PUISOR, 'balon-sare')}${deget(-52, 16)}${sageata(14)}${la(110, 0, 1, COTET)}`,
  'ferma-zavor': `${la(-140, -24, 0.8, barna(80), 'balon-pleaca')}${la(-140, 4, 0.8, `<path ${gros(7, '#7c5a3d')} d="M-40 2L-6 -4L40 2M2 -4L14 -16"/>`)}${la(-140, 28, 0.8, `<path ${gros(5, '#e0457b')} d="M-40 0Q-20 -10 0 0T40 0"/>`)}${sageata(-66)}${la(48, 0, 1, ZAVOR)}${golul(48, 0, 88, 18)}`,
  'ferma-cantar': `${la(-120, 0, 1, cantar(-14))}${sageata(-20)}${la(96, 0, 1, cantar(0), 'balon-sare')}`,
  'ferma-zece': `${la(-140, 0, 0.75, MAR, 'balon-pleaca')}${sageata(-84)}${la(10, 0, 1.05, LADA_D)}${[0, 1].map((r) => Array.from({ length: 5 }, (_, i) => `<circle cx="${82 + i * 22}" cy="${-11 + r * 22}" r="8.5" fill="#d8332a" stroke="${G}" stroke-width="3"/>`).join('')).join('')}`,
  'ferma-steag': `${la(-150, 0, 0.9, steag('#d8382a'), 'balon-pleaca')}${la(-104, 0, 0.9, steag('#f0c02c'), 'balon-pleaca')}${la(-58, 0, 0.9, steag('#2f74b8'), 'balon-pleaca')}${sageata(-8)}<path ${gros(4)} d="M24 -26Q100 -14 176 -26"/>${la(50, 2, 0.8, steag('#ff8fb0'))}${golul(100, 2, 38, 42)}${la(150, 2, 0.8, steag('#ff8fb0'))}`,
  'ferma-petrecere': `${la(-144, 4, 0.68, VACUTA, 'balon-sare')}${deget(-132, 18)}${la(-66, 4, 0.68, PORCUSOR, 'balon-sare')}${la(8, 4, 0.68, OITA, 'balon-sare')}${la(80, 4, 0.68, GAINUSA, 'balon-sare')}${la(148, 4, 0.68, IEPURAS, 'balon-sare')}`,
});
