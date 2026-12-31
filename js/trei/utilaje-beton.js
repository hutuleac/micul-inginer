// Rundele 7 și 8: betoniera. Întâi copilul face betonul, apoi îl toarnă peste piatra din groapă.
import { T, S, betoniera, mutaPiese, cutie, cilindru, corp, sir, grup, topeste, prinde, suvoi } from './santier.js';
import { teava } from './unelte.js';
import { gramada } from './utilaje-lama.js';
import { pat, PATURI } from './utilaje-camion.js';
import { GROAPA } from '../santier.js';
import { FASII, TURE, toarna } from '../utilaje.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), LOC = 8.6;
const cuPiatra = (scena) => scena.add(...PATURI.map(pat));

// ---- 7: piatră, nisip, ciment și apă, apoi toba se învârte ----
const MARFA = {
  piatra: { m: 'piatra2', fa: () => gramada(0.62, 0.5, S.piatra2) },
  nisip: { m: 'nisip', fa: () => gramada(0.62, 0.5, S.nisip) },
  ciment: { m: 'betonUd', fa: () => topeste(grup([0, 0.34].map((y, i) => corp(new T.RoundedBoxGeometry(1.1, 0.34, 0.72, 3, 0.14), S.sac, [i * 0.06, y + 0.18, 0], [0, i * 0.15, 0])))) },
  apa: { m: 'apa', fa: () => topeste(grup(cilindru(0.46, 0.85, S.usa2, [0, 0.43, 0], 'y', 0.46, 24), [0.12, 0.72].map((y) => cilindru(0.48, 0.05, S.tabla, [0, y, 0], 'y', 0.48, 24)), cilindru(0.41, 0.03, S.apa, [0, 0.86, 0], 'y', 0.41, 24))) },
};
export function faBetonul(A) {
  const { L, scena, bucati } = A, b = betoniera(LOC, 0), palnie = V(LOC - 3.35, 3.35, 0), tinta = prinde(1.6, 1.6, 1.6, [palnie.x, palnie.y, palnie.z]);
  cuPiatra(scena);
  scena.add(b.tot, tinta);
  A.priveste([7.4, 7, 17.5], [7.3, 1.5, 0.6]);
  const piese = Object.entries(MARFA).map(([id, { m, fa }], i) => {
    const o = grup(fa());
    o.add(prinde(1.7, 1.4, 1.5, [0, 0.6, 0]));
    o.acasa = { x: 5 + i * 2.05, y: 0, z: 4.3 };
    o.position.set(o.acasa.x, 0, o.acasa.z);
    scena.add(o);
    return Object.assign(o, { fel: id, mat: S[m] });
  });
  let ture = 0, viteza = 0, prins = null;
  const mijloc = () => V(LOC - 1.2, 2.5, 0), libere = () => piese.filter((p) => !p.pus);
  function pus(p) {
    A.sta();
    p.pus = true;
    const u = { k: 0 }, de = p.position.clone();
    gsap.to(u, { k: 1, duration: 0.6, ease: 'sine.inOut', onUpdate() { p.position.lerpVectors(de, palnie, u.k); p.position.y += Math.sin(u.k * Math.PI) * 1.1; p.scale.setScalar(1 - 0.45 * u.k); p.rotation.z = 1.7 * u.k ** 3; }, onComplete() {
      p.visible = false;
      if (p.fel === 'apa') sunet.pleosc(); else sunet.buf();
      for (let i = 0; i < 12; i++) gsap.delayedCall(i * 0.02, () => bucati.arunca(p.mat, V(palnie.x, palnie.y + 0.5, 0), V(palnie.x + 0.4, palnie.y - 0.5, 0), { arc: 0.5, risipa: 0.9, durata: 0.45, marime: 0.9 }));
      viteza = 1.2;
      gsap.delayedCall(0.4, () => (libere().length ? A.cere('pune', 'utilaje-amesteca') : A.cere('invarte', 'utilaje-invarte')));
    } });
  }
  function gata() {
    A.sta(); prins = null;
    sunet.claxonMare();
    A.bine(mijloc());
    A.bravo('utilaje-beton', 2.8);
  }
  const muta = mutaPiese(L, { piese: libere, tinte: () => [tinta], pus, sus: 1.2, perete: 0.9, tavan: 4.4, rezerva: 90, aproape: 190 });
  A.cere('pune', 'utilaje-amesteca');
  return {
    cadru(s) {
      // Toba e grea: pornește și se oprește încet.
      const du = viteza * s;
      viteza *= Math.exp(-s * 0.9);
      if (Math.abs(viteza) < 0.02) return;
      b.invarte(du);
      sunet.bucla('rulare', Math.min(0.8, Math.abs(viteza) * 0.12));
      if (A.stare === 'invarte') { ture += Math.abs(du); if (ture >= TURE) gata(); }
    },
    jos(e) {
      if (A.stare === 'pune') { muta.jos(e); return; }
      prins = L.ceAtinge(e, [b.tot], 170) ? { y: e.clientY, x: e.clientX, tras: false } : null;
      if (prins) sunet.ia();
    },
    misca(e) {
      if (A.stare === 'pune') { muta.misca(e); return; }
      if (!prins) return;
      const d = Math.hypot(e.clientX - prins.x, e.clientY - prins.y);
      if (!prins.tras && d < 12) return;
      viteza = Math.min(7, viteza + d * 0.022);
      Object.assign(prins, { x: e.clientX, y: e.clientY, tras: true });
    },
    sus(e) {
      if (A.stare === 'pune') { muta.sus(e); return; }
      if (prins && !prins.tras && e.type !== 'pointercancel') viteza = Math.min(7, viteza + 3.5);
      prins = null;
    },
    arata(stare) { if (stare === 'pune') arataMana(L.peEcran(libere()[0].position.clone().setY(0.6)), L.peEcran(palnie)); else { const m = L.peEcran(mijloc()); arataMana({ x: m.x, y: m.y + 70 }, { x: m.x, y: m.y - 70 }); } },
    pas(stare) { if (stare === 'pune') pus(libere()[0]); else viteza = 7; },
    proba: () => ({ ture, piese: libere().map((p) => ({ id: p.fel, ...L.peEcran(p.position.clone().setY(0.5)) })), palnie: L.peEcran(palnie), toba: L.peEcran(mijloc()) }),
  };
}

// ---- 8: betonul curge cât ții degetul, acolo unde duci jgheabul ----
const JGHEAB = 3.5;
export function toarnaFundatia(A) {
  const { L, scena, bucati } = A, b = betoniera(24, 0), ud = S.betonUd.clone(), jet = suvoi(ud), H = GROAPA.adanc - 0.27;
  cuPiatra(scena);
  const fasii = FASII.map((z) => { const o = grup(cutie(GROAPA.l - 0.5, H, 2.06, ud, [0, H / 2, 0])); o.position.set(0, -H - 0.005, z); o.visible = false; scena.add(o); return o; });
  const curs = teava([[0, 0.03, 0], [-JGHEAB * 0.5, -0.65, 0], [-JGHEAB, -1.5, 0]], 0.13, ud, 10, 8), jgheab = grup(teava([[0, -0.08, 0], [-JGHEAB * 0.5, -0.76, 0], [-JGHEAB, -1.6, 0]], 0.19, S.tabla, 10, 10), curs);
  curs.visible = jgheab.visible = false;
  scena.add(b.tot, jgheab, jet);
  A.priveste([4.4, 10.6, 21], [4.2, 0.4, -0.2]);
  let nivele = [0, 0, 0], z = 0, la = 0, tine = false, inca = 0, singur = false, timp = 0, ceas = 0;
  const u = { x: 24 }, capat = V(0, 0, 0);
  const aseaza = () => { jgheab.rotation.y = Math.asin(z / JGHEAB); capat.set(jgheab.position.x - JGHEAB * Math.cos(jgheab.rotation.y), jgheab.position.y - 1.5, z); };
  gsap.to(u, { x: LOC, duration: 1.9, ease: 'power2.out', onStart: () => sunet.camion(1.9), onUpdate: () => b.mergi(u.x), onComplete() {
    sunet.aer();
    jgheab.position.copy(b.gura).setX(b.gura.x - 24 + LOC);
    jgheab.visible = true;
    aseaza();
    gsap.from(jgheab.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
    A.cere('toarna', 'utilaje-toarna');
  } });
  function gata() {
    A.sta(); tine = singur = false; inca = 0; curs.visible = false;
    A.bine(V(0, 0.8, 0));
    gsap.to(jgheab.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.3, onComplete: () => { jgheab.visible = false; } });
    // Se întărește: se deschide la culoare și nu mai lucește.
    gsap.to(ud.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.8 });
    gsap.to(ud, { roughness: S.beton.roughness, duration: 1.8 });
    gsap.to(u, { x: 26, duration: 2, delay: 0.7, ease: 'power2.in', onStart() { sunet.claxonMare(); sunet.camion(2); }, onUpdate: () => b.mergi(u.x) });
    A.bravo('utilaje-fundatie', 3.2);
  }
  return {
    cadru(s) {
      timp += s;
      const curge = A.stare === 'toarna' && (tine || singur || inca > 0);
      b.invarte(s * (curge ? -2.4 : 0.8));
      if (A.stare !== 'toarna') { jet.curge(capat, 0, 0, s, timp); return; }
      if (singur) la = FASII[nivele.indexOf(Math.min(...nivele))];
      z += (la - z) * Math.min(1, s * 7);
      aseaza();
      inca = Math.max(0, inca - s);
      curs.visible = curge;
      const fund = -H + Math.min(...nivele) * H;
      jet.curge(capat, fund, curge ? 1 : 0, s, timp);
      if (!curge) return;
      sunet.bucla('apa', 0.8);
      nivele = toarna(nivele, z, s * 0.34);
      fasii.forEach((f, i) => { f.visible = nivele[i] > 0; f.scale.y = Math.max(0.001, nivele[i]); });
      for (ceas += s; ceas > 0.07; ceas -= 0.07) bucati.arunca(ud, V(capat.x, fund + 0.2, z), V(capat.x, fund + 0.05, z), { arc: 0.3, risipa: 1.6, durata: 0.35, marime: 0.8 });
      if (nivele.every((n) => n >= 1)) gata();
    },
    jos(e) { if (A.stare !== 'toarna') return; tine = true; singur = false; la = Math.max(FASII[0], Math.min(FASII[2], L.peSol(e, 0, -30).z)); },
    misca(e) { if (tine) la = Math.max(FASII[0], Math.min(FASII[2], L.peSol(e, 0, -30).z)); },
    // O simplă atingere mai toarnă o secundă.
    sus(e) { if (tine && e.type !== 'pointercancel') inca = 1; tine = false; },
    arata() { const i = nivele.indexOf(Math.min(...nivele)); arataMana(L.peEcran(capat), L.peEcran(V(capat.x, 0, FASII[i] || FASII[2]))); },
    pas() { singur = true; },
    proba: () => ({ nivele: [...nivele], capat: L.peEcran(capat), fasii: FASII.map((f, i) => ({ id: i, ...L.peEcran(V(capat.x, 0, f)) })) }),
  };
}
