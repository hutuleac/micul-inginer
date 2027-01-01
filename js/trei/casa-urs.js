// Ursul constructor: urcă scara, stă sub acoperiș, deschide ușa. Înalt de circa 1,3 m, cu fața spre +z.
// Prietenii lui (`PRIETENI`) au același trup și aceleași materiale, cu altă față: nu cer desenări în plus.
import { S, T, grup, bila as bilaFina, cilindru, cutie, topeste } from './santier.js';
import { corp as piesa } from './unelte.js';
import { detaliu } from './materiale.js';

const M = (c, r = 0.9) => detaliu(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }), 'iarba', 1.6, 0.5);
const blana = M('#8f5a30'), bot = M('#dcb384'), ochi = new T.MeshStandardMaterial({ color: '#17100d', roughness: 0.15 }), vesta = M('#ea6a1e'), dunga = M('#ffe45c', 0.4), ghete = M('#4c3526'), alb = M('#ffffff', 0.3), obraz = M('#c97a55');

// Culorile și ce are fiecare în locul urechilor și al botului de urs. La bufniță, `obraz` e ciocul.
export const PRIETENI = {
  vulpe: { fel: 'vulpe', blana: '#e0702a', bot: '#fff0dc', vesta: '#3f74b8', obraz: '#f0a070' },
  castor: { fel: 'castor', blana: '#7d4c2c', bot: '#cfa476', vesta: '#f0902a', obraz: '#b5694a' },
  iepure: { fel: 'iepure', blana: '#dcc6a4', bot: '#fff6ea', vesta: '#c4dc2e', obraz: '#f0a3a3' },
  bufnita: { fel: 'bufnita', blana: '#7d62bd', bot: '#cdbdf0', vesta: '#5a86c8', obraz: '#f2a12c' },
};
const con = (r, h, m, loc, rot = [0, 0, 0]) => piesa(new T.CylinderGeometry(0.006, r, h, 12), m, loc, rot);
const ochii = (bila, x, r, z) => [-1, 1].map((k) => [bila(r, ochi, [k * x, 1.09, z]), bila(r * 0.32, alb, [k * x + 0.012, 1.09 + r * 0.45, z + r * 0.9])]);
const nas = (bila, y, z) => bila(0.042, ochi, [0, y, z], [1.15, 0.85, 0.8]), dinti = (y, z) => [-1, 1].map((k) => cutie(0.042, 0.07, 0.02, alb, [k * 0.023, y, z]));
const FATA = {
  vulpe: (bila) => [[-1, 1].map((k) => [con(0.115, 0.27, blana, [k * 0.17, 1.37, -0.02], [0, 0, -k * 0.2]), con(0.065, 0.17, bot, [k * 0.168, 1.345, 0.04], [0, 0, -k * 0.2]), bila(0.13, bot, [k * 0.14, 0.95, 0.17], [1, 0.8, 0.7])]), ochii(bila, 0.11, 0.038, 0.27), bila(0.11, bot, [0, 0.97, 0.3], [0.85, 0.7, 1.3]), nas(bila, 1, 0.44)],
  castor: (bila) => [[-1, 1].map((k) => [bila(0.07, blana, [k * 0.22, 1.25, -0.02], [1, 1, 0.6]), bila(0.1, bot, [k * 0.07, 0.965, 0.255], [1, 0.75, 0.7]), bila(0.05, obraz, [k * 0.2, 1, 0.21], [1, 0.7, 0.4])]), ochii(bila, 0.11, 0.036, 0.272), nas(bila, 1.03, 0.325), dinti(0.875, 0.3)],
  // O ureche stă dreaptă, cealaltă e căzută.
  iepure: (bila) => [bila(0.09, blana, [0.12, 1.44, -0.02], [0.85, 2.3, 0.5]), bila(0.055, obraz, [0.12, 1.44, 0.02], [0.8, 2.7, 0.35]), bila(0.09, blana, [-0.3, 1.12, 0], [0.75, 2.1, 0.6], [0, 0, -0.35]), [-1, 1].map((k) => [bila(0.085, bot, [k * 0.055, 0.97, 0.26], [1, 0.8, 0.7]), bila(0.055, obraz, [k * 0.19, 1, 0.215], [1, 0.7, 0.4])]), ochii(bila, 0.11, 0.042, 0.268), bila(0.03, obraz, [0, 1.015, 0.325], [1.2, 0.8, 0.8]), dinti(0.89, 0.295)],
  bufnita: (bila) => [[-1, 1].map((k) => [con(0.08, 0.22, blana, [k * 0.2, 1.33, 0], [0, 0, -k * 0.55]), bila(0.125, bot, [k * 0.115, 1.085, 0.2], [1, 1, 0.55]), bila(0.085, alb, [k * 0.115, 1.085, 0.235], [1, 1, 0.5])]), ochii(bila, 0.11, 0.048, 0.262), con(0.05, 0.13, obraz, [0, 0.985, 0.32], [2.5, 0, 0])],
};
const COADA = {
  vulpe: (bila) => [bila(0.13, blana, [0, 0.36, -0.36], [0.95, 1, 1.9], [0.45, 0, 0]), bila(0.1, bot, [0, 0.47, -0.58], [0.9, 0.95, 1.3], [0.45, 0, 0])],
  castor: (bila) => bila(0.2, blana, [0, 0.2, -0.42], [0.85, 0.2, 1.35], [0.12, 0, 0]),
  iepure: (bila) => bila(0.1, bot, [0, 0.36, -0.28]),
  bufnita: (bila) => bila(0.14, blana, [0, 0.3, -0.25], [1, 0.45, 1.2], [-0.5, 0, 0]),
};

// `haine`: { blana, vesta, bot, obraz, fel }, culori pentru alt urs sau un prieten întreg (`PRIETENI.vulpe`); fără ele, constructorul. `mic: true` = văzut de departe, din bile mai simple: de trei ori mai puține triunghiuri.
export function ursul(haine = {}) {
  const bila = haine.mic ? (r, m, loc, k = [1, 1, 1], rot) => { const o = piesa(new T.SphereGeometry(r, 16, 11), m, loc, rot); o.scale.set(...k); return o; } : bilaFina;
  const cap = topeste(grup(
    bila(0.29, blana, [0, 1.04, 0.02], [1.04, 0.96, 0.96]),
    FATA[haine.fel]?.(bila) ?? [[-1, 1].map((k) => [bila(0.1, blana, [k * 0.23, 1.24, -0.02], [1, 1, 0.6]), bila(0.06, bot, [k * 0.23, 1.24, 0.035], [1, 1, 0.4]), bila(0.036, ochi, [k * 0.11, 1.09, 0.272]), bila(0.011, alb, [k * 0.11 + 0.012, 1.105, 0.304]), bila(0.05, obraz, [k * 0.19, 1, 0.215], [1, 0.7, 0.4])]),
    bila(0.135, bot, [0, 0.975, 0.235], [1.05, 0.78, 0.75]), bila(0.045, ochi, [0, 1.02, 0.335], [1.2, 0.85, 0.8])],
  ));
  const corp = topeste(grup(bila(0.3, blana, [0, 0.52, 0], [0.97, 1.1, 0.84]), bila(0.31, vesta, [0, 0.56, -0.005], [1, 0.95, 0.88]), bila(0.2, bot, [0, 0.5, 0.17], [0.8, 1.15, 0.6]),
    COADA[haine.fel]?.(bila) ?? [], [-1, 1].map((k) => cutie(0.055, 0.42, 0.03, dunga, [k * 0.17, 0.58, 0.235], [-0.05, k * 0.55, 0]))));
  const casca = topeste(grup(bila(0.275, S.galben, [0, 1.17, 0], [1, 0.78, 1]), cilindru(0.34, 0.03, S.galben, [0, 1.18, 0.05], 'y', 0.34, 28), cutie(0.06, 0.05, 0.46, S.galben, [0, 1.385, 0])));
  const madular = (x, y, r, l, m, capat, z) => { const o = grup(topeste(grup(bila(r, m, [0, -l / 2, 0], [0.92, l / r / 1.7, 0.92]), capat))); o.position.set(x, y, z); return o; };
  const brate = [-1, 1].map((k) => { const o = madular(k * 0.29, 0.74, 0.1, 0.34, blana, bila(0.095, blana, [0, -0.34, 0.02]), 0.02); o.rotation.z = k * 0.35; return o; });
  const picioare = [-1, 1].map((k) => madular(k * 0.14, 0.32, 0.115, 0.24, blana, bila(0.12, ghete, [0, -0.25, 0.05], [0.95, 0.6, 1.35]), 0));
  const sus = grup(corp, cap, casca, ...brate), tot = grup(sus, ...picioare);
  const alte = new Map(Object.entries({ blana, vesta, bot, obraz }).filter(([k]) => haine[k]).map(([k, m]) => { const o = m.clone(); o.color.set(haine[k]); return [m, o]; }));
  if (alte.size) tot.traverse((o) => { if (alte.has(o.material)) o.material = alte.get(o.material); });
  // De departe, umbra o dau blana și vesta; ochii, botul și ghetele s-ar desena degeaba încă o dată.
  if (haine.mic) tot.traverse((o) => { if (o.isMesh && ![blana, vesta, alte.get(blana), alte.get(vesta)].includes(o.material)) o.castShadow = false; });
  // Respiră, chiar și când stă.
  gsap.to(corp.scale, { x: 1.025, z: 1.04, duration: 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  return Object.assign(tot, {
    cap, casca, brate, picioare,
    // Merge legănat prin punctele date, [x, y, z], cu fața spre drum. Întoarce cât durează.
    mergi(puncte, viteza = 1.5) {
      const t = gsap.timeline();
      let din = tot.position.toArray(), cat = 0;
      for (const p of puncte) {
        const d = Math.hypot(p[0] - din[0], p[1] - din[1], p[2] - din[2]) / viteza, u = Math.atan2(p[0] - din[0], p[2] - din[2]), s = { k: 0 }, a = din;
        t.to(tot.rotation, { y: u, duration: 0.15 }, cat).to(s, { k: 1, duration: d, ease: 'none', onUpdate() {
          const f = s.k * d * 9, pas = Math.sin(f) * Math.min(1, (1 - s.k) * d * 6);
          tot.position.set(a[0] + (p[0] - a[0]) * s.k, a[1] + (p[1] - a[1]) * s.k + Math.abs(Math.cos(f)) * 0.045, a[2] + (p[2] - a[2]) * s.k);
          picioare[0].rotation.x = pas * 0.75; picioare[1].rotation.x = -pas * 0.75;
          brate[0].rotation.x = -pas * 0.6; brate[1].rotation.x = pas * 0.6;
          sus.rotation.z = pas * 0.07;
        } }, cat);
        cat += d; din = p;
      }
      return cat;
    },
    saluta() {
      gsap.fromTo(brate[1].rotation, { z: 2.3 }, { z: 2.9, duration: 0.22, repeat: 7, yoyo: true, onComplete: () => gsap.to(brate[1].rotation, { z: 0.35, duration: 0.3 }) });
      gsap.fromTo(cap.rotation, { z: -0.07 }, { z: 0.07, duration: 0.3, repeat: 5, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(cap.rotation, { z: 0, duration: 0.2 }) });
    },
    // Sare de bucurie.
    sare(ori = 3) { gsap.to(tot.position, { y: '+=0.35', duration: 0.2, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' }); brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2.6, duration: 0.2, repeat: 1, repeatDelay: ori * 0.4, yoyo: true })); },
  });
}
