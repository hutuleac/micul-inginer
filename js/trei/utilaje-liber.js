// Runda 9: șantierul e al copilului, pe locul de lângă fundație. Fiecare utilaj are starea lui (`ocupat`): cât merge unul, celelalte pot fi conduse.
// Pământul se plimbă în cerc: excavatorul îl pune în camion, camionul îl varsă la mal, buldozerul îl împinge înapoi în groapă.
import { T, S, basculanta, buldozer, betoniera, cutie, grup, suvoi, topeste } from './santier.js';
import { bratul, SENS } from './utilaje-brat.js';
import { gramada } from './utilaje-lama.js';
import { teava } from './unelte.js';
import { EXCAVATOR, GROAPA, ZONE, zonaLibera } from '../santier.js';
import { tine, dintii, departarea, SUS, STRANSA, DESCHISA, CAMION, LA_CAMION, TURA, PLINA, LAMA, CURTE, LOC_GRAMADA, ramas, sapa, razaLui, impinge, cadeInGroapa, bot } from '../utilaje.js';
import { apropie } from '../dinamica.js';
import { MAI_DEPARTE } from '../desen.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), SAGEATA = { x: 1066, y: 676, r: 64 }, MARO = '#8a6446';
// Camionul merge înainte până la `CAPAT`, apoi cu spatele până la `MAL`, unde varsă; se întoarce pe același drum.
const CAPAT = 20, MAL = { x: 11.4, z: -2 }, VARSAT = 6.2, ACASA = { x: 11.6, z: 3.6, u: Math.PI };
const MIXER = { x: 11.2, z: -9.8 }, COFRAJ = { x: MIXER.x - 5.6, z: MIXER.z }, BLOC = { l: 1.5, h: 0.95, a: 1.1 }, BLOCURI = 10;

export function santierLiber(A) {
  const { L, svg, scena, sol, bucati } = A;
  const facut = [0, 0, 0, 0], gramezi = [];
  const praf = (p, cat = 12, raza = 1) => bucati.praf(p, { cat, raza, marime: 1.4, culoare: MARO });
  const goale = () => facut.some((k) => k), pline = () => facut.some((k) => !k);
  let sfarsit = false;

  // Fundația din rundele trecute rămâne întreagă, în spate.
  scena.add(topeste(grup(cutie(GROAPA.l - 0.5, 0.2, 6.1, S.beton, [-5.5, 0.03, -10.1]))));
  A.priveste([2.5, 13.8, 29.6], [2.5, 0.2, -1.9]);

  // ---- grămezile ----
  function asaza(g) { const k = razaLui(g.n) / razaLui(1); g.o.position.set(g.x, 0, g.z); g.o.scale.setScalar(k); }
  function scoate(g) { gramezi.splice(gramezi.indexOf(g), 1); A.sterge(g.o); }
  function lipeste(g) {
    for (const h of [...gramezi]) if (h !== g && Math.hypot(h.x - g.x, h.z - g.z) < 1.4) { g.n += h.n; scoate(h); asaza(g); }
  }
  function umpleGroapa(g) {
    const r = cadeInGroapa(g, facut), de = [...facut], u = { k: 0 };
    sunet.buf(); praf(V(GROAPA.l / 2 - 0.4, 0.2, g.z), 14);
    for (let i = 0; i < 16; i++) gsap.delayedCall(i * 0.02, () => bucati.arunca(S.pamant, V(g.x, 0.7, g.z), V(2.6, -0.4, g.z), { arc: 0.4, risipa: 1.6, durata: 0.5, marime: 1.3 }));
    facut.splice(0, 4, ...r.facut);
    gsap.to(u, { k: 1, duration: 0.6, onUpdate: () => sol.pune(de.map((d, i) => d + (facut[i] - d) * u.k)) });
    if (r.n) { g.n = r.n; g.x = LOC_GRAMADA.x[0]; asaza(g); } else scoate(g);
    if (!goale()) A.bine(V(0, 0.6, 0));
  }

  // ---- basculanta ----
  const camion = basculanta(CAMION.x, CAMION.z), C = { ocupat: false, unde: 'groapa', n: 0, sus: 0, varsa: null };
  scena.add(camion.tot);
  const laIncarcat = () => C.unde === 'groapa' && !C.ocupat, bena = () => camion.tot.localToWorld(V(-1.2, 2.6 + 1.6 * C.sus, 0));
  const punCamion = (x, inapoi) => {
    const t = inapoi ? (CAPAT - x) / (CAPAT - MAL.x) : 0, dz = MAL.z - CAMION.z;
    camion.mergi(x);
    camion.tot.position.z = CAMION.z + dz * t * t * (3 - 2 * t);
    camion.tot.rotation.y = Math.atan2(dz * 6 * t * (1 - t), CAPAT - MAL.x);
  };
  function claxon() { sunet.claxonMare(); if (!C.ocupat) gsap.fromTo(camion.tot.position, { y: 0.07 }, { y: 0, duration: 0.35, ease: 'bounce.out' }); }
  function du(unde, apoi) {
    if (C.ocupat) return;
    if (C.unde === unde) { apoi?.(); return; }
    // Nu pleacă de sub cupa plină și nu dă peste buldozer.
    if (unde === 'mal' && (E.ocupat || (E.plina && B.acum.tura.x > 0.45))) { E.chemat = false; claxon(); return; }
    C.ocupat = true;
    claxon();
    const porneste = () => {
      const u = { x: camion.tot.position.x }, spreMal = unde === 'mal';
      sunet.camion(3.4);
      if (spreMal) gramezi.filter((g) => g.x > 7.2 && g.z < 0.6).forEach((g) => gsap.to(g, { x: VARSAT, z: MAL.z, duration: 0.7, delay: 2.4, onUpdate: () => asaza(g), onComplete: () => lipeste(g) }));
      gsap.timeline({ onComplete() { C.ocupat = false; C.unde = unde; sunet.aer(); apoi?.(); } })
        .to(u, { x: CAPAT, duration: spreMal ? 1.9 : 1.3, ease: 'sine.inOut', onUpdate: () => punCamion(u.x, !spreMal) })
        .to(u, { x: spreMal ? MAL.x : CAMION.x, duration: spreMal ? 1.5 : 2, ease: 'sine.inOut', onUpdate: () => punCamion(u.x, spreMal) });
    };
    if (unde === 'mal' && !D.acasa()) { D.mergiAcasa(); D.apoi = porneste; } else porneste();
  }
  function ridica(k) {
    C.sus = Math.max(C.sus, Math.min(1, k));
    camion.ridica(C.sus);
    if (C.n) {
      C.varsa ??= { n: C.n, r: 1, pas: 0, g: null };
      const w = C.varsa, r = ramas(C.sus);
      if (r < 1 && !w.g) {
        w.g = gramezi.find((g) => Math.hypot(g.x - VARSAT, g.z - MAL.z) < 1.8);
        if (w.g) w.de = w.g.n; else { w.de = 0; w.g = { x: VARSAT, z: MAL.z, n: 0, o: gramada(razaLui(1), 0.85) }; scena.add(w.g.o); gramezi.push(w.g); }
      }
      if (w.g) {
        w.g.n = w.de + w.n * (1 - r); asaza(w.g); if (!w.de) w.g.o.scale.multiplyScalar(Math.min(1, 0.15 + 1.2 * (1 - r)));
        if (w.r - r > 0.12 || (!r && w.r)) { w.r = r; camion.plin((r * w.n) / PLINA); }
        if (r) { const p = camion.p.tipper.localToWorld(V(0, 0.35, 0)); bucati.arunca(S.pamant, p, V(VARSAT, 0.3, MAL.z), { arc: 0.2, risipa: 1.6, durata: 0.45, marime: 1.3 }); }
      }
    }
    if (C.sus > 0.96) golita();
  }
  function golita(apoi) {
    const u = { k: C.sus }, w = C.varsa;
    C.ocupat = true;
    if (w) { w.g.n = w.de + w.n; asaza(w.g); lipeste(w.g); sunet.buf(); praf(V(VARSAT, 0.3, MAL.z), 14, 1.3); C.n = 0; C.varsa = null; camion.plin(0); } else sunet.boing();
    gsap.to(u, { k: 0, duration: 0.8, delay: 0.4, ease: 'sine.inOut', onUpdate() { C.sus = u.k; camion.ridica(u.k); }, onComplete() { C.sus = 0; C.ocupat = false; sunet.poc(); C.apoi?.(); C.apoi = null; } });
  }
  function varsaSingur(apoi) {
    if (C.ocupat) return;
    const u = { k: C.sus };
    C.ocupat = true; C.apoi = apoi;
    gsap.to(u, { k: 1, duration: 1.4, ease: 'sine.in', onUpdate() { if (C.sus <= 0.96) ridica(u.k); } });
  }
  // Tot ce face un șofer când excavatorul îl așteaptă: varsă ce are, apoi vine înapoi sub cupă.
  function vino(apoi) {
    if (C.ocupat) { gsap.delayedCall(0.3, () => vino(apoi)); return; }
    if (C.n >= PLINA) du('mal', () => varsaSingur(() => du('groapa', apoi))); else du('groapa', apoi);
  }
  const atingeCamion = () => { if (C.ocupat) return; if (C.unde === 'mal') { if (C.n) varsaSingur(); else du('groapa'); } else if (C.n) du('mal'); else claxon(); };

  // ---- buldozerul ----
  const doz = buldozer(ACASA.x, ACASA.z), D = { ...ACASA, v: 0, rot: 0, sus: 0, pasi: null, tinta: null, ceas: 0, apoi: null,
    acasa: () => !D.pasi && Math.hypot(D.x - ACASA.x, D.z - ACASA.z) < 0.4 && Math.abs(rotit(ACASA.u - D.u)) < 0.15,
    mergiAcasa() { D.tinta = null; D.pasi = [...(D.x < 9 ? [{ x: 10, z: D.z, inapoi: true }] : []), { x: ACASA.x, z: ACASA.z, sus: true }, { u: ACASA.u }]; } };
  scena.add(doz.tot);
  const rotit = (u) => Math.atan2(Math.sin(u), Math.cos(u)), curteLibera = () => C.unde === 'groapa' || (C.ocupat && camion.tot.position.z < -4.6);
  const curata = (p) => ({ x: Math.max(CURTE.x[0], Math.min(CURTE.x[1], p.x)), z: Math.max(CURTE.z[0], Math.min(CURTE.z[1], p.z)) });
  function impingeSingur() {
    const g = [...gramezi].sort((a, b) => b.n - a.n)[0];
    D.tinta = null;
    if (!g || !goale()) { sunet.claxonMare(); gsap.to(D, { sus: 1, duration: 0.3, yoyo: true, repeat: 1 }); return; }
    D.pasi = [{ x: g.x + LAMA + razaLui(g.n) + 0.4, z: g.z, sus: true }, { u: Math.PI }, { x: CURTE.x[0], z: g.z }, { x: 10, z: g.z, inapoi: true }, { x: ACASA.x, z: ACASA.z, sus: true }, { u: ACASA.u }];
  }
  // Un pas spre `t`; întoarce true când a ajuns. Se răsucește pe loc, apoi merge drept.
  function condu(t, s) {
    const loc = t.x === undefined, dx = loc ? 0 : t.x - D.x, dz = loc ? 0 : t.z - D.z, dist = Math.hypot(dx, dz);
    if (!loc && dist < 0.12) { D.v = 0; return true; }
    const spre = loc ? t.u : Math.atan2(-dz, dx), inapoi = !loc && (t.inapoi || (t.deget && Math.abs(rotit(spre - D.u)) > 2.3)), du = rotit(spre + (inapoi ? Math.PI : 0) - D.u);
    const pas = Math.max(-2.3 * s, Math.min(2.3 * s, du));
    // Aproape de țintă nu mai caută direcția: altfel se învârte pe loc.
    if (loc || dist > 0.5) D.u += pas;
    if (loc) { if (Math.abs(pas) > 0.001) sunet.bucla('motor', 0.35, 0.7); return Math.abs(du) < 0.02; }
    const vrea = Math.abs(du) > 0.5 ? 0 : Math.min(4, dist * 3) * (inapoi ? -1 : 1);
    D.v += (vrea - D.v) * Math.min(1, s * 6);
    const d = bot(D.u), nou = curata({ x: D.x + d.x * D.v * s, z: D.z + d.z * D.v * s }), mers = Math.hypot(nou.x - D.x, nou.z - D.z);
    if (D.sus < 0.4 && D.v > 0) {
      const mutate = gramezi.filter((g) => g !== C.varsa?.g).map((g) => ({ g, la: impinge(g, { ...nou, u: D.u }, goale()) }));
      if (mutate.some((m) => !m.la)) { D.v = 0; sunet.bucla('motor', 0.6, 0.5); return !t.deget; }
      for (const { g, la } of mutate) if (la.x !== g.x || la.z !== g.z) {
        g.o.children[0].rotation.y += 0.1 * Math.hypot(la.x - g.x, la.z - g.z);
        g.x = la.x; g.z = la.z; asaza(g);
        if (Math.random() < 0.3) bucati.arunca(S.pamant, V(g.x, 0.8, g.z), V(g.x + d.x, 0.05, g.z + d.z), { arc: 0.35, risipa: 1.4, durata: 0.5 });
        if (g.x < GROAPA.l / 2 + 0.25 && goale()) umpleGroapa(g); else lipeste(g);
        break;
      }
    }
    doz.mergi(nou.x); D.x = nou.x; D.z = nou.z;
    if (mers > 0.004) { sunet.bucla('motor', 0.2 + Math.min(0.5, Math.abs(D.v) * 0.1), 0.7); if ((D.ceas += s) > 0.14) { D.ceas = 0; praf(V(D.x - d.x * 2.2, 0.1, D.z - d.z * 2.2), 1, 0.5); } }
    // Oprit de marginea curții, sub deget nu mai are unde merge.
    return !t.deget && mers < 0.0005 && Math.abs(D.v) > 1;
  }
  function cadruDozer(s) {
    if (D.pasi || D.tinta) {
      if (!curteLibera()) { if (!C.ocupat) du('groapa'); } else if (D.tinta) condu(D.tinta, s);
      else if (condu(D.pasi[0], s)) { D.pasi.shift(); if (!D.pasi.length) { D.pasi = null; const f = D.apoi; D.apoi = null; f?.(); } }
    }
    const vrea = D.pasi?.[0].sus ? 1 : 0;
    if (D.pasi || D.tinta) D.sus += (vrea - D.sus) * Math.min(1, s * 6);
    doz.lama(D.sus);
    // Cu lama sus trece peste o grămadă.
    const h = D.sus > 0.4 ? Math.max(0, ...gramezi.map((g) => 1 - (Math.hypot(g.x - D.x, g.z - D.z) / 3) ** 2)) : 0, y = doz.tot.position.y;
    doz.tot.position.set(D.x, y + (0.8 * h - y) * Math.min(1, s * 8), D.z);
    doz.tot.rotation.y = D.u;
  }

  // ---- excavatorul ----
  const B = bratul(A), { ex, tinta } = B, E = { ocupat: false, plina: false, deschisa: true, zona: 0, chemat: false };
  const cupa = () => ex.p.bucket.localToWorld(V(0, -0.45, 0.1));
  const undeE = () => { const d = departarea(B.poza()), u = B.acum.tura.x; return { x: EXCAVATOR.x + d * Math.cos(u), z: -d * Math.sin(u) }; };
  const inGroapa = (q) => Math.abs(q.x) < GROAPA.l / 2 + 0.6 && Math.abs(q.z) < GROAPA.a / 2 + 0.3;
  const incape = () => laIncarcat() && C.n < PLINA;
  const sapaZona = (i, la) => { const u = { k: facut[i] }; facut[i] = la; const de = [...facut]; gsap.to(u, { k: la, duration: 0.5, onUpdate() { de.splice(0, 4, ...facut); de[i] = u.k; sol.pune(de); } }); };
  function umple() {
    const q = undeE(), i = zonaLibera(q.x, q.z, facut);
    if (i < 0) return;
    E.zona = i; E.plina = true; E.deschisa = false; E.chemat = false;
    sunet.buf(); praf(cupa().setY(0.1)); ex.incarcat(true);
    sapaZona(i, 1);
  }
  function goleste() {
    const p = cupa(), sub = B.acum.tura.x > 0.6 && incape();
    E.plina = false; E.deschisa = true;
    ex.incarcat(false); sunet.poc();
    if (sub) {
      const b = bena();
      for (let i = 0; i < 16; i++) gsap.delayedCall(i * 0.025, () => bucati.arunca(S.pamant, p, V(p.x, b.y - 0.8, b.z), { arc: 0.1, risipa: 1.6, durata: 0.4, marime: 1.3 }));
      C.n++;
      gsap.delayedCall(0.35, () => { camion.plin(C.n / PLINA); sunet.buf(); praf(bena()); if (C.n === PLINA) A.bine(bena()); });
    } else {
      // Vărsat înapoi, pământul umple la loc o zonă goală.
      for (let j = 0; j < 12; j++) gsap.delayedCall(j * 0.025, () => bucati.arunca(S.pamant, p, V(p.x, 0, p.z), { arc: 0.1, risipa: 1.4, durata: 0.4, marime: 1.2 }));
      const i = facut[E.zona] ? E.zona : facut.findIndex((k) => k);
      if (i >= 0) sapaZona(i, 0); else { const g = { x: VARSAT, z: 1.4, n: 1, o: gramada(razaLui(1), 0.85) }; scena.add(g.o); gramezi.push(g); asaza(g); lipeste(g); }
    }
  }
  function fereste() {
    // Fără camion dedesubt, cabina se oprește pe drum, iar camionul vine singur.
    if (E.plina && tinta.tura > 0.3 && !incape()) { tinta.tura = 0.3; if (!E.chemat) { E.chemat = true; vino(() => { E.chemat = false; }); } }
    const k = Math.min(1, Math.max(tinta.tura, B.acum.tura.x) / 0.3);
    if (tinta.tura > 0.05 || B.acum.tura.x > 0.12) { tinta.brat = Math.max(tinta.brat, sapa(true).brat + (0.45 - sapa(true).brat) * k); tinta.cot = Math.max(tinta.cot, -0.88 + 1.13 * k); }
    for (let i = 0; i < 40 && dintii(tinta) < -0.45; i++) tinta.brat += 0.02;
  }
  function sapaSingur() {
    if (!pline()) { sunet.claxonMare(); B.clatina('cupa'); return; }
    E.ocupat = true;
    const i = zonaLibera(-1.7, 1.35, facut), z = ZONE[i], departe = z.x > 0, tura = Math.atan2(-z.z, z.x - EXCAVATOR.x);
    B.muta({ ...LA_CAMION, cupa: 0 });
    gsap.delayedCall(0.5, () => { tinta.tura = tura; });
    gsap.delayedCall(1.2, () => B.muta({ brat: -0.1, cot: departe ? 0.45 : 0.1 }));
    gsap.delayedCall(2, () => B.muta({ cot: departe ? 0 : -0.7 }));
    gsap.delayedCall(2.7, () => { tinta.cupa = STRANSA; });
    gsap.delayedCall(3.1, () => { if (!E.plina) umple(); });
    gsap.delayedCall(3.4, () => B.muta({ brat: 0.35 }));
    gsap.delayedCall(3.9, () => { E.ocupat = false; });
  }
  function duSingur() {
    const inchide = () => { E.ocupat = false; };
    // Cât așteaptă camionul, brațul nu e ocupat: altfel camionul n-ar avea voie să plece.
    if (!incape()) { if (!E.chemat) { E.chemat = true; vino(() => { E.chemat = false; if (E.plina && !E.ocupat && !prins && !sfarsit) duSingur(); }); } return; }
    E.ocupat = true;
    B.muta(LA_CAMION);
    gsap.delayedCall(0.5, () => { tinta.tura = TURA; });
    gsap.delayedCall(1.7, () => { tinta.cupa = DESCHISA; });
    gsap.delayedCall(2, () => { if (E.plina) goleste(); });
    gsap.delayedCall(2.8, () => { B.muta({ ...LA_CAMION, cupa: 0, tura: 0 }); });
    gsap.delayedCall(3.5, () => { B.muta(SUS); inchide(); });
  }
  function cadruBrat(s) {
    if (!E.ocupat) fereste();
    B.cadru(s);
    if (E.ocupat) return;
    const c = B.acum.cupa.x;
    if (!E.plina) { if (c < 0.6) E.deschisa = true; else if (E.deschisa && c > 1 && B.acum.tura.x < 0.35 && dintii(B.poza()) < 0.6 && inGroapa(undeE())) umple(); } else if (c < 0.3) goleste();
  }

  // ---- betoniera: toarnă blocuri mari, puse pe rând la gard ----
  const mix = betoniera(MIXER.x, MIXER.z), ud = S.betonUd.clone(), jet = suvoi(ud), M = { tine: false, inca: 0, k: 0, n: 0, muta: false, timp: 0 };
  const gura = V(MIXER.x - 3.5, 2.33, MIXER.z), capat = V(COFRAJ.x + 0.1, 1.55, COFRAJ.z), cot = V((gura.x + capat.x) / 2, 1.85, MIXER.z);
  const linie = (jos, raza, m) => teava([gura, cot, capat].map((p) => [p.x, p.y - jos, p.z]), raza, m, 10, 8), curs = linie(-0.03, 0.12, ud);
  const bloc = (m) => cutie(BLOC.l, BLOC.h, BLOC.a, m, [0, BLOC.h / 2, 0]), miez = grup(bloc(ud));
  const { l, h, a } = BLOC, scandura = 0.1;
  const cofraj = topeste(grup([-1, 1].flatMap((q) => [cutie(l + 0.3, h + 0.08, scandura, S.scandura, [0, h / 2, q * (a / 2 + 0.06)]), cutie(scandura, h + 0.08, a + 0.1, S.scandura2, [q * (l / 2 + 0.06), h / 2, 0])])));
  cofraj.position.set(COFRAJ.x, 0, COFRAJ.z); miez.position.copy(cofraj.position); miez.visible = curs.visible = false;
  scena.add(mix.tot, linie(0.08, 0.18, S.tabla), curs, jet, cofraj, miez);
  const locBloc = (i) => V(-0.2 + (i % (BLOCURI / 2)) * (l + 0.06), i < BLOCURI / 2 ? 0 : h, -12.7);
  function blocGata() {
    M.muta = true; M.inca = 0; M.k = 0;
    const o = grup(bloc(S.beton)), la = locBloc(M.n++), u = { k: 0 }, de = cofraj.position;
    o.position.copy(de); scena.add(o); miez.visible = false;
    sunet.sus();
    gsap.to(u, { k: 1, duration: 1.1, ease: 'sine.inOut', onUpdate() { o.position.lerpVectors(de, la, u.k); o.position.y += Math.sin(u.k * Math.PI) * 1.6; }, onComplete() { sunet.buf(); praf(la.clone(), 8); M.muta = false; if (M.n === BLOCURI) A.bine(V(3, 1.6, -12.7)); } });
  }
  function cadruBeton(s) {
    M.timp += s; M.inca = Math.max(0, M.inca - s);
    const vrea = M.tine || M.inca > 0, curge = vrea && !M.muta && M.n < BLOCURI;
    mix.invarte(s * (vrea ? -2.6 : 0.5));
    curs.visible = curge;
    jet.curge(capat, M.k * h, curge ? 1 : 0, s, M.timp);
    if (vrea) sunet.bucla(curge ? 'apa' : 'rulare', 0.6);
    if (!curge) return;
    M.k = Math.min(1, M.k + s * 0.42);
    miez.visible = true; miez.scale.y = Math.max(0.02, M.k);
    if (M.k >= 1) blocGata();
  }

  // ---- degetul: rămâne la utilajul pe care l-a prins ----
  const UTILAJE = [ex.tot, camion.tot, doz.tot, mix.tot];
  let prins = null, de = null;
  const laSageata = (e) => { const p = punctSvg(svg, e.clientX, e.clientY); return Math.hypot(p.x - SAGEATA.x, p.y - SAGEATA.y) < SAGEATA.r; };
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="gata-santier" pointer-events="none" transform="translate(${SAGEATA.x} ${SAGEATA.y}) scale(.68)">${MAI_DEPARTE}</g>`);
  function incheie() {
    if (sfarsit) return;
    sfarsit = true;
    A.sta(); D.tinta = null; M.tine = false; prins = null;
    A.bine(V(2.7, 2, -2));
    [0, 0.35, 0.7].forEach((t) => gsap.delayedCall(t, sunet.claxonMare));
    gsap.delayedCall(1, () => A.bravo('utilaje-bravo', 2.4));
  }
  // Ce ar urma în cerc; un utilaj ocupat lasă locul altuia.
  function urmatorul() {
    if (E.plina) return !E.ocupat && !E.chemat && { cine: 'excavator', fa: duSingur };
    if (!C.ocupat && C.n && (C.n > 1 || !pline() || C.unde === 'mal')) return { cine: 'camion', fa: atingeCamion };
    if (gramezi.length && goale() && !C.varsa) return !D.pasi && { cine: 'buldozer', fa: impingeSingur };
    if (pline()) return !E.ocupat && { cine: 'excavator', fa: sapaSingur };
    return { cine: 'betoniera', fa() { M.inca = 1.2; } };
  }
  const unde = { excavator: () => L.peEcran(V(EXCAVATOR.x - 0.5, 2.6, 0.8)), camion: () => L.peEcran(bena()), buldozer: () => L.peEcran(V(D.x, 1.3, D.z)), betoniera: () => L.peEcran(V(MIXER.x - 1, 2.3, MIXER.z)) };
  gsap.delayedCall(0.5, () => A.cere('liber', 'utilaje-liber'));

  return {
    cadru(s) { cadruBrat(s); cadruDozer(s); cadruBeton(s); },
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false, k: C.sus };
      if (laSageata(e)) { prins = { cine: 'sageata' }; return; }
      const parte = B.subDeget(e), o = L.ceAtinge(e, UTILAJE, 0);
      if (parte && !E.ocupat && (!o || o === ex.tot || (o === camion.tot && B.distanta(parte, e) < 30))) prins = { cine: 'brat', parte, unghi: B.unghi(parte, e), de: tinta[parte] };
      else {
        const u = o ?? L.ceAtinge(e, UTILAJE, 120), cine = ['cabina', 'camion', 'buldozer', 'betoniera'][UTILAJE.indexOf(u)];
        prins = cine ? { cine, de: tinta.tura } : null;
        if (cine === 'buldozer') { const p = L.peSol(e, 0, -30); prins.dx = D.x - p.x; prins.dz = D.z - p.z; }
        if (cine === 'betoniera') M.tine = true;
      }
      if (prins) sunet.ia();
    },
    misca(e) {
      if (!prins || sfarsit) return;
      const dx = e.clientX - de.x, dy = e.clientY - de.y;
      de.tras ||= Math.hypot(dx, dy) > 12;
      if (!de.tras) return;
      const { cine, parte } = prins;
      if (cine === 'brat' && !E.ocupat) { const d = B.unghi(parte, e) - prins.unghi; tinta[parte] = tine(parte, prins.de + SENS[parte] * Math.atan2(Math.sin(d), Math.cos(d))); }
      if (cine === 'cabina' && !E.ocupat) tinta.tura = Math.max(0, Math.min(TURA, prins.de + (dx - dy) / 190));
      if (cine === 'buldozer' && !D.apoi) { const p = L.peSol(e, 0, -30); D.pasi = null; D.tinta = { ...curata({ x: p.x + prins.dx, z: p.z + prins.dz }), deget: true };
        // Spre groapă, lama se potrivește singură pe grămada din fața ei.
        const g = D.tinta.x < D.x - 0.8 && gramezi.find((q) => q.x < D.x - 1 && Math.abs(q.z - D.tinta.z) < 2.2);
        if (g) D.tinta.z = g.z;
      }
      if (cine === 'camion' && !C.ocupat) {
        prins.fel ??= Math.hypot(dx, dy) < 26 ? undefined : C.unde === 'mal' && -dy > Math.abs(dx) ? 'bena' : 'drum';
        if (prins.fel === 'bena') ridica(de.k + -dy / 150);
        if (prins.fel === 'drum') { prins = null; if (C.unde === 'mal') du('groapa'); else if (dx > 0) du('mal'); else claxon(); }
      }
    },
    sus(e) {
      const p = prins; prins = null; D.tinta = null; D.v = 0;
      if (M.tine) { M.tine = false; if (e.type !== 'pointercancel') M.inca = 0.8; }
      if (!p || sfarsit) return;
      if (p.cine === 'cabina' && de.tras) tinta.tura = tinta.tura > 0.28 ? (E.plina && !incape() ? 0.3 : TURA) : 0;
      // Bena pornită se golește până la capăt: pe jumătate, camionul ar pleca cu ea ridicată.
      if (p.fel === 'bena' && C.sus > 0 && !C.ocupat) varsaSingur();
      if (e.type === 'pointercancel' || de.tras) return;
      if (p.cine === 'sageata') incheie();
      else if (p.cine === 'camion') atingeCamion();
      else if (p.cine === 'buldozer') { if (!D.pasi && !D.apoi) impingeSingur(); } else if ((p.cine === 'brat' || p.cine === 'cabina') && !E.ocupat) { if (E.plina) duSingur(); else sapaSingur(); }
    },
    arata() { const u = urmatorul() || { cine: 'betoniera' }; arataMana(unde[u.cine]()); },
    pas() { const u = urmatorul(); if (u) u.fa(); },
    proba: () => ({ liber: true, facut: [...facut], camion: { ...unde.camion(), n: C.n, unde: C.unde, ocupat: C.ocupat }, buldozer: { ...unde.buldozer(), sus: D.sus, asteapta: !!D.apoi, merge: !!(D.pasi || D.tinta), lx: D.x, lz: D.z }, excavator: { ...unde.excavator(), ocupat: E.ocupat, plina: E.plina, chemat: E.chemat }, betoniera: { ...unde.betoniera(), blocuri: M.n }, gramezi: gramezi.map((g) => ({ n: g.n, lx: g.x, lz: g.z, ...L.peEcran(V(g.x, 0.5, g.z)) })), mal: L.peEcran(V(3, 0, -1.5)), sageata: { x: SAGEATA.x, y: SAGEATA.y }, parti: Object.fromEntries(['brat', 'cot', 'cupa'].map((id) => [id, { ...B.mijloc(id), nod: B.nod(id) }])) }),
  };
}
