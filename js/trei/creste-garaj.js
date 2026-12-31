// Runda 4: garajul. Mașina familiei probează scheletul ales; apoi vin pereții și acoperișul.
import { S, T, grup, cutie, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { macara } from './macara.js';
import { locuita } from './casa-stare.js';
import { schelet, lateral, spatele, acoperisGaraj, masinaFamiliei, PARTI } from './creste-garaj-forme.js';
import { GARAJ, GARAJE, MASINA, probaGaraj, opreste } from '../creste.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), JOS = 0.08;
export const VEDE_GARAJ = [[16, 7, 28.5], [15.6, 1.9, 3]], VEDE_APROAPE = [[15.6, 7.2, 25], [14.2, 1.1, 5]], ASTEAPTA = 19.6;
export const inceputGaraj = (A, vedere = VEDE_GARAJ) => { locuita(A); A.L.lumineaza(14); A.priveste(...vedere); };
// Mașina merge la `x`; întoarce cât durează.
export function condu(m, x, durata, ease = 'power1.inOut') { gsap.killTweensOf(m.position, 'x'); gsap.to(m.position, { x, duration: durata, ease, onUpdate() { sunet.bucla('electric', 0.5); } }); return durata; }

const alegeGaraj = (A, auto) => (gata) => {
  const { scena } = A, m = macara(4, { x: 14.8, z: -5 }), B = banc(A, { macara: m, tavan: 5, sus: 0.6, perete: -1.6, aproape: 210, rezerva: 150 });
  m.odihna.set(14.8, 0, 1);
  scena.add(m.tot);
  const loc = Object.assign(grup(cutie(6.3, 0.03, 3.4, S.loc, [0, 0, 0])), { fel: 'placa' });
  loc.children[0].castShadow = false; loc.position.set(GARAJ.x - 3.2, JOS + 0.03, GARAJ.z); scena.add(loc);
  // Originea e la mijlocul lui: așa se apucă de unde îl vezi.
  const cadre = amesteca(Object.keys(GARAJE)).map((fel, i) => { const g = GARAJE[fel], o = schelet(g); o.position.x = g.l / 2; const p = B.vino(grup(o, prinde(g.l, g.h, 3.2, [0, g.h / 2, 0])), 11.6 + i * 5.9, 0, -1.6, i, 1); return Object.assign(p, { fel, sus: g.h + 0.4 }); });
  const cere = () => A.cere('garaj', 'creste-garaj');
  B.seteaza(cadre, [loc], (p) => {
    A.sta(); loc.visible = false;
    B.du(p, { x: GARAJ.x - GARAJE[p.fel].l / 2, y: JOS, z: GARAJ.z }, () => { sunet.buf(); A.bucati.praf(V(GARAJ.x - 2.5, 0.2, GARAJ.z + 1.6), { cat: 12, raza: 2.2, marime: 1.1 }); intra(p); }, 2);
  });
  function intra(p) {
    const ce = probaGaraj(GARAJE[p.fel]), t = 0.35 + condu(auto, opreste(ce), 2.1, ce === 'bun' ? 'power1.inOut' : 'power1.in');
    if (ce === 'bun') {
      p.pus = true;
      gsap.delayedCall(t, () => { sunet.claxon(); A.bine(V(GARAJ.x - 2, 2.2, GARAJ.z)); cadre.filter((o) => o !== p).forEach((o, i) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: 0.2 + i * 0.1, ease: 'back.in(1.6)', onComplete: () => A.sterge(o) })); });
      gsap.delayedCall(t + 1.3, () => condu(auto, ASTEAPTA + 1.4, 1.5));
      gsap.delayedCall(t + 1.1, () => gsap.to(m.tot.position, { x: 60, duration: 1.8, ease: 'power1.in', onComplete: () => { m.tot.visible = false; } }));
      gsap.delayedCall(t + 1.6, gata);
      return;
    }
    gsap.delayedCall(t - 0.35, () => {
      sunet.boing();
      const lovit = ce === 'scurt' ? p : auto.bagaje;
      gsap.timeline().to(lovit.rotation, { z: ce === 'scurt' ? 0.05 : -0.12, duration: 0.1, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(lovit.rotation, { z: 0, duration: 0.1 });
      if (ce === 'scund') gsap.fromTo(auto.bagaje.position, { x: 0 }, { x: 0.28, duration: 0.16, repeat: 1, yoyo: true });
      gsap.delayedCall(0.3, () => A.voce.spune(ce === 'scurt' ? 'creste-garaj-scurt' : 'creste-garaj-scund', false));
    });
    gsap.delayedCall(t + 1.7, () => { sunet.hihi(); condu(auto, ASTEAPTA, 1.3); });
    gsap.delayedCall(t + 2.6, () => B.du(p, p.acasa, () => { loc.visible = true; cere(); }, 2));
  }
  gsap.delayedCall(0.9, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna arată toate variantele pe rând, nu una anume.
    arata: () => arataMana(A.L.peEcran(amesteca(B.libere())[0]), A.L.peEcran(loc)),
    pas() { B.pune(cadre.find((o) => probaGaraj(GARAJE[o.fel]) === 'bun'), loc); },
    proba: () => ({ ...B.proba(), bun: 'bun' }),
  };
};
// ---- pereții și acoperișul ----
const FEL = { lateral: { fa: lateral, h: GARAJE.bun.h, prinde: [5.2, 2.9, 0.8] }, spate: { fa: spatele, h: GARAJE.bun.h, prinde: [1.4, 2.9, 3] }, acoperis: { fa: acoperisGaraj, h: 1, prinde: [5.8, 1.2, 4] } };
const inchide = (A, urs) => (gata) => {
  const { scena } = A, B = banc(A, { tavan: 5, sus: 0.9, perete: 5.5, aproape: 170, rezerva: 110 }), K = 0.5;
  A.priveste(...VEDE_APROAPE, 1);
  const locuri = Object.entries(PARTI).map(([id, [x, y, z]]) => {
    const fel = id === 'departe' ? 'lateral' : id, o = FEL[fel].fa(), g = Object.assign(grup(o), { fel, id2: id, tinta: V(GARAJ.x + x, JOS + y, GARAJ.z + z) });
    o.traverse((q) => { if (q.isMesh) { q.material = S.loc; q.castShadow = q.receiveShadow = false; } });
    o.position.y = -FEL[fel].h / 2;
    g.position.copy(g.tinta).y += FEL[fel].h / 2;
    scena.add(g); return g;
  });
  // Originea piesei e la mijlocul ei, ca la loc: distanța dintre ele se vede cum e.
  const piese = amesteca(['lateral', 'lateral', 'spate', 'acoperis']).map((fel, i) => { const f = FEL[fel], o = f.fa(); o.position.y = -f.h / 2; return Object.assign(B.vino(grup(o, prinde(...f.prinde, [0, 0, 0])), 9.2 + i * 3.3, (f.h / 2) * K, 10.6, i, K), { fel }); });
  const cere = (nou = true) => A.cere('parti', 'creste-pereti', nou);
  B.seteaza(piese, locuri, (p, unde) => {
    const t = unde && unde.fel === p.fel ? unde : unde ?? locuri.find((o) => o.fel === p.fel && !o.plin), bun = t.fel === p.fel;
    A.sta(); t.visible = false;
    B.du(p, bun ? t.position : t.position.clone().setY(t.position.y + 0.25), () => {
      if (!bun) {
        sunet.boing();
        gsap.timeline().to(p.rotation, { z: 0.08, duration: 0.09, repeat: 5, yoyo: true }).to(p.rotation, { z: 0, duration: 0.1 });
        gsap.delayedCall(0.8, () => { sunet.hihi(); B.du(p, p.acasa, () => { t.visible = true; cere(); }, 1.2); gsap.to(p.scale, { x: K, y: K, z: K, duration: 0.6, delay: 0.4, overwrite: true }); });
        return;
      }
      p.pus = t.plin = true;
      sunet.lemn(); A.bucati.scantei(t.position);
      if (locuri.some((o) => !o.plin)) { cere(); return; }
      A.bine(V(GARAJ.x - 2, 3.6, GARAJ.z)); urs.sare(2);
      gsap.delayedCall(0.9, gata);
    }, 1);
  });
  gsap.delayedCall(1, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => { const p = B.libere()[0]; if (p) arataMana(A.L.peEcran(p)); },
    pas() { const p = B.libere()[0]; B.pune(p, B.goale().find((t) => t.fel === p.fel)); },
    proba: () => B.proba(),
  };
};
export function garajul(A) {
  inceputGaraj(A);
  const auto = masinaFamiliei(), urs = ursul({ mic: true });
  auto.position.set(ASTEAPTA, 0.05, GARAJ.z);
  urs.casca.visible = false; urs.position.set(23.2, 0, 8.4); urs.rotation.y = -0.7;
  A.scena.add(auto, urs);
  const r = insira(A, [alegeGaraj(A, auto), inchide(A, urs)], () => {
    urs.saluta(); sunet.claxon();
    A.priveste(...VEDE_GARAJ, 1.6);
    gsap.delayedCall(0.6, () => condu(auto, 34, 2.4, 'power2.in'));
    A.bravo('creste-garaj-gata', 3.4);
  }), { cadru } = r;
  return { ...r, cadru(s, t) { auto.cadru(); cadru(s, t); } };
}
