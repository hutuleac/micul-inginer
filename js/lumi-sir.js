// Lumile din „Continuă șirul”, rundele 13–26: unde stau piesele și cine se uită la ele.
// `fundal` stă pe loc; `spate` și `fata` se mișcă odată cu piesele (#mobil); `peste` e deasupra tuturor.
// `mare`, `jos`: mărimea și locul piesei pe cartonaș; `gol`: [lățime, înălțime, mijloc] pentru conturul locului liber, mereu același, ca să nu arate răspunsul.
import { LINIE, ANIMALE, piesa, ochi, guri, obraji, forma } from './desen-sir.js';
import { ROATA, SFOARA, curba } from './sir.js';

const plan = (c, y0, y1 = 3000) => `<rect fill="${c}" x="-2000" y="${y0}" width="7000" height="${y1 - y0}"/>`;
const deal = (c, x, y, l, h) => `<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${l}" ry="${h}"/>`;
const nor = (x, y, s = 1) => `<g fill="#fff" opacity=".85" transform="translate(${x} ${y}) scale(${s})"><circle r="24"/><circle cx="30" cy="-12" r="30"/><circle cx="64" cy="0" r="24"/><rect x="-8" y="4" width="80" height="20" rx="10"/></g>`;
const floare = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="#2a7a44" stroke-width="5" stroke-linecap="round" d="M0 0V-30"/><g fill="${c}" stroke="#23404a" stroke-width="2.5">${[0, 72, 144, 216, 288].map((u) => `<circle cx="${(11 * Math.sin((u * Math.PI) / 180)).toFixed(1)}" cy="${(-38 - 11 * Math.cos((u * Math.PI) / 180)).toFixed(1)}" r="8"/>`).join('')}</g><circle fill="#ffc42e" cy="-38" r="6.500"/></g>`;
const CAMP = `${plan('#bfe3f5', -1500, 480)}${nor(180, 120)}${nor(880, 95, 1.2)}${deal('#a9d99a', 200, 500, 480, 130)}${deal('#9ccf8c', 940, 510, 560, 160)}`, IARBA = plan('#86c474', 478);
const gazda = (x, y, s, desen) => `<g transform="translate(${x} ${y}) scale(${s})"><g id="gazda">${desen}</g></g>`;
const scandura = (y, h = 26) => `${plan('#c99b6b', y, y + h)}${plan('#a87a4c', y + h - 7, y + h)}`;

const OMIDA = `<path fill="none" ${LINIE} stroke-width="6" d="M-16 -46Q-22 -78 -40 -82M16 -46Q22 -78 40 -82"/><circle fill="#e2402f" ${LINIE} cx="-41" cy="-83" r="9"/><circle fill="#e2402f" ${LINIE} cx="41" cy="-83" r="9"/><circle fill="#7fce5e" ${LINIE} r="56"/>${ochi(20, -10, 8)}${obraji(34, 12, 9)}${guri(14, `<path fill="none" ${LINIE} d="M-15 14Q0 32 15 14"/>`)}`;
// Trunchiul e sub cap, mai îngust: colierul se așază pe el.
const PISICA_MARE = `<path fill="none" stroke="#23404a" stroke-width="31" stroke-linecap="round" d="M95 285Q190 270 160 190"/><path fill="none" stroke="#ef8a2c" stroke-width="24" stroke-linecap="round" d="M95 285Q190 270 160 190"/><path fill="#ef8a2c" ${LINIE} d="M-62 50C-120 140 -130 250 -104 308H104C130 250 120 140 62 50Z"/><path fill="#fff3e2" d="M-36 100C-70 170 -66 260 -50 304H50C66 260 70 170 36 100Z"/><g fill="#fff3e2" ${LINIE}><ellipse cx="-48" cy="302" rx="34" ry="17"/><ellipse cx="48" cy="302" rx="34" ry="17"/></g><g transform="scale(2)">${ANIMALE.pisica}</g>`;
const BROASCA = `<path fill="#5cb84a" ${LINIE} d="M-44 -4Q-60 -30 -34 -40H34Q60 -30 44 -4Q50 0 30 0H-30Q-50 0 -44 -4Z"/><g transform="translate(0 -56) scale(.86)">${ANIMALE.broasca}</g>`;
const HIPO = `<g fill="#8f9fc4" ${LINIE}><circle cx="-34" cy="-46" r="13"/><circle cx="34" cy="-46" r="13"/><path d="M-42 -10Q-44 -56 0 -56Q44 -56 42 -10Z"/></g>${ochi(17, -30, 6)}<g class="tace"><path fill="#a9b7d8" ${LINIE} d="M-56 12Q-56 -16 0 -16Q56 -16 56 12Q56 44 0 44Q-56 44 -56 12Z"/><path fill="none" ${LINIE} d="M-32 18Q0 36 32 18"/></g><g class="canta" visibility="hidden"><path fill="#a9b7d8" ${LINIE} d="M-56 20Q-56 -16 0 -16Q56 -16 56 20Q56 76 0 76Q-56 76 -56 20Z"/><path fill="#8f2333" ${LINIE} d="M-42 22Q0 2 42 22Q46 66 0 66Q-46 66 -42 22Z"/><path fill="#ff8f8f" d="M-26 56Q0 34 26 56Q0 70 -26 56Z"/><path fill="#fff" ${LINIE} d="M-26 17V29H-14V13ZM26 17V29H14V13Z"/></g><g fill="#23404a"><ellipse cx="-14" cy="-4" rx="5" ry="4"/><ellipse cx="14" cy="-4" rx="5" ry="4"/></g>`;
const ARIPA = `<path fill="#c9a6e8" ${LINIE} stroke-width="5" d="M8 -20C60 -232 372 -262 366 -104C362 6 190 26 8 14Z"/><path fill="#f8bcd9" ${LINIE} stroke-width="5" d="M8 8C150 22 306 6 288 104C266 214 60 206 8 46Z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" d="M52 -92C110 -196 320 -220 336 -122"/>`;
const stalp = (x, y0, y1) => `<path stroke="#23404a" stroke-width="19" stroke-linecap="round" d="M${x} ${y0}V${y1}"/><path stroke="#a87a4c" stroke-width="12" stroke-linecap="round" d="M${x} ${y0}V${y1}"/>`;
const cutie = (altele) => `<rect ${LINIE} stroke-width="5" x="346" y="76" width="440" height="440" rx="34" ${altele}/>`;
const PERDEA = (x0, semn) => `<g class="perdea" data-semn="${semn}"><rect fill="#b52c1e" x="${x0}" y="-1500" width="2567" height="1986"/>${Array.from({ length: 18 }, (_, i) => `<rect fill="#e2402f" x="${(semn > 0 ? 566 : 566 - 18 * 70) + i * 70 + 10}" y="-1500" width="42" height="1986"/>`).join('')}<path stroke="#ffc42e" stroke-width="12" d="M${x0} 480h2567"/></g>`;

const CASE = [[-520, 270], [-290, 320], [-60, 250], [170, 330], [390, 270], [640, 340], [860, 260], [1080, 330], [1310, 260], [1540, 320]];

export const LUMI = {
  omida: {
    fundal: `${CAMP}${IARBA}${floare(60, 540, '#fff')}${floare(1090, 540, '#f08cc0')}`, mare: 1.35, jos: -2, gol: [94, 100, 0], hopa: 'boing',
    spate: `<path stroke="#23404a" stroke-width="31" stroke-linecap="round" d="M104 436H998"/><path stroke="#7fce5e" stroke-width="24" stroke-linecap="round" d="M104 436H998"/><path stroke="#2a7a44" stroke-width="4" stroke-dasharray="3 14" d="M130 436H998"/>`, fata: gazda(100, 410, 1, OMIDA),
  },
  colier: {
    fundal: `${plan('#fbe3c8', -1500)}${Array.from({ length: 24 }, (_, i) => `<path stroke="#f6d3ad" stroke-width="26" d="M${-330 + i * 80} -500V520"/>`).join('')}${plan('#b9875a', 512)}${plan('#8f6238', 512, 524)}${gazda(566, 212, 1, PISICA_MARE)}`, mare: 1.35, jos: 0, gol: [98, 98, 0], hopa: 'hihi',
    spate: `<path fill="none" stroke="#23404a" stroke-width="7" d="M${Array.from({ length: 41 }, (_, i) => curba(-1 + i / 20)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}"/>`,
    fata: `<g class="tine" transform="translate(126 134) scale(.72)">${piesa('vrabie')}</g><g class="tine" transform="translate(1006 134) scale(.72)">${piesa('papagal')}</g>`,
  },
  turnuri: {
    fundal: `${CAMP}${plan('#86c474', 496)}<ellipse fill="#7fd0f5" ${LINIE} cx="1036" cy="520" rx="92" ry="22"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M985 520h34M1040 527h40"/>`, mare: 0.55, jos: 73, gol: [98, 98, -50], hopa: 'lemn',
    spate: '', fata: gazda(92, 500, 0.95, BROASCA),
  },
  fluture: {
    fundal: `${CAMP}${IARBA}${[[70, '#f08cc0'], [180, '#fff'], [940, '#fff'], [1070, '#e2402f']].map(([x, c]) => floare(x, 545, c, 1.3)).join('')}`, mare: 1.4, jos: 0, gol: [92, 92, 0], hopa: 'hihi',
    spate: `<g transform="translate(566 292)">${ARIPA}<g transform="scale(-1 1)">${ARIPA}</g></g>`,
    fata: `<g id="trup" transform="translate(566 292)"><path fill="none" ${LINIE} stroke-width="5" d="M-8 -90Q-20 -140 -48 -146M8 -90Q20 -140 48 -146"/><circle fill="#ffc42e" ${LINIE} cx="-50" cy="-147" r="8"/><circle fill="#ffc42e" ${LINIE} cx="50" cy="-147" r="8"/><path fill="#7a4a2a" ${LINIE} d="M-17 -60H17Q26 60 0 136Q-26 60 -17 -60Z"/><path stroke="#ffc42e" stroke-width="7" d="M-19 -20H19M-18 18H18M-14 56H14"/><circle fill="#a87a4c" ${LINIE} cy="-74" r="29"/>${ochi(11, -78, 5)}${obraji(17, -65, 5)}<path fill="none" ${LINIE} d="M-8 -64Q0 -55 8 -64"/></g>`,
  },
  rachete: {
    fundal: `${plan('#5a74cc', -1500)}${Array.from({ length: 110 }, (_, i) => `<circle fill="#fff6df" cx="${(i * 967) % 2300 - 580}" cy="${(i * i * 37 + i * 91) % 780 - 300}" r="${1.5 + (i % 3)}"/>`).join('')}<circle fill="#ef8a2c" ${LINIE} cx="930" cy="130" r="46"/><path fill="none" stroke="#23404a" stroke-width="16" stroke-linecap="round" d="M890 124C830 160 860 176 930 152C1000 128 1036 98 970 104"/><path fill="none" stroke="#ffd0a0" stroke-width="9" stroke-linecap="round" d="M890 124C830 160 860 176 930 152C1000 128 1036 98 970 104"/><circle fill="#7fd0f5" ${LINIE} cx="180" cy="118" r="30"/><path fill="#5cb84a" d="M160 104q16 -14 26 0t-8 18zM184 128q14 -8 20 0q-6 14 -16 14z"/>${plan('#b9bfd6', 500)}${[[90, 535, 44], [480, 525, 30], [760, 538, 40], [1060, 526, 34]].map(([x, y, r]) => `<ellipse fill="#9aa2bf" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.28}"/>`).join('')}`,
    spate: '', fata: '', mare: 1.4, jos: 0, gol: [102, 102, 0], hopa: 'fas',
  },
  papusi: {
    fundal: `${plan('#cfe6dc', -1500)}${Array.from({ length: 144 }, (_, i) => `<circle fill="#bbd9cc" cx="${-620 + (i % 24) * 100 + (Math.floor(i / 24) % 2) * 50}" cy="${-160 + Math.floor(i / 24) * 115}" r="9"/>`).join('')}${scandura(498)}${plan('#b4d2c5', 524)}`,
    spate: '', fata: '', mare: 0.52, jos: 74, gol: [104, 130, -68], hopa: 'hihi',
  },
  roata: {
    fundal: `${CAMP}${plan('#86c474', 516)}<path stroke="#23404a" stroke-width="22" stroke-linecap="round" d="M${ROATA.x} ${ROATA.y}L454 534M${ROATA.x} ${ROATA.y}L678 534"/><path stroke="#5f8fc4" stroke-width="14" stroke-linecap="round" d="M${ROATA.x} ${ROATA.y}L454 534M${ROATA.x} ${ROATA.y}L678 534"/>`,
    spate: `<g transform="translate(${ROATA.x} ${ROATA.y})"><g id="spite"><circle fill="none" stroke="#23404a" stroke-width="17" r="${ROATA.r}"/><circle fill="none" stroke="#f4f6f7" stroke-width="10" r="${ROATA.r}"/><circle fill="none" stroke="#23404a" stroke-width="5" r="104"/>${Array.from({ length: 9 }, (_, i) => `<path stroke="#23404a" stroke-width="5" transform="rotate(${i * 40})" d="M0 0V${-ROATA.r}"/>`).join('')}<circle fill="#ffc42e" ${LINIE} r="44"/>${forma('stea', '#e2402f', 0.6)}</g></g>`, fata: '', mare: 1.35, jos: 2, gol: [100, 104, -2], hopa: 'scartie',
  },
  rufe: {
    fundal: `${CAMP}${IARBA}${stalp(566, 150, 470)}<path fill="#c99b6b" ${LINIE} d="M510 470H622V535H510Z"/><path stroke="#a87a4c" stroke-width="5" d="M512 492H620M512 513H620"/>${gazda(566, 434, 0.85, `<path fill="#ef8a2c" ${LINIE} d="M-40 44Q-46 10 0 8Q46 10 40 44Z"/><g transform="translate(0 -20)">${ANIMALE.pisica}</g>`)}`,
    spate: `${stalp(62, 150, 500)}${stalp(1070, 150, 500)}<path fill="none" stroke="#fff" stroke-width="6" d="M62 186H1070"/><path fill="none" stroke="#23404a" stroke-width="2" d="M62 190H1070"/>`, fata: '', mare: 1.18, jos: -58, gol: [100, 122, 56], hopa: 'fas',
  },
  lampioane: {
    fundal: `${plan('#f9b27c', -1500, 200)}${plan('#fcc78e', 200, 340)}${plan('#ffdda8', 340)}${CASE.map(([x, h], i) => [x, h, i % 2 ? '#a0668a' : '#b0718a']).map(([x, h, c]) => `<path fill="${c}" d="M${x} 520V${530 - h * 0.62}l95 -52l95 52V520Z"/><g fill="#7f4f72"><rect x="${x + 38}" y="${570 - h * 0.62}" width="34" height="40" rx="5"/><rect x="${x + 116}" y="${570 - h * 0.62}" width="34" height="40" rx="5"/></g>`).join('')}${plan('#6f9a68', 500)}<g id="intuneric" opacity="0">${plan('#1c2350', -1500)}${Array.from({ length: 80 }, (_, i) => `<circle fill="#fff6df" cx="${(i * 967) % 2300 - 580}" cy="${(i * i * 37 + i * 91) % 680 - 300}" r="${1.5 + (i % 3)}"/>`).join('')}<circle fill="#fff0b8" cx="566" cy="88" r="38"/>${CASE.map(([x, h]) => `<path fill="#343a6e" d="M${x} 520V${530 - h * 0.62}l95 -52l95 52V520Z"/><g fill="#ffd84d"><rect x="${x + 38}" y="${570 - h * 0.62}" width="34" height="40" rx="5"/><rect x="${x + 116}" y="${570 - h * 0.62}" width="34" height="40" rx="5"/></g>`).join('')}${plan('#2f4a55', 500)}</g>`,
    spate: `<path fill="none" stroke="#23404a" stroke-width="6" d="M${Array.from({ length: 51 }, (_, i) => -560 + i * 45).map((x) => `${x} ${SFOARA(x).toFixed(1)}`).join('L')}"/>`, fata: '', mare: 1.4, jos: 4, gol: [98, 108, 4], hopa: 'zap',
  },
  patura: {
    fundal: `${plan('#dbe4f8', -1500)}${[[640, 110], [760, 190], [900, 90], [1040, 170], [60, 110], [90, 330]].map(([x, y]) => `<g transform="translate(${x} ${y})">${forma('stea', '#c3d0f0', 0.5, '')}</g>`).join('')}${plan('#c99b6b', 490)}${plan('#a87a4c', 490, 498)}
      <path fill="#a87a4c" ${LINIE} d="M1062 250Q1062 230 1080 230H1096Q1112 230 1112 250V516H1062ZM612 350Q612 336 624 336H636Q648 336 648 350V516H612Z"/><rect fill="#c99b6b" ${LINIE} x="636" y="440" width="440" height="52" rx="8"/><rect fill="#fff" ${LINIE} x="642" y="398" width="426" height="50" rx="18"/>
      <path fill="#8a5a36" ${LINIE} d="M664 402Q656 356 700 352Q820 318 930 366L940 402Z"/><rect fill="#bcd8f5" ${LINIE} x="916" y="352" width="146" height="56" rx="24"/>${gazda(980, 322, 1.05, ANIMALE.urs)}`,
    spate: `<rect fill="#fff6df" ${LINIE} stroke-width="5" x="129" y="95" width="402" height="402" rx="18"/>`, fata: '', mare: 1.1, jos: 0, gol: [118, 118, 0], hopa: 'stranut',
  },
  fructe: {
    fundal: `${plan('#d9f0dc', -1500)}${Array.from({ length: 108 }, (_, i) => `<rect fill="#c9e6cd" x="${-580 + (i % 18) * 130 + (Math.floor(i / 18) % 2) * 65}" y="${-120 + Math.floor(i / 18) * 100}" width="60" height="50" rx="10"/>`).join('')}${scandura(470, 60)}${plan('#e6c79c', 530)}`,
    spate: `<path stroke="#23404a" stroke-width="13" stroke-linecap="round" d="M212 332H1092"/><path stroke="#d9a878" stroke-width="7" stroke-linecap="round" d="M212 332H1092"/><circle fill="#e2402f" ${LINIE} cx="1096" cy="332" r="17"/>`, fata: gazda(98, 336, 1.55, HIPO), mare: 1.4, jos: 0, gol: [94, 98, 0], hopa: 'ragait',
  },
  cor: {
    fundal: `${plan('#5a4080', -1500)}<ellipse fill="#7558a0" cx="566" cy="420" rx="640" ry="330"/>${plan('#c99b6b', 440)}${plan('#a87a4c', 440, 450)}${Array.from({ length: 8 }, (_, i) => `<path fill="#ffc42e" ${LINIE} d="M${61 + i * 130} 432H${161 + i * 130}V462Q${111 + i * 130} 482 ${61 + i * 130} 462Z"/><ellipse fill="#fff0b8" ${LINIE} cx="${111 + i * 130}" cy="432" rx="50" ry="12"/>`).join('')}`,
    spate: '', fata: '', mare: 1.4, jos: 0, gol: [112, 112, 0], hopa: 'hihi',
    peste: `${PERDEA(566, 1)}${PERDEA(-2001, -1)}<g fill="#b52c1e" ${LINIE}>${Array.from({ length: 30 }, (_, i) => `<path d="M${-620 + i * 80} -900H${-540 + i * 80}V84Q${-580 + i * 80} 128 ${-620 + i * 80} 84Z"/>`).join('')}</g>`,
  },
  cutie: {
    fundal: `${plan('#fbdfe8', -1500)}${Array.from({ length: 108 }, (_, i) => `<g transform="translate(${-580 + (i % 18) * 130 + (Math.floor(i / 18) % 2) * 65} ${-130 + Math.floor(i / 18) * 110})">${forma('inima', '#f6cbd9', 0.4, '')}</g>`).join('')}${scandura(480, 60)}${plan('#e6c79c', 540)}`,
    spate: `${cutie('fill="#e2402f"')}<rect fill="#fff0d8" ${LINIE} x="364" y="94" width="404" height="404" rx="22"/><path stroke="#e6c79c" stroke-width="5" d="M498 100V492M634 100V492M370 228H762M370 364H762"/>`, fata: '', mare: 1.2, jos: 0, gol: [116, 116, 0], hopa: 'boing',
    peste: `<g id="capac" visibility="hidden">${cutie('fill="#e2402f"')}<path stroke="#ffc42e" stroke-width="44" d="M566 79V513M349 296H783"/><g fill="#ffc42e" ${LINIE} stroke-width="5"><path d="M566 296C500 200 430 230 452 290C470 330 530 320 566 296Z"/><path d="M566 296C632 200 702 230 680 290C662 330 602 320 566 296Z"/><circle cx="566" cy="296" r="26"/></g></g>`,
  },
  pasari: {
    fundal: `${plan('#c5e8f7', -1500)}${nor(150, 150)}${nor(520, 95, 1.1)}${nor(900, 170)}${deal('#a9d99a', 200, 560, 480, 110)}${deal('#9ccf8c', 940, 560, 560, 130)}${plan('#86c474', 530)}`,
    spate: `${stalp(46, 330, 540)}${stalp(1087, 330, 540)}<path fill="none" stroke="#23404a" stroke-width="6" d="M-300 380L46 402H1087L1500 380"/>`, fata: '', mare: 1.12, jos: 62, gol: [96, 110, -52], hopa: 'ciripit',
  },
};
