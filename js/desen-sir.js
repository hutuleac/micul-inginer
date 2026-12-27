// Piesele din „Continuă șirul”, rundele 13–26. Mijlocul în (0, 0), cam 100 × 100; turnurile, păpușile și păsările stau pe y = 0, rufele atârnă de acolo. Fără id-uri.
export const LINIE = 'stroke="#23404a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"', INC = '#23404a';
// [culoarea, lucirea, umbra]
const CULORI = { rosu: ['#e2402f', '#ff9d8f', '#b52c1e'], galben: ['#ffc42e', '#fff0b8', '#d99a10'], albastru: ['#2f7fc1', '#9fd0f5', '#1f5c92'], verde: ['#3fa860', '#a4e0b5', '#2a7a44'], mov: ['#8a5bb0', '#cfaee6', '#63398a'], roz: ['#f08cc0', '#ffd3e8', '#cc5f98'], portocaliu: ['#ef8a2c', '#ffd0a0', '#c06512'] };
const punct = (r, u) => `${(r * Math.sin(u)).toFixed(1)} ${(-r * Math.cos(u)).toFixed(1)}`;
const FORME = {
  stea: `M${Array.from({ length: 10 }, (_, i) => punct(i % 2 ? 23 : 47, (i * Math.PI) / 5)).join('L')}Z`,
  inima: 'M0 40C-16 27 -45 6 -45 -14C-45 -36 -15 -43 0 -19C15 -43 45 -36 45 -14C45 6 16 27 0 40Z',
  cerc: 'M-40 0A40 40 0 1 1 40 0A40 40 0 1 1 -40 0Z', patrat: 'M-36 -29Q-36 -36 -29 -36H29Q36 -36 36 -29V29Q36 36 29 36H-29Q-36 36 -36 29Z', romb: 'M0 -46L36 0L0 46L-36 0Z',
};
export const forma = (fel, c, s = 1, altele = LINIE) => `<path fill="${c}" ${altele} transform="scale(${s})" d="${FORME[fel]}"/>`;
export const ochi = (x, y, r = 4.5) => `<g fill="${INC}"><circle cx="${-x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}"/></g><g fill="#fff"><circle cx="${-x + r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}"/></g>`;
const zambet = (y, l = 8) => `<path fill="none" ${LINIE} d="M${-l} ${y}Q0 ${y + l} ${l} ${y}"/>`;
export const obraji = (x, y, r = 6) => `<g fill="#ff8f8f" opacity=".6"><circle cx="${-x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}"/></g>`;
// Gura deschisă, doar cât cântă: `.canta` e ascunsă, `.tace` se vede.
export const guri = (y, tace) => `<g class="tace">${tace}</g><g class="canta" visibility="hidden"><ellipse fill="#8f2333" ${LINIE} cy="${y + 4}" rx="10" ry="12"/><path fill="#ff8f8f" d="M-6 ${y + 11}Q0 ${y + 4} 6 ${y + 11}Q0 ${y + 16} -6 ${y + 11}Z"/></g>`;
const bot = (y, c = INC) => `<path fill="${c}" stroke="${INC}" stroke-width="2.5" stroke-linejoin="round" d="M-7 ${y}H7L0 ${y + 8}Z"/>`;

export const ANIMALE = {
  pisica: `<path fill="#ef8a2c" ${LINIE} d="M-44 -14L-42 -50L-18 -36Q0 -42 18 -36L42 -50L44 -14Q52 44 0 46Q-52 44 -44 -14Z"/><path fill="#ffd0a0" d="M-36 -26L-36 -40L-25 -32ZM36 -26L36 -40L25 -32Z"/><path stroke="#c06512" stroke-width="5" stroke-linecap="round" d="M0 -34V-20M-12 -31V-22M12 -31V-22"/><ellipse fill="#fff3e2" cy="21" rx="23" ry="17"/>${ochi(18, -4, 6)}${bot(8, '#ff7d8f')}${guri(22, '<path fill="none" stroke="#23404a" stroke-width="3" stroke-linecap="round" d="M0 16V20Q-6 28 -13 23M0 20Q6 28 13 23"/>')}<path stroke="#23404a" stroke-width="2.5" stroke-linecap="round" d="M-28 14L-50 9M-28 21L-50 24M28 14L50 9M28 21L50 24"/>`,
  urs: `<g fill="#8a5a36" ${LINIE}><circle cx="-33" cy="-32" r="16"/><circle cx="33" cy="-32" r="16"/><path d="M-46 4C-46 -56 46 -56 46 4C46 58 -46 58 -46 4Z"/></g><circle fill="#d9a878" cx="-33" cy="-32" r="7"/><circle fill="#d9a878" cx="33" cy="-32" r="7"/><ellipse fill="#e9c9a0" ${LINIE} cy="20" rx="23" ry="19"/>${ochi(18, -10, 6)}<ellipse fill="${INC}" cy="10" rx="9" ry="6.500"/>${guri(23, '<path fill="none" stroke="#23404a" stroke-width="3" stroke-linecap="round" d="M0 16V22M-10 22Q0 32 10 22"/>')}`,
  broasca: `<path fill="#5cb84a" ${LINIE} d="M-50 12Q-50 -22 -34 -26A17 17 0 0 1 -6 -32H6A17 17 0 0 1 34 -26Q50 -22 50 12Q46 46 0 46Q-46 46 -50 12Z"/><g fill="#fff" ${LINIE}><circle cx="-21" cy="-28" r="14"/><circle cx="21" cy="-28" r="14"/></g>${ochi(20, -27, 6.5)}<ellipse fill="#c8ecae" cy="32" rx="26" ry="10"/>${obraji(36, 10)}<path fill="none" stroke="#2a7a44" stroke-width="3" stroke-linecap="round" d="M-6 -4V-2M6 -4V-2"/>${guri(14, '<path fill="none" stroke="#23404a" stroke-width="3.5" stroke-linecap="round" d="M-27 10Q0 32 27 10"/>')}`,
};

const segment = (c, marime) => {
  const [baza, luce, umbra] = CULORI[c], mare = marime === 'mare', r = mare ? 46 : 27, y = 46 - r;
  return `<g fill="${INC}"><ellipse cx="${-r * 0.45}" cy="49" rx="${r * 0.24}" ry="8"/><ellipse cx="${r * 0.45}" cy="49" rx="${r * 0.24}" ry="8"/></g><circle fill="${baza}" ${LINIE} cy="${y}" r="${r}"/><path fill="none" stroke="${umbra}" stroke-width="${r * 0.13}" stroke-linecap="round" d="M${-r * 0.5} ${y + r * 0.62}Q0 ${y + r * 0.9} ${r * 0.5} ${y + r * 0.62}"/>${mare ? `<circle fill="${luce}" cx="-18" cy="${y - 8}" r="9"/><circle fill="${luce}" cx="14" cy="${y - 20}" r="6"/><circle fill="${luce}" cx="13" cy="${y + 10}" r="8"/>` : `<circle fill="${luce}" cx="-8" cy="${y - 8}" r="6"/>`}`;
};
const margea = (fel, c) => `${forma(fel, CULORI[c][0])}${forma(fel, 'none', 0.72, `stroke="${CULORI[c][1]}" stroke-width="4" opacity=".75"`)}<path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85" d="M-21 -12Q-20 -20 -12 -22"/>`;

// Turnul: câte un cub de fiecare etaj; etajul are mereu aceeași culoare.
export const CUB = 44;
const PE_ETAJ = [['rosu', 'cerc'], ['galben', 'stea'], ['albastru', 'inima'], ['verde', 'patrat'], ['mov', 'romb'], ['portocaliu', 'cerc']];
const turn = (n) => Array.from({ length: +n }, (_, k) => { const [c, f] = PE_ETAJ[k], y = -CUB * (k + 1); return `<g class="cub"><rect fill="${CULORI[c][0]}" ${LINIE} x="-46" y="${y}" width="92" height="${CUB}" rx="7"/><path stroke="${CULORI[c][1]}" stroke-width="4" stroke-linecap="round" d="M-36 ${y + 8}H-16"/><g transform="translate(0 ${y + CUB / 2})">${forma(f, '#fff6df', 0.34, '')}</g></g>`; }).join('');

// Păpușile care încap una în alta: 1 e cea mai mare. Jumătatea de sus (`.capac`) se ridică.
export const PAPUSI = [1, 0.82, 0.64, 0.48, 0.33];
const papusa = (n) => {
  const s = PAPUSI[n - 1], [c, luce, umbra] = CULORI[['rosu', 'albastru', 'galben', 'verde', 'mov'][n - 1]], [floare] = CULORI[['galben', 'roz', 'rosu', 'portocaliu', 'galben'][n - 1]];
  const l = `stroke="${INC}" stroke-width="${(3.5 / Math.sqrt(s)).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"`;
  return `<g transform="scale(${s})"><g class="poale"><path fill="${c}" ${l} d="M-86 -130C-104 -70 -84 -12 -56 0H56C84 -12 104 -70 86 -130Z"/>${[0, 72, 144, 216, 288].map((u) => `<circle fill="${floare}" ${l} cx="${(19 * Math.sin((u * Math.PI) / 180)).toFixed(1)}" cy="${(-66 - 19 * Math.cos((u * Math.PI) / 180)).toFixed(1)}" r="14"/>`).join('')}<circle fill="#fff6df" ${l} cy="-66" r="11"/></g><g class="capac"><path fill="${c}" ${l} d="M-86 -130C-78 -176 -66 -186 -66 -226A66 66 0 0 1 66 -226C66 -186 78 -176 86 -130Z"/><path fill="none" stroke="${luce}" stroke-width="7" stroke-linecap="round" d="M-70 -146Q0 -128 70 -146"/><circle fill="#ffe0c2" ${l} cy="-220" r="45"/><path fill="#7a4a2a" ${l} d="M-42 -234Q-30 -266 0 -265Q30 -266 42 -234Q18 -238 0 -254Q-18 -238 -42 -234Z"/>${ochi(17, -218, 6.5)}${obraji(27, -203, 8)}${zambet(-202, 10)}<path fill="${umbra}" ${l} d="M0 -166L-26 -180V-154ZM0 -166L26 -180V-154Z"/></g></g>`;
};

const racheta = (u) => `<g transform="rotate(${u})"><g class="foc" visibility="hidden"><path fill="#ffc42e" d="M-13 34Q0 96 13 34Z"/><path fill="#ff6a13" d="M-7 34Q0 68 7 34Z"/></g><path fill="#ff6a13" ${LINIE} d="M-9 32L-5 47L0 38L5 47L9 32Z"/><path style="fill:var(--racheta,#ffc42e)" ${LINIE} d="M-17 4L-34 36L-14 30ZM17 4L34 36L14 30Z"/><path fill="#f4f6f7" ${LINIE} d="M0 -50C27 -26 23 12 15 34H-15C-23 12 -27 -26 0 -50Z"/><path style="fill:var(--racheta,#e2402f)" ${LINIE} d="M0 -50Q16 -36 20 -19H-20Q-16 -36 0 -50Z"/><circle fill="#9fd0f5" ${LINIE} cy="0" r="10"/><path stroke="#b9c4c9" stroke-width="4" stroke-linecap="round" d="M-8 23H8"/></g>`;

const cabina = (c, animal) => `<path ${LINIE} d="M-34 -28V8M34 -28V8"/><g transform="translate(0 2) scale(.56)">${ANIMALE[animal]}</g><path fill="${CULORI[c][0]}" ${LINIE} d="M-44 10H44Q42 44 22 45H-22Q-42 44 -44 10Z"/><path stroke="${CULORI[c][1]}" stroke-width="5" stroke-linecap="round" d="M-33 21H33"/><path fill="${CULORI[c][0]}" ${LINIE} d="M-46 -26Q-40 -50 0 -51Q40 -50 46 -26Z"/><path fill="#fff6df" ${LINIE} d="M-15 -26Q-14 -46 0 -51Q14 -46 15 -26Z"/>`;

const CLESTI = `<g class="clesti" fill="#e9c9a0" ${LINIE}><rect x="-28" y="-10" width="9" height="24" rx="3"/><rect x="19" y="-10" width="9" height="24" rx="3"/></g>`;
const RUFE = {
  tricou: (c) => `<path fill="${c[0]}" ${LINIE} d="M-30 2Q0 20 30 2L52 22L39 44L30 38V106H-30V38L-39 44L-52 22Z"/>${`<g transform="translate(0 66)">${forma('stea', '#fff6df', 0.44)}</g>`}`,
  rochie: (c) => `<path fill="${c[0]}" ${LINIE} d="M-24 2Q0 26 24 2L30 42L50 108Q25 118 0 108Q-25 118 -50 108L-30 42Z"/><path stroke="#fff6df" stroke-width="8" d="M-29 42H29"/><g fill="#fff6df"><circle cx="-18" cy="66" r="6"/><circle cx="18" cy="66" r="6"/><circle cy="86" r="6"/><circle cx="-32" cy="94" r="6"/><circle cx="32" cy="94" r="6"/></g>`,
  pantaloni: (c) => `<path fill="${c[0]}" ${LINIE} d="M-34 2H34L42 112H8L0 46L-8 112H-42Z"/><path stroke="${c[2]}" stroke-width="7" d="M-33 14H33"/><path fill="none" stroke="${c[1]}" stroke-width="4" stroke-linecap="round" d="M-28 28Q-20 40 -12 28M28 28Q20 40 12 28M-38 100H-11M38 100H11"/>`,
  fes: (c) => `<g class="fes"><circle fill="#fff6df" ${LINIE} cy="6" r="13"/><path fill="${c[0]}" ${LINIE} d="M-40 64Q-40 14 0 14Q40 14 40 64Z"/><path fill="none" stroke="${c[1]}" stroke-width="7" d="M-37 44L-19 32L0 44L19 32L37 44"/><rect fill="#fff6df" ${LINIE} x="-46" y="60" width="92" height="24" rx="11"/></g>`,
};
const rufa = (fel, c) => `${RUFE[fel](CULORI[c])}${CLESTI}`;

const CORP = { stea: `<path ${LINIE} d="${FORME.stea}"/>`, rotund: `<ellipse ${LINIE} rx="44" ry="37"/>`, casa: `<path ${LINIE} d="M-30 -36H30L38 -14V38H-38V-14Z"/>` };
const lampion = (fel, c) => `<path class="ata" ${LINIE} d="M0 -84V-40"/><circle class="halou" fill="#ffe27a" r="66" opacity="0"/><g fill="${CULORI[c][0]}">${CORP[fel]}</g><g fill="none" stroke="${CULORI[c][2]}" stroke-width="3.500">${fel === 'rotund' ? '<path d="M0 -37V37M-24 -31Q-36 0 -24 31M24 -31Q36 0 24 31"/>' : fel === 'casa' ? '<path d="M-38 -14H38M-14 -14V38M14 -14V38"/>' : ''}</g><circle class="miez" fill="#fff0b8" r="${fel === 'stea' ? 11 : 13}"/><g fill="#7a4a2a" ${LINIE}><rect x="-13" y="${fel === 'stea' ? -52 : -44}" width="26" height="10" rx="4"/></g>${fel === 'stea' ? '' : `<path stroke="${CULORI[c][2]}" stroke-width="5" stroke-linecap="round" d="M-10 42V52M0 42V56M10 42V52"/>`}`;

const petic = (fel, c) => `<rect fill="${CULORI[c][0]}" ${LINIE} x="-62" y="-62" width="124" height="124" rx="9"/><rect fill="none" stroke="${CULORI[c][1]}" stroke-width="3.500" stroke-dasharray="9 7" x="-53" y="-53" width="106" height="106" rx="5"/>${forma(fel, '#fff6df', 0.86)}`;
const FRUCTE = {
  mar: `<path fill="none" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round" d="M0 -24Q0 -38 8 -46"/><path fill="#5cb84a" ${LINIE} d="M6 -34Q18 -54 36 -44Q26 -26 6 -34Z"/><path fill="#e2402f" ${LINIE} d="M0 -26C-16 -38 -44 -32 -44 2C-44 32 -20 48 0 40C20 48 44 32 44 2C44 -32 16 -38 0 -26Z"/><path fill="none" stroke="#ff9d8f" stroke-width="7" stroke-linecap="round" d="M-31 -2Q-30 -14 -20 -18"/>`,
  banana: `<path fill="#ffc42e" ${LINIE} d="M-30 -46Q-20 -50 -17 -42C-14 -8 8 14 40 16Q50 20 43 31C6 52 -46 18 -36 -34Z"/><path fill="none" stroke="#d99a10" stroke-width="4" stroke-linecap="round" d="M-27 -30Q-20 14 32 25"/><path fill="#7a4a2a" ${LINIE} d="M-37 -35L-30 -47Q-20 -51 -18 -42L-20 -33Z"/>`,
  strugure: `<path fill="none" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round" d="M0 -28V-46"/><path fill="#5cb84a" ${LINIE} d="M0 -34Q18 -54 34 -36Q20 -20 0 -34Z"/><g fill="#8a5bb0" ${LINIE}>${[[-25, -18], [0, -20], [25, -18], [-13, 3], [13, 3], [0, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15.500"/>`).join('')}</g><g fill="#cfaee6">${[[-30, -23], [-5, -25], [20, -23], [-18, -2], [8, -2], [-5, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,
};
const bomboana = (fel, c) => `<path fill="#7a4a2a" ${LINIE} d="M${Array.from({ length: 24 }, (_, i) => punct(i % 2 ? 50 : 58, (i * Math.PI) / 12)).join('L')}Z"/>${forma(fel, CULORI[c][0], 0.92)}<path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9" d="M-20 0L-10 -10L0 4L10 -10L20 0"/>`;

const picioare = '<path fill="none" stroke="#c06512" stroke-width="5" stroke-linecap="round" d="M-11 -8V0M11 -8V0"/>';
const PASARI = {
  vrabie: `${picioare}<path fill="#b52c1e" ${LINIE} d="M30 -34L58 -26L52 -12L26 -18Z"/><path fill="#e2402f" ${LINIE} d="M-36 -42C-36 -76 36 -76 36 -42C38 2 -38 2 -36 -42Z"/><path fill="#ffd0a0" d="M-22 -26C-20 -48 20 -48 22 -26C20 -6 -20 -6 -22 -26Z"/><path fill="#b52c1e" ${LINIE} d="M-6 -66Q-4 -84 6 -86Q4 -78 14 -78Q10 -70 6 -66Z"/>${ochi(14, -46, 5)}`,
  bufnita: `${picioare}<path fill="#8a5bb0" ${LINIE} d="M-38 -90L-20 -80Q0 -86 20 -80L38 -90Q46 -60 42 -36C38 2 -38 2 -42 -36Q-46 -60 -38 -90Z"/><path fill="#cfaee6" d="M-22 -22C-22 -40 22 -40 22 -22C20 -4 -20 -4 -22 -22Z"/><path fill="none" stroke="#8a5bb0" stroke-width="3" stroke-linecap="round" d="M-12 -24Q-8 -18 -4 -24Q0 -18 4 -24Q8 -18 12 -24M-6 -14Q0 -8 6 -14"/><g fill="#fff6df" ${LINIE}><circle cx="-17" cy="-58" r="16"/><circle cx="17" cy="-58" r="16"/></g>${ochi(15, -57, 7)}`,
  papagal: `${picioare}<path fill="#2f7fc1" ${LINIE} d="M22 -24L46 14L28 14L8 -8Z"/><path fill="#3fa860" ${LINIE} d="M-30 -62C-30 -104 32 -104 32 -62C36 -20 26 -6 0 -6C-26 -6 -34 -24 -30 -62Z"/><path fill="#ffc42e" ${LINIE} d="M10 -46Q36 -44 30 -16Q14 -14 8 -28Z"/><path fill="#ffc42e" ${LINIE} d="M-8 -92Q-16 -112 -4 -120Q-2 -108 4 -108Q10 -116 16 -112Q14 -98 8 -92Z"/><ellipse fill="#fff6df" cy="-66" rx="25" ry="15"/>${ochi(14, -67, 5.5)}`,
};
const CIOC = { vrabie: -38, bufnita: -44, papagal: -56 };
const pasare = (v) => `${PASARI[v]}<g class="tace"><path fill="#ffc42e" ${LINIE} d="M-9 ${CIOC[v]}H9L0 ${CIOC[v] + 14}Z"/></g><g class="canta" visibility="hidden"><path fill="#ffc42e" ${LINIE} d="M-11 ${CIOC[v]}L0 ${CIOC[v] - 11}L11 ${CIOC[v]}Z"/><path fill="#8f2333" ${LINIE} d="M-10 ${CIOC[v]}H10L0 ${CIOC[v] + 18}Z"/></g>`;

const DESENE = { segment, margea, turn, papusa, racheta, cabina, lampion, petic, bomboana };
// `v`: „fel” sau „fel:ceva:altceva”.
export function piesa(v) {
  const [fel, a, b] = v.split(':');
  return DESENE[fel]?.(a, b) ?? (RUFE[fel] ? rufa(fel, a) : ANIMALE[fel] ?? FRUCTE[fel] ?? (PASARI[fel] ? pasare(fel) : `<g data-lipsa="${v}"/>`));
}
