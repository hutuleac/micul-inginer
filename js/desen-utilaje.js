// Utilajele, văzute din lateral: pentru cardul de acasă și pentru cerințe. Fără id-uri.
const LINIE = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round"', GALBEN = '#f0b429', APRINS = '#e2572f';
const senila = (x, l) => `<rect x="${x}" y="22" width="${l}" height="24" rx="12" fill="#3a4246" ${LINIE}/>${[0.18, 0.5, 0.82].map((k) => `<circle cx="${x + l * k}" cy="34" r="6" fill="#aab4b8"/>`).join('')}`;
// `parte`: articulația de care se trage acum, colorată altfel; `plina`: cupa are pământ.
export function excavatorul(parte, plina = false) {
  const c = (id) => (id === parte ? APRINS : GALBEN);
  return `${senila(-92, 84)}<path fill="${GALBEN}" ${LINIE} d="M-88 20V-10H-50V-38H-22V20Z"/><path fill="#8ed0ef" ${LINIE} d="M-44 -31H-28V-8H-44Z"/>
    <path fill="${c('brat')}" ${LINIE} d="M-26 6L4 -58L16 -62L62 -42L58 -30L16 -44L-12 10Z"/><path fill="${c('cot')}" ${LINIE} d="M54 -46L66 -44L78 12L66 14Z"/>
    ${plina ? '<path fill="#7d5638" d="M46 14Q58 -6 80 12Z"/>' : ''}<path fill="${parte === 'cupa' ? APRINS : '#4d5459'}" ${LINIE} d="M82 10L44 14Q42 40 66 42L74 34Q84 26 82 10Z"/>`;
}
const LAMA = `<path fill="#aab4b8" ${LINIE} d="M54 -14Q40 14 58 44H68Q56 14 66 -14Z"/>`;
// Lama e jos sau, cu `sus`, ridicată.
export const buldozerul = (sus = false, aprins = false) => `<path fill="none" stroke="#23404a" stroke-width="9" d="M0 30L52 ${sus ? 4 : 24}"/>${senila(-70, 104)}<path fill="${GALBEN}" ${LINIE} d="M-62 20V-8H-52V-46H-8V-14H34V20Z"/><path fill="#8ed0ef" ${LINIE} d="M-44 -38H-16V-12H-44Z"/><g transform="translate(0 ${sus ? -26 : 0})">${aprins ? LAMA.replace('#aab4b8', APRINS) : LAMA}</g>`;
export const GRAMADA = `<path fill="#8a6446" ${LINIE} d="M-44 44Q-30 -2 0 -4Q30 -2 44 44Z"/>`;
