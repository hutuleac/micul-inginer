// Runda 11: petrecerea. Câte un scaun și o farfurie pentru fiecare urs, apoi becurile: un singur loc gol le stinge pe toate.
import { S, T, grup, corp, cilindru, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira, cifre } from './bloc-banc.js';
import { inceputFoisor } from './creste-foisor.js';
import { masa, scaunul, tava, peTava, becul, sirul, punctSir, laLoc, PE_JOS, BLAT, SEZUT, R_SCAUN, R_FARFURIE, BATERIE } from './creste-petrecere-forme.js';
import { FOISOR, MUSAFIRI, BECURI, BECURI_LIPSA, tavile, cumAjung, panaUnde, tBec, laMasa, unghiScaun } from '../creste.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { x: X, z: Z } = FOISOR, FATA = Z + 3.35;
const VEDE = [[X - 0.1, 4.7, 9.2], [X - 0.1, 1.4, Z + 0.4]];
const HAINE = [{}, { blana: '#c48a4e', vesta: '#2f74b8' }, { blana: '#5f3b22', vesta: '#5c9440' }, { blana: '#e0c39a', vesta: '#e0457b' }], MARIME = 0.84;
const cuDeget = (B) => ({ cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e) });

export function petrecerea(A) {
  const { L, scena } = A, n = amesteca(MUSAFIRI)[0], C = grup(masa(), sirul()), numere = cifre(A);
  progres.tine('creste', { ...progres.tinut('creste'), musafiri: n });
  inceputFoisor(A, VEDE);
  // Lumina becurilor stă de la început în scenă, stinsă: adăugată pe parcurs, ar opri imaginea o clipă.
  const lumina = new T.PointLight('#ffd08a', 0, 11, 1.3); lumina.position.set(X, 2.25, Z + 1.7); scena.add(lumina);
  C.position.set(X, 0, Z); C.children[0].position.y = PE_JOS; scena.add(C);
  // Musafirii așteaptă pe iarbă, de o parte și de alta; fiecare are locul de pe partea lui.
  const stau = (n === 3 ? [[-4.1, 1], [3.4, 2], [4.2, 0.9]] : [[-4.2, 0.5], [-3.5, 1.9], [3.5, 1.9], [4.2, 0.5]]);
  const ursi = stau.map(([x, z], i) => { const u = ursul({ ...HAINE[i], mic: true }); u.casca.visible = false; u.scale.setScalar(MARIME); u.position.set(X + x, 0, Z + z); u.rotation.y = x < 0 ? 0.5 : -0.5; scena.add(u); return u; });
  const asezat = (u, i) => { const [x, z] = laMasa(i, n, R_SCAUN - 0.02); u.picioare.forEach((p) => gsap.to(p.rotation, { x: -1.45, duration: 0.25 })); gsap.to(u.rotation, { y: -unghiScaun(i, n) - Math.PI / 2, duration: 0.3 }); gsap.to(u.position, { x: X + x, z: Z + z, y: PE_JOS + SEZUT + 0.09 - 0.32 * MARIME, duration: 0.3, ease: 'power1.out', onComplete: () => sunet.prinde() }); };

  // Câte un scaun pentru fiecare: la fiecare scaun pus vine un urs și se așază.
  const scaunele = (gata) => {
    const B = banc(A, { tavan: 3, sus: 0.4, perete: Z - 1.6, aproape: 150, rezerva: 120 });
    const locuri = ursi.map((_, i) => { const c = cilindru(0.34, 0.06, S.loc, [0, 0, 0], 'y', 0.34, 26), o = Object.assign(grup(c), { fel: i }); c.castShadow = false; laLoc(o, i, n, R_SCAUN, PE_JOS + 0.03); o.position.add(V(X, 0, Z)); o.visible = false; scena.add(o); return o; });
    const piese = ursi.map((_, i) => Object.assign(B.vino(grup(scaunul(), prinde(0.8, 1, 0.7, [0, 0.45, 0])), X + (i - (n - 1) / 2) * 1.25, 0, FATA, i, 1), { fel: 'scaun' }));
    const cere = (nou = true) => { locuri.forEach((o) => { o.visible = !o.plin; }); A.cere('scaune', 'creste-scaune', nou); };
    let asezati = 0;
    B.seteaza(piese, locuri, (p, l) => {
      l ??= B.goale()[0]; // cu un singur loc rămas, atingerea vine fără el
      A.sta(); locuri.forEach((o) => { o.visible = false; }); p.pus = l.plin = true;
      const i = l.fel, u = ursi[i], [x, z] = laMasa(i, n, R_SCAUN);
      gsap.to(p.rotation, { y: l.rotation.y, duration: 0.8 });
      B.du(p, V(X + x, PE_JOS, Z + z), () => {
        sunet.lemn();
        const t = u.mergi([[X + (stau[i][0] < 0 ? -2.3 : 2.3), PE_JOS, Z - 0.7], [X + x * 1.02, PE_JOS, Z + z + 0.1]], 3.6);
        gsap.delayedCall(t, () => { asezat(u, i); if (++asezati === n) { A.bine(V(X, 1.8, Z)); gsap.delayedCall(1, gata); } });
        if (piese.some((o) => !o.pus)) cere(false);
      }, 0.7);
    });
    gsap.delayedCall(1.2, cere);
    return { ...cuDeget(B), arata() { const p = B.libere()[0], l = B.goale(); if (p) arataMana(L.peEcran(p), L.peEcran(l[Math.floor(Math.random() * l.length)])); }, pas() { const p = B.libere()[0]; if (p) B.pune(p, B.goale()[0]); }, proba: () => B.proba() };
  };

  // Ce tavă are câte farfurii trebuie: se împart, iar copilul vede dacă ajung.
  const farfuriile = (gata) => {
    const B = banc(A, { tavan: 3.2, sus: 0.5, perete: Z + 1.2, aproape: 190, rezerva: 140 });
    const inel = corp(new T.TorusGeometry(0.62, 0.07, 10, 36), S.loc, [0, 0, 0], [Math.PI / 2, 0, 0]), loc = Object.assign(grup(inel), { fel: 'masa' }); inel.castShadow = false;
    loc.position.set(X, BLAT + 0.05, Z); loc.visible = false; scena.add(loc);
    const tavi = amesteca(tavile(n)).map((k, i) => { const o = tava(k); o.add(prinde(1.7, 0.7, 1.1, [0, 0.2, 0])); return B.vino(o, X + (i - 1) * 2.3, 0.01, FATA, i, 1.12); });
    const cere = () => { loc.visible = true; A.cere('farfurii', 'creste-farfurii'); };
    B.seteaza(tavi, [loc], (p) => {
      A.sta(); loc.visible = false;
      B.du(p, V(X, BLAT + 0.02, Z + 0.1), () => {
        const ce = cumAjung(p.fel, n);
        sunet.lemn(); gsap.to(p.fund.scale, { x: 0.01, z: 0.01, duration: 0.3, delay: 0.35, onComplete: () => { p.fund.visible = false; } });
        p.farfurii.forEach((f, i) => {
          const la = i < n ? laMasa(i, n, R_FARFURIE) : [0, 0.4], v = V(X + la[0], BLAT, Z + la[1]).sub(p.position);
          gsap.to(f.position, { x: v.x, z: v.z, duration: 0.35, delay: 0.15 + i * 0.22, ease: 'sine.inOut' });
          gsap.timeline({ delay: 0.15 + i * 0.22 }).to(f.position, { y: v.y + 0.3, duration: 0.18 }).to(f.position, { y: v.y, duration: 0.17, onComplete: () => sunet.ton(420 + i * 70) });
        });
        const t = 0.7 + p.farfurii.length * 0.22;
        if (ce === 'bun') {
          p.pus = true;
          tavi.filter((o) => o !== p).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: t, onComplete: () => { o.visible = false; } }));
          // Numărăm împreună, apoi vine tortul.
          ursi.forEach((u, i) => gsap.delayedCall(t + i * 0.45, () => { sunet.ton(500 + i * 90); const c = numere.pune(i + 1, () => u.position.clone().add(V(0, 1.35, 0)), { marime: 0.8 }); gsap.delayedCall(n * 0.45 + 0.9, () => c.sterge()); }));
          gsap.delayedCall(t + n * 0.45, () => { p.farfurii.forEach((f) => { f.tort.visible = true; gsap.from(f.tort.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, ease: 'back.out(2)' }); }); A.bine(V(X, 1.7, Z)); });
          gsap.delayedCall(t + n * 0.45 + 1.5, gata);
          return;
        }
        gsap.delayedCall(t, () => {
          A.voce.spune(ce === 'putine' ? 'creste-putine' : 'creste-multe', false); sunet.boing();
          if (ce === 'putine') { const u = ursi[n - 1], y = u.rotation.y; gsap.timeline().to(u.rotation, { y: y + 0.35, duration: 0.14, repeat: 5, yoyo: true }).to(u.rotation, { y, duration: 0.1 }); u.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2.4, duration: 0.25, repeat: 1, repeatDelay: 0.8, yoyo: true })); } else { const f = p.farfurii.at(-1); gsap.to(f.position, { y: '+=0.22', duration: 0.16, repeat: 5, yoyo: true }); }
        });
        gsap.delayedCall(t + 1.8, () => {
          sunet.hihi(); p.fund.visible = true; p.fund.scale.set(1, 1, 1);
          p.farfurii.forEach((f, i) => { const [x, y, z] = peTava(i); gsap.killTweensOf(f.position); gsap.to(f.position, { x, y, z, duration: 0.3 }); });
          B.du(p, p.acasa, cere, 0.4); gsap.to(p.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 0.4, delay: 1.5, overwrite: true });
        });
      }, 0.5);
    });
    gsap.delayedCall(1, cere);
    return { ...cuDeget(B), arata: () => arataMana(L.peEcran(amesteca(B.libere())[0]), L.peEcran(loc)), pas: () => B.pune(tavi.find((o) => cumAjung(o.fel, n) === 'bun'), loc), proba: () => ({ ...B.proba(), bun: n }) };
  };

  // Toate becurile sunt pe același fir. Curentul pleacă din baterie și se oprește la primul loc gol.
  const lipsa = amesteca([...Array(BECURI).keys()]).slice(0, BECURI_LIPSA), becuri = Array.from({ length: BECURI }, (_, i) => becul(i));
  becuri.forEach((o, i) => { if (!lipsa.includes(i)) { o.position.copy(punctSir(tBec(i))); C.add(o); } });
  const becurile = (gata) => {
    const B = banc(A, { tavan: 3.4, sus: 0.4, perete: Z + 2.6, aproape: 150, rezerva: 150 });
    L.cerul.vreme('amurg', 1.6);
    const scanteie = corp(new T.SphereGeometry(0.1, 14, 10), new T.MeshStandardMaterial({ color: '#fff3a0', emissive: '#ffe04a', emissiveIntensity: 3 })); scanteie.castShadow = false; scanteie.visible = false; C.add(scanteie);
    const locuri = lipsa.map((i) => { const c = corp(new T.SphereGeometry(0.2, 16, 12), S.loc), o = Object.assign(grup(c), { fel: i }); c.castShadow = false; o.position.copy(punctSir(tBec(i))).add(V(X, -0.16, Z)); o.visible = false; scena.add(o); return o; });
    // Originea piesei e la mijlocul becului, ca la loc.
    const piese = lipsa.map((i, k) => { const b = becuri[i]; b.position.set(0, 0.16, 0); return Object.assign(B.vino(grup(b, prinde(0.7, 0.7, 0.5, [0, 0, 0])), X + (k - 1) * 1.7, 0.22, FATA, k, 1.7), { fel: 'bec', b }); });
    const goale = () => locuri.filter((o) => !o.plin).map((o) => o.fel);
    let spus = false;
    const cere = (nou = true) => { locuri.forEach((o) => { o.visible = !o.plin; }); A.cere('becuri', 'creste-becuri', nou); };
    // Întoarce cât durează drumul scânteii.
    function trimite() {
      const pana = panaUnde(goale()), sfarsit = pana === BECURI ? 0.999 : tBec(pana), cap = punctSir(0), d = 0.35 + sfarsit * 1.3, q = { t: 0 };
      scanteie.visible = true; scanteie.position.set(BATERIE[0], 0.6, BATERIE[2]); sunet.zap();
      gsap.timeline().to(scanteie.position, { x: cap.x, y: cap.y, z: cap.z, duration: 0.35, ease: 'none' }).to(q, { t: sfarsit, duration: d - 0.35, ease: 'none', onUpdate() { scanteie.position.copy(punctSir(q.t)); if (pana === BECURI) becuri.forEach((b, i) => b.aprinde(q.t >= tBec(i) ? 1 : 0)); }, onComplete() { scanteie.visible = false; } });
      return d;
    }
    B.seteaza(piese, locuri, (p, l) => {
      l ??= B.goale()[0]; A.sta(); locuri.forEach((o) => { o.visible = false; }); p.pus = l.plin = true;
      B.du(p, l.position, () => {
        sunet.prinde();
        // Fiecare bec se aprinde la locul lui de pe fir, nu după culoare.
        becuri[l.fel] = p.b; const t = trimite(), gol = panaUnde(goale());
        if (gol === BECURI) { gsap.delayedCall(t, () => { L.cerul.vreme('noapte', 1.4); gsap.to(lumina, { intensity: 13, duration: 1 }); sunet.lumina(); A.bine(V(X, 2.4, Z + 2.4)); gsap.delayedCall(0.8, gata); }); return; }
        gsap.delayedCall(t, () => { sunet.jos(); A.bucati.scantei(punctSir(tBec(gol)).add(V(X, 0, Z))); if (!spus) { spus = true; A.voce.spune('creste-bec-gol', false); } });
        gsap.delayedCall(t + 0.7, () => cere(false));
      }, 0.25);
    });
    gsap.delayedCall(1.8, () => { trimite(); }); gsap.delayedCall(3, cere);
    return { ...cuDeget(B), arata() { const p = B.libere()[0], l = B.goale(); if (p) arataMana(L.peEcran(p), L.peEcran(l[0])); }, pas() { const p = B.libere()[0]; if (p) B.pune(p, B.goale()[0]); }, proba: () => B.proba() };
  };
  const r = insira(A, [scaunele, farfuriile, becurile], () => {
    ursi.forEach((u, i) => gsap.delayedCall(i * 0.25, () => u.saluta()));
    gsap.delayedCall(1.6, () => ursi.forEach((u, i) => gsap.to(u.position, { y: '+=0.12', duration: 0.18, delay: (i % 2) * 0.18, repeat: 9, yoyo: true })));
    A.bravo('creste-petrecere', 5.5);
  });
  return { ...r, cadru(s, t) { r.cadru(s, t); numere.cadru(); } };
}
