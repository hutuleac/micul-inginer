// Runda 1: în groapă încape o singură formă de piscină; macaraua o coboară. Apoi scărița și toboganul, la locul lor.
import { S, T, grup, prinde } from './santier.js';
import { banc } from './bloc-banc.js';
import { macara } from './macara.js';
import { locuita } from './casa-stare.js';
import { piscina, discul, scarita, toboganul, pune, LOC_SCARITA, LOC_TOBOGAN } from './creste-straturi.js';
import { GOL, FORME, ADANC, incape } from '../creste.js';
import { amesteca } from '../logica.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.52, FATA = 6.9;
export const VEDE_PISCINA = [[-11.4, 10.6, 26.5], [-11.4, 1.9, 0.6]];

export function alegePiscina(A) {
  const { scena, facut } = A, forma = facut.forma, m = macara(4, { x: GOL.x, z: -4.2 }), B = banc(A, { macara: m, tavan: 3, sus: 1.2, perete: 0.5, aproape: 190, rezerva: 130 });
  locuita(A);
  A.L.lumineaza(GOL.x + 1);
  A.priveste(...VEDE_PISCINA);
  m.odihna.set(GOL.x, 0, GOL.z);
  scena.add(m.tot);
  const loc = Object.assign(grup(discul(forma, S.loc, -0.05)), { fel: 'groapa' });
  loc.position.set(GOL.x, 0.03, GOL.z);
  scena.add(loc);
  const piscine = amesteca(FORME).map((f, i) => Object.assign(B.vino(grup(piscina(f), prinde(6, 1.2, 4.4, [0, -0.5, 0])), GOL.x + 0.9 + (i - 1) * 4.1, ADANC * MIC, FATA, i, MIC), { fel: f, sus: 0.3 }));
  B.seteaza(piscine, [loc], (p) => {
    A.sta();
    loc.visible = false;
    const bun = incape(p.fel, forma);
    B.du(p, { x: GOL.x, y: bun ? 0 : ADANC - 0.08, z: GOL.z }, () => (bun ? laLoc(p) : nuIncape(p)), 2.2);
  });
  const cere = () => A.cere('forma', 'creste-forma');
  gsap.delayedCall(0.8, cere);

  // Stă pe mal, se leagănă, apoi macaraua o duce înapoi.
  function nuIncape(p) {
    sunet.boing();
    gsap.timeline().to(p.rotation, { x: 0.09, duration: 0.16, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(p.rotation, { x: 0, duration: 0.1 });
    gsap.delayedCall(0.4, () => A.voce.spune('creste-nu-incape', false));
    gsap.delayedCall(1.3, () => {
      sunet.hihi();
      B.du(p, p.acasa, () => { loc.visible = true; cere(); }, 2.2);
      gsap.to(p.scale, { x: MIC, y: MIC, z: MIC, duration: 0.8, delay: 0.7, overwrite: true });
    });
  }
  function laLoc(p) {
    p.pus = true;
    progres.tine('creste', { forma });
    sunet.buf();
    A.bucati.praf(V(GOL.x, 0.2, GOL.z + 1.6), { cat: 16, raza: 2.4, marime: 1.3 });
    A.bine(V(GOL.x, 1, GOL.z));
    piscine.filter((o) => o !== p).forEach((o, i) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: 0.3 + i * 0.1, ease: 'back.in(1.6)', onComplete: () => A.sterge(o) }));
    A.sterge(loc);
    gsap.delayedCall(1.2, accesorii);
  }

  // ---- scărița și toboganul: fiecare are locul lui ----
  function accesorii() {
    const FEL = { scarita: { fa: scarita, u: LOC_SCARITA, larg: [1.3, 1.6, 1] }, tobogan: { fa: toboganul, u: LOC_TOBOGAN, larg: [2.6, 0.08, 1.1] } };
    const piese = amesteca(Object.keys(FEL)).map((id, i) => { const o = grup(FEL[id].fa(), prinde(2.6, 2, 1.4, [0.6, 0.7, 0])); return Object.assign(B.vino(o, GOL.x + (i ? 2.2 : -2.6), id === 'scarita' ? 0.85 : 0, FATA, i), { fel: id, sus: 1.9 }); });
    // Umbra galbenă a piesei arată ce vine acolo.
    const locuri = Object.entries(FEL).map(([id, { fa, u }]) => { const o = fa(); o.traverse((q) => { if (q.isMesh) { q.material = S.loc; q.castShadow = q.receiveShadow = false; } }); const g = Object.assign(grup(o), { fel: id }); scena.add(pune(forma, g, u)); return g; });
    B.seteaza(piese, locuri, (p, unde) => {
      const t = unde ?? locuri.find((o) => o.fel === p.fel); // cu un singur loc rămas, atingerea nu-l mai spune
      A.sta();
      const bun = p.fel === t.fel;
      t.visible = false;
      gsap.to(p.rotation, { y: t.rotation.y, duration: 0.6 });
      B.du(p, { x: t.position.x, y: bun ? 0 : 0.3, z: t.position.z }, () => {
        if (!bun) {
          sunet.boing();
          gsap.to(p.rotation, { y: t.rotation.y + 0.25, duration: 0.09, repeat: 5, yoyo: true });
          gsap.delayedCall(0.8, () => { sunet.hihi(); B.du(p, p.acasa, () => { t.visible = true; A.cere('pune', 'creste-pune'); }, 1.4); gsap.to(p.rotation, { y: 0, duration: 0.6 }); });
          return;
        }
        p.pus = t.plin = true;
        sunet.prinde();
        A.bucati.scantei(t.position.clone().setY(1));
        if (locuri.every((o) => o.plin)) { A.bine(V(GOL.x, 1.2, GOL.z)); A.bravo('creste-piscina', 3); } else A.cere('pune', 'creste-pune');
      });
    });
    A.cere('pune', 'creste-pune');
  }
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: B.arata,
    pas(stare) { const p = stare === 'forma' ? piscine.find((o) => o.fel === forma) : B.libere()[0]; B.pune(p, stare === 'forma' ? loc : B.goale().find((t) => t.fel === p.fel)); },
    proba: () => ({ ...B.proba(), bun: forma }),
  };
}
