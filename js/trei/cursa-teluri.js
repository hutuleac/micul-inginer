// Ce strânge copilul într-o cursă: puii care sar pe mașină, animalele care așteaptă înghețată, rablele de turtit, inelele și răscrucea cu tunel și trambulină.
import * as T from '../../lib/three.min.js';
import { obiect, cil, cub, sfera, con, tor, luce } from './cursa-lume.js';
import { TUNEL } from '../curse.js';
import { peCircuit } from '../circuit.js';

const OCHI = '#23292d';
const ochi = (x, y, z, r) => [-1, 1].map((k) => [sfera(r, OCHI, [x, y, k * z], [1, 1, 1], 8), sfera(r * 0.35, '#ffffff', [x - r * 0.75, y + r * 0.4, k * z], [1, 1, 1], 6)]);
// Toate se uită spre −x, adică spre mașina care vine.
export const pui = () => obiect([sfera(0.5, '#ffd62e', [0, 0.55, 0], [1.1, 0.95, 1], 14), sfera(0.36, '#ffe05a', [-0.2, 1.18, 0], [1, 1, 1], 14), con(0.12, 0.3, '#ff8a1c', [-0.62, 1.14, 0], 8, [0, 0, Math.PI / 2]), ochi(-0.48, 1.28, 0.18, 0.07), [-1, 1].map((k) => [sfera(0.26, '#ffc21a', [0.05, 0.6, k * 0.48], [1.2, 0.8, 0.4], 8), cil(0.04, 0.2, '#ff8a1c', [0, 0.1, k * 0.2])]), con(0.16, 0.34, '#ffc21a', [0.55, 0.75, 0], 8, [0, 0, -1])]);
export const closca = () => obiect([sfera(0.95, '#fff6e6', [0, 1, 0], [1.2, 0.95, 1], 18), sfera(0.55, '#ffffff', [-0.7, 2.05, 0], [1, 1.05, 1], 16), con(0.18, 0.45, '#ff9a1c', [-1.35, 2, 0], 8, [0, 0, Math.PI / 2]), [0, 1, 2].map((i) => sfera(0.17, '#e2402f', [-0.95 + i * 0.24, 2.66 - i * 0.05, 0], [1, 1.3, 0.7], 8)), sfera(0.14, '#e2402f', [-1.15, 1.72, 0], [0.8, 1.4, 0.8], 8), ochi(-1.12, 2.2, 0.27, 0.1), [-1, 1].map((k) => [sfera(0.55, '#f3e2c4', [0.1, 1.1, k * 0.85], [1.25, 0.8, 0.4], 10), cil(0.07, 0.35, '#ff9a1c', [0, 0.12, k * 0.35])]), [0, 1, 2].map((i) => sfera(0.34, '#f3e2c4', [1.15, 1.35 + i * 0.22, (i - 1) * 0.25], [1.2, 0.7, 0.5], 8))]);

const URECHI = {
  urs: (k) => [-1, 1].map((s) => sfera(0.26, k, [0.05, 2.95, s * 0.5], [0.6, 1, 1], 10)),
  iepure: (k) => [-1, 1].map((s) => [sfera(0.2, k, [0.1, 3.35, s * 0.25], [0.6, 3.2, 0.9], 10), sfera(0.11, '#f7a6b8', [-0.03, 3.35, s * 0.25], [0.5, 4, 0.8], 8)]),
  pisica: (k) => [-1, 1].map((s) => con(0.27, 0.55, k, [0.05, 3.05, s * 0.38], 4)),
  porc: (k) => [[-1, 1].map((s) => con(0.24, 0.4, k, [0, 2.98, s * 0.42], 4, [0, 0, 0.5])), cil(0.26, 0.24, '#e8869a', [-0.68, 2.22, 0], 0.26, 12, [0, 0, Math.PI / 2])],
  broasca: (k) => [-1, 1].map((s) => [sfera(0.27, k, [-0.1, 2.9, s * 0.38], [1, 1, 1], 10), sfera(0.17, '#ffffff', [-0.26, 2.95, s * 0.38], [0.8, 1, 1], 8), sfera(0.09, OCHI, [-0.39, 2.96, s * 0.38], [0.8, 1, 1], 8)]),
  pinguin: () => [con(0.17, 0.42, '#ff9a1c', [-0.78, 2.3, 0], 8, [0, 0, Math.PI / 2]), sfera(0.46, '#ffffff', [-0.24, 2.35, 0], [0.85, 0.9, 1.05], 12)],
};
const ANIMALE = [['urs', '#9a6237', '#e8c79a'], ['iepure', '#c9ced6', '#ffffff'], ['broasca', '#5cb84a', '#d5f0a8'], ['pisica', '#f0902e', '#ffe7c4'], ['porc', '#f7a3b5', '#ffd0da'], ['pinguin', '#2f3d52', '#ffffff']];
const animal = (n) => { const [fel, k, burta] = ANIMALE[n % ANIMALE.length]; return obiect([sfera(0.78, k, [0, 0.95, 0], [0.9, 1.15, 1], 16), sfera(0.55, burta, [-0.3, 0.9, 0], [0.85, 1.2, 0.95], 14), sfera(0.66, k, [0, 2.4, 0], [1, 0.95, 1.05], 16), fel === 'pinguin' || fel === 'porc' || fel === 'broasca' ? null : [sfera(0.3, burta, [-0.5, 2.22, 0], [0.8, 0.75, 1.1], 10), sfera(0.09, OCHI, [-0.76, 2.32, 0], [0.8, 0.8, 1.2], 8)], URECHI[fel](k), fel === 'broasca' ? null : ochi(-0.6, 2.55, 0.24, 0.085), [-1, 1].map((s) => [sfera(0.24, k, [-0.35, 1.35, s * 0.72], [1.6, 0.8, 0.8], 8), sfera(0.3, k, [-0.25, 0.2, s * 0.4], [1.3, 0.7, 0.9], 8)])]); };
export const inghetata = (n = 0) => { const k = ['#ff8fb3', '#fff3c8', '#8fd8a0', '#8a5a3a', '#8fd8f5', '#ffb04a'][n % 6]; return obiect([con(0.26, 0.8, '#e0a45a', [0, 0.4, 0], 10, [Math.PI, 0, 0]), luce(sfera(0.33, k, [0, 0.92, 0], [1, 0.95, 1], 12)), luce(sfera(0.24, '#ffffff', [0, 1.26, 0], [1, 0.9, 1], 10)), sfera(0.1, '#e2402f', [0, 1.5, 0], [1, 1, 1], 8)]); };
const bula = () => obiect([luce(cil(1.05, 0.08, '#ffffff', [0, 0, 0], 1.05, 26, [0, 0, Math.PI / 2])), luce(sfera(0.2, '#ffffff', [0, -1.2, 0.35], [0.3, 1, 1], 8)), luce(sfera(0.12, '#ffffff', [0, -1.6, 0.5], [0.3, 1, 1], 8))]);
const rabla = (n) => { const k = ['#d9793a', '#6f8fa8', '#b9a24a'][n % 3], r = '#8a4a2c'; return obiect([cub(4, 0.8, 2.1, k, [0, 0.75, 0]), cub(2.1, 0.8, 1.85, k, [-0.1, 1.5, 0]), cub(2.15, 0.5, 1.6, '#2b3338', [-0.1, 1.5, 0]), cub(1.3, 0.03, 1.2, r, [1.2, 1.17, 0.2]), cub(0.7, 0.4, 0.03, r, [-1.1, 0.8, 1.06]), cub(0.7, 0.3, 0.03, r, [1, 0.7, -1.06]), [-1.3, 1.3].map((x) => [-1.05, 1.05].map((s) => cil(0.42, 0.28, '#1c2023', [x, 0.42, s], 0.42, 12, [Math.PI / 2, 0, 0]))), cub(0.25, 0.2, 2.2, '#c9d0d4', [-2.05, 0.6, 0], [0.12, 0, 0])]); };
const semn = () => obiect([luce(con(0.75, 1.1, '#ffe14a', [0, 0, 0], 4, [Math.PI, 0, 0])), luce(cub(0.5, 0.8, 0.5, '#ffe14a', [0, 0.9, 0]))]);
export const CURCUBEU = ['#ff4a4a', '#ff9a2e', '#ffe14a', '#4ae06a', '#4ab8ff', '#c77dff'];
const NOTE = [523, 587, 659, 784, 880, 1047];

// Tunelul: un deal cu iarbă, cu pereții pe curba drumului.
const PIATRA = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: T.DoubleSide });
function tunelul(c, s0) {
  const poz = [], cul = [], n = 14, sectiune = (r, h, i) => { const a = Math.PI * (i / n); return [TUNEL.x - Math.cos(a) * r, Math.max(-0.4, Math.sin(a) ** 0.8 * h - (i % n ? 0 : 0.4))]; };
  const la = (s, [x, h]) => peCircuit(c, s, x, h).p, cu = (k) => { const q = new T.Color(k); return [q.r, q.g, q.b]; };
  const fata = (a, b, d, e, k) => { for (const p of [a, b, d, a, d, e]) { poz.push(...p); cul.push(...k); } };
  const iarba = [cu('#6fae48'), cu('#7dbb52')], zid = [cu('#5d5470'), cu('#544b66')], rama = cu('#c9b18a');
  for (let s = 0; s < TUNEL.cat; s += 2) for (let i = 0; i < n; i++) for (const [r, h, k] of [[2.55, 4, zid], [2.75, 4.5, iarba]]) fata(la(s0 + s, sectiune(r, h, i)), la(s0 + s + 2, sectiune(r, h, i)), la(s0 + s + 2, sectiune(r, h, i + 1)), la(s0 + s, sectiune(r, h, i + 1)), k[(s / 2) % 2]);
  for (const s of [0, TUNEL.cat]) for (const [u, a, b] of [[-0.12, [2.4, 3.8], [3, 4.9]], [0.5, [2.4, 3.8], [3, 4.9]]]) for (let i = 0; i < n; i++) fata(la(s0 + s + u, sectiune(...a, i)), la(s0 + s + u, sectiune(...b, i)), la(s0 + s + u, sectiune(...b, i + 1)), la(s0 + s + u, sectiune(...a, i + 1)), rama);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(poz), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(cul), 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, PIATRA); m.castShadow = m.receiveShadow = true;
  return m;
}

// Un țel pe drum. Întoarce `cadru(rel, t, dt)` (rel = cât a trecut mașina de el) și `strans(ce)`.
export function creeazaTelul(q, g, c, n, { peDrum, panta, sunet, cursa }) {
  if (q.fel === 'rascruce') {
    const s0 = q.s - TUNEL.la, tub = tunelul(c, s0), ramp = new T.Group(), baloane = [];
    // `g` rămâne la zero: pereții sunt socotiți direct în lume.
    g.position.set(0, 0, 0); g.quaternion.set(0, 0, 0, 1);
    ramp.add(obiect(panta(8, 2.4, 4.6, '#ff8a1c', '#ffffff'))); peDrum(ramp, c, q.s, 2.95);
    const arce = CURCUBEU.map((k, i) => { const m = new T.Mesh(new T.TorusGeometry(2.42, 0.1, 6, 22, Math.PI), new T.MeshBasicMaterial({ color: k, toneMapped: false })), o = new T.Group(); m.rotation.y = Math.PI / 2; m.scale.y = 1.55; o.add(m); const s = s0 + 3 + i * 5.6; peDrum(o, c, s, TUNEL.x, 0); g.add(o); return { m, s, k: new T.Color(k), stins: new T.Color(k).multiplyScalar(0.28) }; });
    for (let i = 0; i < 5; i++) { const b = obiect([luce(sfera(0.62, CURCUBEU[i], [0, 0, 0], [1, 1.15, 1], 14)), cil(0.02, 1.2, '#ffffff', [0, -1.2, 0], 0.02, 4)]); peDrum(b, c, q.s + 13 + (i % 2) * 2, 2.95 + (i - 2) * 0.95, 4.6 + (i % 2) * 0.9); g.add(b); baloane.push(b); }
    g.add(tub, ramp);
    const refa = () => { arce.forEach((a) => { a.aprins = false; a.m.material.color.copy(a.stins); }); baloane.forEach((b) => { gsap.killTweensOf(b.scale); b.scale.setScalar(1); b.visible = true; }); };
    refa();
    let spart = false;
    return {
      strans() {},
      cadru(rel) {
        const { eu } = cursa;
        if (rel < -60 || rel > 80) { if (spart || arce[0].aprins) { spart = false; refa(); } return; }
        if (eu.parte === -1) arce.forEach((a, i) => { if (!a.aprins && rel > a.s - q.s && rel < a.s - q.s + 12) { a.aprins = true; a.m.material.color.copy(a.k); sunet.ton(NOTE[i]); } });
        if (!spart && eu.aer && rel > 10 && rel < 20 && eu.parte === 1) { spart = true; baloane.forEach((b, i) => gsap.to(b.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.07, delay: i * 0.02, onStart: () => { if (i % 2 === 0) sunet.poc(); }, onComplete: () => { b.visible = false; } })); }
      },
      arunca() { arce.forEach((a) => a.m.material.dispose()); },
    };
  }
  const o = { strans() {}, cadru() {} };
  if (q.fel === 'pui') {
    const p = pui(); p.scale.setScalar(1.35); g.add(p); let sus = 0;
    o.piesa = p; o.cadru = (rel, t, dt) => {
      if (o.luat) return;
      // Când vine alt vehicul, puiul sare peste el.
      const vine = cursa.rivali.some((r) => { const d = q.s - ((r.s % c.lung) + c.lung) % c.lung; return d > -4 && d < 12 && Math.abs(r.x - q.x) < 2.4; });
      sus += ((vine ? 3.4 : 0) - sus) * Math.min(1, dt * 8);
      p.position.y = sus + Math.abs(Math.sin(t * 5 + n)) * 0.35; p.rotation.y = Math.sin(t * 2 + n) * 0.35;
    };
    o.strans = () => { o.luat = true; };
  } else if (q.fel === 'inghetata') {
    peDrum(g, c, q.s + 15, q.x); // înghețata pleacă din timp, ca animalul bucuros să se vadă înainte să treacă mașina de el
    const a = animal(n), b = grupul(bula(), inghetata(n)), con1 = inghetata(n), parte = Math.sign(q.x);
    a.scale.setScalar(1.35); g.add(a, b, con1);
    a.rotation.y = -parte * 0.5; b.position.set(0, 5.4, 0); b.children[1].position.set(-0.12, -0.75, 0); con1.position.set(-1.2, 1.7, -parte * 0.7); con1.visible = false; con1.scale.setScalar(1.1);
    o.piesa = con1;
    o.cadru = (rel, t) => { a.position.y = o.luat ? Math.abs(Math.sin(t * 8)) * 0.9 : Math.abs(Math.sin(t * 3.2 + n)) * 0.22; b.position.y = 5.4 + Math.sin(t * 2.4 + n) * 0.12; };
    o.strans = () => { o.luat = true; b.visible = false; };
    o.ajunge = () => { con1.visible = true; };
  } else if (q.fel === 'rabla') {
    const r = rabla(n), s = semn(); g.add(r, s); r.rotation.y = (n % 2 ? 1 : -1) * 0.22;
    o.cadru = (rel, t) => { s.position.y = 3.6 + Math.sin(t * 5) * 0.35; s.rotation.y = t * 2; };
    o.strans = () => { s.visible = false; gsap.to(r.scale, { y: 0.28, x: 1.12, z: 1.18, duration: 0.12 }); };
  } else if (q.fel === 'inel') {
    const k = CURCUBEU[n], r = new T.Mesh(new T.TorusGeometry(2.3, 0.26, 10, 36), new T.MeshBasicMaterial({ color: k, toneMapped: false })), i2 = new T.Mesh(new T.TorusGeometry(2.3, 0.09, 6, 36), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
    r.rotation.y = i2.rotation.y = Math.PI / 2; const tot = grupul(r, i2); tot.position.y = 2 + (q.h ?? 0); g.add(tot);
    o.cadru = (rel, t) => { if (!o.luat) { const u = 1 + Math.sin(t * 4 + n) * 0.05; tot.scale.set(1, u, u); } };
    o.strans = () => { o.luat = true; gsap.to(tot.scale, { y: 2.4, z: 2.4, duration: 0.4, ease: 'power2.out' }); r.material.transparent = i2.material.transparent = true; gsap.to([r.material, i2.material], { opacity: 0, duration: 0.4, onComplete: () => { tot.visible = false; } }); };
    o.arunca = () => { r.material.dispose(); i2.material.dispose(); };
  }
  return o;
}
function grupul(...l) { const g = new T.Group(); g.add(...l); return g; }

// Ce duce mașina cu ea: puii pe acoperiș sau înghețatele de împărțit. Locul pe tablă se caută cu o rază, ca nimic să nu plutească.
export function creeazaIncarcatura(eu, fel, cate) {
  const raza = new T.Raycaster(), lista = [], m = eu.cutia;
  const loc = (i) => {
    const x = (m.min.x + m.max.x) / 2 - 0.35 + (Math.floor(i / 2) - 1) * 0.62, z = (i % 2 ? 1 : -1) * 0.36;
    eu.g.updateMatrixWorld(true);
    const de = eu.in1.localToWorld(new T.Vector3(x, m.max.y + 3, z)), jos = eu.in1.localToWorld(new T.Vector3(x, m.max.y + 2, z)).sub(de).normalize();
    raza.set(de, jos);
    const lovit = raza.intersectObject(eu.g, true)[0], y = lovit ? eu.in1.worldToLocal(lovit.point.clone()).y : m.max.y;
    return new T.Vector3(x, y - 0.03, z);
  };
  const g = new T.Group(); eu.in1.add(g);
  if (fel === 'inghetata') for (let i = 0; i < cate; i++) { const o = inghetata(i); o.scale.setScalar(0.62); o.position.copy(loc(i)); g.add(o); lista.push(o); }
  return {
    lista,
    // Un pui sare de pe drum pe mașină.
    urca(o, gata) {
      const la = loc(lista.length), i = lista.push(o) - 1;
      g.attach(o);
      const de = o.position.clone(), k = { a: 0 }, r0 = o.quaternion.clone(), r1 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), i % 2 ? 0.35 : -0.35), s0 = o.scale.x;
      gsap.to(k, { a: 1, duration: 0.6, ease: 'sine.inOut', onUpdate() { o.position.lerpVectors(de, la, k.a); o.position.y += Math.sin(k.a * Math.PI) * 1.8; o.quaternion.slerpQuaternions(r0, r1, k.a); o.scale.setScalar(s0 + (0.6 - s0) * k.a); }, onComplete: gata });
    },
    // O înghețată zboară de pe mașină la animalul care o așteaptă.
    da(i, tinta, scena, gata) {
      const o = lista[i]; if (!o) { gata(); return; }
      scena.attach(o);
      const de = o.position.clone(), la = new T.Vector3(), k = { a: 0 }, s0 = o.scale.x;
      tinta.getWorldPosition(la);
      gsap.to(k, { a: 1, duration: 0.5, ease: 'sine.inOut', onUpdate() { o.position.lerpVectors(de, la, k.a); o.position.y += Math.sin(k.a * Math.PI) * 2.2; o.scale.setScalar(s0 + (1.1 - s0) * k.a); }, onComplete() { o.removeFromParent(); gata(); } });
    },
    sare(i) { const o = lista[i]; if (o) gsap.fromTo(o.position, { y: o.position.y }, { y: o.position.y + 0.7, duration: 0.18, repeat: 1, yoyo: true, ease: 'power2.out' }); },
    sterge() { gsap.killTweensOf(lista.map((o) => o.position)); g.removeFromParent(); g.traverse((o) => o.geometry?.dispose()); },
  };
}
