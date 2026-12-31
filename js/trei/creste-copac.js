// Runda 7: ursul încearcă ce copac îl ține; podeaua se îndreaptă cu degetul; la urmă vine căsuța.
import { S, T, grup, cutie, corp, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { locuita } from './casa-stare.js';
import { copacii, podeaua, proptele, mingea, casuta, CASUTA } from './creste-copac-forme.js';
import { COPAC_B, COPACI, PODEA, STRAMB, STRAMB_MAX, probaCopac, mijlocCopaci, eDreapta, ridicaCapat, mingeaPePodea } from '../creste.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { x: X, z: Z } = COPAC_B, LUNG = 1.24;
export const VEDE_COPACUL = [[X, 4.4, 10.6], [X, 2.95, Z]];
export const inceputCopac = (A, vedere = VEDE_COPACUL) => { locuita(A); A.L.lumineaza(vedere[1][0], 1); A.priveste(...vedere); };
const mainiSus = (urs, da) => urs.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * (da ? 2.85 : 0.35), duration: 0.25 }));

const incearca = (A, C, urs, acasa) => (gata) => {
  const { L } = A, B = banc(A, { tavan: 5, sus: 0.5, perete: Z + 1.2, aproape: 200, rezerva: 130 });
  // Locurile clipesc la crengile de care se poate agăța.
  const locuri = Object.values(C.pe).map((c) => { const o = Object.assign(grup(corp(new T.TorusGeometry(0.34, 0.08, 10, 26), S.loc), prinde(1.4, 1.8, 0.4, [0, -0.6, 0])), { fel: c.fel, c }); o.children[0].castShadow = false; o.position.copy(c.prins.getWorldPosition(V(0, 0, 0))).z += 0.25; A.scena.add(o); return o; });
  urs.position.copy(acasa); urs.acasa = { ...acasa }; urs.fel = 'urs';
  const cere = () => { locuri.forEach((o) => { o.visible = true; }); A.cere('copac', 'creste-copac'); };
  // Ursul atârnă de punctul `p`, legănat cu `u`.
  const atarna = (p, u = 0) => { urs.position.set(p.x + LUNG * Math.sin(u), p.y - LUNG * Math.cos(u), p.z + 0.2); urs.rotation.z = u; };
  const prins = (c) => c.prins.getWorldPosition(V(0, 0, 0));
  const inapoi = () => { mainiSus(urs, false); sunet.hihi(); gsap.to(urs.rotation, { z: 0, duration: 0.2 }); gsap.delayedCall(urs.mergi([[acasa.x, 0, acasa.z]], 3.2), () => { gsap.to(urs.rotation, { y: 0, duration: 0.2 }); cere(); }); };
  B.seteaza([urs], locuri, (_, loc) => {
    const c = loc.c, ce = probaCopac(COPACI[c.fel]), q = { u: 0 };
    A.sta(); locuri.forEach((o) => { o.visible = false; }); mainiSus(urs, true);
    const p = prins(c);
    B.du(urs, { x: p.x, y: p.y - LUNG, z: p.z + 0.2 }, () => {
      sunet.prinde();
      if (ce === 'bun') {
        gsap.timeline({ onUpdate: () => atarna(p, q.u) }).to(q, { u: 0.4, duration: 0.35, ease: 'sine.out' }).to(q, { u: -0.4, duration: 0.6, ease: 'sine.inOut', repeat: 1, yoyo: true }).to(q, { u: 0, duration: 0.35, ease: 'sine.in' });
        gsap.delayedCall(0.8, () => A.bine(p));
        gsap.delayedCall(2.1, () => { mainiSus(urs, false); gsap.to(urs.position, { y: 0, duration: 0.45, ease: 'power2.in', onComplete() { sunet.buf(); A.bucati.praf(urs.position.clone(), { cat: 6, raza: 0.5, marime: 0.7 }); gata(); } }); });
      } else if (ce === 'subtire') {
        // Se pleacă încet până pune ursul jos; ușurat, copacul sare la loc.
        sunet.scartie();
        gsap.to(q, { u: 2.2, duration: 1.7, ease: 'power1.in', onUpdate() { c.indoaie(q.u); const r = prins(c); atarna(r, 0); if (urs.position.y < 0) urs.position.y = 0; }, onComplete() {
          A.voce.spune('creste-copac-subtire', false); mainiSus(urs, false); sunet.boing();
          gsap.to(q, { u: 0, duration: 1.9, ease: 'elastic.out(1, 0.25)', onUpdate: () => c.indoaie(q.u) });
          gsap.to(urs.position, { y: 0, duration: 0.2 });
          gsap.delayedCall(1.3, inapoi);
        } });
      } else {
        // Creanga trosnește și se lasă; ursul alunecă jos, iar ea rămâne prinsă de trunchi.
        gsap.timeline({ onUpdate() { c.lasa(q.u); if (!q.jos) atarna(prins(c), 0); } }).to(q, { u: 0.12, duration: 0.35, onComplete: () => sunet.lemn() }).to(q, { u: 0.95, duration: 0.75, ease: 'power2.in', onComplete() {
          q.jos = true; sunet.lemn(); sunet.poc(); A.voce.spune('creste-copac-uscat', false); mainiSus(urs, false);
          A.bucati.praf(prins(c), { cat: 16, raza: 0.7, tare: 0.5, culoare: '#a39a90', marime: 0.8 });
          gsap.to(urs.position, { y: 0, duration: 0.3, ease: 'power2.in', onComplete: () => sunet.buf() });
        } }).to(q, { u: 0.9, duration: 0.15, repeat: 3, yoyo: true }).to(q, { u: 0, duration: 0.8, delay: 0.5, ease: 'power1.inOut' });
        gsap.delayedCall(2.2, inapoi);
      }
    }, 0.4);
  });
  gsap.delayedCall(0.9, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna arată toți copacii pe rând, nu unul anume.
    arata: () => arataMana(L.peEcran(urs.position.clone().setY(0.7)), L.peEcran(amesteca(locuri)[0])),
    pas() { B.pune(urs, locuri.find((o) => probaCopac(COPACI[o.fel]) === 'bun')); },
    proba: () => ({ ...B.proba(), bun: 'bun' }),
  };
};
// O singură piesă, la locul ei din copac: podeaua, apoi căsuța.
const asaza = (A, o, { de, la, k, loc, stare, id, peste, dupa }) => (gata) => {
  const B = banc(A, { tavan: 5, sus: 0.5, perete: Z + 1.9, aproape: 210, rezerva: 150 });
  o.fel = stare; loc.fel = stare; loc.position.copy(la); A.scena.add(loc); loc.traverse((q) => { q.castShadow = q.receiveShadow = false; });
  B.vino(o, ...de, 0, k);
  B.seteaza([o], [loc], () => { A.sta(); loc.visible = false; o.pus = true; B.du(o, la, () => { sunet.lemn(); A.bucati.praf(la, { cat: 8, raza: 1.4, marime: 0.7 }); dupa?.(); gata(); }, peste); });
  gsap.delayedCall(0.8, () => A.cere(stare, id));
  return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: B.arata, pas: () => B.pune(o, loc), proba: () => B.proba() };
};
// Podeaua stă într-un cui, pe trunchi: capătul tras în sus urcă, celălalt coboară. Mingea arată dacă e dreaptă.
const indreapta = (A, pod, minge, urs) => (gata) => {
  const { L } = A, R = 0.21, zM = 1.35, capat = (s) => V(X + s * 2.1 * Math.cos(u), PODEA.y + s * 2.1 * Math.sin(u), Z + PODEA.z + 1.3);
  let u = pod.rotation.z, m = { x: 0, v: 0 }, cade = true, caderi = 0, gest = null, facut = false;
  const pe = () => V(X + m.x * Math.cos(u) - R * Math.sin(u), PODEA.y + m.x * Math.sin(u) + R * Math.cos(u), Z + zM);
  // Mingea vine sus de fiecare dată când a căzut.
  const adu = () => { m = { x: 0, v: 0 }; const la = pe(); minge.visible = true; gsap.to(minge.position, { x: la.x, z: la.z, duration: 0.6, ease: 'sine.inOut' }); gsap.timeline().to(minge.position, { y: la.y + 0.7, duration: 0.4, ease: 'power2.out' }).to(minge.position, { y: la.y, duration: 0.2, ease: 'power2.in', onComplete() { cade = false; } }); };
  function gataDrept() {
    if (facut) return;
    facut = true; A.sta();
    const q = { u };
    gsap.to(q, { u: 0, duration: 0.25, onUpdate() { pune(q.u); } });
    if (!cade) gsap.delayedCall(0.3, () => { m.v = 0; });
    sunet.prinde();
    // Proptelele o țin așa, de aici încolo.
    const p = grup(proptele()); p.position.set(X, 0, Z); A.scena.add(p);
    p.children.forEach((o, i) => { gsap.fromTo(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.35, delay: 0.4 + i * 0.35, ease: 'back.out(1.5)', onComplete: () => sunet.cioc() }); });
    gsap.delayedCall(1.2, () => { A.bine(V(X, PODEA.y + 0.4, Z + 1.4)); urs.sare(2); });
    gsap.delayedCall(2.2, () => { cade = true; gsap.to(minge.position, { x: X - 1.9, y: PODEA.y + R, z: Z - 0.5, duration: 0.7, ease: 'sine.inOut' }); gata(); });
  }
  const pune = (n) => { u = n; pod.rotation.z = u; };
  const atinge = (s) => { const q = { u }, la = ridicaCapat(u, s); sunet.scartie(); if (la === 0) { gataDrept(); return; } gsap.to(q, { u: la, duration: 0.2, onUpdate: () => pune(q.u) }); };
  adu();
  gsap.delayedCall(1.1, () => A.cere('drept', 'creste-drept'));
  return {
    cadru(s) {
      if (cade) return;
      m = mingeaPePodea(m, u, s);
      minge.position.copy(pe()); minge.rotation.z = -m.x / R;
      if (Math.abs(m.x) > PODEA.l / 2) {
        cade = true;
        const d = Math.sign(m.x);
        gsap.to(minge.position, { x: X + d * 3.1, duration: 0.95, ease: 'none' });
        gsap.to(minge.position, { y: R, duration: 0.95, ease: 'bounce.out' });
        if (caderi++ < 3) gsap.delayedCall(0.4, () => { sunet.poc(); if (caderi < 3) sunet.hihi(); });
        gsap.delayedCall(1.5, adu);
      }
    },
    jos(e) { const p = L.peEcran(V(X, PODEA.y, Z + 1)), r = L.peEcran(V(X + 1, PODEA.y, Z + 1)), k = punct(A, e); gest = { s: k.x < p.x ? -1 : 1, y: k.y, u, pe: (r.x - p.x) * 2.1, miscat: false }; },
    misca(e) { if (!gest || A.stare !== 'drept') return; const d = gest.y - punct(A, e).y; gest.miscat ||= Math.abs(d) > 9; if (gest.miscat) { pune(Math.max(-STRAMB_MAX, Math.min(STRAMB_MAX, gest.u + (gest.s * d) / gest.pe))); } },
    sus(e) { const g = gest; gest = null; if (!g || A.stare !== 'drept') return; if (g.miscat) { if (eDreapta(u)) gataDrept(); } else if (e.type !== 'pointercancel') atinge(g.s); },
    arata: () => { const s = u > 0 ? -1 : 1, p = L.peEcran(capat(s)); arataMana(p, { x: p.x, y: p.y - 70 }); },
    pas: gataDrept,
    proba: () => ({ u, capete: [L.peEcran(capat(-1)), L.peEcran(capat(1))], unitate: L.peEcran(V(X + 1, PODEA.y, Z + 1)).x - L.peEcran(V(X, PODEA.y, Z + 1)).x }),
  };
};
const punct = (A, e) => punctSvg(A.svg, e.clientX, e.clientY);

export function copacul(A) {
  const ordine = amesteca(Object.keys(COPACI)), C = copacii(ordine), mx = mijlocCopaci(ordine), urs = ursul({ mic: true }), pod = podeaua(), cas = casuta(), minge = mingea();
  progres.tine('creste', { ...progres.tinut('creste'), copaci: ordine });
  inceputCopac(A, [[mx - 0.7, 4.4, 13.7], [mx - 0.7, 3.25, Z]]);
  urs.casca.visible = false; A.scena.add(C, urs);
  const la = V(X, PODEA.y, Z), semn = Math.random() < 0.5 ? -1 : 1;
  const locPod = grup(cutie(PODEA.l, 0.12, PODEA.a, S.loc, [0, -0.06, PODEA.z])), locCasa = grup(cutie(CASUTA.l, CASUTA.h, CASUTA.a, S.loc, [0, CASUTA.h / 2, 0]));
  return insira(A, [
    incearca(A, C, urs, V(mx + 2.35, 0, Z + 4.2)),
    (gata) => { A.priveste(...VEDE_COPACUL, 1.4); A.L.lumineaza(X, 1); gsap.delayedCall(urs.mergi([[X + 3.7, 0, Z + 2.2]], 3), () => gsap.to(urs.rotation, { y: -0.4, duration: 0.3 })); return asaza(A, pod, { de: [X - 0.2, 0.16, Z + 3.9], la, k: 0.62, loc: locPod, stare: 'podea', id: 'creste-podea', peste: 0.2, dupa() { gsap.to(pod.rotation, { z: semn * STRAMB, duration: 0.4, ease: 'bounce.out' }); } })((...x) => gsap.delayedCall(0.6, () => gata(...x))); },
    (gata) => { gsap.to(urs.rotation, { y: -0.5, duration: 0.3 }); minge.position.set(X + 2.9, 0.21, Z + 2.6); A.scena.add(minge); return indreapta(A, pod, minge, urs)(gata); },
    asaza(A, cas, { de: [X - 2, 0.02, Z + 3.6], la: V(X + CASUTA.x, PODEA.y, Z + CASUTA.z), k: 0.75, loc: locCasa, stare: 'casuta', id: 'creste-casuta', peste: 0.15 }),
  ], () => { A.bine(V(X + CASUTA.x, PODEA.y + 1.2, Z + 1.4)); urs.sare(2); gsap.delayedCall(0.9, () => urs.saluta()); A.bravo('creste-copac-gata', 3); });
}
