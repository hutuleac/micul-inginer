// Rundele 2–4: din ce bucăți de pânză iese perna? Tiparele se aleg, se taie cu foarfeca pe contur, apoi se îmbină singure.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir } from './santier.js';
import { M, rotunjit, corp, profil, inel } from './unelte.js';
import { H } from './fabrica-hala.js';
import { panza, perna } from './fabrica-perna.js';
import { roi } from './fabrica-puf.js';
import { sulul } from './fabrica-receptia.js';
import { gasca } from './fabrica-gasca.js';
import { banc, insira } from './bloc-banc.js';
import { SETURI, DE_ALES, PANZE, PANZA, FORME, asezare, conturTipar, lungime, peContur, taiePana, taieAtins, ceIese, panzaBuna } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MASA = 0.92, ZP = -0.05, FATA = 1.52, MIC = 0.37;
const VEDE = [[0, 6.1, 6.1], [0, 1.16, -0.28]], VEDE_TAIE = [[0, 5.9, 3.9], [0, 0.95, -0.1]];
const creta = new T.MeshBasicMaterial({ color: '#23404a' }), taiat = new T.MeshBasicMaterial({ color: '#e2402f' });

// ---- bucățile ---- O foaie dreaptă care se poate rula: `pune(c)`, 0 = întinsă, 1 = capetele se ating (dacă ajunge lungimea la raza `r`).
// Pe dinăuntru, foaia rulată e în umbră: printr-o gaură se vede întuneric, nu aceeași culoare.
function cuUmbra(m, cat) {
  const q = m.clone(), f = q.onBeforeCompile, cheie = q.customProgramCacheKey();
  q.onBeforeCompile = (s) => { f.call(q, s); s.uniforms.uRulat = cat; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRulat;').replace('#include <roughnessmap_fragment>', 'if (gl_FrontFacing) diffuseColor.rgb *= 1. - .78 * uRulat;\n#include <roughnessmap_fragment>'); };
  q.customProgramCacheKey = () => `${cheie}-rulat`;
  return q;
}
function foaia({ l, a }, m, r) {
  const n = 48, g = new T.PlaneGeometry(l, a, n, 1).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, x0 = Float32Array.from({ length: p.count }, (_, i) => p.getX(i));
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
  const rulat = { value: 0 }, o = corp(g, m.side === 2 ? cuUmbra(m, rulat) : m);
  return Object.assign(o, { ruleaza(c) { rulat.value = c; for (let i = 0; i < p.count; i++) { const u = (x0[i] / r) * c; if (c < 0.001) p.setXYZ(i, x0[i], 0, p.getZ(i)); else p.setXYZ(i, (Math.sin(u) * r) / c, ((1 - Math.cos(u)) * r) / c, p.getZ(i)); } p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); } });
}
function discul(r, m) { const g = new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i), p.getZ(i)); return corp(g, m); }
export const doua = (m) => { const q = m.clone(); q.side = 2; return q; };
// Un set de bucăți, întinse cum stau pe pânză; `asambleaza(t)` le ridică și le îmbină în perna care iese din ele, cu găurile ei.
function bucatile(set, m) {
  const loc = asezare(set), c = set.filter((p) => p.t === 'cerc'), d = set.findIndex((p) => p.t === 'drept'), lat = c.length && set[d].a < 0.5, plat = set[1]?.t === 'drept';
  const raza = lat ? Math.max(...c.map((p) => p.r)) : set[d].l / (2 * Math.PI);
  let nr = 0;
  const parti = set.map((p, i) => {
    const cerc = p.t === 'cerc', forma = cerc ? discul(p.r, m) : foaia(p, m, raza), o = grup(forma), k = cerc ? nr++ : 0;
    o.position.set(loc[i].x, 0.006 + i * 0.002, loc[i].z);
    // unde ajunge bucata când perna e întreagă, cu mijlocul în origine
    const la = plat ? { p: [0, i ? 0.05 : 0.01, 0], r: [0, 0, 0] } : lat ? (cerc ? { p: [0, k ? set[d].a : 0.01, 0], r: [0, 0, 0] } : { p: [0, set[d].a / 2, -raza], r: [Math.PI / 2, 0, 0], inv: true }) : cerc ? { p: [(k ? 1 : -1) * set[d].a / 2, raza, 0], r: [0, 0, Math.PI / 2] } : { p: [0, 0.01, 0], r: [0, Math.PI / 2, 0] };
    return Object.assign(o, { forma, cerc, la, de: { ...loc[i], y: o.position.y }, tipar: p });
  });
  const tot = grup(parti);
  return Object.assign(tot, { parti, asambleaza(t) {
    const a = Math.min(1, t * 1.6), e = a * a * (3 - 2 * a), c2 = Math.max(0, Math.min(1, t * 1.9 - 0.9));
    for (const o of parti) {
      o.position.set(o.de.x + (o.la.p[0] - o.de.x) * e, o.de.y + (o.la.p[1] - o.de.y) * e + Math.sin(a * Math.PI) * 0.35, o.de.z + (o.la.p[2] - o.de.z) * e);
      o.rotation.set(o.la.r[0] * e, o.la.r[1] * e, o.la.r[2] * e);
      if (!o.cerc) o.forma.ruleaza(o.la.inv !== undefined || !plat ? (plat ? 0 : c2) : 0);
    }
  } });
}
// O dungă subțire de-a lungul conturului; `intre(a, b)` arată doar o parte din ea, în metri.
export function dunga(cale, m, lat, punctat) {
  const tot = lungime(cale), n = Math.round(tot / 0.03), loc = [], idx = [];
  for (let i = 0; i <= n; i++) { const p = peContur(cale, (i * tot) / n), x = -Math.sin(p.u) * lat, z = Math.cos(p.u) * lat; loc.push(p.x + x, 0, p.z + z, p.x - x, 0, p.z - z); if (i < n && !(punctat && i % 5 > 2)) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(loc), 3)); g.setIndex(idx);
  const o = corp(g, m); o.castShadow = o.receiveShadow = false; o.raycast = () => {};
  return Object.assign(o, { pana(s) { g.setDrawRange(0, Math.round((s / tot) * n) * 12); } });
}
// Foarfeca de croitorie, cu vârful în origine, spre +x. `deschide(u)`.
function foarfeca() {
  const lama = (k) => { const o = topeste(grup(profil((s) => { s.moveTo(0, 0); s.lineTo(-0.5, 0.075); s.lineTo(-0.62, 0.03); s.lineTo(-0.5, -0.01); s.closePath(); }, 0.02, M.prelucrat, 0.004, 1), (() => { const q = inel(0.11, 0.032, M.rosu, [-0.93, -0.1, 0]); q.scale.set(1.25, 0.9, 1); return q; })(), cutie(0.26, 0.055, 0.04, M.rosu, [-0.7, -0.015, 0], [0, 0, 0.3]))); o.children.forEach((q) => { q.position.x = 0; }); const g = grup(o); o.position.x = 0.52; g.position.set(-0.52, 0, k * 0.012); g.scale.y = k; return g; };
  const a = lama(1), b = lama(-1), miez = grup(a, b, cilindru(0.03, 0.06, M.auriu, [-0.52, 0.02, 0], 'z', 0.03, 14));
  miez.rotation.x = -Math.PI / 2; // culcată pe masă
  return Object.assign(grup(miez), { deschide(u) { a.rotation.z = u; b.rotation.z = -u; } });
}
// Masa de croit, cu hârtie maro, suportul sulului și un metru de croitorie.
export function masa() {
  return topeste(grup(rotunjit(5.7, 0.12, 3.5, 0.04, H.lemn, [0, MASA - 0.066, 0.42]), cutie(5.45, 0.012, 3.25, H.covoras, [0, MASA - 0.006, 0.42]), cutie(5.3, 0.16, 3.3, H.verde, [0, MASA - 0.2, 0.42]), sir(13, (i) => cutie(0.01, 0.004, 3.2, H.caroiaj, [-2.4 + i * 0.4, MASA + 0.001, 0.42])), sir(8, (i) => cutie(5.4, 0.004, 0.01, H.caroiaj, [0, MASA + 0.001, -0.98 + i * 0.4])), [-2.45, 2.45].map((x) => [-1, 1.9].map((z) => cutie(0.14, MASA - 0.2, 0.14, H.verdeInchis, [x, (MASA - 0.2) / 2, z]))),
    cutie(4.6, 0.012, 0.08, H.stalp, [0, MASA + 0.005, 1.0]), sir(24, (i) => cutie(0.012, 0.014, i % 4 ? 0.035 : 0.07, S.negru, [-2.2 + i * 0.19, MASA + 0.006, 1.0]))));
}
// Poliția din spate: perna cerută, mare, la mijloc; cele croite deja stau lângă ea.
function modelul(forma, gata) {
  const raft = topeste(grup(cutie(4.2, 0.09, 0.95, H.lemn, [0, 1.25, -2.35]), [-1.9, 1.9].map((x) => cutie(0.1, 1.25, 0.7, H.verde, [x, 0.62, -2.35]))));
  const p = perna(forma, { panza: 'alba' });
  p.position.set(0, 1.3, -2.3); p.rotation.set(0.62, -0.35, 0);
  const alte = FORME.filter((f) => f !== forma && gata[f]).map((f, i) => { const q = perna(f, { panza: panzaBuna(gata[f]), k: 0.9 }); q.scale.setScalar(0.72); q.position.set(i ? 1.45 : -1.45, 1.3, -2.3); q.rotation.y = 0.4; return q; });
  return Object.assign(grup(raft, p, alte), { model: p });
}

export const croieste = (forma) => (A) => {
  const { scena, L, bucati } = A, tinut = () => progres.tinut('fabrica') ?? {}, croite = tinut().croite ?? {}, W = {};
  const M0 = modelul(forma, croite), gazda = gasca(), puf = roi(scena, 'puf', 26, 0.2), pana = roi(scena, 'pana', 14, 0.2), pene = [...puf.lista, ...pana.lista];
  gazda.position.set(-2.55, 0.16, -2.1); scena.add(rotunjit(0.75, 0.16, 0.7, 0.04, H.lemn, [-2.55, 0.08, -2.1])); gazda.rotation.y = 0.5;
  scena.add(masa(), M0, gazda, [-1, 1].map((k) => cutie(0.1, 0.5, 0.1, H.verde, [-2.55, MASA + 0.2, ZP + k * 1.05]))[0], cutie(0.1, 0.5, 0.1, H.verde, [-2.55, MASA + 0.2, ZP + 1.05]));
  A.priveste(...VEDE); L.lumineaza(0);
  gsap.to(M0.model.rotation, { y: '+=0.7', duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  // ---- pânza: oricare e bună ----
  const alegePanza = (gata) => {
    const B = banc(A, { tavan: 2.4, sus: MASA + 0.5, perete: -1.3, aproape: 260, rezerva: 130 });
    const loc = B.loc(PANZA.l, 0.03, PANZA.a, 0, MASA + 0.02, ZP, { fel: 'masa' });
    const piese = amesteca(PANZE).map((fel, i) => Object.assign(B.vino(sulul(fel, 1.3, 0.2), (i - 1) * 1.75, MASA + 0.2, FATA, i), { fel }));
    B.seteaza(piese, [loc], (p) => {
      A.sta(); p.pus = true; loc.visible = false; sunet.panza();
      piese.filter((o) => o !== p).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }));
      gsap.to(p.rotation, { y: Math.PI / 2, duration: 0.7 });
      B.du(p, { x: -2.55, y: MASA + 0.42, z: ZP }, () => {
        sunet.prinde();
        gsap.to(p.scale, { x: PANZA.a / 1.3, duration: 0.25 });
        const m = doua(panza(p.fel)), g = new T.PlaneGeometry(PANZA.l, PANZA.a).rotateX(-Math.PI / 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) g.attributes.uv.setXY(i, q.getX(i), q.getZ(i));
        const foaie = corp(g, m); foaie.castShadow = false;
        W.fel = p.fel; W.mat = m; W.foaie = grup(foaie); W.foaie.position.set(0, MASA + 0.012, ZP); W.sul = p;
        // se derulează de pe sul, de la stânga la dreapta
        const u = { k: 0.02 }; scena.add(W.foaie);
        gsap.to(u, { k: 1, duration: 1.3, delay: 0.25, ease: 'power1.inOut', onStart: sunet.panza, onUpdate() { const x = -PANZA.l / 2 + (PANZA.l * u.k) / 2; foaie.scale.x = u.k; foaie.position.x = x; p.children.forEach((c) => { c.rotation.x = -u.k * 9; }); }, onComplete: () => { sunet.panza(); gata(); } });
      }, 0.5);
    });
    gsap.delayedCall(0.9, () => A.cere('panza', 'fabrica-panza'));
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => arataMana(L.peEcran(B.libere()[1]), L.peEcran(loc)), pas: () => B.pune(B.libere()[0], loc), proba: () => B.proba() };
  };

  // ---- tiparele: care set dă perna de pe poliță? ----
  const alegeTipare = (gata) => {
    const B = banc(A, { tavan: 2.6, sus: MASA + 0.4, perete: -1.3, aproape: 260, rezerva: 130 });
    const loc = Object.assign(grup(cutie(PANZA.l - 0.1, 0.02, PANZA.a - 0.1, S.loc)), { fel: 'panza' }); loc.position.set(0, MASA + 0.03, ZP); loc.children[0].castShadow = false; scena.add(loc);
    const piese = amesteca(DE_ALES[forma]).map((fel, i) => {
      const b = bucatile(SETURI[fel], H.carton2 ??= doua(H.carton)), o = Object.assign(grup(b, prinde(4.4, 0.6, 2, [0, 0.1, 0])), { fel, b });
      return B.vino(o, (i - 1) * 1.78, MASA + 0.02, FATA + 0.05, i, MIC);
    });
    const cere = () => { loc.visible = true; A.cere('tipare', { patrata: 'fabrica-tipare-patrata', rotunda: 'fabrica-tipare-rotunda', cilindrica: 'fabrica-tipare-lunga' }[forma]); };
    B.seteaza(piese, [loc], (p) => {
      A.sta(); loc.visible = false;
      B.du(p, { x: 0, y: MASA + 0.03, z: ZP }, () => {
        const iese = ceIese(SETURI[p.fel]);
        sunet.panza();
        if (iese === forma) {
          p.pus = true; W.set = p.fel; W.carton = p;
          piese.filter((o) => o !== p).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }));
          A.sterge(loc); bucati.scantei(V(0, MASA + 0.3, ZP)); gsap.delayedCall(0.5, gata);
          return;
        }
        // Se îmbină pe loc, ca să se vadă ce ar ieși, apoi se întorc la locul lor.
        const u = { t: 0 };
        gsap.timeline().to(u, { t: 1, duration: 1.1, ease: 'sine.inOut', onUpdate: () => p.b.asambleaza(u.t) })
          .call(() => { sunet.boing(); A.voce.spune(iese === 'gaura' ? 'fabrica-gaura' : iese === 'capac' ? 'fabrica-capac' : 'fabrica-altfel', false); if (iese === 'gaura' || iese === 'capac') curgPene(); })
          .to(p.b.rotation, { y: 0.5, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '+=0.1')
          .call(() => { sunet.hihi(); gazda.saluta(); }, null, '-=0.3')
          .to(u, { t: 0, duration: 0.6, onUpdate: () => p.b.asambleaza(u.t) }, '+=0.5')
          .call(() => { B.du(p, p.acasa, cere, 0.7); gsap.to(p.scale, { x: MIC, y: MIC, z: MIC, duration: 0.6, delay: 0.5, overwrite: true }); });
      }, 0.7);
    });
    gsap.delayedCall(0.5, cere);
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => arataMana(L.peEcran(B.libere()[Math.floor(Math.random() * 3)] ?? B.libere()[0]), L.peEcran(loc)), pas: () => B.pune(piese.find((p) => p.fel === forma), loc), proba: () => ({ ...B.proba(), bun: forma }) };
  };
  // Prin gaură ies penele: se vede de ce nu e bună.
  function curgPene() { pene.forEach((p) => { const u = Math.random() * 6.28, d = 0.35 + Math.random() * 0.3; gsap.delayedCall(Math.random() * 0.9, () => Object.assign(p, { viu: true, x: Math.cos(u) * 0.35, y: MASA + 0.35, z: ZP + Math.sin(u) * 0.35, vx: Math.cos(u) * d, vy: 0.9 + Math.random() * 0.5, vz: Math.sin(u) * d, t: 0 })); }); }

  // ---- tăiatul: degetul duce foarfeca pe linie. A doua bucată la fel se taie singură.
  const taie = (gata) => {
    const set = SETURI[W.set], loc = asezare(set), F = foarfeca(), lucru = set.map((p, i) => ({ p, loc: loc[i], cale: conturTipar(p, loc[i]), i })), facute = [];
    A.priveste(...VEDE_TAIE, 0.9);
    lucru.forEach((q) => { q.creta = dunga(q.cale, creta, 0.011, true); q.rosu = dunga(q.cale, taiat, 0.014); q.rosu.pana(0); for (const o of [q.creta, q.rosu]) o.position.set(0, MASA + (o === q.rosu ? 0.026 : 0.022), ZP); scena.add(q.creta, q.rosu); });
    // tiparele de carton se ridică; rămâne conturul trasat cu creta
    gsap.to(W.carton.position, { y: '+=1.6', duration: 0.5, ease: 'power2.in' }); gsap.to(W.carton.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.35, onComplete: () => A.sterge(W.carton) });
    F.scale.setScalar(0.72); scena.add(F);
    let acum = null, s = 0, tras = false, auto = null, vechi = 0, clat = 0;
    const aseaza = () => { const p = peContur(acum.cale, s); F.position.set(p.x, MASA + 0.07, ZP + p.z); const u = -p.u, d = Math.atan2(Math.sin(u - F.rotation.y), Math.cos(u - F.rotation.y)); F.rotation.y += d * (tras || auto ? 0.35 : 1); acum.rosu.pana(s); };
    const mergi = (nou) => { if (nou <= s) return; clat += nou - s; s = nou; if (s - vechi > 0.24) { vechi = s; sunet.foarfeca(); } aseaza(); if (s >= lungime(acum.cale) - 1e-6) scoate(); };
    const singura = (pana, iute = 1.5) => { auto?.kill(); const u = { s }; auto = gsap.to(u, { s: pana, duration: Math.max(0.15, (pana - s) / iute), ease: 'sine.inOut', onUpdate: () => acum && mergi(u.s), onComplete: () => { auto = null; } }); };
    function urmatoarea() {
      acum = lucru.find((q) => !facute.includes(q)); s = vechi = 0;
      if (!acum) { A.sterge(F); gsap.delayedCall(0.3, gata); return; }
      const lafel = facute.some((q) => JSON.stringify(q.p) === JSON.stringify(acum.p));
      sunet.ia(); aseaza();
      gsap.fromTo(F.position, { y: MASA + 0.6 }, { y: MASA + 0.07, duration: 0.35 });
      if (lafel) gsap.delayedCall(0.4, () => singura(lungime(acum.cale), 3.2)); else gsap.delayedCall(0.4, () => A.cere('taie', 'fabrica-taie'));
    }
    function scoate() {
      const q = acum; A.sta(); facute.push(q); tras = false; acum = null; auto?.kill(); auto = null;
      sunet.prinde();
      // În locul bucății rămâne o gaură: se vede masa.
      const sub = q.p.t === 'cerc' ? discul(q.p.r, H.covoras) : foaia(q.p, H.covoras, 1); sub.castShadow = false; sub.position.set(q.loc.x, MASA + 0.016, ZP + q.loc.z); scena.add(sub); W.gauri = [...(W.gauri ?? []), sub, q.rosu];
      q.creta.visible = q.rosu.visible = false;
      W.piese ??= Object.assign(bucatile(set, W.mat), {}); if (!W.piese.parent) { W.piese.position.set(0, MASA + 0.02, ZP); scena.add(W.piese); W.piese.parti.forEach((o) => { o.visible = false; }); }
      const b = W.piese.parti[q.i]; b.visible = true;
      gsap.timeline().to(b.position, { y: 0.28, duration: 0.22, ease: 'power2.out' }).to(b.position, { y: b.de.y + 0.02, duration: 0.3, ease: 'bounce.out' });
      bucati.scantei(V(q.loc.x, MASA + 0.2, ZP + q.loc.z), { cat: 12 });
      gsap.delayedCall(0.55, urmatoarea);
    }
    gsap.delayedCall(0.9, urmatoarea);
    const unde = (e) => { const p = L.peSol(e, MASA + 0.02, -9); return [p.x, p.z - ZP]; };
    return {
      cadru() { if (acum) F.deschide(0.1 + 0.16 * Math.abs(Math.sin(clat * 13))); },
      jos(e) { if (A.stare !== 'taie' || !acum) return; auto?.kill(); auto = null; tras = { e, miscat: false }; },
      misca(e) { if (!tras || !acum) return; tras.miscat ||= Math.hypot(e.clientX - tras.e.clientX, e.clientY - tras.e.clientY) > 12; if (tras.miscat) mergi(taiePana(acum.cale, s, unde(e))); },
      sus(e) { const t = tras; tras = false; if (t && acum && !t.miscat && e.type !== 'pointercancel') singura(taieAtins(acum.cale, s)); },
      arata() { const p = (d) => { const q = peContur(acum.cale, s + d); return L.peEcran(V(q.x, MASA, ZP + q.z)); }; if (acum) arataMana(p(0), p(0.9)); },
      pas() { if (acum) singura(lungime(acum.cale), 3.2); },
      proba: () => ({ s, tot: acum ? lungime(acum.cale) : 0, cale: acum ? Array.from({ length: 24 }, (_, i) => { const q = peContur(acum.cale, s + i * 0.25); return L.peEcran(V(q.x, MASA, ZP + q.z)); }) : [] }),
    };
  };

  function husa() {
    // Bucățile se îmbină, husa prinde aer ca să i se vadă forma, apoi rămâne goală, gata de cusut.
    const u = { t: 0 }, p = perna(forma, { panza: W.fel, k: 0.03 });
    A.priveste(...VEDE, 0.8);
    [W.foaie, ...(W.gauri ?? [])].forEach((o) => gsap.to(o.position, { x: '+=6', duration: 0.6, ease: 'power2.in', onComplete: () => A.sterge(o) }));
    gsap.timeline().to(u, { t: 1, duration: 1.3, delay: 0.4, ease: 'sine.inOut', onUpdate: () => W.piese.asambleaza(u.t) })
      .call(() => { A.sterge(W.piese); p.position.set(0, MASA + 0.01, ZP); scena.add(p); sunet.panza(); })
      .to(u, { t: 1.9, duration: 0.35, ease: 'back.out(1.4)', onUpdate: () => p.pune(Math.max(0.03, Math.min(0.98, u.t - 1))) })
      .call(() => { A.bine(V(0, MASA + 0.7, ZP)); gazda.sare(2); progres.tine('fabrica', { ...tinut(), croite: { ...(tinut().croite ?? {}), [forma]: W.fel } }); A.bravo('fabrica-husa', 2.9); })
      .to(p.rotation, { y: 0.8, duration: 1, ease: 'sine.inOut' }, '+=0.1')
      .to(u, { t: 1.03, duration: 0.7, onStart: sunet.aer, onUpdate: () => p.pune(Math.max(0.03, u.t - 1)) });
  }
  const J = insira(A, [alegePanza, alegeTipare, taie], husa);
  return { ...J, cadru(s, t) {
    J.cadru(s, t);
    for (const p of pene) { if (!p.viu) continue; p.t += s; p.vy -= 1.6 * s; p.vy = Math.max(-0.45, p.vy); p.x += p.vx * s; p.y += p.vy * s; p.z += p.vz * s; p.vx *= 0.985; p.vz *= 0.985; p.a += s * 2; p.c += s * 2.4; if (p.y < MASA + 0.05) p.y = MASA + 0.05; if (p.t > 2.6) p.viu = false; }
    puf.cadru(); pana.cadru();
  } };
};
