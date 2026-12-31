// Runda 10: foișorul. Copilul alege unde stau cei patru stâlpi; acoperișul stă drept doar dacă mijlocul lui e între ei. Apoi vine ploaia.
import { S, T, grup, corp, cilindru, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { locuita } from './casa-stare.js';
import { podeaFoisor, stalpul, acoperisFoisor } from './creste-foisor-forme.js';
import { FOISOR, LOCURI_STALPI, STALPI, locStalp, golul, staDrept, undeStalp, ceMut } from '../creste.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { x: X, z: Z, h: H } = FOISOR, Y = FOISOR.jos + 0.05;
// Fața de sus a scândurilor, unde calcă urșii.
export const PE_JOS = FOISOR.jos + 0.025;
export const VEDE_FOISOR = [[X + 0.35, 5.9, 10.8], [X + 0.35, 1.3, Z + 0.4]];
export const inceputFoisor = (A, vedere = VEDE_FOISOR) => { locuita(A); A.L.lumineaza(X, 1); A.priveste(...vedere); };
const cuDeget = (B) => ({ jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e) });

export function foisorulNou(A) {
  const { L, scena } = A, urs = ursul({ mic: true }), pui = ursul({ mic: true, blana: '#c48a4e', vesta: '#2f74b8' }), acoperis = acoperisFoisor(), ACASA = [X + 4.3, 0.05, Z + 2.3], stalpi = [];
  let ploua = false, ud = 0;
  inceputFoisor(A);
  const podea = podeaFoisor(); podea.position.set(X, 0, Z);
  urs.casca.visible = pui.casca.visible = false;
  urs.position.set(X - 4, 0, Z + 1); urs.rotation.y = 0.5; pui.scale.setScalar(0.82); pui.position.set(X - 3.6, 0, Z + 2.5); pui.rotation.y = 0.8;
  acoperis.position.set(...ACASA); acoperis.scale.setScalar(0.6);
  scena.add(podea, urs, pui, acoperis);
  const locuri = Array.from({ length: LOCURI_STALPI }, (_, i) => { const [x, z] = locStalp(i), c = cilindru(0.36, 0.06, S.loc, [0, 0, 0], 'y', 0.36, 26), o = Object.assign(grup(c), { fel: i }); c.castShadow = false; o.position.set(X + x, Y + 0.02, Z + z); o.visible = false; scena.add(o); return o; });
  const arataLocuri = (da) => locuri.forEach((o) => { o.visible = da && !o.plin; });
  const pus = (o, i) => { o.locul = i; o.acasa = { x: X + locStalp(i)[0], y: Y, z: Z + locStalp(i)[1] }; };
  const undeSunt = () => stalpi.filter((o) => o.locul !== undefined).map((o) => o.locul);

  // Patru stâlpi dintr-o grămadă, fiecare unde vrea copilul.
  const punStalpii = (gata) => {
    const B = banc(A, { tavan: 4, sus: 0.4, perete: Z - 2.6, aproape: 130, rezerva: 150 }), cere = (nou = true) => { arataLocuri(true); A.cere('stalpi', 'creste-stalpi', nou); };
    // Culcați în iarbă; se ridică abia când sunt lăsați la loc. Se ia mereu cel de deasupra.
    [[0, 0.12], [0.26, 0.12], [0.52, 0.12], [0.26, 0.34]].forEach(([z, y], i) => { const o = stalpul(), g = grup(o); o.position.x = H / 2; o.rotation.z = Math.PI / 2; const p = B.vino(grup(g, prinde(H, 0.6, 0.5, [0, 0, 0])), X - 0.9, y, Z + 3.6 + z, i, 1); stalpi.push(Object.assign(p, { fel: 'stalp', o })); });
    const lista = [...stalpi];
    function urmatorul() {
      const p = lista.at(-1);
      B.seteaza(p ? [p] : [], locuri, (o, l) => {
        A.sta(); arataLocuri(false); lista.pop(); l.plin = true;
        const t = B.du(o, l.position.clone().setY(Y), () => { sunet.lemn(); A.bucati.praf(l.position, { cat: 5, raza: 0.3, marime: 0.6 }); pus(o, l.fel); if (lista.length) { urmatorul(); cere(false); } else gata(); }, 0.6);
        gsap.to(o.o.rotation, { z: 0, duration: t * 0.6 }); gsap.to(o.o.position, { x: 0, duration: t * 0.6 });
      });
    }
    urmatorul();
    gsap.delayedCall(1.1, cere);
    return { cadru: B.cadru, ...cuDeget(B), arata() { const p = B.libere()[0], l = B.goale(); if (p) arataMana(L.peEcran(p), L.peEcran(l[Math.floor(Math.random() * l.length)])); }, pas() { B.pune(B.libere()[0], locuri[undeStalp(undeSunt())]); }, proba: () => B.proba() };
  };

  // Acoperișul vine peste stâlpi. Dacă au rămas toți pe o parte, se apleacă, iar copilul mută unul.
  const punAcoperisul = (gata) => {
    const B = banc(A, { tavan: 4.4, sus: 0.6, perete: Z + 0.5, aproape: 220, rezerva: 170 }), M = banc(A, { tavan: 4, sus: 0.4, perete: Z - 2.6, aproape: 130, rezerva: 110 });
    const inel = corp(new T.TorusGeometry(FOISOR.acoperis - 0.15, 0.13, 8, 6), S.loc, [0, 0, 0], [Math.PI / 2, 0, 0]), loc = Object.assign(grup(inel), { fel: 'acoperis' }); inel.castShadow = false;
    loc.position.set(X, Y + H, Z); loc.visible = false; scena.add(loc);
    acoperis.acasa = { x: ACASA[0], y: ACASA[1], z: ACASA[2] }; acoperis.fel = 'acoperis';
    let acum = B;
    const cere = () => { acum = B; loc.visible = true; A.cere('acoperis', 'creste-acoperis'); }, cereMutat = () => { acum = M; arataLocuri(true); A.cere('muta', 'creste-muta'); };
    const inapoi = (apoi) => { gsap.to(acoperis.rotation, { x: 0, y: 0, z: 0, duration: 0.5 }); B.du(acoperis, acoperis.acasa, apoi, 0.6); gsap.to(acoperis.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.7, delay: 0.7, overwrite: true }); };
    B.seteaza([acoperis], [loc], () => {
      A.sta(); loc.visible = false;
      B.du(acoperis, loc.position, () => {
        sunet.lemn();
        const unde = undeSunt();
        if (staDrept(unde)) {
          A.bucati.praf(loc.position, { cat: 10, raza: 2, marime: 0.7 }); progres.tine('creste', { ...progres.tinut('creste'), stalpi: unde });
          A.bine(V(X, Y + H + 1.3, Z)); urs.sare(2); gsap.delayedCall(1.1, gata); return;
        }
        // Se apleacă spre golul dintre stâlpi, în jurul mijlocului lui, apoi se întoarce jos.
        const { spre } = golul(unde), ax = V(Math.sin(spre), 0, -Math.cos(spre)), q = { u: 0 };
        sunet.scartie();
        gsap.timeline({ onUpdate: () => acoperis.quaternion.setFromAxisAngle(ax, q.u) }).to(q, { u: 0.1, duration: 0.4, ease: 'sine.in' }).to(q, { u: 0.62, duration: 0.6, ease: 'bounce.out', onStart: () => gsap.delayedCall(0.2, () => { sunet.poc(); A.voce.spune('creste-apleaca', false); }) });
        gsap.delayedCall(2.2, () => { sunet.hihi(); inapoi(cereMutat); });
      }, 0.5);
    });
    M.seteaza(stalpi, locuri, (o, l) => {
      A.sta(); arataLocuri(false); locuri[o.locul].plin = false; l.plin = true;
      M.du(o, l.position.clone().setY(Y), () => { sunet.lemn(); pus(o, l.fel); cere(); }, 0.6);
    });
    gsap.delayedCall(0.5, cere);
    return {
      cadru: (s, t) => { B.cadru(s, t); }, jos: (e) => acum.muta.jos(e), misca: (e) => acum.muta.misca(e), sus: (e) => acum.muta.sus(e),
      arata() { if (acum === B) arataMana(L.peEcran(acoperis), L.peEcran(loc)); else arataMana(L.peEcran(stalpi[Math.floor(Math.random() * STALPI)]), L.peEcran(M.goale()[0])); },
      pas() { if (acum === B) { B.pune(acoperis, loc); return; } const m = ceMut(undeSunt()) ?? { de: stalpi[0].locul, la: M.goale()[0].fel }; M.pune(stalpi.find((o) => o.locul === m.de), locuri[m.la]); },
      proba: () => ({ ...acum.proba(), unde: undeSunt() }),
    };
  };
  const r = insira(A, [punStalpii, punAcoperisul], () => {
    // Vine ploaia: urșii fug sub acoperiș și rămân uscați.
    L.cerul.vreme('ploaie', 0.8); ploua = true;
    const t = urs.mergi([[X - 1.7, 0, Z + 2.6], [X - 0.65, PE_JOS, Z + 0.7]], 3); pui.mergi([[X + 0.1, 0, Z + 3], [X + 0.45, PE_JOS, Z + 0.6]], 3.4);
    gsap.delayedCall(t + 0.4, () => { gsap.to([urs.rotation, pui.rotation], { y: 0.1, duration: 0.3 }); urs.saluta(); });
    gsap.delayedCall(5, () => { ploua = false; L.cerul.vreme('zi', 1.2); pui.sare(2); A.bine(V(X, Y + 1.7, Z + 1)); });
    A.bravo('creste-foisor', 7);
  });
  return { ...r, cadru(s, t) {
    r.cadru(s, t);
    if (!ploua || (ud += s) < 0.03) return;
    ud = 0; sunet.bucla('apa', 0.25);
    // Picăturile se opresc pe acoperiș, nu trec prin el.
    for (let i = 0; i < 4; i++) { const x = X - 5.5 + Math.random() * 12, z = Z - 2.5 + Math.random() * 7, d = Math.hypot(x - X, z - Z), y = d < FOISOR.acoperis ? Y + H + FOISOR.coama * (1 - d / FOISOR.acoperis) : 0.02; A.bucati.arunca(S.apa, V(x + 0.3, 7.5, z), V(x, y, z), { arc: 0, risipa: 0, durata: 0.4, marime: 0.7 }); }
  } };
}
