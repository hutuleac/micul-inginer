// Rundele piscinei. 1: în groapă încape o singură formă de piscină; macaraua o coboară. Apoi scărița și toboganul, la locul lor.
import { S, T, grup, prinde, suvoi, bila, cilindru } from './santier.js';
import { teava } from './unelte.js';
import { ursul } from './casa-urs.js';
import { banc, insira } from './bloc-banc.js';
import { macara } from './macara.js';
import { locuita } from './casa-stare.js';
import { piscina, discul, scarita, toboganul, pune, apaPiscinei, lucrul, locIn, leagana, LOC_SCARITA, LOC_TOBOGAN } from './creste-straturi.js';
import { GOL, FORME, ADANC, incape, raza, cumE, nivelul, AJUNGE, DUNGA, LUCRURI, DE_PLUTIT, alegeLucruri } from '../creste.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.52, FATA = 6.9;
// De aproape și mai de sus: se vede fundul și dunga.
const VEDE_APA = [[-13.6, 11.2, 16.4], [-13.6, 0.3, 2.9]];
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
    progres.tine('creste', { ...progres.tinut('creste'), forma });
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
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // La scară și tobogan, mâna arată doar piesa: locul îl găsește copilul.
    arata() { if (A.stare === 'forma') B.arata(); else if (B.libere()[0]) arataMana(A.L.peEcran(B.libere()[0])); },
    pas(stare) { const p = stare === 'forma' ? piscine.find((o) => o.fel === forma) : B.libere()[0]; B.pune(p, stare === 'forma' ? loc : B.goale().find((t) => t.fel === p.fel)); },
    proba: () => ({ ...B.proba(), bun: forma }),
  };
}

// ---- 2: umplutul, apoi ce plutește ----
// Cât de sus stă originea fiecăruia când e pe iarbă; cele plate, fără.
const PE_IARBA = { bustean: 0.27, minge: 0.23, ratusca: 0.17, mar: 0.18, barcuta: 0.07, piatra: 0.05 };
export const inceput = (A) => { locuita(A); A.L.lumineaza(GOL.x + 1); A.priveste(...VEDE_PISCINA); gsap.delayedCall(0.5, () => A.priveste(...VEDE_APA, 1.5)); };
// Un urs privește de pe margine și se bucură cu copilul.
export function privitor(A, x = GOL.x + 5.1, z = GOL.z + 2.3) { const u = ursul({ mic: true }); u.casca.visible = false; u.position.set(x, 0, z); u.rotation.y = -0.75; A.scena.add(u); return u; }
// Apa curge cât ții degetul; se oprește la dungă. Prea multă dă pe dinafară, apoi rămâne tot la dungă.
const umple = (A, urs) => (gata) => {
  const { L, scena, facut, bucati } = A, { forma } = facut, apa = facut.apa = apaPiscinei(forma), jet = suvoi(S.apaVie, 0.12), u0 = -0.75, r = raza(forma, u0) - 0.55, gura = V(GOL.x + r * Math.cos(u0), 0.75, GOL.z + r * Math.sin(u0));
  const furtun = teava([[-4.2, 0.35, 1.9], [-6.2, 0.12, 0.9], [-9, 0.1, 0.1], [gura.x + 1.3, 0.35, gura.z - 0.55], [gura.x + 0.55, 0.95, gura.z - 0.25], [gura.x, 0.8, gura.z]], 0.09, S.usa2, 60, 10);
  scena.add(apa, jet, furtun, cilindru(0.13, 0.2, S.galben, [gura.x, 0.78, gura.z], 'y', 0.1, 14));
  apa.nivel(0);
  let k = 0, tine = false, inca = 0, singur = false, timp = 0, ceas = 0;
  const cere = () => A.cere('umple', 'creste-umple');
  function plina() {
    A.sta(); tine = singur = false; inca = 0;
    const varsa = cumE(k) === 'varsa', u = { k };
    if (varsa) {
      sunet.pleosc(); A.voce.spune('creste-varsa', false);
      for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, q = raza(forma, a); gsap.delayedCall(i * 0.02, () => bucati.arunca(S.apa, V(GOL.x + q * Math.cos(a), 0.15, GOL.z + q * Math.sin(a)), V(GOL.x + (q + 1) * Math.cos(a), 0, GOL.z + (q + 1) * Math.sin(a)), { arc: 0.4, risipa: 0.6, durata: 0.55, marime: 1.3 })); }
      gsap.delayedCall(0.4, () => { sunet.hihi(); urs.sare(2); });
    }
    gsap.to(u, { k: 1, duration: varsa ? 1.2 : 0.4, delay: varsa ? 0.7 : 0, onUpdate: () => apa.nivel(u.k), onComplete() { A.bine(V(GOL.x, 0.8, GOL.z)); gsap.to(furtun.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.01, delay: 0.6, onComplete: () => { furtun.visible = false; furtun.parent.children.forEach((o) => { if (o.userData.duza) o.visible = false; }); } }); gsap.delayedCall(1, gata); } });
  }
  scena.children.at(-1).userData.duza = true;
  gsap.delayedCall(2, cere);
  return {
    cadru(s) {
      timp += s; inca = Math.max(0, inca - s);
      const curge = A.stare === 'umple' && (tine || singur || inca > 0);
      jet.curge(gura, nivelul(k), curge ? 1 : 0, s, timp);
      if (curge) {
        k += s * 0.24;
        apa.nivel(k);
        sunet.bucla('apa', 0.8);
        for (ceas += s; ceas > 0.09; ceas -= 0.09) bucati.arunca(S.apa, V(gura.x, nivelul(k) + 0.1, gura.z), V(gura.x, nivelul(k), gura.z), { arc: 0.35, risipa: 0.9, durata: 0.35, marime: 0.8 });
        if (cumE(k) === 'varsa' || (singur && k >= 1)) plina();
      } else if (A.stare === 'umple' && cumE(k) === 'plina') plina();
    },
    jos() { if (A.stare === 'umple') { tine = true; singur = false; } }, misca() {},
    sus(e) { if (tine && e.type !== 'pointercancel' && k < AJUNGE) inca = 1.1; tine = false; },
    arata: () => arataMana(L.peEcran(gura)),
    pas() { singur = true; },
    proba: () => ({ k, gura: L.peEcran(gura) }),
  };
};
// Orice se poate încerca: ce nu plutește se duce la fund și rămâne acolo. Gata când plutesc trei.
const pluteste = (A, urs) => (gata) => {
  const { scena, facut, bucati } = A, { forma } = facut, B = banc(A, { tavan: 3, sus: 0.7, perete: 0.5, aproape: 210, rezerva: 120 }), pusi = [];
  const loc = Object.assign(grup(discul(forma, S.loc, -0.3)), { fel: 'apa' });
  loc.position.set(GOL.x, DUNGA + 0.05, GOL.z); scena.add(loc);
  const lista = alegeLucruri(amesteca), piese = lista.map((f, i) => { const o = grup(lucrul(f), prinde(1.6, 1.2, 1.3, [0, 0.3, 0])); return Object.assign(B.vino(o, GOL.x - 3.2 + i * 2.15, PE_IARBA[f] ?? 0, 6.3, i, 1.15), { fel: f }); });
  const cere = () => { loc.visible = true; A.cere('pluteste', 'creste-pluteste'); };
  const plutesc = () => pusi.filter((o) => LUCRURI[o.fel]);
  const stropi = (p) => { sunet.pleosc(); for (let i = 0; i < 14; i++) bucati.arunca(S.apa, V(p.x, DUNGA + 0.1, p.z), V(p.x, DUNGA, p.z), { arc: 0.7, risipa: 1.8, durata: 0.5, marime: 1.1 }); };
  B.seteaza(piese, [loc], (p) => {
    A.sta();
    loc.visible = false;
    const bun = LUCRURI[p.fel], la = locIn(p.fel, pusi.filter((o) => LUCRURI[o.fel] === bun).length);
    B.du(p, { x: la.x, y: DUNGA + 0.1, z: la.z }, () => {
      p.pus = true;
      stropi(la);
      if (!bun) {
        gsap.to(p.position, { y: la.y, duration: 1.1, ease: 'sine.in' });
        gsap.to(p.rotation, { z: 0.25, duration: 0.5, repeat: 1, yoyo: true });
        for (let i = 0; i < 10; i++) gsap.delayedCall(0.3 + i * 0.1, () => bucati.arunca(S.apa, V(la.x, DUNGA, la.z), V(la.x, DUNGA + 0.1, la.z), { arc: 0.15, risipa: 0.4, durata: 0.3, marime: 0.7 }));
        A.voce.spune('creste-fund', false);
        gsap.delayedCall(1.1, () => { sunet.buf(); pusi.push(p); });
        gsap.delayedCall(1.7, cere);
        return;
      }
      pusi.push(p);
      bucati.scantei(V(la.x, 0.6, la.z));
      urs.sare(1);
      if (plutesc().length < DE_PLUTIT) { gsap.delayedCall(0.7, cere); return; }
      progres.tine('creste', { ...progres.tinut('creste'), forma, lucruri: pusi.map((o) => o.fel) });
      B.libere().forEach((o, i) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.3 + i * 0.1 }));
      A.bine(V(GOL.x, 1, GOL.z));
      gsap.delayedCall(0.8, gata);
    }, 1.2);
  });
  gsap.delayedCall(0.8, cere);
  return {
    cadru(s, t) { B.cadru(s, t); leagana(plutesc(), t); },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: B.arata,
    pas() { B.pune(B.libere().find((p) => LUCRURI[p.fel]), loc); },
    proba: () => ({ ...B.proba(), bune: lista.filter((f) => LUCRURI[f]) }),
  };
};
export function apaSiJucarii(A) {
  inceput(A);
  const urs = privitor(A);
  return insira(A, [umple(A, urs), pluteste(A, urs)], () => { urs.saluta(); A.bravo('creste-plutesc', 3); });
}
