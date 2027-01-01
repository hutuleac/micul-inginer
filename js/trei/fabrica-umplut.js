// Runda 8: puful curge pe țeavă în pernă, iar cântarul arată cât s-a pus. Trei mărimi, fiecare cu semnul ei verde pe cadran.
import { S, T, grup, cutie, cilindru, topeste, sir } from './santier.js';
import { M, rotunjit, corp, inel } from './unelte.js';
import { H, tubClar } from './fabrica-hala.js';
import { perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { gura } from './fabrica-cusut.js';
import { pupitru } from './fabrica-receptia.js';
import { gasca } from './fabrica-gasca.js';
import { PERNE, MARIMI, PANZE, CANTAR, CANTAR_PLIN, limite, curgerea, cumEUmpluta, umpleAtins, panzaBuna } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), L = PERNE.patrata.l, TAVA = 1.0, Z = 0.1, VEDE = [[0.1, 3.8, 9.9], [0.1, 1.6, -0.4]], RAFT = { y: 1.42, z: -2.5 };
const geam = new T.MeshStandardMaterial({ color: '#dff3f7', roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false }), bine = new T.MeshBasicMaterial({ color: '#2fae57' }), albul = new T.MeshStandardMaterial({ color: '#fbfaf3', roughness: 0.5 });

// Cine ține degetul pe buton: cât e apăsat merge, iar o atingere scurtă cheamă `atins`. `merge()`: adevărat cât e ținut.
export function butonul(A, stare, { atins, lasat }) {
  let tine = null;
  return {
    merge: () => !!tine && A.stare === stare && performance.now() - tine > 160, lasa() { tine = null; },
    jos() { if (A.stare === stare) tine = performance.now(); }, misca() {},
    sus(e) { const t = tine; tine = null; if (t === null || A.stare !== stare) return; if (e.type !== 'pointercancel' && performance.now() - t < 260) atins(); else lasat?.(); },
  };
}
// Buncărul cu geam luminat: puful se învârte în el, ca în filmări.
const BUNCAR = { x: -3.1, y: 2.95, z: -0.9, l: 1.7, h: 1.7, a: 1.2 };
export function buncar({ x, y, z, l, h, a } = BUNCAR) {
  const st = (k, q) => cutie(0.1, h + y - h / 2, 0.1, H.verdeInchis, [x + k * (l / 2 - 0.05), (y + h / 2) / 2, z + q * (a / 2 - 0.05)]);
  const fix = topeste(grup([-1, 1].map((k) => [st(k, 1), st(k, -1), cutie(0.08, h, a, H.verde, [x + k * l / 2, y, z])]), cutie(l, h, 0.06, H.intuneric, [x, y, z - a / 2]), cutie(l + 0.16, 0.12, a + 0.16, H.verde, [x, y + h / 2, z]), cutie(l + 0.16, 0.16, a + 0.16, H.verde, [x, y - h / 2, z]), cutie(l + 0.1, 0.14, 0.1, H.verde, [x, y + h / 2 - 0.1, z + a / 2]), cutie(l - 0.3, 0.05, 0.1, M.lumina, [x, y + h / 2 - 0.1, z - a / 2 + 0.12])));
  const sticla = corp(new T.PlaneGeometry(l, h), geam, [x, y, z + a / 2]); sticla.castShadow = false; sticla.renderOrder = 6; sticla.raycast = () => {};
  return grup(fix, sticla);
}
// Cântarul: o tavă pe un picior gros și cadranul mare, cu semnul verde și acul roșu.
const R = 0.72, unghiul = (g) => (225 - (Math.min(CANTAR_PLIN + 0.3, g) / CANTAR_PLIN) * 270) * Math.PI / 180;
function cantarul() {
  const c = new T.Group(), fata = topeste(grup(cilindru(R + 0.09, 0.16, H.stalp, [0, 0, -0.06], 'z', R + 0.09, 48), cilindru(R, 0.02, albul, [0, 0, 0.03], 'z', R, 48),
    sir(CANTAR_PLIN * 2 + 1, (i) => { const u = unghiul(i / 2), mare = i % 2 === 0; return cutie(mare ? 0.13 : 0.07, mare ? 0.03 : 0.018, 0.01, S.negru, [Math.cos(u) * (R - 0.09), Math.sin(u) * (R - 0.09), 0.045], [0, 0, u]); })));
  const ac = topeste(grup(cutie(R * 0.86, 0.035, 0.015, S.rosu, [R * 0.33, 0, 0.075]), cilindru(0.065, 0.05, S.rosu, [0, 0, 0.07], 'z', 0.065, 20)));
  let semn = null;
  c.add(fata, ac); c.position.set(1.95, 2.35, -0.75); c.rotation.y = -0.16;
  const baza = topeste(grup(rotunjit(2.1, 0.08, 1.9, 0.03, M.prelucrat, [0, TAVA - 0.04, Z]), rotunjit(1.3, 0.62, 1.1, 0.08, H.verde, [0, 0.5, Z]), rotunjit(1.7, 0.2, 1.4, 0.05, H.verdeInchis, [0, 0.1, Z]), cutie(0.16, 1.9, 0.16, H.verdeInchis, [1.95, 0.95, -0.95]), cutie(1.5, 0.14, 0.14, H.verdeInchis, [1.3, 0.35, -0.55]), cutie(0.14, 0.14, 0.5, H.verdeInchis, [1.95, 0.35, -0.75])));
  return Object.assign(grup(baza, c), { cadran: c, arata(g) { ac.rotation.z = unghiul(g); }, tinta(t) {
    semn?.removeFromParent(); semn?.geometry.dispose();
    const [a, b] = limite(t), u0 = unghiul(b), u1 = unghiul(a);
    semn = corp(new T.RingGeometry(R * 0.52, R * 0.8, 24, 1, u0, u1 - u0), bine, [0, 0, 0.05]); semn.castShadow = false; c.add(semn);
    gsap.fromTo(semn.scale, { x: 1, y: 1 }, { x: 1.12, y: 1.12, duration: 0.25, repeat: 3, yoyo: true });
  } });
}

export function umplutul(A) {
  const { scena, L: lume, bucati } = A, tinut = () => progres.tinut('fabrica') ?? {}, P = pupitru(), C = cantarul(), gazda = gasca();
  const altele = amesteca(PANZE.filter((f) => f !== panzaBuna(tinut().cusuta?.panza))), ordine = amesteca(Object.keys(MARIMI));
  const tub = tubClar([[BUNCAR.x + 0.35, BUNCAR.y - 1.0, BUNCAR.z], [BUNCAR.x + 0.4, 1.7, BUNCAR.z + 0.2], [-2.2, 1.32, -0.2], [-1.55, 1.22, Z], [-0.95, 1.2, Z]], 0.15);
  const duza = topeste(grup(cilindru(0.19, 0.3, H.verde, [-0.95, 1.2, Z], 'x', 0.19, 24), inel(0.2, 0.03, M.crom, [-0.82, 1.2, Z], [0, Math.PI / 2, 0]), cutie(0.1, 1.05, 0.1, H.verdeInchis, [-1.02, 0.52, Z]), cutie(0.5, 0.05, 0.5, H.verdeInchis, [-1.02, 0.03, Z]), cutie(0.05, 0.34, 0.06, S.rosu, [-0.95, 1.5, Z], [0, 0, 0.5])));
  const polita = topeste(grup(cutie(4.5, 0.09, 1.15, H.lemn, [-0.3, RAFT.y - 0.05, RAFT.z]), [-2.3, 1.8].map((x) => cutie(0.1, RAFT.y - 0.05, 0.8, H.verde, [x, RAFT.y / 2 - 0.03, RAFT.z]))));
  P.position.set(1.95, 0.98, 1.35); gazda.position.set(3.5, 0, -0.35); gazda.rotation.y = -0.45;
  scena.add(buncar(), C, tub, duza, polita, P, gazda); lume.lumineaza(0); A.priveste(...VEDE); C.arata(0);
  // Pernele goale așteaptă pe jos, în față; una câte una vin la duză.
  const perne = ordine.map((marime, i) => {
    const fel = marime === 'medie' ? panzaBuna(tinut().cusuta?.panza) : altele[marime === 'mica' ? 0 : 1], p = perna('patrata', { panza: fel, marime, k: 0.03 }), g = gura(fel);
    p.add(g); g.pune(0.03); p.position.set(-1.95 + i * 0.3, 0.01 + i * 0.035, 1.6); p.rotation.y = 0.2 + i * 0.15; scena.add(p);
    return Object.assign(p, { marime, g, tinta: CANTAR[marime] });
  });
  const puf = roi(scena, 'puf', 60, 0.17), pana = roi(scena, 'pana', 16, 0.16), sus = roi(scena, 'puf', 46, 0.2), curg = [...puf.lista, ...pana.lista], cale = tub.cale, v = V(0, 0, 0), L0 = cale.getLength();
  sus.lista.forEach((p, i) => Object.assign(p, { viu: true, u: i * 2.4, q: 0.25 + 0.75 * p.r }));
  let nr = -1, p = null, g = 0, aratat = 0, pana1 = null, curge = false, ceas = 0, rand = 0, greseli = 0, oprit = 0;
  const arata = () => { const k = Math.max(0.03, Math.min(1.16, 0.03 + 0.97 * g / p.tinta)); p.pune(k); p.g.pune(Math.min(0.85, k)); };
  const cere = () => { oprit = 0; A.cere('umple', 'fabrica-umple'); };
  const B = butonul(A, 'umple', { atins() { pana1 = umpleAtins(g, p.tinta); }, lasat() { oprit = 0; } });

  function urmatoarea() {
    nr++; p = perne[nr]; g = 0;
    if (!p) { A.sta(); gazda.sare(2); A.bravo('fabrica-umplute', 2.8); return; }
    const s = MARIMI[p.marime]; C.tinta(p.tinta); sunet.ia();
    // gura vine la duză, oricât de mare ar fi perna
    gsap.timeline().to(p.position, { y: 2.1, duration: 0.35 }).to(p.position, { x: -0.8 + (L / 2) * s, z: Z, duration: 0.55, ease: 'sine.inOut' }).to(p.rotation, { y: -Math.PI / 2, duration: 0.55 }, '<').to(p.position, { y: TAVA + 0.01, duration: 0.3, ease: 'power2.in' }).call(() => { sunet.panza(); cere(); });
  }
  function gata1() {
    A.sta(); B.lasa(); pana1 = null;
    const q = p; C.arata(aratat); A.bine(V(0.2, TAVA + 0.7, Z)); gazda.saluta(); sunet.prinde();
    const loc = { mica: -1.75, medie: -0.55, mare: 0.95 }[q.marime];
    gsap.timeline().to(q.position, { y: 2.6, duration: 0.45, delay: 0.5 }).to(q.position, { x: loc, z: RAFT.z, duration: 0.6, ease: 'sine.inOut' }).to(q.rotation, { y: 0, duration: 0.6 }, '<').to(q.position, { y: RAFT.y, duration: 0.3, ease: 'power2.in' }).call(() => { sunet.buf(); urmatoarea(); });
  }
  function preaMult() {
    // Se umflă prea tare și puful iese pe la gură; rămâne mai puțin decât trebuie, ca să mai poată pune.
    A.sta(); B.lasa(); pana1 = null; greseli++;
    sunet.boing(); A.voce.spune('fabrica-prea-mult', false);
    const u = { g }, x = p.position.x - (L / 2) * MARIMI[p.marime];
    curg.forEach((q, i) => { Object.assign(q, { viu: false, asteapta: q.r * 0.7, fel: 'iese', x, y: TAVA + 0.25, z: Z + (q.r - 0.5) * 0.3, vx: -0.3 - ((i * 0.618) % 1) * 1.3, vy: 2 + q.r * 1.6, vz: 0.6 + ((i * 0.377) % 1) * 1.8, t: 0 }); });
    gsap.timeline().to(p.scale, { y: MARIMI[p.marime] * 1.12, duration: 0.1, repeat: 5, yoyo: true }).to(u, { g: p.tinta * 0.55, duration: 1, ease: 'sine.out', onUpdate: () => { g = u.g; arata(); } }, 0.2)
      .call(() => { sunet.hihi(); gazda.saluta(); }, null, 0.8).call(cere, null, 2);
  }
  gsap.delayedCall(0.8, urmatoarea);
  return {
    jos: (e) => B.jos(e), misca() {}, sus: (e) => B.sus(e),
    cadru(s, timp) {
      curge = A.stare === 'umple' && (B.merge() || pana1 !== null);
      P.apasa(curge);
      if (curge) {
        g = Math.min(pana1 ?? Infinity, g + curgerea(g, p.tinta) * s * (pana1 !== null ? 1.5 : greseli ? 0.8 : 1)); arata(); oprit = 0;
        sunet.bucla('suflanta', 0.35 + 0.1 * g);
        if (pana1 !== null && g >= pana1 - 1e-6) pana1 = null;
        if (cumEUmpluta(g, p.tinta) === 'mult') preaMult();
      } else if (A.stare === 'umple' && !B.merge() && cumEUmpluta(g, p.tinta) === 'bun' && (oprit += s) > 0.35) gata1();
      aratat += ((p && A.stare === 'umple' || nr < 3 && g ? g : 0) - aratat) * Math.min(1, s * 7);
      C.arata(Math.max(0, aratat + (curge ? 0.05 * Math.sin(timp * 30) : 0)));
      for (ceas += s; ceas > 0.018; ceas -= 0.018) if (curge) { const q = curg[rand++ % curg.length]; if (!q.viu) Object.assign(q, { viu: true, fel: 'curge', s: 0, v: 3 + q.r * 1.5, u: q.r * 6.28 }); }
      for (const q of curg) {
        if (q.fel === 'iese') { if (q.asteapta > 0) { q.asteapta -= s; if (q.asteapta <= 0) q.viu = true; continue; } q.t += s; q.vy = Math.max(-0.5, q.vy - 2.6 * s); q.vx *= 1 - s; q.vz *= 1 - s; q.x += q.vx * s; q.y = Math.max(0.1, q.y + q.vy * s); q.z += q.vz * s; q.a += s * 3; if (q.t > 2.8) { q.viu = false; q.fel = null; } continue; }
        if (!q.viu) continue;
        q.s += q.v * s; if (q.s >= L0) { q.viu = false; continue; }
        cale.getPointAt(q.s / L0, v); const u = q.u + q.s * 3; q.x = v.x; q.y = v.y + Math.cos(u) * 0.07; q.z = v.z + Math.sin(u) * 0.07; q.a += s * 4;
      }
      const tare = curge ? 2.4 : 0.9;
      sus.lista.forEach((q) => { q.u += s * tare * (0.7 + q.r); q.x = BUNCAR.x + Math.cos(q.u) * q.q * 0.68; q.y = BUNCAR.y + Math.sin(q.u * 0.83 + q.r * 9) * 0.6; q.z = BUNCAR.z + Math.sin(q.u) * q.q * 0.35; q.a += s; });
      puf.cadru(); pana.cadru(); sus.cadru();
    },
    arata: () => arataMana(lume.peEcran(P)), pas() { B.lasa(); pana1 = p.tinta; },
    proba: () => ({ nr, g, cum: p ? cumEUmpluta(g, p.tinta) : 'gata', buton: lume.peEcran(P) }),
  };
}
