// Un loc de pe hartă, pe dinăuntru: peisajul lui, gazda și jocurile ca obiecte care se mișcă. Atins, obiectul sare, sună ca el și pornește jocul.
// Imagini: `acasa/loc-<loc>.webp` (și `-seara`), `acasa/joc-<joc>.webp`. Ce se mișcă peste ele e desenat aici.
import { JOCURI, imagineaJocului, DOSARE, inel, gazda, nazbatie, ascultaGazda } from './acasa.js';
import * as sunet from './sunet.js';

const LAT = 214, INALT = 168; // cutia unui obiect; tălpile lui stau la y = 0
// Două rânduri, oricâte jocuri vin (până la 12); cel din față e puțin mai mare și mai răsfirat. `y` e la tălpi, sub el încape plăcuța.
export function locInDosar(i, n) {
  const peRand = Math.max(3, Math.ceil(n / 2)), rand = Math.floor(i / peRand), pe = Math.min(peRand, n - rand * peRand), fata = rand === 1;
  const pas = Math.min(fata ? 276 : 250, 1090 / peRand), marime = Math.min(fata ? 1.04 : 0.96, (pas - 12) / LAT);
  return { x: 566 + ((i % peRand) - (pe - 1) / 2) * pas, y: fata ? 604 : 384, l: LAT * marime, h: INALT * marime, marime };
}

// Cum se mișcă fiecare și cum sună la atingere. `fum`: de unde iese, în cutia obiectului.
const merge = 'merge', tremura = 'tremura', leagana = 'leagana', sapa = 'sapa';
const VIATA = {
  roti: [leagana, 'claxon'], rampa: [leagana, 'claxon'], defect: [tremura, 'nuPorneste', { fum: [-52, -112] }], motor: [tremura, 'porneste', { fum: [44, -150] }], desfa: [leagana, 'pistol'], masina: [merge, 'claxon', { faruri: [[-88, -46], [-46, -30]] }],
  drum: [leagana, 'lemn'], robot: [merge, 'boing'], semafor: [null, 'sonerie', { becuri: [[60, -142], [60, -130], [60, -118]] }], curse: [tremura, 'vruum'], liber: [null, 'tren', { fum: [-62, -132] }], oras: [null, 'claxon'],
  utilaje: [sapa, 'camion'], casa: [null, 'lemn'], creste: [null, 'pleosc'], bloc: [null, 'claxonMare'], fabrica: [null, 'panza'], ferma: [leagana, 'vaca'], forme: [leagana, 'prinde'], construiesc: [leagana, 'lemn'], blocul: [null, 'sonerie'],
  lift: [null, 'sonerie'], statia: [merge, 'claxonMare'], cate: [merge, 'claxonMare'], scade: [leagana, 'aer'], remorca: [merge, 'camion'], perechi: [leagana, 'pistol'], ridica: [merge, 'aer'], convoi: [merge, 'claxon'],
};

const peste = ({ faruri, becuri } = {}) => `${(faruri ?? []).map(([x, y]) => `<circle class="far" cx="${x}" cy="${y}" r="13" fill="#fff6b8" opacity="0"/>`).join('')}${(becuri ?? []).map(([x, y], i) => `<circle class="bec-loc" cx="${x}" cy="${y}" r="5" fill="${['#ff5a46', '#ffc42e', '#45e070'][i]}"/>`).join('')}`;
function obiect(id, l, stadiu, seara) {
  const { nume } = JOCURI[id], lat = Math.max(96, nume.length * 9.4 + 34);
  return `<g transform="translate(${l.x} ${l.y}) scale(${l.marime})"><g class="piesa card obiect" role="button" aria-label="${nume}" data-joc="${id}"><rect class="atins" x="${-LAT / 2}" y="${-INALT}" width="${LAT}" height="${INALT + 42}"/>
    <ellipse cy="-8" rx="92" ry="20" fill="${seara ? '#ffe9a8' : '#23404a'}" opacity="${seara ? 0.34 : 0.15}"/><g class="sare"><g class="viu">${imagineaJocului(id, -LAT / 2, -INALT, LAT, INALT)}${peste(VIATA[id]?.[2])}</g></g>
    <g transform="translate(${stadiu ? -16 : 0} 0)"><g transform="translate(0 20)"><rect class="placa${stadiu ? '' : ' libera'}" x="${-lat / 2}" y="-17" width="${lat}" height="34" rx="17"/><text class="card-nume" y="6">${nume}</text></g>${stadiu ? `<g transform="translate(${lat / 2 + 8} 20) scale(.66)">${inel(stadiu.total, stadiu)}</g>` : ''}</g></g></g>`;
}

// Cele libere, fără runde, au plăcuța galbenă.
export function arataDosar(svg, alege, stadii, dosar, seara = false) {
  const { nume, jocuri, gazda: cine } = DOSARE[dosar], lat = nume.length * 27 + 76, imagine = `acasa/loc-${dosar}${seara ? '-seara' : ''}.webp`;
  svg.onpointerdown = null;
  svg.innerHTML = `${/* pe ferestre foarte late, aceeași imagine în oglindă, de o parte și de alta */ ['translate(-200 0) scale(-1 1)', 'translate(2466 0) scale(-1 1)', ''].map((t) => `<image href="${imagine}" x="-100" y="0" width="1333" height="744" preserveAspectRatio="none"${t && ` transform="${t}"`}/>`).join('')}
    <g transform="translate(600 62)"><rect class="placa" x="${-lat / 2}" y="-35" width="${lat}" height="70" rx="35"/><text class="loc-nume" y="17">${nume}</text></g>${gazda(cine, 600 - lat / 2 - 62, 176, 160)}
    ${jocuri.map((id, i) => obiect(id, locInDosar(i, jocuri.length), stadii[id], seara)).join('')}`;
  const toate = [...svg.querySelectorAll('.obiect')];
  if (!toate.length) return;
  const g = ascultaGazda(svg);
  let ales = false;
  for (const el of toate) {
    const corp = el.querySelector('.sare');
    gsap.set(corp, { svgOrigin: '0 0' }); // tălpile: altfel, la prima micșorare, obiectul fuge de la locul lui
    el.addEventListener('pointerdown', () => { if (!ales) gsap.to(corp, { scaleX: 1.08, scaleY: 0.86, duration: 0.1, overwrite: true }); });
    for (const tip of ['pointerleave', 'pointercancel']) el.addEventListener(tip, () => { if (!ales) gsap.to(corp, { scaleX: 1, scaleY: 1, duration: 0.2, overwrite: true }); });
    el.addEventListener('pointerup', () => {
      if (ales) return;
      ales = true;
      sunet[VIATA[el.dataset.joc]?.[1] ?? 'prinde']();
      gsap.timeline({ onComplete: () => alege(el.dataset.joc) }).to(corp, { y: -34, scaleX: 0.95, scaleY: 1.1, duration: 0.17, ease: 'power2.out', overwrite: true }).to(corp, { y: 0, scaleX: 1, scaleY: 1, duration: 0.17, ease: 'power2.in' });
    });
  }
  misca(svg, toate, g);
}

// Viața din loc. Totul e GSAP: `opreste()` din joc.js o stinge la plecare.
function misca(svg, toate, g) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.fromTo(toate.map((el) => el.querySelector('.sare')), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'back.out(1.8)' });
  for (const [i, el] of toate.entries()) {
    const [fel, , { fum, faruri, becuri } = {}] = VIATA[el.dataset.joc] ?? [], viu = el.querySelector('.viu'), du = 1.3 + (i % 3) * 0.25;
    if (fel === merge) gsap.fromTo(viu, { x: 7, y: -4 }, { x: -7, y: 4, duration: du, repeat: -1, yoyo: true, repeatDelay: 0.5, ease: 'sine.inOut' });
    if (fel === tremura) gsap.fromTo(viu, { x: -0.9, y: 0 }, { x: 0.9, y: -1.2, duration: 0.07, repeat: -1, yoyo: true, ease: 'none' });
    if (fel === leagana) gsap.fromTo(viu, { rotation: -1.1 }, { rotation: 1.1, svgOrigin: '0 0', duration: du, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    if (fel === sapa) gsap.fromTo(viu, { rotation: 2.5 }, { rotation: -3, svgOrigin: '50 -20', duration: 1.6, repeat: -1, yoyo: true, repeatDelay: 0.3, ease: 'power2.inOut' });
    if (fum) for (let k = 0; k < 3; k++) {
      viu.insertAdjacentHTML('beforeend', `<circle cx="${fum[0]}" cy="${fum[1]}" r="8" fill="#e8eef0" stroke="#23404a" stroke-opacity=".25" opacity="0"/>`);
      gsap.fromTo(viu.lastElementChild, { y: 0, x: 0, scale: 0.4, opacity: 0.85 }, { y: -38, x: 12, scale: 1.7, opacity: 0, transformOrigin: '50% 50%', duration: 1.8, delay: k * 0.6, repeat: -1, ease: 'power1.out' });
    }
    if (faruri) gsap.timeline({ repeat: -1, repeatDelay: 3 }).to(viu.querySelectorAll('.far'), { opacity: 0.85, duration: 0.12, repeat: 3, yoyo: true });
    if (becuri) { const b = viu.querySelectorAll('.bec-loc'), c = (k) => gsap.set(b, { opacity: (j) => (j === k ? 1 : 0) }); c(0); gsap.timeline({ repeat: -1 }).call(c, [2], 2.4).call(c, [1], 4.8).call(c, [0], 5.6).to({}, { duration: 0.1 }, 5.6); }
  }
  // Din când în când, unul sare singur sau gazda face o năzbâtie.
  let rand = 0;
  const urmatorul = () => {
    if (rand % 3 === 2) nazbatie(g, false);
    else gsap.fromTo(toate[(rand * 5 + 1) % toate.length].querySelector('.sare'), { y: 0 }, { y: -16, duration: 0.2, repeat: 3, yoyo: true, ease: 'power2.out' });
    rand++;
    gsap.delayedCall(2.6, urmatorul);
  };
  gsap.delayedCall(2.5, urmatorul);
}
