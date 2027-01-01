// Runda 9: gura pernei se coase cu acul, apoi gâsca încearcă pernele sărind pe ele. Doar cea plină și cusută o aruncă în sus.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir, zboara } from './santier.js';
import { M, rotunjit, bila } from './unelte.js';
import { H } from './fabrica-hala.js';
import { perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { gura } from './fabrica-cusut.js';
import { gasca } from './fabrica-gasca.js';
import { banc, insira } from './bloc-banc.js';
import { PERNE, PANZE, DE_PROBAT, taieAtins, lungime, panzaBuna } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), L = PERNE.patrata.l, MARE = 1.9, MASA = 0.75;
const VEDE_GURA = [[0, 2.6, 5.2], [0, 1.15, 0.2]], VEDE = [[0.1, 4.1, 10], [0.1, 1.5, -0.1]], FIR = { rosu: '#e0352b', albastru: '#2b62d0', verde: '#23924f' };
const ACOLO = { x: 0.35, y: 0.3, z: -0.9 }, ACASA = { x: -2.5, y: 0.75, z: -0.9 };
const IMPUNS = 11, CALE = [[-0.31, 0], [0.31, 0]]; // gura, în metrii pernei, de la stânga la dreapta

export function proba(A) {
  const { scena, L: lume, bucati } = A, tinut = progres.tinut('fabrica') ?? {}, fel = panzaBuna(tinut.cusuta?.panza), culoare = FIR[tinut.cusuta?.ata] ?? FIR.rosu, gazda = gasca();
  const puf = roi(scena, 'puf', 50, 0.24), pana = roi(scena, 'pana', 30, 0.24), pene = [...puf.lista, ...pana.lista];
  lume.lumineaza(0);
  gazda.position.set(-2.1, 0, -1.3); gazda.rotation.y = 0.5; scena.add(gazda);
  const poc = (x, y, z, cat = 1) => pene.forEach((p) => { if (p.r > cat) return; const u = p.r * 97, d = 0.5 + ((p.r * 31) % 1) * 1.3; Object.assign(p, { viu: true, t: 0, x, y, z, vx: Math.cos(u) * d, vy: 2.2 + ((p.r * 17) % 1) * 1.8, vz: 0.3 + Math.abs(Math.sin(u)) * d }); });

  // ---- cusutul gurii: acul merge după deget, de la un capăt la altul ----
  const coase = (gata) => {
    const masa = topeste(grup(rotunjit(3.9, 0.12, 2.9, 0.05, H.lemn, [0, MASA - 0.06, 0.1]), cutie(3.6, 0.012, 2.6, H.covoras, [0, MASA + 0.002, 0.1]), [-1.7, 1.7].map((x) => [-1.1, 1.2].map((z) => cutie(0.13, MASA - 0.1, 0.13, H.verdeInchis, [x, (MASA - 0.1) / 2, z])))));
    const p = perna('patrata', { panza: fel, k: 0.96 }), G = gura(fel), tot = lungime(CALE); G.pune(0.85); p.add(G); p.scale.setScalar(MARE); p.position.set(0, MASA + 0.01, -0.35); p.rotation.x = 0.12;
    const fir = new T.MeshStandardMaterial({ color: culoare, roughness: 0.5 }), y0 = 0.014 + 0.25 * 0.85, z0 = L / 2 - 0.005;
    const puncte = sir(IMPUNS, (i) => { const o = cilindru(0.008, 0.075, fir, [-0.3 + (i * 0.6) / (IMPUNS - 1), y0, z0], 'y', 0.008, 8); o.rotation.z = i % 2 ? 0.5 : -0.5; o.visible = false; p.add(o); return o; });
    const ac = grup(topeste(grup(cilindru(0.004, 0.24, M.crom, [0, 0.1, 0.06], 'y', 0.012, 10), cilindru(0.006, 0.3, fir, [0.0, 0.3, 0.1], 'y', 0.006, 6))), bila(0.02, fir, [0, 0.22, 0.06])); ac.rotation.x = 0.5; p.add(ac);
    scena.add(masa, p); A.priveste(...VEDE_GURA);
    let s = 0, tras = null, auto = null, vechi = 0, gatat = false;
    const unde = (x) => p.localToWorld(V(x, y0, z0)), aseaza = () => { ac.position.set(-0.31 + s, y0, z0 + 0.02); G.pune(0.85, 1 - s / tot); puncte.forEach((o, i) => { o.visible = (i * tot) / (IMPUNS - 1) <= s + 1e-3; }); };
    const mergi = (nou) => { if (gatat || nou <= s) return; s = nou; aseaza(); if (s - vechi > 0.055) { vechi = s; sunet.clic(); } if (s >= tot - 1e-6) { gatat = true; auto?.kill(); A.sta(); ac.visible = false; A.bine(unde(0)); sunet.prinde(); gsap.to(p.scale, { x: MARE * 1.05, y: MARE * 1.12, z: MARE * 1.05, duration: 0.15, repeat: 3, yoyo: true }); gsap.delayedCall(1, () => { gsap.to([p.position, masa.position], { x: 9, duration: 0.7, ease: 'power2.in', onComplete: () => { A.sterge(p); A.sterge(masa); gata(); } }); }); } };
    const singur = (pana, iute) => { auto?.kill(); const u = { s }; auto = gsap.to(u, { s: pana, duration: Math.max(0.15, (pana - s) / iute), onUpdate: () => mergi(u.s) }); };
    // Degetul e citit în lungul gurii: cât de sus sau de jos e față de ea nu contează.
    const peGura = (e) => { const a = lume.peEcran(unde(-0.31)), b = lume.peEcran(unde(0.31)), q = punctSvg(A.svg, e.clientX, e.clientY); const la = ((q.x - a.x) / (b.x - a.x)) * tot; return la > tot - 0.04 ? tot : la; };
    aseaza(); gsap.delayedCall(0.8, () => A.cere('inchide', 'fabrica-inchide'));
    return {
      cadru(dt, t) { ac.rotation.z = 0.25 * Math.sin(t * 9) * (tras || auto?.isActive() ? 1 : 0.3); },
      jos(e) { if (A.stare === 'inchide') { auto?.kill(); tras = { e, miscat: false }; } },
      misca(e) { if (!tras || A.stare !== 'inchide') return; tras.miscat ||= Math.hypot(e.clientX - tras.e.clientX, e.clientY - tras.e.clientY) > 12; if (tras.miscat) mergi(Math.min(s + 0.05, peGura(e))); },
      sus(e) { const t = tras; tras = null; if (t && !t.miscat && e.type !== 'pointercancel' && A.stare === 'inchide') singur(taieAtins(CALE, s), 0.5); },
      arata: () => arataMana(lume.peEcran(unde(-0.31 + s)), lume.peEcran(unde(0.31))), pas() { tras = null; singur(tot, 0.7); },
      proba: () => ({ s, cale: [0, 0.25, 0.5, 0.75, 1].map((k) => lume.peEcran(unde(-0.31 + s + (tot - s) * k))) }),
    };
  };

  // ---- pe care sare gâsca? ----
  const incearca = (gata) => {
    const B = banc(A, { tavan: 2.6, sus: 0.9, perete: -0.9, aproape: 260, rezerva: 130 });
    const podium = topeste(grup(cilindru(1.15, 0.28, H.verde, [ACOLO.x, 0.14, ACOLO.z], 'y', 1.1, 44), cilindru(1.12, 0.03, H.stalp, [ACOLO.x, 0.285, ACOLO.z], 'y', 1.1, 44), rotunjit(0.95, 0.75, 0.85, 0.05, H.lemn, [ACASA.x, 0.375, ACASA.z]), rotunjit(0.7, 0.36, 0.8, 0.04, H.lemn, [ACASA.x - 0.75, 0.18, ACASA.z])));
    scena.add(podium); A.priveste(...VEDE, 0.01); zboara(gazda, ACASA, 0.5, 0.6); gsap.to(gazda.rotation, { y: 1.1, duration: 0.4 });
    const loc = B.loc(1.5, 0.5, 1.4, ACOLO.x, ACOLO.y + 0.3, ACOLO.z, { fel: 'podium' }), felul = amesteca(PANZE);
    const piese = amesteca(DE_PROBAT).map((f, i) => {
      const p = perna('patrata', { panza: felul[i], k: f === 'moale' ? 0.24 : f === 'deschisa' ? 0.8 : 1 }), o = grup(p, prinde(1.5, 0.9, 1.3, [0, 0.25, 0]));
      if (f === 'deschisa') { const g = gura(felul[i]); g.pune(0.8); p.add(g); }
      p.rotation.x = 0.3; return Object.assign(B.vino(o, 0.3 + (i - 1) * 1.95, { moale: 0.13, deschisa: 0.12, buna: 0.07 }[f], 1.7, i), { fel: f, p });
    });
    const cere = () => { loc.visible = true; A.cere('proba', 'fabrica-proba'); };
    const acasa = () => zboara(gazda, ACASA, 0.6, 1);
    B.seteaza(piese, [loc], (o) => {
      A.sta(); loc.visible = false;
      B.du(o, ACOLO, () => {
        const { p, fel: f } = o, plin = p.plin, varf = ACOLO.y + { moale: 0.14, deschisa: 0.4, buna: 0.5 }[f], u = { k: plin };
        gsap.to(p.rotation, { x: 0, duration: 0.2 }); sunet.buf();
        const turteste = (k, d) => gsap.to(u, { k, duration: d, ease: 'power2.out', onUpdate: () => p.pune(u.k) });
        gsap.timeline().to(gazda.scale, { y: 0.85, duration: 0.15, delay: 0.25 }).to(gazda.scale, { y: 1, duration: 0.1 }).call(() => {
          sunet.sus();
          zboara(gazda, { x: ACOLO.x, y: varf, z: ACOLO.z }, 0.7, 1.3).then(() => {
            if (f === 'buna') {
              // o aruncă tot mai sus, iar perna își revine de fiecare dată
              sunet.panza(); let n = 0;
              const salt = () => { if (n === 3) { A.bine(V(ACOLO.x, 1.6, ACOLO.z)); o.pus = true; A.sterge(loc); gata(); return; } const inalt = [0.8, 1.2, 1.6][n++]; gsap.timeline().to(gazda.position, { y: ACOLO.y + 0.16, duration: 0.11 }).call(() => { turteste(0.4, 0.11); }, null, 0).call(() => { sunet.boing(); turteste(1, 0.25); gazda.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2, duration: 0.2, repeat: 1, yoyo: true })); }).to(gazda.position, { y: varf + inalt, duration: 0.3, ease: 'power2.out' }).to(gazda.position, { y: varf, duration: 0.28, ease: 'power2.in' }).call(salt); };
              salt(); return;
            }
            turteste(0.04, 0.12); gsap.to(gazda.position, { y: ACOLO.y + 0.05, duration: 0.12 }); gsap.to(gazda.scale, { y: 0.6, x: 1.25, duration: 0.12 });
            if (f === 'moale') { sunet.buf(); A.voce.spune('fabrica-prea-moale', false); } else { sunet.panza(); sunet.stranut(); poc(ACOLO.x, ACOLO.y + 0.25, ACOLO.z + 0.5); A.voce.spune('fabrica-deschisa', false); }
            gsap.timeline().call(() => sunet.hihi(), null, 0.7).to(gazda.scale, { y: 1, x: 1, duration: 0.3, ease: 'back.out(2)' }, 0.9)
              .call(acasa, null, 1.3).call(() => { turteste(plin, 0.5); gsap.to(p.rotation, { x: 0.3, duration: 0.3 }); B.du(o, o.acasa, cere, 0.7); }, null, 2);
          });
        });
      }, 0.8);
    });
    gsap.delayedCall(1, cere);
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => arataMana(lume.peEcran(B.libere()[Math.floor(Math.random() * 3)] ?? B.libere()[0]), lume.peEcran(loc)), pas: () => B.pune(piese.find((o) => o.fel === 'buna'), loc), proba: () => ({ ...B.proba(), bun: 'buna' }) };
  };
  const J = insira(A, [coase, incearca], () => { bucati.scantei(V(ACOLO.x, 1.8, ACOLO.z)); A.bravo('fabrica-sare', 2.6); gsap.delayedCall(0.3, () => gazda.saluta()); });
  return { ...J, cadru(s, t) {
    J.cadru(s, t);
    for (const p of pene) { if (!p.viu) continue; p.t += s; p.vy = Math.max(-0.55, p.vy - 3 * s); p.vx *= 1 - 0.8 * s; p.vz *= 1 - 0.8 * s; p.x += p.vx * s; p.y = Math.max(0.06, p.y + p.vy * s); p.z += p.vz * s; if (p.y > 0.07) { p.a += s * 2.4; p.c += s * 2; } if (p.t > 4.5) p.viu = false; }
    puf.cadru(); pana.cadru();
  } };
}
