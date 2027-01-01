// Runda 11: comanda. Husele intră pe bandă, trec prin toată linia și ies perne; tabloul arată câte mai trebuie din fiecare formă.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir, zboara } from './santier.js';
import { M, rotunjit, corp } from './unelte.js';
import { H } from './fabrica-hala.js';
import { perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { gasca } from './fabrica-gasca.js';
import { banc } from './bloc-banc.js';
import { FORME, PANZE, comanda, maiTrebuie, comandaGata, panzaBuna } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), VEDE = [[0.15, 4.4, 10], [0.15, 1.5, -0.2]], Z = -0.9, BANDA = 0.86, X0 = -3.5, X1 = 2.55, MASINI = [-2.1, -0.45, 1.25], MIC = 0.62, COS = { x: 3.35, z: -0.9 };
const umbra = new T.MeshStandardMaterial({ color: '#5d7279', roughness: 0.9 }), geam = new T.MeshStandardMaterial({ color: '#dff3f7', roughness: 0.05, transparent: true, opacity: 0.14, depthWrite: false }), curea = new T.MeshStandardMaterial({ color: '#2b3236', roughness: 0.8 });

// O mașină prin care trece banda, cu perdele de cauciuc la intrare și la ieșire.
function tunel(x, semn, geamuri) {
  const l = 1.15, h = 1.2, a = 1.25, y = BANDA, o = topeste(grup([-1, 1].map((k) => cutie(0.1, y, 0.1, H.verdeInchis, [x + k * 0.5, y / 2, Z + 0.56])), cutie(l, h, 0.07, H.verde, [x, y + h / 2, Z - a / 2]), rotunjit(l + 0.08, 0.14, a + 0.1, 0.05, H.verdeInchis, [x, y + h, Z]), geamuri ? [cutie(l, 0.22, 0.07, H.verde, [x, y + 0.95, Z + a / 2]), [-1, 1].map((k) => cutie(0.12, h, 0.07, H.verde, [x + k * (l / 2 - 0.06), y + h / 2, Z + a / 2]))] : cutie(l, h - 0.02, 0.07, H.verde, [x, y + h / 2, Z + a / 2]),
    [-1, 1].map((k) => [cutie(0.05, 0.5, a, H.verde, [x + k * l / 2, y + 0.95, Z]), sir(6, (i) => cutie(0.02, 0.66, 0.17, S.negru, [x + k * l / 2, y + 0.4, Z - 0.48 + i * 0.19]))]), cilindru(0.09, 0.16, H.stalp, [x, y + h + 0.13, Z], 'y', 0.07, 16)));
  if (geamuri) { const g = corp(new T.PlaneGeometry(l - 0.2, 0.86), geam, [x, y + 0.42, Z + a / 2]); g.castShadow = false; g.renderOrder = 6; g.raycast = () => {}; return grup(o, g); }
  semn.position.set(x, y + 0.62, Z + a / 2 + 0.05); return grup(o, semn);
}
const foarfece = () => topeste(grup([-1, 1].map((k) => [cutie(0.5, 0.06, 0.02, M.crom, [0.1, 0, 0], [0, 0, k * 0.35]), corp(new T.TorusGeometry(0.09, 0.03, 8, 20), S.rosu, [-0.22, -k * 0.13, 0])])));
const ac = () => topeste(grup(cutie(0.04, 0.5, 0.02, M.crom, [0, 0, 0], [0, 0, 0.5]), sir(5, (i) => cutie(0.1, 0.03, 0.02, S.toc, [-0.34 + i * 0.17, -0.3, 0]))));
function banda() {
  const l = X1 - X0 + 0.9, x = (X0 + X1) / 2;
  const fix = topeste(grup(cutie(l, 0.07, 0.95, curea, [x, BANDA - 0.05, Z]), [-1, 1].map((k) => cutie(l, 0.14, 0.05, H.stalp, [x, BANDA - 0.07, Z + k * 0.5])), sir(5, (i) => [-0.42, 0.42].map((z) => cutie(0.08, BANDA - 0.1, 0.08, H.verdeInchis, [x - l / 2 + 0.3 + i * (l - 0.6) / 4, (BANDA - 0.1) / 2, Z + z])))));
  const dungi = sir(16, (i) => { const o = cutie(0.03, 0.006, 0.9, umbra, [0, BANDA - 0.012, Z]); o.castShadow = false; return Object.assign(o, { u: i / 16 }); });
  return Object.assign(grup(fix, dungi), { merge(t) { dungi.forEach((o) => { o.position.x = x - l / 2 + ((o.u + t / l) % 1) * l; }); } });
}

export function comenzile(A) {
  const { scena, L: lume, bucati } = A, croite = progres.tinut('fabrica')?.croite ?? {}, BD = banda(), gazda = gasca(), B = banc(A, { tavan: 2.6, sus: 1, perete: -1, aproape: 260, rezerva: 130 });
  const panzaDe = Object.fromEntries(FORME.map((f, i) => [f, croite[f] ? panzaBuna(croite[f]) : PANZE[i]]));
  lume.lumineaza(0); A.priveste(...VEDE);
  gazda.position.set(4.35, 0, -1.9); gazda.rotation.y = -0.5;
  const cos = topeste(grup(cutie(1.5, 0.08, 1.5, H.carton, [0, 0.04, 0]), [-1, 1].map((k) => [cutie(1.5, 0.75, 0.04, H.carton, [0, 0.37, k * 0.75]), cutie(0.04, 0.75, 1.5, H.carton, [k * 0.75, 0.37, 0])]))); cos.position.set(COS.x, 0, COS.z);
  // Tabloul atârnă deasupra liniei: câte un loc gol pentru fiecare pernă cerută.
  const tablou = topeste(grup(rotunjit(5.4, 1.05, 0.1, 0.05, H.lemn, [-0.3, 3.2, -1.7]), cutie(5.2, 0.86, 0.02, umbra, [-0.3, 3.2, -1.64]), [-2.5, 1.9].map((x) => cutie(0.1, 3.6, 0.1, H.verdeInchis, [x, 1.8, -1.8]))));
  umbra.color.set('#3c5159');
  scena.add(BD, tunel(MASINI[0], foarfece()), tunel(MASINI[1], ac()), tunel(MASINI[2], null, true), cos, tablou, gazda);
  const puf = roi(scena, 'puf', 46, 0.17); puf.lista.forEach((p) => Object.assign(p, { viu: true, u: p.r * 97 }));
  const loc = B.loc(1, 0.1, 0.95, X0 + 0.05, BANDA + 0.1, Z, { fel: 'banda' });
  let nr = 0, com, facute, trimise, locuri = [], inMers = [], inCos = [], jos = 0, mers = 0, gatat = true;

  const husa = (f) => grup((() => { const p = perna(f, { panza: panzaDe[f], k: 0.1 }); p.scale.setScalar(0.95); p.rotation.x = f === 'cilindrica' ? 0 : 0.32; return p; })(), prinde(1.3, 0.9, 1.2, [0, 0.2, 0]));
  let piese = [];
  const pune = (f, i) => { const o = Object.assign(B.vino(husa(f), 0.15 + (i - 1) * 2.05, f === 'cilindrica' ? 0.02 : 0.11, 1.5, 0), { fel: f, i }); piese = piese.filter((q) => q.i !== i).concat(o); seteaza(); };
  const seteaza = () => B.seteaza(piese, [loc], trimite);

  function comandaNoua() {
    com = comanda(nr, amesteca); facute = {}; trimise = {}; gatat = false;
    const lista = FORME.flatMap((f) => Array(com[f]).fill(f)), pas = 5 / 6;
    locuri = lista.map((f, i) => {
      const x = -0.3 + (i - (lista.length - 1) / 2) * pas, gol = perna(f, { k: 0.9, mic: true }), plin = perna(f, { panza: panzaDe[f], k: 0.9, mic: true });
      for (const p of [gol, plin]) { p.scale.setScalar(0.56); p.rotation.x = f === 'cilindrica' ? 0.3 : 1.15; p.position.set(x, f === 'cilindrica' ? 3.08 : 3.16, -1.5); p.raycast = () => {}; }
      gol.traverse((o) => { if (o.isMesh) { o.material = umbraClara; o.castShadow = false; } }); plin.visible = false; scena.add(gol, plin);
      gsap.from(gol.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: 0.2 + i * 0.12, ease: 'back.out(2)' });
      return { f, gol, plin, luat: false };
    });
    gsap.delayedCall(0.5 + lista.length * 0.12, () => A.cere('comanda', 'fabrica-comanda'));
  }
  const umbraClara = new T.MeshStandardMaterial({ color: '#8fa3aa', roughness: 0.9 });

  function trimite(o) {
    const f = o.fel, i = o.i, bun = maiTrebuie(com, trimise, f);
    o.pus = true; if (bun) trimise[f] = (trimise[f] ?? 0) + 1;
    A.atins(); loc.visible = false;
    if (comandaGata(com, trimise)) { gatat = true; A.sta(); }
    B.du(o, { x: X0 + 0.05, y: BANDA, z: Z }, () => { loc.visible = !gatat; sunet.panza(); const p = perna(f, { panza: panzaDe[f], k: 0.05 }); p.scale.setScalar(MIC); p.position.copy(o.position); A.sterge(o); scena.add(p); inMers.push({ p, f, bun, x: X0 + 0.05, k: 0.05, trecut: 0 }); }, 0.5);
    gsap.to(o.scale, { x: MIC, y: MIC, z: MIC, duration: 0.5, delay: 0.3, overwrite: true });
    gsap.delayedCall(0.45, () => { if (!gatat) pune(f, i); else piese = piese.filter((q) => q !== o); });
    if (!gatat) seteaza();
  }
  function ajunge(q) {
    const n = inCos.length, { p } = q;
    if (q.bun) {
      inCos.push(p); facute[q.f] = (facute[q.f] ?? 0) + 1;
      zboara(p, { x: COS.x - 0.32 + (n % 2) * 0.64, y: 0.12 + Math.floor(n / 4) * 0.34, z: COS.z + (n % 4 < 2 ? 0.32 : -0.32) }, 0.55, 0.5).then(() => sunet.buf());
      const l = locuri.find((o) => o.f === q.f && !o.luat); l.luat = true; l.gol.visible = false; l.plin.visible = true; gsap.fromTo(l.plin.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 0.56, y: 0.56, z: 0.56, duration: 0.4, ease: 'back.out(2.5)' }); sunet.prinde();
      if (comandaGata(com, facute)) gsap.delayedCall(0.8, incheie);
      return;
    }
    // Una în plus: sare din cutie pe jos, iar gâsca o arată.
    zboara(p, { x: COS.x, y: 0.75, z: COS.z }, 0.45, 0.5).then(() => { sunet.boing(); A.voce.spune('fabrica-destule', false); zboara(p, { x: 2.0 + (jos % 3) * 0.75, y: 0.02 + Math.floor(jos / 3) * 0.25, z: 0.55 }, 0.6, 0.8).then(() => { sunet.buf(); gazda.saluta(); }); jos++; });
  }
  function incheie() {
    A.bine(V(COS.x, 1.3, COS.z)); gazda.sare(1); nr++;
    if (nr === 2) { gsap.delayedCall(0.4, () => { gazda.sare(2); A.bravo('fabrica-comanda-gata', 2.8); }); return; }
    // Cutia pleacă, vine alta goală și un tablou nou.
    const pleaca = [cos, ...inCos]; inCos = [];
    gsap.to(pleaca.map((o) => o.position), { x: '+=5', duration: 0.8, delay: 0.7, ease: 'power2.in', onComplete: () => { pleaca.slice(1).forEach((o) => A.sterge(o)); cos.position.x = COS.x; gsap.from(cos.position, { y: 3, duration: 0.5, ease: 'bounce.out' }); } });
    gsap.delayedCall(1.3, () => { locuri.forEach((l) => { A.sterge(l.gol); A.sterge(l.plin); }); });
    gsap.delayedCall(1.9, () => { comandaNoua(); const am = new Set(B.libere().map((q) => q.fel)); FORME.forEach((f, i) => { if (!am.has(f)) pune(f, i); }); loc.visible = true; });
  }
  FORME.forEach((f, i) => gsap.delayedCall(0.1 + i * 0.15, () => pune(f, i)));
  gsap.delayedCall(0.3, comandaNoua);
  return {
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    cadru(s, t) {
      B.cadru(s, t);
      if (inMers.length) { mers += s * 1.55; sunet.bucla('electric', 0.25); }
      BD.merge(mers);
      // Două perne nu se ating pe bandă: cea din spate așteaptă.
      inMers.forEach((q, i) => {
        const fata = inMers[i - 1]; if (fata && fata.x - q.x < 0.95) return;
        q.x += s * 1.55; const { p } = q; p.position.set(q.x, BANDA, Z);
        MASINI.forEach((x, m) => { if (q.x > x - 0.3 && q.trecut === m) { q.trecut++; [sunet.foarfeca, sunet.clic, sunet.aer][m](); } });
        if (q.trecut > 1 && q.trecut < 3 && q.x > MASINI[1] && Math.abs(q.x - MASINI[1]) < 0.6) sunet.bucla('cusut', 0.5);
        if (q.x > MASINI[2] - 0.35) { q.k = Math.min(0.97, q.k + s * 1.7); p.pune(q.k); }
      });
      while (inMers[0]?.x >= X1) ajunge(inMers.shift());
      const plin = inMers.some((q) => Math.abs(q.x - MASINI[2]) < 0.7) ? 2.2 : 0.8;
      puf.lista.forEach((p) => { p.u += s * plin * (0.8 + p.r); p.x = MASINI[2] + Math.cos(p.u) * 0.4 * (0.4 + p.r * 0.6); p.y = BANDA + 0.55 + Math.sin(p.u * 0.9 + p.r * 9) * 0.3; p.z = Z + 0.15 + Math.sin(p.u) * 0.3; p.a += s * 2; }); puf.cadru();
    },
    arata() { const p = B.libere(); if (p.length) arataMana(lume.peEcran(p[Math.floor(Math.random() * p.length)]), lume.peEcran(loc)); },
    pas() { const p = B.libere().find((q) => maiTrebuie(com, trimise, q.fel)); if (p) B.pune(p, loc); },
    proba: () => ({ ...B.proba(), nr, com, trimise, facute, lipsa: com ? FORME.filter((f) => maiTrebuie(com, trimise, f)) : [], destule: com ? FORME.filter((f) => !maiTrebuie(com, trimise, f)) : [] }),
  };
}
