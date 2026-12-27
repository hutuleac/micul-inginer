// Drumul din „Mașina mea”: asfaltul, iarba, gardul și copacii, așezate la fiecare cadru pe forma dată de `creeazaCalea` (js/masina.js). Mașina stă la x = 0, iar lumea se mișcă în jurul ei.
import * as T from '../../lib/three.min.js';
import { cutie, grup, plasa, sir, topeste } from './unelte.js';
import { F, plan, copac } from './pista.js';

const MIJLOC = -2, PAS = 5, REPETA = 60; // mijlocul drumului (z), distanța dintre stâlpi, la câți metri se repetă copacii
// Unde se calculează fâșiile: des lângă mașină, rar în depărtare.
const XS = [...sir(14, (i) => -90 + i * 5), ...sir(75, (i) => -20 + i * 1.2), ...sir(33, (i) => 70 + i * 4)];

// O fâșie de-a lungul drumului, cu punctele la `z` metri de banda din dreapta. `dreapta`: marginile stau perpendicular pe drum (asfaltul); altfel, doar mutate (iarba, foarte lată).
function fasie(z, sus, m, dreapta) {
  const g = new T.BufferGeometry(), n = XS.length * z.length, p = new Float32Array(n * 3), nor = new Float32Array(n * 3).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0));
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(plasa(XS.length, z.length));
  const o = new T.Mesh(g, m);
  o.receiveShadow = true; o.frustumCulled = false;
  return { o, pune(cai, rau) {
    cai.forEach((c, i) => z.forEach((q, j) => {
      const k = (i * z.length + j) * 3, d = q - MIJLOC;
      p[k] = XS[i] - (dreapta ? d * c.sn : 0); p[k + 1] = c.y + sus - (rau ? c.rau : 0); p[k + 2] = c.z + MIJLOC * (dreapta ? 1 : 0) + (dreapta ? d * c.cs : q);
      nor[k] = -c.p; nor[k + 1] = 1;
    }));
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  } };
}

export function drumul(cale) {
  let k = 7;
  const zar = () => (k = (k * 16807) % 2147483647) / 2147483647;
  const copaci = sir(12, (i) => ({ x: i * 5 + zar() * 3, z: 9 + zar() * 16, h: 3.4 + zar() * 2.6, fel: zar() < 0.5 ? 0 : 1 }));
  const fasii = [[fasie([-150, -60, -25, -9, -6, 2, 5, 21, 56, 146], -0.02, F.iarba, false), true], [fasie([-5.8, 1.8], 0.01, F.asfalt, true)], ...[-5.6, 1.62].map((z) => [fasie([z - 0.07, z + 0.07], 0.02, F.alb, true)])];
  const g = new T.Group(), parti = [-1, 1].map(() => new T.Group());
  g.add(...fasii.map(([f]) => f.o), ...parti);
  const cate = (geo, m, n, unde) => { const o = new T.InstancedMesh(geo, m, n); o.frustumCulled = false; o.receiveShadow = true; unde.add(o); return o; };
  const linii = cate(plan(2.4, 0.16, F.alb, 0, 0, 0).geometry.rotateX(-Math.PI / 2), F.alb, 40, g);
  // Gardul și copacii, pe fiecare parte a drumului; cei dintre noi și mașină nu se văd.
  const garduri = parti.map((u) => ({ stalpi: cate(cutie(0.12, 0.9, 0.12, F.alb).geometry, F.alb, 46, u), scanduri: cate(cutie(1, 0.09, 0.05, F.alb).geometry, F.alb, 92, u) }));
  const pomi = [F.frunze, F.frunze2].map((m) => topeste(grup(copac(0, 0, 4.5, m))).children), paduri = parti.map((u) => pomi.map((l) => l.map((o) => cate(o.geometry, o.material, 48, u))));
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YZX'), P = new T.Vector3(), S = new T.Vector3(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
  let s = 0;
  // Un loc de lângă drum: la `x` metri în față și `z` metri de banda din dreapta (minus: spre stânga).
  const loc = (x, z, la = {}) => { const c = cale.fata(s, x), u = Math.atan(c.t), d = z - MIJLOC; la.x = x - d * Math.sin(u); la.y = c.y; la.z = c.z + MIJLOC + d * Math.cos(u); la.u = u; return la; };
  const A = {}, B = {};
  function pune(o, i, m) { o.setMatrixAt(i, m); }
  return { g, loc,
    // Așază un obiect pe drum, întors și înclinat ca el.
    aseaza(o, x, z = 0, sus = 0, adauga = 0) { loc(x, z, A); o.position.set(A.x, A.y + sus, A.z); o.rotation.order = 'YZX'; o.rotation.set(0, -A.u + adauga, Math.atan(cale.panta(s + x))); },
    pune(d, ochi = 12) {
      s = d;
      const cai = XS.map((x) => { const c = cale.fata(d, x), u = Math.atan(c.t); return { ...c, sn: Math.sin(u), cs: Math.cos(u), p: cale.panta(d + x), rau: cale.rau(d + x) }; });
      for (const [f, rau] of fasii) f.pune(cai, rau);
      const mod = (n) => ((d % n) + n) % n;
      for (let i = 0; i < 40; i++) { const x = -60 + i * 6 + 1.2 - mod(6); loc(x, -2.1, A); E.set(0, -A.u, Math.atan(cale.panta(d + x)), 'YZX'); pune(linii, i, M4.compose(P.set(A.x, A.y + 0.022, A.z), Q.setFromEuler(E), S.set(1, 1, 1))); }
      linii.instanceMatrix.needsUpdate = true;
      parti.forEach((u, q) => {
        u.visible = q ? ochi < 1 : ochi > -5;
        if (!u.visible) return;
        const { stalpi, scanduri } = garduri[q], z = q ? 1.9 : -5.9;
        for (let i = 0; i < 46; i++) {
          const x = -60 + i * PAS - mod(PAS), aici = cale.liber(d + x, 1), apoi = aici && cale.liber(d + x + PAS, 1);
          loc(x, z, A); loc(x + PAS, z, B);
          pune(stalpi, i, aici ? M4.makeTranslation(A.x, A.y + 0.45, A.z) : ZERO);
          const l = Math.hypot(B.x - A.x, B.z - A.z);
          E.set(0, -Math.atan2(B.z - A.z, B.x - A.x), Math.atan2(B.y - A.y, l), 'YZX'); Q.setFromEuler(E);
          [0.72, 0.42].forEach((h, j) => pune(scanduri, i * 2 + j, apoi ? M4.compose(P.set((A.x + B.x) / 2, (A.y + B.y) / 2 + h, (A.z + B.z) / 2), Q, S.set(Math.hypot(l, B.y - A.y) + 0.04, 1, 1)) : ZERO));
        }
        stalpi.instanceMatrix.needsUpdate = scanduri.instanceMatrix.needsUpdate = true;
        const nr = [0, 0];
        Q.identity();
        for (let t = 0; t < 4; t++) for (const c of copaci) {
          const x = (q ? REPETA - 5 - c.x : c.x) + (t - 1) * REPETA - mod(REPETA);
          if (!cale.liber(d + x, 5)) continue;
          loc(x, q ? c.z - 4 : -c.z, A);
          M4.compose(P.set(A.x, A.y - 0.05, A.z), Q, S.setScalar(c.h / 4.5));
          paduri[q][c.fel].forEach((o) => pune(o, nr[c.fel], M4));
          nr[c.fel]++;
        }
        paduri[q].forEach((l, f) => l.forEach((o) => { o.count = nr[f]; o.instanceMatrix.needsUpdate = true; }));
      });
    } };
}
