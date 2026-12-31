// Runda 1: buldozerul strânge pământul la marginea șantierului. La a doua grămadă, lama se coboară întâi.
import { T, S, buldozer, grup, corp, sir } from './santier.js';
import { BENZI, PORNIRE, GRAMADA, OPRIRE, CAPAT, MOVILA, LAMA, RAZA, impinsa } from '../utilaje.js';
import { apropie } from '../dinamica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// O grămadă de pământ, cu bulgări pe ea; originea jos, pe mijloc.
export function gramada(raza = RAZA, inalt = 1.15, m = S.pamant) {
  const g = new T.SphereGeometry(1, 26, 12, 0, 2 * Math.PI, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.07 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 4) * Math.cos(p.getZ(i) * 6); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * (0.75 + 0.25 * p.getY(i)), p.getZ(i) * k); }
  g.computeVertexNormals();
  const o = corp(g, m);
  o.scale.set(raza, inalt, raza);
  return grup(o, sir(9, (i) => { const u = i * 2.4, k = 0.45 + 0.07 * (i % 6), d = raza * k, h = Math.sqrt(1 - k * k), b = corp(new T.IcosahedronGeometry((0.1 + 0.035 * (i % 3)) * Math.min(1, raza / RAZA), 0), m, [d * Math.cos(u), inalt * h * (0.75 + 0.25 * h), d * Math.sin(u)], [i, i * 2, 0]); return b; }));
}

export function curataTerenul(A) {
  const { L, scena, bucati } = A, d = buldozer(PORNIRE, BENZI[0]), movila = gramada(2, 1.4), gramezi = BENZI.map((z) => { const g = gramada(); g.position.set(GRAMADA, 0, z); return g; });
  movila.position.set(MOVILA, 0, 0);
  scena.add(d.tot, movila, ...gramezi);
  A.priveste([-1.3, 8.6, 26.5], [-1.9, 1, 0]);
  // `x`: unde e, `la`: unde îl duce degetul; `sus`: cât e ridicată lama.
  const x = { x: PORNIRE, v: 0 }, sus = { k: 0 };
  let banda = 0, la = PORNIRE, prins = null, urcat = false, ceas = 0;
  d.lama(sus.k);
  const intrebare = () => (sus.k > 0.5 ? A.cere('lama', 'utilaje-lama') : A.cere('impinge', 'utilaje-impinge'));
  const varfLama = () => V(x.x + LAMA, 0.7, BENZI[banda]);
  intrebare();

  function coboara() {
    A.sta();
    sunet.jos();
    gsap.to(sus, { k: 0, duration: 0.6, ease: 'power2.in', onUpdate: () => d.lama(sus.k), onComplete() { sunet.poc(); bucati.praf(varfLama().setY(0.1), { cat: 10, raza: 1, marime: 1.2, culoare: '#8a6446' }); A.cere('impinge', 'utilaje-impinge'); } });
  }
  function inapoi() {
    // Cu spatele, drept, apoi se răsucește pe loc, ca orice utilaj cu șenile, și trece pe banda cealaltă.
    const z0 = BENZI[banda], u = { x: x.x, z: z0, u: 0 }, asaza = () => { x.x = u.x; d.pune(u.x, u.z); d.tot.rotation.y = u.u; };
    banda++;
    gsap.to(sus, { k: 1, duration: 0.5, onUpdate: () => d.lama(sus.k) });
    gsap.timeline({ delay: 0.4, onStart: () => sunet.camion(3), onUpdate: asaza, onComplete() { x.v = 0; la = PORNIRE; intrebare(); } })
      .to(u, { x: PORNIRE, duration: 1.4, ease: 'sine.inOut' }).to(u, { u: -Math.PI / 2, duration: 0.5, ease: 'sine.inOut' }).to(u, { z: BENZI[banda], duration: 0.6, ease: 'sine.inOut' }).to(u, { u: 0, duration: 0.5, ease: 'sine.inOut' });
  }
  // Grămada se lipește de movilă, care crește.
  function strange() {
    A.sta(); prins = null;
    const g = gramezi[banda], z = BENZI[banda], k = banda ? 1.3 : 1.15;
    sunet.buf();
    A.bine(V(MOVILA, 1.6, z));
    bucati.praf(V(CAPAT + 0.8, 0.5, z), { cat: 12, raza: 1, marime: 1.4, culoare: '#8a6446' });
    gsap.to(g.position, { x: MOVILA, z: z * 0.4, duration: 0.5 });
    gsap.to(g.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.5, onComplete: () => { g.visible = false; } });
    gsap.to(movila.scale, { x: k, y: k, z: k, duration: 0.6, ease: 'back.out(2)' });
    if (banda) { sunet.claxonMare(); A.bravo('utilaje-neted', 3); } else inapoi();
  }
  // Cu lama sus trece peste grămadă: urcă, coboară, iar pământul rămâne.
  function peste() {
    A.sta(); prins = null; urcat = true;
    const u = { x: x.x }, varf = GRAMADA;
    A.voce.spune('utilaje-peste', false);
    gsap.timeline({ onUpdate() { x.x = u.x; const p = (u.x - varf) / 3.2, h = Math.max(0, 1 - p * p); d.tot.position.y = 0.85 * h; d.tot.rotation.z = Math.abs(p) < 1 ? -0.2 * p * h * 2 : 0; d.mergi(u.x); }, onComplete() { x.x = la = PORNIRE; x.v = 0; urcat = false; d.pune(PORNIRE, BENZI[banda]); d.tot.rotation.z = 0; intrebare(); } })
      .to(u, { x: GRAMADA, duration: 1.4, ease: 'sine.inOut', onComplete: sunet.boing }).to(u, { x: PORNIRE, duration: 1.7, ease: 'sine.inOut' }, '+=0.5');
  }
  const singur = () => { prins = null; la = OPRIRE; };
  let de = null;
  return {
    cadru(s, timp) {
      if (urcat || A.stare === 'asteapta') return;
      // Nu mai repede de atât, oricât de iute trage degetul.
      const tinta = Math.max(x.x - 1.6, Math.min(x.x + 1.6, la)), vechi = x.x;
      apropie(x, tinta, 3.2, s);
      const v = Math.abs(x.x - vechi) / Math.max(s, 0.001), g = gramezi[banda];
      d.mergi(x.x);
      d.tot.position.y = v > 0.2 ? Math.sin(timp * 38) * 0.012 : 0;
      if (v > 0.15) { sunet.bucla('motor', 0.2 + Math.min(0.5, v * 0.12), 0.7); if ((ceas += s) > 0.12) { ceas = 0; bucati.praf(V(x.x - 2.4, 0.1, BENZI[banda] + 1.2), { cat: 1, raza: 0.4, marime: 1.5, tare: 0.4 }); } }
      if (sus.k > 0.4) { if (x.x > PORNIRE + 2.3) peste(); return; }
      const nou = impinsa(g.position.x, x.x), mers = nou - g.position.x;
      if (mers > 0) {
        g.position.x = nou;
        g.children[0].rotation.y += mers * 0.1;
        if (Math.random() < 0.35) bucati.arunca(S.pamant, V(nou, 0.9, BENZI[banda]), V(nou + 1.2, 0.05, BENZI[banda]), { arc: 0.35, risipa: 1.4, durata: 0.5 });
        if (nou > CAPAT - 0.12) strange();
      }
    },
    jos(e) {
      de = { x: e.clientX, y: e.clientY, tras: false };
      // Lama ridicată e o piesă de sine stătătoare: se prinde și de lângă ea.
      const p = L.peSol(e, 0, BENZI[banda]), f = L.peEcran(V(p.x, p.y, p.z)), l = L.peEcran(varfLama().setY(1.2));
      if (A.stare === 'lama' && Math.hypot(f.x - l.x, f.y - l.y) < 85) { prins = { lama: true }; sunet.ia(); return; }
      const o = L.ceAtinge(e, [d.tot, gramezi[banda]], 150);
      prins = o ? { dx: x.x - L.peSol(e, 1, -30).x, o } : null;
      if (o === d.tot) sunet.ia();
    },
    misca(e) {
      if (!prins || A.stare === 'asteapta') return;
      de.tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12;
      if (!de.tras) return;
      if (prins.lama) { sus.k = Math.max(0, Math.min(1, 1 - (e.clientY - de.y) / 90)); d.lama(sus.k); if (sus.k < 0.45) { prins = null; coboara(); } return; }
      la = Math.max(PORNIRE, Math.min(OPRIRE, L.peSol(e, 1, -30).x + prins.dx));
    },
    sus(e) {
      const p = prins; prins = null;
      if (p?.lama && de.tras) { gsap.to(sus, { k: 1, duration: 0.25, onUpdate: () => d.lama(sus.k) }); return; }
      if (e.type === 'pointercancel' || A.stare === 'asteapta') { la = x.x; return; }
      if (p && !de.tras) { if (A.stare === 'lama') coboara(); else singur(); return; }
      if (p) la = x.x;
    },
    arata(stare) {
      const l = L.peEcran(varfLama());
      if (stare === 'lama') arataMana(L.peEcran(varfLama().setY(1.6)), { x: l.x, y: l.y + 70 }); else arataMana(L.peEcran(V(x.x, 1.4, BENZI[banda])), L.peEcran(V(CAPAT, 0.6, BENZI[banda])));
    },
    pas(stare) { if (stare === 'lama') coboara(); else singur(); },
    proba: () => ({ banda, sus: sus.k, dozer: L.peEcran(V(x.x, 1.4, BENZI[banda])), lama: L.peEcran(varfLama()), margine: L.peEcran(V(MOVILA, 0.8, BENZI[banda])) }),
  };
}
