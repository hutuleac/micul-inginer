// Animalele fermei, din forme simple, ca ursul. Toate au fața spre +z și labele pe y = 0.
import { S, T, grup, cilindru, topeste } from './santier.js';
import { corp } from './unelte.js';
import { detaliu } from './materiale.js';
import { animalViu } from './ferma-schelet.js';

const M = (c, r = 0.9) => detaliu(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }), 'iarba', 1.6, 0.45), simplu = (c, r = 0.6) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const cioc = simplu('#f0a52a'), pui = M('#ffd84a'), ochi = simplu('#17100d', 0.15), licar = simplu('#ffffff', 0.3);
export const o = (r, m, loc, k = [1, 1, 1], rot) => { const q = corp(new T.SphereGeometry(r, 16, 11), m, loc, rot); q.scale.set(...k); return q; };
const ochii = (x, y, z, r) => [-1, 1].map((k) => [o(r, ochi, [k * x, y, z]), o(r * 0.34, licar, [k * x + r * 0.35, y + r * 0.4, z + r * 0.75])]);
const picior = (x, z, h, r, m, capat) => { const g = grup(topeste(grup(cilindru(r, h * 0.8, m, [0, -h * 0.4, 0], 'y', r * 1.15, 10), cilindru(r * 1.08, h * 0.24, capat, [0, -h * 0.88, 0], 'y', r, 10)))); g.position.set(x, h, z); return g; };

// Trupul stă pe picioare; capul e separat, ca să mănânce și să clatine din el.
function animal({ trup, cap, gat, picioare, coada }) {
  const c = grup(topeste(grup(cap))), t = grup(topeste(grup(trup))), sus = grup(t, c, ...(coada ? [coada] : [])), tot = grup(sus, ...picioare);
  c.position.set(...gat);
  // Umbra o dă doar trupul: restul s-ar desena încă o dată degeaba.
  tot.traverse((q) => { if (q.isMesh) q.castShadow = q === t.children[0].children[0] || q === t.children[0]; });
  gsap.to(t.scale, { x: 1.02, y: 1.02, duration: 1.2 + Math.random() * 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  if (coada) gsap.fromTo(coada.rotation, { z: -0.25 }, { z: 0.25, duration: 0.7 + Math.random() * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  return Object.assign(tot, {
    cap: c, sus,
    // Merge prin punctele [x, z]; întoarce cât durează.
    mergi(puncte, viteza = 1.6) {
      const tl = gsap.timeline(), pas = 7 / viteza;
      let din = [tot.position.x, tot.position.z], unghi = tot.rotation.y, cat = 0;
      for (const p of puncte) {
        const a = din, d = Math.hypot(p[0] - a[0], p[1] - a[1]) / viteza, s = { k: 0 }, u = Math.atan2(p[0] - a[0], p[1] - a[1]), nou = unghi + Math.atan2(Math.sin(u - unghi), Math.cos(u - unghi));
        tl.to(tot.rotation, { y: nou, duration: Math.min(0.35, d) }, cat).to(s, { k: 1, duration: d, ease: 'none', onUpdate() {
          const f = Math.sin(s.k * d * viteza * pas) * Math.min(1, (1 - s.k) * d * 5);
          tot.position.x = a[0] + (p[0] - a[0]) * s.k; tot.position.z = a[1] + (p[1] - a[1]) * s.k;
          sus.position.y = Math.abs(f) * 0.05;
          picioare.forEach((q, i) => { q.rotation.x = (i % 3 ? -f : f) * 0.5; });
        } }, cat);
        cat += d; din = p; unghi = nou;
      }
      return cat;
    },
    mananca(ori = 4) { gsap.timeline().to(c.rotation, { x: 0.75, duration: 0.3 }).to(c.rotation, { x: 0.5, duration: 0.16, repeat: ori * 2 - 1, yoyo: true }).to(c.rotation, { x: 0, duration: 0.3 }); return 0.6 + ori * 0.32; },
    nu() { gsap.timeline().to(c.rotation, { y: 0.55, duration: 0.14 }).to(c.rotation, { y: -0.55, duration: 0.2, repeat: 3, yoyo: true }).to(c.rotation, { y: 0, duration: 0.14 }); return 1.1; },
    sare(ori = 2) { gsap.to(sus.position, { y: 0.3, duration: 0.18, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' }); },
  });
}

// Cele mari sunt modele adevărate; puiul, mic cât un pumn, rămâne din forme.
export const vaca = () => animalViu('vaca'), oaie = () => animalViu('oaie'), porcul = () => animalViu('porc'), iepurele = () => animalViu('iepure'), gaina = () => animalViu('gaina');
export const puisorul = () => animal({
  trup: [o(0.12, pui, [0, 0.16, 0], [1, 0.95, 1.1])], cap: [o(0.085, pui, [0, 0, 0]), corp(new T.CylinderGeometry(0, 0.025, 0.06, 6), cioc, [0, -0.005, 0.1], [Math.PI / 2, 0, 0]), ochii(0.045, 0.02, 0.068, 0.013)],
  gat: [0, 0.3, 0.06], picioare: [-1, 1].map((k) => picior(k * 0.045, 0, 0.08, 0.012, cioc, cioc)),
});
export const ANIMALE = { vaca, oaie, porc: porcul, iepure: iepurele, gaina };
// Fermierul: ursul cu pălărie de paie în loc de cască.
export const palarie = () => { const paie = simplu('#e6c46a', 0.9), g = topeste(grup(cilindru(0.44, 0.03, paie, [0, 1.25, 0], 'y', 0.44, 26), cilindru(0.24, 0.2, paie, [0, 1.35, 0], 'y', 0.19, 22), cilindru(0.243, 0.05, S.rosu, [0, 1.29, 0], 'y', 0.238, 22))); g.rotation.x = -0.1; return g; };
