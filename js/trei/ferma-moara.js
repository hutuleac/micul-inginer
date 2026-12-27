// Rundele 17–18 ale fermei: moara de vânt cu roțile ei dințate, apoi pâinea din cuptor.
import { S, T, grup, cilindru, cutie, corp, bila, sir, topeste } from './santier.js';
import { insira } from './bloc-banc.js';
import { alegePiesa, deAlesAici, unde, deCateOri, numara, aduce, vedere, arunca, V } from './ferma-ajutor.js';
import { fermierul } from './ferma-ingrijit.js';
import { CM, turnul, morisca, aripa, PALETE, roataNr, roataDintata, ROATA_M, piatraMorii, invarteRotile, LA_AX, cuptorul, lemnele, flacari, painea, FOC_X, Y_VATRA } from './ferma-curte.js';
import { LOC2, AX, ROTI, ROTI_BUNE, angrenaj, intreAxe, SACI, ALUAT, LEMNE, LA_FOC, coace } from '../ferma.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo', faina = new T.MeshStandardMaterial({ color: '#fffdf4', roughness: 1, metalness: 0 });

// ---- 17. moara ----
export const sacul = (m = S.sac) => topeste(grup(corp(new T.RoundedBoxGeometry(0.62, 0.72, 0.42, 4, 0.16), m, [0, 0.36, 0]), cilindru(0.14, 0.16, m, [0, 0.77, 0], 'y', 0.21, 14), cilindru(0.155, 0.05, S.scandura2, [0, 0.72, 0], 'y', 0.155, 14)));
export function r17(A) {
  const { scena } = A, { x, z } = LOC2.moara, tot = turnul(), m = morisca(), hub = m.position.clone(), roti = [roataNr(0, AX.sus, S.usa2), null, null, roataNr(3, AX.jos, S.usa2)], piatra = piatraMorii();
  // `v`: cât de repede bate vântul în aripi; `legat`: câte roți se învârt după ele.
  const vant = { v: 0, u: 0, sare: 0 };
  A.L.lumineaza(x);
  A.priveste([x + 0.2, 4.9, 11], [x + 0.15, 2.65, -3.6]);
  aduce(A, { iepure: [21.2, -1.9, 0.8], oaie: [21.6, -3.9, 0.8] });
  scena.add(tot, m, roti[0], roti[3], piatra);
  [2, 3].forEach((i) => { const a = aripa(); a.rotation.z = PALETE[i] - Math.PI / 2; m.add(a); });
  const sufla = (la, cat = 10) => { for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.12, () => A.bucati.praf(V(la.x - 2.6, la.y + Math.random() * 2 - 1, la.z + 0.4), { cat: 2, raza: 0.3, marime: 0.5, culoare: '#ffffff', tare: 0.55, sus: 0, iute: 0, durata: 1.1, spre: V(9, 0, 0) })); };
  // Morișca se oprește mereu cu aripile pe diagonală, ca să se vadă roțile dințate.
  const stai = () => { gsap.killTweensOf(vant); vant.v = 0; gsap.to(vant, { u: Math.ceil((vant.u + 0.25) / (Math.PI / 2)) * (Math.PI / 2) + 0.33, duration: 1, ease: 'power2.out' }); };
  // Aripa care lipsește e mereu sus: după ce se prinde una, morișca face un sfert de tur.
  const aripile = (gata) => alegePiesa(A, {
    id: 'ferma-aripa', x: x + 1.15, z: -2.2, pas: 1.75, y0: 0.05, k: 0.6, cate: 2, gata, bun: () => 'buna', tavan: 5.4, perete: hub.z + 0.05, sus: 1, peste: 0.3,
    piese: ['buna', 'buna', 'goala', 'mica'].map((fel) => ({ fel, o: aripa(fel), prins: [2.3, 2.4, 0.8, [0.1, 1.1, 0]] })),
    loc: () => ({ la: hub.clone(), marime: [0.7, 1.9, 0.08], y: 1.15, dx: 0.26 }),
    pus(p, n) {
      m.attach(p); sunet.lemn(); sunet.clic(); A.bine(hub.clone().add(V(0, 1.6, 0.4)));
      if (!n) { gsap.to(vant, { u: Math.PI / 2, duration: 1, ease: 'power2.inOut' }); return 1.1; }
      sufla(hub); gsap.to(vant, { v: 1.6, duration: 1.2 }); gsap.delayedCall(1.4, stai);
      return 2.4;
    },
    gresit(p) {
      sufla(hub);
      if (p.fel === 'goala') { gsap.fromTo(p.rotation, { x: 0 }, { x: 0.12, duration: 0.2, repeat: 5, yoyo: true }); gsap.delayedCall(0.9, sunet.scartie); } else {
        // Prea mică: morișca se smucește strâmb și se întoarce la loc.
        const u0 = vant.u; m.attach(p);
        gsap.timeline().to(vant, { u: u0 + 0.7, duration: 0.5, ease: 'power2.out' }).to(vant, { u: u0 - 0.5, duration: 0.6, ease: 'sine.inOut' }).to(vant, { u: u0, duration: 0.5, ease: 'sine.inOut' });
        gsap.to(tot.rotation, { z: 0.012, duration: 0.08, repeat: 17, yoyo: true, onComplete: () => { tot.rotation.z = 0; } });
        gsap.delayedCall(1.7, () => scena.attach(p)); gsap.delayedCall(0.3, sunet.boing);
      }
      gsap.delayedCall(1.2, sunet.hihi);
      return { dupa: 1.9, id: 'ferma-aripa-nu' };
    },
  });
  // O roată prea mică nu ajunge la vecina ei, una prea mare nu are loc. Se vede până unde ajunge mișcarea.
  const rotile = (gata) => vedere(A, [[x + 0.1, 3.7, 7.6], [x + 0.1, 2.1, -3.6]], 0.8, () => alegePiesa(A, {
    id: 'ferma-roata', x: x + 0.75, z: -1.3, pas: 1.75, y0: 0.72, k: 0.8, cate: 2, gata, bun: (n) => ROTI_BUNE[n], tavan: 5, perete: LA_AX(0).z + 0.1, sus: 0.9, peste: 0.2,
    piese: Object.keys(ROTI).map((fel) => ({ fel, o: roataDintata(ROTI[fel], ROATA_M[fel]), prins: [1.9, 1.7, 0.7, [0, 0, 0]] })),
    loc: (n) => ({ la: LA_AX(n + 1), marime: [0.5, 0.5, 0.12], y: 0 }),
    pus(p, n) {
      roti[n + 1] = Object.assign(p, { r: ROTI[p.fel] });
      sunet.clic(); sunet.lemn(); A.bine(p.position.clone().add(V(0, 0.3, 0.5)));
      gsap.to(vant, { v: 1, duration: 0.5 });
      if (n) { sufla(hub); return 2; }
      gsap.delayedCall(0.9, stai);
      return 1.9;
    },
    gresit(p, n) {
      const dinainte = n ? ROTI[ROTI_BUNE[n - 1]] : AX.sus, r = angrenaj(intreAxe(n), dinainte, ROTI[p.fel]);
      if (r < 0) { gsap.to(vant, { v: 1.4, duration: 0.3 }); gsap.delayedCall(1.2, stai); gsap.delayedCall(0.8, sunet.scartie); } else {
        gsap.fromTo(p.position, { z: p.position.z + 0.25 }, { z: p.position.z + 0.4, duration: 0.1, repeat: 9, yoyo: true });
        sunet.scrasnet(); A.bucati.scantei(p.position.clone().add(V(-0.1, 0.45, 0.3)), { cat: 14 }); gsap.delayedCall(0.4, sunet.boing);
      }
      gsap.delayedCall(1.1, sunet.hihi);
      return { dupa: 2.2, id: 'ferma-roata-nu' };
    },
  }));
  const PALNIE = V(x + 0.1, 1.95, z + 1.5), GURA = V(x + 0.1, 0.5, z + 2.2);
  const macinam = (gata) => {
    const saci = sir(SACI, (i) => { const o = grup(sacul(), topeste(grup(sir(5, (j) => bila(0.05, S.galben, [(j - 2) * 0.07, 0.42 + (j % 2) * 0.08, 0.21], [0.7, 1.2, 0.5]))))); o.position.set(x + 2.35 + i * 0.95, 0, -2.6 + (i % 2) * 0.5); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, delay: i * 0.1, ease: 'back.out(1.7)' }); return o; });
    return numara(A, { id: 'ferma-macina', lucruri: saci, peRand: true, gata, cifra: V(x - 1.7, 2.1, z + 2.4), duce(o, n) {
      arunca(o, PALNIE, 0.8, 0.6, () => { gsap.to(o.rotation, { z: 2.2, duration: 0.3 }); sunet.fas(); gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.3 }); });
      gsap.to(vant, { v: 2.4, duration: 0.6, delay: 0.7 }); gsap.to(vant, { v: 1, duration: 0.6, delay: 2.1 });
      const f = grup(sacul(faina)); f.position.set(GURA.x, 0.05, GURA.z + 0.15); f.scale.setScalar(0.01); scena.add(f);
      gsap.delayedCall(1.2, () => { gsap.to(f.scale, { x: 0.9, y: 0.9, z: 0.9, duration: 0.7 }); for (let i = 0; i < 16; i++) gsap.delayedCall(i * 0.04, () => A.bucati.arunca(faina, GURA, V(GURA.x, 0.2, GURA.z + 0.15), { arc: 0, risipa: 0.2, durata: 0.25, marime: 0.45 })); A.bucati.praf(GURA, { cat: 8, raza: 0.3, culoare: '#ffffff', tare: 0.6, marime: 0.7 }); });
      gsap.delayedCall(2.1, () => arunca(f, V(x - 1.1 - (n - 1) * 0.2, 0, z + 2.5 + (n - 1) * 0.75), 0.5, 0.5, sunet.buf));
      return 2.6;
    } });
  };
  const rand = insira(A, [aripile, deAlesAici(A, 'moara', LA_AX(0)), rotile, (gata) => vedere(A, [[x + 0.3, 4.2, 8.6], [x + 0.3, 2.3, -3.6]], 0.8, () => macinam(gata))], () => { sunet.clopot(); A.bravo(BRAVO, 3); });
  return { ...rand, cadru(s, t) {
    rand.cadru(s, t);
    vant.u += vant.v * s;
    m.rotation.z = -vant.u;
    const n = invarteRotile(roti, -vant.u);
    if (n === 3) piatra.rotation.z = roti[3].rotation.z;
    if (vant.v > 0.2) sunet.bucla('rulare', 0.15 + vant.v * 0.12);
  } };
}

// ---- 18. pâinea ----
const crud = new T.MeshStandardMaterial({ color: '#f6e9cf', roughness: 0.9, metalness: 0 });
const INGREDIENTE = {
  faina: () => [sacul(faina)],
  apa: () => [corp(new T.CylinderGeometry(0.2, 0.26, 0.55, 20), S.usa2, [0, 0.28, 0]), cilindru(0.19, 0.02, S.apaVie, [0, 0.55, 0], 'y', 0.19, 18), corp(new T.TorusGeometry(0.15, 0.035, 8, 16, Math.PI), S.usa2, [0.24, 0.3, 0], [0, 0, -Math.PI / 2])],
  sare: () => [cilindru(0.17, 0.42, S.sticla, [0, 0.22, 0], 'y', 0.13, 16), cilindru(0.15, 0.3, faina, [0, 0.17, 0], 'y', 0.12, 14), corp(new T.SphereGeometry(0.135, 16, 8, 0, 6.283, 0, Math.PI / 2), S.tabla, [0, 0.43, 0])],
  cizma: () => [cutie(0.24, 0.42, 0.26, S.rosu, [-0.1, 0.42, 0]), bila(0.19, S.rosu, [0.08, 0.17, 0], [1.35, 0.8, 0.75]), cutie(0.56, 0.07, 0.3, S.negru, [0.04, 0.035, 0]), cutie(0.29, 0.08, 0.31, S.toc, [-0.1, 0.62, 0])],
};
export function r18(A) {
  const { scena } = A, { x, z } = LOC2.cuptor, C = cuptorul(), urs = fermierul(), MASA = V(x - 1.9, 0, z + 2.3), CASTRON = V(MASA.x, 0.72, MASA.z);
  A.L.lumineaza(x);
  A.priveste([x - 0.5, 4, 6.6], [x - 0.5, 1.05, -3.6]);
  aduce(A, { porc: [32.2, -4.2, -0.6], iepure: [31.6, -2.2, -0.9] });
  C.position.set(x, 0, z);
  const masa = topeste(grup(cutie(1.7, 0.1, 0.9, S.scandura, [0, 0.67, 0]), [-1, 1].flatMap((a) => [-1, 1].map((b) => cutie(0.1, 0.64, 0.1, S.scandura2, [a * 0.72, 0.32, b * 0.33])))));
  masa.position.copy(MASA);
  const castron = topeste(grup(corp(new T.CylinderGeometry(0.48, 0.27, 0.34, 26, 1, true), S.albastru, [0, 0.18, 0]), corp(new T.CylinderGeometry(0.46, 0.25, 0.32, 26, 1, true), new T.MeshStandardMaterial({ color: '#f5efe0', side: 1, roughness: 0.6 }), [0, 0.185, 0]), cilindru(0.27, 0.03, S.albastru, [0, 0.02, 0], 'y', 0.27, 22))), aluat = corp(new T.SphereGeometry(0.4, 22, 14), crud.clone(), [0, 0.14, 0]);
  castron.position.copy(CASTRON); aluat.position.add(CASTRON); aluat.scale.set(0.8, 0.1, 0.8); aluat.visible = false;
  urs.position.set(MASA.x - 1.3, 0, MASA.z - 0.35); urs.rotation.y = 0.9;
  scena.add(C, masa, castron, aluat, urs);
  gsap.from(C.scale, { y: 0.01, duration: 0.7, ease: 'back.out(1.3)' });
  const GURA = CASTRON.clone().add(V(0, 0.75, 0));
  const punem = (gata) => alegePiesa(A, {
    id: 'ferma-aluat', x: x - 0.4, z: -1.1, pas: 1.35, k: 1, cate: 3, gata, merge: (p) => ALUAT[p.fel], perete: MASA.z, sus: 0.5, tavan: 3, peste: 0.3,
    piese: Object.keys(ALUAT).map((fel) => ({ fel, o: topeste(grup(INGREDIENTE[fel]())), prins: [1.3, 1.3, 0.8, [0, 0.4, 0]] })),
    loc: () => ({ la: GURA, marime: [0.95, 0.5, 0.8], y: -0.45 }),
    pus(p, n) {
      const m = { apa: S.apaVie }[p.fel] ?? faina;
      gsap.to(p.rotation, { z: 2, duration: 0.35 });
      gsap.delayedCall(0.3, () => { if (p.fel === 'apa') sunet.pleosc(); else sunet.fas(); for (let i = 0; i < 14; i++) gsap.delayedCall(i * 0.03, () => A.bucati.arunca(m, GURA.clone().add(V(-0.2, 0, 0)), CASTRON.clone().add(V(0, 0.2, 0)), { arc: 0, risipa: 0.3, durata: 0.25, marime: 0.5 })); });
      gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.85, onComplete: () => { p.visible = false; } });
      aluat.visible = true; gsap.to(aluat.scale, { y: 0.16 + n * 0.12, duration: 0.5, delay: 0.5 });
      A.bine(GURA.clone().add(V(0, 0, 0.5)));
      return 1.2;
    },
    gresit(p) {
      // Aluatul o scuipă afară.
      gsap.to(p.position, { y: CASTRON.y + 0.1, duration: 0.25, ease: 'power2.in' });
      gsap.delayedCall(0.6, () => { sunet.boing(); A.bucati.praf(GURA, { cat: 14, raza: 0.5, culoare: '#ffffff', tare: 0.7 }); gsap.to(p.rotation, { z: -6.28, duration: 0.7 }); gsap.to(p.position, { y: 2.3, duration: 0.35, ease: 'power2.out' }); });
      gsap.delayedCall(1.05, () => { sunet.stranut(); urs.sare(1); }); gsap.delayedCall(1.5, sunet.hihi);
      return { dupa: 1.7, id: 'ferma-aluat-nu' };
    },
  });
  // Fiecare apăsare îl turtește; drojdia îl face la loc, mai mare.
  const framantam = (gata) => deCateOri(A, { id: 'ferma-framanta', ori: 5, la: CASTRON.clone().add(V(0, 0.25, 0.1)), gata, face(n) {
    const h = 0.4 + n * 0.09, l = 0.86 + n * 0.035;
    sunet.poc(); urs.brate.forEach((b) => gsap.fromTo(b.rotation, { x: -1.5 }, { x: -0.8, duration: 0.14, repeat: 1, yoyo: true, onComplete: () => gsap.to(b.rotation, { x: 0, duration: 0.3 }) }));
    gsap.timeline().to(aluat.scale, { x: l * 1.2, z: l * 1.2, y: 0.22, duration: 0.14 }).to(aluat.scale, { x: l, z: l, y: h, duration: 0.45, ease: 'elastic.out(1.1, .5)' });
    A.bucati.praf(CASTRON.clone().add(V(0, 0.4, 0.2)), { cat: 4, raza: 0.4, culoare: '#ffffff', tare: 0.5, marime: 0.5 });
    return 0.45;
  } });
  const F = flacari(), VATRA = V(x + FOC_X, Y_VATRA + 0.04, z + 0.1);
  F.visible = false; C.add(F);
  const fum = (la, cat, culoare = '#55504c') => { for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.09, () => A.bucati.praf(la, { cat: 2, raza: 0.15, marime: 1, culoare, tare: 0.6, sus: 1.4, iute: 0.3, durata: 1.4 })); };
  const COS = V(x - 0.75, 2.95, z - 0.55);
  const focul = (gata) => alegePiesa(A, {
    id: 'ferma-foc', x: x - 0.3, z: -1.1, pas: 1.7, k: 1.25, cate: 1, gata, merge: (p) => LEMNE[p.fel] === 'arde', perete: z + 0.6, sus: 0.6, tavan: 3, peste: 0.1,
    piese: Object.keys(LEMNE).map((fel) => ({ fel, o: lemnele(fel), prins: [1.25, 1, 0.8, [0, 0.25, 0]] })),
    loc: () => ({ la: VATRA, marime: [0.75, 0.42, 0.6] }),
    pus(p) { gsap.to(p.scale, { x: 0.75, y: 0.75, z: 0.75, duration: 0.3 }); gsap.delayedCall(0.35, () => { F.visible = true; gsap.from(F.scale, { x: 0.1, y: 0.1, z: 0.1, duration: 0.6 }); sunet.pufait(); sunet.lumina(); A.bucati.scantei(VATRA, { cat: 16 }); fum(COS, 10, '#e8e4dd'); A.bine(VATRA.clone().add(V(0.4, 0.5, 0.8))); }); return 1.3; },
    gresit(p) {
      if (LEMNE[p.fel] === 'fum') { sunet.fas(); fum(VATRA.clone().add(V(0.3, 0.3, 0.5)), 14); fum(COS, 8); gsap.delayedCall(0.8, () => { sunet.tuse(); urs.sare(1); }); } else { sunet.poc(); A.bucati.scantei(VATRA.clone().add(V(0, 0.3, 0.3)), { cat: 6 }); gsap.delayedCall(0.6, sunet.poc); }
      gsap.delayedCall(1.4, sunet.hihi);
      return { dupa: 1.9, id: 'ferma-foc-nu' };
    },
  });
  const paine = painea(aluat.material);
  const coacem = (gata) => vedere(A, [[x - 0.1, 3, 3.6], [x - 0.1, 1.05, -4]], 0.9, () => {
    aluat.visible = false;
    const m = aluat.material, culoare = (c, t) => { const q = new T.Color(c); gsap.to(m.color, { r: q.r, g: q.g, b: q.b, duration: t }); };
    return unde(A, {
      piesa: paine, id: ['ferma-coace', 'ferma-coace-nu'], marime: [0.6, 0.05, 0.7], y: 0.02, de: [x + 0.3, -2.1], y0: 0.15, k: 1.15, prins: [1.3, 0.9, 1, [0, 0.2, 0]], perete: z + 0.75, tavan: 2.4, peste: 0.15, gata,
      locuri: amesteca(LA_FOC.map((d) => ({ id: coace(d), la: V(x + FOC_X + d, Y_VATRA + 0.03, z + 0.28), bun: coace(d) === 'rumena' }))),
      bine(p) { culoare('#c98a45', 1.6); gsap.to(p.scale, { x: 1.25, y: 1.45, z: 1.25, duration: 1.5 }); gsap.delayedCall(1.6, () => { sunet.sonerie(); fum(p.position.clone().add(V(0, 0.4, 0.2)), 6, '#fff6e4'); A.bine(p.position.clone().add(V(0, 0.6, 0.6))); urs.sare(3); }); return 2.6; },
      urmare(p, l) {
        if (l.id === 'arsa') { culoare('#2a1c14', 0.9); gsap.delayedCall(0.6, () => { fum(p.position.clone().add(V(0, 0.3, 0.3)), 12); sunet.fas(); }); gsap.delayedCall(1.3, sunet.tuse); } else { gsap.delayedCall(0.6, sunet.boing); gsap.to(p.scale, { x: 1.35, y: 0.6, z: 1.35, duration: 0.18, delay: 0.6, repeat: 3, yoyo: true }); }
        gsap.delayedCall(1.8, sunet.hihi);
        gsap.delayedCall(2.2, () => culoare('#f6e9cf', 0.5));
        return 2.3;
      },
    });
  });
  return insira(A, [punem, framantam, focul, coacem], () => { urs.saluta(); A.bravo(BRAVO, 2.6); });
}
