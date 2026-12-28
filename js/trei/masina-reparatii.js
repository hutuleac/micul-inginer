// Reparațiile de la „Mașina mea”: pana, motorul încins, bateria, parbrizul și farul. Uneltele sunt prinse de cameră, ca motorul mic, deci stau la fel la orice mașină;
// locurile unde se pun se iau de pe mașină, prin `L.peEcran`. Fiecare pas se face trăgând sau atingând.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, bila, inel, teava, grup, sir } from './unelte.js';
import * as sunet from '../sunet.js';

const PE_UNITATE = 347, Z = 1.6, K = Z / 4; // la 4 metri de cameră, o unitate are 347 de pixeli; uneltele stau mai aproape, dar la fel de mari
const mat = (color, roughness = 0.6, alt) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...alt });
const BURETE = mat('#ffd23e', 1), PORI = mat('#e0a81e', 1), PETIC = mat('#ff8a1f', 0.7), PETIC2 = mat('#ffc48a', 0.8), APA = mat('#7fc4ee', 0.1, { transparent: true, opacity: 0.8 }), ULEI = mat('#d79a1e', 0.15, { transparent: true, opacity: 0.9 }), ARS = mat('#3a3431', 0.4), STICLA_NOUA = mat('#fff3c4', 0.15, { emissive: '#ffd870', emissiveIntensity: 0.55 });
const aproape = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---- uneltele; o unitate = 347 de pixeli ----
const FACE = {
  cui: () => { const g = grup(cilindru(0.017, 0.34, M.crom, [0, 0.17, 0], 'y', 0.017, 12), cilindru(0.06, 0.025, M.crom, [0, 0.345, 0], 'y', 0.06, 20)); g.rotation.z = -0.85; return grup(g); },
  petic: () => grup(cilindru(0.1, 0.03, PETIC, [0, 0, 0], 'z', 0.1, 28), cilindru(0.055, 0.02, PETIC2, [0, 0, 0.012], 'z', 0.055, 24)),
  pompa() {
    const maner = grup(cilindru(0.014, 0.42, M.crom, [0, -0.02, 0], 'y', 0.014, 10), cilindru(0.03, 0.34, M.negru, [0, 0.2, 0], 'x', 0.03, 14));
    const g = grup(cilindru(0.055, 0.46, M.rosu, [0, 0, 0], 'y', 0.055, 24), rotunjit(0.36, 0.04, 0.16, 0.015, M.otelInchis, [0, -0.25, 0]), cilindru(0.065, 0.03, M.crom, [0, 0.235, 0], 'y', 0.065, 24), maner);
    return Object.assign(g, { maner });
  },
  // Cricul în foarfecă și cheia în cruce; `maner` e partea care se apasă, ca la pompă.
  cric() {
    // Originea e la talpă; `inalt` îl ridică până sub prag. Mânerul e în lateral.
    const foarfeca = grup([-1, 1].flatMap((k) => [-1, 1].map((v) => cutie(0.53, 0.035, 0.09, M.otelInchis, [k * 0.065, 0.5 + v * 0.25, 0], [0, 0, k * v * -1.317])))), sus = rotunjit(0.22, 0.05, 0.14, 0.015, M.rosu);
    const maner = grup(cilindru(0.014, 0.24, M.crom, [-0.2, 0.19, 0], 'x', 0.014, 10), cilindru(0.03, 0.14, M.negru, [-0.33, 0.19, 0], 'y', 0.03, 14));
    const g = grup(rotunjit(0.38, 0.045, 0.18, 0.015, M.rosu, [0, 0.022, 0]), foarfeca, sus, maner);
    const inalt = (h) => { foarfeca.scale.y = h; sus.position.y = h; };
    inalt(0.3);
    return Object.assign(g, { maner, inalt });
  },
  cheie() {
    const maner = grup(cilindru(0.022, 0.5, M.crom, [0, 0, 0], 'y', 0.022, 12), cilindru(0.022, 0.5, M.crom, [0, 0, 0], 'x', 0.022, 12), [[0, 0.25], [0, -0.25], [0.25, 0], [-0.25, 0]].map(([x, y]) => cilindru(0.042, 0.08, M.otelInchis, [x, y, 0], 'z', 0.042, 6)));
    return Object.assign(grup(maner), { maner });
  },
  // Tăietura din cauciuc: pânza ruptă se vede deschisă pe negru.
  ruptura: () => grup([[-0.07, 0, 0.7], [-0.022, 0.012, -0.8], [0.028, -0.008, 0.8], [0.075, 0.008, -0.7]].map(([x, y, r]) => cutie(0.07, 0.022, 0.03, PETIC2, [x, y, 0], [0, 0, r]))),
  burete: () => grup(rotunjit(0.36, 0.22, 0.14, 0.05, BURETE), sir(9, (i) => bila(0.018 + 0.008 * (i % 3), PORI, [-0.13 + ((i * 0.618) % 1) * 0.27, -0.07 + ((i * 0.4142) % 1) * 0.15, 0.066], [1, 1, 0.4]))),
  stropitoare: () => grup(cilindru(0.13, 0.24, M.albastru, [0, 0, 0], 'y', 0.115, 28), inel(0.118, 0.012, M.crom, [0, 0.12, 0], [Math.PI / 2, 0, 0]), teava([[-0.1, -0.05, 0], [-0.22, 0.04, 0], [-0.33, 0.17, 0]], 0.024, M.albastru), cilindru(0.05, 0.02, M.crom, [-0.33, 0.17, 0], 'y', 0.05, 20), teava([[0.1, 0.1, 0], [0.25, 0.12, 0], [0.24, -0.06, 0], [0.12, -0.08, 0]], 0.018, M.albastru)),
  bidon: () => grup(rotunjit(0.24, 0.3, 0.12, 0.03, M.negru), rotunjit(0.17, 0.13, 0.13, 0.01, M.galben, [0.01, -0.05, 0]), cilindru(0.03, 0.05, M.galben, [0.01, -0.03, 0.066], 'z', 0.03, 18), teava([[-0.07, 0.13, 0], [-0.16, 0.17, 0], [-0.33, 0.17, 0]], 0.026, M.galben), teava([[0.02, 0.15, 0], [0.09, 0.2, 0], [0.15, 0.12, 0], [0.13, 0, 0]], 0.018, M.negru)),
  capac: () => grup(cilindru(0.085, 0.06, M.portocaliu, [0, 0, 0], 'y', 0.085, 28), sir(12, (i) => cutie(0.018, 0.06, 0.02, M.galben, [0.086 * Math.cos(i * 0.5236), 0, 0.086 * Math.sin(i * 0.5236)], [0, -i * 0.5236, 0])), cutie(0.1, 0.025, 0.03, M.galben, [0, 0.035, 0])),
  becArs: () => grup(bila(0.085, ARS, [0, 0.05, 0], [1, 1.1, 1]), cilindru(0.045, 0.11, M.crom, [0, -0.08, 0], 'y', 0.05, 20), cilindru(0.02, 0.03, M.negru, [0, -0.15, 0])),
  becNou: () => grup(bila(0.085, STICLA_NOUA, [0, 0.05, 0], [1, 1.1, 1]), cilindru(0.045, 0.11, M.crom, [0, -0.08, 0], 'y', 0.05, 20), cilindru(0.02, 0.03, M.negru, [0, -0.15, 0])),
  baterie(plina) {
    const led = mat('#ff2a1c', 0.4, { emissive: '#ff2a1c', emissiveIntensity: 1 }), g = grup(rotunjit(0.7, 0.4, 0.3, 0.03, plina ? M.albastru : M.negru), rotunjit(0.72, 0.07, 0.32, 0.02, M.otelInchis, [0, 0.19, 0]), cilindru(0.045, 0.09, M.rosu, [-0.22, 0.26, 0], 'y', 0.04, 20), cilindru(0.045, 0.09, M.negru, [0.22, 0.26, 0], 'y', 0.04, 20),
      cutie(0.11, 0.03, 0.01, M.alb, [-0.22, 0.07, 0.152]), cutie(0.03, 0.11, 0.01, M.alb, [-0.22, 0.07, 0.152]), cutie(0.11, 0.03, 0.01, M.alb, [0.22, 0.07, 0.152]), rotunjit(0.34, 0.12, 0.02, 0.01, M.lucios, [0, -0.08, 0.15]), sir(plina ? 4 : 1, (i) => cutie(0.055, 0.08, 0.015, led, [-0.12 + i * 0.08, -0.08, 0.16])));
    const verde = () => { led.color.set('#2fe05a'); led.emissive.set('#2fe05a'); };
    if (plina) verde();
    return Object.assign(g, { verde });
  },
  cleste: (m) => grup([-1, 1].map((k) => cutie(0.035, 0.2, 0.05, m, [k * 0.035, 0.05, 0], [0, 0, k * 0.2])), [-1, 1].map((k) => cutie(0.025, 0.08, 0.04, M.crom, [k * 0.03, -0.075, 0], [0, 0, k * -0.35])), bila(0.022, M.crom, [0, 0, 0.03])),
};

export function creeazaAtelierul({ L, masa }) {
  const g = new T.Group();
  masa.add(g);
  const tot = [];
  // O unealtă la (x, y), în pixelii scenei.
  function unealta(o, acasa, { apare = true, z = 0 } = {}) {
    const u = { g: grup(o), o, acasa, x: acasa.x, y: acasa.y, s: apare ? 0.01 : 1, z };
    u.pune = () => { u.g.position.set(((u.x - 566.5) / PE_UNITATE) * K, ((372 - u.y) / PE_UNITATE) * K, -Z + u.z); u.g.scale.setScalar(u.s * K); };
    u.muta = (x, y) => { u.x = x; u.y = y; u.pune(); };
    u.zboara = (la, gata, durata = 0.4) => { gsap.killTweensOf(u, 'x,y'); gsap.to(u, { x: la.x, y: la.y, duration: durata, ease: 'power2.inOut', onUpdate: u.pune, onComplete: gata }); };
    u.dispare = () => gsap.to(u, { s: 0.01, duration: 0.25, onUpdate: u.pune, onComplete() { u.g.visible = false; } });
    u.apare = () => { u.g.visible = true; gsap.to(u, { s: 1, duration: 0.4, ease: 'back.out(1.7)', onUpdate: u.pune }); };
    u.g.traverse((q) => { q.castShadow = q.receiveShadow = false; });
    u.pune();
    g.add(u.g);
    tot.push(u);
    if (apare) u.apare();
    return u;
  }
  // ---- pașii ----
  // Se duce o piesă la locul ei. `la` lipsește: se scoate, adică se trage în lături, spre `spre`. O piesă pusă pe locul alteia: `gresit`.
  function duce(piese, { gresit } = {}) {
    let p = null, dx = 0, dy = 0, x0 = 0, y0 = 0;
    const pas = { gata: false };
    const pune = (q) => {
      p = null; q.pus = true;
      const loc = q.la?.() ?? q.spre;
      q.u.zboara(loc, () => { q.facut?.(); if (!q.la && !q.ramane) q.u.dispare(); if (piese.every((x) => x.pus)) pas.gata = true; }, q.la ? 0.3 : 0.4);
      if (!q.la) q.scos?.();
    };
    const liberele = () => piese.filter((x) => !x.pus);
    return Object.assign(pas, {
      incepe(q) {
        p = liberele().filter((x) => aproape(q, x.u) < 125).sort((a, b) => aproape(q, a.u) - aproape(q, b.u))[0] ?? null;
        if (p) { gsap.killTweensOf(p.u, 'x,y'); dx = p.u.x - q.x; dy = p.u.y - q.y; x0 = p.u.x; y0 = p.u.y; sunet.ia(); }
      },
      misca(q) { if (p) { p.u.muta(q.x + dx, q.y + dy); if (!p.la && Math.hypot(p.u.x - x0, p.u.y - y0) > 80) pune(p); } },
      lasa() {
        if (!p) return;
        const q = p, catre = piese.filter((x) => x.la && !x.pus).sort((a, b) => aproape(q.u, a.la()) - aproape(q.u, b.la()))[0];
        p = null;
        if (q.la && catre && aproape(q.u, catre.la()) < 110) { if (catre === q) { pune(q); return; } gresit?.(catre.la()); }
        q.u.zboara(q.la ? q.u.acasa : { x: x0, y: y0 });
      },
      atinge() { const q = p ?? (liberele().length === 1 ? liberele()[0] : null); if (q) pune(q); },
      singur() { const q = liberele()[0]; if (q) pune(q); },
      cadru() {},
      mana: () => { const q = liberele()[0]; return q ? [{ x: q.u.x, y: q.u.y }, q.la?.() ?? q.spre] : null; },
    });
  }
  // Cât ține degetul, unealta toarnă; o atingere toarnă și ea puțin.
  function toarna(u, la, { secunde, lucru, material, gros = 0.02, jos = () => 60 }) {
    let apasat = false, inca = 0, cat = 0, pleaca = false;
    const suvoi = cilindru(gros, 1, material, [0, 0, 0], 'y', gros * 0.7, 12);
    suvoi.visible = suvoi.castShadow = false; g.add(suvoi);
    const pas = { gata: false }, varf = { x: -0.33 * PE_UNITATE, y: -0.17 * PE_UNITATE }; // unde îi e ciocul
    return Object.assign(pas, {
      incepe(q) { if (pleaca) return; apasat = aproape(q, u) < 150 || aproape(q, la()) < 150; if (apasat) gsap.killTweensOf(u, 'x,y'); },
      misca() {}, lasa() { apasat = false; }, atinge() { if (apasat) inca = 1.1; apasat = false; },
      singur() { inca = secunde + 1; },
      cadru(s, t) {
        if (pas.gata || pleaca) return;
        inca = Math.max(0, inca - s);
        const activ = apasat || inca > 0, c = la(), tel = activ ? { x: c.x - varf.x * 0.8, y: c.y - varf.y - 118 } : u.acasa, k = Math.min(1, s * 9);
        u.muta(u.x + (tel.x - u.x) * k, u.y + (tel.y - u.y) * k);
        const acolo = activ && aproape(u, tel) < 26;
        u.g.rotation.z += ((acolo ? 0.5 : 0) - u.g.rotation.z) * k;
        suvoi.visible = acolo && u.g.rotation.z > 0.3;
        if (suvoi.visible) {
          const r = u.g.rotation.z, x = u.x + (varf.x * Math.cos(r) + varf.y * Math.sin(r)), y = u.y + (varf.y * Math.cos(r) - varf.x * Math.sin(r)), y1 = c.y + jos(), l = Math.max(10, y1 - y);
          suvoi.position.set(((x - 566.5) / PE_UNITATE) * K, ((372 - (y + y1) / 2) / PE_UNITATE) * K, -Z - 0.02); suvoi.scale.set(K * (1 + 0.15 * Math.sin(t * 31)), (l / PE_UNITATE) * K, K);
          cat = Math.min(1, cat + s / secunde);
          sunet.bucla('apa', 0.35);
          lucru(cat, s);
          if (cat >= 1) { pleaca = true; suvoi.visible = false; gsap.to(u.g.rotation, { z: 0, duration: 0.3 }); u.zboara(u.acasa, () => { u.dispare(); pas.gata = true; }); }
        }
      },
      mana: () => [{ x: u.x, y: u.y }, la()],
    });
  }
  // Pompa: fiecare apăsare pe mâner sau fiecare tras în jos umflă puțin.
  // La cheie (`invarte`) fiecare apăsare o rotește, în loc s-o coboare.
  function pompeaza(u, lovituri, umfla, { invarte = false } = {}) {
    let n = 0, sus = null, ocupat = false, singura = 0;
    const pas = { gata: false };
    function loveste() {
      if (ocupat || n >= lovituri) return;
      ocupat = true; n++;
      sunet.pompa();
      const gata = () => { ocupat = false; if (n >= lovituri) pas.gata = true; };
      if (invarte) { gsap.timeline({ onComplete: gata }).to(u.o.maner.rotation, { z: -n * 1.05, duration: 0.3, ease: 'power2.inOut' }).call(() => umfla(n / lovituri)).to({}, { duration: 0.1 }); return; }
      gsap.timeline({ onComplete: gata }).to(u.o.maner.position, { y: -0.17, duration: 0.16, ease: 'power2.in' }).call(() => umfla(n / lovituri)).to(u.o.maner.position, { y: 0, duration: 0.24, ease: 'power1.out' });
    }
    return Object.assign(pas, {
      incepe(q) { sus = null; if (aproape(q, u) < 190) { sus = q.y; loveste(); } },
      misca(q) { if (sus === null) return; if (q.y < sus) sus = q.y; else if (q.y > sus + 38) { sus = q.y; loveste(); } },
      lasa() {}, atinge() {}, singur() { singura = 1; },
      cadru() { if (singura) loveste(); },
      mana: () => [{ x: u.x, y: u.y - 80 }, { x: u.x, y: u.y - 10 }],
    });
  }
  // Buretele curăță petele pe unde trece; o atingere îl plimbă singur o dată peste tot.
  function freaca(u, pete, curata) {
    let tine = false, dx = 0, dy = 0, ux = 0, uy = 0, plimba = null, spala = 0;
    const pas = { gata: false };
    function trece(x, y) {
      const drum = Math.hypot(x - ux, y - uy);
      ux = x; uy = y;
      u.muta(x, y);
      if (!drum) return;
      let atinse = 0;
      for (const p of pete()) if (p.cat > 0 && aproape(p, u) < 78) { curata(p, drum / 85); atinse++; }
      if (atinse) spala = 0.2;
    }
    function singur() {
      if (plimba) return;
      tine = false;
      const l = pete(), x0 = Math.min(...l.map((p) => p.x)), x1 = Math.max(...l.map((p) => p.x)), y0 = Math.min(...l.map((p) => p.y)), y1 = Math.max(...l.map((p) => p.y)), k = { u: 0 };
      ux = u.x; uy = u.y;
      plimba = gsap.to(k, { u: 1, duration: 1.8, ease: 'none', onUpdate() { const r = k.u * 5, i = Math.min(4, Math.floor(r)), f = r - i; trece(x0 + (x1 - x0) * (i % 2 ? 1 - f : f), y0 + (y1 - y0) * (r / 5)); }, onComplete() { plimba = null; u.zboara(u.acasa); } });
    }
    return Object.assign(pas, {
      incepe(q) { if (plimba) return; tine = aproape(q, u) < 140 || pete().some((p) => aproape(p, q) < 90); if (tine) { gsap.killTweensOf(u, 'x,y'); const lipit = aproape(q, u) < 140; dx = lipit ? u.x - q.x : 0; dy = lipit ? u.y - q.y : 0; ux = u.x; uy = u.y; } },
      misca(q) { if (tine && !plimba) trece(q.x + dx, q.y + dy); },
      lasa() { tine = false; }, atinge() { if (tine) singur(); }, singur,
      cadru(s) {
        if (spala > 0) { spala -= s; sunet.bucla('apa', 0.12); }
        const l = pete();
        if (!pas.gata && l.filter((p) => p.cat > 0).length <= l.length * 0.08) { l.forEach((p) => curata(p, 9)); plimba?.kill(); plimba = null; pas.gata = true; u.zboara(u.acasa, u.dispare); }
      },
      opreste() { plimba?.kill(); },
      mana: () => { const l = pete().filter((p) => p.cat > 0), p = l[Math.floor(l.length / 2)]; return p ? [{ x: u.x, y: u.y }, p] : null; },
    });
  }
  // Un cablu care urmează două capete.
  function cablu(m, a, b, lasat = 70) {
    const o = new T.Mesh(new T.BufferGeometry(), m);
    let urma = '';
    o.frustumCulled = false; g.add(o); cabluri.push(o);
    const v = (p, z = -0.03) => new T.Vector3(((p.x - 566.5) / PE_UNITATE) * K, ((372 - p.y) / PE_UNITATE) * K, -Z + z);
    return { o, cadru() {
      const p = a(), q = b(), acum = [p.x, p.y, q.x, q.y].map(Math.round).join();
      if (acum === urma) return;
      urma = acum;
      o.geometry.dispose();
      o.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([v(p), v({ x: p.x * 0.7 + q.x * 0.3, y: Math.max(p.y, q.y) * 0.5 + (p.y + q.y) / 4 + lasat }), v({ x: p.x * 0.3 + q.x * 0.7, y: Math.max(p.y, q.y) * 0.5 + (p.y + q.y) / 4 + lasat * 0.8 }), v(q)]), 22, 0.017 * K, 8);
    } };
  }
  let pasi = [], i = 0, terminat = null;
  const cadre = [], cabluri = [];
  const acum = () => pasi[i];
  return {
    unealta, duce, toarna, pompeaza, freaca, cablu, FACE, APA, ULEI,
    // `lista`: funcții, câte una pe pas; fiecare își scoate uneltele abia când îi vine rândul.
    porneste(lista, gata) { pasi = lista; i = 0; terminat = gata; pasi[0] = pasi[0](); },
    adauga(f) { cadre.push(f); },
    incepe: (q) => acum()?.incepe?.(q), misca: (q) => acum()?.misca?.(q), lasa: () => acum()?.lasa?.(), atinge: () => acum()?.atinge?.(), singur: () => { acum()?.lasa?.(); acum()?.singur?.(); },
    mana: () => acum()?.mana?.() ?? null,
    get pas() { return i; }, get lucreaza() { return i < pasi.length; },
    cadru(s, t) {
      cadre.forEach((f) => f(s, t));
      const p = acum();
      if (!p) return;
      p.cadru(s, t);
      if (!p.gata) return;
      i++;
      if (i < pasi.length) pasi[i] = pasi[i](); else terminat();
    },
    ascunde() { const u = tot[tot.length - 1]; u.g.visible = false; },
    pleaca() { cabluri.forEach((o) => { o.visible = false; }); tot.forEach((u) => { if (u.g.visible) u.dispare(); }); },
    scoate() { pasi.forEach((p) => p.opreste?.()); tot.forEach((u) => { gsap.killTweensOf(u); if (u.o.maner) gsap.killTweensOf([u.o.maner.position, u.o.maner.rotation]); gsap.killTweensOf(u.g.rotation); }); g.traverse((o) => o.geometry?.dispose()); masa.remove(g); pasi = []; },
  };
}

// Roata din față, dinspre noi: axul coboară, iar cauciucul, turtit de drum, se umflă în lături.
export function roataMoale(roata) {
  const y0 = roata.position.y, c = new T.Box3().setFromObject(roata), lat = (c.max.z - c.min.z) / 2, umflatura = corp(new T.SphereGeometry(1, 20, 12), M.cauciuc, [roata.position.x, 0.045, roata.position.z]);
  umflatura.scale.set(0.19, 0.04, lat * 1.05);
  roata.parent.add(umflatura);
  let petic = null;
  const r = {
    nod: roata, raza: roata.userData.roata, lateral: c.max.z - roata.getWorldPosition(new T.Vector3()).z + roata.position.z,
    pune(cat) { roata.position.y = y0 - 0.055 * cat; umflatura.visible = cat > 0.05; umflatura.scale.y = 0.04 * cat; umflatura.position.y = 0.03 * cat; },
    // Peticul și tăietura rămân pe roată și se învârt cu ea; `loc` e în lume, și pe banda stângă.
    lipeste(loc) { petic = FACE.petic(); petic.scale.setScalar(0.62); petic.position.copy(roata.parent.worldToLocal(loc.clone())); roata.parent.add(petic); roata.attach(petic); },
    taie(loc) { petic = FACE.ruptura(); petic.position.copy(roata.parent.worldToLocal(loc.clone())); roata.parent.add(petic); roata.attach(petic); },
    scoate() { r.pune(0); umflatura.removeFromParent(); },
    curata() { r.scoate(); petic?.removeFromParent(); roata.visible = true; },
  };
  return r;
}

// Copia roții, ca unealtă: cu geometria ei (`scoate` o eliberează), întoarsă cum se vede acum și cu raza de `raza` pixeli.
export function roataUnealta(roata, ochi, raza) {
  const c = roata.clone(true);
  c.traverse((o) => { if (o.geometry) o.geometry = o.geometry.clone(); });
  c.visible = true;
  c.position.set(0, 0, 0);
  c.quaternion.copy(ochi.quaternion).invert().multiply(roata.getWorldQuaternion(ochi.quaternion.clone()));
  roata.getWorldScale(c.scale);
  c.position.sub(new T.Box3().setFromObject(c).getCenter(new T.Vector3()));
  const g = grup(c);
  g.scale.setScalar(raza / PE_UNITATE / roata.userData.roata);
  return g;
}
