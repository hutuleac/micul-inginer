// Rundele 22–23 ale fermei: furtuna de la ferma veche și sărbătoarea recoltei, cu care se încheie munca.
import { S, T, grup, cilindru, cutie, corp, bila, sir, topeste } from './santier.js';
import { insira } from './bloc-banc.js';
import { alegePiesa, numara, aduce, vedere, arunca, V } from './ferma-ajutor.js';
import { puisorul } from './ferma-animale.js';
import { fermierul, dovleacul, suna } from './ferma-ingrijit.js';
import { petic, PE_ACOPERIS, PANTA, LA_USA, plasaPetic } from './ferma-straturi.js';
import { marul, lada, cantarul, greutatea, sfoara, fanion, fanionLa, SARBATOARE } from './ferma-curte.js';
import { poanta } from './ferma-reactii.js';
import { LOC, LOC2, PUI, PETICE, nuPloua, ZAVOARE, VANT, CANTAR, GREUTATI, maiGreu, LADA, FANIOANE, LIPSA } from '../ferma.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo';

// ---- 22. furtuna ----
const ASCUNSI = [[-3.3, -2.1], [0.1, -6.2], [3.1, -0.9], [-6.7, -1.2], [-1.1, 1.6], [6.4, -2.4]];
const USCAT = V(LOC.cotet.x - 0.45, 0, LOC.cotet.z + 1.9);
export function r22(A) {
  const { scena, facut, L } = A, { gaina, vaca } = facut.animale, usa = facut.usa, gaura = topeste(grup(cutie(0.7, 0.05, 0.62, new T.MeshStandardMaterial({ color: '#17100c', roughness: 1 }), [0, 0, 0]), sir(5, (i) => cutie(0.16, 0.06, 0.3, S.scandura2, [-0.3 + i * 0.15, 0.02, (i % 2 ? 0.3 : -0.3)], [0, i * 0.5, 0])))), stop = { ploua: true, vant: 1 };
  L.lumineaza(-3);
  aduce(A, { gaina: [USCAT.x, USCAT.z, 0.4] });
  A.priveste([-2.6, 6.6, 13], [-4.4, 1.7, -3.4]);
  L.cerul.vreme('ploaie', 0.8);
  gaura.position.copy(PE_ACOPERIS); gaura.rotation.z = -PANTA; scena.add(gaura);
  const fulger = () => { L.cerul.vreme('zi', 0.04); gsap.delayedCall(0.09, () => L.cerul.vreme('ploaie', 0.35)); gsap.delayedCall(0.5, () => { sunet.buf(); sunet.pufait(); }); };
  gsap.delayedCall(0.9, fulger);
  let picura = true, rest = 0;
  const peticim = (gata) => alegePiesa(A, {
    id: 'ferma-petic', x: -4.85, z: 1.1, pas: 1.36, y0: 0.06, k: 1.3, cate: 1, gata, merge: (p) => nuPloua(p.fel), tavan: 6, perete: PE_ACOPERIS.z + 0.6, sus: 0.8, peste: 0.9,
    piese: Object.keys(PETICE).map((fel) => ({ fel, o: fel === 'plasa' ? plasaPetic() : petic(PETICE[fel].l), prins: [1.08, 1, 1.2, [0, 0.1, 0]] })),
    loc: () => ({ la: PE_ACOPERIS.clone().add(V(0.035, 0.055, 0)), marime: [1.15, 0.08, 1.05], y: 0, rot: -PANTA }),
    pus(p) { p.rotation.z = -PANTA; picura = false; sunet.lemn(); [0.25, 0.5, 0.75].forEach((t) => gsap.delayedCall(t, sunet.cioc)); A.bine(p.position.clone().add(V(0.3, 0.6, 0.5))); return 1.3; },
    gresit(p) {
      p.rotation.z = -PANTA; sunet.fas();
      for (let i = 0; i < 24; i++) gsap.delayedCall(i * 0.05, () => A.bucati.arunca(S.apaVie, PE_ACOPERIS.clone().add(V((Math.random() - 0.5) * 0.6, 0.5, (Math.random() - 0.5) * 0.6)), PE_ACOPERIS.clone().add(V(0.5, -0.2, 0.7)), { arc: 0.5, risipa: 0.7, durata: 0.4, marime: 0.7 }));
      // Vaca udă scoate capul pe ușă.
      gsap.delayedCall(0.5, () => { sunet.vaca(); vaca.visible = true; vaca.position.set(LOC.grajd.x, 0, -4.4); vaca.rotation.y = 0; gsap.to(usa.foaie.rotation, { y: -1.9, duration: 0.3 }); vaca.mergi([[LOC.grajd.x, -2.6]], 3); });
      gsap.delayedCall(1.4, () => { sunet.stranut(); vaca.nu(); }); gsap.delayedCall(2.1, () => { sunet.hihi(); gsap.to(vaca.position, { z: -4.6, duration: 0.5, onComplete: () => { vaca.visible = false; } }); gsap.to(usa.foaie.rotation, { y: 0, duration: 0.4, delay: 0.5 }); });
      return { dupa: 2.7, id: 'ferma-petic-nu' };
    },
  });
  const cautam = (gata) => vedere(A, [[-0.6, 7.4, 15.8], [-0.4, 1, -1.2]], 1, () => {
    const pui = ASCUNSI.slice(0, PUI).map(([x, z], i) => { const g = grup(puisorul()), p = g.children[0]; p.scale.setScalar(1.9); g.position.set(x, 0, z); g.rotation.y = 0.5 - i * 0.2; g.add(cutie(0.8, 0.9, 0.6, S.loc, [0, 0.4, 0])); g.children[1].visible = false; g.pui = p; scena.add(g); gsap.from(g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: i * 0.1 }); gsap.to(p.sus.position, { keyframes: [{ y: 0.14, duration: 0.16 }, { y: 0, duration: 0.16 }], repeat: -1, repeatDelay: 0.5 + i * 0.17 }); return g; });
    fulger();
    return numara(A, { id: 'ferma-pui-cauta', lucruri: pui, cifra: V(LOC.cotet.x + 1.6, 2.7, LOC.cotet.z + 1), gata, duce(g, n) {
      const p = g.pui; gsap.killTweensOf(p.sus.position); p.sus.position.y = 0;
      sunet.ciripit(); g.rotation.y = 0; p.rotation.y = 0;
      const t = p.mergi([[(USCAT.x + 0.1 - g.position.x) , (USCAT.z - 0.5 - g.position.z)]], 5.2);
      gsap.delayedCall(t, () => { gsap.to(g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { g.visible = false; } }); if (n === PUI) { sunet.gaina(); gaina.sare(2); } });
      return t;
    } });
  });
  // Rafala împinge ușa: ce e prea slab se rupe.
  const FATA = LA_USA.clone().add(V(0, 1.05, 0.2));
  const zavorul = (fel) => topeste(grup({ ata: () => [corp(new T.TubeGeometry(new T.CatmullRomCurve3([V(-1.05, 0.06, 0), V(-0.4, -0.05, 0.03), V(0.3, 0.05, 0), V(1.05, -0.02, 0)]), 20, 0.03, 6), S.funda)], creanga: () => [cilindru(0.05, 2, S.trunchi, [0, 0, 0], 'x', 0.035, 8), cilindru(0.025, 0.4, S.trunchi, [0.4, 0.15, 0], 'y', 0.015, 6, 0), bila(0.09, S.frunze2, [0.42, 0.36, 0], [1.3, 0.6, 0.6])], bara: () => [cutie(2.1, 0.2, 0.13, S.scandura2), [-0.7, 0.7].map((x) => cutie(0.1, 0.23, 0.16, S.negru, [x, 0, 0]))] }[fel]()));
  const rafala = () => { sunet.frane(); sunet.racheta(); for (let i = 0; i < 12; i++) gsap.delayedCall(i * 0.06, () => A.bucati.praf(V(FATA.x - 3, 0.4 + Math.random() * 2, FATA.z + 0.7), { cat: 2, raza: 0.3, marime: 0.6, culoare: '#dfe8ec', tare: 0.6, sus: 0, iute: 0, durata: 1, spre: V(10, 0, 0) })); };
  const inchidem = (gata) => {
    let bate = gsap.to(usa.foaie.rotation, { y: -0.5, duration: 0.35, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    const ganduri = [-1, 1].map((k) => { const o = cutie(0.12, 0.26, 0.2, S.negru, [FATA.x + k * 0.98, FATA.y - 0.02, FATA.z - 0.04]); scena.add(o); return o; });
    return vedere(A, [[-5.2, 4.6, 9.4], [-5.4, 0.9, -2.6]], 1, () => alegePiesa(A, {
      id: 'ferma-zavor', x: -5.1, z: 1.35, pas: 1.75, y0: 0.2, k: 0.8, cate: 1, gata, merge: (p) => ZAVOARE[p.fel] >= VANT, tavan: 3, perete: FATA.z + 0.1, sus: 0.5, peste: 0.4,
      piese: Object.keys(ZAVOARE).map((fel) => ({ fel, o: zavorul(fel), prins: [2.2, 1.6, 0.8, [0, 0.1, 0]] })),
      loc: () => ({ la: FATA.clone(), marime: [2, 0.24, 0.1], y: 0 }),
      pus(p) { bate.kill(); gsap.to(usa.foaie.rotation, { y: 0, duration: 0.15 }); sunet.lemn(); rafala(); gsap.delayedCall(0.4, () => gsap.fromTo(p.position, { z: FATA.z }, { z: FATA.z + 0.03, duration: 0.06, repeat: 9, yoyo: true })); gsap.delayedCall(1.1, () => { sunet.prinde(); A.bine(FATA.clone().add(V(0, 0.6, 0.6))); }); return 1.9; },
      gresit(p) {
        bate.kill(); gsap.to(usa.foaie.rotation, { y: 0, duration: 0.15 }); rafala();
        gsap.delayedCall(0.7, () => { sunet.scrasnet(); gsap.to(usa.foaie.rotation, { y: -2.1, duration: 0.25, ease: 'back.out(2)' }); arunca(p, V(FATA.x + 2.6, 0.3, FATA.z + 2), 0.7, 1); gsap.to(p.rotation, { z: -7, x: 2, duration: 0.7 }); });
        gsap.delayedCall(1.3, () => { sunet.hihi(); }); gsap.delayedCall(1.9, () => { bate = gsap.fromTo(usa.foaie.rotation, { y: -0.5 }, { y: 0, duration: 0.35, repeat: -1, yoyo: true, ease: 'sine.inOut' }); });
        return { dupa: 1.9, id: 'ferma-zavor-nu' };
      },
    }));
  };
  // După furtună: soare și curcubeu.
  const curcubeu = () => { const g = grup(['#e2402f', '#ff9a2e', '#ffd93a', '#3fa860', '#2f7fe0'].map((c, i) => { const o = corp(new T.TorusGeometry(15 - i * 0.6, 0.31, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false })); o.castShadow = false; return o; })); g.position.set(-1, -2.5, -26); g.children.forEach((o) => gsap.to(o.material, { opacity: 0.75, duration: 1.4 })); scena.add(g); };
  const rand = insira(A, [peticim, cautam, inchidem], () => { stop.ploua = false; L.cerul.vreme('zi', 1.4); A.priveste([-1.2, 7.8, 21], [-1.2, 3.4, -1.6], 1.3); gsap.delayedCall(0.6, () => { curcubeu(); sunet.ciripit(); facut.vede('veche'); facut.gainile.forEach((g) => { g.visible = true; }); vaca.position.set(-7.6, 0, 2.6); vaca.sare(2); }); A.bravo(BRAVO, 3.4); });
  return { ...rand, cadru(s, t) {
    rand.cadru(s, t);
    if (!stop.ploua) return;
    sunet.bucla('apa', 0.35);
    for (let i = 0; i < 2; i++) { const x = Math.random() * 20 - 10, z = Math.random() * 12 - 6; A.bucati.arunca(S.apa, V(x + 1.2, 9, z), V(x, 0, z), { arc: 0, risipa: 0, durata: 0.5, marime: 0.8 }); }
    if (picura && (rest += s) > 0.12) { rest = 0; A.bucati.arunca(S.apaVie, PE_ACOPERIS.clone().add(V(0.2, 2.6, 0)), PE_ACOPERIS, { arc: 0, risipa: 0.3, durata: 0.3, marime: 0.8 }); }
  } };
}

// ---- 23. sărbătoarea ----
export function r23(A) {
  const { scena, facut } = A, { x, z } = LOC2.masa, K = cantarul(), urs = fermierul(), sf = sfoara(LIPSA), Y_TALER = -0.66;
  A.L.lumineaza(x);
  aduce(A, { vaca: [20.6, 6, 1], porc: [32.6, 5.2, -1], oaie: [31.4, 6.1, -0.9], iepure: [22.7, 5.8, 0.8], gaina: [30.6, 4.6, -0.8] });
  A.priveste([x, 4.6, 14.6], [x, 1, 2.6]);
  K.position.set(x, 0, z + 0.6); scena.add(K, sf, urs);
  urs.position.set(x - 3, 0, z + 0.4); urs.rotation.y = 0.7;
  gsap.from(sf.scale, { y: 0.01, duration: 0.7, ease: 'back.out(1.5)' });
  let dovleac = null, veche = null;
  // Cu cât lipsește mai mult, cu atât stă mai strâmb.
  const greu = (c, g = 0) => K.inclina(Math.max(-1, Math.min(1, (c.pus + g - c.dovleac) * 0.42)));
  const peTaler = (p) => { K.talere[1].attach(p); gsap.to(p.position, { x: 0.22, y: Y_TALER, z: 0.05, duration: 0.25 }); };
  const cantarim = (i) => (gata) => {
    const c = CANTAR[i], alt = (o, t) => { K.talere[t].add(o); o.position.set(t ? -0.2 : 0, Y_TALER, 0); gsap.from(o.position, { y: 0.4, duration: 0.4, ease: 'bounce.out' }); };
    [dovleac, ...(veche ?? [])].forEach((o) => o && gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => A.sterge(o) }));
    gsap.delayedCall(0.35, () => { dovleac = grup(dovleacul()); dovleac.scale.setScalar(0.75 + c.dovleac * 0.1); alt(dovleac, 0); const g = grup(greutatea(c.pus)); alt(g, 1); veche = [g]; greu(c); sunet.scartie(); });
    const taler = V(x + 1.4, 1.95 + Y_TALER, z + 0.6);
    return alegePiesa(A, {
      id: 'ferma-cantar', x: x + 0.1, z: z + 3.6, pas: 1.6, k: 1.15, cate: 1, gata, merge: (p) => maiGreu(c, p.fel) === 0, tavan: 4, perete: z + 0.6, sus: 0.6, peste: 0.8,
      piese: GREUTATI.map((g) => ({ fel: g, o: greutatea(g), prins: [1.3, 1.2, 1, [0, 0.25, 0]] })),
      loc: () => ({ la: taler.clone().add(V(0.22, 0, 0.05)), marime: [0.6, 0.5, 0.6] }),
      pus(p) { peTaler(p); veche.push(p); greu(c, p.fel); sunet.clopot(); gsap.delayedCall(0.7, () => { A.bine(V(x, 2.4, z + 1)); sunet.sonerie(); }); return 1.6; },
      gresit(p) { peTaler(p); greu(c, p.fel); sunet.scartie(); gsap.delayedCall(0.7, () => { sunet.boing(); gsap.to(dovleac.position, { y: '+=0.12', duration: 0.1, repeat: 3, yoyo: true }); }); gsap.delayedCall(1.2, sunet.hihi); gsap.delayedCall(1.6, () => { scena.attach(p); greu(c); }); return { dupa: 1.7, id: maiGreu(c, p.fel) > 0 ? 'ferma-prea-greu' : 'ferma-prea-usor' }; },
    });
  };
  const incarcam = (gata) => {
    const L1 = topeste(grup(lada(1.5))), LA = V(x + 3, 0, z + 0.7), mere = sir(LADA, (i) => { const m = marul(0.17); m.add(cutie(0.55, 0.7, 0.5, S.loc, [0, 0.1, 0])); m.children.at(-1).visible = false; m.position.set(x - 2.6 + (i % 5) * 1.15, 0.17, z + 2.4 + Math.floor(i / 5) * 1.05); scena.add(m); gsap.from(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: i * 0.05 }); return m; });
    L1.position.copy(LA); scena.add(L1); gsap.from(L1.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
    // Cinci în spate, cinci în față: lada plină înseamnă zece.
    return numara(A, { id: 'ferma-zece', lucruri: mere, raza: 70, gata, cifra: LA.clone().add(V(0.2, 1.7, 0)), duce(m, n) { gsap.to(m.scale, { x: 0.78, y: 0.78, z: 0.78, duration: 0.4 }); return arunca(m, LA.clone().add(V(-0.56 + ((n - 1) % 5) * 0.28, 0.42, n <= 5 ? -0.17 : 0.17)), 0.5, 0.9, sunet.poc); } });
  };
  const legam = (gata) => vedere(A, [[x, 3.8, 12.6], [x, 1.7, 1.2]], 0.8, () => alegePiesa(A, {
    id: 'ferma-steag', x: x - 0.1, z: z + 2, pas: 1.65, y0: 0.95, k: 1.3, cate: 2, gata, bun: (n) => FANIOANE[LIPSA[n]], tavan: 5, perete: SARBATOARE.z + 0.1, sus: 1, peste: 0.2,
    piese: ['rosu', 'galben', 'albastru'].map((fel) => ({ fel, o: fanion(fel), prins: [1.4, 1.3, 0.6, [0, -0.3, 0]] })),
    loc: (n) => ({ la: SARBATOARE.clone().add(fanionLa(LIPSA[n])), marime: [0.5, 0.6, 0.06], y: -0.3 }),
    pus(p) { sunet.clic(); gsap.fromTo(p.rotation, { x: -0.6 }, { x: 0, duration: 0.8, ease: 'elastic.out(1, .3)' }); A.bine(p.position.clone().add(V(0, 0.2, 0.5))); return 0.8; },
    gresit(p) { gsap.fromTo(p.rotation, { z: -0.5 }, { z: 0.5, duration: 0.2, repeat: 4, yoyo: true }); sunet.boing(); gsap.fromTo(sf.position, { y: 0 }, { y: -0.08, duration: 0.1, repeat: 5, yoyo: true }); gsap.delayedCall(0.8, sunet.hihi); return { dupa: 1.3, id: 'ferma-steag-nu' }; },
  }));
  // Fiecare animal atins își arată poanta.
  const petrecem = (gata) => {
    const vin = Object.values(facut.animale), LOCURI = { vaca: -2.6, porc: 1.4, oaie: 2.9, iepure: -1.2, gaina: 0.1 };
    let cat = 0;
    vin.forEach((a) => { cat = Math.max(cat, a.mergi([[x + LOCURI[a.fel], z + 2.9]], 3)); gsap.delayedCall(Math.hypot(a.position.x - x - LOCURI[a.fel], a.position.z - z - 2.9) / 3 + 0.1, () => gsap.to(a.rotation, { y: 0.15 - LOCURI[a.fel] * 0.08, duration: 0.3 })); });
    return vedere(A, [[x, 4.4, 14.6], [x, 1.35, 3]], cat + 0.4, () => numara(A, { id: 'ferma-petrecere', lucruri: vin, raza: 80, gata, la_sfarsit: 0.5, duce(a) { poanta(A, a); if (a.fel === 'vaca') sunet.vaca(); return 3.4; } }));
  };
  return insira(A, [cantarim(0), cantarim(1), incarcam, legam, petrecem], () => { urs.saluta(); urs.sare(3); Object.values(facut.animale).forEach((a) => { a.sare(3); suna(a.fel); }); A.bravo(BRAVO, 3.2); });
}
