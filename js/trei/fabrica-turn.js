// Runda 7: turnul de sortat. Aerul suflă de jos: puful, cel mai ușor, trece peste doi pereți; penele rămân în urmă. Maneta dă aerul.
// Pereții au altă înălțime la a doua încărcătură, deci și aerul potrivit e altul.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir } from './santier.js';
import { M, rotunjit, corp, bila, inel } from './unelte.js';
import { H, tubClar } from './fabrica-hala.js';
import { roi } from './fabrica-puf.js';
import { sacul } from './fabrica-receptia.js';
import { gasca } from './fabrica-gasca.js';
import { TREPTE, PERETI, inaltimea, despartitura, sorteaza } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), LAT = 1.5, X0 = -1.35, JOS = 0.95, INALT = 3.05, Z = -1.1, AD = 0.9, xc = (c) => X0 + c * LAT;
const VEDE = [[0.1, 2.8, 10.6], [0.1, 2.1, -0.8]], SAC = { x: 3.15, z: -0.35 }, PX = -3.15, PZ = 0.1, CURSA = 0.52;
const geam = new T.MeshStandardMaterial({ color: '#cfeaf2', roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false }), dosul = new T.MeshStandardMaterial({ color: '#22363c', roughness: 0.9 });

// Turnul: lemn, cu trei ferestre înalte, grătar jos și câte un ventilator sub primele două despărțituri.
function turnul() {
  const st = X0 - LAT / 2, dr = st + 3 * LAT, mij = (st + dr) / 2, l = dr - st, sus = JOS + INALT + 0.25, zf = Z + AD / 2;
  const fix = topeste(grup(
    cutie(l, sus - JOS, 0.06, dosul, [mij, (sus + JOS) / 2, Z - AD / 2]), [st, dr].map((x) => cutie(0.1, sus, AD + 0.1, H.lemn, [x, sus / 2, Z])), cutie(l + 0.3, 0.14, AD + 0.3, H.lemn, [mij, sus, Z]),
    cutie(l, JOS, 0.08, H.verde, [mij, JOS / 2, zf]), cutie(l + 0.1, 0.1, 0.14, H.lemn, [mij, JOS, zf]),
    sir(36, (i) => cutie(0.025, 0.03, AD - 0.1, H.tabla, [st + 0.12 + i * (l - 0.24) / 35, JOS + 0.02, Z])), cutie(l, 0.02, AD, H.intuneric, [mij, JOS - 0.06, Z]),
    [0, 1].map((c) => [cilindru(0.36, 0.05, H.intuneric, [xc(c), JOS / 2, zf + 0.05], 'z', 0.36, 30), inel(0.36, 0.035, H.stalp, [xc(c), JOS / 2, zf + 0.08])]), cutie(0.95, 0.55, 0.05, H.lemnInchis, [xc(2), JOS / 2, zf + 0.05]), cutie(0.3, 0.05, 0.06, M.crom, [xc(2), JOS / 2 + 0.12, zf + 0.1]),
  ));
  const elice = [0, 1].map((c) => { const e = topeste(grup(sir(4, (i) => { const u = i * Math.PI / 2; return cutie(0.27, 0.13, 0.015, H.tabla, [Math.cos(u) * 0.17, Math.sin(u) * 0.17, 0], [0.5 * Math.cos(u), 0.5 * Math.sin(u), u]); }), cilindru(0.06, 0.05, S.rosu, [0, 0, 0.01], 'z', 0.06, 16))); e.position.set(xc(c), JOS / 2, zf + 0.1); return e; });
  // Pereții alunecă în sus și în jos; muchia galbenă arată până unde ajung.
  const pereti = [0, 1].map((i) => { const o = topeste(grup(cutie(0.15, 2.5, AD - 0.1, H.lemn, [0, -1.25, 0]), cutie(0.24, 0.12, AD - 0.06, H.stalp, [0, -0.03, 0]))); o.position.set(st + (i + 1) * LAT, JOS + 1, Z - 0.02); return o; });
  const sticla = corp(new T.PlaneGeometry(l, sus - JOS), geam, [mij, (sus + JOS) / 2, zf + 0.02]); sticla.castShadow = false; sticla.renderOrder = 6; sticla.raycast = () => {};
  return Object.assign(grup(fix, elice, pereti, sticla), { elice, pereti });
}
// Maneta: un mâner roșu pe o scară cu patru trepte, din ce în ce mai late.
function maneta() {
  const fix = topeste(grup(rotunjit(1.0, 2.75, 0.14, 0.08, H.stalp, [0, 0, 0]), cutie(0.1, TREPTE * CURSA + 0.14, 0.03, S.negru, [-0.22, 0, 0.07]), sir(TREPTE, (i) => rotunjit(0.1 + i * 0.09, 0.16, 0.03, 0.014, H.verde, [0.06 + (0.1 + i * 0.09) / 2, (i + 1 - TREPTE / 2) * CURSA, 0.08])), cutie(0.16, 0.9, 0.12, H.verdeInchis, [0, -1.75, -0.04]), cutie(0.7, 0.08, 0.5, H.verdeInchis, [0, -2.1 + 0.02, 0])));
  const maner = topeste(grup(cilindru(0.05, 0.26, M.crom, [0, 0, 0.16], 'z', 0.05, 14), bila(0.19, S.rosu, [0, 0, 0.32]))); maner.position.x = -0.22;
  const o = grup(fix, maner, prinde(1.2, 2.9, 0.5)); o.position.set(PX, 2.13, PZ); o.rotation.y = 0.2;
  return Object.assign(o, { maner, pune(t) { maner.position.y = (t - TREPTE / 2) * CURSA; } });
}

export function turnulDeSortat(A) {
  const { scena, L, bucati, voce } = A, TU = turnul(), MA = maneta(), gazda = gasca(), sac = sacul();
  const intra = tubClar([[-6, 4.75, Z], [-3.4, 4.85, Z], [-1.9, 4.85, Z], [xc(0), 4.7, Z], [xc(0), 4.2, Z]], 0.2), iese = tubClar([[xc(2) + 0.72, 1.35, Z], [xc(2) + 1.05, 1.45, Z + 0.05], [SAC.x - 0.1, 1.75, SAC.z - 0.25], [SAC.x, 1.5, SAC.z], [SAC.x, 1.2, SAC.z]], 0.13);
  sac.position.set(SAC.x, 0, SAC.z); sac.scale.set(0.8, 0.35, 0.8); gazda.position.set(4.2, 0, -1.7); gazda.rotation.y = -0.4;
  scena.add(TU, MA, intra, iese, sac, gazda, topeste(grup(cutie(0.9, 0.06, 0.9, H.lemn, [SAC.x, 0.03, SAC.z]), cutie(0.08, 1.9, 0.08, H.verde, [SAC.x + 0.1, 0.95, SAC.z - 0.5]), cutie(0.08, 0.08, 0.55, H.verde, [SAC.x + 0.1, 1.86, SAC.z - 0.24]))));
  L.lumineaza(0); A.priveste(...VEDE);

  // ---- ce zboară ----
  const pana = roi(scena, 'pana', 42, 0.2), puf = roi(scena, 'puf', 84, 0.23);
  pana.lista.forEach((p, i) => { p.fel = i < 16 ? 'mare' : 'mica'; p.m = p.fel === 'mare' ? 0.4 + p.r * 0.1 : 0.19 + p.r * 0.05; });
  puf.lista.forEach((p) => { p.fel = 'puf'; });
  const toate = [...pana.lista, ...puf.lista];
  toate.forEach((p, i) => Object.assign(p, { cam: 0, st: 'pleaca', t: 0, dx: (((i * 0.618) % 1) - 0.5) * (LAT - 0.45), dz: (((i * 0.377) % 1) - 0.5) * (AD - 0.3), ph: i * 2.4, rabda: 0, mic: p.m }));
  // Dungile de aer: urcă în primele două despărțituri, cu atât mai sus cu cât suflă mai tare.
  const ND = 34, dungi = new T.InstancedMesh(new T.BoxGeometry(0.014, 0.34, 0.004), new T.MeshBasicMaterial({ color: '#d9f4ff', transparent: true, opacity: 0.32, depthWrite: false }), ND), q = new T.Matrix4(), dl = sir(ND, (i) => ({ x: xc(i % 2) + (((i * 0.618) % 1) - 0.5) * (LAT - 0.25), z: Z + 0.35 - ((i * 0.377) % 1) * 0.6, f: (i * 0.271) % 1 }));
  dungi.frustumCulled = false; dungi.castShadow = false; dungi.raycast = () => {}; scena.add(dungi);

  const ordine = amesteca(['jos', 'sus']);
  let runda = 0, pereti = PERETI[ordine[0]], aer = 0, mana = 0, trepta = 0, tras = null, stat = 0, spus = false, ceas = 0;
  const pePereti = (durata) => TU.pereti.forEach((o, i) => { if (!durata) o.position.y = JOS + pereti[i]; else gsap.to(o.position, { y: JOS + pereti[i], duration: durata, ease: 'sine.inOut' }); });
  pePereti(0); MA.pune(0);
  const incarca = () => toate.forEach((p, i) => { if (p.fel === 'puf' || p.st === 'pleaca') pica(p, 0.1 + ((i * 0.618) % 1) * 1.6); });
  function pica(p, dupa = 0) { Object.assign(p, { st: 'cade', t: -dupa, cam: 0, viu: false, m: p.mic, rabda: 0.4 + p.r * 1.8 }); }
  const bune = () => [1, 2, 3, 4].find((a) => sorteaza(a, pereti) === 'bun');
  const cere = () => { stat = 0; spus = false; A.cere('aer', runda ? 'fabrica-pereti' : 'fabrica-aer'); };

  function pune(t) {
    t = Math.max(0, Math.min(TREPTE, t));
    if (t === trepta) return;
    trepta = t; stat = 0; spus = false; sunet.clic();
    // Penele ajunse prea departe se iau de la capăt, prin țeavă; puful ajuns la locul lui rămâne.
    toate.forEach((p) => { if (p.fel !== 'puf' && p.cam > despartitura(p.fel, t, pereti)) { p.st = 'pleaca'; p.t = 0; } });
  }
  function gata1() {
    A.sta(); tras = null;
    A.bine(V(xc(2), JOS + 1, Z + 0.6)); gazda.sare(1);
    toate.forEach((p) => { if (p.fel === 'puf') { p.cam = 2; p.st = 'sac'; p.t = -p.r * 1.3; } });
    const plin = { k: runda ? 0.68 : 0.35 };
    gsap.to(plin, { k: runda ? 1 : 0.68, duration: 1.9, delay: 0.6, ease: 'sine.inOut', onUpdate: () => { sac.scale.set(0.75 + 0.25 * plin.k, plin.k, 0.75 + 0.25 * plin.k); } });
    runda++;
    gsap.delayedCall(2.7, () => {
      if (runda === 2) { sunet.panza(); bucati.scantei(V(SAC.x, 1, SAC.z + 0.4)); gazda.sare(2); aer = 0; trepta = 0; gsap.to({ u: mana }, { u: 0, duration: 0.5, onUpdate() { mana = this.targets()[0].u; } }); A.bravo('fabrica-sortat', 2.7); return; }
      // A doua încărcătură: pereții se mută, aerul rămâne cum l-a lăsat copilul.
      pereti = PERETI[ordine[1]]; sunet.scartie(); pePereti(0.9);
      toate.forEach((p) => { if (p.fel !== 'puf') { p.st = 'pleaca'; p.t = 0; } });
      gsap.delayedCall(1, () => { toate.forEach((p, i) => pica(p, ((i * 0.618) % 1) * 1.5)); });
      gsap.delayedCall(1.8, cere);
    });
  }
  incarca();
  gsap.delayedCall(1.9, cere);

  const v = V(0, 0, 0);
  function misca(s, timp) {
    aer += ((A.stare === 'aer' || runda === 1 || trepta ? trepta : 0) - aer) * Math.min(1, s * 3);
    let inPlus = 0, dePus = 0;
    toate.forEach((p, i) => {
      p.t += s;
      const h = Math.min(INALT - 0.15, inaltimea(p.fel, aer)), usor = p.fel === 'puf' ? 1 : p.fel === 'mica' ? 1.5 : 2.1;
      if (p.st === 'cade') {
        if (p.t < 0) return;
        if (!p.viu) { p.viu = true; p.x = xc(0) + p.dx * 0.25; p.y = JOS + INALT + 0.9; p.z = Z + p.dz * 0.3; }
        p.x += (xc(0) + p.dx - p.x) * Math.min(1, s * 1.4); p.z += (Z + p.dz - p.z) * Math.min(1, s * 1.4); p.y -= (1.3 + usor * 0.5) * s; p.a += s * 2;
        if (p.y < JOS + 0.12 + 0.6 * h) { p.st = 'sta'; p.t = 0; }
      } else if (p.st === 'sta') {
        const jos = JOS + 0.08 + ((i * 0.271) % 1) * 0.22, la = p.cam === 2 ? jos + (p.fel === 'puf' ? ((i * 0.733) % 1) * 0.42 : 0.1) : aer < 0.15 ? jos : Math.max(jos, JOS + h * (0.12 + 0.84 * (0.5 + 0.5 * Math.sin(timp * (1.1 + p.r * 0.9) + p.ph))));
        p.y += Math.max(-usor * s, Math.min(2.6 * s, la - p.y)); // urcă mai repede decât cade
        const leagan = p.cam === 2 ? 0 : Math.min(1, aer) * 0.16; p.x += (xc(p.cam) + p.dx + Math.sin(timp * 1.7 + p.ph) * leagan - p.x) * Math.min(1, s * 3); p.z += (Z + p.dz - p.z) * Math.min(1, s * 3);
        const r = p.cam === 2 || aer < 0.15 ? 0 : 1; p.a += s * r * (1.2 + p.r); p.c += s * r * (0.8 + p.r);
        if (despartitura(p.fel, trepta, pereti) > p.cam && Math.abs(aer - trepta) < 0.25 && (p.rabda -= s) < 0) Object.assign(p, { st: 'sare', t: 0, x0: p.x, y0: p.y });
      } else if (p.st === 'sare') {
        // urcă până deasupra peretelui, trece și coboară dincolo
        const k = Math.min(1, p.t / 1.15), varf = Math.min(INALT + 0.05, pereti[p.cam] + 0.28 + p.r * 0.2) + JOS, x1 = xc(p.cam + 1) + p.dx, e = k * k * (3 - 2 * k), y1 = JOS + 0.3;
        p.x = p.x0 + (x1 - p.x0) * Math.max(0, Math.min(1, (e - 0.25) / 0.6)); p.y = k < 0.5 ? p.y0 + (varf - p.y0) * Math.sin(k * Math.PI) : y1 + (varf - y1) * Math.sin(k * Math.PI); p.a += s * 3;
        // Aerul s-a putut schimba cât era în aer: o pană ajunsă prea departe se ia și ea de la capăt.
        if (k === 1) { p.cam++; p.st = p.fel !== 'puf' && p.cam > despartitura(p.fel, trepta, pereti) ? 'pleaca' : 'sta'; p.t = 0; p.rabda = 0.2 + p.r * 1.2; }
      } else if (p.st === 'pleaca') { p.m = p.mic * Math.max(0, 1 - p.t / 0.35); if (p.t > 0.4 && p.viu) { p.viu = false; if (A.stare === 'aer') pica(p, p.r * 0.8); } }
      else if (p.st === 'sac' && p.t > 0) {
        const k = p.t / 1.1; if (k >= 1) { p.viu = false; p.st = 'dus'; return; }
        if (k < 0.3) { iese.cale.getPointAt(0, v); const f = k / 0.3; p.x += (v.x - p.x) * f; p.y += (v.y - p.y) * f; p.z += (v.z - p.z) * f; p.m = p.mic * (1 - 0.35 * f); } else { iese.cale.getPointAt((k - 0.3) / 0.7, v); p.x = v.x; p.y = v.y; p.z = v.z; }
      }
      if (p.fel === 'puf') { if (p.cam < 2) dePus++; } else if (p.cam === 2) inPlus++;
    });
    pana.cadru(); puf.cadru();
    dl.forEach((d, i) => { const sus = Math.min(INALT, aer * 0.8), y = ((d.f + ceas * 0.9) % 1) * sus, k = aer > 0.1 ? Math.min(1, aer) * Math.sin(Math.min(1, y / Math.max(0.1, sus)) * Math.PI) : 0; dungi.setMatrixAt(i, q.makeScale(k, Math.max(0.01, k), k).setPosition(d.x, JOS + 0.1 + y, d.z)); });
    dungi.instanceMatrix.needsUpdate = true;
    ceas += s * (0.4 + aer * 0.35); TU.elice.forEach((e) => { e.rotation.z -= s * aer * 7; });
    if (aer > 0.2) sunet.bucla('suflanta', aer * 0.16);
    if (A.stare !== 'aer' || tras) return;
    stat += s;
    const rez = trepta ? sorteaza(trepta, pereti) : 'oprit';
    // După câteva secunde, puful rămas trece oricum: runda nu așteaptă întâmplarea.
    if (rez === 'bun') { if (stat > 5) toate.forEach((p) => { if (p.fel === 'puf') p.rabda = -1; }); if (!inPlus && stat > 1.5 && (dePus === 0 || stat > 9)) gata1(); return; }
    if (spus || rez === 'oprit') return;
    if (rez === 'slab' && stat > 3.4) { spus = true; voce.spune('fabrica-slab', false); sunet.jos(); gsap.fromTo(MA.maner.rotation, { z: -0.15 }, { z: 0.15, duration: 0.09, repeat: 5, yoyo: true, onComplete: () => { MA.maner.rotation.z = 0; } }); }
    if (rez === 'tare' && (inPlus > 5 || stat > 6)) { spus = true; voce.spune('fabrica-tare', false); sunet.boing(); gsap.delayedCall(0.5, () => { sunet.hihi(); gazda.saluta(); }); }
  }
  const treaptaEcran = (t) => { MA.updateWorldMatrix(true, false); return L.peEcran(MA.localToWorld(V(-0.22, (t - TREPTE / 2) * CURSA, 0.3))); }, pasPx = () => (treaptaEcran(0).y - treaptaEcran(TREPTE).y) / TREPTE;
  return {
    cadru(s, t) { const la = tras?.miscat ? tras.la : trepta; mana += (la - mana) * Math.min(1, s * 14); MA.pune(mana); misca(s, t); },
    jos(e) { if (A.stare !== 'aer') return; const p = punctSvg(A.svg, e.clientX, e.clientY); tras = { p, de: trepta, la: trepta, miscat: false }; },
    misca(e) { if (!tras || A.stare !== 'aer') return; const p = punctSvg(A.svg, e.clientX, e.clientY), d = tras.p.y - p.y; if (Math.abs(d) > 12) tras.miscat = true; if (tras.miscat) { tras.la = Math.max(0, Math.min(TREPTE, tras.de + d / pasPx())); pune(Math.round(tras.la)); } },
    sus(e) {
      const t = tras; tras = null; if (!t || t.miscat || e.type === 'pointercancel' || A.stare !== 'aer') return;
      // Atinsă pe scară, maneta vine acolo; în altă parte urcă o treaptă, iar de la capăt o ia de jos.
      const sc = treaptaEcran(0); pune(Math.abs(t.p.x - sc.x - 25) < 90 && t.p.y < sc.y + 40 ? Math.max(1, Math.min(TREPTE, Math.round((sc.y - t.p.y) / pasPx()))) : (trepta % TREPTE) + 1);
    },
    arata() { const t = trepta < TREPTE ? trepta + 1 : 1; arataMana(treaptaEcran(trepta), treaptaEcran(t)); },
    pas() { tras = null; pune(bune()); },
    proba: () => ({ trepta, runda, buna: bune(), stat, trepte: sir(TREPTE + 1, treaptaEcran) }),
  };
}
