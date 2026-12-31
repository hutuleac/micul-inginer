// „Casa mea crește”, fără DOM: ce se adaugă lângă casa gata. Întâi piscina: formele, locul ei, apa.
export const RUNDE = 12;

// ---- piscina ---- `GOL`: dreptunghiul scos din iarbă, unde e groapa; `ADANC`: cât de adâncă e.
export const GOL = { x: -14.5, z: 2.4, l: 7.6, a: 5.4 }, ADANC = 1.15;
export const FORME = ['rotunda', 'lunga', 'fasole'];
// Marginea fiecărei forme, față de mijloc, la unghiul-parametru `t`.
const margine = {
  rotunda: (t) => [2.15 * Math.cos(t), 2.15 * Math.sin(t)],
  lunga: (t) => { const p = (v) => Math.sign(v) * Math.abs(v) ** 0.3; return [3.2 * p(Math.cos(t)), 1.35 * p(Math.sin(t))]; },
  fasole: (t) => { const x = 3.1 * Math.cos(t), z = 2.05 * Math.sin(t); return [x, z > 0 ? z - 1.35 * Math.exp(-((x / 1.15) ** 2)) * (z / 2.05) : z]; },
};
// Cât de departe e marginea de mijloc, în direcția `u`. Toate formele se văd întregi din mijloc.
export function raza(forma, u) {
  const n = 180, dx = Math.cos(u), dz = Math.sin(u);
  let r = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = margine[forma]((i * 2 * Math.PI) / n), [bx, bz] = margine[forma](((i + 1) * 2 * Math.PI) / n), ex = bx - ax, ez = bz - az, d = dx * ez - dz * ex;
    if (Math.abs(d) < 1e-9) continue;
    const t = (ax * ez - az * ex) / d, k = (ax * dz - az * dx) / d;
    if (t > 0 && k >= -1e-6 && k <= 1 + 1e-6) r = Math.max(r, t);
  }
  return r;
}
// Unghiurile în care se desenează marginea: dese, plus colțurile golului, ca iarba să-l închidă de tot.
export const UNGHIURI = [...Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36), ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => (Math.atan2(b * GOL.a, a * GOL.l) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b);
// Unde taie direcția `u` marginea golului.
export const laGol = (u) => { const c = Math.cos(u), s = Math.sin(u), k = Math.min(GOL.l / 2 / Math.max(1e-9, Math.abs(c)), GOL.a / 2 / Math.max(1e-9, Math.abs(s))); return [k * c, k * s]; };
// Încape doar forma gropii: oricare alta iese undeva peste mal.
export const incape = (forma, groapa) => UNGHIURI.every((u) => raza(forma, u) <= raza(groapa, u) + 0.05);
export const formaBuna = (f) => (FORME.includes(f) ? f : 'fasole');

// ---- apa ---- Nivelul: 0 = goală, 1 = la dungă, `VARF` = dă pe dinafară. Între `AJUNGE` și `VARF`, piscina e plină.
export const AJUNGE = 0.92, VARF = 1.22, FUNDUL = -ADANC + 0.12, DUNGA = -0.3;
export const nivelul = (k) => FUNDUL + 0.03 + (DUNGA - FUNDUL - 0.03) * k;
export const cumE = (k) => (k < AJUNGE ? 'putina' : k < VARF ? 'plina' : 'varsa');

// ---- ce plutește ---- Lucruri mari care plutesc și mici care se duc la fund: nu mărimea hotărăște.
export const LUCRURI = { bustean: true, minge: true, ratusca: true, mar: true, barcuta: true, piatra: false, cheie: false, moneda: false };
export const DE_PLUTIT = 3, DE_SCUFUNDAT = 2;
export function alegeLucruri(amesteca) {
  const p = amesteca(Object.keys(LUCRURI)), bune = p.filter((f) => LUCRURI[f]).slice(0, DE_PLUTIT), rele = p.filter((f) => !LUCRURI[f]).slice(0, DE_SCUFUNDAT);
  return amesteca([...bune, ...rele]);
}
// Locurile din apă, față de mijloc: bune la toate cele trei forme (adâncitura fasolei e în față).
export const PE_APA = [[-1.35, -0.45], [0.05, -0.85], [1.3, -0.4]], PE_FUND = [[-0.65, -0.35], [0.7, -0.6]];
export const jucariile = (l) => (Array.isArray(l) ? l.filter((f) => LUCRURI[f] !== undefined).slice(0, DE_PLUTIT + DE_SCUFUNDAT) : []);

// ---- apa curată ---- Ce se întâmplă când copilul duce apa mai departe la `id`, după ce a trecut prin `prin`.
export function urmareApa(prin, id) {
  if (id !== 'bazin') return prin.includes(id) ? 'nimic' : 'leaga';
  if (!prin.length) return 'nimic';
  return !prin.includes('pompa') ? 'sta' : prin.includes('filtru') ? 'bun' : 'verde';
}
// Ordinea aleasă de copil, ținută în progres; amândouă trebuie să fie acolo.
export const ordineaPompei = (l) => (Array.isArray(l) && l.length === 2 && l.includes('pompa') && l.includes('filtru') ? l : ['pompa', 'filtru']);
export const FRUNZE = 6;
// Frunzele stau în jumătatea din față, unde nu le acoperă jucăriile; la orice formă, pe apă.
export const locFrunza = (forma, i) => { const u = 0.12 + (i * (Math.PI - 0.24)) / (FRUNZE - 1), r = raza(forma, u) * (i % 2 ? 0.55 : 0.74); return [r * Math.cos(u), r * Math.sin(u)]; };
// Unde rămân urșii în apă: în fața jucăriilor.
export const LOC_URS = [[-1.25, 0.35], [1.25, 0.35]];

// ---- garajul ---- `x`: pragul ușii, spre dreapta; garajul se întinde de acolo spre casă. `a`: cât e de lat, pe dinăuntru.
export const GARAJ = { x: 12.6, z: 6, a: 2.9 };
// Mașina familiei: `l` = lungimea, `h` = înălțimea cu bagaje; bagajele încep la `spate` metri în spatele mijlocului.
export const MASINA = { l: 4.1, h: 2.36, spate: 1.5 };
// Cel scurt e cel mai înalt, iar cel scund e cel mai lung: nu „cel mai mare” e răspunsul.
export const GARAJE = { bun: { l: 5.2, h: 2.95 }, scurt: { l: 3.3, h: 3.6 }, scund: { l: 6.3, h: 2.05 } };
// Ce se întâmplă când intră mașina: încape, îi rămâne botul afară sau se lovesc bagajele de grindă.
export const probaGaraj = ({ l, h }, m = MASINA) => (h < m.h + 0.15 ? 'scund' : l < m.l + 0.6 ? 'scurt' : 'bun');
// Unde se oprește mijlocul mașinii, care intră cu spatele.
export const opreste = (fel) => ({ bun: GARAJ.x - 0.45 - MASINA.l / 2, scurt: GARAJ.x - GARAJE.scurt.l + 0.2 + MASINA.l / 2, scund: GARAJ.x + MASINA.spate + 0.12 }[fel]);

// ---- ușa garajului ---- Panouri care urcă pe o șină: drept în sus, cotesc, apoi stau sub tavan. `x`, `y` față de prag.
export const USA_G = { panouri: 5, pas: 0.52, x: -0.26, sus: 2.6, cot: 0.42, lung: 3.5 };
const DREPT = USA_G.sus - USA_G.cot, ARC = (USA_G.cot * Math.PI) / 2;
// Unde e pe șină un punct aflat la `s` metri de jos, și cât e de înclinat (0 = drept în sus, π/2 = culcat).
export function peSina(s) {
  const { x, sus, cot } = USA_G;
  if (s <= DREPT) return { x, y: s, u: 0 };
  if (s < DREPT + ARC) { const u = (s - DREPT) / cot; return { x: x - cot * (1 - Math.cos(u)), y: DREPT + cot * Math.sin(u), u }; }
  return { x: x - cot - (s - DREPT - ARC), y: sus, u: Math.PI / 2 };
}
// Panoul `i` când ușa e deschisă cu `k` (0 = închisă, 1 = toată sub tavan).
export const panoul = (i, k) => peSina((i + 0.5) * USA_G.pas + k * USA_G.panouri * USA_G.pas);
export const PIESE_USA = ['sina', 'role', 'motor'];
// Ce face ușa la telecomandă, cu ce e montat: fără motor n-o trage nimeni, fără șină se strâmbă și cade, fără role se freacă și se oprește.
export const urmareUsa = (puse) => (!puse.includes('motor') ? 'nimic' : !puse.includes('sina') ? 'cade' : !puse.includes('role') ? 'freaca' : 'bun');

// ---- parcarea ---- Mijlocul mașinii: de unde pleacă, de unde e toată înăuntru, unde atinge cauciucul din spate, unde se oprește singură.
export const PARCARE = { de: 18.4, bine: 10.2, bum: 9.7, loc: 10 };
export const cumParcheaza = (x) => (x > PARCARE.bine ? 'afara' : x > PARCARE.bum ? 'bine' : 'bum');
// Metri pe secundă: repede pe alee, tot mai încet lângă perete, ca degetul să apuce să se ridice.
export const vitezaParcare = (x) => Math.min(2.1, 0.32 + Math.max(0, x - PARCARE.bine) * 0.75);
// Pauza dintre bipuri, în secunde; 0 = sunet neîntrerupt.
export const pauzaBip = (x) => (x <= PARCARE.bine ? 0 : 0.12 + ((x - PARCARE.bine) / (PARCARE.de - PARCARE.bine)) * 0.6);
export const LINIUTE = 6;
export const cateLiniute = (x) => Math.max(0, Math.min(LINIUTE, x <= PARCARE.bine ? LINIUTE : Math.floor((1 - (x - PARCARE.bine) / (PARCARE.de - PARCARE.bine)) * LINIUTE)));

// ---- casa în copac ---- `COPAC_B`: copacul bun, mereu în același loc; ceilalți doi stau pe lângă el, în ordinea ținută în progres.
export const COPAC_B = { x: 24, z: -6 }, INTRE_COPACI = 4.7;
// `r`: raza trunchiului jos; `h`: cât e de înalt. Cel uscat e cel mai gros, iar cel subțire cel mai înalt: mărimea singură nu dă răspunsul.
export const COPACI = { subtire: { r: 0.13, h: 7.6, viu: true }, uscat: { r: 0.62, h: 5.4, viu: false }, bun: { r: 0.44, h: 7.2, viu: true } };
export const probaCopac = ({ r, viu }) => (!viu ? 'uscat' : r < 0.3 ? 'subtire' : 'bun');
const FELURI_COPACI = Object.keys(COPACI);
export const ordineaCopacilor = (l) => (Array.isArray(l) && l.length === 3 && FELURI_COPACI.every((f) => l.includes(f)) ? l : ['uscat', 'bun', 'subtire']);
// Unde e fiecare, de la stânga la dreapta; `mijlocCopaci`: unde se uită camera.
export const xCopac = (ordine, fel) => COPAC_B.x + (ordine.indexOf(fel) - ordine.indexOf('bun')) * INTRE_COPACI;
export const mijlocCopaci = (ordine) => xCopac(ordine, ordine[1]);

// ---- podeaua ---- `l`: cât e de lungă, `y`: cât de sus stă. Înclinarea e în radiani: > 0 = capătul din dreapta mai sus.
export const PODEA = { l: 4.7, a: 2.7, y: 2.5, z: 0.45 }, STRAMB = 0.24, STRAMB_MAX = 0.32, DREAPTA = 0.06, PAS_PODEA = 0.08;
export const eDreapta = (u) => Math.abs(u) < DREAPTA;
// O atingere ridică un capăt (`s` = 1 dreapta, −1 stânga) cu un pas; ultimul pas se oprește drept.
export const ridicaCapat = (u, s) => { const n = Math.max(-STRAMB_MAX, Math.min(STRAMB_MAX, u + s * PAS_PODEA)); return eDreapta(n) || n * u < 0 ? 0 : n; };
// Mingea de pe podea, după `dt` secunde: fuge spre capătul mai jos, iar pe drept se oprește.
export const mingeaPePodea = ({ x, v }, u, dt) => { const w = (v - 4.9 * Math.sin(u) * dt) * Math.exp(-(eDreapta(u) ? 3 : 0.4) * dt); return { x: x + w * dt, v: w }; };

// ---- scara ---- `TREPTE` locuri pe scară, de jos în sus; după ultimul vine podeaua. Ursul ajunge cu cel mult `AJUNGE_URS` locuri mai sus.
export const TREPTE = 6, AJUNGE_URS = 2, SCARA_C = { x: -1.4, l: 1.5, jos: 2.65, sus: 1.88 };
export const locTreapta = (k) => { const u = k / (TREPTE + 1); return { y: PODEA.y * u, z: SCARA_C.jos + (SCARA_C.sus - SCARA_C.jos) * u }; };
// Pe unde trece ursul, pornit de la locul `de`, până unde golul e prea mare.
export function urca(trepte, de = 0) {
  const drum = [];
  for (let k = de, n; k <= TREPTE; k = n) { n = Math.min(TREPTE + 1, ...trepte.filter((t) => t > k)); if (n - k > AJUNGE_URS) break; drum.push(n); }
  return drum;
}
// Treapta care îl duce pe urs cel mai sus.
export const treaptaBuna = (de) => Math.min(TREPTE, de + AJUNGE_URS);
export const trepteleBune = (l) => (Array.isArray(l) && l.every((k) => Number.isInteger(k) && k > 0 && k <= TREPTE) && urca(l).at(-1) === TREPTE + 1 ? l : [2, 4, 6]);
// ---- balustrada ---- Locurile din față, de la stânga: în dreptul scării trebuie să rămână liber.
export const LOCURI_GARD = [{ x: SCARA_C.x, bun: false }, { x: 0.12, bun: true }, { x: 1.58, bun: true }], L_GARD = 1.42;

// ---- scripetele ---- `SUS_COS`: cât urcă coșul, în metri. Cu două roți, efortul e pe jumătate, iar frânghia trasă, dublă.
export const SUS_COS = 2.5, GREUTATI = { gustare: 1, lada: 2 }, TRAGE_ATINS = 0.7, ABIA = 0.22;
export const poateRidica = (ce, roti) => GREUTATI[ce] / roti <= 1;
export const urcaCosul = (franghie, roti) => Math.min(SUS_COS, franghie / roti);
export const catTragi = (roti) => SUS_COS * roti;

// ---- foișorul ---- Șase locuri de stâlpi, de jur împrejur; copilul are patru stâlpi. `h`: cât sunt de înalți, `rs`: cât de departe de mijloc.
export const FOISOR = { x: -25, z: -4, r: 2.35, rs: 1.95, h: 2.35, jos: 0.16, acoperis: 2.65, coama: 1.15 }, LOCURI_STALPI = 6, STALPI = 4;
export const unghiStalp = (i) => (i * 2 * Math.PI) / LOCURI_STALPI;
export const locStalp = (i, r = FOISOR.rs) => [r * Math.cos(unghiStalp(i)), r * Math.sin(unghiStalp(i))];
// Cel mai mare gol dintre doi stâlpi vecini și încotro e el. De la o jumătate de cerc în sus, mijlocul acoperișului nu mai e între stâlpi și el se apleacă într-acolo.
export function golul(stalpi) {
  const u = stalpi.map(unghiStalp).sort((a, b) => a - b), g = u.map((a, i) => ({ de: a, cat: (u[(i + 1) % u.length] - a + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI })).sort((a, b) => b.cat - a.cat)[0];
  return { cat: g.cat, spre: g.de + g.cat / 2 };
}
export const staDrept = (stalpi) => stalpi.length > 2 && golul(stalpi).cat < Math.PI - 1e-6;
export const stalpiiBuni = (l) => (Array.isArray(l) && l.length === STALPI && new Set(l).size === STALPI && l.every((i) => Number.isInteger(i) && i >= 0 && i < LOCURI_STALPI) && staDrept(l) ? l : [0, 1, 3, 4]);
const LIBERE = (stalpi) => Array.from({ length: LOCURI_STALPI }, (_, i) => i).filter((i) => !stalpi.includes(i));
// Locul care umple cel mai bine golul; ce stâlp, mutat unde, îl face să stea drept.
export const undeStalp = (stalpi) => (stalpi.length ? LIBERE(stalpi).sort((a, b) => golul([...stalpi, a]).cat - golul([...stalpi, b]).cat)[0] : 0);
export const ceMut = (stalpi) => stalpi.flatMap((de) => LIBERE(stalpi).map((la) => ({ de, la }))).find(({ de, la }) => staDrept([...stalpi.filter((i) => i !== de), la]));

// ---- petrecerea ---- Musafirii stau de partea cealaltă a mesei, cu fața spre noi. Unghiurile sunt față de mijlocul mesei.
export const MUSAFIRI = [3, 4], musafiriBuni = (n) => (MUSAFIRI.includes(n) ? n : 4);
export const unghiScaun = (i, n) => { const m = n > 3 ? 0.55 : 0.75; return -Math.PI + m + (i * (Math.PI - 2 * m)) / (n - 1); };
export const laMasa = (i, n, r) => [r * Math.cos(unghiScaun(i, n)), r * Math.sin(unghiScaun(i, n))];
// Trei tăvi: cu una mai puțin, câte trebuie, cu una în plus.
export const tavile = (n) => [n - 1, n, n + 1];
export const cumAjung = (k, n) => (k < n ? 'putine' : k > n ? 'multe' : 'bun');
// Becurile stau unul după altul pe același fir: curentul ajunge doar până la primul loc gol.
export const BECURI = 6, BECURI_LIPSA = 3;
export const panaUnde = (gol) => (gol.length ? Math.min(...gol) : BECURI);
// Pe marginea din față a acoperișului, de la stânga la dreapta: `t` între 0 și 1.
export function peSir(t, r = FOISOR.acoperis) {
  const s = Math.min(2.999, Math.max(0, t * 3)), i = Math.floor(s), [a, b] = locStalp(3 - i, r), [c, d] = locStalp(2 - i, r), k = s - i;
  return [a + (c - a) * k, b + (d - b) * k];
}
export const tBec = (i) => (i + 0.5) / BECURI;

// ---- curtea liberă ---- Toată curtea nu încape în buget deodată: privirea merge de-a lungul ei. `STATII`: unde se oprește din săgeți.
export const STATII = [-20, 4.5, 21.5];
export const inCurte = (x) => Math.max(STATII[0], Math.min(STATII.at(-1), x));
// Stația următoare spre `sens` (−1 stânga, 1 dreapta); null la capăt.
export const statiaUrmatoare = (x, sens) => (sens > 0 ? STATII.find((s) => s > x + 0.5) : STATII.findLast((s) => s < x - 0.5)) ?? null;
