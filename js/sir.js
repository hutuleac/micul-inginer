// „Continuă șirul”, rundele 13–26: alte lucruri și alte reguli. Fără DOM, testat.
// `sir` e șirul întreg, scris cum se vede, de la stânga la dreapta; `lipsa`, locurile goale, pe rând; `tava`, cele trei variante.
// `grupe`: ce se arată împreună când cântă (`odata`: sar deodată; altfel unul câte unul). `intrus`: pe ce loc și ce stă acolo greșit.
const [V, G] = ['segment:verde:mare', 'segment:galben:mic'], [IR, SG, CA] = ['margea:inima:rosu', 'margea:stea:galben', 'margea:cerc:albastru'], RV = 'margea:romb:verde';
const turn = (n) => `turn:${n}`, papusa = (n) => `papusa:${n}`, racheta = (u) => `racheta:${u}`;
const [U, P] = ['cabina:rosu:urs', 'cabina:albastru:pisica'], [TRICOU, ROCHIE, PANTALONI, FES] = ['tricou:galben', 'rochie:rosu', 'pantaloni:albastru', 'fes:verde'];
const [L1, L2, L3, L4, L5, L6] = ['lampion:stea:rosu', 'lampion:rotund:galben', 'lampion:casa:rosu', 'lampion:stea:galben', 'lampion:rotund:rosu', 'lampion:casa:galben'];
const petic = (c, f) => `petic:${f}:${c}`, bomboana = (c, f) => `bomboana:${f}:${c}`, [MAR, BANANA, STRUGURE] = ['mar', 'banana', 'strugure'];
const TREI = [[0, 1, 2], [3, 4, 5], [6, 7, 8]], PERECHI = [[0, 7], [1, 6], [2, 5], [3, 4]], CAROURI = [...TREI, [0, 3, 6], [1, 4, 7], [2, 5, 8]];

export const RUNDE_NOI = [
  { lume: 'omida', cere: 'convoi-piesa', sir: [V, G, G, V, G, G, V, G, G], lipsa: [8], tava: [G, V, 'segment:galben:mare'], grupe: TREI },
  { lume: 'colier', cere: 'convoi-gol', sir: [IR, SG, CA, IR, SG, CA, IR, SG, CA], lipsa: [4], tava: [IR, SG, CA], grupe: TREI },
  { lume: 'turnuri', cere: 'convoi-creste', sir: [1, 2, 3, 4, 5, 6].map(turn), lipsa: [4, 5], tava: [turn(5), turn(6), turn(3)], grupe: [[0], [1], [2], [3], [4], [5]] },
  { lume: 'fluture', cere: 'convoi-oglinda', sir: [SG, CA, IR, RV, SG, CA, IR, RV], lipsa: [4, 6], tava: [SG, IR, CA], grupe: [[0, 4], [1, 5], [2, 6], [3, 7]], odata: true },
  { lume: 'rachete', cere: 'convoi-rotire', sir: [0, 90, 180, 270, 0, 90, 180, 270].map(racheta), lipsa: [7], tava: [racheta(270), racheta(90), racheta(0)], grupe: [[0, 1, 2, 3], [4, 5, 6, 7]] },
  { lume: 'papusi', cere: 'convoi-scade', sir: [1, 2, 3, 4, 5].map(papusa), lipsa: [3], tava: [papusa(4), papusa(2), papusa(5)], grupe: [[0], [1], [2], [3], [4]] },
  { lume: 'roata', cere: 'convoi-gol', sir: [U, U, P, U, U, P, U, U, P], lipsa: [4, 5], tava: [U, P, 'cabina:galben:broasca'], grupe: TREI },
  { lume: 'rufe', cere: 'convoi-oglinda', sir: [TRICOU, ROCHIE, PANTALONI, FES, FES, PANTALONI, ROCHIE, TRICOU], lipsa: [5, 6], tava: [PANTALONI, ROCHIE, TRICOU], grupe: PERECHI, odata: true },
  // Forma merge din trei în trei, iar culoarea din două în două.
  { lume: 'lampioane', cere: 'convoi-piesa', sir: [L1, L2, L3, L4, L5, L6, L1, L2, L3], lipsa: [7, 8], tava: [L2, L3, L6], grupe: TREI },
  // Rândul ține culoarea, coloana ține forma.
  { lume: 'patura', cere: 'convoi-patura', sir: ['rosu', 'galben', 'albastru'].flatMap((c) => ['inima', 'stea', 'cerc'].map((f) => petic(c, f))), lipsa: [5, 6], tava: [petic('galben', 'cerc'), petic('albastru', 'inima'), petic('galben', 'inima')], grupe: CAROURI, odata: true },
  // Între banane, tot mai multe mere: unul, două, trei.
  { lume: 'fructe', cere: 'convoi-piesa', sir: [MAR, BANANA, MAR, MAR, BANANA, MAR, MAR, MAR, BANANA], lipsa: [8], tava: [MAR, BANANA, STRUGURE], grupe: [[0, 1], [2, 3, 4], [5, 6, 7, 8]] },
  { lume: 'cor', cere: 'convoi-gol', sir: ['pisica', 'broasca', 'urs', 'pisica', 'broasca', 'urs', 'pisica', 'broasca'], intrus: { loc: 4, pus: 'urs' }, lipsa: [4], tava: ['pisica', 'broasca', 'urs'], grupe: [[0, 1, 2], [3, 4, 5], [6, 7]] },
  { lume: 'cutie', cere: 'convoi-gol', sir: ['roz', 'galben', 'verde'].flatMap((c) => ['inima', 'patrat', 'cerc'].map((f) => bomboana(c, f))), intrus: { loc: 4, pus: bomboana('roz', 'patrat') }, lipsa: [4], tava: [bomboana('galben', 'patrat'), bomboana('roz', 'patrat'), bomboana('galben', 'cerc')], grupe: CAROURI, odata: true },
  // Fără răspuns: copilul alege primele trei, iar șirul le repetă.
  { lume: 'pasari', cere: 'convoi-compune', liber: true, sir: Array(9).fill(null), lipsa: [0, 1, 2], tava: ['vrabie', 'bufnita', 'papagal'], grupe: TREI },
];

// Ce se vede la început: golurile sunt null, iar intrusul stă pe locul lui.
export const inceput = (r) => r.sir.map((v, i) => (r.intrus?.loc === i ? r.intrus.pus : r.lipsa.includes(i) ? null : v));

const rand = (x0, pas, y) => (i) => ({ x: x0 + i * pas, y }), carou = (x, y, pas) => (i) => ({ x: x + ((i % 3) - 1) * pas, y: y + (Math.floor(i / 3) - 1) * pas });
const LAT = Math.PI / 180, PAPUSI = [235, 465, 660, 815, 930], ARIPA = [[-262, -118], [-128, -92], [-212, 88], [-92, 92]];
// Colierul atârnă ca o funie: mărgelele stau la distanțe egale pe curbă.
export const curba = (t) => ({ x: 566 + 440 * t, y: 128 + 330 * (1 - t * t) });
const PE_CURBA = (() => {
  const p = Array.from({ length: 401 }, (_, i) => curba(-1 + i / 200)), d = [0];
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  return Array.from({ length: 9 }, (_, k) => p[d.findIndex((v) => v >= (d.at(-1) * (k + 0.75)) / 9.5)]);
})();
export const ROATA = { x: 566, y: 315, r: 182 };
export const peRoata = (i, u = 0) => { const a = (i * 40 + u) * LAT; return { x: ROATA.x + ROATA.r * Math.sin(a), y: ROATA.y - ROATA.r * Math.cos(a) }; };
const sfoara = (x) => 150 + 46 * (1 - ((x - 566) / 566) ** 2);
const LOCURI = {
  omida: rand(214, 98, 420), colier: (i) => PE_CURBA[i], turnuri: rand(230, 126, 500), rachete: rand(170, 113, 320),
  fluture: (i) => ({ x: 566 + (i < 4 ? 1 : -1) * ARIPA[i % 4][0], y: 292 + ARIPA[i % 4][1] }), papusi: (i) => ({ x: PAPUSI[i], y: 500 }), roata: (i) => peRoata(i),
  rufe: (i) => ({ x: (i < 4 ? 128 : 220) + i * 112, y: 190 }), lampioane: (i) => ({ x: 114 + i * 113, y: sfoara(114 + i * 113) + 82 }), patura: carou(330, 296, 128),
  fructe: rand(262, 95, 330), cor: rand(111, 130, 370), cutie: carou(566, 296, 136), pasari: rand(114, 113, 400),
};
export const loculSir = (r) => LOCURI[r.lume];
export const SFOARA = sfoara;

// Nota fiecărei piese: pe fel; la cele care cresc, după mărime; la cele care sar împreună, pe grup.
const NOTE = [392, 523.25, 659.25, 880, 440, 587.33, 783.99], SCARA = [329.63, 392, 440, 523.25, 587.33, 659.25];
export function nota(r, i, v) {
  if (r.odata) return SCARA[r.grupe.findIndex((g) => g.includes(i))];
  const n = v.match(/^(turn|papusa):(\d)/);
  if (n) return SCARA[n[1] === 'turn' ? n[2] - 1 : 6 - n[2]];
  return NOTE[[...new Set([...r.sir.filter(Boolean), ...r.tava])].indexOf(v)];
}
