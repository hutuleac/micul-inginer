// Ce e pe drum într-o cursă: fulgere, săgeți, rampe, bălți, lucruri care zboară când le atingi și animale care se feresc singure.
import * as T from '../../lib/three.min.js';
import { obiect, cil, cub, sfera, con, tor, luce, FORME } from './cursa-lume.js';
import { obstacolul } from './masina-drum.js';
import { creeazaTelul } from './cursa-teluri.js';
import * as sunet from '../sunet.js';
import { LUCRURI, CIRCUITE } from '../curse.js';
import { peCircuit } from '../circuit.js';

const fulgerul = (k) => { const f = new T.Shape(); [[0.15, 1], [-0.55, -0.15], [-0.05, -0.15], [-0.2, -1], [0.55, 0.25], [0.05, 0.25]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); return { g: new T.ExtrudeGeometry(f, { depth: 0.26, bevelEnabled: false }), k, loc: [0, 0, -0.13], rot: [0, Math.PI / 2, 0], s: [1.15, 1.15, 1.15] }; };
const placa = (l, a, k, x, z, h = 0.05) => cub(l, 0.04, a, k, [x, h, z]);
const pata = (r, k, z = 0, x = 0) => ({ g: new T.CylinderGeometry(1, 1, 0.05, 22), k, loc: [x, 0.03, z], s: [r * 1.5, 1, r] });
const panta = (lung, inalt, lat, k, k2) => { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(lung, 0); f.lineTo(lung, inalt); f.lineTo(0, 0); return [{ g: new T.ExtrudeGeometry(f, { depth: lat, bevelEnabled: false }), k, loc: [-lung, 0, -lat / 2] }, [0, 1, 2].map((i) => [-1, 1].map((s) => cub(1.3, 0.05, 0.34, k2, [-lung + 1.3 + i * 1.35, 0.07 + (1.3 + i * 1.35) * (inalt / lung), s * lat * 0.14], [0, s * 0.72, Math.atan(inalt / lung)])))]; };
const FORMA = {
  fulger: () => [luce(fulgerul('#ffe14a')), tor(1.5, 0.09, '#ffffff', [0, 0, 0], [0, Math.PI / 2, 0], 26)],
  sageti: () => [placa(6, 4.2, '#23292d', 0, 0, 0.03), [0, 1, 2].map((i) => [-1, 1].map((s) => luce(cub(2.1, 0.05, 0.55, '#2fe6ff', [-1.7 + i * 1.9, 0.07, s * 0.72], [0, s * 0.72, 0]))))],
  rampa: () => panta(LUCRURI.rampa.lung, LUCRURI.rampa.inalt, 5.6, '#ff8a1c', '#ffffff'),
  prag: () => panta(LUCRURI.prag.lung, LUCRURI.prag.inalt, 11, '#ff8a1c', '#ffffff'),
  balta: () => [pata(1.9, '#5fb2d6'), pata(1.1, '#79c4e2', 1.2, 1.4), pata(0.9, '#79c4e2', -1.3, -1.3)],
  noroi: () => [pata(2.1, '#4b2f1b'), pata(1.2, '#5b3a22', 1.2, 1.6), pata(1, '#5b3a22', -1.4, -1.5)],
  gheata: () => [pata(2.2, '#8fd8f5'), pata(1.4, '#b5e8fb', 0.6, 0.6), placa(1.6, 0.1, '#ffffff', 0.6, 0.4, 0.07), placa(1.1, 0.1, '#ffffff', -0.8, -0.6, 0.07)],
  banana: () => [0, 1, 2, 3].map((i) => ({ g: new T.SphereGeometry(1, 8, 6), k: i === 3 ? '#fff3b0' : '#ffd62e', loc: [Math.cos(i * 1.57) * 0.55, 0.16, Math.sin(i * 1.57) * 0.55], rot: [0, -i * 1.57, 0.25], s: [0.75, 0.13, 0.27] })).concat([sfera(0.27, '#fff0a0', [0, 0.32, 0], [1, 1.5, 1], 8)]),
  con: () => [cub(0.9, 0.1, 0.9, '#23292d', [0, 0.05, 0]), con(0.36, 1.15, '#ff6a13', [0, 0.65, 0], 14), cil(0.25, 0.2, '#ffffff', [0, 0.62, 0], 0.19, 14)],
  cutii: () => [cub(1.5, 1.3, 1.5, '#c99a62', [0, 0.65, 0])], fan: () => FORME.balot(), cuburi: () => [cub(1.5, 1.5, 1.5, '#2f7fc1', [0, 0.75, 0]), cub(1.54, 0.9, 0.9, '#ffffff', [0, 0.75, 0])],
  cauciucuri: () => FORME.anvelope(), om: () => FORME.omzapada(),
  bolovan: () => [sfera(1.2, '#c78a5a', [0, 1, 0], [1.1, 0.9, 1], 8), sfera(0.5, '#e0a878', [0.7, 1.5, 0.5], [1, 0.6, 1], 6)],
  minge: () => [sfera(1.7, '#ffffff', [0, 1.7, 0], [1, 1, 1], 20), [0, 1, 2, 3, 4, 5].map((i) => ({ g: new T.SphereGeometry(1.725, 5, 14, i * 1.047, 0.52), k: ['#e2402f', '#2f7fc1', '#ffc42e'][i % 3], loc: [0, 1.7, 0] }))],
  epave: () => [-3, 0, 3].map((z, i) => { const k = ['#7c8a6a', '#9a5b48', '#5f7f93'][i]; return [cub(3.6, 0.7, 1.9, k, [0, 0.65, z]), cub(1.9, 0.65, 1.7, k, [-0.1, 1.3, z]), cub(1.95, 0.45, 1.5, '#2b3338', [-0.1, 1.3, z]), [-1.15, 1.15].map((x) => [-0.95, 0.95].map((s) => cil(0.36, 0.25, '#1c2023', [x, 0.36, z + s], 0.36, 10, [Math.PI / 2, 0, 0])))]; }),
};
// Cele din mai multe bucăți zboară pe rând: [x, y, z].
const MULTE = { cutii: [[0, 0, -0.9], [0, 0, 0.9], [0, 1.32, 0], [1.6, 0, 0]], cuburi: [[0, 0, -0.9], [0, 0, 0.9], [0, 1.52, 0]] };
const VII = { oi: 'oi', gaini: 'rate', rate: 'rate' };
const cu = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
// Așază un obiect pe circuit: botul lui (+x) înainte, sus după drum.
export function peDrum(o, c, s, x, h = 0) {
  const q = peCircuit(c, s, x, h);
  o.position.set(...q.p);
  o.quaternion.setFromRotationMatrix(cu.makeBasis(X.set(...q.t), Y.set(...q.u), Z.set(...q.r)));
  return q;
}

export function creeazaLucrurile(cursa, pe, parinte) {
  let nTel = 0;
  const { c, lung } = cursa, toate = cursa.lucruri.map((q) => {
    const g = new T.Group();
    peDrum(g, c, q.s, q.x);
    const o = { q, g, bucati: [], viu: null, plecat: 0 };
    if (LUCRURI[q.fel].tel) o.tel = creeazaTelul(q, g, c, nTel++, { peDrum, panta, sunet, cursa });
    else if (LUCRURI[q.fel].viu) { o.viu = obstacolul(VII[q.fel]); o.viu.g.visible = true; o.viu.g.scale.setScalar(1.5); o.viu.g.position.x = -0.5; g.add(o.viu.g); o.fuge = 0; o.parte = q.i % 2 ? 1 : -1; } else {
      for (const p of MULTE[q.fel] ?? [[0, 0, 0]]) { const b = obiect(FORMA[q.fel]()); b.position.set(...p); b.userData.loc = p; g.add(b); o.bucati.push(b); }
      if (q.fel === 'fulger') o.bucati[0].position.y = o.bucati[0].userData.loc[1] = 1.5;
    }
    parinte.add(g);
    return o;
  });
  // Prăpastia are rampă și la celălalt capăt, ca malul să se vadă.
  const { prapastie } = CIRCUITE[pe], pune = (o) => o.bucati.forEach((b) => { gsap.killTweensOf([b.position, b.rotation, b.scale]); b.position.set(...b.userData.loc); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); b.visible = true; });
  return {
    toate, prapastie,
    // Lovit: bucățile zboară înainte și în lateral, cu tumbe.
    zboara(i, spre, v) {
      const o = toate[i];
      o.plecat = 1;
      o.bucati.forEach((b, k) => {
        const [x, y, z] = b.userData.loc, departe = v * (0.8 + Math.random() * 0.6), lat = spre * (3 + Math.random() * 6) * (k % 2 ? -0.5 : 1), sus = 2.4 + Math.random() * 2.6;
        gsap.to(b.position, { x: x + departe, z: z + lat, duration: 1.3, ease: 'power1.out' });
        gsap.to(b.position, { keyframes: [{ y: y + sus, duration: 0.42, ease: 'power2.out' }, { y: 0.1, duration: 0.5, ease: 'power2.in' }, { y: 0.7, duration: 0.17, ease: 'power2.out' }, { y: 0, duration: 0.2, ease: 'power2.in' }] });
        gsap.to(b.rotation, { x: spre * (4 + Math.random() * 6), z: -5 - Math.random() * 6, duration: 1.3, ease: 'power1.out' });
      });
    },
    turteste(i) { const o = toate[i]; o.plecat = 1; o.bucati.forEach((b) => gsap.to(b.scale, { y: 0.32, duration: 0.12 })); },
    ia(i) { const o = toate[i]; o.plecat = 1; const b = o.bucati[0]; gsap.to(b.position, { y: 4.2, duration: 0.35, ease: 'power2.out' }); gsap.to(b.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, onComplete: () => { b.visible = false; } }); },
    cadru(t, dt) {
      const s = ((cursa.eu.s % lung) + lung) % lung;
      for (const o of toate) {
        const d = ((o.q.s - s) % lung + lung) % lung;
        if (o.tel) { o.tel.cadru(d > lung / 2 ? lung - d : -d, t, dt); continue; }
        // Departe în spate: totul e la loc pentru turul următor.
        if (o.plecat && d > lung * 0.3 && d < lung * 0.8) { o.plecat = 0; pune(o); }
        if (o.q.fel === 'fulger' && !o.plecat) { o.bucati[0].rotation.y = t * 2.6 + o.q.i; o.bucati[0].position.y = 1.5 + Math.sin(t * 3 + o.q.i) * 0.15; }
        if (o.viu) {
          // Animalele aud mașina și fug într-o parte; se întorc după ce a trecut.
          const fuge = d < 62;
          if (fuge && !o.speriat && cursa.eu.v > 5) { o.speriat = true; o.striga?.(); }
          if (d > lung * 0.3 && d < lung * 0.8) o.speriat = false;
          o.fuge += ((o.speriat ? 1 : 0) - o.fuge) * Math.min(1, dt * (o.speriat ? 2.6 : 9));
          o.viu.g.position.z = o.parte * o.fuge * 9.5; o.viu.g.position.y = -0.9 * o.fuge; o.viu.g.rotation.y = (o.parte > 0 ? -1.57 : 1.57) * (0.15 + 0.85 * o.fuge);
          o.viu.g.visible = d < 130 || d > lung - 20;
          if (o.viu.g.visible) o.viu.pas(t, o.speriat && o.fuge < 0.97);
        }
      }
    },
  };
}
