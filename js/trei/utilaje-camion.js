// Rundele 3 și 6: basculanta. Întâi copilul hotărăște cât pământ duce; la urmă aduce piatră, cu spatele la groapă, și ridică bena.
import { T, S, basculanta, cutie, corp, sir, grup, topeste } from './santier.js';
import { lucrul, MOVILA_MARE } from './utilaje-brat.js';
import { gramada } from './utilaje-lama.js';
import { EXCAVATOR, GROAPA, ZONE } from '../santier.js';
import { DEPARTE, LANGA, ramas, incarcata, PLINA, INCAP, SUS, STRANSA, DESCHISA, LA_CAMION, TURA, CAMION, sapa } from '../utilaje.js';
import { apropie } from '../dinamica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// ---- 3: câte cupe încap? Prea plin, se varsă la hop ----
const HOP = 6.4;
export function catIncape(A) {
  const W = lucrul(A, { cupe: PLINA }), { B, ex, camion, cupa, praf } = W, { L, scena, bucati } = A, movila = gramada(...MOVILA_MARE), POZA = sapa(false);
  movila.position.set(-0.7, 0, 0);
  // Runda 2 a luat deja din ea; după al doilea camion nu mai rămâne nimic.
  movila.scale.setScalar(0.75);
  const scade = (k) => gsap.to(movila.scale, { x: k, y: k, z: k, duration: 0.5 });
  const hop = cutie(0.7, 0.16, 3.2, S.scandura2, [HOP, 0.06, CAMION.z]);
  scena.add(movila, hop);
  A.priveste([-0.6, 8.8, 23.5], [-1.6, 1.9, -1.4]);
  let drumuri = 0, prins = null, de = null;
  const cere = () => A.cere('umple', 'utilaje-umple');
  gsap.delayedCall(0.4, cere);

  // O cupă întreagă, de la grămadă la camion.
  function incaUna() {
    if (W.cate() >= INCAP) { trimite(); return; }
    A.sta();
    B.muta({ brat: POZA.brat + 0.05 });
    gsap.delayedCall(0.4, () => { sunet.buf(); praf(cupa().setY(0.4)); scade(Math.max(drumuri ? 0.25 : 0.45, movila.scale.x - 0.08)); B.muta({ cot: -0.45 }); });
    gsap.delayedCall(0.8, () => B.muta({ cupa: STRANSA }));
    gsap.delayedCall(1.05, () => { ex.incarcat(true); B.muta({ brat: 0.5, cot: 0.2 }); });
    gsap.delayedCall(1.35, () => B.muta({ ...LA_CAMION, tura: TURA }));
    gsap.delayedCall(2.25, () => { B.muta({ cupa: DESCHISA }); });
    gsap.delayedCall(2.4, W.varsa);
    gsap.delayedCall(3, () => { B.muta({ ...SUS, brat: 0.5, tura: 0 }); if (W.cate() > PLINA) sunet.boing(); });
    gsap.delayedCall(3.3, () => { B.muta(SUS); cere(); });
  }
  const mers = (u, x, durata, ease, plus = {}) => gsap.to(u, { x, duration: durata, ease, onUpdate() { camion.mergi(u.x); const p = Math.abs(u.x - 1.4 - HOP); camion.tot.position.y = p < 4 && Math.abs(Math.abs(p) - 2) < 0.6 ? 0.14 * (1 - Math.abs(Math.abs(p) - 2) / 0.6) : 0; }, ...plus });
  function trimite() {
    const n = W.cate(), cum = incarcata(n), u = { x: CAMION.x };
    A.sta(); prins = null;
    if (cum === 'goala') { sunet.claxonMare(); gsap.to(camion.tot.position, { x: CAMION.x + 0.25, duration: 0.15, repeat: 3, yoyo: true }); gsap.delayedCall(0.9, cere); return; }
    sunet.claxonMare(); sunet.camion(2);
    if (cum === 'mai') {
      // Pornește, apoi se întoarce: bena e aproape goală.
      A.voce.spune('utilaje-mai', false);
      mers(u, CAMION.x + 2.6, 1, 'sine.inOut', { onComplete() { sunet.aer(); mers(u, CAMION.x, 1.1, 'sine.inOut', { delay: 0.5, onComplete: cere }); } });
      return;
    }
    drumuri++;
    const gata = drumuri === 2;
    if (gata) scade(0.001);
    if (cum === 'varsa') {
      const bulgari = [];
      mers(u, HOP + 0.4, 1.7, 'power1.in', { onComplete() {
        A.voce.spune('utilaje-varsa', false);
        sunet.scrasnet(); camion.plin(0.75);
        for (let j = 0; j < 26; j++) gsap.delayedCall(j * 0.03, () => bucati.arunca(S.pamant, V(u.x - 1.6, 2.6, CAMION.z), V(u.x - 3.6 + Math.random() * 2, 0.1, CAMION.z + 0.8), { arc: 0.7, risipa: 2.4, durata: 0.6, marime: 1.5 }));
        const g = gramada(1.1, 0.5); g.position.set(HOP - 2.6, 0, CAMION.z + 0.5); g.scale.setScalar(0.01); scena.add(g); bulgari.push(g);
        gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: 0.6, delay: 0.4 });
        mers(u, 24, 1.8, 'power2.in', { delay: 1.2, onComplete: () => curata(g, gata) });
      } });
      return;
    }
    A.bine(camion.bena);
    mers(u, 24, 2.6, 'power2.in', { onComplete: () => (gata ? null : altul()) });
    if (gata) A.bravo('utilaje-plin', 3.2); else A.voce.spune('utilaje-plin', false);
  }
  // Pământul de pe drum îl strânge excavatorul, apoi vine alt camion.
  function curata(g, gata) {
    B.muta({ brat: 0.2, cot: 0.45, cupa: 0, tura: 0.42 });
    gsap.delayedCall(0.9, () => { B.muta({ cupa: STRANSA }); sunet.buf(); praf(g.position.clone().setY(0.3)); gsap.to(g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, onComplete: () => A.sterge(g) }); });
    gsap.delayedCall(1.6, () => { B.muta({ ...SUS, brat: 0.5, tura: 0 }); });
    gsap.delayedCall(2, () => { B.muta(SUS); if (gata) { A.bine(V(0, 1.5, 0)); A.bravo('utilaje-gata', 2.6); } else altul(); });
  }
  function altul() {
    const u = { x: -26 };
    W.dinNou(); camion.plin(0); camion.pune(-26, CAMION.z);
    gsap.to(u, { x: CAMION.x, duration: 1.9, ease: 'power2.out', onStart: () => sunet.camion(1.9), onUpdate: () => camion.mergi(u.x), onComplete() { sunet.aer(); cere(); } });
  }
  return {
    cadru: (s) => B.cadru(s),
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false };
      // Brațul stă peste camion: contează de cine e degetul mai aproape.
      const c = L.ceAtinge(e, [camion.tot], 0), b = B.subDeget(e);
      prins = b ? 'cupa' : c ? 'camion' : L.ceAtinge(e, [ex.tot, movila], 130) ? 'cupa' : L.ceAtinge(e, [camion.tot], 170) ? 'camion' : null;
      if (prins) sunet.ia();
    },
    misca(e) { de.tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12; },
    sus(e) {
      const p = prins; prins = null;
      if (!p || A.stare === 'asteapta' || e.type === 'pointercancel') return;
      if (p === 'cupa') incaUna(); else trimite();
    },
    arata() {
      if (W.cate() < PLINA) arataMana(L.peEcran(V(-0.7, 1.2, 0)), L.peEcran(camion.bena)); else arataMana(L.peEcran(camion.bena), L.peEcran(V(HOP, 1.5, CAMION.z)));
    },
    pas() { if (W.cate() < PLINA) incaUna(); else trimite(); },
    proba: () => ({ cupe: W.cate(), drumuri, movila: L.peEcran(V(-0.7, 0.6, 0.8)), cabina: L.peEcran(V(EXCAVATOR.x, 2, 0.8)), camion: L.peEcran(V(CAMION.x - 1.4, 1.6, CAMION.z)) }),
  };
}

// ---- 6: piatra pentru fundul gropii: înapoi până la mal, apoi bena sus ----
export const PATURI = [-1.55, 1.55];
// Jumătate din patul de piatră; crește dinspre camion, `k` de la 0 la 1.
export function pat(z) {
  const l = GROAPA.l - 0.7, a = GROAPA.a / 2 - 0.25, m = [S.piatra, S.piatra2];
  const g = topeste(grup(cutie(l, 0.3, a, S.piatra, [-l / 2, 0, 0]), sir(210, (i) => { const r = 0.09 + (i % 5) * 0.022; return corp(new T.IcosahedronGeometry(r, 0), m[i % 2], [-((i * 0.7549) % 1) * (l - 0.3) - 0.15, 0.15, (((i * 0.5698) % 1) - 0.5) * (a - 0.2)], [i, i * 2, 0]); })));
  g.position.set(l / 2, -GROAPA.adanc + 0.12, z);
  return Object.assign(g, { creste(k) { g.visible = k > 0.01; g.scale.set(Math.max(0.01, k), 0.4 + 0.6 * k, 1); } });
}

export function aducePiatra(A) {
  const { L, scena, bucati } = A, camion = basculanta(26, ZONE[0].z, undefined, S.piatra), paturi = PATURI.map(pat), x = { x: 26, v: 0 };
  paturi.forEach((p) => p.creste(0));
  scena.add(camion.tot, ...paturi);
  A.priveste([4.4, 10, 25], [4.9, 0.6, -0.4]);
  let i = 0, la = DEPARTE, sus = 0, prins = null, de = null, ceas = 0, plin = 1, varsat = 0;
  const z = () => ZONE[i].z, bena = () => V(x.x - 0.9, 2.2 + 1.6 * sus, z());
  function vine() {
    A.sta();
    camion.plin(1); plin = 1; varsat = 0; sus = 0; camion.ridica(0);
    const u = { x: 26 };
    camion.pune(26, z());
    // Vine de la drum cu spatele, deci tot timpul cu botul spre dreapta.
    gsap.to(u, { x: DEPARTE, duration: 1.8, ease: 'power2.out', onStart: () => sunet.camion(1.8), onUpdate() { camion.mergi(u.x); }, onComplete() { x.x = la = DEPARTE; x.v = 0; sunet.aer(); A.cere('inapoi', 'utilaje-inapoi'); } });
  }
  function ajunsa() { A.sta(); prins = null; la = LANGA; sunet.aer(); gsap.delayedCall(0.4, () => A.cere('bena', 'utilaje-bena')); }
  function ridica(k) {
    sus = Math.max(sus, Math.min(1, k));
    camion.ridica(sus);
    const r = ramas(sus);
    paturi[i].creste(1 - r);
    // Grămada din benă scade în trepte: fiecare schimbare clatină camionul.
    if (plin - r > 0.12 || (r === 0 && plin)) { plin = r; camion.plin(r); }
    if (r < 1) { const p = camion.p.tipper.localToWorld(V(0, 0.35, 0)); for (varsat += 1; varsat > 1; varsat -= 1) bucati.arunca(S.piatra2, p, V(GROAPA.l / 2 - 1.3, -0.6, z()), { arc: 0.2, risipa: 2, durata: 0.45, marime: 1.3 }); }
    if (sus > 0.96) golita();
  }
  function golita() {
    A.sta(); prins = null;
    camion.plin(0); paturi[i].creste(1);
    sunet.buf(); bucati.praf(V(2.4, 0.2, z()), { cat: 14, raza: 1.4, marime: 1.5, culoare: '#a59f90' });
    A.bine(V(2.4, 0.8, z()));
    const u = { k: sus, x: x.x }, gata = i === 1;
    gsap.to(u, { k: 0, duration: 0.8, delay: 0.5, ease: 'sine.inOut', onUpdate: () => camion.ridica(u.k), onComplete: sunet.poc });
    gsap.to(u, { x: 26, duration: 1.8, delay: 1.2, ease: 'power2.in', onStart() { sunet.claxonMare(); sunet.camion(1.8); }, onUpdate: () => camion.mergi(u.x), onComplete() { if (!gata) { i++; vine(); } } });
    if (gata) A.bravo('utilaje-piatra', 3.2);
  }
  const singura = () => { const u = { k: sus }; A.sta(); gsap.to(u, { k: 1, duration: 1.6, ease: 'sine.in', onUpdate() { if (sus <= 0.96) ridica(u.k); } }); };
  vine();
  return {
    cadru(s) {
      if (A.stare !== 'inapoi') return;
      const vechi = x.x;
      apropie(x, Math.max(x.x - 1.4, Math.min(x.x + 1.4, la)), 3.2, s);
      camion.mergi(x.x);
      const v = (vechi - x.x) / Math.max(s, 0.001);
      if (Math.abs(v) > 0.15) sunet.bucla('motor', 0.2 + Math.min(0.4, Math.abs(v) * 0.12), 0.8);
      // Bipul de mers înapoi.
      if (v > 0.15 && (ceas += s) > 0.55) { ceas = 0; sunet.ton(880); }
      if (x.x < LANGA + 0.25) ajunsa();
    },
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false, k: sus };
      prins = L.ceAtinge(e, [camion.tot], 170) ? { dx: x.x - L.peSol(e, 1.5, -30).x } : null;
      if (prins) sunet.ia();
    },
    misca(e) {
      if (!prins || A.stare === 'asteapta') return;
      de.tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12;
      if (!de.tras) return;
      if (A.stare === 'inapoi') la = Math.max(LANGA, Math.min(DEPARTE, L.peSol(e, 1.5, -30).x + prins.dx)); else ridica(de.k + (de.y - e.clientY) / 190);
    },
    sus(e) {
      const p = prins; prins = null;
      if (!p || A.stare === 'asteapta') return;
      if (de.tras || e.type === 'pointercancel') { if (A.stare === 'inapoi') la = x.x; return; }
      if (A.stare === 'inapoi') la = LANGA; else singura();
    },
    arata(stare) { const a = L.peEcran(bena()); arataMana(a, stare === 'inapoi' ? L.peEcran(V(2.4, 0.5, z())) : { x: a.x, y: a.y - 170 }); },
    pas(stare) { if (stare === 'inapoi') la = LANGA; else singura(); },
    proba: () => ({ bena: L.peEcran(bena()), groapa: L.peEcran(V(2.4, 0, z())), sus }),
  };
}
