// O mașină în cursă: modelul, roțile care se învârt și virează, caroseria pe arcuri, flăcările de turbo.
import * as T from '../../lib/three.min.js';
import { masina } from './masini.js';
import { peDrum } from './cursa-lucruri.js';
import { arc } from '../dinamica.js';

const FOC = [new T.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), new T.MeshBasicMaterial({ color: '#8fe6ff', transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false })];
export function creeazaMasina(id, marime = 1) {
  const g = masina(id), tot = new T.Group(), in1 = new T.Group(), roti = [], caroserie = g.getObjectByName('caroserie'), leagan = arc(9, 0.4), lat = arc(8, 0.45), foc = new T.Group();
  in1.add(g); in1.scale.setScalar(marime); tot.add(in1);
  tot.updateMatrixWorld(true);
  g.traverse((o) => { if (o.userData.roata) { const p = o.getWorldPosition(new T.Vector3()); roti.push({ o, raza: o.userData.roata * marime, fata: p.x > 0, dreapta: p.z > 0, ordine: (o.rotation.order = 'YXZ') }); } });
  const cutia = new T.Box3().setFromObject(g), spate = cutia.min.x / marime;
  for (const [r, l, m] of [[0.2, 1.9, 0], [0.11, 1.2, 1]]) for (const z of [-0.42, 0.42]) { const q = new T.Mesh(new T.CylinderGeometry(0.01, r, l, 9), FOC[m]); q.rotation.z = Math.PI / 2; q.position.set(spate - l / 2, 0.42, z); foc.add(q); }
  foc.visible = false;
  in1.add(foc);
  const inele = [];
  let s0 = null, viraj = 0;
  return {
    id, tot, in1, g, roti, cutia, caroserie,
    // Așezată după starea din cursă: `o` = { s, x, vx, v, h, vy }.
    pune(c, o, dt, { rotire = 0, turbo = false, t = 0 } = {}) {
      const q = peDrum(tot, c, o.s, o.x, o.h);
      const vrea = Math.atan2(o.vx, Math.max(12, o.v)) * 1.25;
      viraj += (vrea - viraj) * Math.min(1, dt * 9);
      in1.rotation.set(0, -viraj - rotire, o.aer ? Math.max(-0.3, Math.min(0.32, o.vy * 0.045)) : o.panta ?? 0);
      const ds = s0 === null ? 0 : o.s - s0;
      s0 = o.s;
      roti.forEach((r) => { r.o.rotation.z -= (ds / r.raza) % 6.283; if (r.fata) r.o.rotation.y = -Math.max(-0.45, Math.min(0.45, viraj * 1.6)); });
      if (caroserie) { caroserie.rotation.z = leagan.pas(dt, turbo ? 0.045 : 0); caroserie.rotation.x = lat.pas(dt, Math.max(-0.07, Math.min(0.07, o.vx * 0.009))); }
      foc.visible = turbo;
      if (turbo) foc.scale.set(0.8 + 0.5 * Math.abs(Math.sin(t * 47)), 1, 1);
      return q;
    },
    // Cauciucul ales se vede și pe drum: un cerc colorat pe fiecare roată, ca semnul de pe cartonaș.
    incalta(culoare) {
      inele.splice(0).forEach((q) => { q.removeFromParent(); q.geometry.dispose(); });
      const m = new T.MeshBasicMaterial({ color: culoare });
      for (const r of roti) {
        const k = r.o.clone(), cutie = (k.position.set(0, 0, 0), k.rotation.set(0, 0, 0), k.scale.set(1, 1, 1), new T.Box3().setFromObject(k)), raza = (cutie.max.y - cutie.min.y) / 2;
        const q = new T.Mesh(new T.TorusGeometry(raza * 0.84, raza * 0.055, 6, 30), m);
        q.position.set((cutie.max.x + cutie.min.x) / 2, (cutie.max.y + cutie.min.y) / 2, r.dreapta ? cutie.max.z : cutie.min.z);
        r.o.add(q); inele.push(q);
      }
    },
    // Pe loc, fără circuit: în garaj și pe podium.
    uita() { s0 = null; viraj = 0; in1.rotation.set(0, 0, 0); foc.visible = false; },
    // Aterizare: caroseria se lasă pe arcuri.
    apasa(cat = 0.16) { if (caroserie) gsap.fromTo(caroserie.position, { y: -cat }, { y: 0, duration: 0.7, ease: 'elastic.out(1.1, 0.35)' }); },
    // Doar ce e numai al ei: formele modelului sunt comune tuturor copiilor.
    sterge() { tot.removeFromParent(); inele.splice(0).forEach((q) => { q.removeFromParent(); q.geometry.dispose(); }); foc.children.forEach((q) => q.geometry.dispose()); },
  };
}
