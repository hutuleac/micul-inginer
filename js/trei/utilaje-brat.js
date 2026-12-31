// Rundele 2, 4 și 5: excavatorul se conduce trăgând de braț, de cot și de cupă, pe rând; la a cincea, cum vrea copilul.
import { T, S, excavator, basculanta } from './santier.js';
import { gramada } from './utilaje-lama.js';
import { EXCAVATOR, GROAPA, ZONE, zonaLibera } from '../santier.js';
import { PARTI, tine, balamaua, inclinarea, dintii, departarea, SUS, STRANSA, DESCHISA, CAMION, LA_CAMION, TURA, sapa, ajuns } from '../utilaje.js';
import { apropie } from '../dinamica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

// Grămada strânsă la runda 1: raza și înălțimea.
export const MOVILA_MARE = [2.1, 1.5];
const V = (x, y, z) => new T.Vector3(x, y, z), NODURI = { brat: 'boom', cot: 'arm', cupa: 'bucket' };
export const SENS = { brat: 1, cot: 1, cupa: -1 };
const CERE = { brat: 'utilaje-brat', cot: 'utilaje-cot', cupa: 'utilaje-cupa', tura: 'utilaje-intoarce', goleste: 'utilaje-goleste', sapa: 'utilaje-sapa', incarca: 'utilaje-incarca' };
const departeDe = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, k = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(p.x - a.x - x * k, p.y - a.y - y * k); };

// Brațul pe articulații: `tinta` e unde merge fiecare, iar `cadru` le duce lin.
export function bratul(A) {
  const { L, scena } = A, ex = excavator(), acum = {}, tinta = { ...SUS, tura: 0 };
  for (const k in tinta) acum[k] = { x: tinta[k], v: 0 };
  scena.add(ex.tot);
  const poza = () => ({ brat: acum.brat.x, cot: acum.cot.x, cupa: acum.cupa.x }), aseaza = () => ex.pune(...balamaua(poza()), inclinarea(poza()), acum.tura.x);
  aseaza();
  const nod = (parte) => L.peEcran(ex.p[NODURI[parte]]);
  // Capetele fiecărei părți pe ecran: brațul are o cocoașă, deci două bucăți.
  function bucati(parte) {
    const u = nod('brat'), c = nod('cot'), b = nod('cupa');
    if (parte === 'cot') return [[c, b]];
    if (parte === 'cupa') return [[b, L.peEcran(ex.p.bucket.localToWorld(V(0, -0.8, 0.15)))]];
    const v = L.peEcran(ex.p.boom.localToWorld(V(0, 2.2, 1.9)));
    return [[u, v], [v, c]];
  }
  const deget = (e) => { const o = L.peSol(e, 0, 0); return L.peEcran(V(o.x, o.y, o.z)); };
  return {
    ex, tinta, acum, poza, nod, deget,
    muta(noua) { Object.assign(tinta, noua); },
    mijloc: (parte) => { const b = bucati(parte), [p, q] = b[b.length - 1]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; },
    distanta: (parte, e) => Math.min(...bucati(parte).map(([a, b]) => departeDe(deget(e), a, b))),
    // Partea de sub deget, sau null.
    subDeget(e) { const o = PARTI.map((id) => ({ id, d: this.distanta(id, e) })).sort((a, b) => a.d - b.d)[0]; return o.d < 75 ? o.id : null; },
    // Unghiul degetului în jurul articulației, ca partea să rămână sub el.
    unghi(parte, e) { const o = nod(parte), p = deget(e); return Math.atan2(o.y - p.y, p.x - o.x); },
    // Încotro arată cabina când degetul e deasupra solului acolo.
    spre(e) { const q = L.peSol(e, 2.4, -30); return Math.max(0, Math.min(TURA, Math.atan2(-q.z, q.x - EXCAVATOR.x))); },
    cadru(s) {
      let v = 0;
      for (const k in tinta) { apropie(acum[k], tinta[k], k === 'tura' ? 5 : 8, s); v += Math.abs(acum[k].v); }
      aseaza();
      if (v > 0.12) sunet.bucla('motor', 0.15 + Math.min(0.5, v * 0.22), 0.8);
    },
    clatina(parte) { const v = tinta[parte]; sunet.cioc(); tinta[parte] = tine(parte, v + 0.09); gsap.delayedCall(0.18, () => { if (tinta[parte] === tine(parte, v + 0.09)) tinta[parte] = v; }); },
  };
}

// Aceeași parte, galbenă și străvezie, la locul unde trebuie să ajungă.
function fantoma(B, parte, la) {
  const nod = B.ex.p[NODURI[parte]], o = nod.clone(), scoase = [];
  o.traverse((q) => { if (/^(camasa|tija|balansier|biela)/.test(q.userData.piesa ?? '')) scoase.push(q); if (q.isMesh) { q.material = S.loc; q.castShadow = q.receiveShadow = false; } });
  scoase.forEach((q) => q.removeFromParent());
  o.rotation.x = -SENS[parte] * la;
  nod.parent.add(o);
  return o;
}

export function lucrul(A, { gramada: laGramada = false, cupe, facut = [0, 0, 0, 0] }) {
  const { L, scena, sol, bucati } = A, B = bratul(A), { ex, tinta } = B, camion = basculanta(CAMION.x, CAMION.z);
  scena.add(camion.tot);
  A.priveste([-1.6, 8.2, 21.5], [-3.9, 2.1, -1.2]);
  const cupa = () => ex.p.bucket.localToWorld(V(0, -0.45, 0.1)), praf = (p, cat = 12) => bucati.praf(p, { cat, raza: 1, marime: 1.4, culoare: '#8a6446' });
  const movila = laGramada && gramada(...MOVILA_MARE);
  if (movila) { movila.position.set(-0.7, 0, 0); scena.add(movila); }
  let n = 0;
  // Zona săpată scade odată cu cupa.
  function scade(zona, k) { if (laGramada) movila.scale.setScalar(1 - (0.25 * (n + k)) / cupe); else { facut[zona] = k; sol.pune(facut); } }
  function varsa() {
    sunet.poc();
    const p = cupa(), { y, z } = camion.bena;
    ex.incarcat(false);
    for (let i = 0; i < 16; i++) gsap.delayedCall(i * 0.025, () => bucati.arunca(S.pamant, p, V(p.x, y - 0.8, z), { arc: 0.1, risipa: 1.6, durata: 0.4, marime: 1.3 }));
    n++;
    gsap.delayedCall(0.35, () => { camion.plin(n / cupe); sunet.buf(); praf(V(camion.bena.x, y - 0.3, z)); });
  }
  function pleaca(id) {
    const u = { x: CAMION.x };
    A.bine(camion.bena);
    sunet.claxonMare();
    gsap.to(u, { x: 17, duration: 2.6, delay: 0.7, ease: 'power2.in', onStart: () => sunet.camion(2.6), onUpdate() { camion.mergi(u.x); bucati.praf(V(u.x - 2, 0.1, CAMION.z + 1), { cat: 1, raza: 0.4, marime: 1.7, tare: 0.4 }); }, onComplete: () => { camion.tot.visible = false; } });
    A.bravo(id, 3.1);
  }
  return { B, ex, tinta, camion, facut, cupa, praf, scade, varsa, pleaca, cate: () => n, dinNou() { n = 0; } };
}

// ---- 2 și 4: câte o articulație pe rând ----
function peRand(A, { laGramada, pasi, semn }) {
  const W = lucrul(A, { gramada: laGramada, cupe: 2 }), { B, ex, tinta, camion, praf } = W, { L, bucati } = A, POZA = sapa(!laGramada), LA = { brat: POZA.brat, cot: POZA.cot, cupa: STRANSA };
  let i = 0, umbra = null, prins = null, de = null, inceput = 0;
  const zona = () => 1 - W.cate(), spreZona = () => (laGramada ? 0 : Math.atan2(-ZONE[zona()].z, 5.4));
  const pasul = () => pasi[i], areUnghi = () => pasul() in LA;
  function cere() {
    const p = pasul();
    inceput = p === 'goleste' ? tinta.cupa : tinta[p];
    if (areUnghi() && semn) umbra = fantoma(B, p, LA[p]);
    A.cere(p, CERE[p]);
  }
  const laPornire = (durata) => { B.muta({ ...SUS, tura: spreZona() }); gsap.delayedCall(durata, cere); };
  laPornire(0.3);

  // Drumul până deasupra camionului: brațul urcă întâi, apoi se întoarce cabina.
  function ridicat(k) { const t = Math.min(1, k * 2.2); return { brat: LA.brat + (LA_CAMION.brat - LA.brat) * t, cot: LA.cot + (LA_CAMION.cot - LA.cot) * t, tura: spreZona() + (TURA - spreZona()) * k }; }
  function gata() {
    const p = pasul();
    A.sta(); prins = null;
    umbra?.removeFromParent(); umbra = null;
    let dupa = 0.6;
    if (p in LA) tinta[p] = LA[p];
    if (p === 'brat') gsap.delayedCall(0.3, () => { sunet.buf(); praf(W.cupa().setY(0.1)); });
    if (p === 'cot') { sunet.buf(); W.scade(zona(), 0.75); }
    if (p === 'cupa') {
      gsap.delayedCall(0.25, () => { ex.incarcat(true); W.scade(zona(), 1); sunet.buf(); praf(W.cupa().setY(0.1)); });
      dupa = 1.5;
      gsap.delayedCall(0.7, () => B.muta({ brat: 0.35 }));
      // Fără pași de întors și de golit, excavatorul le face singur.
      if (!pasi.includes('tura')) { gsap.delayedCall(1.2, () => B.muta(LA_CAMION)); gsap.delayedCall(1.6, () => B.muta({ tura: TURA })); gsap.delayedCall(2.9, () => { tinta.cupa = DESCHISA; }); gsap.delayedCall(3.1, W.varsa); dupa = 4; }
    }
    if (p === 'tura') { B.muta({ ...LA_CAMION, tura: TURA }); dupa = 0.9; }
    if (p === 'goleste') { tinta.cupa = DESCHISA; W.varsa(); dupa = 1.1; }
    gsap.delayedCall(dupa, () => {
      if (++i < pasi.length) { cere(); return; }
      i = 0;
      if (W.cate() === 2) { W.pleaca('utilaje-gata'); B.muta({ ...SUS, cupa: 0.3 }); gsap.delayedCall(0.5, () => B.muta({ tura: 0 })); return; }
      B.muta({ ...LA_CAMION, cupa: 0, tura: 0 });
      gsap.delayedCall(0.8, () => laPornire(0.5));
    });
  }
  return {
    cadru: (s) => B.cadru(s),
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false };
      const p = pasul(), parte = p === 'goleste' ? 'cupa' : p;
      if (p === 'tura') { prins = L.ceAtinge(e, [ex.tot, camion.tot], 160) ? { parte: 'tura' } : null; if (prins) sunet.ia(); return; }
      if (B.distanta(parte, e) < 95) { prins = { parte, unghi: B.unghi(parte, e), de: tinta[parte] }; sunet.ia(); return; }
      prins = null;
      const alta = B.subDeget(e);
      if (alta) B.clatina(alta); else if (L.ceAtinge(e, [camion.tot], 0)) sunet.claxonMare();
    },
    misca(e) {
      if (!prins || A.stare === 'asteapta') return;
      de.tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12;
      if (!de.tras) return;
      const p = pasul();
      if (p === 'tura') { const k = (B.spre(e) - spreZona()) / (TURA - spreZona()); B.muta(ridicat(Math.max(0, Math.min(1, k)))); if (k > 0.72) gata(); return; }
      const { parte } = prins;
      let d = B.unghi(parte, e) - prins.unghi;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const la = p === 'goleste' ? DESCHISA : LA[parte], u = prins.de + SENS[parte] * d, [a, b] = [Math.min(inceput, la) - 0.12, Math.max(inceput, la) + 0.04];
      tinta[parte] = tine(parte, Math.max(a, Math.min(b, u)));
      if (parte === 'cot') { const k = Math.max(0, Math.min(1, (tinta.cot - inceput) / (la - inceput))); W.scade(zona(), Math.max(W.facut[zona()], 0.7 * k)); if (Math.random() < 0.4) bucati.arunca(S.pamant, W.cupa(), W.cupa().setY(0.1), { arc: 0.5, risipa: 1.6, durata: 0.5 }); }
      if (ajuns(tinta[parte], inceput, la)) gata();
    },
    sus(e) {
      const p = prins; prins = null;
      if (!p || A.stare === 'asteapta' || e.type === 'pointercancel') return;
      if (!de.tras) gata();
    },
    arata(stare) {
      if (stare === 'tura') { arataMana(B.mijloc('cupa'), L.peEcran(camion.bena)); return; }
      const parte = stare === 'goleste' ? 'cupa' : stare, la = stare === 'goleste' ? DESCHISA : LA[parte], o = B.nod(parte), m = B.mijloc(parte), u = SENS[parte] * (tinta[parte] - la), x = m.x - o.x, y = m.y - o.y;
      // Pe ecran y crește în jos, deci sensul se întoarce.
      arataMana(m, { x: o.x + x * Math.cos(u) - y * Math.sin(u), y: o.y + x * Math.sin(u) + y * Math.cos(u) });
    },
    pas: gata,
    proba() { const parte = pasul() === 'goleste' ? 'cupa' : pasul(), la = pasul() === 'goleste' ? DESCHISA : LA[parte]; return { pas: pasul(), cupe: W.cate(), parti: Object.fromEntries(PARTI.map((id) => [id, { ...B.mijloc(id), nod: B.nod(id) }])), rotire: parte in tinta && la !== undefined ? SENS[parte] * (tinta[parte] - la) : 0, camion: L.peEcran(camion.bena) }; },
  };
}
export const prinGramada = (A) => peRand(A, { laGramada: true, semn: true, pasi: ['brat', 'cot', 'cupa'] });
export const primaGroapa = (A) => peRand(A, { laGramada: false, semn: false, pasi: ['brat', 'cot', 'cupa', 'tura', 'goleste'] });

// ---- 5: copilul conduce tot, în ce ordine vrea ----
export function singurPeSantier(A) {
  const W = lucrul(A, { cupe: 2, facut: [1, 1, 0, 0] }), { B, ex, tinta, camion, facut, praf } = W, { L, sol, bucati } = A;
  let plina = false, deschisa = true, prins = null, de = null, zona = 0, singur = false;
  const cere = () => A.cere(plina ? 'incarca' : 'sapa', CERE[plina ? 'incarca' : 'sapa']);
  gsap.delayedCall(0.3, cere);
  const undeE = () => { const d = departarea(B.poza()), u = B.acum.tura.x; return { x: EXCAVATOR.x + d * Math.cos(u), z: -d * Math.sin(u) }; };
  const inGroapa = (q) => Math.abs(q.x) < GROAPA.l / 2 + 0.6 && Math.abs(q.z) < GROAPA.a / 2 + 0.3;
  function umple() {
    const q = undeE();
    zona = zonaLibera(q.x, q.z, facut);
    plina = true; deschisa = false;
    const u = { k: 0 }, i = zona;
    sunet.buf(); praf(W.cupa().setY(0.1)); ex.incarcat(true);
    gsap.to(u, { k: 1, duration: 0.5, onUpdate() { facut[i] = u.k; sol.pune(facut); } });
    if (!singur) cere();
  }
  function goleste() {
    plina = false; deschisa = true;
    if (B.acum.tura.x > 0.6) {
      W.varsa();
      if (W.cate() === 2) { A.sta(); prins = null; gsap.delayedCall(0.8, () => { B.muta({ ...SUS, tura: 0 }); W.pleaca('utilaje-singur'); }); return; }
    } else {
      // Vărsat înapoi: pământul cade în groapă, iar zona se umple la loc.
      const p = W.cupa(), u = { k: 1 }, i = zona;
      ex.incarcat(false); sunet.poc();
      for (let j = 0; j < 12; j++) gsap.delayedCall(j * 0.025, () => bucati.arunca(S.pamant, p, V(p.x, 0, p.z), { arc: 0.1, risipa: 1.4, durata: 0.4, marime: 1.2 }));
      gsap.to(u, { k: 0, duration: 0.5, delay: 0.2, onUpdate() { facut[i] = u.k; sol.pune(facut); } });
    }
    if (!singur) cere();
  }
  // Pe lângă camion și peste malul gropii se trece doar cu brațul sus.
  function fereste() {
    const k = Math.min(1, Math.max(tinta.tura, B.acum.tura.x) / 0.3);
    if (tinta.tura > 0.05 || B.acum.tura.x > 0.12) { tinta.brat = Math.max(tinta.brat, sapa(true).brat + (0.45 - sapa(true).brat) * k); tinta.cot = Math.max(tinta.cot, -0.88 + 1.13 * k); }
    // Dinții intră în pământ cel mult cât sapă o cupă.
    for (let i = 0; i < 40 && dintii(tinta) < -0.45; i++) tinta.brat += 0.02;
  }
  // Ce ar face un mecanic: toată mișcarea, de la început.
  function sapaSingur() {
    A.sta(); singur = true; prins = null;
    const i = zonaLibera(-1.7, 1.35, facut), z = ZONE[i], departe = z.x > 0, tura = Math.atan2(-z.z, z.x - EXCAVATOR.x);
    B.muta({ ...LA_CAMION, cupa: 0 });
    gsap.delayedCall(0.5, () => { tinta.tura = tura; });
    gsap.delayedCall(1.2, () => B.muta({ brat: -0.1, cot: departe ? 0.45 : 0.1 }));
    gsap.delayedCall(2, () => B.muta({ cot: departe ? 0 : -0.7 }));
    gsap.delayedCall(2.7, () => { tinta.cupa = STRANSA; });
    gsap.delayedCall(3.1, () => { if (!plina) umple(); });
    gsap.delayedCall(3.4, () => { B.muta({ brat: 0.35 }); });
    gsap.delayedCall(3.9, () => { singur = false; cere(); });
  }
  function duSingur() {
    A.sta(); singur = true; prins = null;
    B.muta(LA_CAMION);
    gsap.delayedCall(0.5, () => { tinta.tura = TURA; });
    gsap.delayedCall(1.7, () => { tinta.cupa = DESCHISA; });
    gsap.delayedCall(2, () => { if (plina) goleste(); });
    gsap.delayedCall(3, () => { singur = false; if (W.cate() < 2) cere(); });
  }
  return {
    cadru(s) {
      if (!singur) fereste();
      B.cadru(s);
      if (singur || A.stare === 'asteapta') return;
      const c = B.acum.cupa.x, q = undeE();
      if (!plina) { if (c < 0.6) deschisa = true; else if (deschisa && c > 1 && B.acum.tura.x < 0.35 && dintii(B.poza()) < 0.6 && inGroapa(q)) umple(); } else if (c < 0.3) goleste();
    },
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false };
      const parte = B.subDeget(e);
      if (parte) { prins = { parte, unghi: B.unghi(parte, e), de: tinta[parte] }; sunet.ia(); return; }
      // De cabină se întoarce tot.
      prins = L.ceAtinge(e, [ex.tot], 0) ? { parte: 'tura', de: tinta.tura } : { parte: null };
    },
    misca(e) {
      if (!prins?.parte || A.stare === 'asteapta') return;
      de.tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12;
      if (!de.tras) return;
      if (prins.parte === 'tura') { tinta.tura = Math.max(0, Math.min(TURA, prins.de + (e.clientX - de.x + de.y - e.clientY) / 260)); return; }
      const d = B.unghi(prins.parte, e) - prins.unghi;
      tinta[prins.parte] = tine(prins.parte, prins.de + SENS[prins.parte] * Math.atan2(Math.sin(d), Math.cos(d)));
    },
    sus(e) {
      const p = prins; prins = null;
      if (!p || A.stare === 'asteapta') return;
      // Cabina se oprește la groapă sau la camion, nu între ele.
      if (p.parte === 'tura' && de.tras) tinta.tura = tinta.tura > TURA / 2 ? TURA : 0;
      if (e.type === 'pointercancel' || de.tras) return;
      const laCamion = L.ceAtinge(e, [camion.tot], 160);
      // O atingere face ce urmează; brațul stă adesea peste groapă și peste camion, deci contează și el.
      if (plina && (laCamion || p.parte)) duSingur(); else if (!plina && (p.parte || inGroapa(L.peSol(e, 0, -30)))) sapaSingur(); else if (laCamion) sunet.claxonMare();
    },
    arata(stare) {
      if (stare === 'incarca') { const a = L.peEcran(V(EXCAVATOR.x, 3, 0)); arataMana(a, L.peEcran(camion.bena)); return; }
      const m = B.mijloc('cupa'); arataMana(m, L.peEcran(V(1.6, 0, 1)));
    },
    pas: () => (plina ? duSingur() : sapaSingur()),
    proba: () => ({ pas: plina ? 'incarca' : 'sapa', cupe: W.cate(), facut: [...facut], poza: B.poza(), tura: B.acum.tura.x, dinti: dintii(B.poza()), cabina: L.peEcran(V(EXCAVATOR.x - 0.6, 3, 0.8)), parti: Object.fromEntries(PARTI.map((id) => [id, { ...B.mijloc(id), nod: B.nod(id) }])), camion: L.peEcran(camion.bena), groapa: L.peEcran(V(1.7, 0, 1.35)) }),
  };
}
