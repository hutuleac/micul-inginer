// Desenele de peste cursele 3D: cauciucurile din boxe și circuitele de ales.
const LINIE = 'stroke="#23404a" stroke-linecap="round" stroke-linejoin="round"';
const FULG = '<path d="M0 -20V20M-17 -10L17 10M-17 10L17 -10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
const PICATURA = '<path d="M0 -20Q15 2 0 16Q-15 2 0 -20Z" fill="#fff"/>';
const SOARE = '<circle r="10" fill="#fff"/><path d="M0 -21V-16M0 16V21M-21 0H-16M16 0H21M-15 -15L-11 -11M11 11L15 15M-15 15L-11 11M11 -11L15 -15" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>';
const NOROI = '<path d="M-18 8Q-20 -8 -8 -8Q-4 -20 6 -12Q20 -12 17 4Q22 16 6 14Q-6 20 -18 8Z" fill="#fff"/>';
const PROFILE = {
  curse: ['#f28c1c', SOARE, '<path d="M-20 -62V62M20 -62V62" stroke="#39434a" stroke-width="4"/>'],
  ploaie: ['#2f7fc1', PICATURA, `<path d="M0 -64V64" stroke="#7d8a92" stroke-width="9"/>${[-48, -24, 0, 24, 48].map((y) => `<path d="M-46 ${y - 8}L-8 ${y + 8}M46 ${y - 8}L8 ${y + 8}" stroke="#7d8a92" stroke-width="7"/>`).join('')}`],
  iarna: ['#6bb7e0', FULG, [-52, -30, -8, 14, 36, 58].map((y) => `<path d="M-46 ${y}L-24 ${y - 12}L0 ${y}L24 ${y - 12}L46 ${y}" fill="none" stroke="#a9b7bf" stroke-width="7"/>`).join('')],
  noroi: ['#8d673f', NOROI, [-46, -16, 14, 44].map((y, i) => `<path d="M${i % 2 ? -44 : -14} ${y}H${i % 2 ? 14 : 44}" stroke="#5b666d" stroke-width="17"/>`).join('')],
};
// Cauciucul văzut din față, cu desenul lui și cu semnul vremii pentru care e făcut.
export const culoareaRotii = (fel) => PROFILE[fel][0];
export const ROATA = (fel) => { const [k, semn, d] = PROFILE[fel]; return `<g transform="translate(-22 0)"><rect x="-46" y="-68" width="92" height="136" rx="26" fill="#1c2327" ${LINIE} stroke-width="5"/>${d}</g><g transform="translate(46 -40) scale(1.05)"><circle r="31" fill="${k}" ${LINIE} stroke-width="4"/>${semn}</g>`; };

const LUME = {
  pajiste: ['#8fce62', '#5b6268', '<circle cx="-86" cy="-48" r="13" fill="#3f8f3a"/><circle cx="-70" cy="-54" r="10" fill="#5fae45"/>'],
  dealuri: ['#6fb84d', '#5b6268', '<path d="M-116 70Q-70 6 -26 70ZM10 70Q64 14 116 70Z" fill="#5aa03e"/>'],
  plaja: ['#f3dda4', '#7a7672', '<path d="M-116 -78H116V-42Q86 -54 58 -42T0 -42T-58 -42T-116 -42Z" fill="#3fb0d2"/>'],
  jucarii: ['#e0b077', '#ff7a1a', '<rect x="66" y="26" width="34" height="34" rx="5" fill="#2f7fc1"/><rect x="-104" y="30" width="28" height="28" rx="5" fill="#e2402f"/>'],
  oras: ['#2b3158', '#6d7396', '<path d="M-108 74V14H-78V74ZM-72 74V34H-48V74ZM76 74V4H106V74Z" fill="#4a4f86"/><path d="M-100 26h12M-100 42h12M84 18h14M84 36h14M-66 46h12" stroke="#ffe08a" stroke-width="7"/>'],
  santier: ['#b98a56', '#7b5533', '<path d="M-112 72Q-84 30 -54 72ZM60 72Q88 38 112 72Z" fill="#7b5733"/>'],
  zapada: ['#e6f0f7', '#9fb4c5', '<path d="M-90 66L-74 26L-58 66ZM70 66L88 20L106 66Z" fill="#2f6e48"/><path d="M-81 44L-74 26L-67 44ZM79 42L88 20L97 42Z" fill="#fff"/>'],
  canion: ['#e09a5c', '#7d5a4b', '<path d="M-112 72V30H-82V72ZM74 72V22H108V72Z" fill="#b9602f"/>'],
  spatiu: ['#23184f', '#6f5fe0', '<circle cx="-84" cy="-44" r="18" fill="#ff9a5c"/><ellipse cx="-84" cy="-44" rx="32" ry="7" fill="none" stroke="#ffc18a" stroke-width="5"/><circle cx="90" cy="40" r="3" fill="#fff"/><circle cx="66" cy="-58" r="3" fill="#fff"/><circle cx="-30" cy="60" r="3" fill="#fff"/>'],
};
export function PISTE(id, c) {
  const xs = c.v.map((q) => q.p[0]), zs = c.v.map((q) => q.p[2]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), k = Math.min(150 / (x1 - x0), 92 / (z1 - z0)), [fond, drum, alt] = LUME[id];
  const d = c.v.filter((_, i) => i % 4 === 0).map((q) => `${((q.p[0] - (x0 + x1) / 2) * k).toFixed(1)} ${((q.p[2] - (z0 + z1) / 2) * k).toFixed(1)}`).join('L');
  const bucla = c.v.findIndex((q) => q.bucla);
  return `<rect x="-118" y="-82" width="236" height="164" rx="26" fill="${fond}" stroke="#fff" stroke-width="7"/><g transform="scale(.94)">${alt}</g><path d="M${d}Z" fill="none" stroke="#fff" stroke-width="19" stroke-linejoin="round"/><path d="M${d}Z" fill="none" stroke="${drum}" stroke-width="13" stroke-linejoin="round"/>${bucla > 0 ? `<circle cx="${((c.v[bucla].p[0] - (x0 + x1) / 2) * k + 5).toFixed(0)}" cy="${((c.v[bucla].p[2] - (z0 + z1) / 2) * k - 12).toFixed(0)}" r="17" fill="none" stroke="${drum}" stroke-width="9"/>` : ''}`;
}

// Țelurile unei curse, mici, pentru rândul de sus și cerințe: cam 44 × 44, cu mijlocul în 0,0.
export const TEL = {
  pui: `<g stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="2" cy="7" rx="16" ry="13" fill="#ffd62e"/><circle cx="-6" cy="-9" r="10" fill="#ffe05a"/><path d="M-15 -10L-23 -7L-15 -4Z" fill="#ff8a1c"/><path d="M2 5Q10 14 15 4Z" fill="#ffc21a"/></g><circle cx="-8" cy="-11" r="2.4" fill="#23404a"/>`,
  inghetata: `<g stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 1H10L0 23Z" fill="#e0a45a"/><circle cy="-6" r="11" fill="#ff8fb3"/><circle cx="2" cy="-17" r="4" fill="#e2402f"/></g>`,
  rabla: `<g stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-22 8V-2H-12L-7 -12H8L13 -2H22V8Z" fill="#d9793a"/><circle cx="-12" cy="9" r="5.5" fill="#23404a"/><circle cx="12" cy="9" r="5.5" fill="#23404a"/><path d="M-4 -2L1 -7L4 -2" fill="none"/></g>`,
  inel: `<circle r="16" fill="none" stroke="#23404a" stroke-width="11"/><circle r="16" fill="none" stroke="#c77dff" stroke-width="6"/>`,
  tunel: `<path d="M-23 16V2A23 21 0 0 1 23 2V16Z" fill="#6fae48" stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-13 16V4A13 13 0 0 1 13 4V16Z" fill="#23404a"/><path d="M0 16V11M0 6V3" stroke="#ffe14a" stroke-width="3"/>`,
  salt: `<path d="M-22 16H4V0Z" fill="#ff8a1c" stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-6 -6Q8 -22 20 -4M20 -4L19 -14M20 -4L11 -7" fill="none" stroke="#2f9e58" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  rascruce: `<path d="M0 20V4M0 4Q0 -8 -14 -14M0 4Q0 -8 14 -14M-14 -14L-5 -17M-14 -14L-11 -5M14 -14L5 -17M14 -14L11 -5" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
};
