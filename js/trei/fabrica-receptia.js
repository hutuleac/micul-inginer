// Runda 1: din camion, sacii cu pene se golesc în ladă, iar sulurile de pânză merg pe raft. Apoi aerul trage penele în sus, pe țeavă, la spălat.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir, zboara } from './santier.js';
import { M, rotunjit, strunjit, inel } from './unelte.js';
import { H, tubClar, lada } from './fabrica-hala.js';
import { panza } from './fabrica-perna.js';
import { roi, morman } from './fabrica-puf.js';
import { gasca } from './fabrica-gasca.js';
import { banc, insira } from './bloc-banc.js';
import { MARFA, undeMerge, TRAS, TRAS_ATINS, SACI } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), LADA = { x: 2.75, z: -1.3, l: 2.3, h: 0.85, a: 1.3 }, RAFT = { x: -1.1, z: -2.1 }, FATA = 2.1;
const VEDE = [[0.3, 4.3, 11.2], [0.3, 1.35, -0.4]], VEDE_LADA = [[2.1, 3.3, 7.4], [2.1, 1.5, -1.2]];
export const USA = { x: -4.6, l: 3.1 };

const CONTUR_SAC = new T.CatmullRomCurve3([[0.02, 0], [0.3, 0.01], [0.41, 0.15], [0.42, 0.4], [0.35, 0.66], [0.19, 0.82], [0.085, 0.88], [0.1, 0.93], [0.19, 1.04], [0.14, 1.05], [0.02, 1]].map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(38).map((p) => [Math.max(0.01, p.x), p.y]);
// Sacul: pânză albă, legat la gură, puțin lăsat la bază.
export function sacul() {
  const g = strunjit(CONTUR_SAC, panza('alba'), [0, 0, 0], 'y', 44), p = g.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = Math.atan2(z, x), f = 1 + 0.035 * Math.sin(u * 5 + y * 6) + (y > 0.7 ? 0.09 * Math.cos(u * 9) : 0.015 * Math.cos(u * 13)); p.setXYZ(i, x * f, y, z * f); }
  g.geometry.computeVertexNormals();
  return grup(g, inel(0.095, 0.022, S.scandura2, [0, 0.885, 0], [Math.PI / 2, 0, 0]), prinde(0.9, 1.1, 0.8, [0, 0.5, 0]));
}
// Sulul de pânză, culcat pe x, cu miezul de carton la capete.
export function sulul(fel, l = 1.15, r = 0.19) {
  const o = topeste(grup(cilindru(0.055, l + 0.16, H.carton, [0, 0, 0], 'x', 0.055, 18), [-1, 1].map((k) => sir(3, (i) => inel(r * (0.45 + i * 0.22), 0.007, S.toc, [k * (l / 2 + 0.002), 0, 0], [0, Math.PI / 2, 0])))));
  const p = cilindru(r, l, panza(fel), [0, 0, 0], 'x', r, 34), uv = p.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * l, uv.getX(i) * 2 * Math.PI * r);
  return grup(o, p, prinde(l + 0.2, 0.62, 0.6, [0, 0, 0]));
}
// Spatele camionului, tras la rampă: se vede doar cutia deschisă, prin ușă.
function camionul() {
  const { x, l } = USA, z = -7.4, alb = S.tabla;
  return topeste(grup(cutie(l + 1, 3, 0.1, H.intuneric, [x, 1.5, -10.6]), cutie(2.7, 0.12, 4.4, S.scandura2, [x, 0.5, z]), [-1, 1].map((k) => [cutie(0.1, 2.3, 4.4, alb, [x + k * 1.35, 1.7, z]), rotunjit(0.28, 0.2, 0.06, 0.03, M.stop, [x + k * 1.2, 0.33, -5.25]), cilindru(0.1, 0.24, S.negru, [x + k * 0.9, 0.2, -5.35], 'x', 0.1, 14)]), cutie(2.8, 0.1, 4.4, alb, [x, 2.88, z]), cutie(2.7, 2.3, 0.1, alb, [x, 1.7, z - 2.2]),
    // ce mai e în camion, ușile date la o parte, apoi rampa și jaluzeaua ridicată
    [[-0.8, -6.9], [0.05, -7.4], [0.85, -7], [-0.35, -6.2]].map(([a, b], i) => { const s = sacul(); s.children.pop(); s.position.set(x + a, 0.56, b); s.rotation.y = i * 2; return s; }), [-1, 1].map((k) => cutie(0.06, 2.3, 0.75, M.vopseaAlbastra, [x + k * 1.42, 1.7, -5.35])),
    cutie(l, 0.44, 1, S.beton, [x, 0.22, -5]), cilindru(0.24, l, H.tabla, [x, 3.02, -5.25], 'x', 0.24, 20), [-1, 1].map((k) => cutie(0.14, 3, 0.16, H.stalp, [x + k * l / 2, 1.5, -5.35]))));
}
// Raftul sulurilor: doi stâlpi cu câte trei brațe.
const LOC_SUL = (i) => V(RAFT.x, 0.62 + i * 0.62, RAFT.z + 0.14);
const raftul = () => topeste(grup([-0.655, 0.655].map((k) => [cutie(0.1, 2.25, 0.1, H.verde, [RAFT.x + k, 1.12, RAFT.z - 0.15]), cutie(0.1, 0.1, 0.85, H.verde, [RAFT.x + k, 0.05, RAFT.z]), sir(3, (i) => [cutie(0.08, 0.07, 0.48, H.verde, [RAFT.x + k, 0.56 + i * 0.62, RAFT.z + 0.08]), cutie(0.08, 0.16, 0.06, H.verde, [RAFT.x + k, 0.62 + i * 0.62, RAFT.z + 0.31])])])));
// Sorbul: o pâlnie de tablă peste ladă, țeava străvezie și suflanta verde.
function sorbul() {
  const { x, z } = LADA, tub = tubClar([[x + 0.5, 1.25, z - 0.1], [x + 0.5, 2.1, z - 0.15], [x + 0.55, 3.2, z - 0.4], [x + 1.3, 4.1, z - 0.7], [x + 3.4, 4.3, z - 0.9], [x + 6, 4.3, z - 0.9]], 0.25);
  const fix = topeste(grup(strunjit([[0.5, 0], [0.48, 0.06], [0.27, 0.42], [0.27, 0.5]], H.tabla, [x + 0.5, 0.82, z - 0.1]), cilindru(0.42, 0.34, H.verde, [x + 2.1, 0.75, z - 0.2], 'z', 0.42, 28), cutie(0.9, 0.3, 0.7, H.verdeInchis, [x + 2.1, 0.15, z - 0.2]), sir(6, (i) => cutie(0.5, 0.025, 0.03, H.verdeInchis, [x + 2.1, 0.56 + i * 0.075, z - 0.01])), cilindru(0.16, 2.6, H.tabla, [x + 2.1, 2.3, z - 0.4], 'y', 0.16, 18)));
  return Object.assign(grup(fix, tub), { cale: tub.cale });
}
// Cutia cu butonul verde.
export function pupitru() {
  const buton = cilindru(0.17, 0.1, new T.MeshStandardMaterial({ color: '#3fc46a', roughness: 0.35, emissive: '#1f9a48', emissiveIntensity: 0.5 }), [0, 0, 0.07], 'z', 0.15, 28);
  const o = grup(topeste(grup(cutie(0.12, 1, 0.12, H.verdeInchis, [0, -0.5, -0.05]), rotunjit(0.56, 0.56, 0.16, 0.05, H.stalp, [0, 0, -0.03]), cilindru(0.22, 0.05, S.negru, [0, 0, 0.05], 'z', 0.22, 28))), buton);
  o.position.set(LADA.x - 1.62, 0.95, LADA.z + 0.85);
  o.rotation.x = -0.12;
  return Object.assign(o, { apasa(da) { buton.position.z = da ? 0.045 : 0.07; } });
}
// Ce rămâne în hală după runda 1, pentru orice rundă care o arată.
export function receptiaGoala() { const l = lada(LADA.l, LADA.h, LADA.a); l.position.set(LADA.x, 0, LADA.z); return grup(camionul(), raftul(), l); }

const descarca = (A, W) => (gata) => {
  const B = banc(A, { tavan: 3, sus: 0.9, perete: -0.6, aproape: 210, rezerva: 110 }), { bucati } = A;
  const raft = B.loc(1.75, 2, 0.5, RAFT.x, 1.2, RAFT.z + 0.15, { fel: 'raft' }), cos = B.loc(LADA.l - 0.1, 0.7, LADA.a - 0.1, LADA.x, 1.1, LADA.z, { fel: 'lada' });
  // Marfa sare din camion la locul ei.
  const piese = amesteca(MARFA).map((fel, i) => {
    const sac = fel === 'sac', o = Object.assign(sac ? sacul() : sulul(fel), { fel, sac, acasa: { x: -2.35 + i * 1.42, y: sac ? 0 : 0.2, z: FATA } });
    o.position.set(USA.x, 0.6, -5.6); o.visible = false; A.scena.add(o);
    gsap.delayedCall(0.3 + i * 0.22, () => { o.visible = true; sunet.sus(); zboara(o, o.acasa, 0.75, 1.1).then(() => { (sac ? sunet.panza : sunet.lemn)(); }); });
    return o;
  });
  let goliti = 0, suluri = 0;
  const cere = () => { raft.visible = !raft.plin; cos.visible = !cos.plin; A.cere('descarca', 'fabrica-descarca'); };
  B.seteaza(piese, [raft, cos], (p, unde) => {
    const t = unde ?? B.goale()[0], bun = undeMerge(p.sac ? 'sac' : p.fel) === t.fel;
    A.sta();
    raft.visible = cos.visible = false;
    if (!bun) {
      B.du(p, { x: t.position.x, y: t.fel === 'lada' ? 1.1 : 1.2, z: t.position.z + 0.5 }, () => { sunet.boing(); gsap.to(p.rotation, { z: 0.25, duration: 0.1, repeat: 5, yoyo: true, onComplete: () => { p.rotation.z = 0; } }); A.voce.spune('fabrica-nu-aici', false); gsap.delayedCall(0.7, () => B.du(p, p.acasa, cere, 0.8)); }, 0.6);
      return;
    }
    p.pus = true;
    if (p.sac) goleste(p); else B.du(p, LOC_SUL(suluri++), () => { sunet.lemn(); bucati.scantei(p.position.clone()); raft.plin = suluri === MARFA.length - SACI; dupa(); }, 0.5);
  });
  function goleste(p) {
    sunet.panza();
    const plin = { k: goliti / SACI };
    B.du(p, { x: LADA.x - 0.45 + goliti * 0.35, y: 1.25, z: LADA.z }, () => {
      goliti++;
      // se răstoarnă cu gura în jos; penele curg, sacul rămâne moale
      gsap.timeline().to(p.rotation, { z: -2.5, duration: 0.5, ease: 'power2.in' }).to(p.position, { y: 2.1, duration: 0.4 }, '<').call(() => { sunet.panza(); W.toarna(p, 1.1); })
        .to(p.scale, { x: 0.55, z: 0.4, duration: 1.1, ease: 'sine.in' }).to(plin, { k: goliti / SACI, duration: 1.1, onUpdate: () => W.gramada.pune(plin.k) }, '<')
        .to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3 }).call(() => { p.visible = false; cos.plin = goliti === SACI; dupa(); });
    }, 1);
  }
  const dupa = () => { if (raft.plin && cos.plin) { A.bine(V(LADA.x, 1.4, LADA.z)); A.sterge(raft); A.sterge(cos); gsap.delayedCall(0.8, gata); } else cere(); };
  gsap.delayedCall(2.1, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => { const p = B.libere()[0]; if (p) arataMana(A.L.peEcran(p)); },
    pas() { const p = B.libere()[0]; B.pune(p, B.goale().find((t) => t.fel === undeMerge(p.sac ? 'sac' : p.fel))); }, proba: () => B.proba(),
  };
};
// Cât ține degetul, aerul trage penele din ladă în țeavă.
const absoarbe = (A, W) => (gata) => {
  const P = W.pupitru;
  let tine = false, inca = 0, singur = false, k = 1;
  A.priveste(...VEDE_LADA, 1.4);
  gsap.delayedCall(1.5, () => A.cere('absoarbe', 'fabrica-absoarbe'));
  return {
    cadru(s) {
      inca = Math.max(0, inca - s);
      const merge = A.stare === 'absoarbe' && (tine || singur || inca > 0);
      P.apasa(merge); W.trage(merge && k > 0);
      if (!merge) return;
      sunet.bucla('suflanta', 0.5 + 0.5 * (1 - k));
      k = Math.max(0, k - s / TRAS);
      W.gramada.pune(k);
      if (k > 0) return;
      A.sta(); tine = singur = false; inca = 0;
      A.bine(V(LADA.x + 0.5, 2.3, LADA.z));
      gsap.delayedCall(0.9, gata);
    },
    jos() { if (A.stare === 'absoarbe') { tine = true; singur = false; } }, misca() {},
    sus(e) { if (tine && e.type !== 'pointercancel') inca = TRAS_ATINS; tine = false; },
    arata: () => arataMana(A.L.peEcran(P)), pas() { singur = true; }, proba: () => ({ k, buton: A.L.peEcran(P) }),
  };
};
export function receptia(A) {
  const { scena } = A, S1 = sorbul(), { cale } = S1, W = { pupitru: pupitru() }, P = W.pupitru, gazda = gasca();
  A.priveste(...VEDE); A.L.lumineaza(0.6);
  gazda.position.set(0.42, 0, LADA.z - 0.75); gazda.rotation.y = 0.35;
  W.gramada = morman(scena, { raza: LADA.l / 2 - 0.16, inalt: 0.7, sz: 0.5, pene: 80, puf: 110 });
  W.gramada.position.set(LADA.x, 0.32, LADA.z); W.gramada.pune(0);
  scena.add(S1, P, gazda);
  // Penele din aer: întâi cad din sac, apoi urcă pe țeavă. Aceleași două roiuri pentru amândouă.
  const pene = roi(scena, 'pana', 90), puf = roi(scena, 'puf', 110, 0.2), toate = [...pene.lista, ...puf.lista], v = V(0, 0, 0), L0 = cale.getLength();
  let trage = false, sac = null, curge = 0, ceas = 0, rand = 0;
  W.toarna = (p, cat) => { sac = p; curge = cat; };
  W.trage = (da) => { trage = da; };
  const nou = (f) => { for (let i = 0; i < toate.length; i++) { const p = toate[rand++ % toate.length]; if (!p.viu) { Object.assign(p, { viu: true }, f(p)); return; } } };
  const cadru = (s, timp) => {
    for (ceas += s; ceas > 0.012; ceas -= 0.012) {
      if (curge > 0) { curge -= 0.012; if (Math.random() < 0.85) nou((p) => ({ fel: 'cade', x: sac.position.x + 0.45 + (Math.random() - 0.5) * 0.3, y: sac.position.y - 0.55, z: sac.position.z + (Math.random() - 0.5) * 0.4, v: 0.9 + p.r * 0.9 })); }
      if (trage) nou((p) => ({ fel: 'urca', s: -0.5, x0: LADA.x + (Math.random() - 0.5) * 1.5, z0: LADA.z + (Math.random() - 0.5) * 0.7, v: 2.4 + p.r * 1.6, r0: 0.05 + Math.random() * 0.12, u0: Math.random() * 6.28 }));
    }
    for (const p of toate) {
      if (!p.viu) continue;
      p.a += s * 3; p.c += s * (1.5 + p.r * 2);
      if (p.fel === 'cade') { p.y -= p.v * s; p.x += Math.sin(timp * 5 + p.u0 * 9 + p.r * 30) * s * 0.5; if (p.y < 0.75) p.viu = false; continue; }
      p.s += p.v * s;
      if (p.s < 0) { const k = 1 + p.s / 0.5; cale.getPointAt(0, v); p.x = p.x0 + (v.x - p.x0) * k; p.y = 0.75 + (v.y - 0.75) * k * k; p.z = p.z0 + (v.z - p.z0) * k; continue; }
      if (p.s >= L0) { p.viu = false; continue; }
      cale.getPointAt(p.s / L0, v);
      const u = p.u0 + p.s * 3; p.x = v.x + Math.cos(u) * p.r0; p.y = v.y + Math.sin(u * 1.3) * p.r0 * 0.6; p.z = v.z + Math.sin(u) * p.r0;
    }
    pene.cadru(); puf.cadru();
  };
  const J = insira(A, [descarca(A, W), absoarbe(A, W)], () => { gazda.sare(2); A.bravo('fabrica-receptie', 2.8); });
  return { ...J, cadru(s, t) { J.cadru(s, t); cadru(s, t); } };
}
