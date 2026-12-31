// Runda 8: urcatul. Ursul urcă după fiecare treaptă pusă, cât ajunge; apoi gardul, cu locul scării liber.
import { S, T, grup, cutie, cilindru, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { stalpiiScarii, treapta, gardut, latura, LATURI, Z_GARD } from './creste-copac-forme.js';
import { inceputCopac, VEDE_COPACUL } from './creste-copac.js';
import { COPAC_B, PODEA, SCARA_C, TREPTE, LOCURI_GARD, L_GARD, locTreapta, urca, treaptaBuna } from '../creste.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { x: X, z: Z } = COPAC_B, URS_X = X + SCARA_C.x - 0.36;
const VEDE_SCARA = [[X - 0.55, 3.1, 5.8], [X - 0.55, 1.72, Z + 1.6]];
// Unde stau picioarele ursului la locul `k`: 0 = pe iarbă, ultimul = pe podea.
export const peLoc = (k) => { const q = locTreapta(k); return k > TREPTE ? V(URS_X, PODEA.y, Z + 1.1) : V(URS_X, q.y, Z + q.z + (k ? 0.24 : 0.5)); };

// Urcă treptele din `drum`; întoarce cronologia, ca să se poată lega ceva de sfârșit.
export function suie(urs, drum) {
  const t = gsap.timeline();
  if (drum.length) { gsap.to(urs.rotation, { y: Math.PI, duration: 0.2 }); brate(urs, 2.3); }
  drum.forEach((n) => { const p = peLoc(n); t.to(urs.position, { x: p.x, y: p.y + 0.07, z: n > TREPTE ? p.z + 0.5 : p.z, duration: 0.34, ease: 'power1.inOut', onStart: () => { gsap.fromTo(urs.picioare[n % 2].rotation, { x: -0.9 }, { x: 0, duration: 0.34 }); } }).to(urs.position, { y: p.y, z: p.z, duration: 0.12, onComplete: () => sunet.lemn() }); });
  return t;
}
const brate = (urs, z) => urs.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * z, duration: 0.2 }));
const treptele = (A, urs) => (gata) => {
  const { L, scena } = A, B = banc(A, { tavan: 3.4, sus: 0.3, perete: Z + 2.9, aproape: 150, rezerva: 150 }), puse = [];
  let k = 0;
  const locuri = Array.from({ length: TREPTE }, (_, i) => { const q = locTreapta(i + 1), o = Object.assign(grup(cilindru(0.11, SCARA_C.l, S.loc, [0, 0, 0], 'x', 0.11, 10)), { fel: i + 1 }); o.children[0].castShadow = false; o.position.set(X + SCARA_C.x, q.y, Z + q.z); scena.add(o); return o; });
  // O grămadă din care se ia mereu cea de deasupra.
  const gramada = [[0, 0], [0.16, 0], [0.32, 0], [0.08, 0.13], [0.24, 0.13], [0.16, 0.26]].map(([z, y], i) => { const o = B.vino(grup(treapta(S.galben), prinde(1.7, 0.5, 0.4, [0, 0, 0])), X + 1.15, 0.07 + y, Z + 2.5 + z, i, 1); return Object.assign(o, { fel: 'treapta' }); });
  const cere = (nou = true) => { locuri.forEach((o) => { o.visible = !o.plin; }); A.cere('trepte', 'creste-trepte', nou); };
  const bratele = (z) => brate(urs, z);
  // Se întinde după treapta prea sus, nu ajunge și se lasă la loc.
  function intinde() {
    bratele(2.9);
    gsap.timeline().to(urs.position, { y: '+=0.16', duration: 0.22, repeat: 3, yoyo: true, ease: 'sine.inOut' });
    gsap.delayedCall(0.4, () => { sunet.hihi(); A.voce.spune('creste-treapta-departe', false); });
    gsap.delayedCall(1.2, () => { bratele(k ? 2.3 : 0.35); cere(false); });
  }
  function merge() {
    const drum = urca(puse, k), t = suie(urs, drum);
    t.call(() => {
      if (drum.length) k = drum.at(-1);
      if (k > TREPTE) { sus(); return; }
      if (puse.some((n) => n > k)) intinde(); else cere(false);
    });
  }
  function sus() {
    progres.tine('creste', { ...progres.tinut('creste'), trepte: [...puse] });
    gsap.delayedCall(1.3, () => bratele(0.35)); gsap.to(urs.rotation, { y: 0, duration: 0.3 });
    B.libere().concat(gramada.filter((o) => !o.pus)).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { o.visible = false; } }));
    A.bine(V(X + SCARA_C.x, PODEA.y + 1.4, Z + 1.3)); urs.sare(2);
    gsap.delayedCall(1.4, gata);
  }
  function urmatoarea() {
    const o = gramada.filter((p) => !p.pus).at(-1);
    B.seteaza(o ? [o] : [], locuri, (p, unde) => {
      const loc = unde ?? B.goale()[0]; // cu un singur loc rămas, atingerea vine fără el
      A.sta(); p.pus = loc.plin = true; locuri.forEach((q) => { q.visible = false; });
      B.du(p, loc.position, () => { sunet.cioc(); A.bucati.scantei(loc.position); puse.push(loc.fel); urmatoarea(); merge(); }, 0.1);
    });
  }
  urmatoarea();
  gsap.delayedCall(1.2, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata() { const p = B.libere()[0]; if (p) arataMana(L.peEcran(p), L.peEcran(locuri[2])); },
    pas() { const p = B.libere()[0], t = locuri[treaptaBuna(k) - 1]; if (p) B.pune(p, t.plin ? B.goale()[0] : t); },
    proba: () => ({ ...B.proba(), k, puse: [...puse] }),
  };
};
const gardul = (A, urs) => (gata) => {
  const { L, scena } = A, B = banc(A, { tavan: 5, sus: 0.4, perete: Z + 2.9, aproape: 150, rezerva: 140 }), Y = PODEA.y;
  A.priveste(...VEDE_COPACUL, 1.2);
  // Ursul pune singur spatele și laturile.
  LATURI.forEach((q, i) => { const o = latura(q); o.position.add(V(X, Y, Z)); scena.add(o); gsap.from(o.scale, { y: 0.01, duration: 0.35, delay: 0.5 + i * 0.3, ease: 'back.out(1.6)', onStart: () => sunet.cioc() }); });
  const locuri = LOCURI_GARD.map((q) => { const o = Object.assign(grup(cutie(L_GARD - 0.08, 0.8, 0.09, S.loc)), { fel: q.bun ? 'gard' : 'scara', bun: q.bun }); o.children[0].castShadow = false; o.position.set(X + q.x, Y + 0.42, Z + Z_GARD); scena.add(o); return o; });
  // Originea panoului e la mijlocul lui, ca la loc.
  const piese = [0, 1].map((i) => { const g = gardut(); g.position.y = -0.42; return Object.assign(B.vino(grup(g, prinde(1.6, 1.1, 0.4, [0, 0, 0])), X + 0.55 + i * 1.75, 0.42, Z + 3.4, i, 1), { fel: 'gard' }); });
  const cere = (nou = true) => { locuri.forEach((o) => { o.visible = !o.plin; }); A.cere('gard', 'creste-gard', nou); };
  B.seteaza(piese, locuri, (p, loc) => {
    A.sta(); locuri.forEach((o) => { o.visible = false; });
    B.du(p, loc.position, () => {
      sunet.cioc();
      if (!loc.bun) {
        // Ursul vrea să coboare și dă cu burta în gard.
        const z0 = urs.position.z;
        gsap.timeline().to(urs.position, { z: Z + Z_GARD - 0.32, duration: 0.35, ease: 'power1.in', onComplete() { sunet.boing(); A.voce.spune('creste-gard-scara', false); gsap.fromTo(p.rotation, { x: 0 }, { x: 0.14, duration: 0.09, repeat: 3, yoyo: true }); } }).to(urs.position, { z: z0, duration: 0.4, ease: 'power2.out' });
        gsap.delayedCall(1.5, () => { sunet.hihi(); B.du(p, p.acasa, () => cere(false), 0.2); });
        return;
      }
      p.pus = loc.plin = true; A.bucati.scantei(loc.position);
      if (piese.some((o) => !o.pus)) { cere(false); return; }
      gata();
    }, 0.15);
  });
  gsap.delayedCall(1.6, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna trece pe la toate locurile rămase, nu doar pe la cel bun.
    arata() { const p = B.libere()[0], l = B.goale(); if (p) arataMana(L.peEcran(p), L.peEcran(l[Math.floor(Math.random() * l.length)])); },
    pas() { B.pune(B.libere()[0], B.goale().find((o) => o.bun)); },
    proba: () => B.proba(),
  };
};
export function scaraCopacului(A) {
  const urs = ursul({ mic: true }), stalpi = stalpiiScarii(), { minge } = A.facut.copac;
  inceputCopac(A, VEDE_SCARA);
  urs.casca.visible = false; urs.position.copy(peLoc(0)); urs.rotation.y = 0.35; stalpi.position.set(X, 0, Z);
  A.scena.add(urs, stalpi);
  return insira(A, [treptele(A, urs), gardul(A, urs)], () => {
    // Mingea se duce spre margine, iar gardul o oprește: acum nu mai cade nimeni.
    const R = 0.21;
    gsap.timeline().to(minge.position, { x: -0.2, z: 1.0, duration: 0.7, ease: 'sine.in' }).to(minge.position, { x: 0.15, z: Z_GARD - R - 0.05, duration: 0.45, ease: 'none', onComplete() { sunet.boing(); A.bine(V(X, PODEA.y + 0.8, Z + 1.6)); } }).to(minge.position, { x: -0.45, z: 0.9, duration: 0.8, ease: 'power2.out' });
    gsap.to(minge.rotation, { x: 9, duration: 1.9 });
    gsap.delayedCall(1.4, () => urs.saluta());
    A.bravo('creste-scara-gata', 3.6);
  });
}
