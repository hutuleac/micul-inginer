// Runda 5: ușa garajului. Copilul montează șina, rolele și motorul; telecomanda se poate apăsa oricând, iar ușa arată ce lipsește.
import { S, T, grup, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { sina, rola, motorul, usaGaraj, telecomanda } from './creste-garaj-forme.js';
import { inceputGaraj } from './creste-garaj.js';
import { GARAJ, PIESE_USA, USA_G, urmareUsa } from '../creste.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), JOS = 0.08;
export const VEDE_USA = [[17.2, 5.4, 21.5], [13.4, 1.4, 5]], LOC_TELE = V(18.3, 0.8, 9);
// Cele zece role, câte două la fiecare panou; ca piesă, vin patru, mari cât să le prinzi.
const roleMari = () => grup([[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]].map(([x, y]) => { const o = rola(); o.position.set(x, y, 0); o.scale.setScalar(3); return o; }));
const rolele = () => grup(Array.from({ length: USA_G.panouri * 2 }, (_, i) => { const o = rola(), k = i % 2 ? 1 : -1; o.position.set(USA_G.x, (Math.floor(i / 2) + 0.5) * USA_G.pas, k * 1.47); return o; }));
// Mijlocul fiecărei piese, față de prag, și cât se vede din ea când o prinzi.
const FEL = { sina: { fa: sina, mij: [-1.9, 1.5, 0], prinde: [3.6, 2.6, 3], k: 0.52 }, role: { fa: rolele, piesa: roleMari, mij: [USA_G.x, 1.3, 0], prinde: [1.5, 1.5, 0.6], k: 0.95 }, motor: { fa: motorul, piesa: () => peMijloc(motorul(true), [-4.45, 2.2, 0]), mij: [-4.3, 2.35, 0], prinde: [1.6, 1, 1], k: 1.15 } };
const peMijloc = (o, [x, y, z]) => { o.position.set(-x, -y, -z); return o; };

export function pornesteUsa(u, k, durata, ease = 'sine.inOut') {
  const q = { k: u.k ?? 0 };
  gsap.to(q, { k, duration: durata, ease, onUpdate() { u.k = q.k; u.deschide(q.k); sunet.bucla('electric', 0.7); } });
  return durata;
}
export const punTelecomanda = (A) => { const o = telecomanda(); o.position.copy(LOC_TELE); o.rotation.set(-0.12, 0.12, 0); A.scena.add(grup(o)); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.6)' }); return o; };

const monteaza = (A, u, tele, urs) => (gata) => {
  const { L, scena } = A, B = banc(A, { tavan: 5, sus: 0.8, perete: 6, aproape: 150, rezerva: 110 }), puse = [];
  const locuri = PIESE_USA.map((fel) => {
    const { fa, mij } = FEL[fel], o = peMijloc(fa(), mij), g = Object.assign(grup(grup(o)), { fel });
    o.traverse((q) => { if (q.isMesh) { q.material = S.loc; q.castShadow = q.receiveShadow = false; } });
    g.position.set(GARAJ.x + mij[0], JOS + mij[1], GARAJ.z + mij[2]);
    scena.add(g); return g;
  });
  const Y = { sina: 0.75, role: 0.6, motor: 0.3 };
  const piese = amesteca([...PIESE_USA]).map((fel, i) => { const f = FEL[fel]; return Object.assign(B.vino(grup(f.piesa?.() ?? peMijloc(f.fa(), f.mij), prinde(...f.prinde, [0, 0, 0])), 10.9 + i * 2.45, Y[fel], 10, i, f.k), { fel }); });
  let peTele = false;
  const cere = (nou = true) => A.cere('usa', 'creste-usa', nou);
  B.seteaza(piese, locuri, (p, unde) => {
    const t = unde ?? locuri.find((o) => o.fel === p.fel), bun = t.fel === p.fel;
    A.sta(); t.visible = false;
    B.du(p, t.position, () => {
      if (!bun) {
        sunet.boing();
        gsap.timeline().to(p.rotation, { z: 0.12, duration: 0.09, repeat: 5, yoyo: true }).to(p.rotation, { z: 0, duration: 0.1 });
        gsap.delayedCall(0.7, () => { sunet.hihi(); B.du(p, p.acasa, () => { t.visible = true; cere(false); }, 0.8); gsap.to(p.scale, { x: FEL[p.fel].k, y: FEL[p.fel].k, z: FEL[p.fel].k, duration: 0.6, delay: 0.4, overwrite: true }); });
        return;
      }
      p.pus = t.plin = true; puse.push(p.fel);
      p.visible = false; u.are(puse);
      sunet.prinde(); A.bucati.scantei(t.position);
      cere(false);
    }, 0.6);
  });
  // Locul gol al piesei care lipsește tresare, după ce s-a văzut urmarea.
  const arataGolul = (fel) => { const t = locuri.find((o) => o.fel === fel); gsap.fromTo(t.scale, { x: 1, y: 1, z: 1 }, { x: 1.12, y: 1.12, z: 1.12, duration: 0.22, repeat: 5, yoyo: true }); };
  function apasa() {
    if (A.stare !== 'usa') return;
    A.sta(); tele.apasa(); sunet.clic(); sunet.ton(880);
    const ce = urmareUsa(puse), f = u.foaie, gol = (fel, id) => { A.voce.spune(id, false); arataGolul(fel); };
    if (ce === 'nimic') {
      gsap.fromTo(f.position, { x: 0 }, { x: 0.03, duration: 0.07, repeat: 5, yoyo: true, delay: 0.3 });
      gsap.delayedCall(0.9, () => { sunet.hihi(); gol('motor', 'creste-usa-motor'); });
      gsap.delayedCall(2.3, () => cere(false));
    } else if (ce === 'cade') {
      // Se ridică strâmb, fără nimic care s-o țină, apoi cade la loc.
      gsap.to(f.position, { y: 1.15, duration: 1.1, ease: 'power1.in', onUpdate() { sunet.bucla('electric', 0.7); } });
      gsap.to(f.rotation, { x: 0.13, duration: 0.18, delay: 0.5, repeat: 3, yoyo: true });
      gsap.to(f.position, { y: 0, duration: 0.5, delay: 1.5, ease: 'bounce.out' });
      gsap.to(f.rotation, { x: 0, duration: 0.3, delay: 1.5 });
      gsap.delayedCall(1.7, () => { sunet.buf(); A.bucati.praf(V(GARAJ.x, 0.2, GARAJ.z + 1), { cat: 14, raza: 1.6, marime: 1.1 }); });
      gsap.delayedCall(2.2, () => { sunet.hihi(); gol('sina', 'creste-usa-sina'); });
      gsap.delayedCall(3.5, () => cere(false));
    } else if (ce === 'freaca') {
      const q = { k: 0 };
      sunet.scrasnet();
      gsap.timeline({ onUpdate: () => u.deschide(q.k) }).to(q, { k: 0.45, duration: 1.5, ease: 'steps(9)' }).to(q, { k: 0.42, duration: 0.07, repeat: 7, yoyo: true }).to(q, { k: 0, duration: 0.7, ease: 'power1.in' });
      gsap.delayedCall(0.8, sunet.scrasnet);
      gsap.delayedCall(2.9, () => { sunet.buf(); sunet.hihi(); gol('role', 'creste-usa-role'); });
      gsap.delayedCall(4.1, () => cere(false));
    } else {
      const t = pornesteUsa(u, 1, 2.4);
      u.motor.bec(1);
      gsap.delayedCall(t, () => { A.bine(V(GARAJ.x, 2.6, GARAJ.z)); urs.sare(2); });
      gsap.delayedCall(t + 1, gata);
    }
  }
  gsap.delayedCall(1.2, cere);
  return {
    cadru: B.cadru,
    jos(e) { peTele = L.ceAtinge(e, [...B.libere(), tele], 120) === tele; if (!peTele) B.muta.jos(e); },
    misca(e) { if (!peTele) B.muta.misca(e); },
    sus(e) { if (!peTele) { B.muta.sus(e); return; } peTele = false; if (e.type !== 'pointercancel') apasa(); },
    arata() { const p = B.libere()[0]; arataMana(L.peEcran(p ?? tele)); },
    pas() { const p = B.libere()[0]; if (p) B.pune(p, B.goale().find((t) => t.fel === p.fel)); else apasa(); },
    proba: () => ({ ...B.proba(), tele: L.peEcran(tele), puse: [...puse] }),
  };
};
// O apăsare pe telecomandă, atât: la închis aici, la deschis și la închis când se parchează.
export const peTelecomanda = (A, u, tele, k, id, stare) => (gata) => {
  const apasa = () => { if (A.stare !== stare) return; A.sta(); tele.apasa(); sunet.clic(); sunet.ton(880); const t = pornesteUsa(u, k, 2); gsap.delayedCall(t, () => { if (!k) { sunet.buf(); u.motor.bec(0); } else u.motor.bec(1); gata(); }); };
  let prins = false;
  A.cere(stare, id);
  return {
    jos(e) { prins = !!A.L.ceAtinge(e, [tele, u], 130); }, misca() {}, sus(e) { if (prins && e.type !== 'pointercancel') apasa(); prins = false; },
    arata: () => arataMana(A.L.peEcran(tele)), pas: apasa, proba: () => ({ tele: A.L.peEcran(tele) }),
  };
};
export function usaGarajului(A) {
  const { facut } = A, u = usaGaraj(), urs = ursul({ mic: true });
  inceputGaraj(A, VEDE_USA);
  u.are([]); u.deschide(0); facut.garaj.add(u);
  facut.garaj.arata(false, 1);
  urs.casca.visible = false; urs.position.set(16.3, 0, 7.5); urs.rotation.y = 0.2; A.scena.add(urs);
  const tele = punTelecomanda(A);
  return insira(A, [monteaza(A, u, tele, urs), peTelecomanda(A, u, tele, 0, 'creste-usa-inchide', 'inchide')], () => {
    facut.garaj.arata(true); urs.saluta(); A.bine(V(GARAJ.x, 1.6, GARAJ.z)); A.bravo('creste-usa-gata', 3);
  });
}
