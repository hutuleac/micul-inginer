// Rundele 14–16 ale fermei: podul peste pârâu, fântâna cu pompă, grădina udată prin șanțuri.
import { S, T, grup, cutie, corp } from './santier.js';
import { insira, strat, insigna } from './bloc-banc.js';
import { alegePiesa, deAlesAici, unde, deCateOri, alegeUna, numara, condu, aduce, vedere, arunca, PRIVIM, V } from './ferma-ajutor.js';
import { tractor } from './ferma-utilaje.js';
import { cuUnealta, pleaca } from './ferma-camp.js';
import { suna } from './ferma-ingrijit.js';
import { CM, capete, rampe, grinda, stalpul, scandura, podul, Z_GRINDA, Y_GRINDA, TEAVA, teava, pompa, jgheabul, gaura, GAURA_LA, dopul, canalul, firul, santMare, santuri, stavilarele, straturile, POARTA_X, STRAT_Z, Z_CANAL } from './ferma-curte.js';
import { PARAU, DRUM_Z, GRINZI, STALPI, PUNTE, inaltPod, ajunge, faraSprijin, LOC2, TEVI, DOPURI, GAURA, POMPE, SANTURI, stavilarul } from '../ferma.js';
import { STROP_MARE } from '../cerinte-ferma.js';
import { amesteca } from '../logica.js';
import { glas } from '../glas.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo';
export const stropi = (A, la, cat = 14, sus = 0.9) => { sunet.pleosc(); for (let i = 0; i < cat; i++) A.bucati.arunca(S.apaVie, la, V(la.x, 0.05, la.z), { arc: sus * (0.6 + Math.random() * 0.6), risipa: 1.8, durata: 0.6, marime: 0.9 }); };

// ---- 14. podul ----
// Tractorul urcă pe rampă: fiecare osie stă la înălțimea locului ei.
const pePod = (v, x) => { const y0 = inaltPod(x - 0.5 - PARAU.x), y1 = inaltPod(x + 0.78 - PARAU.x); v.position.set(x, y0 + ((y1 - y0) * 0.5) / 1.28, DRUM_Z); v.rotation.z = Math.atan2(y1 - y0, 1.28); };
const MAL_STANG = 7.7;
export function r14(A) {
  const { scena } = A, X = PARAU.x, v = tractor(), jos = grup(capete(), rampe()), grinzi = [];
  A.L.lumineaza(X);
  A.priveste([X, 5.7, 23.4], [X, 0.8, 8.6]);
  aduce(A, { oaie: [15.6, 5.4, -0.5], porc: [17.2, 5.9, -0.7] });
  jos.position.set(X, 0, DRUM_Z); scena.add(jos, v);
  pePod(v, MAL_STANG);
  const mergi = (x, t, apoi) => { const u = { x: v.position.x }; gsap.to(u, { x, duration: t, ease: 'sine.inOut', onUpdate() { v.rostogoleste(u.x - v.position.x); pePod(v, u.x); }, onComplete: apoi }); };
  const grinzile = (gata) => alegePiesa(A, {
    id: 'ferma-pod', z: 10.9, xs: [8.5, 10.4, 14.8, 16.7], y0: 0.1, k: 0.5, cate: 2, gata, bun: () => 'groasa', sus: 0.6,
    piese: ['scurta', 'subtire', 'groasa', 'groasa'].map((fel) => ({ fel, o: grinda(fel), prins: [3.6, 1.6, 1.8, [0, 0.2, 0]] })),
    loc: (n) => ({ la: V(X, Y_GRINDA, DRUM_Z + Z_GRINDA[n]), marime: [GRINZI.groasa.l, 0.24, 0.26], y: 0 }),
    pus(p) { grinzi.push(p); sunet.lemn(); A.bucati.praf(V(X - 1.6, 0.4, p.position.z), { cat: 6, raza: 0.4, tare: 0.4 }); A.bine(p.position.clone().add(V(0, 0.5, 0.3))); return 0.8; },
    gresit(p) {
      const z = p.position.z;
      if (!ajunge(p.fel)) {
        // Nu are pe ce sta la celălalt capăt: cade în apă și plutește.
        gsap.to(p.position, { y: 0.08, duration: 0.4, ease: 'power2.in', onComplete() { stropi(A, p.position.clone()); } });
        gsap.to(p.position, { z: z + 1.6, duration: 1.3, delay: 0.5, ease: 'sine.in' }); gsap.to(p.rotation, { z: 0.08, duration: 0.3, delay: 0.4, repeat: 3, yoyo: true });
        gsap.delayedCall(1, sunet.hihi);
        return { dupa: 1.9, id: 'ferma-scurta' };
      }
      // Subțirea se rupe sub tractor.
      const jum = [-1, 1].map((k) => { const o = grup(cutie(1.8, 0.08, 0.24, S.scandura, [-k * 0.9, 0, 0])); o.position.set(X + k * 1.8, Y_GRINDA, z); o.visible = false; scena.add(o); return o; });
      sunet.camion(1);
      mergi(X - 2.3, 1);
      gsap.delayedCall(0.95, () => { sunet.scartie(); gsap.to(p.position, { y: Y_GRINDA - 0.06, duration: 0.2 }); });
      gsap.delayedCall(1.25, () => { p.visible = false; jum.forEach((o, i) => { o.visible = true; gsap.to(o.rotation, { z: i ? 0.34 : -0.34, duration: 0.25, ease: 'power2.in' }); }); sunet.lemn(); stropi(A, V(X, 0.1, z)); gsap.to(v.rotation, { z: -0.12, duration: 0.2 }); });
      gsap.delayedCall(1.7, () => { sunet.hihi(); mergi(MAL_STANG, 0.9); });
      gsap.delayedCall(2.6, () => { jum.forEach(A.sterge); p.visible = true; });
      return { dupa: 2.6, id: 'ferma-se-rupe' };
    },
  });
  // Sub mijloc, grinda are de fiecare parte cea mai scurtă bucată fără sprijin.
  const sprijinul = (gata) => vedere(A, [[X, 4.3, 17], [X, 0.35, 8.7]], 0.9, () => unde(A, {
    piesa: stalpul(), id: ['ferma-stalp', 'ferma-stalp-nu'], marime: [0.62, 0.05, 1.7], y: 0.08, de: [15.1, 10.6], prins: [1.6, 1.3, 1.8, [0, 0.2, 0]], gata,
    locuri: amesteca(STALPI).map((x) => ({ id: x, la: V(X + x, 0, DRUM_Z), bun: faraSprijin(x) === Math.min(...STALPI.map(faraSprijin)) })),
    bine() { sunet.lemn(); stropi(A, V(X, 0.1, DRUM_Z), 8, 0.5); A.bine(V(X, 0.9, DRUM_Z + 0.6)); return 1; },
    urmare(p, l) {
      const k = Math.sign(p.position.x - X);
      stropi(A, p.position.clone(), 6, 0.4); sunet.camion(1);
      mergi(X - 2.5, 0.9);
      gsap.delayedCall(0.9, () => { sunet.scartie(); grinzi.forEach((g) => { gsap.to(g.rotation, { z: k * 0.07, duration: 0.5, repeat: 1, yoyo: true, repeatDelay: 0.5 }); gsap.to(g.position, { y: Y_GRINDA - 0.13, duration: 0.5, repeat: 1, yoyo: true, repeatDelay: 0.5 }); }); });
      gsap.delayedCall(1.6, () => { sunet.boing(); mergi(MAL_STANG, 1); });
      return 2.7;
    },
  }));
  const puntea = (gata) => vedere(A, [[X, 5.7, 23.4], [X, 0.8, 8.6]], 0.8, () => {
    const s = Array.from({ length: PUNTE }, (_, i) => { const o = grup(scandura(i)), l = o.children[0].position.clone(); o.children[0].position.set(0, 0, 0); o.la = l.add(V(X, 0, DRUM_Z)); o.rotation.y = 0.2; o.position.set(14.6 + (i % 3) * 1.15, 0.08, i < 3 ? 10.2 : 11.5); o.scale.setScalar(0.8); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, delay: i * 0.05 }); return o; });
    let i = 0;
    // Se așază de la malul din stânga, oricare ar fi atinsă.
    const locuri = s.map((o) => o.la);
    return numara(A, { id: 'ferma-scanduri', lucruri: s, cifra: V(X, 1.9, DRUM_Z), gata, duce(o) { const la = locuri[i++]; gsap.to(o.rotation, { y: 0, duration: 0.5 }); gsap.to(o.scale, { x: 1, y: 1, z: 1, duration: 0.4 }); return arunca(o, la, 0.6, 0.8, () => { sunet.cioc(); sunet.lemn(); gsap.fromTo(o.position, { y: la.y + 0.06 }, { y: la.y, duration: 0.12 }); }); } });
  });
  const trecem = (gata) => {
    const p = podul(); p.visible = false; scena.add(p);
    gsap.delayedCall(0.1, () => { p.visible = true; [jos, ...grinzi].forEach((o) => { o.visible = false; }); });
    return condu(A, { id: 'ferma-trece', v, x0: MAL_STANG, x1: 17.4, z: DRUM_Z, iute: 3.4, pune: (x) => pePod(v, x), gata });
  };
  return insira(A, [grinzile, sprijinul, puntea, deAlesAici(A, 'tractor', V(MAL_STANG, 1.3, DRUM_Z)), trecem], () => { glas('tractor').claxon(); A.bine(V(16.8, 1.9, DRUM_Z + 0.5)); Object.values(A.facut.animale).filter((a) => a.visible).forEach((a) => { suna(a.fel); a.sare(2); }); A.bravo(BRAVO, 3); });
}

// ---- 15. fântâna ----
const VEDE_FANTANA = [[17.4, 3.9, 4.9], [17.35, 0.95, -4.8]];
export function r15(A) {
  const { scena, facut } = A, { x, z } = LOC2.fantana, la = (p) => V(x + p[0], p[1], z + p[2]), P = pompa(), J = jgheabul(), G = gaura(), g = grup(P, J, G), { vaca, oaie } = facut.animale, puse = [];
  A.L.lumineaza(18);
  A.priveste(...VEDE_FANTANA);
  aduce(A, { vaca: [21.4, -4.2, -1.1], oaie: [19.4, -6.9, 0.2] });
  g.position.set(x, 0, z); scena.add(g);
  gsap.from(g.scale, { y: 0.01, duration: 0.6, ease: 'back.out(1.4)' });
  const GURA = la([0.42, 0.55, 0]), apa = { k: 0 }, umple = (k, t = 0.5) => gsap.to(apa, { k, duration: t, onUpdate: () => J.plin(apa.k) });
  const maneta = () => { gsap.timeline().to(P.maneta.rotation, { z: 0.3, duration: 0.22 }).to(P.maneta.rotation, { z: -0.35, duration: 0.25 }); sunet.pompa(); };
  const curge = (de, spre, cat = 10, risipa = 0.12, arc = 0) => { for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.03, () => A.bucati.arunca(S.apaVie, de, spre, { arc, risipa, durata: 0.32, marime: 0.75 })); };
  let ud = 0;
  // Originea fiecărei țevi e în mijlocul ei: așa stă bine și pe jos, și în loc.
  const MIJLOC = { lunga: [0.7, 0], cot: [0.16, -0.16], scurta: [0, -0.18], sparta: [0.7, 0] }, MARIME = { lunga: [1.4, 0.26, 0.26], cot: [0.42, 0.46, 0.26], scurta: [0.28, 0.4, 0.28] };
  const tevile = (gata) => alegePiesa(A, {
    id: 'ferma-tevi', x: 17.9, z: -2.5, pas: 1.6, y0: 0.3, k: 0.95, cate: 3, gata, bun: (n) => TEVI[n], perete: -5.2, sus: 0.6, tavan: 3, peste: 0.5,
    piese: [...TEVI, 'sparta'].map((fel) => { const o = grup(teava(fel)), [a, b] = MIJLOC[fel]; o.position.set(-a, -b, 0); return { fel, o, prins: [1.65, 1.3, 1, [0, 0, 0]] }; }),
    loc: (n) => { const f = TEVI[n], [a, b] = MIJLOC[f]; return { la: la([TEAVA[f][0] + a, TEAVA[f][1] + b, 0]), marime: MARIME[f], y: 0 }; },
    pus(p, n) { puse.push(p); sunet.clic(); if (n === 2) { maneta(); gsap.delayedCall(0.2, () => A.bine(GURA.clone().add(V(0, 0.4, 0.4)))); } else A.bine(p.position.clone().add(V(0, 0.2, 0.4))); return 0.7; },
    // Unde bucățile nu se îmbină, apa țâșnește afară.
    gresit(p) {
      const de = p.position.clone().add(V(p.fel === 'sparta' ? 0 : -0.25, 0.1, 0.15));
      maneta(); gsap.delayedCall(0.55, maneta);
      gsap.delayedCall(0.3, () => { sunet.fas(); curge(de, V(de.x, 0.05, z + 1.4), 26, 1.1, 0.7); gsap.fromTo(p.rotation, { z: -0.08 }, { z: 0.08, duration: 0.07, repeat: 11, yoyo: true }); });
      gsap.delayedCall(1.1, sunet.hihi);
      return { dupa: 1.8, id: 'ferma-tasneste' };
    },
  });
  const pompam = (ori, de, pana, id) => (gata) => deCateOri(A, { id, stare: 'pompa', ori, la: V(x - 2.7, 1.45, z + 0.1), gata, face(n) { maneta(); gsap.delayedCall(0.2, () => { sunet.fas(); curge(GURA, V(GURA.x, 0.3, z), 14); umple(de + ((pana - de) * n) / ori); }); return 0.55; } });
  // Apa curge pe gaură cât lipsește dopul.
  let scapa = false;
  const afara = GAURA_LA.clone().add(V(x, 0, z));
  const dop = (gata) => {
    scapa = true; umple(0.3, 2);
    const parte = alegePiesa(A, {
      id: 'ferma-dop', x: 18.6, z: -2.7, pas: 1.6, y0: 0.3, k: 1.35, cate: 1, bun: () => 'bun', perete: -4.9, sus: 0.4, tavan: 2, peste: 0.4,
      piese: Object.keys(DOPURI).map((fel) => ({ fel, o: dopul(fel), prins: [1.1, 0.9, 0.7, [0, 0, 0]] })),
      loc: () => ({ la: afara.clone(), marime: [0.44, 0.44, 0.08], y: 0 }),
      pus(p) { scapa = false; sunet.prinde(); gsap.fromTo(p.position, { z: afara.z + 0.2 }, { z: afara.z, duration: 0.2 }); A.bine(afara.clone().add(V(0, 0.3, 0.4))); return 0.9; },
      gresit(p) {
        if (DOPURI[p.fel] < GAURA) { gsap.to(p.position, { z: afara.z + 1.7, y: 0.15, duration: 0.45, delay: 0.35, ease: 'power1.in' }); gsap.to(p.rotation, { x: 6, duration: 0.6, delay: 0.35 }); gsap.delayedCall(0.35, () => { sunet.pleosc(); curge(afara, V(afara.x, 0.05, afara.z + 1.5), 14, 0.5, 0.2); }); } else gsap.fromTo(p.position, { z: afara.z + 0.12 }, { z: afara.z + 0.26, duration: 0.12, repeat: 7, yoyo: true, onStart: sunet.boing });
        gsap.delayedCall(1.1, sunet.hihi);
        return { dupa: 1.6, id: 'ferma-dop-nu' };
      },
      gata,
    });
    return { ...parte, cadru(s, t) { parte.cadru(s, t); if (!scapa || (ud += s) < 0.05) return; ud = 0; sunet.bucla('apa', 0.3); A.bucati.arunca(S.apaVie, afara, V(afara.x, 0.04, afara.z + 0.75), { arc: 0.02, risipa: 0.15, durata: 0.35, marime: 0.7 }); } };
  };
  const beau = (gata) => {
    const t = Math.max(vaca.mergi([[20.3, -4.4], [19.75, -5.1]], 1.8), oaie.mergi([[18.6, -6.3]], 2.4));
    gsap.to(vaca.rotation, { y: -Math.PI / 2, duration: 0.3, delay: t }); gsap.to(oaie.rotation, { y: 0.1, duration: 0.3, delay: t });
    gsap.delayedCall(t + 0.2, () => { vaca.mananca(3); oaie.mananca(3); umple(0.75, 2); });
    gsap.delayedCall(t + 1.6, () => { sunet.vaca(); gata(); });
    return PRIVIM;
  };
  return insira(A, [tevile, pompam(2, 0, 0.6, 'ferma-pompa'), dop, pompam(POMPE, 0.3, 1, 'ferma-pompa'), beau], () => A.bravo(BRAVO, 2.4));
}

// ---- 16. grădina ----
export function r16(A) {
  const { scena } = A, { CANAL, RUTE } = canalul(), x0 = CANAL[0][0], v = tractor(), mare = santMare(), c = firul(CANAL), mici = santuri(), fire = RUTE.map((r) => firul(r)), porti = stavilarele(), straturi = straturile(1), S1 = strat(A);
  A.L.lumineaza(19);
  A.priveste([18.3, 9, 17.2], [18.3, 0.2, 1.2]);
  aduce(A, { iepure: [23.6, 0.4, -0.7], gaina: [23.9, 2.6, -0.9] });
  scena.add(mare, c, mici, ...fire, ...porti, ...straturi, v);
  const sapat = (k) => { mare.visible = k > 0.01; mare.scale.x = Math.max(0.001, k); mare.position.x = x0 * (1 - Math.max(0.001, k)); };
  sapat(0);
  cuUnealta(v, 'plug');
  const START = x0 + 2.2, CAPAT = CANAL[1][0] + 2.1;
  v.position.set(START, 0, Z_CANAL);
  let udam = null;
  const sapam = (gata) => condu(A, { id: 'ferma-sapa', v, x0: START, x1: CAPAT, z: Z_CANAL, iute: 3.8, pune(x, d) { v.children.forEach((q) => q.unealta?.rostogoleste(d)); v.position.x = x; if (Math.random() < 0.4) A.bucati.arunca(S.pamant, V(x - 2, 0.15, Z_CANAL), V(x - 2, 0.1, Z_CANAL + 0.6), { arc: 0.4, risipa: 0.6, durata: 0.4, marime: 0.7 }); }, facut: sapat, gata() {
    pleaca(A, v, 'tractor');
    const u = { k: 0 }; udam = true;
    gsap.to(u, { k: 1, duration: 1.7, ease: 'none', onUpdate: () => c.curge(u.k), onComplete() { udam = null; A.bine(V(21, 0.6, Z_CANAL)); gsap.delayedCall(0.5, gata); } });
  } });
  const curge = (i, k, t, apoi) => { const u = { k: k ? 0 : 1 }; if (k) udam = true; gsap.to(u, { k, duration: t, ease: 'none', onUpdate: () => fire[i].curge(u.k), onComplete() { udam = null; apoi?.(); } }); };
  const poarta = (i, sus) => { sunet.scartie(); gsap.to(porti[i].placa.position, { y: sus ? 0.5 : 0, duration: 0.35 }); };
  // Un strat s-a uscat; celelalte sunt ude, deci apa în plus le îneacă.
  const uda = (strat) => (gata) => {
    const bun = stavilarul(strat), semn = insigna(S1, STROP_MARE, () => V(POARTA_X[strat], 2, STRAT_Z), 1);
    straturi[strat].plante.forEach((p) => { p.usuca(1, 0.8); gsap.to(p.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.8 }); });
    sunet.jos();
    return alegeUna(A, {
      id: 'ferma-stavilar', stare: 'stavilar', care: POARTA_X.map((x, i) => ({ id: i, la: V(x, 0.6, 3.6) })), bun, gata, dupa: 0.9, raza: 105,
      ales(i) {
        poarta(i, true); curge(i, 1, 1.7, () => { straturi[strat].plante.forEach((p) => { p.usuca(0, 0.6); gsap.to(p.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 0.7, ease: 'back.out(2)' }); }); semn.sterge(); A.bine(V(POARTA_X[strat], 1.4, STRAT_Z + 0.8)); sunet.ciripit(); });
        gsap.delayedCall(2.3, () => { poarta(i, false); curge(i, 0, 0.4); });
        return 2.8;
      },
      gresit(i) {
        const alt = SANTURI[i], balta = corp(new T.CylinderGeometry(1.1, 1.1, 0.03, 30), CM.apaM, [POARTA_X[alt], 0.27, STRAT_Z]);
        balta.castShadow = false; balta.scale.set(0.01, 1, 0.01); scena.add(balta);
        poarta(i, true); curge(i, 1, 1.5, () => { gsap.to(balta.scale, { x: 1.05, z: 1.1, duration: 0.5 }); stropi(A, V(POARTA_X[alt], 0.4, STRAT_Z + 0.4), 14, 0.8); straturi[alt].plante.forEach((p, j) => gsap.fromTo(p.position, { y: 0.14 }, { y: 0.3, duration: 0.25, delay: j * 0.05, repeat: 3, yoyo: true })); gsap.delayedCall(0.3, sunet.broasca); gsap.delayedCall(0.8, sunet.hihi); semn.clatina(); A.voce.spune('ferma-prea-uda', false); });
        gsap.delayedCall(2.8, () => { poarta(i, false); curge(i, 0, 0.4); gsap.to(balta.scale, { x: 0.01, z: 0.01, duration: 0.4, onComplete: () => A.sterge(balta) }); });
        return 3.3;
      },
    });
  };
  const rand = insira(A, [sapam, ...amesteca([0, 1, 2]).map(uda)], () => { Object.values(A.facut.animale).filter((a) => a.visible).forEach((a) => a.sare(2)); A.bravo(BRAVO, 3); });
  return { ...rand, cadru(s, t) { rand.cadru(s, t); S1.cadru(); if (udam) sunet.bucla('apa', 0.5); } };
}
