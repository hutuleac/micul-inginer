// Rundele 19–21 ale fermei: merele sortate prin site, mierea scoasă în centrifugă, baloții așezați ca remorca să stea dreaptă.
import { S, T, grup, cilindru, cutie, corp, sir, topeste } from './santier.js';
import { insira, cifre } from './bloc-banc.js';
import { alegePiesa, unde, deCateOri, numara, condu, aduce, vedere, arunca, V } from './ferma-ajutor.js';
import { tractor } from './ferma-utilaje.js';
import { rotunjit } from './unelte.js';
import { pleaca } from './ferma-camp.js';
import { fermierul, suna } from './ferma-ingrijit.js';
import { CM, POMI, pomul, marul, lada, sita, sortare, SITA_X, Y_SITA, INCLIN, stupii, URDINIS, floareMare, albinuta, roiul, rama, centrifuga, CENTRIFUGA, locRama, borcanul, VAPSEA, balot, BALOT, platforma } from './ferma-curte.js';
import { LOC2, SCUTURI, SITE_BUNE, SITE, MERE, cade, FLORI_CU_NECTAR, dezechilibru, REMORCA, rand as randul, inclinare, drept } from '../ferma.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo';

// ---- 19. livada ----
const LA_SORTAT = V(31.7, 0, 0.6);
export function r19(A) {
  const { scena, facut } = A, { x, z } = LOC2.livada, P = POMI.map((p) => pomul(p)), g = grup(P), { porc } = facut.animale, pom = P[2], Z_POM = z + POMI[2].z, mere = [];
  A.L.lumineaza(x - 1);
  A.priveste([x - 0.4, 4.3, 7.4], [x - 0.4, 1.35, -3]);
  aduce(A, { porc: [35.3, -5, -0.9], gaina: [29.9, -1.9, 0.9] });
  g.position.set(x, 0, z); scena.add(g);
  gsap.from(g.scale, { y: 0.01, duration: 0.8, ease: 'back.out(1.3)' });
  const scutura = (t = 0.5) => { gsap.fromTo(pom.rotation, { z: -0.05 }, { z: 0.05, duration: 0.07, repeat: Math.round(t / 0.07), yoyo: true, onComplete: () => { pom.rotation.z = 0; } }); sunet.scartie(); };
  const panza = topeste(grup(cutie(1.9, 0.03, 1.5, CM.panza, [0, 0.03, 0]), [-1, 1].map((k) => [cutie(1.9, 0.05, 0.08, S.rosu, [0, 0.045, k * 0.72]), cutie(0.08, 0.05, 1.5, S.rosu, [k * 0.92, 0.045, 0])])));
  const PANZA = V(x, 0.02, Z_POM + 0.75);
  // Mărul cade unde e coroana; fără pânză, îl prinde porcul.
  const intindem = (gata) => unde(A, {
    piesa: panza, id: ['ferma-panza', 'ferma-panza-nu'], marime: [1.9, 0.05, 1.5], y: 0.05, de: [x - 0.4, -1.2], k: 0.75, prins: [2.2, 1, 1.7, [0, 0.2, 0]], gata,
    locuri: amesteca([{ id: 'pom', la: PANZA, bun: true }, { id: 'stanga', la: V(x - 2.7, 0.02, Z_POM + 1.1) }, { id: 'dreapta', la: V(x + 2.2, 0.02, Z_POM + 1.1) }]),
    bine() { A.bine(PANZA.clone().add(V(0, 0.5, 0.5))); return 0.9; },
    urmare() {
      const m = marul(0.13), jos = V(x - 0.3, 0.13, Z_POM + 0.8), acasa = [porc.position.x, porc.position.z];
      scutura(0.5); m.position.set(x - 0.3, 2.1, Z_POM + 0.6); scena.add(m);
      gsap.to(m.position, { x: jos.x, y: jos.y, z: jos.z, duration: 0.55, delay: 0.3, ease: 'power2.in', onComplete: sunet.buf });
      const t = 0.7 + (() => { let d = 0; gsap.delayedCall(0.7, () => porc.mergi([[jos.x + 0.75, jos.z + 0.1]], 3.6)); d = Math.hypot(porc.position.x - jos.x, porc.position.z - jos.z) / 3.6; return d; })();
      gsap.delayedCall(t, () => { porc.mananca(1); sunet.porc(); gsap.to(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.4, onComplete: () => A.sterge(m) }); });
      gsap.delayedCall(t + 0.8, () => { sunet.hihi(); porc.mergi([acasa], 3); });
      return t + 1.1;
    },
  });
  // Merele cad pe pânză, câte două, trei la o scuturătură.
  const CAD = [2, 2, 2, 3];
  const scuturam = (gata) => deCateOri(A, { id: 'ferma-scutura', ori: SCUTURI, la: V(x, 1.15, Z_POM + 0.2), orice: true, gata, face(n) {
    scutura(0.5);
    for (let i = 0; i < CAD[n - 1]; i++) { const j = mere.length, m = marul(MERE[j] / 2), px = x - 0.72 + (j % 5) * 0.36, pz = PANZA.z - 0.3 + Math.floor(j / 5) * 0.55; mere.push(m); m.position.set(px * 0.6 + x * 0.4, 2.2, Z_POM + 0.6); scena.add(m); gsap.timeline({ delay: 0.15 + i * 0.12 }).to(m.position, { x: px, z: pz, y: m.r + 0.06, duration: 0.45, ease: 'power2.in', onComplete: sunet.poc }).to(m.position, { y: m.r + 0.2, duration: 0.1, repeat: 1, yoyo: true }); }
    if (n === SCUTURI) { pom.mere.visible = false; A.bine(PANZA.clone().add(V(0, 0.7, 0.5))); }
    return 0.7;
  } });
  const M = sortare(), lazi = SITA_X.map((q) => { const l = lada(1.05); l.position.set(q, 0, 0); return l; });
  const peJgheab = (q) => V(LA_SORTAT.x + q, Y_SITA(q), LA_SORTAT.z), inLada = [0, 0, 0];
  // Drumul unui măr: se rostogolește până la sita `i` și cade prin ea. Întoarce cât durează.
  function ruleaza(m, i, apoi) {
    const sus = peJgheab(-2.75).add(V(0, 0.2 + m.r, 0)), t1 = 0.45, q = SITA_X[i], t2 = 0.35 + (q + 2.75) * 0.2, k = inLada[i]++, u = { q: -2.75 };
    arunca(m, sus, t1, 0.7, () => { sunet.poc(); gsap.to(u, { q, duration: t2, ease: 'power1.in', onUpdate() { const p = peJgheab(u.q); m.position.set(p.x, p.y + m.r + 0.04, p.z); m.rotation.z = -(u.q + 2.75) / m.r; }, onComplete() { gsap.to(m.position, { x: LA_SORTAT.x + q - 0.3 + (k % 3) * 0.3, z: LA_SORTAT.z + (k % 2 ? 0.14 : -0.12), y: 0.12 + m.r + Math.floor(k / 3) * 0.2, duration: 0.3, ease: 'power2.in', onComplete: () => { sunet.buf(); apoi?.(); } }); } }); });
    return t1 + t2 + 0.35;
  }
  const VEDE_MASA = [[31.7, 4.1, 10], [31.7, 0.85, 0.9]];
  const sitele = (gata) => {
    M.position.copy(LA_SORTAT); lazi.forEach((l) => l.position.add(LA_SORTAT)); scena.add(M, ...lazi);
    gsap.from([M.scale, ...lazi.map((l) => l.scale)], { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.4)' });
    const puse = [];
    return vedere(A, VEDE_MASA, 1, () => alegePiesa(A, {
      id: 'ferma-site', x: 31.9, z: 2.9, pas: 1.95, y0: 0.1, k: 1.05, cate: 3, gata, bun: (n) => SITE_BUNE[n], perete: LA_SORTAT.z + 0.1, sus: 0.5, tavan: 3, peste: 0.4,
      piese: SITE_BUNE.map((fel) => ({ fel, o: sita(fel), prins: [1.7, 1, 1, [0, 0, 0]] })),
      loc: (n) => ({ la: peJgheab(SITA_X[n]), marime: [1.3, 0.1, 0.72], y: 0, rot: INCLIN }),
      pus(p) { p.rotation.z = INCLIN; puse.push(p.fel); sunet.lemn(); A.bine(p.position.clone().add(V(0, 0.4, 0.5))); return 0.7; },
      // Trei mere de probă: prin gaura prea mare cad și cele care trebuiau să meargă mai departe.
      gresit(p, n) {
        p.rotation.z = INCLIN; sunet.lemn();
        const probe = [0.22, 0.36, 0.5].slice(n).filter((r) => cade(r, [...puse, p.fel]) === n || SITE[p.fel] <= r).map((r) => { const m = marul(r / 2); m.position.copy(peJgheab(-3)).add(V(0, 0.4, 0)); scena.add(m); return m; });
        let t = 0; const inainte = [...inLada];
        probe.forEach((m, i) => { gsap.delayedCall(i * 0.35, () => { t = ruleaza(m, n); }); });
        const cat = 1.1 + (SITA_X[n] + 2.75) * 0.2 + probe.length * 0.35;
        gsap.delayedCall(cat, () => { sunet.boing(); gsap.fromTo(lazi[n].rotation, { z: -0.06 }, { z: 0.06, duration: 0.09, repeat: 5, yoyo: true, onComplete: () => { lazi[n].rotation.z = 0; } }); });
        gsap.delayedCall(cat + 0.4, sunet.hihi);
        gsap.delayedCall(cat + 0.8, () => { inLada.splice(0, 3, ...inainte); probe.forEach((m) => gsap.to(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => A.sterge(m) })); });
        return { dupa: cat + 1, id: 'ferma-sita-nu' };
      },
    }));
  };
  const sortam = (gata) => {
    mere.forEach((m, i) => { m.position.set(LA_SORTAT.x - 2 + i * 0.6, m.r, 2.6); gsap.from(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: i * 0.05 }); });
    return numara(A, { id: 'ferma-sorteaza', lucruri: mere, cifra: V(LA_SORTAT.x + 2.9, 1.9, LA_SORTAT.z), gata, raza: 75, duce: (m) => ruleaza(m, cade(m.r * 2, SITE_BUNE)) });
  };
  return insira(A, [intindem, scuturam, sitele, sortam], () => { porc.mergi([[35, -1]], 3); sunet.porc(); A.bravo(BRAVO, 3); });
}

// ---- 20. stupii ----
export function r20(A) {
  const { scena } = A, { x, z } = LOC2.stupi, H = stupii(), roi = roiul(), b = albinuta(), D = centrifuga(), urs = fermierul(), Z_FL = z + 2.4;
  A.L.lumineaza(x - 1);
  A.priveste([x - 1.4, 4.5, 11.6], [x - 1.4, 0.75, 1.5]);
  aduce(A, { oaie: [35.6, -0.9, -0.7], iepure: [25, -1.4, 0.8] });
  scena.add(H, roi, b);
  gsap.from(H.scale, { y: 0.01, duration: 0.6, ease: 'back.out(1.4)' });
  b.scale.setScalar(1.3);
  const ACASA_B = URDINIS(1).add(V(0, 0.15, 0.25));
  b.position.copy(ACASA_B);
  const R = rama(false), miereR = cutie(0.55, 0.01, 0.055, CM.miere, [0, 0.06, 0]), cadru = grup(R, miereR);
  cadru.position.set(x - 1.6, 0.95, z + 0.5); cadru.scale.setScalar(1.15); cadru.rotation.y = 0.1; scena.add(cadru);
  const umple = (k) => gsap.to(miereR, { duration: 0.5, onUpdate() { const q = k * this.progress() + (k - 1 / FLORI_CU_NECTAR) * (1 - this.progress()); miereR.scale.y = Math.max(1, q * 42); miereR.position.y = 0.06 + q * 0.21; } });
  // Doar floarea deschisă are nectar; de la boboc, albina se întoarce cu mâna goală.
  const flori = (gata) => {
    const F = amesteca([1, 1, 1, 1, 0, 0]).map((da, i) => { const m = [VAPSEA.rosu, VAPSEA.albastru, VAPSEA.galben][i % 3], o = da ? grup(floareMare(m, 1.25)) : grup(topeste(grup(cilindru(0.03, 0.62, S.tufa, [0, 0.31, 0], 'y', 0.025, 6), corp(new T.SphereGeometry(0.13, 12, 10).scale(0.8, 1.35, 0.8), S.tufa, [0, 0.72, 0]), corp(new T.SphereGeometry(0.06, 10, 8), m, [0, 0.88, 0])))); if (!da) o.scale.setScalar(1.1); o.position.set(x - 4.3 + i * 1.12, 0, Z_FL + (i % 2) * 0.7); o.deschisa = da; o.add(cutie(0.9, 1.1, 0.5, S.loc, [0, 0.55, 0])); o.children.at(-1).visible = false; scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.08, ease: 'back.out(1.7)' }); return o; });
    const zboara = (o, apoi) => { const la = o.position.clone().add(V(-0.05, 1.05, 0.15)); b.rotation.y = Math.atan2(-(la.z - b.position.z), la.x - b.position.x); return arunca(b, la, 0.55, 0.5, apoi); };
    return numara(A, {
      id: 'ferma-nectar', lucruri: F.filter((o) => o.deschisa), rele: F.filter((o) => !o.deschisa), peRand: true, cifra: V(x - 1.6, 2.35, z + 0.5), raza: 75,
      duce(o, n) { zboara(o, () => { sunet.pleosc(); gsap.to(o.scale, { x: o.scale.x * 0.7, y: o.scale.y * 0.7, z: o.scale.z * 0.7, duration: 0.4 }); /* golită: se vede care au rămas */ gsap.fromTo(o.rotation, { z: -0.12 }, { z: 0.12, duration: 0.1, repeat: 3, yoyo: true, onComplete: () => { o.rotation.z = 0; } }); gsap.delayedCall(0.35, () => { b.rotation.y = Math.PI / 2; arunca(b, V(x - 1.6, 1.35, z + 0.65), 0.5, 0.5, () => { umple(n / FLORI_CU_NECTAR); sunet.prinde(); }); }); }); return 1.6; },
      gresit(o) { zboara(o, () => { sunet.boing(); gsap.fromTo(b.position, { y: '+=0.02' }, { y: '-=0.18', duration: 0.1, repeat: 3, yoyo: true }); gsap.fromTo(o.rotation, { z: -0.15 }, { z: 0.15, duration: 0.09, repeat: 5, yoyo: true, onComplete: () => { o.rotation.z = 0; } }); A.voce.spune('ferma-boboc', false); gsap.delayedCall(0.6, () => { sunet.hihi(); arunca(b, ACASA_B, 0.5, 0.4); }); }); return 1.8; },
      gata() { F.forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) })); arunca(b, ACASA_B, 0.5, 0.4, () => { b.visible = false; }); gata(); },
    });
  };
  const inTamburi = [grup(rama()), grup(rama())], sperie = { k: 0 };
  let iute = 0;
  const pune2 = (gata) => {
    scena.add(D); gsap.from(D.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.6, ease: 'back.out(1.5)' });
    urs.position.set(CENTRIFUGA.x - 2.1, 0, CENTRIFUGA.z - 0.6); urs.rotation.y = 0.9; scena.add(urs);
    gsap.to(cadru.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
    const una = inTamburi[0]; una.position.copy(locRama(0)); una.rotation.y = Math.PI / 2; una.scale.setScalar(0.85); D.cos.add(una);
    const lume = (i) => locRama(i).add(CENTRIFUGA);
    return vedere(A, [[CENTRIFUGA.x + 0.1, 5.7, 9.2], [CENTRIFUGA.x + 0.1, 0.55, 2.4]], 1, () => unde(A, {
      piesa: inTamburi[1], id: ['ferma-rama', 'ferma-rama-nu'], marime: [0.42, 0.12, 0.42], y: 0.5, de: [CENTRIFUGA.x + 0.3, 4.1], y0: 0.06, k: 1.1, prins: [1.3, 1, 0.9, [0, 0.3, 0]], perete: -9, sus: 0.7, peste: 0.8, gata,
      locuri: amesteca([1, 2, 3].map((i) => ({ id: i, i, la: lume(i), bun: !dezechilibru([0, i]) }))),
      bine(p) { D.cos.attach(p); gsap.to(p.rotation, { y: Math.PI / 2, duration: 0.2 }); gsap.to(p.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 0.2 }); sunet.clic(); A.bine(CENTRIFUGA.clone().add(V(0, 1.7, 0.8))); return 1; },
      urmare(p) {
        // Mai grea într-o parte: țopăie prin iarbă.
        D.cos.attach(p); gsap.to(p.rotation, { y: 0, duration: 0.2 });
        gsap.to(D.cos.rotation, { y: '+=18.85', duration: 2.2, ease: 'sine.inOut' }); gsap.delayedCall(0.4, sunet.scartie);
        gsap.to(sperie, { k: 1, duration: 0.5, delay: 0.3 }); gsap.to(sperie, { k: 0, duration: 0.4, delay: 1.9 });
        gsap.delayedCall(0.8, () => { sunet.boing(); urs.sare(2); }); gsap.delayedCall(1.8, sunet.hihi);
        gsap.delayedCall(2.35, () => { scena.attach(p); });
        return 2.4;
      },
    }));
  };
  const invartim = (gata) => deCateOri(A, { id: 'ferma-invarte', ori: 6, la: CENTRIFUGA.clone().add(V(0, 0.9, 1.35)), orice: true, gata, face(n) {
    iute = Math.min(9, 2 + n * 1.4); sunet.scartie();
    gsap.to(D.manivela.rotation, { z: '-=6.283', duration: 0.5, ease: 'sine.inOut' });
    D.miere.visible = true; gsap.to(D.miere.position, { y: 0.34 + n * 0.055, duration: 0.5 });
    for (let i = 0; i < 8; i++) { const u = Math.random() * 6.28; A.bucati.arunca(CM.ceara, CENTRIFUGA.clone().add(V(Math.cos(u) * 0.6, 0.9, Math.sin(u) * 0.6)), CENTRIFUGA.clone().add(V(Math.cos(u) * 0.95, 0.6, Math.sin(u) * 0.95)), { arc: 0, risipa: 0.05, durata: 0.2, marime: 0.35 }); }
    if (n === 6) A.bine(CENTRIFUGA.clone().add(V(0, 1.6, 0.8)));
    return 0.5;
  } });
  const umplem = (gata) => vedere(A, [[CENTRIFUGA.x + 1.4, 3.4, 8.8], [CENTRIFUGA.x + 1.4, 0.6, 1.8]], 0.8, () => {
    const ROBINET = CENTRIFUGA.clone().add(V(1.18, 0.02, 0.1)), J = sir(4, (i) => { const o = borcanul(0), g = grup(o); g.position.set(CENTRIFUGA.x + 0.1 + i * 1.05, 0, CENTRIFUGA.z + 2.1); g.scale.setScalar(1.25); g.borcan = o; scena.add(g); gsap.from(g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, delay: i * 0.08 }); return g; });
    return numara(A, { id: 'ferma-borcane', lucruri: J, peRand: true, gata, cifra: CENTRIFUGA.clone().add(V(3.4, 1.9, -0.2)), duce(o, n) {
      gsap.to(o.scale, { x: 0.62, y: 0.62, z: 0.62, duration: 0.35 });
      arunca(o, ROBINET, 0.45, 0.4, () => {
        const u = { k: 0 }, fir = corp(new T.CylinderGeometry(0.03, 0.03, 0.26, 10), CM.miere, [ROBINET.x, 0.24, ROBINET.z]); scena.add(fir); sunet.fas();
        gsap.to(u, { k: 1, duration: 0.7, ease: 'none', onUpdate: () => o.borcan.plin(u.k), onComplete() { A.sterge(fir); gsap.to(o.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.3 }); arunca(o, V(CENTRIFUGA.x + 1.9 + (n - 1) * 0.55, 0, CENTRIFUGA.z + 0.4), 0.4, 0.5, sunet.prinde); } });
        gsap.to(D.miere.position, { y: 0.67 - n * 0.08, duration: 0.7 });
      });
      return 1.65;
    } });
  });
  const rand = insira(A, [flori, pune2, invartim, umplem], () => { urs.saluta(); sunet.ciripit(); A.bravo(BRAVO, 3); });
  return { ...rand, cadru(s, t) {
    rand.cadru(s, t);
    if (iute > 0.05) { iute = Math.max(0, iute - s * 1.6); D.cos.rotation.y += iute * s; if (iute > 1) sunet.bucla('electric', iute / 14); }
    D.position.set(CENTRIFUGA.x + Math.sin(t * 41) * 0.07 * sperie.k, Math.abs(Math.sin(t * 23)) * 0.13 * sperie.k, CENTRIFUGA.z + Math.cos(t * 37) * 0.07 * sperie.k);
    D.rotation.z = Math.sin(t * 29) * 0.05 * sperie.k;
  } };
}

// ---- 21. fânul ----
// Presa: adună brazda de fân prin față și scoate balotul prin spate. Se leagă de tractor ca orice unealtă, dar mai în spate.
function presa() {
  const roti = [-1, 1].map((k) => { const o = topeste(grup(cilindru(0.32, 0.18, S.negru, [0, 0, 0], 'z', 0.32, 20), cilindru(0.18, 0.21, S.galben, [0, 0, 0], 'z', 0.18, 14))); o.position.set(-1.35, 0.32, k * 0.68); return o; }), tambur = topeste(grup(cilindru(0.12, 1.1, S.tabla, [0, 0, 0], 'z', 0.12, 12), sir(6, (i) => { const u = (i * Math.PI) / 3; return cutie(0.26, 0.03, 1, S.galben, [Math.cos(u) * 0.15, Math.sin(u) * 0.15, 0], [0, 0, u]); })));
  tambur.position.set(-0.75, 0.24, 0);
  return Object.assign(grup(topeste(grup(cutie(0.7, 0.09, 0.12, S.tabla, [-0.3, 0.5, 0]), rotunjit(1.15, 0.85, 1.12, 0.1, S.rosu, [-1.3, 0.85, 0]), cutie(0.7, 0.55, 1, S.negru, [-2, 0.62, 0]), cutie(0.62, 0.06, 1.02, S.galben, [-2.05, 0.93, 0]), cutie(0.05, 0.4, 1.02, S.tabla, [-0.7, 0.72, 0], [0, 0, 0.4]))), tambur, ...roti), { rostogoleste(d) { roti.forEach((r) => { r.rotation.z -= d / 0.32; }); tambur.rotation.z += d * 3; } });
}
const Z_FAN = 5.7, FAN0 = 18.6, FAN1 = 30.4, CATI = 5;
export function r21(A) {
  const { scena } = A, { x, z } = LOC2.fan, v = tractor(), p = presa(), brazda = sir(28, (i) => { const o = corp(new T.SphereGeometry(0.34, 9, 6), CM.paie, [FAN0 + 0.3 + i * 0.42, 0.08, Z_FAN + ((i * 5) % 3) * 0.05]); o.scale.set(1.1, 0.55 + ((i * 7) % 4) * 0.08, 1.15); return o; }), baloti = [], C = cifre(A);
  A.L.lumineaza(24.5);
  A.priveste([24.4, 8, 24], [24.4, 0.6, 3.6]);
  aduce(A, { oaie: [31, -2.4, -0.6], iepure: [22.9, 1.9, 0.9] });
  p.position.x = -1.3; v.add(p); v.position.set(FAN0 - 1.1, 0, Z_FAN);
  scena.add(v, ...brazda);
  let scris = null;
  // Brazda dispare sub presă, iar la fiecare doi metri și ceva iese un balot.
  const strangem = (gata) => condu(A, { id: 'ferma-fan', v, x0: FAN0 - 1.1, x1: FAN1 + 0.6, z: Z_FAN, iute: 4.2, pune(q, d) { v.position.x = q; p.rostogoleste(d); }, facut(k) {
    const q = v.position.x - 1.9;
    brazda.forEach((o) => { if (o.visible && o.position.x < q) { o.visible = false; A.bucati.arunca(CM.paie, o.position, V(o.position.x - 0.2, 0.8, Z_FAN), { arc: 0.3, risipa: 0.5, durata: 0.3, marime: 0.6 }); } });
    if (baloti.length < CATI && k >= (baloti.length + 1) / CATI - 0.02) { const o = grup(balot()); o.position.set(Math.min(q - 1.9, FAN1 - 1.2), 0.5, Z_FAN); scena.add(o); baloti.push(o); gsap.to(o.position, { x: '-=0.35', duration: 0.35 }); gsap.to(o.position, { y: 0.01, duration: 0.35, ease: 'bounce.out' }); sunet.buf(); const n = baloti.length; if (scris) { scris.scrie(n); scris.sare(); } else scris = C.pune(n, () => v.position.clone().add(V(-0.3, 3, 0)), { marime: 1.1 }); A.voce.spune(`nr-${n}`, false); }
  }, gata() { pleaca(A, v, 'tractor'); gsap.delayedCall(0.9, () => { C.sterge(); gata(); }); } });
  const R = platforma(), pusi = [];
  R.position.set(x, 0, z);
  const inclina = (t = 0.7) => gsap.to(R.pat.rotation, { z: -inclinare(pusi), duration: t, ease: 'elastic.out(1, .5)' });
  const peRemorca = (q) => V(q, 0.23 + randul(pusi, q) * BALOT[1], 0);
  const asaza = (q) => { const o = grup(balot()), la = peRemorca(q); R.pat.add(o); o.position.copy(la); pusi.push(q); gsap.from(o.position, { y: la.y + 1.6, duration: 0.45, ease: 'power2.in', onComplete: sunet.buf }); };
  const incarcam = (i) => (gata) => {
    const r = REMORCA[i];
    if (!i) { scena.add(R); gsap.from(R.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.6, ease: 'back.out(1.4)' }); baloti.forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, delay: 0.6, onComplete: () => A.sterge(o) })); }
    // Ce e deja pe remorcă, plus balotul pus acum: ea se lasă într-o parte.
    const f = () => {
      r.pusi.slice(pusi.length).forEach(asaza);
      gsap.delayedCall(0.45, () => { inclina(); sunet.scartie(); });
      const o = grup(balot());
      return unde(A, {
        piesa: o, id: ['ferma-baloti', 'ferma-baloti-nu'], marime: [0.6, 0.4, 0.9], y: 0.2, de: [x, 0.7], k: 1, prins: [1.3, 1, 1.2, [0, 0.25, 0]], perete: z, tavan: 3.4, peste: 0.7, gata,
        locuri: r.locuri.map((q) => ({ id: q, q, la: peRemorca(q).add(V(x, 0.43, z)), bun: q === drept(r) })),
        bine(q) { const loc = drept(r), la = peRemorca(loc); R.pat.attach(q); q.position.copy(la); pusi.push(loc); inclina(1); sunet.buf(); gsap.to(q.rotation, { x: 0, y: 0, z: 0, duration: 0.2 }); A.bine(V(x, 2, z + 0.9)); return 1.2; },
        urmare(q, l) {
          pusi.push(l.q); R.pat.attach(q); inclina(0.6); sunet.scartie();
          gsap.to(R.position, { y: 0.05, duration: 0.1, delay: 0.3, repeat: 1, yoyo: true });
          const jos = Math.sign(inclinare(pusi));
          gsap.delayedCall(0.8, () => { scena.attach(q); arunca(q, V(x + jos * 2.5, BALOT[1], z + 0.5), 0.6, 0.5, () => { sunet.buf(); A.bucati.praf(q.position, { cat: 10, raza: 0.6, tare: 0.5, culoare: '#dcb65c' }); }); gsap.to(q.rotation, { z: -jos * 3.14, duration: 0.6 }); pusi.pop(); gsap.delayedCall(0.2, () => inclina()); });
          gsap.delayedCall(1.6, sunet.hihi);
          return 2;
        },
      });
    };
    return i ? f() : vedere(A, [[x, 3.7, 7], [x, 1, -1.2]], 1.1, f);
  };
  const rand = insira(A, [strangem, incarcam(0), incarcam(1), incarcam(2)], () => { Object.values(A.facut.animale).filter((a) => a.visible).forEach((a) => { suna(a.fel); a.sare(2); }); A.bravo(BRAVO, 3); });
  return { ...rand, cadru(s, t) { rand.cadru(s, t); C.cadru(); } };
}
