// Runda 9: scripetele. Gustarea urcă ușor; lada cu jucării cere a doua roată, dar atunci se trage de două ori mai multă frânghie.
import { S, T, grup, corp, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { scripetele, roata, gustarea, ladaJucarii, LOC_SUS } from './creste-copac-forme.js';
import { inceputCopac } from './creste-copac.js';
import { peLoc, suie } from './creste-scara.js';
import { COPAC_B, PODEA, SUS_COS, TRAGE_ATINS, ABIA, TREPTE, poateRidica, urcaCosul, catTragi, trepteleBune } from '../creste.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { x: X, z: Z } = COPAC_B, CURSA = 1.55;
const VEDE = [[X - 1.5, 3.5, 7.9], [X - 1.5, 2.35, Z + 1]];
const MARFA = { gustare: { fa: gustarea, id: 'creste-trage' }, lada: { fa: ladaJucarii, id: 'creste-lada' } };

// Ce e în coș urcă trăgând de mâner; la fiecare lăsat, frânghia rămâne prinsă, iar mânerul se întoarce sus.
const ridica = (A, P, pui, ce) => (gata) => {
  const { L, scena } = A, marfa = MARFA[ce].fa(), greu = () => !poateRidica(ce, P.w2.visible ? 2 : 1), roti = () => (P.w2.visible ? 2 : 1);
  let r = 0, tras = 0, gest = null, sus = false, cioc = 0;
  marfa.position.y = ce === 'gustare' ? 0.36 : 0.06; P.cos.add(marfa);
  gsap.from(marfa.position, { y: 1.1, duration: 0.6, ease: 'bounce.out' }); gsap.from(marfa.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3 });
  const inaltime = () => (greu() ? r * 0.4 : urcaCosul(r, roti())), arata = () => P.pune(inaltime(), r, tras);
  // ---- a doua roată, doar la ladă ---- Se vede de la început; copilul o poate pune și înainte să încerce.
  let B = null, rot = null, loc = null;
  if (ce === 'lada') {
    B = banc(A, { tavan: 4.6, sus: 0.4, perete: Z + 1.6, aproape: 190, rezerva: 140 });
    const o = roata(); o.scale.setScalar(1.5);
    rot = Object.assign(B.vino(grup(o, prinde(0.9, 0.9, 0.4, [0, 0, 0])), X + 0.35, 0.4, Z + 3.3, 0, 1), { fel: 'roata' });
    const inel = corp(new T.TorusGeometry(0.33, 0.08, 10, 28), S.loc); inel.castShadow = false;
    loc = Object.assign(grup(inel), { fel: 'roata' }); loc.position.copy(P.carlig()).add(V(X, 0, Z)); loc.visible = false; scena.add(loc);
    B.seteaza([rot], [loc], () => {
      A.sta(); loc.visible = false; rot.pus = true; r = 0;
      loc.position.copy(P.carlig()).add(V(X, 0, Z));
      gsap.to(o.scale, { x: 1, y: 1, z: 1, duration: 0.8 });
      B.du(rot, loc.position, () => { rot.visible = false; P.w2.visible = true; arata(); sunet.prinde(); A.bucati.scantei(loc.position); cere(); }, 0.2);
    });
  }
  const cere = (id = MARFA[ce].id, nou = true) => { if (loc) loc.visible = !rot.pus; A.cere(ce, id, nou); };
  function trage(cat) {
    if (sus || cat <= 0) return;
    r = Math.min(greu() ? ABIA : catTragi(roti()), r + cat);
    cioc += cat; if (cioc > 0.3) { cioc = 0; sunet.scartie(); }
    arata();
    if (!greu() && inaltime() >= SUS_COS - 0.01) ajuns();
  }
  // Se ridică o palmă, tremură și se lasă la loc: trebuie încă o roată.
  function preaGreu() {
    A.sta();
    gsap.fromTo(P.cos.rotation, { z: -0.05 }, { z: 0.05, duration: 0.08, repeat: 7, yoyo: true, onComplete: () => { P.cos.rotation.z = 0; } });
    A.voce.spune('creste-greu', false);
    const q = { r };
    gsap.to(q, { r: 0, duration: 0.35, delay: 0.7, ease: 'power2.in', onUpdate() { r = q.r; arata(); }, onComplete() { sunet.buf(); sunet.hihi(); } });
    gsap.delayedCall(1.6, () => cere('creste-roata'));
  }
  const manerSus = () => { const q = { t: tras }; gsap.to(q, { t: 0, duration: 0.25, onUpdate() { if (!gest) { tras = q.t; arata(); } } }); };
  function ajuns() {
    sus = true; gest = null; A.sta(); manerSus();
    A.bine(V(X - 3, PODEA.y + 0.9, Z + 1.4)); pui.sare(2);
    // Puiul ia marfa peste gard, iar coșul gol coboară.
    gsap.delayedCall(0.9, () => {
      const p = marfa.getWorldPosition(V(0, 0, 0)), la = V(X, PODEA.y, Z).add(V(...LOC_SUS[ce]));
      scena.add(marfa); marfa.position.copy(p);
      gsap.to(marfa.position, { x: la.x, z: la.z, duration: 0.8, ease: 'sine.inOut' });
      gsap.timeline().to(marfa.position, { y: PODEA.y + 1.5, duration: 0.4, ease: 'power2.out' }).to(marfa.position, { y: la.y, duration: 0.4, ease: 'power2.in', onComplete: () => sunet.lemn() });
    });
    const q = { r };
    gsap.to(q, { r: 0, duration: 1.1, delay: 1.3, ease: 'sine.inOut', onUpdate() { r = q.r; arata(); } });
    gsap.delayedCall(2.5, gata);
  }
  arata();
  gsap.delayedCall(ce === 'lada' ? 0.8 : 1, cere);
  const pana = () => { const s = { r }, tot = catTragi(roti()); A.sta(); gsap.to(s, { r: Math.min(tot, r + tot / 2), duration: 0.7, ease: 'sine.inOut', onUpdate() { trage(s.r - r); }, onComplete() { if (!sus) cere(MARFA[ce].id, false); } }); };
  return {
    cadru(s, t) { B?.cadru(s, t); },
    jos(e) {
      if (A.stare !== ce) return;
      const p = punctSvg(A.svg, e.clientX, e.clientY);
      if (B && !rot.pus && L.ceAtinge(e, [rot, P.maner, P.cos, loc], 150) === rot) { gest = { roata: true }; B.muta.jos(e); return; }
      gsap.killTweensOf(P.maner);
      const a = L.peEcran(V(X, 1, Z + 2)), b = L.peEcran(V(X, 2, Z + 2));
      gest = { y: p.y, y0: p.y, pe: a.y - b.y, miscat: false, e };
    },
    misca(e) {
      if (gest?.roata) { B.muta.misca(e); return; }
      if (!gest || A.stare !== ce) return;
      const y = punctSvg(A.svg, e.clientX, e.clientY).y, d = (y - gest.y) / gest.pe;
      gest.miscat ||= Math.abs(y - gest.y0) > 10;
      if (!gest.miscat) return;
      gest.y = y;
      // Doar în jos trage; mânerul merge cât ține cursa lui, frânghia cât coboară degetul.
      if (d > 0) { tras = Math.min(greu() ? 0.3 : CURSA, tras + d); trage(d * 1.25); } else tras = Math.max(0, tras + d);
      if (!sus) arata();
    },
    sus(e) {
      const g = gest; gest = null;
      if (g?.roata) { B.muta.sus(e); return; }
      if (!g || A.stare !== ce || sus) return;
      if (!g.miscat && e.type !== 'pointercancel') {
        // Atins, locul roții o cheamă; altfel, o atingere trage o dată de frânghie.
        if (B && !rot.pus && loc.visible && L.ceAtinge(g.e, [loc, P.maner, P.cos], 70, true) === loc) { B.pune(rot, loc); return; }
        A.sta(); const s = { r: 0 }; let am = 0;
        gsap.to(s, { r: TRAGE_ATINS, duration: 0.4, ease: 'sine.inOut', onUpdate() { if (sus) return; tras = greu() ? 0.3 * Math.sin((s.r / TRAGE_ATINS) * Math.PI / 2) : s.r; trage(s.r - am); am = s.r; }, onComplete() { if (sus) return; manerSus(); if (greu()) preaGreu(); else cere(MARFA[ce].id, false); } });
        return;
      }
      manerSus();
      if (greu() && r > 0.05) preaGreu();
    },
    arata() { if (B && !rot.pus && r === 0 && loc.visible) { arataMana(L.peEcran(rot), L.peEcran(loc)); return; } const p = L.peEcran(P.maner); arataMana(p, { x: p.x, y: p.y + 120 }); },
    pas() { if (B && !rot.pus) B.pune(rot, loc); else pana(); },
    proba: () => ({ ...B?.proba(), maner: L.peEcran(P.maner), r, h: inaltime(), roti: roti(), greu: greu() }),
  };
};
export function ridicatul(A) {
  const P = scripetele(), urs = ursul({ mic: true }), pui = ursul({ mic: true, blana: '#c48a4e', vesta: '#2f74b8' }), { minge } = A.facut.copac;
  inceputCopac(A, VEDE);
  P.position.set(X, 0, Z); P.pune(0, 0, 0);
  urs.casca.visible = pui.casca.visible = false;
  urs.position.set(X + 1.5, 0, Z + 2.9); urs.rotation.y = -0.6;
  pui.scale.setScalar(0.82); pui.position.set(X - 1.75, PODEA.y, Z + 0.95); pui.rotation.y = -0.5;
  minge.position.set(-1.9, 0.21, -0.5);
  A.scena.add(P, urs, pui);
  return insira(A, [ridica(A, P, pui, 'gustare'), ridica(A, P, pui, 'lada')], () => {
    // Ursul mare urcă și el, pe treptele puse de copil: gustarea e pentru amândoi.
    pui.mergi([[X - 0.55, PODEA.y, Z + 1.15]], 1.6);
    gsap.delayedCall(0.9, () => gsap.to(pui.rotation, { y: 0.2, duration: 0.2 }));
    const la = peLoc(0), t = urs.mergi([[la.x, 0, la.z]], 3.4);
    gsap.delayedCall(t, () => suie(urs, [...trepteleBune(progres.tinut('creste')?.trepte), TREPTE + 1].sort((a, b) => a - b)).call(() => { gsap.to(urs.rotation, { y: 0.3, duration: 0.3 }); urs.saluta(); pui.saluta(); A.bine(V(X - 1.2, PODEA.y + 1.5, Z + 1.3)); }));
    A.bravo('creste-scripete-gata', 6);
  });
}
