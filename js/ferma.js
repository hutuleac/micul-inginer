// „Ferma noastră”: unde stă fiecare lucru, ce crește, cine ce mănâncă, comenzile de la piață. Fără DOM.
export const ETAPE = ['grajdul', 'silozul', 'gardul', 'sera', 'aratul', 'semanatul', 'udatul', 'recolta', 'hrana', 'mulsul', 'ouale', 'piata', 'ziua', 'podul', 'fantana', 'gradina', 'moara', 'painea', 'livada', 'stupii', 'fanul', 'furtuna', 'sarbatoarea', 'libera'];

// ---- locurile ---- mijlocul (x, z) și cât ocupă: `l` pe lățime, `a` în adâncime.
export const LOC = {
  grajd: { x: -6.4, z: -4.6, l: 5, a: 3.8 },
  siloz: { x: -2, z: -5, l: 2.4, a: 2.4 },
  cotet: { x: 1.4, z: -4.9, l: 2.2, a: 1.8 },
  sera: { x: 6.2, z: -4.7, l: 5, a: 2.8 },
  tarc: { x: -6, z: 2.4, l: 6.4, a: 4.8 },
  camp: { x: 4.4, z: 2.2, l: 8.4, a: 5.1 },
};
export const DRUM_Z = 8.1;

// ---- câmpul ---- trei fâșii, de la cea din spate la cea din față.
export const PLANTE = ['grau', 'porumb', 'floare'];
export const FASIE = LOC.camp.a / PLANTE.length;
export const fasieZ = (i) => LOC.camp.z - LOC.camp.a / 2 + FASIE * (i + 0.5);
export const CAPAT = LOC.camp.l / 2;
// Ce e pe câmp la începutul rundei `n`: 0 iarbă, 1 arat, 2 semănat, 3 crescut și copt, 4 miriște.
export const campul = (n) => (n < 5 ? 0 : n === 5 ? 1 : n === 6 ? 2 : n === 7 || n > 11 ? 3 : 4);
// Mersul pe o fâșie: vehiculul se duce după deget, cel mult `iute` metri pe secundă și niciodată înapoi. `k` e cât a făcut, 0–1.
export const inainteaza = (k, vreau, s, iute = 4.2) => Math.min(1, Math.max(k, Math.min(vreau, k + (iute * s) / LOC.camp.l)));

// ---- construitul ----
export const GRAJD = ['schelet', 'pereti', 'acoperis'], SILOZ = ['mare', 'mijlociu', 'mic', 'capac'];
export const eRandul = (ordine, puse, fel) => ordine[puse] === fel;
// Ușile grajdului, lățime și înălțime. Vaca are 0,85 pe lățime și 1,65 cu tot cu coarne.
export const VACA = { l: 0.85, h: 1.65 };
export const USI = [{ fel: 'joasa', l: 1.5, h: 0.95 }, { fel: 'ingusta', l: 0.55, h: 2 }, { fel: 'buna', l: 1.5, h: 2 }];
export const incape = (u) => u.l > VACA.l && u.h > VACA.h;
// Golurile din fața țarcului, de la stânga: începutul și lungimea. Scândura trebuie să fie exact cât golul.
export const GOLURI = [{ x: -8.8, l: 1 }, { x: -7.2, l: 2.2 }, { x: -4.5, l: 1.6 }];
export const potrivire = (gol, scandura) => Math.sign(Math.round((scandura - gol) * 10));
// Prin ce trece lumina și ce oprește frigul.
export const HUSE = { sticla: { lumina: true, cald: true }, tabla: { lumina: false, cald: true }, plasa: { lumina: true, cald: false } };
export const cresc = (h) => HUSE[h].lumina && HUSE[h].cald;

// ---- udatul ---- Aspersorul udă un cerc; bun e locul din care ajunge la toate cele trei fâșii.
export const RAZA = 2.9;
export const ASPERSOR = [{ x: 4.4, z: 2.2 }, { x: 0.9, z: 5.6 }, { x: 8, z: -1.4 }];
export const udate = (p) => PLANTE.map((_, i) => i).filter((i) => { const dx = Math.max(0, Math.abs(p.x - LOC.camp.x) - CAPAT), dz = Math.abs(p.z - fasieZ(i)); return Math.hypot(dx, dz) < RAZA - FASIE / 2; });

// ---- animalele ----
export const MANCARE = { vaca: 'fan', gaina: 'boabe', iepure: 'morcov', porc: 'mar' };
export const MULSORI = 6, OUA = [1, 0, 2, 1]; // câte ouă sunt în fiecare cuib; în cel gol e un pui
export const totalOua = OUA.reduce((a, b) => a + b, 0);

// ---- piața ---- Ce cere fiecare: de câte ori fiecare lucru.
export const MARFA = ['lapte', 'oua', 'dovleac'];
export const COMENZI = [['lapte', 'dovleac'], ['oua', 'oua', 'lapte'], ['dovleac', 'oua', 'lapte'], ['lapte', 'lapte', 'dovleac'], ['oua', 'dovleac', 'dovleac']];
export const maiTrebuie = (comanda, puse) => MARFA.flatMap((m) => Array(Math.max(0, comanda.filter((c) => c === m).length - puse.filter((c) => c === m).length)).fill(m));

// ---- seara ---- unde doarme fiecare
export const DOARME = { vaca: 'grajd', gaina: 'cotet', oaie: 'tarc' };

// ==== pământul nou, de peste pârâu (rundele 14–23) ==== Are camera lui și nu se amestecă cu ferma veche: locurile de aici nu intră în `LOC`, altfel ar scoate animale din ferma salvată.
export const CURTE_X = 24.6;
export const PARAU = { x: 12.6, l: 2.6 };
export const LOC2 = {
  fantana: { x: 17.2, z: -5.4, l: 5.4, a: 1.8 },
  gradina: { x: 18.6, z: 0.9, l: 7.4, a: 6.6 },
  moara: { x: 24.3, z: -5.4, l: 3.4, a: 3.2 },
  cuptor: { x: 28.6, z: -5.2, l: 3, a: 2.2 },
  livada: { x: 33, z: -4.6, l: 4.4, a: 4.4 },
  stupi: { x: 32.4, z: 1.2, l: 4.6, a: 3 },
  fan: { x: 25.9, z: -1.7, l: 3.8, a: 1.8 },
  masa: { x: 26.4, z: 2.6, l: 5, a: 3.2 },
};

// ---- 14. podul ---- Grinda trebuie să ajungă de pe un mal pe celălalt și să țină cât e de greu cine trece.
export const GRINZI = { scurta: { l: 1.9, tine: 6 }, subtire: { l: 3.6, tine: 1 }, groasa: { l: 3.6, tine: 6 } }, TRACTOR_GREU = 4;
export const ajunge = (g) => GRINZI[g].l > PARAU.l;
export const tine = (g, greu = TRACTOR_GREU) => GRINZI[g].tine >= greu;
// Stâlpul de sub pod: grinda se lasă după cea mai lungă bucată rămasă fără sprijin.
export const STALPI = [-0.95, 0, 0.95];
export const faraSprijin = (x) => PARAU.l / 2 + Math.abs(x);
export const PUNTE = 6; // câte scânduri are podul
// Cât de sus e podul la `dx` metri de mijlocul pârâului: urcuș, drept, coborâș.
export const PE_POD = 0.5;
export const inaltPod = (dx) => PE_POD * Math.max(0, Math.min(1, (3.2 - Math.abs(dx)) / 1.4));

// ---- 15. fântâna ---- Țeava merge în dreapta, cotește și coboară în jgheab. Dopul trebuie să fie cât gaura.
export const TEVI = ['lunga', 'cot', 'scurta'], GAURA = 0.13, DOPURI = { mic: 0.07, bun: 0.13, mare: 0.21 };
export const POMPE = 5;

// ---- 16. grădina ---- Fiecare stăvilar duce apa la alt strat decât cel din dreptul lui: șanțul se urmărește cu ochii.
export const SANTURI = [1, 2, 0];
export const stavilarul = (strat) => SANTURI.indexOf(strat);

// ---- 17. moara ---- Dinții au toți aceeași mărime, deci raza hotărăște câți sunt. O roată bună atinge ambele vecine.
export const DINTE = 0.04, ROTI = { mica: 0.36, mijlocie: 0.52, mare: 0.72 }, AX = { sus: 0.4, jos: 0.56 };
export const AXE = [[0, 4.5], [0.5, 3.498], [-0.1, 2.6], [0.1, 1.702]]; // de la aripi la piatră
export const dintii = (r) => Math.round(r / DINTE);
export const angrenaj = (d, r1, r2) => Math.sign(Math.round((r1 + r2 - d) * 25)) || 0; // −1 nu ajunge, 0 se potrivesc, 1 nu are loc
export const intreAxe = (i) => Math.hypot(AXE[i + 1][0] - AXE[i][0], AXE[i + 1][1] - AXE[i][1]);
export const ROTI_BUNE = ['mare', 'mica'];
export const invarte = (viteza, r1, r2) => (-viteza * r1) / r2;
export const SACI = 3;

// ---- 18. pâinea ---- Ce intră în aluat și cât de departe de foc stă pâinea.
export const ALUAT = { faina: true, apa: true, sare: true, cizma: false };
export const LEMNE = { uscate: 'arde', ude: 'fum', piatra: 'nimic' };
export const LA_FOC = [0.55, 1.25, 1.95];
export const coace = (d) => (d < 0.9 ? 'arsa' : d < 1.6 ? 'rumena' : 'cruda');

// ---- 19. livada ---- Merele se rostogolesc peste site, pe rând; fiecare cade în prima gaură mai mare decât el.
export const SITE = { mica: 0.3, mijlocie: 0.42, mare: 0.56 }, MERE = [0.22, 0.36, 0.5, 0.36, 0.22, 0.5, 0.22, 0.36, 0.36], SITE_BUNE = ['mica', 'mijlocie', 'mare'];
export const cade = (mar, site) => site.findIndex((s) => SITE[s] > mar);
export const SCUTURI = 4;

// ---- 20. stupii ---- Centrifuga are patru locuri; se scutură dacă greutatea nu e la fel de o parte și de alta.
export const FLORI_CU_NECTAR = 4;
export const dezechilibru = (locuri) => Math.hypot(locuri.reduce((s, i) => s + Math.cos((i * Math.PI) / 2), 0), locuri.reduce((s, i) => s + Math.sin((i * Math.PI) / 2), 0)) > 0.01;

// ---- 21. fânul ---- Remorca are roțile la mijloc: se înclină spre partea cu mai mult.
export const REMORCA = [{ pusi: [-1.1], locuri: [-0.35, 0.4, 1.1] }, { pusi: [-1.1, 1.1, 0.4], locuri: [-1.1, -0.4, 1.1] }, { pusi: [-1.1, 1.1, 0.4, -0.4, 0.75], locuri: [-0.75, 0, 0.75] }];
// Pe ce rând vine un balot pus la `x`: deasupra celui mai de sus pe care se sprijină.
export const rand = (pusi, x) => pusi.reduce((sus, q, i) => (Math.abs(q - x) < 0.5 ? Math.max(sus, 1 + rand(pusi.slice(0, i), q)) : sus), 0);
export const inclinare = (baloti) => { const s = Math.round(baloti.reduce((a, b) => a + b, 0) * 100) / 100; return Math.max(-0.16, Math.min(0.16, s * 0.12)); };
export const drept = (r) => r.locuri.find((x) => inclinare([...r.pusi, x]) === 0);

// ---- 22. furtuna ---- Peticul acoperă toată gaura și nu lasă apa; zăvorul ține vântul.
export const PUI = 6, SPARTURA = 0.7;
export const PETICE = { mic: { l: 0.45, plin: true }, plasa: { l: 1.15, plin: false }, bun: { l: 1.15, plin: true } };
export const nuPloua = (p) => PETICE[p].plin && PETICE[p].l > SPARTURA;
export const ZAVOARE = { ata: 1, creanga: 2, bara: 5 }, VANT = 4;

// ---- 23. sărbătoarea ---- Cântarul stă drept când greutățile fac cât dovleacul.
export const CANTAR = [{ dovleac: 3, pus: 1 }, { dovleac: 5, pus: 2 }], GREUTATI = [1, 2, 3];
export const maiGreu = ({ dovleac, pus }, g) => Math.sign(pus + g - dovleac);
export const LADA = 10;
export const FANIOANE = ['rosu', 'galben', 'albastru', 'rosu', 'galben', 'albastru', 'rosu', 'galben', 'albastru'], LIPSA = [4, 8];

// ---- ferma liberă ---- Treaba care urmează pe o fâșie, după cum arată ea acum (ca la `campul`).
export const TREABA = ['ara', 'seamana', 'uda', 'taie', 'ara'];
export const dupaTreaba = (stare) => (stare === 4 ? 1 : stare + 1);
export const DE_PUS = ['vaca', 'oaie', 'porc', 'gaina', 'iepure', 'copac', 'dovleac'];
export const CEL_MULT = 14;
const inauntru = (o, x, z, m) => Math.abs(x - o.x) < o.l / 2 + m && Math.abs(z - o.z) < o.a / 2 + m;
// Se poate pune oriunde pe iarbă: nu în clădiri, nu pe câmp, nu pe drum. În țarc, da.
export const ePeIarba = (x, z) => Math.abs(x) < 9.6 && z > -7.4 && z < DRUM_Z - 1.2 && !Object.entries(LOC).some(([k, o]) => k !== 'tarc' && inauntru(o, x, z, 0.35));
// Cel mai apropiat loc bun, căutat în cercuri tot mai mari, la un metru de ce e în `ocupate`. Rotunjit, ca salvarea să nu-l mute.
export function locBun(x, z, ocupate = []) {
  const rotund = (v) => +v.toFixed(2);
  for (let r = 0; r < 24; r += 0.4) for (let i = 0; i < 16; i++) {
    const p = { x: rotund(x + r * Math.cos(i * 0.3927)), z: rotund(z + r * Math.sin(i * 0.3927)) };
    if (ePeIarba(p.x, p.z) && ocupate.every((o) => Math.hypot(o.x - p.x, o.z - p.z) >= 1)) return p;
  }
  return { x: 0, z: 6 };
}
// Ce s-a salvat, curățat de orice nu se potrivește.
export function citita(t) {
  const fasii = PLANTE.map((_, i) => (Number.isInteger(t?.fasii?.[i]) && t.fasii[i] >= 0 && t.fasii[i] < 5 ? t.fasii[i] : 3));
  const puse = (Array.isArray(t?.puse) ? t.puse : []).filter((p) => DE_PUS.includes(p?.fel) && ePeIarba(p.x, p.z)).slice(0, CEL_MULT).map(({ fel, x, z }) => ({ fel, x, z }));
  return { fasii, puse };
}
