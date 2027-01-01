// Ecranul de acasă: o hartă cu patru locuri. Atingi unul, ursul merge până acolo și se deschid jocurile lui.
// Peisajul și gazdele sunt imagini (`acasa/`); ce se mișcă e desenat aici, peste ele.
import { DESENE, DOSARE, inel, stadiulDosarului, gazda, nazbatie } from './acasa.js';
import { MASINA_MICA } from './scene/roti.js';
import * as sunet from './sunet.js';

export const eSeara = (ora) => ora >= 19 || ora < 7;

// `zona`: unde se poate atinge; `gazda`: tălpile ei; `nume`: plăcuța; `drum`: pe unde merge ursul.
export const LOCURI = {
  atelier: { zona: 'M-100 10H400L470 235L330 318L270 330L256 378H-100Z', gazda: [312, 332, 168], nume: [150, 352], drum: [[440, 318], [352, 276]] },
  construim: { zona: 'M1233 10H700V235L800 378H1233Z', gazda: [836, 338, 168], nume: [985, 352], drum: [[700, 318], [772, 280]] },
  numere: { zona: 'M270 312H425V455L572 575L556 670H190V440Z', gazda: [505, 634, 158], nume: [345, 645], drum: [[470, 440], [440, 470]] },
  drumuri: { zona: 'M640 440H1233V744H728V600L640 590Z', gazda: [742, 608, 168], nume: [930, 690], drum: [[700, 455], [830, 520]] },
};
const ACASA = [566, 405], MARIME = 0.34;

const umbra = '<ellipse cy="66" rx="245" ry="22" fill="#23404a" opacity=".22"/>';
const placuta = (id, stadii) => {
  const [x, y] = LOCURI[id].nume, s = stadiulDosarului(id, stadii);
  return `<g transform="translate(${x} ${y})"><g class="placuta"><rect x="-74" y="-20" width="148" height="40" rx="20"/><text class="card-nume" y="7">${DOSARE[id].nume}</text><g transform="translate(82 0) scale(.78)">${inel(s.total, s)}</g></g></g>`;
};
const loc = (id, stadii) => `<g class="card loc-harta" role="button" aria-label="${DOSARE[id].nume}" data-joc="${id}"><path class="atins" d="${LOCURI[id].zona}"/>${gazda(DOSARE[id].gazda, ...LOCURI[id].gazda)}${placuta(id, stadii)}</g>`;
// Ultimul joc jucat, cu semnul roșu de pornire.
const continua = (id) => `<g transform="translate(640 672)"><g class="card continua" role="button" aria-label="Mai departe: ${DESENE[id].nume}" data-continua="${id}"><rect x="-80" y="-65" width="160" height="130" rx="30"/><g transform="translate(-6 -2) scale(.56)">${DESENE[id].desen}</g><g transform="translate(66 -50)"><circle r="21" fill="#e4572e" stroke="#fff" stroke-width="4"/><path d="M-6 -9L9 0L-6 9Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g></g></g>`;

const macara = `<g id="macara" transform="translate(716 226)" stroke-linejoin="round"><path class="mac-fier" d="M-9 0V-178H9V0M-9 -20L9 -50L-9 -80L9 -110L-9 -140L9 -170"/><g id="brat"><path class="mac-fier" d="M-46 -178H128M-46 -178L0 -206L128 -178"/><rect x="-54" y="-180" width="24" height="24" rx="4" fill="#59656b" stroke="#23404a" stroke-width="3"/><g id="carlig"><path d="M104 -178V-112" stroke="#23404a" stroke-width="3"/><path d="M84 -112H124V-94H84Z" fill="#c4643c" stroke="#23404a" stroke-width="3"/></g></g><rect x="-13" y="-184" width="26" height="24" rx="5" fill="#ffc42e" stroke="#23404a" stroke-width="3"/></g>`;
const liftul = '<g id="lift-cabina" transform="translate(0 500)"><path d="M369 0L394 11L420 0V36L394 48L369 36Z" fill="#ffb81c" stroke="#23404a" stroke-width="3" stroke-linejoin="round"/><circle cx="394" cy="26" r="8" fill="#8a5a3a" stroke="#23404a" stroke-width="2"/></g>';
const semafor = `<g transform="translate(826 448)"><path d="M0 0V54" stroke="#23404a" stroke-width="6" stroke-linecap="round"/><rect x="-13" y="-62" width="26" height="66" rx="10" fill="#23404a"/>${['#e2402f', '#ffc42e', '#34c759'].map((c, i) => `<circle class="bec-harta" cy="${-49 + i * 20}" r="7.5" fill="${c}"/>`).join('')}</g>`;
const nor = (seara) => `<g id="nor" fill="${seara ? '#6268a8' : '#fff'}"><path d="M0 0Q-4 -20 18 -20Q26 -38 46 -28Q62 -34 68 -18Q90 -20 88 0Z"/></g>`;

// `ultimul`: jocul de continuat; `alege(<loc>)` după drum; `continuaJocul()` direct, la atingere, ca sunetul să pornească și în Safari.
export function arataAcasa(svg, { stadii, ora, ultimul = null, alege, continuaJocul }) {
  const seara = eSeara(ora);
  svg.onpointerdown = null;
  svg.innerHTML = `<rect x="-2000" y="-1500" width="5200" height="1700" fill="${seara ? '#5d67a8' : '#cae8f7'}"/><rect x="-2000" y="200" width="5200" height="2300" fill="${seara ? '#365268' : '#9abd6d'}"/>
    ${/* pe ferestre foarte late, aceeași imagine în oglindă, de o parte și de alta */ ['translate(-200 0) scale(-1 1)', 'translate(2466 0) scale(-1 1)', ''].map((t) => `<image href="acasa/${seara ? 'seara' : 'zi'}.webp" x="-100" y="0" width="1333" height="744"${t && ` transform="${t}"`}/>`).join('')}
    <g pointer-events="none">${nor(seara)}${macara}${liftul}${semafor}</g>
    <g id="ursul" role="button" aria-label="Ursul" transform="translate(${ACASA})"><g id="urs-intors"><g transform="scale(${MARIME})">${umbra}${MASINA_MICA}</g></g></g>
    ${Object.keys(LOCURI).map((id) => loc(id, stadii)).join('')}${ultimul ? continua(ultimul) : ''}`;
  const toate = svg.querySelectorAll('.card');
  if (!toate.length) return;
  misca(svg);
  let ales = false;
  const urs = svg.querySelector('#ursul'), intors = svg.querySelector('#urs-intors');
  urs.addEventListener('pointerup', () => { if (!ales) { sunet.claxon(); gsap.fromTo(intors, { y: 0 }, { y: -16, duration: 0.14, repeat: 3, yoyo: true, ease: 'power2.out' }); } });
  for (const el of toate) {
    const apasat = el.querySelector('.placuta') ?? el;
    el.addEventListener('pointerdown', () => gsap.to(apasat, { scale: 0.92, duration: 0.1, transformOrigin: '50% 50%' }));
    for (const tip of ['pointerleave', 'pointercancel', 'pointerup']) el.addEventListener(tip, () => gsap.to(apasat, { scale: 1, duration: 0.15 }));
    el.addEventListener('pointerup', () => {
      if (ales) return;
      ales = true;
      if (el.dataset.continua) { sunet.prinde(); continuaJocul(); return; }
      const { drum } = LOCURI[el.dataset.joc];
      nazbatie(el.querySelector('.gazda'));
      if (drum[0][0] < ACASA[0]) gsap.set(intors, { scaleX: -1, transformOrigin: '50% 50%' });
      gsap.to(urs.querySelectorAll('.roata'), { rotation: 540, transformOrigin: '50% 50%', duration: 0.85, ease: 'none' });
      gsap.timeline({ onComplete: () => alege(el.dataset.joc) })
        .to(urs, { x: drum[0][0], y: drum[0][1], duration: 0.45, ease: 'power1.in' })
        .to(urs, { x: drum[1][0], y: drum[1][1], scale: 0.8, duration: 0.4, ease: 'power1.out' });
    });
  }
}

// Viața de pe hartă. Totul e GSAP: `opreste()` din joc.js o stinge la plecare.
function misca(svg) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const q = (s) => svg.querySelector(s), gazde = [...svg.querySelectorAll('.gazda')], becuri = svg.querySelectorAll('.bec-harta');
  gazde.forEach((g, i) => gsap.fromTo(g.querySelector('.leagan'), { rotation: -1.6 }, { rotation: 1.6, transformOrigin: '50% 100%', smoothOrigin: false, duration: 1.5 + i * 0.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
  // Câte o năzbâtie, pe rând, fără sunet.
  let rand = 0;
  const urmatoarea = () => { nazbatie(gazde[rand++ % gazde.length], false); gsap.delayedCall(5, urmatoarea); };
  gsap.delayedCall(3, urmatoarea);
  gsap.fromTo(q('#nor'), { x: -220, y: 52 }, { x: 1260, y: 52, duration: 90, repeat: -1, ease: 'none' });
  gsap.fromTo(q('#brat'), { scaleX: 1 }, { scaleX: -0.75, svgOrigin: '0 -178', duration: 6, repeat: -1, yoyo: true, repeatDelay: 1.5, ease: 'sine.inOut' });
  gsap.fromTo(q('#carlig'), { y: 0 }, { y: 46, duration: 3, repeat: -1, yoyo: true, repeatDelay: 1, ease: 'sine.inOut' });
  gsap.fromTo(q('#lift-cabina'), { x: 0, y: 502 }, { x: 0, y: 412, duration: 3.2, repeat: -1, yoyo: true, repeatDelay: 1.2, ease: 'sine.inOut' });
  const culoare = (i) => gsap.set(becuri, { opacity: (k) => (k === i ? 1 : 0.22) });
  culoare(0);
  gsap.timeline({ repeat: -1 }).call(culoare, [2], 3).call(culoare, [1], 6).call(culoare, [0], 7).to({}, { duration: 0.1 }, 7);
}
