// Runda 6: penele murdare se spală cu apă și săpun, apoi aerul cald le usucă și le umflă. Totul se vede prin geamul rotund.
import { S, T, grup, cutie, cilindru, prinde, topeste, sir } from './santier.js';
import { M, rotunjit, corp, bila, inel, teava, strunjit, profil } from './unelte.js';
import { H, tubClar } from './fabrica-hala.js';
import { roi } from './fabrica-puf.js';
import { pupitru } from './fabrica-receptia.js';
import { gasca } from './fabrica-gasca.js';
import { banc, insira } from './bloc-banc.js';
import { DE_SPALAT, spala, TURE, TURA_ATINSA, USCAT, USCAT_ATINS } from '../fabrica.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana, arataRotire } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), R = 0.92, Y = 1.75, Z = -1.3, XS = -1.9, XU = 1.9, FATA = 1.5;
const VEDE = [[-0.85, 3.2, 8.9], [-0.85, 1.95, -0.6]], VEDE_SPALA = [[XS + 0.15, 2.3, 4.6], [XS + 0.15, 1.72, Z]], VEDE_USCA = [[XU - 0.25, 2.3, 5.4], [XU - 0.25, 1.75, Z]];
const inox = new T.MeshStandardMaterial({ color: '#9aa5a8', roughness: 0.4, metalness: 0.55, side: 1 }), gaura = new T.MeshStandardMaterial({ color: '#39464a', roughness: 0.8 });
const geam = new T.MeshStandardMaterial({ color: '#cfeaf2', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false });
const CULORI = { sapun: '#62bdf0', vopsea: '#8a3fd0', namol: '#7a5230' }, MURDAR = new T.Color('#9a8058'), CURAT = new T.Color('#ffffff'), APA_MURDARA = new T.Color('#94703a');

// O mașină cu geam rotund: cutie verde, toba de tablă găurită care se învârte, cu palete. `cald`: în spate are rezistențele uscătorului.
function masina(x, cald) {
  const l = 2.5, h = 2.9, a = 1.5, z0 = a / 2;
  const fata = profil((s) => {
    s.moveTo(-l / 2, -Y + 0.15); s.lineTo(l / 2, -Y + 0.15); s.lineTo(l / 2, h - Y); s.lineTo(-l / 2, h - Y); s.closePath();
    const g = new T.Shape(); g.absarc(0, 0, R + 0.02, 0, Math.PI * 2, true); s.holes.push(g);
  }, 0.1, H.verde, 0.01, 1);
  fata.position.set(0, 0, z0);
  const cutia = topeste(grup(fata, [-1, 1].map((k) => cutie(0.1, h - 0.15, a, H.verde, [k * (l / 2 - 0.05), h / 2 + 0.075 - Y, 0])), cutie(l, 0.1, a + 0.06, H.verdeInchis, [0, h - Y, 0]), cutie(l, h - 0.2, 0.08, H.verdeInchis, [0, h / 2 - Y, -z0]), cutie(l + 0.1, 0.16, a + 0.1, H.stalp, [0, 0.08 - Y, 0]),
    inel(R + 0.06, 0.075, M.prelucrat, [0, 0, z0 + 0.06]), sir(12, (i) => cilindru(0.03, 0.05, M.crom, [Math.cos(i * 0.5236 + 0.26) * (R + 0.06), Math.sin(i * 0.5236 + 0.26) * (R + 0.06), z0 + 0.13], 'z', 0.03, 8)),
    [[0, 1], [1, 1], [2, 1]].map(([i]) => cilindru(0.05, 0.03, [S.rosu, H.stalp, M.vopseaVerde][i], [l / 2 - 0.5 + i * 0.16, h - Y - 0.16, z0 + 0.06], 'z', 0.05, 14))));
  const tub = corp(new T.CylinderGeometry(R, R, a - 0.2, 48, 1, true).rotateX(Math.PI / 2), inox), fund = corp(new T.CircleGeometry(R, 48), cald ? H.intuneric : gaura, [0, 0, -z0 + 0.12]);
  const toba = grup(tub, fund, topeste(grup(sir(3, (i) => { const u = i * 2.0944; return rotunjit(0.1, 0.2, a - 0.3, 0.03, M.prelucrat, [Math.cos(u) * (R - 0.09), Math.sin(u) * (R - 0.09), 0], [0, 0, u + Math.PI / 2]); }), [0.35, 0.62].map((r, k) => sir(k ? 14 : 8, (i) => cilindru(0.035, 0.02, H.tabla, [Math.cos(i * 6.2832 / (k ? 14 : 8)) * r, Math.sin(i * 6.2832 / (k ? 14 : 8)) * r, -z0 + 0.13], 'z', 0.035, 8))))));
  const foc = new T.MeshStandardMaterial({ color: '#6b2a18', roughness: 0.5, emissive: '#ff4a10', emissiveIntensity: 0 });
  const rez = cald ? grup([0.28, 0.5, 0.72].map((r) => inel(r, 0.03, foc, [0, 0, -z0 + 0.2]))) : new T.Group();
  const sticla = corp(new T.CircleGeometry(R, 48), geam, [0, 0, z0 + 0.03]); sticla.castShadow = false; sticla.renderOrder = 6; sticla.raycast = () => {};
  const luciu = topeste(grup(teava([[-0.68, 0.2, 0], [-0.52, 0.5, 0], [-0.22, 0.7, 0]], 0.022, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 }), 16, 6))); luciu.position.z = z0 + 0.06; luciu.traverse((o) => { o.renderOrder = 7; o.castShadow = false; });
  const o = grup(cutia, toba, rez, sticla, luciu); o.position.set(x, Y, Z);
  return Object.assign(o, { toba, foc });
}
// Apa din tobă, văzută din față: un segment de cerc, cu fața de sus. `pune(nivel, unghi)`: 0 = goală, 1 = pe jumătate.
function apa() {
  const n = 36, loc = new Float32Array((n + 1 + 4) * 3), idx = [], m = new T.MeshStandardMaterial({ color: CULORI.sapun, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.5, depthWrite: false, side: 2, emissive: '#0c3550', emissiveIntensity: 0.25 });
  for (let i = 1; i < n; i++) idx.push(0, i, i + 1);
  idx.push(n + 1, n + 2, n + 3, n + 1, n + 3, n + 4);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(loc, 3)); g.setIndex(idx);
  const o = corp(g, m); o.castShadow = false; o.renderOrder = 5; o.frustumCulled = false; o.raycast = () => {};
  return Object.assign(o, { nivel: 0, sus: -R, pune(k, u) {
    o.nivel = k; o.visible = k > 0.01; if (!o.visible) { o.sus = -R; return; }
    const r = R - 0.01, h = -r + k * r * 1.02, b = Math.asin(Math.max(-1, h / r)), a0 = Math.PI - b, a1 = 2 * Math.PI + b, c = Math.cos(u), s = Math.sin(u); o.sus = h;
    const scrie = (i, x, y, z) => loc.set([x * c - y * s, x * s + y * c, z], i * 3), q = Math.sqrt(Math.max(0, r * r - h * h));
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; scrie(i, Math.cos(a) * r, Math.sin(a) * r, 0.68); }
    scrie(n + 1, -q, h, 0.68); scrie(n + 2, q, h, 0.68); scrie(n + 3, q, h, -0.6); scrie(n + 4, -q, h, -0.6);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  } });
}
// Multe boabe mici la fel: spumă sau murdărie.
function boabe(unde, cate, raza, m) {
  const o = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), m, cate), q = new T.Matrix4(), lista = sir(cate, (i) => ({ r: (i * 0.618) % 1, q: (i * 0.377) % 1, u: i * 2.4, m: raza * (0.5 + ((i * 0.731) % 1)) }));
  o.frustumCulled = false; o.castShadow = false; o.raycast = () => {}; unde.add(o);
  return { o, pune(f) { lista.forEach((p, i) => { const [x, y, z, k] = f(p, i); o.setMatrixAt(i, q.makeScale(p.m * k, p.m * k, p.m * k).setPosition(x, y, z)); }); o.instanceMatrix.needsUpdate = true; } };
}
// Pâlnia de deasupra mașinii, pe unde se toarnă.
const palnia = (x) => strunjit([[0.16, 0], [0.17, 0.16], [0.42, 0.42], [0.45, 0.46], [0.43, 0.46], [0.2, 0.2]], H.stalp, [x, Y + 1.18, Z + 0.3], 'y', 30);

// ---- ce se alege ---- Săpunul cu spuma lui, găleata cu vopsea, găleata cu nămol.
function galeata(m, plin) { return topeste(grup(strunjit([[0.01, 0], [0.24, 0], [0.33, 0.5], [0.35, 0.52], [0.32, 0.52], [0.24, 0.04]], m, [0, 0, 0], 'y', 30), cilindru(0.31, 0.03, plin, [0, 0.45, 0], 'y', 0.31, 30), teava([[-0.33, 0.5, 0], [-0.28, 0.78, 0], [0, 0.9, 0], [0.28, 0.78, 0], [0.33, 0.5, 0]], 0.016, M.crom, 24, 8))); }
const mov = new T.MeshStandardMaterial({ color: CULORI.vopsea, roughness: 0.25 }), namol = new T.MeshStandardMaterial({ color: '#5f3f24', roughness: 0.95 }), roz = new T.MeshStandardMaterial({ color: '#ff9dbb', roughness: 0.35 }), spuma = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, transparent: true, opacity: 0.88, emissive: '#dff3ff', emissiveIntensity: 0.25 });
const FACE = {
  sapun: () => topeste(grup(rotunjit(0.78, 0.3, 0.5, 0.13, roz, [0, 0.17, 0]), rotunjit(0.44, 0.03, 0.24, 0.014, new T.MeshStandardMaterial({ color: '#ffc4d6', roughness: 0.4 }), [0, 0.32, 0]), [[-0.28, 0.36, 0.1, 0.13], [-0.1, 0.4, -0.08, 0.16], [0.14, 0.38, 0.06, 0.12], [0.29, 0.34, -0.06, 0.1], [0.02, 0.52, 0.02, 0.09], [-0.34, 0.2, 0.2, 0.09], [0.36, 0.16, 0.18, 0.11]].map(([x, y, z, r]) => bila(r, spuma, [x, y, z])))),
  vopsea: () => { const g = galeata(M.alb, mov); g.add(topeste(grup(inel(0.335, 0.03, mov, [0, 0.5, 0], [Math.PI / 2, 0, 0]), [[-0.5, 0.2], [-0.1, 0.32], [0.42, 0.14]].map(([u, h]) => [cilindru(0.035, h, mov, [Math.sin(u) * (0.335 - h * 0.08), 0.5 - h / 2, Math.cos(u) * (0.335 - h * 0.08)], 'y', 0.04, 12), bila(0.05, mov, [Math.sin(u) * (0.335 - h * 0.16), 0.5 - h, Math.cos(u) * (0.335 - h * 0.16)])])))); return g; },
  namol: () => { const g = galeata(H.lemn, namol); g.add(topeste(grup([[-0.12, 0.47, 0.05, 0.14], [0.1, 0.48, -0.06, 0.15], [0.03, 0.5, 0.12, 0.1]].map(([x, y, z, r]) => bila(r, namol, [x, y, z])), cilindru(0.012, 0.3, S.frunza, [0.1, 0.65, 0], 'y', 0.006, 6)))); return g; },
};

export function spalatul(A) {
  const { scena, L, bucati } = A, MS = masina(XS, false), MU = masina(XU, true), P = pupitru(), gazda = gasca(), W = {};
  const trece = tubClar([[XS + 0.5, Y + 1.15, Z], [XS + 0.6, Y + 1.85, Z], [XS + 1.3, Y + 2.1, Z], [XU - 1.3, Y + 2.1, Z], [XU - 0.3, Y + 1.85, Z], [XU - 0.1, Y + 1.15, Z]], 0.2);
  P.position.set(XU - 1.75, 1.02, Z + 1.25); gazda.position.set(-4.1, 0, Z + 0.5); gazda.rotation.y = 0.55;
  const raftul = topeste(grup(rotunjit(3.9, 0.1, 0.95, 0.04, H.lemn, [XS + 0.2, 0.6, FATA]), [-1.7, 1.7].map((k) => cutie(0.1, 0.56, 0.7, H.verde, [XS + 0.2 + k, 0.28, FATA]))));
  scena.add(MS, MU, palnia(XS - 0.55), trece, P, gazda, raftul);
  L.lumineaza(0); A.priveste(...VEDE);
  const AP = apa(); MS.add(AP); AP.pune(0, 0);
  const SP = boabe(MS, 46, 0.1, spuma), MD = boabe(MS, 40, 0.03, new T.MeshStandardMaterial({ color: '#4d3520', roughness: 1 })); SP.o.renderOrder = 5;

  // Penele: materialele lor sunt copii, ca murdăria să nu rămână pe cele din rundele următoare.
  const pana = roi(scena, 'pana', 64, 0.3), puf = roi(scena, 'puf', 56, 0.26), toate = [...pana.lista, ...puf.lista], culoare = MURDAR.clone();
  for (const r of [pana, puf]) { const v = r.material, m = v.clone(); m.onBeforeCompile = v.onBeforeCompile; m.customProgramCacheKey = v.customProgramCacheKey; m.emissiveIntensity = 0.05; r.material = m; }
  toate.forEach((p, i) => Object.assign(p, { viu: true, m0: p.m, u: i * 2.39996, q: Math.sqrt(((i * 0.618) % 1)), z: 0, za: ((i * 0.377) % 1 - 0.5) * 0.9, sare: (i % 17) / 17 }));
  // Starea: cât de ude, unde sunt (0 = spălare, 1 = uscător), cât s-a învârtit toba, cât de uscate.
  let unghi = 0, vit = 0, k = 0, uscat = 0, mutat = 0, murdar = 1, cald = 0, amesteca1 = 0, tras = null, auto = 0, tine = false, inca = 0, singur = false, legan = 0;
  const culoareApa = new T.Color(CULORI.sapun), v = V(0, 0, 0), tinta = new T.Color(), cale = trece.cale;
  const vopseste = () => { pana.material.color.copy(culoare); puf.material.color.copy(culoare); };
  vopseste();

  const cadru = (s, timp) => {
    legan += s;
    MS.toba.rotation.z = unghi; vit *= Math.exp(-s * 2.2);
    const plutesc = AP.nivel, sus = AP.sus, aer = cald;
    AP.pune(AP.nivel, 0.05 * Math.sin(legan * 2.1) * (1 + Math.min(3, Math.abs(vit))) * Math.min(1, plutesc * 3));
    AP.material.color.copy(culoareApa); vopseste();
    SP.pune((p, i) => { const on = W.spuma ?? 0, arata = Math.max(0, Math.min(1, on * 1.6 - p.r * 0.6)), q = Math.sqrt(Math.max(0, R * R - sus * sus)) * 0.9; return [(p.q * 2 - 1) * q, Math.max(-R, sus) + 0.05 + p.r * 0.16 * on + 0.02 * Math.sin(legan * 3 + i), 0.55 - p.r * 0.7, arata * (plutesc > 0.02 ? 1 : 0)]; });
    MD.pune((p) => { const r = R * (0.25 + 0.68 * p.r), u = p.u + unghi * 0.7 + legan * 0.2, y = Math.sin(u) * r; return [Math.cos(u) * r, plutesc > 0.1 ? Math.min(y, sus) : -Math.sqrt(Math.max(0.01, R * R - (Math.cos(u) * r) ** 2)) + 0.06, 0.4 - p.q * 0.5, Math.max(0, Math.min(1, murdar * 1.5 - p.q * 0.5))]; });
    toate.forEach((p, i) => {
      const t = Math.max(0, Math.min(1, mutat * 1.7 - p.sare * 0.7)), r = p.q * (R - 0.16);
      // grămada de pe fundul tobei
      const gx = Math.cos(p.u) * p.q * 0.68, fund = -Math.sqrt(Math.max(0, (R - 0.08) ** 2 - gx * gx)), gros = (0.16 + 0.34 * ((i * 0.271) % 1)) * (0.75 + 0.5 * uscat);
      let x = gx, y = fund + gros * (1 - Math.abs(gx) * 0.8), z = p.za;
      if (t <= 0) {
        // în apă plutesc și se învârt odată cu toba
        if (plutesc > 0.05) { const u = p.u + unghi * (0.55 + 0.4 * p.r), ax = Math.cos(u) * r, ay = Math.sin(u) * r, w = Math.min(1, plutesc * 1.6), sub = Math.min(ay * 0.62 - 0.14, sus - 0.02); x += (ax - x) * w; y += (Math.max(sub, -Math.sqrt(Math.max(0, (R - 0.1) ** 2 - ax * ax))) - y) * w; }
        p.x = XS + x; p.y = Y + y; p.z = Z + z;
      } else if (t < 1) {
        const q = t < 0.2 ? 0 : t > 0.8 ? 1 : (t - 0.2) / 0.6; cale.getPointAt(q, v);
        if (t < 0.2) { const f = t / 0.2; p.x = XS + x + (v.x - XS - x) * f; p.y = Y + y + (v.y - Y - y) * f; p.z = Z + z * (1 - f); }
        else if (t > 0.8) { const f = (t - 0.8) / 0.2; p.x = v.x + (XU + x - v.x) * f; p.y = v.y + (Y + y - v.y) * f; p.z = Z + z * f; }
        else { p.x = v.x + Math.sin(p.u + q * 9) * 0.07; p.y = v.y + Math.cos(p.u * 2 + q * 7) * 0.07; p.z = v.z + Math.sin(p.u * 3) * 0.07; }
      } else {
        // aerul cald le ridică: cu cât sunt mai uscate, cu atât zboară mai sus
        const f = aer * Math.max(0, Math.min(1, uscat * 1.5 - p.sare * 0.5)), u = p.u + timp * (1.6 + p.r * 1.5), rr = r * (0.75 + 0.25 * Math.sin(timp * 2.3 + p.u)), ax = Math.cos(u) * rr, ay = Math.sin(u) * rr, salt = aer * (1 - f) * 0.1 * Math.abs(Math.sin(timp * 7 + p.u));
        p.x = XU + x + (ax - x) * f; p.y = Y + y + salt + (ay - y) * f; p.z = Z + z;
      }
      const misc = Math.abs(vit) * 0.8 + aer * 2.6 + (t > 0 && t < 1 ? 3 : 0);
      p.a += s * misc; p.c += s * misc * (0.7 + p.r);
      p.m = p.m0 * (0.62 + 0.5 * uscat + (plutesc > 0.05 ? 0.12 : 0)) * (i < 64 ? 1 : 0.55 + 0.75 * uscat) * (t > 0 && t < 1 ? 0.75 : 1);
    });
    pana.cadru(); puf.cadru();
    MU.foc.emissiveIntensity += ((aer > 0.05 ? 1.9 : 0) - MU.foc.emissiveIntensity) * Math.min(1, s * 3);
    MU.toba.rotation.z += aer * s * 1.5;
  };

  // ---- cu ce le spălăm? ----
  const alege = (gata) => {
    const B = banc(A, { tavan: 3.4, sus: 1, perete: -0.6, aproape: 260, rezerva: 130 });
    const loc = B.loc(0.95, 0.7, 0.95, XS - 0.55, Y + 1.8, Z + 0.3, { fel: 'palnie' });
    const piese = amesteca(DE_SPALAT).map((fel, i) => Object.assign(B.vino(grup(FACE[fel](), prinde(1.15, 1.05, 0.9, [0, 0.35, 0])), XS + 0.2 + (i - 1) * 1.25, 0.66, FATA, i), { fel }));
    const cere = () => { loc.visible = true; A.cere('sapun', 'fabrica-sapun'); };
    const umple = (fel, plin, durata) => gsap.to(AP, { nivel: plin, duration: durata, ease: 'sine.inOut', onStart: () => culoareApa.set(CULORI[fel]), onUpdate: () => sunet.bucla('apa', 0.7) });
    B.seteaza(piese, [loc], (p) => {
      A.sta(); loc.visible = false;
      B.du(p, { x: XS - 0.35, y: Y + 1.95, z: Z + 0.35 }, () => {
        gsap.to(p.rotation, { z: 1.9, duration: 0.35 }); gsap.to(p.scale, { x: 0.7, y: 0.7, z: 0.7, duration: 0.35 }); sunet.pleosc();
        if (spala(p.fel)) {
          p.pus = true;
          gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.35, onComplete: () => A.sterge(p) });
          piese.filter((o) => o !== p).forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }));
          A.sterge(loc); gsap.to(raftul.position, { y: -1.2, duration: 0.6, delay: 0.4, onComplete: () => { raftul.visible = false; } });
          A.priveste(...VEDE_SPALA, 1.4); umple('sapun', 0.95, 1.5);
          W.spuma = 0; gsap.to(W, { spuma: 0.45, duration: 1.5, delay: 0.5 }); bucati.scantei(V(XS - 0.55, Y + 1.7, Z + 0.3));
          gsap.delayedCall(2, gata); return;
        }
        // Apa se colorează, toba se învârte, iar penele ies mov sau maro. Apoi se clătesc.
        const tl = gsap.timeline();
        tl.add(umple(p.fel, 0.95, 0.9)).call(() => { gsap.to(p.rotation, { z: 0, duration: 0.3 }); })
          .to({ u: 0 }, { u: 9, duration: 1.3, ease: 'sine.inOut', onUpdate() { const q = this.targets()[0].u; vit = 4; unghi += q - amesteca1; amesteca1 = q; sunet.bucla('spalat', 0.8); tinta.set(CULORI[p.fel]); culoare.copy(MURDAR).lerp(tinta, this.ratio); }, onComplete: () => { amesteca1 = 0; } })
          .call(() => { sunet.boing(); A.voce.spune('fabrica-colorate', false); }).to(AP, { nivel: 0, duration: 0.5 })
          .call(() => { sunet.hihi(); gazda.saluta(); gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.3 }); B.du(p, p.acasa, null, 0.5); })
          .add(umple('sapun', 0.7, 0.5), '+=0.9').to({ u: 0 }, { u: 1, duration: 0.5, onUpdate() { culoare.set(CULORI[p.fel]).lerp(MURDAR, this.ratio); } }).to(AP, { nivel: 0, duration: 0.4 }).call(cere);
      }, 0.6);
    });
    gsap.delayedCall(1, cere);
    return { cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => arataMana(L.peEcran(B.libere()[Math.floor(Math.random() * 3)] ?? B.libere()[0]), L.peEcran(loc)), pas: () => B.pune(piese.find((p) => spala(p.fel)), loc), proba: () => ({ ...B.proba(), bun: 'sapun' }) };
  };

  // ---- toba: degetul o învârte, în orice parte ----
  const invarte = (gata) => {
    const centru = () => L.peEcran(MS), unghiul = (e) => { const p = punctSvg(A.svg, e.clientX, e.clientY), c = centru(); return Math.hypot(p.x - c.x, p.y - c.y) < 25 ? null : Math.atan2(c.y - p.y, p.x - c.x); };
    let facut = 0, gatat = false;
    const roteste = (d) => {
      if (gatat) return;
      unghi += d; vit = Math.max(-9, Math.min(9, vit + d * 3)); facut += Math.abs(d); k = Math.min(1, facut / TURE);
      // Întâi murdăria trece în apă, apoi spuma o acoperă.
      murdar = 1 - k; culoare.copy(MURDAR).lerp(CURAT, k); culoareApa.set(CULORI.sapun).lerp(APA_MURDARA, Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.62) * 0.8); W.spuma = 0.45 + 0.55 * k;
      if (k < 1) return;
      gatat = true; tras = null; auto = 0; A.sta(); A.bine(V(XS, Y, Z + 1));
      gsap.timeline().to(AP, { nivel: 0, duration: 1, delay: 0.3, ease: 'sine.in', onUpdate: () => sunet.bucla('apa', 0.5) }).to(W, { spuma: 0, duration: 0.8 }, 0.5).call(() => { gata(); });
    };
    gsap.delayedCall(0.2, () => A.cere('invarte', 'fabrica-invarte'));
    return {
      cadru(s) { if (auto > 0) { const d = Math.min(auto, s * 9); auto -= d; roteste(-d); } if (Math.abs(vit) > 0.3) sunet.bucla('spalat', Math.min(1, Math.abs(vit) / 7)); },
      jos(e) { if (A.stare === 'invarte') { auto = 0; tras = { u: unghiul(e), tot: 0 }; } },
      misca(e) { if (!tras || A.stare !== 'invarte') return; const u = unghiul(e); if (u !== null && tras.u !== null) { const d = Math.atan2(Math.sin(u - tras.u), Math.cos(u - tras.u)); tras.tot += Math.abs(d); roteste(d); } if (tras && u !== null) tras.u = u; },
      sus(e) { const t = tras; tras = null; if (t && t.tot < 0.15 && e.type !== 'pointercancel' && A.stare === 'invarte') auto = TURA_ATINSA; },
      arata: () => { const c = centru(), m = L.peEcran(V(XS + R * 0.7, Y, Z + 0.75)); arataRotire(c, m.x - c.x); }, pas() { auto = TURE; },
      proba: () => ({ k, centru: centru(), raza: L.peEcran(V(XS + R * 0.7, Y, Z + 0.75)) }),
    };
  };

  // ---- uscatul: cât ține degetul, suflă aer cald ----
  const usuca = (gata) => {
    A.priveste(...VEDE_USCA, 2);
    gsap.to({ u: 0 }, { u: 1, duration: 2.2, delay: 0.2, ease: 'none', onUpdate() { mutat = this.targets()[0].u; sunet.bucla('suflanta', 0.7); } });
    gsap.delayedCall(2.5, () => A.cere('usuca', 'fabrica-usuca'));
    let gatat = false;
    return {
      cadru(s) {
        inca = Math.max(0, inca - s);
        const merge = gatat || (A.stare === 'usuca' && (tine || singur || inca > 0));
        P.apasa(merge && !gatat); cald += ((merge ? 1 : 0) - cald) * Math.min(1, s * 3.5);
        if (merge) sunet.bucla('uscator', 0.4 + 0.6 * uscat);
        if (!merge || gatat) return;
        uscat = Math.min(1, uscat + s / USCAT);
        pana.material.emissiveIntensity = puf.material.emissiveIntensity = 0.05 + 0.11 * uscat;
        if (uscat < 1) return;
        gatat = true; A.sta(); tine = singur = false; A.bine(V(XU, Y, Z + 1)); gsap.delayedCall(0.6, gata);
      },
      jos() { if (A.stare === 'usuca') { tine = true; singur = false; } }, misca() {},
      sus(e) { if (tine && e.type !== 'pointercancel') inca = USCAT_ATINS; tine = false; },
      arata: () => arataMana(L.peEcran(P)), pas() { singur = true; }, proba: () => ({ k: uscat, buton: L.peEcran(P) }),
    };
  };
  const J = insira(A, [alege, invarte, usuca], () => { gazda.position.set(XU + 2, 0, Z + 0.9); gazda.rotation.y = -0.5; gazda.sare(2); A.bravo('fabrica-curate', 2.9); });
  return { ...J, cadru(s, t) { J.cadru(s, t); cadru(s, t); } };
}
