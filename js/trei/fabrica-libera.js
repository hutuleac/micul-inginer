// Runda 12, liberă: copilul își face pernele lui. Alege forma, mărimea, pânza și umplutura, o umple, iar gâsca sare pe ea. Se încheie din săgeată.
import { T, grup, cutie, cilindru, prinde, topeste, sir, zboara } from './santier.js';
import { M, corp, bila } from './unelte.js';
import { H, tubClar } from './fabrica-hala.js';
import { perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { sulul, pupitru } from './fabrica-receptia.js';
import { buncar, butonul } from './fabrica-umplut.js';
import { gasca } from './fabrica-gasca.js';
import { banc } from './bloc-banc.js';
import { FORME, MARIMI, PANZE, PERNE, UMPLUTURI, PASI_LIBER, SALT, PE_RAFT, pernaBuna, peRaft } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { MAI_DEPARTE } from '../desen.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), VEDE = [[0, 4.1, 9.9], [0, 1.45, -0.3]], LOC = { x: 0, y: 0.5, z: -0.5 }, SAGEATA = { x: 1040, y: 96 }, ACASA = { x: 2.8, y: 0, z: -0.9 }, BUNCAR = { x: -3.05, y: 2.75, z: -1.3, l: 1.5, h: 1.5, a: 1.1 };
const sticla = new T.MeshStandardMaterial({ color: '#dff3f7', roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false, side: 2 }), vatos = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.12 });
// Borcanul cu umplutură: puf, pene sau vată.
function borcan(fel) {
  const o = new T.Group(), g = corp(new T.CylinderGeometry(0.43, 0.43, 0.74, 32, 1, true), sticla, [0, 0.38, 0]); g.castShadow = false; g.renderOrder = 6;
  o.add(topeste(grup(cilindru(0.45, 0.05, H.lemn, [0, 0.025, 0], 'y', 0.45, 32), corp(new T.TorusGeometry(0.43, 0.022, 8, 36), H.lemn, [0, 0.75, 0], [Math.PI / 2, 0, 0]))), g, prinde(1, 1.1, 0.9, [0, 0.45, 0]));
  if (fel === 'vata') o.add(topeste(grup(sir(26, (i) => { const u = i * 2.4, r = 0.3 * Math.sqrt((i * 0.618) % 1); return bila(0.15 + ((i * 0.37) % 1) * 0.05, vatos, [Math.cos(u) * r, 0.14 + (i / 26) * 0.72, Math.sin(u) * r]); }))));
  else { const r = roi(o, fel === 'puf' ? 'puf' : 'pana', fel === 'puf' ? 46 : 54, fel === 'puf' ? 0.3 : 0.34); r.lista.forEach((p, i) => { const u = i * 2.4, d = 0.3 * Math.sqrt((i * 0.618) % 1); Object.assign(p, { viu: true, x: Math.cos(u) * d, y: 0.12 + (i / r.lista.length) * 0.78, z: Math.sin(u) * d }); }); r.cadru(); }
  return o;
}
const mostra = (o, k, l = 1.3) => { o.scale.setScalar(k); return grup(o, prinde(l, 1, 1.15, [0, 0.25, 0])); };

export function fabricaMea(A) {
  const { svg, scena, L: lume, bucati } = A, tinut = () => progres.tinut('fabrica') ?? {}, gazda = gasca(), P = pupitru(), B = banc(A, { tavan: 2.6, sus: 0.9, perete: -1, aproape: 260, rezerva: 130 });
  lume.lumineaza(0); A.priveste(...VEDE);
  gazda.position.set(ACASA.x, ACASA.y, ACASA.z); gazda.rotation.y = -0.55;
  const masa = topeste(grup(cilindru(1.3, 0.16, H.stalp, [LOC.x, LOC.y - 0.1, LOC.z], 'y', 1.3, 48), cilindru(0.95, LOC.y - 0.18, H.verde, [LOC.x, (LOC.y - 0.18) / 2, LOC.z], 'y', 0.75, 36), cilindru(1.22, 0.02, M.prelucrat, [LOC.x, LOC.y - 0.015, LOC.z], 'y', 1.22, 48)));
  // Raftul cu pernele făcute, sus în spate: patru pe fiecare poliță.
  const raft = topeste(grup([1.72, 2.72].map((y) => cutie(5.2, 0.08, 0.95, H.lemn, [0.1, y, -2.75])), [-2.45, 2.65].map((x) => cutie(0.1, 2.75, 0.8, H.verde, [x, 1.37, -2.75]))));
  const tub = tubClar([[BUNCAR.x + 0.3, 1.9, BUNCAR.z], [BUNCAR.x + 0.45, 1.25, BUNCAR.z + 0.25], [-1.95, 0.85, -0.7], [-1.05, LOC.y + 0.24, LOC.z]], 0.13);
  P.position.set(1.6, 0.92, 1.35); P.visible = false;
  scena.add(masa, raft, buncar(BUNCAR), tub, gazda, P);
  const inBuncar = { puf: roi(scena, 'puf', 40, 0.2), pene: roi(scena, 'pana', 34, 0.24), vata: roi(scena, 'puf', 40, 0.3) }, curg = { puf: roi(scena, 'puf', 40, 0.16), pene: roi(scena, 'pana', 34, 0.17), vata: roi(scena, 'puf', 34, 0.24) }, cale = tub.cale, lung = cale.getLength(), v = V(0, 0, 0);
  Object.values(inBuncar).forEach((r) => r.lista.forEach((p, i) => { p.u = i * 2.4; }));
  const loc = B.loc(1.5, 0.35, 1.5, LOC.x, LOC.y + 0.18, LOC.z, { fel: 'masa' });

  // ---- raftul ----
  const peLoc = (i) => V(-1.85 + (i % 4) * 1.3, i < 4 ? 1.77 : 2.77, -2.7), lista = [], asaza = (p, i, d) => { const q = peLoc(i); gsap.to(p.position, { x: q.x, y: q.y, z: q.z, duration: d, ease: 'sine.inOut' }); };
  const peRaftMic = (d) => { const p = perna(d.forma, { panza: d.panza, marime: d.marime, k: 0.97, mic: true }); p.scale.multiplyScalar(0.85); p.rotation.x = d.forma === 'cilindrica' ? 0 : 0.35; return p; };
  (Array.isArray(tinut().perne) ? tinut().perne : []).slice(-PE_RAFT).map(pernaBuna).forEach((d, i) => { const p = peRaftMic(d); p.position.copy(peLoc(i)); scena.add(p); lista.push(p); });

  // ---- săgeata ----
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="gata-fabrica" pointer-events="none" visibility="hidden"><g transform="translate(${SAGEATA.x} ${SAGEATA.y}) scale(.68)">${MAI_DEPARTE}</g></g>`);
  const sageata = svg.querySelector('#gata-fabrica'); let sePoate = false, sfarsit = false, peSag = false, facute = 0;
  const arataSageata = (da) => { sePoate = da && (facute > 0 || lista.length > 0); sageata.setAttribute('visibility', sePoate ? 'visible' : 'hidden'); };
  function incheie() { if (sfarsit) return; sfarsit = true; A.sta(); arataSageata(false); loc.visible = false; A.bine(V(0, 1.6, 0)); gazda.sare(3); lista.forEach((p, i) => gsap.to(p.position, { y: '+=0.25', duration: 0.18, delay: i * 0.08, repeat: 3, yoyo: true })); A.bravo('fabrica-mea-gata', 3); }

  // ---- alegerile, pe rând ----
  let D = {}, pas = 0, piese = [], p = null, g = 0, la = null, curge = 0, ceas = 0, rand = 0, umplut = false;
  const k0 = 0.05, reface = (k) => { const vechi = p; p = perna(D.forma, { panza: D.panza ?? 'alba', marime: D.marime ?? 'medie', k }); p.position.set(LOC.x, LOC.y, LOC.z); scena.add(p); if (vechi) A.sterge(vechi); gsap.from(p.scale, { x: 0.5, y: 0.5, z: 0.5, duration: 0.3, ease: 'back.out(2)' }); };
  const FEL = {
    forma: { ce: FORME, face: (f) => mostra(perna(f, { k: 0.95 }), 0.95), y: 0.05 },
    marimea: { ce: Object.keys(MARIMI), face: (m) => mostra(perna(D.forma, { marime: m, k: 0.6 }), 0.95 * MARIMI[m]), y: 0.05 },
    desenul: { ce: PANZE, face: (f) => grup(sulul(f, 1.25, 0.24)), y: 0.26 },
    umplutura: { ce: UMPLUTURI, face: borcan, y: 0.02 },
  };
  const CERERI = { forma: 'fabrica-forma', marimea: 'fabrica-marimea', desenul: 'fabrica-desenul', umplutura: 'fabrica-umplutura' };
  function urmatorul() {
    const ce = PASI_LIBER[pas]; if (!ce) { umple(); return; }
    const F = FEL[ce], ord = ce === 'marimea' ? F.ce : amesteca(F.ce);
    piese = ord.map((x, i) => Object.assign(B.vino(F.face(x), 0.2 + (i - 1) * 1.85, F.y, 1.5, i), { fel: x }));
    loc.visible = !p; B.seteaza(piese, [loc], (o) => ales(ce, o));
    gsap.delayedCall(0.55, () => { if (sfarsit) return; arataSageata(pas === 0); A.cere(ce, CERERI[ce]); });
  }
  function ales(ce, o) {
    A.sta(); arataSageata(false); o.pus = true; loc.visible = false;
    piese.filter((q) => q !== o).forEach((q) => gsap.to(q.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => A.sterge(q) }));
    if (ce === 'umplutura') {
      // borcanul se varsă în buncăr
      B.du(o, { x: BUNCAR.x, y: 3.7, z: BUNCAR.z }, () => { D.umplutura = o.fel; (o.fel === 'vata' ? sunet.buf : sunet.panza)(); gsap.to(o.rotation, { z: -2.2, duration: 0.3 }); gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, delay: 0.35, onComplete: () => { A.sterge(o); pas++; urmatorul(); } }); Object.entries(inBuncar).forEach(([f, r]) => r.lista.forEach((q) => { q.viu = f === o.fel; })); }, 0.3);
      return;
    }
    B.du(o, { x: LOC.x, y: LOC.y + 0.25, z: LOC.z }, () => {
      D[{ forma: 'forma', marimea: 'marime', desenul: 'panza' }[ce]] = o.fel; A.sterge(o); reface(ce === 'forma' ? 0.6 : k0 + 0.25); sunet.prinde(); bucati.scantei(V(LOC.x, LOC.y + 0.6, LOC.z), { cat: 10 });
      const u = { k: p.plin }; gsap.to(u, { k: ce === 'desenul' ? k0 : 0.3, duration: 0.4, delay: 0.15, onUpdate: () => p?.pune(u.k), onComplete: () => { pas++; urmatorul(); } });
    }, 0.5);
  }
  // ---- umplutul: aici nu se poate greși, perna se oprește singură când e plină ----
  const BT = butonul(A, 'umple-o', { atins() { la = Math.min(1, g + 0.34); } });
  function umple() { g = 0; la = null; umplut = false; P.visible = true; gsap.fromTo(P.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)' }); gsap.delayedCall(0.4, () => A.cere('umple-o', 'fabrica-a-mea')); }
  function plina() {
    umplut = true; A.sta(); BT.lasa(); la = null; A.bine(V(LOC.x, LOC.y + 0.8, LOC.z)); gsap.to(P.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => { P.visible = false; } });
    // Gâsca sare pe ea; cât de sus, depinde de umplutură.
    const gros = (D.forma === 'cilindrica' ? 2 * PERNE.cilindrica.r : PERNE[D.forma].h) * MARIMI[D.marime], varf = LOC.y + gros, { sus, ori, ritm } = SALT[D.umplutura], u = { k: 1 };
    const turteste = (k, d) => gsap.to(u, { k, duration: d, onUpdate: () => p.pune(u.k) }); let n = 0;
    const salt = () => {
      if (n++ === ori) { zboara(gazda, ACASA, 0.6, 0.9).then(peRaftul); if (D.umplutura === 'pene') sunet.stranut(); else gazda.saluta(); return; }
      gsap.timeline().to(gazda.position, { y: LOC.y + gros * 0.3, duration: 0.13 }).call(() => { turteste(0.3, 0.13); }, null, 0).call(() => { (D.umplutura === 'puf' ? sunet.panza : sunet.boing)(); turteste(1, ritm * 0.8); gazda.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2, duration: ritm / 2, repeat: 1, yoyo: true })); }).to(gazda.position, { y: varf + sus, duration: ritm, ease: 'power2.out' }).to(gazda.position, { y: varf, duration: ritm * 0.9, ease: 'power2.in' }).call(salt);
    };
    gsap.delayedCall(0.5, () => { sunet.sus(); zboara(gazda, { x: LOC.x, y: varf, z: LOC.z }, 0.6, 1.1).then(salt); });
  }
  function peRaftul() {
    progres.tine('fabrica', { ...tinut(), perne: peRaft(tinut().perne, D) }); facute++;
    const mic = peRaftMic(D); mic.position.copy(p.position); scena.add(mic); A.sterge(p); p = null; sunet.ia();
    if (lista.length === PE_RAFT) { const x = lista.shift(); gsap.to(x.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(x) }); lista.forEach((q, i) => asaza(q, i, 0.5)); }
    lista.push(mic); const q = peLoc(lista.length - 1); gsap.to(mic.position, { z: q.z, x: q.x, duration: 0.7, delay: 0.25, ease: 'sine.inOut' }); gsap.timeline().to(mic.position, { y: q.y + 0.6, duration: 0.5 }).to(mic.position, { y: q.y, duration: 0.35, ease: 'power2.in' }, 0.7).call(() => sunet.buf());
    Object.values(inBuncar).forEach((r) => r.lista.forEach((e) => { e.viu = false; }));
    gsap.delayedCall(1, () => { D = {}; pas = 0; urmatorul(); });
  }
  gsap.delayedCall(0.5, urmatorul);
  return {
    jos(e) { const q = punctSvg(svg, e.clientX, e.clientY); peSag = sePoate && Math.hypot(q.x - SAGEATA.x, q.y - SAGEATA.y) < 66; if (peSag) return; if (A.stare === 'umple-o') BT.jos(e); else B.muta.jos(e); },
    misca(e) { if (!peSag && A.stare !== 'umple-o') B.muta.misca(e); },
    sus(e) { if (peSag) { peSag = false; if (e.type !== 'pointercancel') incheie(); return; } if (A.stare === 'umple-o') BT.sus(e); else B.muta.sus(e); },
    cadru(s, t) {
      B.cadru(s, t);
      const merge = !umplut && A.stare === 'umple-o' && (BT.merge() || la !== null); P.apasa(merge); curge = merge;
      if (merge) { g = Math.min(la ?? 1, g + s * 0.36); p.pune(k0 + (1 - k0) * g); sunet.bucla('suflanta', 0.4 + 0.5 * g); if (la !== null && g >= la - 1e-6) la = null; if (g >= 1 - 1e-6) plina(); }
      const r = inBuncar[D.umplutura], c = curg[D.umplutura];
      if (r) r.lista.forEach((q) => { q.u += s * (merge ? 2.4 : 0.9) * (0.7 + q.r); q.x = BUNCAR.x + Math.cos(q.u) * 0.55 * (0.3 + 0.7 * q.r); q.y = BUNCAR.y + Math.sin(q.u * 0.83 + q.r * 9) * 0.5; q.z = BUNCAR.z + Math.sin(q.u) * 0.3; q.a += s * 1.5; });
      for (ceas += s; ceas > 0.03; ceas -= 0.03) if (curge && c) { const q = c.lista[rand++ % c.lista.length]; if (!q.viu) Object.assign(q, { viu: true, s: 0, v: 2.6 + q.r, u: q.r * 6.28 }); }
      Object.values(curg).forEach((w) => { for (const q of w.lista) { if (!q.viu) continue; q.s += q.v * s; if (q.s >= lung) { q.viu = false; continue; } cale.getPointAt(q.s / lung, v); const u = q.u + q.s * 3; q.x = v.x; q.y = v.y + Math.cos(u) * 0.05; q.z = v.z + Math.sin(u) * 0.05; q.a += s * 4; } w.cadru(); });
      Object.values(inBuncar).forEach((w) => w.cadru());
    },
    arata() { if (A.stare === 'umple-o') arataMana(lume.peEcran(P)); else { const l = B.libere(); if (l.length) arataMana(lume.peEcran(l[Math.floor(Math.random() * l.length)]), lume.peEcran(loc)); } },
    // Cu „?” se face o pernă întreagă, apoi se încheie.
    pas() { if (A.stare === 'umple-o') { BT.lasa(); la = 1; } else if (facute && pas === 0) incheie(); else { const l = B.libere(); if (l.length) B.pune(l[Math.floor(Math.random() * l.length)], loc); } },
    proba: () => ({ ...(A.stare === 'umple-o' ? { buton: lume.peEcran(P) } : B.proba()), facute, g, raft: lista.length, sageata: sePoate ? { ...SAGEATA } : null }),
  };
}
