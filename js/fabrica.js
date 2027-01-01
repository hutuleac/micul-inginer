// „Fabrica de perne”, fără DOM: formele pernelor, cum se umflă, tiparele din care se croiesc.
export const RUNDE = 12;

// ---- perna ---- `l`: latura, diametrul sau lungimea; `h`: cât e de groasă plină; `r`: raza celei cilindrice. În metri, mărimea medie.
export const FORME = ['patrata', 'rotunda', 'cilindrica'];
export const PERNE = { patrata: { l: 1.15, h: 0.5 }, rotunda: { l: 1.1, h: 0.4, banda: 0.24 }, cilindrica: { l: 1.35, r: 0.25 } };
export const MARIMI = { mica: 0.78, medie: 1, mare: 1.25 };
export const PANZE = ['dungi', 'buline', 'flori'];
const bun = (lista, implicit) => (x) => (lista.includes(x) ? x : implicit);
export const formaBuna = bun(FORME, 'patrata'), panzaBuna = bun(PANZE, 'dungi'), marimeaBuna = bun(Object.keys(MARIMI), 'medie');

// Secțiunea pernei cilindrice: pânza nu se întinde, deci conturul rămâne același de la turtită la rotundă.
export function sectiune(r, k) {
  const b = r * (0.08 + 0.92 * k);
  let jos = r, sus = 2 * r; // jumătatea de lățime, căutată până iese conturul
  for (let i = 0; i < 30; i++) { const a = (jos + sus) / 2; if (contur(a, b) < 2 * Math.PI * r) jos = a; else sus = a; }
  return { a: (jos + sus) / 2, b };
}
export const contur = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

// Un punct de pe husă. `u`, `v` între 0 și 1 merg peste toată fața; `k`: cât e de plină, 0…1. Perna stă pe y = 0.
// La pătrată: `v` < 0,5 e fața de sus, restul cea de jos. La celelalte, `u` înconjoară axa, iar `v` merge de la un capăt la altul.
const FATA = 0.5;
export function punctPerna(forma, u, v, k) {
  const P = PERNE[forma];
  if (forma === 'patrata') {
    const a = P.l / 2, sus = v <= FATA, s = 2 * u - 1, t = (sus ? 4 * v : 4 * (1 - v)) - 1, bs = 1 - s * s, bt = 1 - t * t;
    // Plină, marginile se trag spre mijloc și colțurile rămân ascuțite; cutele pornesc din cusătură.
    const x = s * a * (1 - 0.1 * k * bt), z = t * a * (1 - 0.1 * k * bs), margine = Math.max(Math.abs(s), Math.abs(t));
    const cute = k * 0.022 * margine ** 7 * (1 - margine) * 9 * Math.cos((Math.abs(s) > Math.abs(t) ? t : s) * 21 + 0.6);
    const gros = (0.012 + (P.h / 2) * k) * Math.max(0, bs * bt) ** 0.47 + cute * (bs * bt > 0 ? 1 : 0);
    return [x, P.h / 2 * k + 0.014 + (sus ? gros : -gros), z];
  }
  const f = u * 2 * Math.PI;
  if (forma === 'rotunda') {
    // De jos (v = 0) la mijlocul feței de sus (v = 1): fundul, banda, fața.
    const R = P.l / 2, H = P.banda * (0.1 + 0.9 * k), bolta = ((P.h - P.banda) / 2) * k + 0.006, y0 = bolta;
    const q = v < 0.35 ? v / 0.35 : v > 0.65 ? (1 - v) / 0.35 : 1, umar = Math.sqrt(Math.max(0, 1 - q * q)), b = v < 0.35 ? 0 : v > 0.65 ? 1 : (v - 0.35) / 0.3;
    const burta = 1 + 0.055 * k * Math.sin(b * Math.PI), cuta = 1 + 0.011 * k * q ** 6 * Math.cos(f * 22);
    return [R * q * burta * cuta * Math.cos(f), y0 + b * H + (b === 0 ? -bolta * umar : b === 1 ? bolta * umar : 0), R * q * burta * cuta * Math.sin(f)];
  }
  const { a, b } = sectiune(P.r, k), L = P.l / 2;
  const cap = v < 0.18 ? v / 0.18 : v > 0.82 ? (1 - v) / 0.18 : 1, lung = v < 0.18 ? -1 : v > 0.82 ? 1 : ((v - 0.18) / 0.64) * 2 - 1;
  const iese = 0.06 * k * Math.sqrt(Math.max(0, 1 - cap * cap)), strans = 1 - 0.04 * k * Math.abs(lung) ** 10 + 0.012 * k * Math.abs(lung) ** 6 * Math.cos(f * 18);
  return [lung * (L - 0.05 * k) + Math.sign(lung) * iese, b + b * cap * strans * Math.sin(f) + 0.008, a * cap * strans * Math.cos(f)];
}

// ---- croitul ---- Un tipar: dreptunghi `l` × `a` sau cerc de rază `r`. `SETURI`: ce bucăți se pot alege și ce iese din ele.
const C = (r) => ({ t: 'cerc', r }), D = (l, a) => ({ t: 'drept', l, a }), roata = (r) => 2 * Math.PI * r;
const { patrata: PP, rotunda: PR, cilindrica: PC } = PERNE;
export const SETURI = {
  patrata: [D(PP.l, PP.l), D(PP.l, PP.l)],
  rotunda: [D(roata(PR.l / 2), PR.banda), C(PR.l / 2), C(PR.l / 2)],
  cilindrica: [D(roata(PC.r), PC.l), C(PC.r), C(PC.r)],
  'rotunda-scurta': [D(roata(PR.l / 2) * 0.58, PR.banda), C(PR.l / 2), C(PR.l / 2)],
  'rotunda-capac': [D(roata(PR.l / 2), PR.banda), C(PR.l / 2), C(PR.l / 2 * 0.55)],
  'cilindrica-deschisa': [D(roata(PC.r), PC.l)],
  'cilindrica-capac': [D(roata(PC.r), PC.l), C(PC.r * 1.9), C(PC.r * 1.9)],
};
// Ce se alege la fiecare pernă: întâi celelalte forme, apoi bucăți care aproape se potrivesc.
export const DE_ALES = { patrata: ['patrata', 'rotunda', 'cilindrica'], rotunda: ['rotunda', 'rotunda-scurta', 'rotunda-capac'], cilindrica: ['cilindrica', 'cilindrica-deschisa', 'cilindrica-capac'] };
// Ce iese dacă le coși: o formă întreagă sau de ce nu se închide.
export function ceIese(set) {
  const c = set.filter((p) => p.t === 'cerc'), d = set.filter((p) => p.t === 'drept'), egal = (a, b) => Math.abs(a - b) < 0.02;
  if (!c.length) return d.length === 2 && egal(d[0].l, d[1].l) && egal(d[0].a, d[1].a) ? 'patrata' : 'gaura';
  if (d.length !== 1 || c.length !== 2) return 'gaura';
  if (!egal(c[0].r, c[1].r)) return 'capac';
  const inchis = d[0].l / roata(c[0].r);
  return Math.abs(inchis - 1) < 0.01 ? (d[0].a < c[0].r ? 'rotunda' : 'cilindrica') : d[0].a < c[0].r ? 'gaura' : 'capac';
}
// Unde stă fiecare tipar pe pânză, față de mijlocul ei. Pânza are `PANZA.l` × `PANZA.a`.
export const PANZA = { l: 4.3, a: 1.9 };
export function asezare(set) {
  const c = set.filter((p) => p.t === 'cerc'), d = set.filter((p) => p.t === 'drept');
  if (d.length === 2) return set.map((p, i) => ({ x: (i - 0.5) * (p.l + 0.25), z: 0 }));
  if (!c.length) return [{ x: 0, z: 0 }];
  const r = Math.max(...c.map((p) => p.r)), lat = d[0].a < 0.5; // banda lungă stă deasupra cercurilor; foaia mare, lângă ele
  const loc = (p, i) => (lat ? { x: (i - 0.5) * (2 * r + 0.3), z: 0.17 } : { x: 1.05, z: (i - 0.5) * (2 * r + (r > 0.4 ? 0.02 : 0.25)) });
  let i = 0;
  return set.map((p) => (p.t === 'cerc' ? loc(p, i++) : lat ? { x: 0, z: -0.72 } : { x: -0.55, z: 0 }));
}
// Conturul unui tipar, în puncte dese, pornind din stânga-jos sau din stânga.
export function conturTipar(p, { x = 0, z = 0 } = {}) {
  if (p.t === 'cerc') return Array.from({ length: 65 }, (_, i) => { const u = Math.PI - (i * 2 * Math.PI) / 64; return [x + p.r * Math.cos(u), z + p.r * Math.sin(u)]; });
  const a = p.l / 2, b = p.a / 2, k = [[-a, b], [a, b], [a, -b], [-a, -b], [-a, b]], n = 16;
  return k.slice(1).flatMap((q, i) => Array.from({ length: n }, (_, j) => [x + k[i][0] + ((q[0] - k[i][0]) * j) / n, z + k[i][1] + ((q[1] - k[i][1]) * j) / n])).concat([[x - a, z + b]]);
}
export const lungime = (cale) => cale.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - cale[i][0], q[1] - cale[i][1]), 0);
// Punctul aflat la `s` metri pe contur și încotro merge.
export function peContur(cale, s) {
  for (let i = 1, r = Math.max(0, s); i < cale.length; i++) { const [a, b] = [cale[i - 1], cale[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (r <= d || i === cale.length - 1) { const k = Math.min(1, r / d); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, u: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } r -= d; }
}
// Foarfeca merge doar înainte, după deget: până la cel mai apropiat punct de el din bucata care urmează. Degetul poate fi și pe lângă linie.
export const DEPARTE = 0.5, INAINTE = 0.6;
export function taiePana(cale, s, [x, z]) {
  const tot = lungime(cale);
  let bun = s, min = Infinity;
  for (let q = s; q <= Math.min(tot, s + INAINTE); q += 0.03) { const p = peContur(cale, q), d = Math.hypot(p.x - x, p.z - z); if (d < min - 1e-6) { min = d; bun = q; } }
  if (min > DEPARTE) return s;
  return tot - bun < 0.16 ? tot : bun;
}
// O atingere taie o bucată: o pătrime de contur, ca la un colț de pătrat.
export const taieAtins = (cale, s) => { const tot = lungime(cale), n = Math.min(tot, s + tot / 4); return tot - n < 0.05 ? tot : n; };

// ---- recepția ---- Ce vine cu camionul și unde merge.
export const SACI = 2, MARFA = [...Array(SACI).fill('sac'), ...PANZE];
export const undeMerge = (fel) => (fel === 'sac' ? 'lada' : 'raft');
// Cât durează să urce toate penele, în secunde, cu degetul apăsat; o atingere trage un pic mai mult de o secundă.
export const TRAS = 5, TRAS_ATINS = 1.2;

// ---- cusutul ---- Husa pătrată se coase pe trei laturi și încă puțin; pe a patra rămâne gura, între două bolduri. Totul în metri de cusătură.
const LC = PERNE.patrata.l - 0.12;
export const CUSUT = { l: LC, colturi: [LC, 2 * LC, 3 * LC], gura: [3.42 * LC, 3.92 * LC], tot: 4 * LC };
export const ATE = ['rosu', 'albastru', 'verde'];
// Conturul cusăturii, pe pânză, în ordinea în care trece acul: pânza rămâne mereu la stânga mașinii.
export const COLTURI_HUSA = [[1, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, z]) => [(x * LC) / 2, (z * LC) / 2]);
export function peHusa(s) { const i = Math.min(3, Math.floor(s / LC + 1e-9)), k = s / LC - i, [a, b] = [COLTURI_HUSA[i], COLTURI_HUSA[i + 1]]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
// Mașina se oprește singură la fiecare colț, oricât de repede ar merge.
export const coase = (s, ds) => Math.min(s + ds, CUSUT.colturi.find((c) => c > s + 1e-6) ?? CUSUT.tot);
export const laColt = (s) => CUSUT.colturi.some((c) => Math.abs(c - s) < 1e-6);
// Pe ultima latură merge mai încet, ca degetul să aibă timp să se ridice; după o greșeală, și mai încet.
export const iuteala = (s, greseli = 0) => (s < CUSUT.colturi[2] - 1e-6 ? 0.62 : greseli ? 0.2 : 0.32);
// Cum e gura: încă n-a ajuns la ea, e deschisă cât să intre puful, sau s-a cusut prea mult din ea.
export function cumEGura(s) { const [a, b] = CUSUT.gura; return s < a ? 'departe' : s <= a + (b - a) * 0.65 ? 'deschisa' : 'inchisa'; }
// O atingere coase până la colț; pe ultima latură, până la primul bold.
export const coaseAtins = (s) => CUSUT.colturi.find((c) => c > s + 1e-6) ?? CUSUT.gura[0] + 0.02;

// ---- spălatul ---- Ce se poate pune în mașină: doar săpunul spală, celelalte colorează penele.
export const DE_SPALAT = ['sapun', 'vopsea', 'namol'];
export const spala = (fel) => fel === 'sapun';
// Câte ture de tobă, în radiani, până sunt curate; o atingere învârte un sfert. Apoi uscatul, în secunde de buton apăsat.
export const TURE = 3 * 2 * Math.PI, TURA_ATINSA = TURE / 4, USCAT = 5, USCAT_ATINS = 1.3;

// ---- turnul de sortat ---- Aerul ridică fiecare fel până la o înălțime: puful e cel mai ușor. Peste un perete trece doar ce urcă mai sus decât el.
export const TREPTE = 4, RIDICA = { puf: 1, mica: 0.62, mare: 0.38 };
export const PERETI = { jos: [0.9, 1.7], sus: [1.4, 2.4] };
export const inaltimea = (fel, aer) => RIDICA[fel] * aer;
// În care despărțitură ajunge: 0 = nu trece nimic, 2 = ultima, a pufului.
export function despartitura(fel, aer, pereti) { const h = inaltimea(fel, aer); let n = 0; while (n < pereti.length && h > pereti[n]) n++; return n; }
// Ce se întâmplă la o treaptă de aer: 'slab' = puful nu ajunge; 'tare' = ajung și penele; 'bun' = doar puful.
export function sorteaza(aer, pereti) {
  const ultima = pereti.length, ajung = Object.keys(RIDICA).filter((f) => despartitura(f, aer, pereti) === ultima);
  return !ajung.includes('puf') ? 'slab' : ajung.length > 1 ? 'tare' : 'bun';
}

// ---- umplutul ---- Cântarul arată 1, 2 și 4: volumul crește cu cubul laturii, deci perna mare ia de patru ori cât cea mică.
export const CANTAR = { mica: 1, medie: 2, mare: 4 }, CANTAR_PLIN = 5;
const LARG = { jos: 0.2, sus: 0.4 };
export const limite = (tinta) => [tinta - LARG.jos, tinta + LARG.sus];
// Cât curge pe secundă: repede la început, apoi puțin câte puțin, ca degetul să aibă timp la semn.
export const curgerea = (g, tinta) => (g < tinta - 0.3 ? 0.95 : 0.32);
export const cumEUmpluta = (g, tinta) => { const [a, b] = limite(tinta); return g < a ? 'putin' : g <= b ? 'bun' : 'mult'; };
// O atingere pune o treime; cea dinainte de semn se oprește chiar pe el.
export const umpleAtins = (g, tinta) => (g < tinta - LARG.jos ? Math.min(tinta, g + Math.max(0.5, tinta / 3)) : g + 0.5);

// ---- proba ---- Gâsca sare pe pernă: doar cea plină și cusută o aruncă în sus.
export const DE_PROBAT = ['moale', 'deschisa', 'buna'];
// ---- cutiile ---- Fiecare mărime are cutia ei: prea mică, perna nu intră; prea mare, se plimbă prin ea.
const ORDINE = Object.keys(MARIMI);
export const inCutie = (perna, cutia) => { const d = ORDINE.indexOf(cutia) - ORDINE.indexOf(perna); return d < 0 ? 'mica' : d > 0 ? 'mare' : 'bun'; };
// Stivuitorul: furca trebuie să treacă de podeaua camionului. Ridicatul, în secunde de buton apăsat.
export const PODEA = 1.05, SUS_FURCA = 1.25, RIDICAT = 2.6, RIDICAT_ATINS = 0.9;

// ---- comanda ---- Câte perne din fiecare formă: întâi trei, din două forme, apoi șase, din toate.
export function comanda(nr, amesteca) { const f = amesteca(FORME), n = nr ? [3, 2, 1] : [2, 1, 0]; return Object.fromEntries(f.map((x, i) => [x, n[i]])); }
export const maiTrebuie = (com, facute, forma) => (facute[forma] ?? 0) < com[forma];
export const comandaGata = (com, facute) => FORME.every((f) => !maiTrebuie(com, facute, f));

// ---- fabrica mea ---- Ce se alege, pe rând. Umplutura schimbă cât de sus sare gâsca: vata e cea mai țeapănă, puful cel mai moale.
export const UMPLUTURI = ['puf', 'pene', 'vata'], PASI_LIBER = ['forma', 'marimea', 'desenul', 'umplutura'], PE_RAFT = 8;
export const SALT = { puf: { sus: 1.15, ori: 2, ritm: 0.5 }, pene: { sus: 0.8, ori: 3, ritm: 0.36 }, vata: { sus: 1.5, ori: 4, ritm: 0.4 } };
export const umpluturaBuna = bun(UMPLUTURI, 'puf');
export const pernaBuna = (p) => ({ forma: formaBuna(p?.forma), marime: marimeaBuna(p?.marime), panza: panzaBuna(p?.panza), umplutura: umpluturaBuna(p?.umplutura) });
export const peRaft = (lista, noua) => [...(Array.isArray(lista) ? lista : []), noua].map(pernaBuna).slice(-PE_RAFT);
