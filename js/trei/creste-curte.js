// Runda 12, liberă: toată curtea făcută de copil. Privirea merge de-a lungul ei, iar ce e atins se mișcă. Se încheie din săgeată.
import { T, prinde } from './santier.js';
import { ursul } from './casa-urs.js';
import { locuita } from './casa-stare.js';
import { pornesteUsa } from './creste-usa.js';
import { condu } from './creste-garaj.js';
import { peTobogan } from './creste-apa.js';
import { leagana } from './creste-straturi.js';
import { PE_JOS, SEZUT, R_SCAUN } from './creste-petrecere-forme.js';
import { GOL, GARAJ, PARCARE, COPAC_B, PODEA, FOISOR, DUNGA, SUS_COS, LUCRURI, STATII, inCurte, statiaUrmatoare, laMasa, unghiScaun } from '../creste.js';
import { MAI_DEPARTE } from '../desen.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), SAGEATA = { x: 1066, y: 676, r: 64 }, LATURI = [{ x: 62, y: 330, sens: -1 }, { x: 1071, y: 330, sens: 1 }];

export function curtea(A) {
  const { L, scena, facut, svg } = A, { garaj, parcata, copac, petrecere, apa, tobogan } = facut, auto = parcata.masina, P = copac.scripete, plutesc = facut.lucruri.filter((o) => LUCRURI[o.fel]);
  let x = STATII.at(-1), sfarsit = false, umbra = null;
  locuita(A);
  const nou = (haine, k, px, pz, u) => { const o = ursul({ ...haine, mic: true }); o.casca.visible = false; o.scale.setScalar(k); o.position.set(px, 0, pz); o.rotation.y = u; scena.add(o); return o; };

  // ---- piscina: urșii se dau pe tobogan, pe rând, și ies singuri din apă ----
  const inotatori = [nou({}, 1, GOL.x + 5.1, GOL.z + 2.3, -0.75), nou({ blana: '#c48a4e', vesta: '#2f74b8' }, 0.8, GOL.x + 4.4, GOL.z + 3.4, -0.75)].map((u) => ({ u, acasa: u.position.clone(), inApa: false }));
  let pePlaja = 0, seDa = false;
  const piscina = () => {
    if (seDa) return;
    seDa = true;
    const q = inotatori[pePlaja++ % 2];
    peTobogan(A, q.u, 0, () => {
      q.inApa = true;
      gsap.delayedCall(2.2, () => {
        q.inApa = false; sunet.pleosc();
        const de = q.u.position.clone(), la = V(GOL.x + 1, 0, GOL.z + 3.1), k = { k: 0 };
        gsap.to(k, { k: 1, duration: 0.7, ease: 'sine.inOut', onUpdate() { q.u.position.lerpVectors(de, la, k.k); q.u.position.y += Math.sin(k.k * Math.PI) * 0.7; }, onComplete() { gsap.delayedCall(q.u.mergi([[q.acasa.x, 0, q.acasa.z]], 3.2), () => { gsap.to(q.u.rotation, { y: -0.75, duration: 0.3 }); seDa = false; }); } });
      });
    });
  };
  // ---- garajul: ușa urcă, mașina iese la plimbare și se întoarce la încărcat ----
  let plecata = false;
  // Bugetul de desenări: rolele mici ale ușii nu se văd de aici, iar în garaj nu se vede nicio umbră. Pe drum, umbra o dă caroseria.
  garaj.usa.panouri.forEach((o) => { o.role.visible = false; }); garaj.usa.traverse((o) => { o.castShadow = false; });
  const umbraMasinii = (da) => auto.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.castShadow = da && o.geometry.boundingSphere.radius > 0.6; });
  umbraMasinii(false);
  const garajul = () => {
    if (plecata) { sunet.claxon(); return; }
    plecata = true; parcata.leaga(false); umbraMasinii(true); sunet.clic();
    const u = garaj.usa;
    // Privirea se dă puțin spre dreapta, cât să încapă și garajul, și mașina.
    mergi(17.5, 2.4);
    let t = pornesteUsa(u, 1, 1.5);
    gsap.delayedCall(t += 0.1, () => condu(auto, 23.6, 2.8));
    gsap.delayedCall(t += 3, sunet.claxon);
    gsap.delayedCall(t += 0.9, () => condu(auto, PARCARE.loc, 3.2));
    gsap.delayedCall(t += 3.3, () => pornesteUsa(u, 0, 1.5));
    gsap.delayedCall(t += 1.6, () => { sunet.buf(); parcata.leaga(true); umbraMasinii(false); plecata = false; });
  };
  // ---- casa din copac: puiul merge cu coșul, sus sau jos ----
  const calator = nou({ blana: '#e0c39a', vesta: '#e0457b' }, 0.62, 0, 0, 0), sus = nou({ blana: '#5f3b22', vesta: '#5c9440' }, 0.84, COPAC_B.x - 1.75, COPAC_B.z + 0.95, -0.4), cos = { h: 0, spre: 0, merge: false };
  P.cos.add(calator); calator.position.set(0, 0.06, 0); sus.position.y = PODEA.y;
  const casaDinCopac = () => {
    if (cos.merge) return;
    cos.merge = true; cos.spre = cos.spre ? 0 : 1;
    let c = 0;
    gsap.to(cos, { h: cos.spre * SUS_COS, duration: 2.2, ease: 'sine.inOut', onUpdate() { P.pune(cos.h, cos.h * 2, 0.5 + 0.5 * Math.sin(cos.h * 6 - Math.PI / 2)); if ((c += 1) % 22 === 0) sunet.scartie(); }, onComplete() { P.pune(cos.h, cos.h * 2, 0); cos.merge = false; calator.saluta(); if (cos.spre) sus.saluta(); else sunet.hihi(); } });
  };
  // ---- foișorul: se face seară și se aprind becurile; încă o atingere, iar e zi ----
  const lumina = new T.PointLight('#ffd08a', 0, 11, 1.3), n = petrecere.n, mesenii = [1, n - 1].map((i, k) => {
    const [mx, mz] = laMasa(i, n, R_SCAUN - 0.02), u = nou([{ blana: '#5f3b22', vesta: '#eeb01c' }, { blana: '#a9713f', vesta: '#5c9440' }][k], 0.84, FOISOR.x + mx, FOISOR.z + mz, -unghiScaun(i, n) - Math.PI / 2);
    u.position.y = PE_JOS + SEZUT + 0.09 - 0.32 * 0.84; u.picioare.forEach((p) => { p.rotation.x = -1.45; }); return u;
  });
  lumina.position.set(FOISOR.x, 2.25, FOISOR.z + 1.7); scena.add(lumina);
  const seara = { da: false, merge: false };
  const foisorul = () => {
    if (seara.merge) return;
    seara.da = !seara.da; seara.merge = true;
    sunet.clic(); L.cerul.vreme(seara.da ? 'noapte' : 'zi', 1.6);
    petrecere.becuri.forEach((b, i) => gsap.delayedCall(seara.da ? 0.5 + i * 0.14 : 0, () => { b.aprinde(seara.da ? 1 : 0); if (seara.da) sunet.ton(500 + i * 70); }));
    gsap.to(lumina, { intensity: seara.da ? 13 : 0, duration: 1.2, delay: seara.da ? 0.5 : 0 });
    gsap.delayedCall(1.7, () => { seara.merge = false; mesenii.forEach((u) => u.saluta()); });
  };
  // ---- casa: soneria, iar cine e la poartă salută ----
  const gazda = nou({ blana: '#7a4a28', vesta: '#e2402f' }, 1, -3.4, 8.6, 0.25);
  let suna = false;
  const casa = () => { if (suna) return; suna = true; sunet.sonerie(); gazda.sare(2); gsap.delayedCall(1.4, () => gazda.saluta()); gsap.delayedCall(3.4, () => { suna = false; }); };

  // Casa și pompa se ating oriunde, nu doar la mijloc.
  const zidurile = prinde(8.8, 10, 6.6, [0, 5, 0]), pompa = prinde(6.4, 1.7, 1.6, [GOL.x, 0.85, GOL.z + 4]);
  scena.add(zidurile, pompa);
  const LUCRU = {
    foisor: { fa: foisorul, unde: V(FOISOR.x, 1.8, FOISOR.z), ce: [facut.foisor, petrecere, ...mesenii] },
    piscina: { fa: piscina, unde: V(GOL.x - 0.4, 0.4, GOL.z), ce: [tobogan, apa, pompa, ...inotatori.map((q) => q.u)] },
    casa: { fa: casa, unde: V(-1.2, 2.6, 4.4), ce: [gazda, zidurile] },
    garaj: { fa: garajul, unde: V(GARAJ.x - 2.6, 1.8, GARAJ.z + 1.5), ce: [garaj, auto] },
    copac: { fa: casaDinCopac, unde: V(COPAC_B.x - 1.6, 2.3, COPAC_B.z + 1), ce: [copac, sus] },
  }, NUME = Object.keys(LUCRU), facute = new Set();
  const atinge = (id) => { facute.add(id); LUCRU[id].fa(); };
  const obiecte = NUME.flatMap((id) => LUCRU[id].ce.map((o) => [o, id]));
  function subDeget(e) {
    const o = L.ceAtinge(e, obiecte.map(([q]) => q), 0);
    if (o) return obiecte.find(([q]) => q === o)[1];
    const p = punctSvg(svg, e.clientX, e.clientY), a = NUME.map((id) => { const s = L.peEcran(LUCRU[id].unde); return { id, d: Math.hypot(s.x - p.x, s.y - p.y) }; }).sort((u, v) => u.d - v.d)[0];
    return a.d < 130 ? a.id : null;
  }

  // ---- privirea ----
  const vezi = () => { A.priveste([x, 8.2, 27], [x, 1.5, -1]); const u = Math.round(x / 2) * 2; if (u !== umbra) { umbra = u; L.lumineaza(u, 1); } laturi.forEach((o) => o.el.setAttribute('visibility', statiaUrmatoare(x, o.sens) === null ? 'hidden' : 'visible')); };
  const drum = { x };
  const mergi = (la, durata, ease = 'sine.inOut') => { gsap.killTweensOf(drum); drum.x = x; gsap.to(drum, { x: inCurte(la), duration: durata, ease, onUpdate() { x = drum.x; vezi(); } }); };
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="curte" pointer-events="none">${LATURI.map((o) => `<g transform="translate(${o.x} ${o.y}) scale(${o.sens} 1)"><circle r="46" fill="#fff" fill-opacity=".92" stroke="#23404a" stroke-width="4"/><path d="M-9 -20L13 0L-9 20" fill="none" stroke="#23404a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}<g transform="translate(${SAGEATA.x} ${SAGEATA.y}) scale(.68)">${MAI_DEPARTE}</g></g>`);
  const strat = svg.querySelector('#curte'), laturi = LATURI.map((o, i) => ({ ...o, el: strat.children[i] }));
  const peSageata = (p, o, r = 64) => Math.hypot(p.x - o.x, p.y - o.y) < r;
  vezi();
  // La început privirea trece singură prin toată curtea; orice atingere o oprește.
  gsap.delayedCall(0.4, () => { if (!prins && !sfarsit) mergi(STATII[0], 6.5); });
  gsap.delayedCall(0.5, () => A.cere('liber', 'creste-curte'));
  function incheie() {
    if (sfarsit) return;
    sfarsit = true; A.sta(); strat.remove();
    [...mesenii, ...inotatori.filter((q) => !q.inApa).map((q) => q.u), gazda, sus].forEach((u, i) => gsap.delayedCall(i * 0.15, () => u.saluta()));
    A.bine(V(x, 3, 4)); A.bravo('creste-curte-gata', 3.4);
  }
  let prins = null;
  const urmatorul = () => NUME.find((id) => !facute.has(id));
  const peUnde = (id) => { const p = L.peEcran(LUCRU[id].unde); return p.x > 90 && p.x < 1040 ? p : null; };
  return {
    cadru(s, t) {
      leagana(plutesc, t); auto.cadru();
      inotatori.forEach((q, i) => { if (q.inApa) q.u.position.y = DUNGA - 0.62 + 0.04 * Math.sin(t * 1.8 + i); });
    },
    jos(e) {
      const p = punctSvg(svg, e.clientX, e.clientY);
      gsap.killTweensOf(drum);
      const lat = laturi.find((o) => peSageata(p, o) && statiaUrmatoare(x, o.sens) !== null);
      prins = { p, x, tras: false, v: 0, ultim: p.x, t: e.timeStamp, cine: peSageata(p, SAGEATA) ? 'gata' : lat ?? 'curte', unu: L.peEcran(V(x + 1, 1, 2)).x - L.peEcran(V(x, 1, 2)).x };
    },
    misca(e) {
      if (!prins || sfarsit) return;
      const p = punctSvg(svg, e.clientX, e.clientY);
      prins.tras ||= Math.hypot(p.x - prins.p.x, p.y - prins.p.y) > 14;
      if (!prins.tras) return;
      const ms = Math.max(8, e.timeStamp - prins.t); prins.v = (p.x - prins.ultim) / ms; prins.ultim = p.x; prins.t = e.timeStamp;
      x = inCurte(prins.x - (p.x - prins.p.x) / prins.unu); vezi();
    },
    sus(e) {
      const g = prins; prins = null;
      if (!g || sfarsit || e.type === 'pointercancel') return;
      // Aruncată, privirea mai alunecă puțin; oprită înainte de ridicare, rămâne pe loc.
      if (g.tras) { if (Math.abs(g.v) > 0.3 && e.timeStamp - g.t < 60) mergi(x - Math.max(-260, Math.min(260, g.v * 150)) / g.unu, 0.7, 'power2.out'); return; }
      if (g.cine === 'gata') { incheie(); return; }
      if (g.cine !== 'curte') { sunet.ia(); mergi(statiaUrmatoare(x, g.cine.sens), 1.3); return; }
      const id = subDeget(e);
      if (id) atinge(id);
    },
    // Mâna arată ceva neatins încă; dacă nu se vede de aici, săgeata spre el.
    arata() { const id = urmatorul(); arataMana(id ? peUnde(id) ?? LATURI[LUCRU[id].unde.x < x ? 0 : 1] : SAGEATA); },
    pas() { const id = urmatorul(); if (!id) { incheie(); return; } if (peUnde(id)) atinge(id); else mergi(STATII.reduce((a, s) => (Math.abs(s - LUCRU[id].unde.x) < Math.abs(a - LUCRU[id].unde.x) ? s : a)), 1); },
    proba: () => ({ liber: true, lx: x, facute: [...facute], ocupat: { piscina: seDa, garaj: plecata, copac: cos.merge }, noapte: seara.da, auto: { lx: auto.position.x }, h: cos.h, laturi: LATURI.map(({ x: a, y: b }) => ({ x: a, y: b })), sageata: { x: SAGEATA.x, y: SAGEATA.y }, lucruri: Object.fromEntries(NUME.map((id) => [id, L.peEcran(LUCRU[id].unde)])) }),
  };
}
