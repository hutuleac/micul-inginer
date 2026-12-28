// Un pas de ales, înainte de plecare: câteva variante, toate bune. Jocul merge mai departe după orice alegere.
import { FELURI, ceSeAlege, felulDeSus, alese, tine, imbraca, reseteaza } from './alegeri.js';
import { varianta } from './desen-alegeri.js';
import { piese, apar, gest } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataUna, ascundeMana } from './mana.js';
import * as sunet from './sunet.js';

const JOS = { fond: [118, 560, 1004, 178], locuri: Array.from({ length: 6 }, (_, i) => ({ x: 206 + i * 166, y: 652 })), laTinta: ({ y }) => y < 540 };
// Când se schimbă ceva de jos, de pe pământ, tava stă sus, sub balon.
const SUS = { fond: [118, 100, 1004, 178], locuri: JOS.locuri.map(({ x }) => ({ x, y: 192 })), laTinta: ({ y }) => y > 300 };
// La lift, blocul ocupă toată stânga: variantele stau pe două rânduri, în locul butoanelor.
const DREAPTA = { fond: [642, 324, 484, 400], locuri: Array.from({ length: 6 }, (_, i) => ({ x: 724 + (i % 3) * 160, y: 426 + Math.floor(i / 3) * 190 })), laTinta: ({ x }) => x < 620 };

let acumE = null, deschisa = null; // jocul, runda și vocea de acum, puse de joc.js
export const rundaDeAcum = (joc, runda, voce) => { acumE = { joc, runda, voce }; };
export function pasAlegere() { if (!deschisa) return false; deschisa.pas(); return true; }
// Întoarce true dacă era ceva deschis.
export function inchideAlegerea() { const era = !!deschisa; deschisa?.opreste(); deschisa = null; return era; }

// `tinta`: unde zboară varianta aleasă; `fel`: cerut de scenă, altfel după rundă; `cheie` și `variante`: când alegerea e doar a unui lucru anume, nu a tuturor jocurilor; `vehicul`: la cele văzute de sus, ce vehicul e; `pus(id)`: ce mai face scena. Dacă runda n-are de ales, `apoi` pornește direct.
export function deAles(svg, { fel: cerut, cheie, variante, sus, tinta = { x: 566, y: 380 }, vehicul, pus }, apoi) {
  const { voce } = acumE;
  let fel = cerut ?? ceSeAlege(acumE.joc, acumE.runda);
  if (fel === 'sus') fel = felulDeSus(vehicul ?? '');
  if (!fel) { apoi(); return; }
  svg.querySelector('[data-sarbatoare]')?.remove(); // altfel atingerea ar sări peste alegere
  const { fond: [x, y, w, h], locuri, laTinta } = fel === 'lift' ? DREAPTA : sus || ['joaca', 'gard'].includes(fel) ? SUS : JOS, acum = alese()[cheie ?? fel] ?? (cheie && 'original');
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="de-ales"><rect class="fond-ales" x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/>${(variante ?? FELURI[fel]).map((v) => `<g class="piesa" data-ales="${v.id}"><rect class="atins" x="-76" y="-80" width="152" height="164"/>${v.id === acum ? '<circle class="ales-acum" r="78"/>' : ''}${varianta(fel, v)}</g>`).join('')}</g>`);
  const g = svg.querySelector('#de-ales'), lista = [...g.querySelectorAll('.piesa')].map((el, i) => ({ el, id: el.dataset.ales, acasa: locuri[i] }));
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => arataUna(lista.map((p) => p.acasa), tinta) }), atins = () => indiciu.atins();
  let activ = true;
  svg.addEventListener('pointerdown', atins, true);
  g.addEventListener('pointerdown', (e) => e.stopPropagation()); // la 3D, scena ar lua ea degetul
  const opreste = () => { activ = false; indiciu.opreste(); svg.removeEventListener('pointerdown', atins, true); };

  function pune(p) {
    opreste();
    deschisa = null;
    tine(cheie ?? fel, p.id);
    gsap.to(lista.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
    gsap.to(g.firstElementChild, { autoAlpha: 0, duration: 0.3 });
    gsap.to(p.el, { x: tinta.x, y: tinta.y, scale: 1.15, duration: 0.45, ease: 'power2.inOut', overwrite: true });
    gsap.delayedCall(0.45, () => { if (cheie || p.id.startsWith('#')) sunet.pleosc(); else sunet.prinde(); if (!cheie) imbraca(fel, p.id); pus?.(p.id); gsap.to(p.el, { autoAlpha: 0, scale: 1.7, duration: 0.3 }); });
    gsap.delayedCall(1.3, () => { g.remove(); laLoc(); apoi(); });
  }
  piese(svg, lista, { activ: () => activ, ridica: sunet.ia, laTinta, pus: pune });
  gsap.from(g.firstElementChild, { autoAlpha: 0, duration: 0.25 });
  apar(lista);
  deschisa = { opreste() { opreste(); g.remove(); laLoc(); }, pas: () => pune(lista.find((p) => p.id !== acum)) };
  const laLoc = voce.trecator(`ales-${fel}`);
  indiciu.asteapta();
}

const DIN_NOU = ['masina', 'palarie', 'abtibild'];
const BURETE = '<g stroke="#23404a" stroke-width="4" stroke-linejoin="round"><rect x="-44" y="-8" width="88" height="48" rx="14" fill="#ffd45e"/><path fill="#5cc4a0" d="M-44 -8V-14Q-44 -22 -30 -22H30Q44 -22 44 -14V-8Z"/><g fill="#fff"><circle cx="-24" cy="-44" r="13"/><circle cx="8" cy="-52" r="9"/><circle cx="30" cy="-38" r="6"/></g></g>';
// Desenul fiecărui lucru arată ce e ales acum.
const semn = (fel) => (fel === 'din-nou' ? BURETE : varianta(fel, FELURI[fel].find((v) => v.id === alese()[fel]) ?? FELURI[fel][fel === 'abtibild' ? 1 : 0]));

// Butonul din dreapta sus, pentru vopsea, pălărie și abțibild, oricând jocul așteaptă. Deschide trei lucruri de schimbat și buretele, care le șterge pe toate trei.
// `tinta(fel)`: unde zboară varianta aleasă; `pauza` și `reia`: indiciul scenei.
export function butonAlegeri(svg, { activ, tinta, pauza, reia }) {
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', '<g id="b-alegeri" class="piesa" transform="translate(1062 92)"><rect class="tava" x="-64" y="-64" width="128" height="128" rx="28"/><g></g></g>');
  const b = svg.querySelector('#b-alegeri');
  const imbracaButonul = () => { b.lastElementChild.innerHTML = `<g transform="translate(-14 10) scale(.8)">${semn('masina')}</g><g transform="translate(20 -22) scale(.6)">${semn('palarie')}</g>`; };
  let aratat = true; // ce vrea scena; tava deschisă ascunde butonul oricum
  const gata = () => {
    if (!b.isConnected) return; // runda s-a schimbat între timp
    b.style.display = aratat ? '' : 'none';
    imbracaButonul();
    if (activ()) reia();
  };

  function deschide() {
    pauza();
    b.style.display = 'none';
    // Vălul ține degetul departe de scenă; atins pe lângă tavă, închide fără să schimbe nimic.
    svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="val-alegeri"><rect x="-2000" y="-1500" width="5200" height="3800" fill="transparent"/></g><g id="meniu-ales"><rect class="fond-ales" x="118" y="560" width="1004" height="178" rx="30"/>${[...DIN_NOU, 'din-nou'].map((fel) => `<g class="piesa" data-din-nou="${fel}"><rect class="atins" x="-76" y="-80" width="152" height="164"/><g></g></g>`).join('')}</g>`);
    const val = svg.querySelector('#val-alegeri'), meniu = svg.querySelector('#meniu-ales');
    const lista = [...meniu.querySelectorAll('.piesa')].map((el, i) => ({ el, fel: el.dataset.dinNou, acasa: { x: 344 + i * 184, y: 652 } }));
    const deseneaza = () => lista.forEach((p) => { p.el.lastElementChild.innerHTML = semn(p.fel); });
    const scoate = () => { val.remove(); meniu.remove(); };
    const inchide = () => { deschisa = null; scoate(); gata(); };
    for (const el of [val, meniu]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
    gest(svg, val, { activ: () => !!deschisa, atinge: () => { inchideAlegerea(); scoate(); gata(); } });
    piese(svg, lista, {
      activ: () => meniu.isConnected, ridica: sunet.ia, laTinta: ({ y }) => y < 540,
      pus(p) {
        gsap.to(p.el, { ...p.acasa, scale: 1, duration: 0.25 });
        if (p.fel === 'din-nou') { reseteaza(DIN_NOU); sunet.pleosc(); deseneaza(); return; }
        meniu.remove();
        deschisa = null;
        deAles(svg, { fel: p.fel, tinta: tinta(p.fel) }, () => { val.remove(); gata(); });
      },
    });
    deseneaza();
    apar(lista);
    deschisa = { opreste: scoate, pas: inchide };
  }
  imbracaButonul();
  gest(svg, b, { activ: () => activ() && !deschisa && !b.style.display, atinge: deschide });
  function arata(da) {
    aratat = da;
    // Jocul a pornit mai departe cu tava deschisă (roată lăsată cu alt deget): se închide.
    if (!da && svg.querySelector('#val-alegeri')) { inchideAlegerea(); svg.querySelectorAll('#val-alegeri, #meniu-ales, #de-ales').forEach((e) => e.remove()); }
    b.style.display = da ? '' : 'none';
  }
  return { arata };
}
