// Ce face un animal atins: fiecare are poanta lui. Se mișcă doar pe dinăuntru (`sus`), deci locul lui din fermă nu se schimbă.
import { V } from './ferma-ajutor.js';
import { T, grup, corp } from './santier.js';
import * as sunet from '../sunet.js';

const coaja = new T.MeshStandardMaterial({ color: '#f3dcc0', roughness: 0.6, metalness: 0 });
const puf = new T.MeshStandardMaterial({ color: '#efe8d8', roughness: 1, metalness: 0 });
// Un loc de pe animal, în scenă: `fata` metri în fața lui, `sus` metri în sus.
const langa = (a, fata, sus) => { const r = a.getWorldPosition(new T.Vector3()), u = a.rotation.y + (a.parent.isScene ? 0 : a.parent.rotation.y); return V(r.x + Math.sin(u) * fata, sus, r.z + Math.cos(u) * fata); };

const POANTE = {
  // Rumegă liniștită, apoi îi scapă un râgâit și se miră singură.
  vaca(a, A, t) {
    const { stare: s, sus } = a;
    t.to(s, { cap: 0.45, duration: 0.3 }).to(s, { capZ: 0.16, duration: 0.17, repeat: 5, yoyo: true }).to(s, { cap: -0.3, capZ: 0, duration: 0.35, ease: 'power2.in' })
      .add(() => { sunet.ragait(); A.bucati.praf(langa(a, a.lung * 0.62, 1.15), { cat: 9, raza: 0.4, tare: 0.5 }); }).to(sus.scale, { x: 1.1, y: 0.94, duration: 0.09, repeat: 5, yoyo: true }, '<').to(s, { urechi: 0.7, duration: 0.12 }, '<')
      .to(s, { cap: 0, capY: 0.75, duration: 0.3 }, '+=.15').to(s, { capY: -0.75, duration: 0.45 }).to(s, { capY: 0, urechi: 0, duration: 0.3 });
  },
  // Se trântește pe spate, dă din picioare, apoi se scutură.
  porc(a, A, t) {
    const { stare: s, sus } = a, praf = () => A.bucati.praf(langa(a, 0, 0.1), { cat: 8, raza: 0.8, tare: 0.5 });
    t.add(sunet.porc).to(sus.rotation, { z: Math.PI * 0.94, duration: 0.45, ease: 'power2.in' }).to(sus.position, { y: a.inalt * 0.84, duration: 0.45, ease: 'power2.out' }, '<').add(praf)
      .to(s, { mers: 1.3, duration: 0.15 }).to(s, { faza: '+=26', duration: 1.5, ease: 'none' }, '<').to(sus.rotation, { x: 0.12, duration: 0.18, repeat: 7, yoyo: true }, '<').add(sunet.porc, '<.7')
      .to(s, { mers: 0, duration: 0.15 }).to(sus.rotation, { z: 0, x: 0, duration: 0.4, ease: 'power2.inOut' }).to(sus.position, { y: 0, duration: 0.4, ease: 'power2.in' }, '<').add(praf)
      .to(sus.rotation, { y: 0.16, duration: 0.05, repeat: 9, yoyo: true }).to(s, { urechi: 0.8, duration: 0.05, repeat: 9, yoyo: true }, '<').to(sus.rotation, { y: 0, duration: 0.05 });
  },
  // Îi vine să strănute, se tot abține, iar la strănut i se umflă lâna.
  oaie(a, A, t) {
    const { stare: s, sus } = a;
    t.to(s, { cap: -0.25, duration: 0.3 }).to(s, { cap: -0.1, duration: 0.15 }).to(s, { cap: -0.5, duration: 0.35 }).add(sunet.stranut, '-=.1').to(s, { cap: 0.9, duration: 0.09 }, '+=.08')
      .add(() => { A.bucati.praf(langa(a, a.lung * 0.6, 0.7), { cat: 12, raza: 0.5, tare: 0.9 }); A.bucati.arunca(puf, langa(a, 0, 0.9), langa(a, 0.3, 0), { arc: 0.9, risipa: 1.4, durata: 0.9, marime: 0.8 }); })
      .to(sus.scale, { x: 1.5, y: 1.22, z: 1.12, duration: 0.5, ease: 'elastic.out(1.1, .35)' }, '<').to(s, { cap: 0, duration: 0.3 }, '<.1').to(s, { capY: 0.6, duration: 0.25, repeat: 1, yoyo: true }).add(sunet.oaie, '-=.2')
      .to(sus.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'power1.inOut' });
  },
  // Aleargă în cerc dând din aripi și lasă un ou. Oul e doar de joacă: dispare singur.
  gaina(a, A, t) {
    const { stare: s, sus } = a, q = { u: 0 }, R = 0.65;
    t.add(sunet.gaina).to(s, { mers: 1.2, duration: 0.1 }).to(s, { aripi: 1, duration: 0.08, repeat: 21, yoyo: true }, '<')
      .to(q, { u: Math.PI * 4, duration: 1.75, ease: 'sine.inOut', onUpdate() { sus.position.set(R - R * Math.cos(q.u), Math.abs(Math.sin(q.u * 4)) * 0.09, R * Math.sin(q.u)); sus.rotation.y = q.u; s.faza = q.u * 9; } }, '<')
      .set(sus.rotation, { y: 0 }).to(s, { mers: 0, aripi: 0, duration: 0.12 }).to(sus.scale, { y: 0.78, x: 1.15, duration: 0.2, repeat: 1, yoyo: true }).add(() => {
        const ou = grup(corp(new T.SphereGeometry(0.085, 14, 10).scale(0.85, 1.1, 0.85), coaja, [0, 0.09, 0]));
        ou.position.set(0, 0, -0.42); a.add(ou); sunet.pleosc();
        gsap.timeline().fromTo(ou.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)' }).to(ou.rotation, { z: 0.3, duration: 0.15, repeat: 5, yoyo: true }).to(ou.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 2.5, onComplete: () => a.remove(ou) });
      }).to(sus.position, { y: 0.35, duration: 0.17, repeat: 1, yoyo: true }).to(s, { capY: 1.1, duration: 0.25, repeat: 1, yoyo: true });
  },
  // Țâșnește, se ridică în două labe cu urechile ciulite, se uită în jur și se întoarce.
  iepure(a, A, t) {
    const { stare: s, sus } = a, D = 1.2, fuga = (dela, la) => { const q = { k: 0 }; return gsap.to(q, { k: 1, duration: 0.55, ease: 'none', onUpdate() { sus.position.z = dela + (la - dela) * q.k; sus.position.y = Math.abs(Math.sin(q.k * Math.PI * 2)) * 0.3; s.faza = q.k * 12; } }); };
    t.to(s, { urechi: 0.5, duration: 0.1 }).to(s, { mers: 1.2, duration: 0.05 }).add(() => A.bucati.praf(langa(a, 0, 0.05), { cat: 6, raza: 0.4, tare: 0.5 })).add(fuga(0, D)).to(s, { mers: 0, urechi: -0.12, duration: 0.1 })
      .to(sus.rotation, { x: -0.75, duration: 0.22, ease: 'back.out(2)' }).to(sus.position, { y: 0.16, duration: 0.2 }, '<').add(sunet.iepure).to(s, { cap: 0.6, capY: 0.8, duration: 0.2 }).to(s, { capY: -0.8, duration: 0.3, delay: 0.25 }).to(s, { urechi: 0.25, duration: 0.07, repeat: 5, yoyo: true }).to(s, { cap: 0, capY: 0, urechi: 0, duration: 0.2 })
      .to(sus.rotation, { x: 0, duration: 0.15 }).to(sus.position, { y: 0, duration: 0.15 }, '<').to(sus.rotation, { y: Math.PI, duration: 0.2 }).to(s, { mers: 1.2, duration: 0.05 }).add(fuga(D, 0)).to(s, { mers: 0, duration: 0.1 }).to(sus.rotation, { y: 0, duration: 0.25 });
  },
};

// O singură poantă odată de fiecare animal; atins din nou, doar se aude.
export function poanta(A, a) {
  if (a.ocupat) return false;
  a.ocupat = true;
  POANTE[a.fel](a, A, gsap.timeline({ onComplete() { a.ocupat = false; } }));
  return true;
}
