// Ce se întâmplă când șirul e întreg, după felul lui. Fiecare final întoarce cât durează, în secunde.
import * as sunet from './sunet.js';
import { peRoata } from './sir.js';

const gura = (el, deschisa) => { el?.querySelectorAll('.canta').forEach((g) => g.setAttribute('visibility', deschisa ? 'inherit' : 'hidden')); el?.querySelectorAll('.tace').forEach((g) => g.setAttribute('visibility', deschisa ? 'hidden' : 'inherit')); };
export const cascaGura = (el, cat = 0.25) => { gura(el, true); gsap.delayedCall(cat, () => gura(el, false)); };
const salt = (el, y = -26, n = 1) => gsap.fromTo(el, { y: 0 }, { y, duration: 0.16, repeat: 2 * n - 1, yoyo: true, ease: 'power2.out' });

export const FINALE = {
  // Omida pleacă la plimbare, în valuri.
  omida({ $, locuri, dupa, sare }) {
    for (let k = 0; k < 3; k++) { dupa(k * 0.75, () => { salt('#gazda', -20); sunet.boing(); }); locuri.forEach((o, i) => dupa(k * 0.75 + (i + 1) * 0.07, () => sare(o, 20))); }
    cascaGura($('#gazda'), 0.7);
    gsap.to('#mobil', { x: -1350, duration: 2.5, delay: 0.3, ease: 'power1.in' });
    return 2.8;
  },
  // Păsările îi pun pisicii colierul la gât.
  colier({ $, dupa }) {
    const s = { x: 0.2, y: 0.3 }, p = { x: 566 - 566 * s.x, y: 246 - 128 * s.y };
    gsap.to('#mobil', { ...p, scaleX: s.x, scaleY: s.y, svgOrigin: '0 0', duration: 1.1, ease: 'power2.inOut' });
    dupa(0.1, sunet.ciripit);
    dupa(1.12, () => {
      // Sub cap, ca să treacă pe după gât; păsările zboară.
      const g = $('#gazda');
      g.insertBefore($('#mobil'), g.lastElementChild);
      gsap.set('#mobil', { x: p.x - 566, y: p.y - 212 });
      gsap.to('.tine', { y: -900, duration: 1, ease: 'power1.in' });
      sunet.lumina();
      cascaGura(g, 0.9);
      gsap.to(g, { y: '-=14', duration: 0.17, repeat: 5, yoyo: true, ease: 'power1.out' });
    });
    return 2.7;
  },
  // Broasca urcă scara și sare în baltă.
  turnuri({ $, x, dupa, sare, locuri }) {
    const g = $('#gazda').parentElement, s = 0.95, p = { x: 92, y: 500 }, pune = () => g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${s})`);
    const la = (q, d, t) => { gsap.to(p, { x: q.x, duration: d, delay: t, ease: 'none', onUpdate: pune }); gsap.timeline({ delay: t }).to(p, { y: Math.min(q.y, q.dela) - 46, duration: d * 0.5, ease: 'power2.out' }).to(p, { y: q.y, duration: d * 0.5, ease: 'power2.in' }); };
    let dela = 500;
    locuri.forEach((o, i) => { const y = 500 - 44 * (i + 1); la({ x: x(i).x, y, dela }, 0.28, i * 0.32); dela = y; dupa(i * 0.32 + 0.28, () => { sare(o, 7); sunet.sus(); }); });
    la({ x: 1036, y: 540, dela }, 0.7, 6 * 0.32 + 0.15);
    dupa(6 * 0.32 + 0.8, () => {
      sunet.pleosc();
      g.setAttribute('visibility', 'hidden');
      g.insertAdjacentHTML('afterend', `<g id="baltoaca">${Array.from({ length: 9 }, () => '<circle fill="#7fd0f5" stroke="#23404a" stroke-width="3" cx="1036" cy="515" r="9"/>').join('')}</g>`);
      [...$('#baltoaca').children].forEach((c, i) => { gsap.to(c, { x: (i - 4) * 26, duration: 0.8, ease: 'none' }); gsap.timeline().to(c, { y: -150 + Math.abs(i - 4) * 22, duration: 0.4, ease: 'power2.out' }).to(c, { y: 10, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }); });
      dupa(0.5, () => { sunet.broasca(); p.y = 548; p.x = 1036; pune(); g.setAttribute('visibility', 'visible'); gsap.to(p, { y: 528, duration: 0.3, onUpdate: pune }); });
    });
    return 3.9;
  },
  // Fluturele dă din aripi și zboară. Trupul nu se îngustează.
  fluture({ $ }) {
    $('#mobil').after($('#trup'));
    sunet.ciripit();
    gsap.to('#mobil', { scaleX: 0.3, svgOrigin: '566 292', duration: 0.17, repeat: 15, yoyo: true, ease: 'sine.inOut' });
    gsap.to(['#mobil', '#trup'], { y: (i) => (i ? 292 : 0) - 900, duration: 1.7, delay: 0.8, ease: 'power2.in' });
    return 2.6;
  },
  // Fiecare rachetă pleacă încotro arată.
  rachete({ locuri, muta, dupa, x }) {
    locuri.forEach((o, i) => {
      const u = (+o.v.split(':')[1] * Math.PI) / 180, p = x(i);
      dupa(0.15 + i * 0.16, () => { o.el.querySelector('.foc').setAttribute('visibility', 'visible'); if (i % 3 === 0) sunet.racheta(); muta(o, { x: p.x + 1500 * Math.sin(u), y: p.y - 1100 * Math.cos(u) }, { duration: 1.3, ease: 'power2.in' }); });
    });
    return 2.7;
  },
  // Cea mică sare în cea mai mare, și tot așa; la urmă rămâne una singură, care chicotește.
  papusi({ locuri, muta, dupa, x, $ }) {
    locuri.forEach((o) => $('#piese').prepend(o.el)); // cele mari, în față
    const pas = 0.62;
    for (let i = 4; i > 0; i--) {
      const t = (4 - i) * pas, mic = locuri[i], mare = locuri[i - 1], p = x(i - 1), h = 300 * [1, 0.82, 0.64, 0.48, 0.33][i - 1], capac = mare.el.querySelector('.capac');
      dupa(t, () => {
        sunet.sus();
        gsap.to(capac, { y: -190, rotation: 14, duration: 0.2, ease: 'power2.out' });
        muta(mic, { x: p.x, y: p.y - h * 0.9 }, { duration: 0.28, ease: 'power2.out', onComplete: () => muta(mic, { x: p.x, y: p.y - 4 }, { duration: 0.14, ease: 'power2.in', onComplete: () => { mic.el.remove(); sunet.lemn(); } }) });
        gsap.to(capac, { y: 0, rotation: 0, duration: 0.16, delay: 0.42 });
      });
    }
    dupa(4 * pas + 0.15, () => { const o = locuri[0]; sunet.hihi(); gsap.fromTo(o, { r: -7 }, { r: 7, duration: 0.1, repeat: 9, yoyo: true, onUpdate: o.aseaza, onComplete() { o.r = 0; o.aseaza(); } }); });
    return 3.8;
  },
  // Roata se învârte o dată, iar cabinele rămân drepte.
  roata({ locuri, dupa }) {
    const u = { v: 0 };
    gsap.to(u, { v: 360, duration: 3, ease: 'sine.inOut', onUpdate() { document.getElementById('spite')?.setAttribute('transform', `rotate(${u.v})`); locuri.forEach((o, i) => gsap.set(o.el, peRoata(i, u.v))); } });
    [0, 0.5, 1, 1.5, 2, 2.5].forEach((t, i) => dupa(t, () => sunet.ton([392, 523.25, 659.25][i % 3])));
    return 3.3;
  },
  // Vine vântul: rufele zboară, iar căciula aterizează pe pisică.
  rufe({ locuri, muta, dupa, $ }) {
    sunet.aer();
    locuri.forEach((o) => gsap.to(o, { r: -24, duration: 0.35, repeat: 2, yoyo: true, ease: 'sine.inOut', onUpdate: o.aseaza }));
    dupa(1, () => {
      sunet.fas();
      locuri.forEach((o, i) => {
        if (i === 3) { o.el.querySelector('.clesti').remove(); muta(o, { x: 566, y: 338, s: 0.92, r: 0 }, { duration: 0.8, ease: 'power1.inOut', onComplete: () => dupa(0.02, () => { sunet.poc(); $('#gazda').append(o.sare); o.sare.setAttribute('transform', 'translate(0 -126) scale(1.08)'); cascaGura($('#gazda'), 0.9); salt('#gazda', -12, 2); }) }); return; }
        muta(o, { x: 1500 + i * 60, y: 60 + (i % 3) * 90, r: 220 + i * 30 }, { duration: 1.2, delay: (7 - i) * 0.05, ease: 'power1.in' });
      });
    });
    return 3;
  },
  // Se face noapte și lampioanele se aprind, unul câte unul.
  lampioane({ locuri, dupa, sare }) {
    gsap.to('#intuneric', { opacity: 1, duration: 0.8 });
    locuri.forEach((o, i) => dupa(0.7 + i * 0.12, () => {
      sunet.lumina(); sare(o, 10);
      gsap.to(o.el.querySelector('.halou'), { attr: { opacity: 0.5, r: 74 }, duration: 0.2 });
      gsap.to(o.el.querySelector('.halou'), { attr: { opacity: 0.32, r: 68 }, duration: 0.4, delay: 0.2, repeat: 3, yoyo: true });
      gsap.to(o.el.querySelector('.miez'), { attr: { r: 18 }, duration: 0.2 });
    }));
    return 3.3;
  },
  // Pătura se așază peste ursul căruia îi era frig; ursul adoarme.
  patura({ $, dupa }) {
    gsap.timeline().to('#mobil', { y: -40, duration: 0.25, ease: 'power2.out' }).to('#mobil', { x: 798 - 330 * 0.76, y: 384 - 296 * 0.36, scaleX: 0.76, scaleY: 0.36, svgOrigin: '0 0', duration: 0.9, ease: 'power2.inOut' });
    dupa(1.1, () => {
      sunet.buf();
      const g = $('#gazda');
      g.insertAdjacentHTML('beforeend', '<path fill="#8a5a36" d="M-27 -20H-8V-1H-27ZM8 -20H27V-1H8Z"/><path fill="none" stroke="#23404a" stroke-width="4" stroke-linecap="round" d="M-26 -10Q-18 -2 -10 -10M10 -10Q18 -2 26 -10"/>');
      gsap.killTweensOf(g);
      gsap.to(g, { x: 0, y: 3, duration: 0.8, repeat: 3, yoyo: true, ease: 'sine.inOut' });
      g.parentElement.insertAdjacentHTML('afterend', [0, 1, 2].map((i) => `<path class="zzz" fill="none" stroke="#2f7fc1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0" d="M${990 + i * 28} ${238 - i * 46}h${18 + i * 6}l${-18 - i * 6} ${20 + i * 6}h${18 + i * 6}"/>`).join(''));
      gsap.to('.zzz', { opacity: 1, duration: 0.3, stagger: 0.3 });
    });
    return 3;
  },
  // Hipopotamul le mănâncă pe toate, pe rând, se tot umflă, apoi râgâie.
  fructe({ locuri, muta, dupa, $ }) {
    const g = $('#gazda');
    locuri.forEach((o, i) => dupa(i * 0.2, () => { gura(g, true); muta(o, { x: 105, y: 385, s: 0.5 }, { duration: 0.22 + i * 0.012, ease: 'power1.in', onComplete() { o.el.remove(); sunet.iepure(); gsap.to(g, { scale: 1 + (i + 1) * 0.022, svgOrigin: '0 0', duration: 0.1 }); } }); }));
    dupa(2.2, () => gura(g, false));
    dupa(2.55, () => { sunet.ragait(); cascaGura(g, 0.6); gsap.to(g, { rotation: 6, duration: 0.08, repeat: 5, yoyo: true }); });
    return 3.5;
  },
  // Corul cântă o dată, tot odată, și cade cortina.
  cor({ locuri, dupa, sare }) {
    [0, 0.4, 0.8].forEach((t, k) => dupa(t, () => { sunet.ton([392, 523.25, 659.25][k]); locuri.forEach((o) => { sare(o, 22); cascaGura(o.el, 0.3); }); }));
    dupa(1.3, sunet.mac);
    gsap.to('.perdea', { x: 0, duration: 1, delay: 1.6, ease: 'power2.inOut' });
    return 3;
  },
  // Cutia se închide cu fundă și pleacă, țopăind, la cineva.
  cutie({ dupa }) {
    gsap.set('#capac', { autoAlpha: 1, y: -620 });
    gsap.to('#capac', { y: 0, duration: 0.6, ease: 'power2.in' });
    dupa(0.6, () => { sunet.poc(); gsap.to(['#mobil', '#capac'], { y: -26, duration: 0.15, repeat: 5, yoyo: true, ease: 'power1.out' }); });
    dupa(1.6, () => { sunet.hihi(); gsap.to(['#mobil', '#capac'], { x: 1300, duration: 1, ease: 'power2.in' }); });
    return 2.7;
  },
  pasari({ locuri, muta, dupa }) {
    sunet.ciripit();
    locuri.forEach((o, i) => dupa(i * 0.07, () => muta(o, { x: 114 + i * 113 + 260, y: -260 - (i % 3) * 60 }, { duration: 1.1, ease: 'power1.in' })));
    return 1.9;
  },
};
