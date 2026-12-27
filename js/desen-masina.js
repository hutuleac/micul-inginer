// Butoanele desenate din „Mașina mea” și cerințele ei: semne ca la bordul unei mașini, fără cuvinte.
import { cutie } from './desen-alegeri.js';

const LINIE = 'fill="none" stroke="#23404a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
export const SEMNE = {
  far: `<path d="M4 -20C-26 -20 -26 20 4 20Z" fill="#ffd54a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M14 -16L32 -20M14 0H34M14 16L32 20"/>`,
  stanga: '<path d="M-34 0L-4 -27V-11H30V11H-4V27Z" fill="#ff9a1a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/>',
  dreapta: '<path d="M34 0L4 -27V-11H-30V11H4V27Z" fill="#ff9a1a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/>',
  sterge: `<path d="M-34 6Q0 -32 34 6L22 24Q0 4 -22 24Z" fill="#bfe3f5" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M0 24L18 -8"/><path fill="#2f7fe0" d="M-18 -34q7 9 0 13q-7 -4 0 -13M4 -40q7 9 0 13q-7 -4 0 -13"/>`,
  buson: '<path d="M-22 26V-20Q-22 -26 -16 -26H4Q10 -26 10 -20V26Z" fill="#d8322a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><rect x="-13" y="-17" width="14" height="12" rx="2" fill="#fff"/><path fill="none" stroke="#23404a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M10 2H18V16Q24 22 28 16V-8L18 -20"/>',
  claxon: `<path d="M-28 -8H-12L10 -24V24L-12 8H-28Z" fill="#ffd54a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M20 -12Q28 0 20 12"/>`,
  vopsea: `<g transform="translate(0 -4) scale(.72)">${cutie('#e2402f')}</g>`,
  schimba: `<path ${LINIE} d="M-24 -6A25 25 0 0 1 20 -16M24 6A25 25 0 0 1 -20 16"/><path fill="#23404a" d="M12 -4L30 -8L24 -28ZM-12 4L-30 8L-24 28Z"/>`,
};
export const semn = (fel, s = 1) => `<g transform="scale(${s})"><circle class="fata" r="40" fill="#fff" stroke="#23404a" stroke-width="5"/><g transform="scale(.82)">${SEMNE[fel]}</g></g>`;

// Indicatorul care vestește ce urmează: triunghi cu margine roșie, ca pe drum. `spre`: încotro face curba.
const N = 'fill="#23404a"', L = 'fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
const SEMNE_DRUM = {
  atentie: `<path ${N} d="M-8 -32H8L5 6H-5Z"/><circle cy="20" r="7" ${N}/>`,
  animale: `<path ${N} d="M-26 0Q-26 -10 -14 -10H12L20 -20L32 -14L30 -6L22 -4V22H15V8H-14V22H-21V4Z"/><path ${L} stroke-width="4" d="M-25 -6Q-32 0 -29 10"/>`,
  ocol: '<path fill="#f08a1c" d="M-20 22H20V15H12L4 -24H-4L-12 15H-20Z"/><path fill="#fff" d="M-6 -6H6L9 6H-9Z"/>',
  semafor: `<rect x="-13" y="-30" width="26" height="56" rx="8" ${N}/><circle cy="-19" r="7.5" fill="#ff3b2c"/><circle cy="-2" r="7.5" fill="#ffb31c"/><circle cy="15" r="7.5" fill="#35c35a"/>`,
  trecere: `<circle cx="0" cy="-24" r="8" ${N}/><path ${L} d="M0 -12V4L-9 20M0 4L10 20M-13 -2L0 -9L13 -1"/>`,
  tren: `<path ${N} d="M-28 16V-8H-6V-22H16V-8H24V16Z"/><circle cx="-17" cy="19" r="7" ${N}/><circle cx="2" cy="19" r="7" ${N}/><circle cx="18" cy="19" r="7" ${N}/><rect x="0" y="-16" width="10" height="9" fill="#fff"/><path ${L} stroke-width="6" d="M-20 -10V-20"/>`,
  prag: `<path ${N} d="M-34 20Q-24 20 -17 6Q0 -20 17 6Q24 20 34 20Z"/>`,
  groapa: `<path ${N} d="M-36 2H-20Q-15 22 0 22T20 2H36V12H27Q18 32 0 32T-27 12H-36Z"/>`,
  pietris: `<path ${L} stroke-width="6" d="M-30 22H30"/><g ${N}><circle cx="-16" cy="10" r="7"/><circle cx="3" cy="12" r="6"/><circle cx="19" cy="9" r="8"/><circle cx="-6" cy="-6" r="6"/><circle cx="10" cy="-12" r="5"/></g>`,
  curba: `<path ${L} stroke-width="10" d="M-10 24V6Q-10 -8 4 -10H12"/><path ${N} d="M10 -26L32 -10L10 6Z"/>`,
  deal: `<path ${N} d="M-36 22Q-18 20 -8 0Q0 -16 8 0Q18 20 36 22Z"/><path ${L} stroke-width="5" d="M-20 -8L-6 -24M20 -8L6 -24"/>`,
  pod: `<path ${L} stroke-width="8" d="M-32 0H32M-22 0V-13M0 0V-13M22 0V-13M-32 -13H32"/><path fill="none" stroke="#2f7fe0" stroke-width="6" stroke-linecap="round" d="M-26 20Q-19 12 -12 20T2 20T16 20T28 18"/>`,
  cuie: `<g ${N}><path d="M-26 -24L-8 -30L-6 -24L-14 -20L-6 16L-10 18L-20 -18L-27 -17Z"/><path d="M8 -28H26V-21H20L17 18H14L12 -21H8Z"/></g><path ${L} stroke-width="6" d="M-30 25H30"/>`,
  noroi: `<g fill="#7a5230" stroke="#23404a" stroke-width="4"><ellipse cy="18" rx="36" ry="11"/><path d="M-22 0Q-32 -10 -26 -18Q-16 -12 -22 0ZM24 0Q34 -10 28 -18Q18 -12 24 0ZM0 -4Q-9 -18 1 -30Q11 -18 0 -4Z"/></g>`,
  tunel: `<path ${N} d="M-32 24V2Q-32 -28 0 -28T32 2V24H19V4Q19 -14 0 -14T-19 4V24Z"/>`,
};
export const indicator = (fel, spre = 1) => `<path d="M0 -78L82 62Q84 72 74 72H-74Q-84 72 -82 62Z" fill="#fff" stroke="#d8322a" stroke-width="15" stroke-linejoin="round"/><g transform="translate(0 28)${fel === 'curba' && spre < 0 ? ' scale(-1 1)' : ''}">${SEMNE_DRUM[fel]}</g>`;

// Schimbătorul: P, R, N, D, ca la o mașină automată. Consolă cu ramă cromată, mâner din piele cu buton și burduf; litera treptei se aprinde.
export const PAS_TREAPTA = 74;
const PICTE = { P: '<rect x="-9" y="-9" width="18" height="18" rx="3" fill="currentColor"/>', R: '<path fill="currentColor" d="M-14 0L6 -12V12Z"/>', N: '<circle r="8" fill="none" stroke="currentColor" stroke-width="5"/>', D: '<path fill="currentColor" d="M14 0L-6 -12V12Z"/>' };
const degrade = (id, culori, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${culori.map((c, i) => `<stop offset="${i / (culori.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export function maneta(trepte) {
  const h = (trepte.length - 1) * PAS_TREAPTA;
  return `<defs>${degrade('crom', ['#f7fafb', '#8d989e', '#e4eaec', '#6d787e'], 1)}${degrade('consola', ['#343b3f', '#171b1d'])}${degrade('piele', ['#565e63', '#23282b', '#0f1213'])}</defs>
  <rect x="-50" y="-46" width="100" height="${h + 92}" rx="24" fill="url(#crom)"/><rect x="-45" y="-41" width="90" height="${h + 82}" rx="19" fill="url(#consola)"/>
  <rect x="2" y="-20" width="26" height="${h + 40}" rx="13" fill="#050607" stroke="url(#crom)" stroke-width="3"/>
  ${trepte.map((t, i) => `<g class="treapta" data-treapta="${t}" transform="translate(0 ${i * PAS_TREAPTA})" color="#aab4b8"><text x="-27" dy=".35em" text-anchor="middle" font-size="30" font-weight="800" font-family="system-ui" fill="currentColor">${t}</text><g transform="translate(15 0) scale(.62)">${PICTE[t]}</g></g>`).join('')}
  <g class="maneta-cap" pointer-events="none"><g transform="translate(15 0)"><ellipse cy="7" rx="30" ry="27" fill="#000" opacity=".35"/><ellipse cy="3" rx="27" ry="23" fill="#1c2022"/><ellipse cy="2" rx="21" ry="17" fill="none" stroke="#3b4347" stroke-width="3"/>
    <rect x="-27" y="-22" width="54" height="36" rx="16" fill="url(#piele)" stroke="url(#crom)" stroke-width="3.5"/><path fill="none" stroke="#8b969b" stroke-width="1.6" stroke-dasharray="3.5 3" d="M-17 6H17"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45" d="M-14 -15H10"/><rect x="-31" y="-11" width="9" height="15" rx="4" fill="url(#crom)"/></g></g>`;
}

export const MASINUTA = '<path d="M-70 14V-4Q-68 -14 -52 -16L-34 -40Q-30 -46 -20 -46H12Q20 -46 26 -40L44 -18Q68 -14 70 0V14Q70 20 62 20H-62Q-70 20 -70 14Z" fill="#ffcf00" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path d="M-36 -18L-22 -36H-6V-18ZM4 -18V-36H12L28 -18Z" fill="#bfe3f5" stroke="#23404a" stroke-width="4" stroke-linejoin="round"/><g fill="#2b3a40" stroke="#23404a" stroke-width="4"><circle cx="-38" cy="20" r="16"/><circle cx="38" cy="20" r="16"/></g><g fill="#cfd8db"><circle cx="-38" cy="20" r="7"/><circle cx="38" cy="20" r="7"/></g>';
export const MANETA_MICA = '<rect x="-24" y="-50" width="48" height="100" rx="22" fill="#1b2023"/><path stroke="#4b555a" stroke-width="8" stroke-linecap="round" d="M0 -26V26"/><path stroke="#ffd54a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11" d="M0 -22V8"/><circle cy="26" r="17" fill="#ffd54a" stroke="#fff" stroke-width="3"/><path fill="#23404a" d="M10 26L-5 17V35Z"/>';
export const OAIE = '<path stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M-24 14V38M-8 16V38M12 16V38M26 14V38"/><path d="M-40 0Q-50 -20 -30 -26Q-22 -44 -4 -34Q14 -46 24 -30Q44 -28 38 -8Q46 12 26 16Q12 28 -4 18Q-24 28 -32 14Q-46 14 -40 0Z" fill="#fff" stroke="#23404a" stroke-width="5" stroke-linejoin="round"/><rect x="32" y="-30" width="32" height="28" rx="12" fill="#23404a"/><circle cx="52" cy="-18" r="4" fill="#fff"/>';
