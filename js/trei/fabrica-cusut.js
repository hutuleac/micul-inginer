// Runda 5: husa pătrată se coase la mașină. Acul stă, pânza merge sub el; la colț se întoarce. Pe ultima latură rămâne gura, pe unde intră puful.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir } from './santier.js';
import { M, rotunjit, corp, bila, inel, teava } from './unelte.js';
import { H } from './fabrica-hala.js';
import { panza, perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { dunga, masa } from './fabrica-croit.js';
import { gasca } from './fabrica-gasca.js';
import { banc, insira } from './bloc-banc.js';
import { PERNE, CUSUT, ATE, COLTURI_HUSA, peHusa, coase, laColt, iuteala, cumEGura, coaseAtins, panzaBuna } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MASA = 0.92, AC = { x: 0.15, z: -0.1 }, FATA = 1.5, L = PERNE.patrata.l;
const VEDE = [[0.1, 4.5, 6.4], [0.1, 1.45, -0.1]], VEDE_COASE = [[-0.2, 4.5, 4.3], [-0.2, 1.2, -0.1]];
const FIR = { rosu: '#e0352b', albastru: '#2b62d0', verde: '#23924f' }, fire = {};
const firul = (c) => (fire[c] ??= new T.MeshStandardMaterial({ color: FIR[c], roughness: 0.6, side: 2 }));
// Cusătura de pe pânză e o dungă fără umbre.
const impunsaturi = (c) => (fire[`${c}-plat`] ??= new T.MeshBasicMaterial({ color: FIR[c] }));
const creta = new T.MeshBasicMaterial({ color: '#23404a' }), semn = new T.MeshBasicMaterial({ color: '#ffb300', transparent: true, opacity: 0.9 });

// Un mosor: ața, cu două capace.
function mosor(c) {
  const spire = topeste(grup(cilindru(0.15, 0.3, firul(c), [0, 0.22, 0], 'y', 0.15, 26), sir(9, (i) => inel(0.15, 0.011, firul(c), [0, 0.09 + i * 0.0325, 0], [Math.PI / 2, 0, 0]))));
  return grup(spire, topeste(grup(cilindru(0.2, 0.05, H.lemn, [0, 0.035, 0], 'y', 0.17, 26), cilindru(0.17, 0.05, H.lemn, [0, 0.405, 0], 'y', 0.2, 26), cilindru(0.045, 0.012, S.negru, [0, 0.432, 0], 'y', 0.045, 14))), prinde(0.7, 0.8, 0.6, [0, 0.2, 0]));
}
// Mașina de cusut: brațul trece pe deasupra pânzei, cu acul la capăt. Originea e unde intră acul, pe masă.
const MOSOR = V(0.95, 1.13, 0);
function masina() {
  const corpul = topeste(grup(
    rotunjit(0.44, 1.05, 0.5, 0.09, H.verde, [1.5, 0.52, 0]), rotunjit(1.9, 0.32, 0.38, 0.1, H.verde, [0.78, 0.93, 0]), rotunjit(0.34, 0.6, 0.4, 0.09, H.verde, [0, 0.79, 0]),
    cutie(1.1, 0.05, 0.012, H.stalp, [0.8, 0.93, 0.196]), cilindru(0.07, 0.03, M.auriu, [0, 0.9, 0.205], 'z', 0.07, 20), cilindru(0.045, 0.05, M.prelucrat, [0, 0.68, 0.21], 'z', 0.045, 16),
    rotunjit(0.9, 0.05, 0.62, 0.02, H.verdeInchis, [1.42, 0.02, 0]), cutie(0.62, 0.012, 0.5, M.prelucrat, [0.05, 0.004, 0]),
    cilindru(0.012, 0.34, M.crom, [MOSOR.x, 1.24, 0], 'y', 0.012, 10), cilindru(0.16, 0.02, H.verdeInchis, [MOSOR.x, 1.1, 0], 'y', 0.16, 20),
    teava([[0.35, 1.08, 0], [0.35, 1.2, 0], [0.3, 1.23, 0]], 0.012, M.crom, 12, 8), cilindru(0.03, 0.2, M.crom, [-0.07, 0.42, 0], 'y', 0.03, 12),
  ));
  const roata = topeste(grup(cilindru(0.24, 0.09, S.rosu, [0, 0, 0], 'x', 0.24, 30), cilindru(0.09, 0.14, M.prelucrat, [0, 0, 0], 'x', 0.09, 18), sir(4, (i) => cilindru(0.03, 0.1, H.stalp, [0, Math.cos(i * 1.571) * 0.16, Math.sin(i * 1.571) * 0.16], 'x', 0.03, 10)))); roata.position.set(1.79, 0.86, 0);
  const ac = topeste(grup(cilindru(0.028, 0.34, M.crom, [0, 0.42, 0], 'y', 0.028, 14), cilindru(0.006, 0.3, M.crom, [0, 0.14, 0], 'y', 0.014, 8)));
  // Piciorușul: două labe, cu loc de ac între ele.
  const picior = topeste(grup(cutie(0.13, 0.03, 0.035, M.prelucrat, [-0.02, 0.06, -0.05]), [-1, 1].map((k) => rotunjit(0.035, 0.018, 0.17, 0.006, M.prelucrat, [k * 0.032, 0.03, 0.015])), cilindru(0.018, 0.3, M.crom, [-0.07, 0.2, -0.05], 'y', 0.018, 10)));
  return Object.assign(grup(corpul, roata, ac, picior), { merge(u) { roata.rotation.x = u; ac.position.y = 0.055 + 0.055 * Math.cos(u); }, ridica(da) { gsap.to(picior.position, { y: da ? 0.09 : 0, duration: 0.15 }); } });
}
// Firul, de la mosor prin cârlig până la ac.
const firLung = (c) => teava([[MOSOR.x, 1.4, 0.12], [0.6, 1.32, 0.03], [0.3, 1.24, 0], [0.02, 1.12, 0.1], [0.0, 0.9, 0.24], [0.0, 0.5, 0.06], [0, 0.12, 0]], 0.008, firul(c), 50, 6);
function bold([x, z]) { const o = topeste(grup(cilindru(0.007, 0.26, M.crom, [0, 0.1, 0], 'y', 0.007, 8), bila(0.045, S.rosu, [0, 0.24, 0]))); o.position.set(x, 0.01, z); o.rotation.z = 0.25; return o; }
// Două foi una peste alta, cu desenul ei, linia trasată cu creta și gura însemnată.
function husa(m) {
  const jos = cutie(L + 0.03, 0.012, L + 0.02, panza('alba'), [0.012, 0.008, 0.014], [0, 0.012, 0]), sus = cutie(L, 0.012, L, m, [0, 0.021, 0]), [a, b] = CUSUT.gura;
  const linie = dunga(COLTURI_HUSA, creta, 0.008, true), banda = dunga([peHusa(a), peHusa(b)], semn, 0.035), ace = [bold(peHusa(a)), bold(peHusa(b))];
  linie.position.y = 0.0295; banda.position.y = 0.0305;
  gsap.to(semn, { opacity: 0.35, duration: 0.6, repeat: -1, yoyo: true });
  return Object.assign(grup(jos, sus, linie, banda, ace), { banda, ace });
}
// Gura rămasă deschisă pe marginea din față a pernei pătrate; `pune(k, l)`: cât e de plină perna și cât din gură mai e deschis, de la dreapta.
export function gura(fel) {
  const G = grup(corp(new T.SphereGeometry(1, 24, 12), H.intuneric), inel(1, 0.07, panza(fel)));
  return Object.assign(G, { pune(k, l = 1) { G.visible = l > 0.02; G.position.set(0.3 * (1 - l), 0.014 + 0.25 * k, L / 2 - 0.05); G.scale.set(Math.max(0.01, 0.3 * l), 0.02 + 0.16 * k * Math.sqrt(l), 0.045); } });
}
// Săgeata rotundă de pe pânză: încotro se întoarce.
function intoarcere() {
  const m = new T.MeshBasicMaterial({ color: '#ffb300' }), n = 16, p = sir(n + 1, (i) => { const u = 2.75 - (i / n) * 1.5 + Math.PI / 2; return [Math.cos(u) * 0.95, 0, Math.sin(u) * 0.95]; }), o = grup(teava(p, 0.035, m, 40, 8));
  const [a, b] = [p[n - 1], p[n]], v = cilindru(0.12, 0.26, m, [b[0], 0, b[2]], 'y', 0, 18); v.quaternion.setFromUnitVectors(V(0, 1, 0), V(b[0] - a[0], 0, b[2] - a[2]).normalize());
  o.add(v); o.traverse((q) => { q.castShadow = false; q.raycast = () => {}; }); o.position.y = MASA + 0.16;
  return o;
}

export function cusutul(A) {
  const { scena, L: lume, bucati } = A, tinut = () => progres.tinut('fabrica') ?? {}, fel = panzaBuna(tinut().croite?.patrata), W = { ata: ATE[0] };
  const X = masina(), C = husa(panza(fel)), gazda = gasca(), pana = roi(scena, 'pana', 12, 0.24), puf = roi(scena, 'puf', 12, 0.2), pene = [...pana.lista, ...puf.lista];
  X.position.set(AC.x, MASA, AC.z); X.merge(0);
  gazda.position.set(-1.95, 0.16, -2.05); gazda.rotation.y = 0.45;
  scena.add(masa(), X, C, gazda, rotunjit(0.75, 0.16, 0.7, 0.04, H.lemn, [-1.95, 0.08, -2.05]));
  lume.lumineaza(0); A.priveste(...VEDE);
  // Pânza stă cu punctul `s` al cusăturii sub ac, întoarsă cu `unghi`.
  let s = 0, unghi = 0, mers = 0;
  const abatut = { x: 0, z: 0 };
  const aseaza = () => { const [x, z] = peHusa(s), c = Math.cos(unghi), q = Math.sin(unghi); C.rotation.y = unghi; C.position.set(AC.x + abatut.x - (x * c + z * q), MASA + 0.012, AC.z + abatut.z - (-x * q + z * c)); };
  aseaza();

  // ---- ața: oricare e bună ----
  const alegeAta = (gata) => {
    const B = banc(A, { tavan: 2.6, sus: MASA + 0.4, perete: -1, aproape: 260, rezerva: 130 });
    const loc = B.loc(0.5, 0.6, 0.5, AC.x + MOSOR.x, MASA + 1.4, AC.z, { fel: 'cui' });
    const piese = amesteca(ATE).map((c, i) => Object.assign(B.vino(mosor(c), -1.5 + i * 1.1, MASA + 0.01, FATA, i, 1.25), { fel: c }));
    B.seteaza(piese, [loc], (p) => {
      A.sta(); p.pus = true; A.sterge(loc); W.ata = p.fel;
      piese.filter((o) => o !== p).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }));
      B.du(p, { x: AC.x + MOSOR.x, y: MASA + MOSOR.y - 0.02, z: AC.z }, () => {
        sunet.prinde(); W.mosor = p; bucati.scantei(p.position.clone());
        const f = firLung(W.ata); W.fir = f; X.add(f); f.geometry.setDrawRange(0, 0);
        const tot = f.geometry.index.count, u = { k: 0 };
        gsap.to(u, { k: 1, duration: 0.8, onUpdate: () => f.geometry.setDrawRange(0, Math.floor((u.k * tot) / 3) * 3), onComplete: gata });
      }, 0.4);
    });
    gsap.delayedCall(0.9, () => A.cere('ata', 'fabrica-ata'));
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => arataMana(lume.peEcran(B.libere()[1]), lume.peEcran(loc)), pas: () => B.pune(B.libere()[0], loc), proba: () => B.proba() };
  };

  // ---- cusutul: cât ține degetul, mașina merge ----
  const coaseHusa = (gata) => {
    const cusatura = dunga(COLTURI_HUSA, impunsaturi(W.ata), 0.017, true), sageata = intoarcere();
    cusatura.position.y = 0.033; cusatura.pana(0); C.add(cusatura); cusatura.receiveShadow = true;
    sageata.position.x = AC.x; sageata.position.z = AC.z; sageata.visible = false; scena.add(sageata);
    gsap.to(sageata.rotation, { y: 0.35, duration: 0.55, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    let tine = null, panaLa = null, rotit = null, greseli = 0, colt = 0;
    A.priveste(...VEDE_COASE, 1);
    const pe4 = () => s >= CUSUT.colturi[2] - 1e-6;
    const cere = () => { X.ridica(false); A.cere('coase', pe4() ? 'fabrica-gura-husei' : 'fabrica-coase'); };
    gsap.delayedCall(1.1, cere);
    const incet = (spre, durata, apoi) => { const u = { s }; gsap.to(u, { s: spre, duration: durata, ease: 'sine.inOut', onUpdate: () => { mers += Math.abs(u.s - s) * 60; if (u.s > s) sunet.bucla('cusut', 0.4); s = u.s; cusatura.pana(s); aseaza(); X.merge(mers); }, onComplete: apoi }); };

    function laColtul() { tine = panaLa = null; A.sta(); colt++; sunet.clic(); X.ridica(true); gsap.delayedCall(0.25, () => { sageata.visible = true; A.cere('intoarce', 'fabrica-intoarce'); }); }
    function intors() {
      rotit = null; A.sta(); sageata.visible = false;
      gsap.to({ u: unghi }, { u: (colt * Math.PI) / 2, duration: 0.15 + Math.abs((colt * Math.PI) / 2 - unghi) * 0.25, ease: 'sine.inOut', onUpdate() { unghi = this.targets()[0].u; aseaza(); }, onComplete: () => { sunet.prinde(); bucati.scantei(V(AC.x, MASA + 0.1, AC.z), { cat: 8 }); cere(); } });
      sunet.panza();
    }
    function opritLaGura() {
      // Acul sare peste gură și mai prinde puțin din colț.
      tine = panaLa = null; A.sta(); X.ridica(true); sunet.foarfeca();
      const inainte = s, rest = dunga([peHusa(CUSUT.gura[1]), peHusa(CUSUT.tot)], impunsaturi(W.ata), 0.017, true); rest.position.y = 0.033; rest.visible = false; C.add(rest);
      const u = { s };
      gsap.timeline().to(u, { s: CUSUT.gura[1], duration: 0.7, ease: 'sine.inOut', onUpdate: () => { s = u.s; aseaza(); } }, 0.2).call(() => { X.ridica(false); rest.visible = true; })
        .to(u, { s: CUSUT.tot, duration: 0.5, ease: 'none', onUpdate: () => { s = u.s; mers += 0.9; X.merge(mers); sunet.bucla('cusut', 0.5); aseaza(); } })
        .call(() => { cusatura.pana(inainte); A.bine(V(AC.x, MASA + 0.3, AC.z)); gata(); }, null, '+=0.15');
    }
    function cusutaDeTot() {
      // Penele vin la gură și n-au pe unde intra: sar înapoi. Apoi cusătura se descoase până la bold.
      tine = panaLa = null; greseli++; A.sta();
      incet(CUSUT.tot, 0.5, () => {
        const mij = (CUSUT.gura[0] + CUSUT.gura[1]) / 2;
        incet(mij, 0.35, () => {
          cusatura.pana(CUSUT.tot); X.ridica(true); gsap.to(abatut, { x: -0.55, z: 0.75, duration: 0.5, ease: 'sine.inOut', onUpdate: aseaza });
          A.voce.spune('fabrica-inchisa', false);
          pene.forEach((p, i) => gsap.delayedCall(0.55 + i * 0.05, () => Object.assign(p, { viu: true, lovit: false, t: 0, x: 0.9 + p.r * 0.4, y: MASA + 1 + p.r * 0.3, z: 1.1 + p.r * 0.5, vx: -1.5, vy: -1.1, vz: -0.6 })));
          gsap.delayedCall(1.2, sunet.boing); gsap.delayedCall(1.7, () => { sunet.hihi(); gazda.saluta(); });
          gsap.delayedCall(2.6, () => { sunet.foarfeca(); gsap.to(abatut, { x: 0, z: 0, duration: 0.8, delay: 0.2, ease: 'sine.inOut', onUpdate: aseaza }); const u = { s: CUSUT.tot }; gsap.to(u, { s: CUSUT.gura[0] - 0.18, duration: 0.9, onUpdate: () => cusatura.pana(u.s), onComplete: () => incet(CUSUT.gura[0] - 0.18, 0.4, () => { cusatura.pana(s); cere(); }) }); });
        });
      });
    }
    const verifica = () => { if (pe4() && cumEGura(s) === 'deschisa') opritLaGura(); };
    return {
      cadru(dt) {
        if (A.stare !== 'coase' || !(tine || panaLa)) return;
        const nou = Math.min(coase(s, iuteala(s, greseli) * dt * (panaLa ? 1.7 : 1)), panaLa ?? Infinity);
        mers += dt * 26; s = nou; cusatura.pana(s); aseaza(); X.merge(mers); W.mosor.rotation.y = -mers * 0.3; sunet.bucla('cusut', pe4() ? 0.45 : 0.9);
        if (panaLa !== null && s >= panaLa - 1e-6) panaLa = null;
        if (laColt(s) && s > colt * CUSUT.l + 1e-6) laColtul(); else if (pe4() && cumEGura(s) === 'inchisa') cusutaDeTot(); else if (!panaLa && !tine) verifica();
      },
      jos(e) {
        if (A.stare === 'coase') { panaLa = null; tine = { t: performance.now(), s }; }
        if (A.stare === 'intoarce') rotit = { u: null, tot: 0, ultim: e, miscat: false };
      },
      misca(e) {
        // Degetul rămas apăsat de la cusut poate întoarce pânza direct.
        if (A.stare !== 'intoarce') return;
        const c = lume.peSol(e, MASA, -9), u = Math.atan2(c.x - AC.x, c.z - AC.z), departe = Math.hypot(c.x - AC.x, c.z - AC.z) > 0.15;
        rotit ??= { u: null, tot: 0, ultim: e, miscat: false };
        if (rotit.u !== null && departe) { const d = Math.atan2(Math.sin(u - rotit.u), Math.cos(u - rotit.u)); rotit.tot += Math.abs(d); if (rotit.tot > 0.06) { rotit.miscat = true; sageata.visible = false; const la = (colt * Math.PI) / 2; unghi = Math.min(la, Math.max(la - Math.PI / 2, unghi + d)); aseaza(); if (la - unghi < 0.3) { intors(); return; } } }
        if (departe) rotit.u = u;
      },
      sus(e) {
        if (rotit) { const r = rotit; rotit = null; if (A.stare === 'intoarce') { if (!r.miscat && e.type !== 'pointercancel') intors(); else sageata.visible = true; } return; }
        if (!tine) return;
        const scurt = performance.now() - tine.t < 220, inceput = tine.s; tine = null;
        if (A.stare !== 'coase') return;
        if (scurt && e.type !== 'pointercancel' && cumEGura(inceput) === 'departe') panaLa = coaseAtins(inceput); else verifica();
      },
      arata() { if (A.stare === 'intoarce') arataMana(lume.peEcran(V(AC.x - 0.8, MASA, AC.z - 0.6)), lume.peEcran(V(AC.x - 0.8, MASA, AC.z + 0.85))); else arataMana(lume.peEcran(V(AC.x - 0.45, MASA, AC.z + 0.3))); },
      pas() { if (A.stare === 'intoarce') intors(); else { tine = null; panaLa = coaseAtins(s); } },
      proba: () => ({ s, gura: cumEGura(s), pe4: pe4(), apasa: lume.peEcran(V(AC.x - 0.45, MASA, AC.z + 0.3)), rotire: [0, 0.4, 0.8, 1.2, 1.6].map((u) => lume.peEcran(V(AC.x - 0.85 * Math.cos(u - 0.7), MASA, AC.z + 0.85 * Math.sin(u - 0.7)))) }),
    };
  };

  function gataHusa() {
    // Husa se întoarce pe față, cu gura spre noi: se vede că e goală și deschisă.
    const p = perna('patrata', { panza: fel, k: 0.03 }), u = { k: 0.03 }, G = gura(fel); p.add(G);
    A.priveste(...VEDE, 0.9); gsap.killTweensOf(semn);
    gsap.timeline().to(C.position, { x: -0.95, y: MASA + 0.9, z: 0.95, duration: 0.7, ease: 'sine.inOut' }).to(C.rotation, { z: '+=3.14', duration: 0.5, ease: 'sine.in' }, 0.35)
      .call(() => { C.visible = false; p.position.set(-0.95, MASA + 0.9, 0.95); scena.add(p); sunet.panza(); })
      .to(p.position, { y: MASA + 0.01, duration: 0.45, ease: 'bounce.out' })
      .to(u, { k: 0.5, duration: 0.5, ease: 'back.out(1.5)', onStart: sunet.aer, onUpdate: () => { p.pune(u.k); G.pune(u.k); } })
      .call(() => { gazda.sare(2); progres.tine('fabrica', { ...tinut(), cusuta: { panza: fel, ata: W.ata } }); A.bravo('fabrica-cusuta', 2.8); });
  }
  const J = insira(A, [alegeAta, coaseHusa], gataHusa);
  return { ...J, cadru(dt, t) {
    J.cadru(dt, t);
    for (const p of pene) { if (!p.viu) continue; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 3; p.c += dt * 2; if (!p.lovit && p.y < MASA + 0.2) { p.lovit = true; p.vx = 0.3 + p.r * 1.3; p.vy = 1.3 + p.r; p.vz = 0.5 + p.r * 0.6; } if (p.lovit) { p.vy = Math.max(-0.5, p.vy - 2 * dt); p.y = Math.max(MASA + 0.06, p.y); } if (p.t > 2.6) p.viu = false; }
    pana.cadru(); puf.cadru();
  } };
}
