// Runda 6: mașina familiei vine acasă. Ușa se deschide din telecomandă, mașina dă înapoi cât ții degetul, apoi se încarcă peste noapte.
import { S, T, grup, corp, cutie, cilindru, prinde, topeste } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira, strat } from './bloc-banc.js';
import { masinaFamiliei, PRIZA_M } from './creste-garaj-forme.js';
import { inceputGaraj } from './creste-garaj.js';
import { VEDE_USA, punTelecomanda, peTelecomanda } from './creste-usa.js';
import { GARAJ, PARCARE, LINIUTE, cumParcheaza, vitezaParcare, pauzaBip, cateLiniute } from '../creste.js';
import { baterieMasina } from '../desen-creste.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), CUTIE = V(7.62, 1.35, 7.05);
// Un semn dreptunghiular deasupra garajului; `scrie(html)` îi schimbă desenul.
function semnul(S1, unde) {
  S1.el.insertAdjacentHTML('beforeend', '<g></g>');
  const el = S1.el.lastElementChild; S1.lista.push({ el, unde });
  return { scrie(h) { el.innerHTML = h; }, sterge() { el.remove(); } };
}
const senzorul = (n, rosu) => `<rect x="-104" y="-28" width="208" height="56" rx="16" fill="${rosu ? '#e2402f' : n === LINIUTE ? '#45e06a' : '#fff'}" stroke="#23404a" stroke-width="4"/>${Array.from({ length: LINIUTE }, (_, i) => { const h = 16 + i * 4; return `<rect x="${-88 + i * 30}" y="${-h / 2}" width="22" height="${h}" rx="5" fill="${i < n ? (n === LINIUTE ? '#fff' : '#f2a01c') : '#d5dadb'}"/>`; }).join('')}`;

// Vine pe alee cu fața, întoarce pe iarbă și rămâne cu spatele spre garaj.
const soseste = (A, auto, urs) => (gata) => {
  const R = 2.75, x0 = 17.4, q = { s: 0 }, drept = 16, arc = Math.PI * R, tot = drept + arc + (PARCARE.de - x0);
  gsap.to(q, { s: tot, duration: 3.6, ease: 'power1.out', onUpdate() {
    sunet.bucla('electric', 0.6);
    const a = Math.max(0, Math.min(Math.PI, (q.s - drept) / R));
    auto.position.set(q.s < drept ? x0 + drept - q.s : q.s < drept + arc ? x0 - R * Math.sin(a) : x0 + q.s - drept - arc, 0.05, GARAJ.z + R + R * Math.cos(a));
    auto.rotation.y = Math.PI - a;
  }, onComplete() { sunet.claxon(); urs.saluta(); gsap.delayedCall(0.5, gata); } });
  return { jos() {}, misca() {}, sus() {}, arata() {}, pas() {}, proba: () => ({}) };
};

const parcheaza = (A, auto, S1) => (gata) => {
  const { L } = A, semn = semnul(S1, () => V(GARAJ.x - 2.7, 4.65, GARAJ.z));
  let tine = false, inca = 0, singur = false, ceas = 0, n = -1, lovituri = 0, x = PARCARE.de;
  const cere = () => A.cere('parcheaza', 'creste-parcheaza');
  function parcata() {
    A.sta(); tine = singur = false; inca = 0;
    semn.scrie(senzorul(LINIUTE));
    gsap.to(auto.position, { x: PARCARE.loc, duration: 0.35 });
    sunet.claxon(); A.bine(V(PARCARE.loc, 2.8, GARAJ.z));
    gsap.delayedCall(0.9, () => { semn.sterge(); gata(); });
  }
  // Cauciucul de pe perete oprește mașina moale; ea vine puțin în față. A doua oară se așază singură.
  function bum() {
    A.sta(); tine = singur = false; inca = 0;
    sunet.boing(); lovituri++;
    semn.scrie(senzorul(LINIUTE, true)); n = -1;
    gsap.fromTo(auto.bagaje.position, { x: 0 }, { x: -0.18, duration: 0.12, repeat: 3, yoyo: true });
    gsap.delayedCall(0.3, () => { A.voce.spune('creste-bum', false); sunet.hihi(); });
    if (lovituri > 1) { gsap.delayedCall(0.8, () => { x = PARCARE.loc; parcata(); }); return; }
    gsap.to(auto.position, { x: PARCARE.bine + 1.3, duration: 0.9, delay: 0.8, ease: 'power1.inOut', onComplete() { x = auto.position.x; cere(); } });
  }
  cere();
  return {
    cadru(s) {
      if (A.stare !== 'parcheaza') return;
      inca = Math.max(0, inca - s);
      if (tine || singur || inca > 0) {
        x -= vitezaParcare(x) * s;
        auto.position.x = x;
        sunet.bucla('electric', 0.35);
        ceas -= s;
        if (ceas <= 0) { const p = pauzaBip(x); sunet.ton(p ? 940 : 1180); ceas = p || 0.09; }
        if (cumParcheaza(x) === 'bum') { bum(); return; }
        if (singur && x <= PARCARE.loc) parcata();
      } else if (cumParcheaza(x) === 'bine') parcata();
      const c = cateLiniute(auto.position.x);
      if (c !== n) semn.scrie(senzorul(n = c));
    },
    jos() { if (A.stare === 'parcheaza') { tine = true; singur = false; } }, misca() {},
    // O atingere scurtă o mișcă puțin; lângă perete, și mai puțin.
    sus(e) { if (tine && e.type !== 'pointercancel' && cumParcheaza(x) === 'afara') inca = 0.45; tine = false; },
    arata: () => arataMana(L.peEcran(auto.position.clone().setY(1.1))),
    pas() { singur = true; },
    proba: () => ({ x, auto: L.peEcran(auto.position.clone().setY(1.1)) }),
  };
};

const incarca = (A, auto, S1, casuta) => (gata) => {
  const { L, scena } = A, B = banc(A, { tavan: 3, sus: 0.6, perete: 7.3, aproape: 160, rezerva: 130 }), priza = V(auto.position.x + PRIZA_M[0], 0.05 + PRIZA_M[1], GARAJ.z + PRIZA_M[2] + 0.12);
  const stecher = Object.assign(grup(topeste(grup(cilindru(0.13, 0.3, S.negru, [0, 0, 0.08], 'z', 0.15, 16), cilindru(0.1, 0.06, S.usa2, [0, 0, 0.25], 'z', 0.1, 16), [-1, 1].map((k) => cilindru(0.025, 0.12, S.tabla, [k * 0.05, 0, -0.11], 'z', 0.025, 8)))), prinde(1, 1, 0.6)), { fel: 'stecher' });
  const cablu = Array.from({ length: 14 }, () => { const o = cilindru(0.045, 1, S.portocaliu, [0, 0, 0], 'y', 0.045, 8); o.castShadow = false; scena.add(o); return o; });
  B.vino(stecher, 14.2, 0.26, 9.4, 0, 1.7);
  const inel = corp(new T.TorusGeometry(0.3, 0.07, 10, 28), S.loc), loc = Object.assign(grup(inel, prinde(0.9, 0.9, 0.2)), { fel: 'stecher' });
  loc.position.copy(priza); scena.add(loc);
  const semn = semnul(S1, () => V(GARAJ.x - 2.7, 4.65, GARAJ.z)), scrie = (n) => semn.scrie(`<g transform="scale(1.5)">${baterieMasina(n)}</g>`);
  scrie(1);
  B.seteaza([stecher], [loc], () => {
    A.sta(); loc.visible = false;
    B.du(stecher, priza, () => {
      stecher.pus = true; sunet.prinde(); casuta.aprinde(1); A.bucati.scantei(priza);
      [2, 3, 4].forEach((n, i) => gsap.delayedCall(0.5 + i * 0.55, () => { scrie(n); sunet.ton(400 + n * 90); }));
      gsap.delayedCall(2, () => A.bine(V(PARCARE.loc, 2.8, GARAJ.z)));
      gsap.delayedCall(2.9, () => { semn.sterge(); gata(); });
    }, 0.3);
  });
  gsap.delayedCall(0.6, () => A.cere('cablu', 'creste-incarca'));
  const sus = V(0, 1, 0);
  return {
    cadru(s, t) {
      B.cadru(s, t);
      const b = stecher.position.clone().add(V(0, 0, 0.3)), la = (k) => { const p = CUTIE.clone().add(V(0.12, -0.3, 0)).lerp(b, k); p.z += 0.5 * 4 * k * (1 - k) * (stecher.pus ? 0.1 : 1); p.y = Math.max(0.12, p.y - 0.7 * 4 * k * (1 - k)); return p; };
      cablu.forEach((o, i) => { const p = la(i / 14), q = la((i + 1) / 14), d = q.clone().sub(p); o.position.copy(p).lerp(q, 0.5); o.scale.set(1, d.length() + 0.02, 1); o.quaternion.setFromUnitVectors(sus, d.normalize()); });
    },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: B.arata,
    pas: () => B.pune(stecher, loc), proba: () => B.proba(),
  };
};
// Cutia de încărcat și cauciucul care oprește mașina, pe peretele din spate.
function dinGaraj() {
  const lampa = new T.MeshStandardMaterial({ color: '#3a4a44', emissive: '#45e06a', emissiveIntensity: 0 }), g = grup(topeste(grup(cutie(0.22, 0.7, 0.5, S.toc, [CUTIE.x, CUTIE.y, CUTIE.z]), cilindru(0.09, 0.06, S.negru, [CUTIE.x + 0.12, CUTIE.y - 0.2, CUTIE.z], 'x', 0.09, 14), corp(new T.TorusGeometry(0.28, 0.1, 10, 24), S.negru, [7.56, 0.75, GARAJ.z - 0.2], [0, Math.PI / 2, 0]))), cutie(0.03, 0.12, 0.3, lampa, [CUTIE.x + 0.12, CUTIE.y + 0.18, CUTIE.z]));
  return Object.assign(g, { aprinde(k) { lampa.emissiveIntensity = 1.8 * k; } });
}
export function parcarea(A) {
  const { facut, scena } = A, u = facut.garaj.usa, auto = masinaFamiliei(), urs = ursul({ mic: true }), S1 = strat(A), casuta = dinGaraj();
  inceputGaraj(A, VEDE_USA);
  facut.garaj.arata(false, 1);
  auto.position.set(40, 0.05, 11.5); auto.rotation.y = Math.PI;
  urs.casca.visible = false; urs.position.set(14.9, 0, 3.4); urs.rotation.y = 0.3;
  scena.add(auto, urs, casuta);
  let tele = null;
  const cuTele = (k, id, stare) => (gata) => { tele ??= punTelecomanda(A); return peTelecomanda(A, u, tele, k, id, stare)(gata); };
  const r = insira(A, [soseste(A, auto, urs), cuTele(1, 'creste-deschide', 'deschide'), parcheaza(A, auto, S1), incarca(A, auto, S1, casuta), cuTele(0, 'creste-usa-inchide', 'inchide')], () => {
    A.L.cerul.vreme('amurg', 1.6); facut.garaj.arata(true); urs.saluta(); A.bine(V(GARAJ.x, 1.8, GARAJ.z));
    A.bravo('creste-parcata', 3.6);
  }), { cadru } = r;
  return { ...r, cadru(s, t) { cadru(s, t); auto.cadru(); S1.cadru(); } };
}
