// Rundele 13–26 din „Continuă șirul”: aceeași purtare pentru toate, oricum ar sta piesele (pe rând, pe cerc, în oglindă, în pătrat).
import { amesteca } from './logica.js';
import { inceput, loculSir, nota } from './sir.js';
import { piesa } from './desen-sir.js';
import { LUMI } from './lumi-sir.js';
import { FINALE, cascaGura } from './final-sir.js';
import { LAZI, LADA_Y } from './atelier.js';
import { MANA, MAI_DEPARTE } from './desen.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, arataUna, ascundeMana } from './mana.js';
import * as sunet from './sunet.js';
import { deAles } from './alegere.js';
import { PE_CAP } from './desen-alegeri.js';
import { raspunsBun, rundaGata } from './sarbatoare.js';

const RITM = 0.36, RITM_GRUP = 0.5, PETE = ['#ffd84d', '#5fbcf0', '#ffb0d3', '#b5ec9f'];

export function pornesteSir(svg, { voce, gata }, r) {
  const ordine = [...r.lipsa]; // golurile, în ordinea în care se umplu
  const lume = LUMI[r.lume], x = loculSir(r), [golL, golH, golY] = lume.gol, n = r.sir.length, sir = [...r.sir];
  svg.innerHTML = `${lume.fundal}<g id="mobil">${lume.spate}<g id="pete"></g><g id="goluri"></g><g id="piese"></g>${lume.fata}</g><g pointer-events="none">${lume.peste ?? ''}</g><g id="tava"></g>${MANA}`;
  const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
  const locuri = sir.map(() => null);
  let stare = 'asteapta', tava = [], gol = 0, sageata = null, pasi = 0; // asteapta → (cauta) → alege → pleaca; la șirul lui: compune ⇄ gata

  gsap.set('#mana', { autoAlpha: 0 });
  svg.querySelectorAll('.perdea').forEach((el) => gsap.set(el, { x: el.dataset.semn * 640 }));
  if (r.lume === 'patura') gsap.to('#gazda', { x: 3, duration: 0.07, repeat: -1, yoyo: true, repeatDelay: 0.05 }); // ursului îi e frig
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'cauta') arataMana({ ...x(Math.floor(Math.random() * n)) });
      else if (stare === 'gata') arataMana(sageata.acasa);
      else { const q = x(r.lipsa[gol]); arataUna(tava.map((p) => p.acasa), { x: q.x, y: q.y + golY }); }
    },
  });
  svg.onpointerdown = () => indiciu.atins();
  function asteapta(ce, cere) { stare = ce; if (cere) voce.spune(cere); indiciu.asteapta(); }
  function sta() { stare = 'asteapta'; indiciu.opreste(); }

  // ---- piesele ----
  // Afară e locul (x, y); înăuntru, mărimea, rotirea și săritura.
  function creeaza(v, p) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.dataset.v = v;
    el.innerHTML = `<g>${piesa(v)}</g>`;
    $('#piese').append(el);
    const o = { el, sare: el.firstElementChild, v, s: p.s ?? 1, r: p.r ?? 0, dy: 0 };
    o.aseaza = () => o.sare.setAttribute('transform', `translate(0 ${o.dy.toFixed(2)}) rotate(${o.r.toFixed(2)}) scale(${o.s.toFixed(4)})`);
    gsap.set(el, { x: p.x, y: p.y });
    o.aseaza();
    return o;
  }
  function muta(o, { x: ox, y: oy, ...rest }, cum) {
    gsap.to(o.el, { x: ox, y: oy, ...cum });
    if (Object.keys(rest).length) gsap.to(o, { ...rest, duration: cum.duration, delay: cum.delay ?? 0, ease: cum.ease, onUpdate: o.aseaza });
  }
  function sare(o, cat = 24) { gsap.killTweensOf(o, 'dy'); gsap.fromTo(o, { dy: 0 }, { dy: -cat, duration: RITM * 0.38, ease: 'power2.out', repeat: 1, yoyo: true, onUpdate: o.aseaza }); }
  function suna(i, k) {
    const o = locuri[i];
    if (!o) return;
    sare(o, r.lume === 'colier' ? 12 : 24);
    cascaGura(o.el);
    if (r.lume === 'pasari') notite(i);
    sunet.ton(nota(r, r.odata ? r.grupe[k][0] : i, o.v));
  }
  // O notă muzicală iese din cioc.
  function notite(i) {
    const { x: a, y: b } = x(i);
    $('#mobil').insertAdjacentHTML('beforeend', `<g class="notita"><path fill="none" stroke="#23404a" stroke-width="5" stroke-linecap="round" d="M${a + 26} ${b - 100}v-34l18 8"/><ellipse fill="#23404a" cx="${a + 19}" cy="${b - 98}" rx="10" ry="7.500"/></g>`);
    const g = $('#mobil').lastElementChild;
    gsap.fromTo(g, { y: 10, opacity: 1 }, { y: -90, x: 18, opacity: 0, duration: 1.1, ease: 'power1.out', onComplete: () => g.remove() });
  }
  // Șirul cântat: fiecare la rândul lui sau, unde contează perechea ori rândul, tot grupul deodată. `arata` colorează grupurile. Întoarce cât durează.
  function canta(arata, iute = 1) {
    const ritm = RITM * iute, ritmGrup = RITM_GRUP * iute;
    const pete = arata && r.grupe.map((g, k) => { $('#pete').insertAdjacentHTML('beforeend', `<g opacity="0">${g.map((i) => pata(i, k)).join('')}</g>`); return $('#pete').lastElementChild; });
    const pata1 = (k) => pete && (r.odata ? gsap.timeline().to(pete[k], { opacity: 0.9, duration: 0.12 }).to(pete[k], { opacity: 0, duration: 0.2 }, 0.46) : gsap.to(pete[k], { opacity: 0.9, duration: 0.2 }));
    let t;
    if (r.odata) { r.grupe.forEach((g, k) => dupa(k * ritmGrup, () => { pata1(k); g.forEach((i) => suna(i, k)); })); t = r.grupe.length * ritmGrup; } else { r.grupe.forEach((g, k) => g.forEach((i, j) => dupa(i * ritm, () => { if (!j) pata1(k); suna(i, k); }))); t = n * ritm; }
    if (arata) dupa(t + 1.2, () => gsap.to('#pete', { opacity: 0, duration: 0.3, onComplete: () => { $('#pete').innerHTML = ''; gsap.set('#pete', { opacity: 1 }); } }));
    return t;
  }
  function pata(i, k) {
    const q = x(i), inalt = /^(turn|papusa):(\d)/.exec(sir[i]), l = golL + 14, h = inalt ? (inalt[1] === 'turn' ? 44 * inalt[2] : 300 * [1, 0.82, 0.64, 0.48, 0.33][inalt[2] - 1]) + 22 : golH + 14, lat = inalt?.[1] === 'papusa' ? 200 * [1, 0.82, 0.64, 0.48, 0.33][inalt[2] - 1] + 18 : l;
    return `<rect fill="${PETE[k % 4]}" stroke="#fff" stroke-width="4" x="${q.x - lat / 2}" y="${inalt ? q.y - h + 11 : q.y + golY - h / 2}" width="${lat}" height="${h}" rx="20"/>`;
  }

  // ---- 1. se arată șirul ----
  function incepe() {
    const la = inceput(r);
    deseneazaGoluri(r.intrus ? [] : r.lipsa);
    la.forEach((v, i) => {
      if (!v) return;
      const o = (locuri[i] = creeaza(v, { ...x(i), s: 0.01 }));
      gsap.to(o, { s: 1, duration: 0.3, delay: i * 0.06, ease: 'back.out(1.6)', onUpdate: o.aseaza });
    });
    if (r.liber) { dupa(0.4, compune); return; }
    dupa(0.95, () => dupa(canta() + 0.2, r.intrus ? cauta : () => { puneTava(); arataGolul(); asteapta('alege', r.cere); }));
  }
  function deseneazaGoluri(care) {
    $('#goluri').innerHTML = care.map((i) => `<g transform="translate(${x(i).x} ${x(i).y + golY})"><rect fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="10" x="${-golL / 2}" y="${-golH / 2}" width="${golL}" height="${golH}" rx="16"/><rect fill="none" stroke="#23404a" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round" x="${-golL / 2}" y="${-golH / 2}" width="${golL}" height="${golH}" rx="16"/></g>`).join('');
    arataGolul();
  }
  function arataGolul() {
    [...$('#goluri').children].forEach((g, k) => {
      gsap.killTweensOf(g);
      gsap.set(g, { opacity: k < gol ? 0 : k === gol ? 1 : 0.5 });
      if (k === gol) gsap.to(g, { opacity: 0.55, duration: 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    });
  }
  function puneTava() {
    $('#tava').innerHTML = amesteca(r.tava).map((v) => `<g class="piesa" data-fel="${v}"><rect class="atins" x="-104" y="-84" width="208" height="172"/><rect fill="#fff" stroke="#b3ab99" stroke-width="5" x="-100" y="-80" width="200" height="160" rx="26"/><g transform="translate(0 ${lume.jos}) scale(${lume.mare})">${piesa(v)}</g></g>`).join('');
    $('#tava').querySelectorAll('.ata, .clesti').forEach((e) => e.remove()); // pe cartonaș nu atârnă
    tava = [...$('#tava').children].map((el, i) => ({ el, v: el.dataset.fel, acasa: { x: LAZI[i], y: LADA_Y } }));
    apar(tava);
    piese(svg, tava, { activ: () => stare === 'alege' || stare === 'compune' || stare === 'gata', ridica: ia, laTinta: ({ y }) => y < 560, pus: (p, unde) => (p.luat !== pasi ? acasa(p) : r.liber ? adauga(p) : pune(p, unde)) });
  }
  // Din cartonaș iese piesa adevărată; cartonașul se întoarce pe tavă.
  function scoate(p, i, apoi) {
    const o = creeaza(p.v, { x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') + lume.jos, s: lume.mare });
    locuri[i] = o;
    gsap.killTweensOf(p.el, 'x,y,scale'); // nu și apariția cartonașului
    gsap.to(p.el, { ...p.acasa, scale: 1, duration: 0.3 });
    muta(o, { ...x(i), s: 1 }, { duration: 0.45, ease: 'power2.inOut', onComplete() { sunet.prinde(); apoi?.(); } });
    return o;
  }

  // O piesă ținută cât „?” a făcut pasul nu se mai pune încă o dată.
  function ia(p) { p.luat = pasi; sunet.ia(); }
  const acasa = (p) => gsap.to(p.el, { ...p.acasa, duration: 0.45, ease: 'back.out(1.3)' });

  // ---- 2. alegi ce lipsește ----
  function pune(p, unde) {
    sta();
    if (unde) laGolulLui(unde);
    const i = ordine[gol];
    scoate(p, i, () => (p.v === sir[i] ? bine(i) : hopa(i, p)));
  }
  // Lăsată pe alt loc gol, piesa se încearcă acolo: golul acela trece primul la rând.
  function laGolulLui(q) {
    const cat = ordine.map((i, k) => (k < gol ? Infinity : Math.hypot(q.x - x(i).x, q.y - x(i).y - golY))), k = cat.indexOf(Math.min(...cat));
    if (k === gol || cat[k] > golH) return;
    ordine.splice(gol, 0, ...ordine.splice(k, 1));
    const g = $('#goluri').children;
    g[gol].before(g[k]);
    arataGolul();
  }
  function bine(i) {
    gsap.killTweensOf($('#goluri').children[gol]);
    gsap.set($('#goluri').children[gol], { opacity: 0 });
    gol++;
    if (gol < r.lipsa.length) { dupa(0.15, () => { sare(locuri[i]); sunet.ton(nota(r, i, sir[i])); arataGolul(); asteapta('alege', r.cere); }); return; }
    gsap.to('#tava', { autoAlpha: 0, duration: 0.3 });
    dupa(0.35, () => dupa(canta(false, 0.75) + 0.2, () => { raspunsBun(); dupa(0.5, incheie); }));
  }
  // De plăcere, înainte de final: o pălărie pentru pisică sau hipopotam, culoarea rachetelor.
  const DE_ALES = { colier: ['palarie', [566, 126], 1], rachete: ['racheta', [566, 300]], fructe: ['palarie', [98, 268], 0.95] };
  function palaria(la, s) {
    const g = $('#gazda'), m = g.getCTM().inverse().multiply($('#mobil').parentNode.getCTM()), p = new DOMPoint(...la).matrixTransform(m);
    $('#palaria')?.remove();
    g.insertAdjacentHTML('beforeend', `<g id="palaria" transform="translate(${p.x} ${p.y}) scale(${(s * m.a).toFixed(3)}) translate(18 190)">${PE_CAP}</g>`);
    gsap.from('#palaria', { opacity: 0, duration: 0.2 });
  }
  function incheie() {
    const a = DE_ALES[r.lume];
    if (a) deAles(svg, { fel: a[0], tinta: { x: a[1][0], y: a[1][1] }, pus: () => { if (a[0] === 'palarie') palaria(a[1], a[2]); } }, final); else final();
  }
  function final() {
    stare = 'pleaca';
    rundaGata(svg, gata);
    voce.spune('convoi-intreg', false);
    dupa(0.3, () => dupa(FINALE[r.lume]({ $, locuri, muta, sare, dupa, x }), gata));
  }
  // Nu se potrivește: se zbate, sare înapoi pe cartonaș, iar șirul își arată regula, cântând pe culori.
  function hopa(i, p) {
    const o = locuri[i], g = $('#gazda');
    sunet[lume.hopa]();
    voce.spune('convoi-priveste', false);
    gsap.to(o, { r: 16, duration: 0.09, repeat: 9, yoyo: true, onUpdate: o.aseaza });
    if (g) { cascaGura(g, 0.9); gsap.fromTo(g, { rotation: -7, svgOrigin: '0 0' }, { rotation: 7, duration: 0.11, repeat: 7, yoyo: true, onComplete: () => gsap.set(g, { rotation: 0 }) }); }
    dupa(0.95, () => {
      locuri[i] = null;
      sunet.boing();
      gsap.to(o.el, { x: p.acasa.x, duration: 0.6, ease: 'none' });
      gsap.timeline().to(o.el, { y: Math.max(60, x(i).y - 120), duration: 0.25, ease: 'power2.out' }).to(o.el, { y: p.acasa.y + lume.jos, duration: 0.35, ease: 'power2.in' });
      gsap.to(o, { r: 360, s: lume.mare, duration: 0.6, ease: 'none', onUpdate: o.aseaza, onComplete() { o.el.remove(); gsap.fromTo(p.el, { scale: 1.12 }, { scale: 1, duration: 0.2 }); } });
    });
    dupa(1.7, () => dupa(canta(true) + 0.3, () => asteapta('alege', r.cere)));
  }

  // ---- cine strică șirul: întâi îl scoți, apoi pui altul ----
  let cautate = [];
  function cauta() {
    cautate = locuri.map((o, i) => {
      o.el.insertAdjacentHTML('beforeend', '<rect class="atins" x="-64" y="-64" width="128" height="128"/>');
      o.el.classList.add('piesa');
      return { el: o.el, o, i, acasa: x(i) };
    });
    piese(svg, cautate, { activ: (p) => stare === 'cauta' && locuri[p.i] === p.o, ridica: sunet.ia, laTinta: (q) => cautate.every((p) => Math.hypot(q.x - p.acasa.x, q.y - p.acasa.y) > 40) || q.y > 540, pus: scoateDinSir });
    asteapta('cauta', 'convoi-intrus');
  }
  function scoateDinSir(p) {
    if (p.i !== r.intrus.loc) { // e la locul lui: chicotește și rămâne
      gsap.to(p.el, { ...p.acasa, duration: 0.4, ease: 'back.out(1.3)' });
      cascaGura(p.el, 0.5);
      sunet.hihi();
      gsap.fromTo(p.o, { r: -9 }, { r: 9, duration: 0.09, repeat: 5, yoyo: true, onUpdate: p.o.aseaza, onComplete() { p.o.r = 0; p.o.aseaza(); } });
      return;
    }
    sta();
    // Iese o copie: pe cea veche s-ar putea să fie încă un deget.
    const o = creeaza(p.o.v, { x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') });
    p.el.remove();
    locuri[p.i] = null;
    cautate.forEach((c) => c.el.classList.remove('piesa'));
    sunet.boing();
    cascaGura(o.el, 0.8);
    gsap.timeline({ onComplete: () => o.el.remove() }).to(o.el, { y: '-=110', duration: 0.3, ease: 'power2.out' }).to(o.el, { y: 900, duration: 0.6, ease: 'power2.in' });
    gsap.to(o.el, { x: '+=160', duration: 0.9, ease: 'none' });
    gsap.to(o, { r: 300, duration: 0.9, ease: 'none', onUpdate: o.aseaza });
    dupa(0.7, () => { deseneazaGoluri(r.lipsa); puneTava(); asteapta('alege', r.cere); });
  }

  // ---- șirul lui: alege trei, iar ele se repetă ----
  function compune() {
    puneTava();
    asteapta('compune', r.cere);
  }
  function adauga(p) {
    if (stare === 'gata') deLaCapat();
    sta();
    const i = gol++;
    sir[i] = p.v;
    arataGolul();
    scoate(p, i, () => {
      sare(locuri[i]);
      sunet.ton(nota(r, i, p.v));
      if (gol < 3) asteapta('compune', r.cere); else dupa(0.4, repeta);
    });
  }
  function repeta() {
    for (let i = 3; i < n; i++) dupa((i - 3) * 0.14, () => {
      sir[i] = sir[i % 3];
      locuri[i] = creeaza(sir[i], x(i % 3));
      muta(locuri[i], x(i), { duration: 0.45, ease: 'power2.inOut' });
      if (i % 3 === 0) sunet.sus();
    });
    dupa(1.5, () => dupa(canta() + 0.1, () => dupa(canta() + 0.3, () => { raspunsBun(); arataSageata(); asteapta('gata'); })));
  }
  function deLaCapat() {
    locuri.forEach((o, i) => { muta(o, { x: x(i).x + 200, y: -200 }, { duration: 0.6, delay: i * 0.03, ease: 'power1.in', onComplete: () => o.el.remove() }); locuri[i] = null; });
    gol = 0;
    gsap.killTweensOf(sageata.el);
    gsap.to(sageata.el, { autoAlpha: 0, duration: 0.2 });
    sunet.ciripit();
  }
  function arataSageata() {
    if (!sageata) {
      $('#tava').insertAdjacentHTML('beforeend', `<g class="piesa" id="mai"><rect class="atins" x="-64" y="-64" width="128" height="128"/><g transform="scale(.78)">${MAI_DEPARTE}</g></g>`);
      sageata = { el: $('#mai'), acasa: { x: 1048, y: LADA_Y } };
      piese(svg, [sageata], { activ: () => stare === 'gata', ridica: sunet.ia, laTinta: () => true, pus: pleaca });
    }
    apar([sageata]);
  }
  function pleaca() {
    sta();
    gsap.to('#tava', { autoAlpha: 0, duration: 0.3 });
    incheie();
  }

  incepe();
  return {
    opreste: () => indiciu.opreste(),
    // Pentru probe și „?”: face singur pasul la care e jocul.
    pas() {
      pasi++;
      if (stare === 'alege') pune(tava.find((p) => p.v === sir[ordine[gol]]));
      else if (stare === 'cauta') scoateDinSir(cautate[r.intrus.loc]);
      else if (stare === 'compune') adauga(tava[Math.floor(Math.random() * 3)]);
      else if (stare === 'gata') pleaca();
    },
  };
}
