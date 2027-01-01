// Runda 10: fiecare pernă în cutia ei, cutiile pe palet, iar stivuitorul condus de gâscă le duce în camion.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir } from './santier.js';
import { M, rotunjit, corp, teava } from './unelte.js';
import { H } from './fabrica-hala.js';
import { perna } from './fabrica-perna.js';
import { gasca } from './fabrica-gasca.js';
import { pupitru } from './fabrica-receptia.js';
import { butonul } from './fabrica-umplut.js';
import { banc, insira } from './bloc-banc.js';
import { MARIMI, PANZE, PERNE, inCutie, PODEA, SUS_FURCA, RIDICAT, RIDICAT_ATINS } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), K = 0.92, VEDE = [[0, 5.1, 7.9], [0, 0.85, -0.1]], VEDE_MERS = [[1.1, 3.2, 11], [1.1, 1.75, -0.6]];
const folie = new T.MeshStandardMaterial({ color: '#e8f6fb', roughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false }), banda = new T.MeshStandardMaterial({ color: '#d9b45e', roughness: 0.3 });
const lat = (m) => PERNE.patrata.l * MARIMI[m] * K * 1.1 + 0.06, inalt = (m) => 0.52 * MARIMI[m] * K + 0.08;

// Cutia de carton, pe măsura pernei, cu patru clape. `inchide()` le lasă jos și pune banda.
function cutia(m) {
  const l = lat(m), h = inalt(m), g = 0.022, pereti = topeste(grup(cutie(l, g, l, H.carton, [0, g / 2, 0]), [-1, 1].map((k) => [cutie(l, h, g, H.carton, [0, h / 2, k * l / 2]), cutie(g, h, l, H.carton, [k * l / 2, h / 2, 0])])));
  const clape = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, z]) => { const c = cutie(x ? l / 2 : l, 0.016, z ? l / 2 : l, H.carton, [x * l / 4, 0, z * l / 4]), o = grup(c); o.position.set(x * l / 2, h, z * l / 2); return Object.assign(o, { x, z, deschide(u) { o.rotation.set(z * u, 0, -x * u); } }); });
  // semnul de pe cutie: o pernă desenată
  const semn = rotunjit(l * 0.34, l * 0.17, 0.012, 0.005, S.albastru, [0, h * 0.52, l / 2 + 0.012]), lipici = cutie(0.09, 0.006, l + 0.02, banda, [0, h + 0.016, 0]);
  lipici.visible = false; clape.forEach((c) => c.deschide(0.55));
  return Object.assign(grup(pereti, clape, semn, lipici), { marime: m, l, h, inchide() {
    const u = { a: 0.55 }; gsap.to(u, { a: -Math.PI + 0.02, duration: 0.45, ease: 'sine.in', onUpdate: () => clape.forEach((c) => c.deschide(u.a)) });
    gsap.delayedCall(0.5, () => { sunet.lipici(); lipici.visible = true; gsap.fromTo(lipici.scale, { z: 0.02 }, { z: 1, duration: 0.35 }); });
  } });
}
// Perna în punga ei de plastic.
function inPunga(m, fel) { const p = perna('patrata', { panza: fel, marime: m, k: 0.92 }); p.scale.multiplyScalar(K); const s = MARIMI[m] * K, pu = corp(new T.SphereGeometry(1, 28, 16), folie, [0, 0.24 * s, 0]); pu.scale.set(0.66 * s, 0.32 * s, 0.66 * s); pu.castShadow = false; pu.renderOrder = 5; pu.raycast = () => {}; return grup(p, pu, prinde(1.3 * s, 0.9, 1.25 * s, [0, 0.2, 0])); }
const paletul = () => topeste(grup(sir(6, (i) => cutie(0.2, 0.035, 1.5, H.lemn, [-0.65 + i * 0.26, 0.165, 0])), [-0.65, 0, 0.65].map((z) => cutie(1.5, 0.11, 0.13, H.lemnInchis, [0, 0.075, z]))));

// Stivuitorul roșu, cu fața spre +x; `furca(h)` urcă paletul.
function stivuitor(gazda) {
  const fix = topeste(grup(rotunjit(1.35, 0.55, 1.05, 0.12, S.rosu, [-0.75, 0.55, 0]), rotunjit(0.55, 0.75, 1.05, 0.14, S.negru, [-1.35, 0.68, 0]), rotunjit(0.5, 0.14, 0.6, 0.05, S.negru, [-0.85, 0.88, 0]), rotunjit(0.14, 0.5, 0.6, 0.05, S.negru, [-1.14, 1.12, 0]),
    [[-0.28, 0.5], [-0.28, -0.5], [-1.5, 0.5], [-1.5, -0.5]].map(([x, z]) => teava([[x, 0.8, z * 0.95], [x - (x > -1 ? 0.14 : -0.1), 2.3, z * 0.95]], 0.035, S.negru, 6, 8)), cutie(1.25, 0.05, 1.05, S.negru, [-0.9, 2.32, 0]), teava([[-0.18, 0.8, 0], [-0.36, 1.12, 0]], 0.03, S.negru, 4, 8),
    [-0.42, 0.42].map((z) => cutie(0.08, 2.35, 0.1, M.otelInchis, [0.05, 1.25, z])), cutie(0.08, 0.08, 0.94, M.otelInchis, [0.05, 2.4, 0]), cilindru(0.09, 0.12, H.stalp, [-1.4, 2.42, 0], 'y', 0.09, 16)));
  const volan = topeste(grup(corp(new T.TorusGeometry(0.16, 0.022, 8, 24), S.negru, [-0.38, 1.16, 0], [0, 1.2, 0])));
  const roti = [[-0.2, 0.3], [-1.35, 0.25]].flatMap(([x, r]) => [-0.48, 0.48].map((z) => { const o = topeste(grup(cilindru(r, 0.2, M.cauciuc, [0, 0, 0], 'z', r, 28), cilindru(r * 0.5, 0.22, H.stalp, [0, 0, 0], 'z', r * 0.5, 18), sir(5, (i) => cilindru(0.025, 0.24, S.negru, [Math.cos(i * 1.257) * r * 0.33, Math.sin(i * 1.257) * r * 0.33, 0], 'z', 0.025, 8)))); o.position.set(x, r, z); return Object.assign(o, { r }); }));
  const furca = topeste(grup(cutie(0.06, 0.42, 0.92, M.otelInchis, [0.13, 0.2, 0]), [-0.32, 0.32].map((z) => cutie(1.45, 0.05, 0.13, M.otelInchis, [0.85, 0.03, z]))));
  gazda.scale.setScalar(0.72); gazda.position.set(-0.82, 0.78, 0); gazda.rotation.y = Math.PI / 2;
  const o = grup(fix, volan, roti, furca, gazda);
  return Object.assign(o, { pe: furca, furca(h) { furca.position.y = h; }, mergi(x) { const d = x - o.position.x; o.position.x = x; roti.forEach((q) => { q.rotation.z -= d / q.r; }); } });
}
// Camionul cu prelata dată la o parte: se vede ce e înăuntru. Cabina e spre +x.
function camionul() {
  const roata = (x, z) => [cilindru(0.42, 0.3, M.cauciuc, [x, 0.42, z], 'z', 0.42, 28), cilindru(0.2, 0.32, H.tabla, [x, 0.42, z], 'z', 0.2, 18)];
  return topeste(grup(cutie(4.2, 0.16, 2.1, S.scandura2, [0, PODEA - 0.08, 0]), cutie(4.2, 0.2, 0.9, S.negru, [0, PODEA - 0.26, 0]), cutie(4.2, 2.1, 0.06, S.tabla, [0, PODEA + 1.05, -1.04]), cutie(0.08, 2.2, 2.1, S.tabla, [2.1, PODEA + 1.05, 0]), cutie(4.3, 0.09, 2.2, M.vopseaAlbastra, [0, PODEA + 2.15, 0]),
    sir(4, (i) => cutie(0.06, 2.1, 0.05, H.tabla, [-1.5 + i * 1.2, PODEA + 1.05, -0.99])), [-2.06].map((x) => [-1, 1].map((k) => cutie(0.07, 2.1, 0.07, H.tabla, [x, PODEA + 1.05, k * 1.03]))), sir(3, (i) => rotunjit(0.13, 2.05, 0.1, 0.04, M.vopseaAlbastra, [1.98 - i * 0.14, PODEA + 1.05, 1.04])),
    [-1.3, -0.35].map((x) => [cilindru(0.07, 1.8, S.negru, [x, 0.42, 0], 'z', 0.07, 12), cutie(0.3, 0.4, 0.5, S.negru, [x, 0.6, 0]), [-0.85, 0.85].map((z) => roata(x, z))]), cilindru(0.07, 1.8, S.negru, [3.1, 0.42, 0], 'z', 0.07, 12), [-0.85, 0.85].map((z) => roata(3.1, z)), rotunjit(1.5, 2.1, 2.1, 0.22, M.vopseaAlbastra, [3.05, 1.65, 0]), cutie(1.7, 0.3, 1.9, S.negru, [3.05, 0.62, 0]), cutie(0.7, 0.75, 2.12, M.geamDeschis, [3.3, 2.05, 0]), rotunjit(0.1, 0.16, 0.3, 0.03, M.stop, [-2.12, PODEA - 0.25, 0.8])));
}

export function ambalatul(A) {
  const { scena, L: lume, bucati } = A, W = { cutii: [] }, pal = paletul(), gazda = gasca();
  lume.lumineaza(0); gazda.position.set(-3.2, 0, -1.6); gazda.rotation.y = 0.5; scena.add(gazda);

  // ---- perna în cutia ei ----
  const impacheteaza = (gata) => {
    const B = banc(A, { tavan: 2.4, sus: 1, perete: -2, aproape: 200, rezerva: 130 }), ord = amesteca(Object.keys(MARIMI));
    A.priveste(...VEDE);
    let x = -2.15; const cutii = ord.map((m) => { const c = cutia(m), la = x + c.l / 2; x += c.l + 0.66; c.position.set(la, 0.01, -0.7); scena.add(c); return c; }), mij = (x - 0.66 - 2.15) / 2; cutii.forEach((c) => { c.position.x -= mij; });
    const tinte = cutii.map((c) => Object.assign(B.loc(c.l - 0.08, 0.05, c.l - 0.08, c.position.x, c.h * 0.6, c.position.z, { fel: c.marime }), { c }));
    const piese = amesteca(Object.keys(MARIMI)).map((m, i) => Object.assign(B.vino(inPunga(m, PANZE[i]), (i - 1) * 1.75, 0.02, 1.55, i), { fel: m }));
    const cere = () => { tinte.forEach((t) => { t.visible = !t.plin; }); A.cere('cutia', 'fabrica-cutia'); };
    B.seteaza(piese, tinte, (p, unde) => {
      const t = unde ?? B.goale()[0], c = t.c, cum = inCutie(p.fel, c.marime);
      A.sta(); tinte.forEach((o) => { o.visible = false; });
      B.du(p, { x: c.position.x, y: cum === 'mica' ? c.h + 0.06 : 0.05, z: c.position.z }, () => {
        if (cum === 'bun') {
          p.pus = t.plin = true; sunet.buf(); c.add(p); p.position.set(0, 0.04, 0); c.inchide(); W.cutii.push(c);
          gsap.delayedCall(0.95, () => { bucati.scantei(c.position.clone().setY(c.h + 0.2)); if (B.goale().length) cere(); else { A.bine(V(0, 1, -0.7)); gsap.delayedCall(0.5, gata); } });
          return;
        }
        // Prea mică: perna rămâne deasupra și sare. Prea mare: se plimbă dintr-o parte în alta.
        sunet.boing(); A.voce.spune(cum === 'mica' ? 'fabrica-nu-incape' : 'fabrica-prea-mare', false);
        const tl = gsap.timeline();
        if (cum === 'mica') tl.to(p.scale, { y: 0.7, duration: 0.14, repeat: 3, yoyo: true }).to(p.position, { y: '+=0.4', duration: 0.18, repeat: 1, yoyo: true });
        else { const d = (c.l - lat(p.fel)) / 2; tl.to(p.position, { x: c.position.x - d, duration: 0.16 }).call(sunet.lemn).to(p.position, { x: c.position.x + d, duration: 0.25 }).call(sunet.lemn).to(p.position, { x: c.position.x, duration: 0.16 }).to(c.rotation, { z: 0.06, duration: 0.09, repeat: 3, yoyo: true }, 0); }
        tl.call(() => { sunet.hihi(); gazda.saluta(); }).call(() => { B.du(p, p.acasa, cere, 0.9); }, null, '+=0.35');
      }, 1.1);
    });
    gsap.delayedCall(1.1, cere);
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata() { const p = B.libere()[0], t = B.goale(); if (p) arataMana(lume.peEcran(p), lume.peEcran(t[Math.floor(Math.random() * t.length)])); }, pas() { const p = B.libere()[0]; B.pune(p, B.goale().find((t) => t.fel === p.fel)); }, proba: () => ({ ...B.proba(), cutii: true }) };
  };

  // ---- cutiile pe palet, apoi stivuitorul ----
  const X0 = -0.75, XC = 3.35, marfa = grup(pal);
  const stivuieste = (gata) => {
    const ST = stivuitor(gasca()), CA = camionul(), P = pupitru(); Object.assign(W, { ST, CA, P });
    gazda.visible = false; A.priveste(...VEDE_MERS, 1.2);
    CA.position.set(12, 0, -0.9); ST.position.set(-7.5, 0, -0.9); ST.furca(0.02); P.position.set(0.55, 0.92, 1.5); P.visible = false; marfa.position.set(X0, 0, -0.9); marfa.visible = false; scena.add(ST, CA, P, marfa);
    gsap.to(CA.position, { x: XC + 0.55, duration: 1.6, delay: 0.5, ease: 'power2.out', onStart: () => sunet.camion(1.5) });
    marfa.visible = true; gsap.from(pal.position, { y: 2.5, duration: 0.6, delay: 0.4, ease: 'bounce.out' });
    // de la mare la mic, ca turnul să stea
    let y = 0.19; W.cutii.sort((a, b) => b.l - a.l).forEach((c, i) => { marfa.attach(c); const la = y; y += c.h + 0.03; gsap.timeline({ delay: 0.9 + i * 0.5 }).to(c.position, { y: la + 1.5, duration: 0.25 }).to(c.position, { x: 0, z: 0, duration: 0.3 }).to(c.position, { y: la, duration: 0.25, ease: 'power2.in' }).call(() => sunet.buf()); });
    const u = { x: -7.5 }; gsap.to(u, { x: X0 - 0.95, duration: 1.8, delay: 2.1, ease: 'sine.inOut', onUpdate: () => { ST.mergi(u.x); sunet.bucla('stivuitor', 0.7); }, onComplete: () => { sunet.clic(); P.visible = true; gsap.from(P.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, ease: 'back.out(2)' }); gata(); } });
    return { jos() {}, misca() {}, sus() {}, arata() {}, pas() {}, proba: () => ({}) };
  };
  const pune = (h) => { W.ST.furca(0.02 + h); marfa.position.y = h; };
  const ridica = (gata) => {
    const { P } = W; let h = 0, la = null, gatat = false;
    const B = butonul(A, 'ridica', { atins() { la = Math.min(SUS_FURCA, h + SUS_FURCA * RIDICAT_ATINS / RIDICAT); } });
    // Dunga verde de pe camion: până acolo trebuie să urce.
    const semn = cutie(0.5, 0.07, 0.06, M.vopseaVerde, [XC - 1.72, SUS_FURCA + 0.1, 0.16]); scena.add(semn); gsap.to(semn.scale, { x: 1.25, duration: 0.4, repeat: -1, yoyo: true }); W.semn = semn;
    gsap.delayedCall(0.4, () => A.cere('ridica', 'fabrica-ridica'));
    return {
      cadru(s) {
        const merge = !gatat && A.stare === 'ridica' && (B.merge() || la !== null); P.apasa(merge); if (!merge) return;
        h = Math.min(la ?? SUS_FURCA, h + (SUS_FURCA / RIDICAT) * s); pune(h); sunet.bucla('electric', 0.3 + 0.3 * h); if (la !== null && h >= la - 1e-6) la = null;
        if (h < SUS_FURCA - 1e-6) return;
        gatat = true; A.sta(); B.lasa(); sunet.prinde(); A.sterge(semn); gsap.to(P.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => { P.visible = false; } }); bucati.scantei(V(X0, SUS_FURCA + 0.3, 0)); gata();
      },
      jos: (e) => B.jos(e), misca() {}, sus: (e) => B.sus(e), arata: () => arataMana(lume.peEcran(P)), pas() { B.lasa(); la = SUS_FURCA; }, proba: () => ({ h, buton: lume.peEcran(P) }),
    };
  };
  const du = (gata) => {
    const de = X0 - 0.95, pana = XC - 0.95 - 0.35; let x = de, tras = null, la = null, gatat = false;
    const mergi = (nou) => { if (gatat) return; nou = Math.max(de, Math.min(pana, nou)); if (Math.abs(nou - x) < 1e-5) return; x = nou; W.ST.mergi(x); marfa.position.x = x + 0.95; if (x >= pana - 0.12) sfarsit(); };
    function sfarsit() {
      gatat = true; A.sta(); tras = null; la = null;
      const u = { x, h: SUS_FURCA };
      gsap.timeline().to(u, { x: pana, duration: 0.2, onUpdate: () => { W.ST.mergi(u.x); marfa.position.x = u.x + 0.95; } }).to(u, { h: PODEA, duration: 0.5, onUpdate: () => pune(u.h), onStart: () => sunet.jos() }).call(() => { sunet.buf(); A.bine(V(XC, 2.4, 0)); W.CA.attach(marfa); })
        .to(u, { x: -2.4, duration: 1.2, ease: 'sine.inOut', onUpdate: () => { W.ST.mergi(u.x); sunet.bucla('stivuitor', 0.6); } }, '+=0.15').call(gata);
    }
    gsap.delayedCall(0.3, () => A.cere('incarca', 'fabrica-incarca'));
    return {
      cadru(s) { if (gatat) return; if (la !== null) { const n = Math.min(la, x + s * 1.9); if (n >= la) la = null; mergi(n); sunet.bucla('stivuitor', 0.8); } else if (tras?.miscat) sunet.bucla('stivuitor', 0.6); },
      jos(e) { if (A.stare !== 'incarca') return; la = null; const q = lume.peSol(e, 0.9, -0.9); tras = { e, q: q.x, x, miscat: false }; },
      misca(e) { if (!tras || A.stare !== 'incarca') return; tras.miscat ||= Math.hypot(e.clientX - tras.e.clientX, e.clientY - tras.e.clientY) > 12; if (tras.miscat) { const la1 = tras.x + lume.peSol(e, 0.9, -0.9).x - tras.q; mergi(Math.max(x - 0.25, Math.min(x + 0.25, la1))); } },
      sus(e) { const t = tras; tras = null; if (t && !t.miscat && e.type !== 'pointercancel' && A.stare === 'incarca') la = x + (pana - de) / 3 + 0.02; },
      arata: () => arataMana(lume.peEcran(V(x - 0.5, 0.9, -0.3)), lume.peEcran(V(XC, 1.2, -0.3))), pas() { tras = null; la = pana; }, proba: () => ({ x, de: lume.peEcran(V(x - 0.5, 0.9, -0.3)), la: lume.peEcran(V(pana + 0.2, 0.9, -0.3)) }),
    };
  };
  return insira(A, [impacheteaza, stivuieste, ridica, du], () => {
    gsap.delayedCall(0.3, sunet.claxon); gsap.to(W.CA.position, { x: 15, duration: 2, delay: 0.8, ease: 'power2.in', onStart: () => sunet.camion(1.9) });
    gsap.delayedCall(0.5, () => { const g = W.ST.children.find((o) => o.saluta); g.saluta(); }); A.bravo('fabrica-plecat', 2.9);
  });
}
