// Ce au în comun rundele fermei: o piesă potrivită din câteva, la un singur loc; restul se întorc după ce se vede de ce nu merg.
import { T, grup, prinde } from './santier.js';
import { banc, cifre } from './bloc-banc.js';
import { amesteca } from '../logica.js';
import { inainteaza, LOC } from '../ferma.js';
import { arataUna, arataMana } from '../mana.js';
import { punctSvg } from '../atinge.js';
import * as sunet from '../sunet.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
// `piese`: [{ fel, o, prins }]. `loc(puse)`: unde vine următoarea, { la, marime, y }. `bun(puse)`: felul potrivit acum.
// `merge(p, puse)` înlocuiește `bun` când sunt mai multe bune, în orice ordine. La `loc`, `rot` înclină locul, iar `dx` îl mută față de piesă; `xs`: unde stau piesele pe jos, `y0`: cât de sus.
// `pus(p, puse)` întoarce cât durează reacția bună; `gresit(p, puse)` întoarce { dupa, id }: cât se vede urmarea și ce se spune.
export function alegePiesa(A, { piese, x, z, pas = 2.6, k = 0.4, loc, bun, cate, pus, gresit, id, stare = 'piese', gata, perete = -9, sus = 0.5, tavan = 6, amestec = true, xs, y0 = 0.02, merge = (p, n) => p.fel === bun(n), peste = 1.2 }) {
  const B = banc(A, { tavan, sus, perete, aproape: 170, rezerva: 130 }), lista = amestec ? amesteca(piese) : piese;
  let puse = 0, l = null;
  const toate = lista.map((q, i) => Object.assign(B.vino(grup(q.o, prinde(...(q.prins ?? [pas * 0.9 / k, 2.6, 2.4, [0, 1.2, 0]]))), xs?.[i] ?? x + (i - (lista.length - 1) / 2) * pas, y0, z, i, k), { fel: q.fel, q, k }));
  function urmatoarea() {
    if (l) A.sterge(l);
    if (puse === cate) { toate.filter((p) => !p.pus).forEach((p) => gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, onComplete: () => { p.visible = false; } })); l = null; gata(); return; }
    const c = loc(puse);
    l = B.loc(...c.marime, c.la.x + (c.dx ?? 0), c.la.y + (c.y ?? c.marime[1] / 2), c.la.z, { fel: 'loc', la: c.la });
    l.rotation.z = c.rot ?? 0;
    B.seteaza(toate, [l], pune);
    A.cere(stare, id);
  }
  function pune(p) {
    A.sta();
    l.visible = false;
    B.du(p, l.la, () => {
      if (merge(p, puse)) {
        p.pus = true;
        sunet.prinde();
        const t = pus(p, puse++) ?? 0.8;
        gsap.delayedCall(t, urmatoarea);
        return;
      }
      const { dupa, id: spune } = gresit(p, puse);
      gsap.delayedCall(dupa * 0.6, () => A.voce.spune(spune, false));
      gsap.delayedCall(dupa, () => {
        gsap.killTweensOf([p.position, p.rotation]);
        gsap.to(p.rotation, { x: 0, y: 0, z: 0, duration: 0.4 });
        gsap.to(p.scale, { x: k, y: k, z: k, duration: 0.5 });
        B.muta.inapoi(p);
        gsap.delayedCall(0.8, () => { l.visible = true; A.cere(stare, id, false); });
      });
    }, peste);
  }
  const buna = () => (puse < cate ? B.libere().find((p) => merge(p, puse)) : null);
  gsap.delayedCall(0.5 + lista.length * 0.1, urmatoarea);
  return {
    piese: () => toate,
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna arată că se ia o piesă și se duce la loc, dar nu mereu pe cea bună.
    arata: () => arataUna(B.libere().map((p) => A.L.peEcran(p)), A.L.peEcran(l)),
    pas() { const p = buna(); if (p) B.pune(p, null); },
    proba: () => ({ ...B.proba(), bun: buna()?.fel ?? null, puse }),
  };
}
// O parte care începe după `t` secunde (cât se mută camera).
export const dupa = (t, f) => { let c = null; gsap.delayedCall(t, () => { c = f(); }); return { cadru: (s, u) => c?.cadru?.(s, u), jos: (e) => c?.jos(e), misca: (e) => c?.misca(e), sus: (e) => c?.sus(e), arata: () => c?.arata(), pas: () => c?.pas(), proba: () => c?.proba() ?? {} }; };

// O piesă și mai multe locuri, ca `asaza` din parc, dar la orice înălțime. `locuri`: [{ id, la, bun }]; `bine(p)` și `urmare(p, l)` întorc cât durează.
export function unde(A, { piesa, locuri, marime, y = 0, id, stare = 'unde', de, y0 = 0.03, k = 0.8, prins = [2, 1.4, 1.2, [0, 0.5, 0]], bine, urmare, gata, perete = -9, sus = 0.5, tavan = 4, peste = 1.2 }) {
  const B = banc(A, { tavan, sus, perete, aproape: 150, rezerva: 130 }), tinte = locuri.map((l) => B.loc(...marime, l.la.x, l.la.y + y, l.la.z, { fel: l.id, l })), p = Object.assign(B.vino(grup(piesa, prinde(...prins)), de[0], y0, de[1], 3, k), { fel: 'piesa' });
  B.seteaza([p], tinte, (_, t) => {
    const loc = t ?? tinte[0];
    A.sta();
    loc.visible = false;
    B.du(p, loc.l.la, () => {
      if (loc.l.bun) {
        p.pus = true; sunet.prinde();
        tinte.forEach(A.sterge); B.seteaza([], [], () => {});
        gsap.delayedCall(bine(p) ?? 1, gata);
        return;
      }
      gsap.delayedCall(urmare(p, loc.l), () => { gsap.killTweensOf([p.position, p.rotation]); gsap.to(p.rotation, { x: 0, y: 0, z: 0, duration: 0.4 }); B.muta.inapoi(p); gsap.to(p.scale, { x: k, y: k, z: k, duration: 0.5 }); gsap.delayedCall(0.9, () => { loc.visible = true; A.cere(stare, id[1], false); }); });
    }, peste);
  });
  gsap.delayedCall(0.8, () => A.cere(stare, id[0]));
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataMana(A.L.peEcran(p), A.L.peEcran(tinte[0])), pas: () => B.pune(p, tinte.find((t) => t.l.bun)),
    proba: () => ({ ...B.proba(), bun: locuri.find((l) => l.bun).id }),
  };
}
// Același gest, de `ori` ori: tras în jos (`orice`: în orice parte, ca la învârtit sau scuturat) ori atins. `face(n)` întoarce cât durează.
export function deCateOri(A, { id, stare = 'gest', ori, la, orice = false, face, gata, la_sfarsit = 0.8 }) {
  let n = 0, de = null, liber = true;
  const una = () => {
    if (!liber || n === ori || A.stare !== stare) return;
    liber = false; n++;
    A.atins();
    if (n === ori) A.sta();
    gsap.delayedCall(face(n) ?? 0.4, () => { liber = true; if (n === ori) gsap.delayedCall(la_sfarsit, gata); });
  };
  gsap.delayedCall(0.3, () => A.cere(stare, id));
  return {
    cadru() {}, jos(e) { de = { x: e.clientX, y: e.clientY, tras: false }; },
    misca(e) { if (!de) return; const dx = e.clientX - de.x, dy = e.clientY - de.y; if (orice ? Math.hypot(dx, dy) > 46 : dy > 34) { de = { x: e.clientX, y: e.clientY, tras: true }; una(); } else if (!orice && dy < 0) de.y = e.clientY; },
    sus(e) { if (de && !de.tras && e.type !== 'pointercancel') una(); de = null; },
    arata() { const a = A.L.peEcran(la); arataMana(a, { x: a.x + (orice ? 80 : 0), y: a.y + (orice ? 30 : 90) }); }, pas: una,
    proba: () => ({ atinge: A.L.peEcran(la), facute: n }),
  };
}
// Atinge unul din câteva lucruri din scenă. `care`: [{ id, la }]; `ales(id)` și `gresit(id)` întorc cât durează.
export function alegeUna(A, { id, stare = 'care', care, bun, ales, gresit, gata, raza = 90, dupa: t0 = 0.3 }) {
  let apasat = null;
  const gaseste = (e) => { const q = care.map((c) => ({ c, d: A.L.peEcran(c.la) })), p = punctSvg(A.svg, e.clientX, e.clientY); return q.map(({ c, d }) => ({ c, d: Math.hypot(d.x - p.x, d.y - p.y) })).filter(({ d }) => d < raza).sort((a, b) => a.d - b.d)[0]?.c.id ?? null; };
  function alege(k) {
    if (A.stare !== stare) return;
    A.sta();
    if (k === bun) { gsap.delayedCall(ales(k) ?? 1, gata); return; }
    gsap.delayedCall(gresit(k), () => A.cere(stare, id, false));
  }
  gsap.delayedCall(t0, () => A.cere(stare, id));
  return {
    cadru() {}, jos(e) { apasat = gaseste(e); }, misca() {}, sus(e) { const k = apasat; apasat = null; if (k !== null && e.type !== 'pointercancel') alege(k); },
    arata: () => arataUna(care.map((c) => A.L.peEcran(c.la))), pas: () => alege(bun),
    proba: () => ({ fasii: care.map((c) => ({ id: c.id, ...A.L.peEcran(c.la) })), bun }),
  };
}
// Lucruri luate pe rând, numărate cu voce și cifră. `duce(o, n)` pornește mișcarea și întoarce cât durează; `peRand`: următorul abia după ce a ajuns cel dinainte. `rele`: arată bine, dar nu se iau; `gresit(o)` arată de ce.
export function numara(A, { id, stare = 'numara', lucruri, rele = [], gresit, duce, cifra, peRand = false, gata, raza = 85, la_sfarsit = 1.2 }) {
  const C = cifre(A), ramase = [...lucruri], cate = lucruri.length;
  let n = 0, ajunse = 0, scris = null, ocupat = false, apasat = null;
  const ia = (o) => {
    if (A.stare !== stare || ocupat) return;
    A.atins();
    if (rele.includes(o)) { ocupat = true; gsap.delayedCall(gresit(o), () => { ocupat = false; }); return; }
    ramase.splice(ramase.indexOf(o), 1);
    const m = ++n;
    ocupat = peRand;
    if (n === cate) A.sta();
    sunet.ia();
    gsap.delayedCall(duce(o, m), () => {
      ocupat = false; ajunse++;
      if (cifra) { if (scris) { scris.scrie(ajunse); scris.sare(); } else scris = C.pune(ajunse, cifra, { marime: 1.15 }); A.voce.spune(`nr-${ajunse}`, false); }
      if (ajunse === cate) gsap.delayedCall(la_sfarsit, () => { C.sterge(); gata(); });
    });
  };
  const care = (e) => A.L.ceAtinge(e, [...ramase, ...rele], raza);
  gsap.delayedCall(0.6, () => A.cere(stare, id));
  return {
    cadru() { C.cadru(); }, jos(e) { apasat = care(e); }, misca() {}, sus(e) { const o = apasat; apasat = null; if (o && e.type !== 'pointercancel' && (ramase.includes(o) || rele.includes(o))) ia(o); },
    arata() { if (ramase[0]) arataMana(A.L.peEcran(ramase[0])); }, pas() { if (ramase[0]) ia(ramase[0]); },
    proba: () => ({ atinge: ramase[0] && A.L.peEcran(ramase[0]), altele: [...ramase.slice(1), ...rele].map((o) => A.L.peEcran(o)), puse: n }),
  };
}
// Un vehicul dus cu degetul de la x0 la x1; o atingere îl trimite singur. `pune(x, d)` îl așază, `facut(k)` arată ce rămâne în urmă.
export function condu(A, { id, v, x0, x1, z, iute = 4, pune, facut, gata }) {
  let k = 0, tine = null, auto = false, misc = null, gataF = false;
  const L = x1 - x0;
  gsap.delayedCall(0.3, () => A.cere('condu', id));
  return {
    cadru(s) {
      if (gataF || A.stare !== 'condu' || (!auto && tine === null)) return;
      const nou = inainteaza(k, auto ? 2 : tine, s, (iute * LOC.camp.l) / Math.abs(L));
      if (nou === k) return;
      const d = (nou - k) * Math.abs(L);
      k = nou; A.atins();
      sunet.bucla('motor', 0.25 + Math.min(0.5, d * 4), 0.8);
      v.rostogoleste(d); pune(x0 + L * k, d); facut?.(k);
      if (k >= 1) { gataF = true; A.sta(); gsap.delayedCall(0.4, gata); }
    },
    jos(e) { misc = { x: e.clientX, y: e.clientY, da: false }; },
    misca(e) { if (!misc) return; misc.da ||= Math.hypot(e.clientX - misc.x, e.clientY - misc.y) > 12; if (misc.da) { auto = false; tine = (A.L.peSol(e, 0.3).x - x0) / L; } },
    sus(e) { if (misc && !misc.da && e.type !== 'pointercancel') auto = true; misc = null; tine = null; },
    arata: () => arataMana(A.L.peEcran(v), A.L.peEcran(V(x1, 0.4, z))), pas() { auto = true; },
    proba: () => ({ k, dir: 1, vehicul: A.L.peEcran(v), capat: A.L.peEcran(V(x1 + 1, 0.3, z)), bun: 'condu' }),
  };
}
// Animalele care vin pe pământul nou, { fel: [x, z, unghi] }; restul rămân la ferma veche și nu se desenează.
export const aduce = (A, cine) => { const { animale, gainile } = A.facut; gainile.forEach((g) => { g.visible = false; }); for (const [fel, a] of Object.entries(animale)) { a.visible = fel in cine; if (a.visible) { const [x, z, u = 0] = cine[fel]; a.position.set(x, 0, z); a.rotation.y = u; } } };
// Schimbă camera, apoi începe partea.
export const vedere = (A, [de, spre], t, f) => { A.priveste(de, spre, t); return dupa(t, f); };
// Zboară în arc de unde e până la `la`; întoarce durata.
export const arunca = (o, la, t = 0.7, inalt = 1.2, apoi) => { const a = o.position.clone(), u = { t: 0 }; gsap.killTweensOf(o.position); gsap.to(u, { t: 1, duration: t, ease: 'sine.inOut', onUpdate() { o.position.lerpVectors(a, la, u.t); o.position.y += inalt * 4 * u.t * (1 - u.t); }, onComplete: apoi }); return t; };
// O parte de ales, de plăcere: culoarea a ceva ce rămâne la fermă.
export const deAlesAici = (A, fel, loc) => (gata) => { A.alege(fel, loc, gata); return PRIVIM; };
// O parte la care copilul doar se uită.
export const PRIVIM = { cadru() {}, jos() {}, misca() {}, sus() {}, arata() {}, pas() {}, proba: () => ({}) };
