// Runda 3 a piscinei: apa s-a înverzit. Frunzele se strâng cu plasa, apa trece prin pompă și prin filtru, apoi urșii fac baie.
import { S, T, grup, corp, cutie, cilindru, sir, topeste } from './santier.js';
import { teava } from './unelte.js';
import { insira } from './bloc-banc.js';
import { inceput, privitor } from './creste-piscina.js';
import { leagana } from './creste-straturi.js';
import { GOL, DUNGA, LUCRURI, raza, urmareApa, FRUNZE, locFrunza, LOC_URS } from '../creste.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), VERDE = new T.Color('#5f8f2c'), ALBASTRU = new T.Color('#3fb2ff');
const inApa = (x, z) => V(GOL.x + x, DUNGA, GOL.z + z);
// Cât de verde e apa: 1 = plină de alge, 0 = curată.
const inverzeste = (apa, k) => { apa.m.color.copy(ALBASTRU).lerp(VERDE, k); apa.m.emissive.set('#1b7fd0').lerp(new T.Color('#2c4a10'), k); apa.m.opacity = 0.62 + 0.3 * k; };

// ---- plasa ---- Urmează degetul pe apă și ia frunzele peste care trece.
const frunzele = (A) => (gata) => {
  const { L, scena, facut, bucati } = A, { forma } = facut, culori = ['#c8842a', '#a8541e', '#d8a83a'].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, side: 2 }));
  const frunza = (i) => { const o = grup(corp(new T.SphereGeometry(0.25, 10, 6), culori[i % 3], [0, 0.02, 0]), cilindru(0.018, 0.24, culori[1], [0.34, 0.03, 0], 'x', 0.018, 5)); o.children[0].scale.set(1.3, 0.14, 0.75); return o; };
  const lista = sir(FRUNZE, (i) => { const [x, z] = locFrunza(forma, i), o = frunza(i); o.position.copy(inApa(x, z)); o.rotation.y = i * 1.7; scena.add(o); return o; });
  const cerc = topeste(grup(corp(new T.TorusGeometry(0.42, 0.045, 8, 26), S.usa2, [0, 0, 0], [Math.PI / 2, 0, 0]), corp(new T.SphereGeometry(0.4, 16, 6, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2), Object.assign(S.toc.clone(), { side: 2, transparent: true, opacity: 0.55 }), [0, 0, 0]), teava([[0.4, 0.03, 0.05], [1.05, 0.95, 0.3], [1.9, 2.1, 0.6]], 0.045, S.scandura, 12, 8)));
  const plasa = grup(cerc), acasa = V(GOL.x + 3.6, 0.41, GOL.z + 2.6), la = acasa.clone();
  plasa.position.copy(acasa); scena.add(plasa);
  let tine = false, singur = null;
  const ramase = () => lista.filter((f) => !f.luata);
  function ia(f) {
    f.luata = true;
    sunet.sus(); bucati.scantei(f.position.clone().setY(0.3));
    f.position.set((Math.random() - 0.5) * 0.35, -0.12, (Math.random() - 0.5) * 0.35); plasa.add(f);
    if (singur === f) singur = null;
    if (ramase().length) return;
    A.sta(); tine = false; singur = null; la.copy(acasa).setY(1.6);
    A.bine(V(GOL.x, 0.8, GOL.z));
    gsap.delayedCall(0.6, () => gsap.to(plasa.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, onComplete: () => { plasa.visible = false; } }));
    gsap.delayedCall(1.2, gata);
  }
  const spre = (e) => { const p = L.peSol(e, DUNGA, -30), u = Math.atan2(p.z - GOL.z, p.x - GOL.x), r = Math.min(raza(forma, u) - 0.35, Math.hypot(p.x - GOL.x, p.z - GOL.z)); return V(GOL.x + r * Math.cos(u), DUNGA + 0.05, GOL.z + r * Math.sin(u)); };
  gsap.delayedCall(2, () => A.cere('frunze', 'creste-frunze'));
  return {
    cadru(s, t) {
      if (singur) la.copy(singur.position).setY(DUNGA + 0.05);
      plasa.position.lerp(la, 1 - Math.exp(-s * (singur ? 5 : 14)));
      lista.forEach((f, i) => { if (!f.luata) { f.position.y = DUNGA + 0.02 + 0.03 * Math.sin(t * 1.6 + i); f.rotation.y += s * 0.12; } });
      if (A.stare !== 'frunze' || !(tine || singur)) return;
      const f = ramase().find((o) => Math.hypot(o.position.x - plasa.position.x, o.position.z - plasa.position.z) < 0.5);
      if (f) ia(f);
    },
    jos(e) { tine = true; singur = null; la.copy(spre(e)); sunet.ia(); },
    misca(e) { if (tine) la.copy(spre(e)); },
    // Ridicat prea repede, plasa mai ajunge până la frunza atinsă.
    sus(e) { if (!tine) return; tine = false; if (e.type === 'pointercancel') return; const p = spre(e), f = ramase().sort((a, b) => a.position.distanceTo(p) - b.position.distanceTo(p))[0]; if (f && f.position.distanceTo(p) < 0.9) singur = f; },
    arata() { const [a, b] = ramase(); arataMana(L.peEcran(a), b && L.peEcran(b)); },
    pas() { singur ??= ramase()[0]; },
    proba: () => ({ frunze: ramase().map((f, i) => ({ id: i, ...L.peEcran(f) })) }),
  };
};

// ---- pompa și filtrul ----
export const POMPA_P = V(GOL.x - 2.3, 0, GOL.z + 4), FILTRU = V(GOL.x + 2.1, 0, GOL.z + 4);
export function pompa() {
  const elice = topeste(grup(sir(3, (i) => { const o = cutie(0.12, 0.52, 0.03, S.rosu); o.rotation.z = (i * Math.PI) / 3; return o; })));
  elice.position.set(0, 0.62, 0.47); elice.userData.invarte = true;
  const g = grup(topeste(grup(cutie(1.5, 0.12, 0.9, S.beton, [0, 0.06, 0]), cilindru(0.42, 0.85, S.usa2, [0, 0.62, 0], 'z', 0.42, 24), cilindru(0.33, 0.04, S.toc, [0, 0.62, 0.43], 'z', 0.33, 24), [-1, 1].map((k) => cilindru(0.13, 0.4, S.tabla, [k * 0.55, 0.55, 0], 'x', 0.13, 14)))), elice);
  g.position.copy(POMPA_P);
  return Object.assign(g, { elice });
}
// Filtrul: apa trece prin nisip, iar mizeria rămâne sus.
export function filtrul() {
  const sticla = new T.MeshStandardMaterial({ color: '#d8eef4', roughness: 0.1, transparent: true, opacity: 0.35 }), murdar = new T.MeshStandardMaterial({ color: '#4f6b26', roughness: 1 });
  const mal = cilindru(0.5, 0.16, murdar, [0, 0, 0], 'y', 0.5, 24);
  mal.position.y = 0.98; mal.scale.y = 0.01;
  const g = grup(topeste(grup(cilindru(0.66, 0.12, S.beton, [0, 0.06, 0], 'y', 0.66, 28), cilindru(0.5, 0.78, S.nisip, [0, 0.52, 0], 'y', 0.5, 28), cilindru(0.56, 0.12, S.usa2, [0, 1.46, 0], 'y', 0.5, 28), cilindru(0.57, 0.1, S.usa2, [0, 0.17, 0], 'y', 0.57, 28), [-1, 1].map((k) => cilindru(0.12, 0.3, S.tabla, [k * 0.62, k < 0 ? 1.2 : 0.35, 0], 'x', 0.12, 14)))), cilindru(0.55, 1.25, sticla, [0, 0.8, 0], 'y', 0.55, 28), mal);
  g.position.copy(FILTRU);
  return Object.assign(g, { strange(k) { mal.scale.y = Math.max(0.01, k); } });
}
const CURAT = new T.Color('#3fb2ff');
// Apa pleacă din piscină, trece pe unde o duce copilul și se întoarce. Fără pompă nu se mișcă; fără filtru rămâne verde.
const circuitul = (A) => (gata) => {
  const { L, scena, facut } = A, { forma, apa } = facut, p = facut.pompa = pompa(), f = facut.filtru = filtrul();
  const mal = (u, afara) => { const r = raza(forma, u) + afara; return [GOL.x + r * Math.cos(u), GOL.z + r * Math.sin(u)]; }, [ox, oz] = mal(2.35, 0.12), [ix, iz] = mal(0.8, 0.12);
  // Pe unde intră (`de`) și iese (`la`) apa din fiecare; piscina are gura din stânga și pe cea din dreapta.
  const NOD = { bazin: { la: V(ox, 0.2, oz), de: V(ix, 0.2, iz), arata: V(ix, 0.2, iz) }, pompa: { de: POMPA_P.clone().add(V(-0.75, 0.55, 0)), la: POMPA_P.clone().add(V(0.75, 0.55, 0)), arata: POMPA_P.clone().add(V(0, 0.6, 0)) }, filtru: { de: FILTRU.clone().add(V(-0.77, 1.2, 0)), la: FILTRU.clone().add(V(0.77, 0.35, 0)), arata: FILTRU.clone().add(V(0, 0.8, 0)) } };
  const gura = (v) => topeste(grup(cilindru(0.17, 0.34, S.tabla, [v.x, 0.16, v.z], 'y', 0.17, 18), corp(new T.TorusGeometry(0.2, 0.05, 8, 20), S.galben, [v.x, 0.33, v.z], [Math.PI / 2, 0, 0])));
  for (const o of [p, f]) { scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.8)' }); }
  const iesire = gura(NOD.bazin.la), intrare = gura(NOD.bazin.de);
  scena.add(iesire, intrare);
  const prin = [], tevi = [], bobite = sir(18, () => { const o = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), new T.MeshBasicMaterial({ toneMapped: false })); o.visible = false; scena.add(o); return o; });
  let mers = -1, drum = null, trece = 0, tras = false, ultim = null, apasat = null;
  function teavaNoua(de, la) {
    const a = NOD[de].la, b = NOD[la].de, h = Math.max(a.y, b.y) + 0.12, m = new T.MeshStandardMaterial({ color: '#e9ecec', roughness: 0.4 }), pct = [a.toArray(), [a.x + (b.x - a.x) * 0.3, h, a.z + (b.z - a.z) * 0.3 + 0.1], [a.x + (b.x - a.x) * 0.7, h, a.z + (b.z - a.z) * 0.7 + 0.1], b.toArray()], o = teava(pct, 0.1, m, 30, 10);
    scena.add(o); o.pct = pct;
    return o;
  }
  const cere = () => A.cere('circuit', 'creste-circuit');
  function leaga(id) {
    const ce = urmareApa(prin, id);
    if (ce === 'nimic') { A.atins(); return; }
    const t = teavaNoua(prin.at(-1) ?? 'bazin', id);
    tevi.push(t);
    sunet.prinde();
    // Fără pauză între noduri: un deget iute trece prin toate dintr-o mișcare.
    if (ce === 'leaga') { prin.push(id); A.bucati.scantei(NOD[id].arata); A.cere('circuit', 'creste-circuit', false); return; }
    A.sta();
    tras = false;
    const c = tevi.flatMap((q) => q.pct.map((v) => V(...v)));
    drum = new T.CatmullRomCurve3(c); trece = prin.includes('filtru') ? NOD.filtru.arata.x : Infinity;
    if (ce === 'sta') {
      // Fără pompă, apa nu are cine s-o împingă.
      sunet.aer(); gsap.fromTo(t.position, { y: 0 }, { y: 0.05, duration: 0.08, repeat: 7, yoyo: true });
      gsap.delayedCall(0.4, () => A.voce.spune('creste-sta', false));
      gsap.delayedCall(2.2, desfa);
      return;
    }
    mers = 0; sunet.pompa();
    if (ce === 'verde') { gsap.delayedCall(1.6, () => { A.voce.spune('creste-verde', false); sunet.hihi(); }); gsap.delayedCall(3.6, desfa); return; }
    const u = { k: 1 };
    gsap.to(u, { k: 0, duration: 3, delay: 1.1, ease: 'sine.inOut', onUpdate() { inverzeste(apa, u.k); f.strange(1 - u.k); } });
    gsap.delayedCall(4.2, () => { A.bine(V(GOL.x, 0.8, GOL.z)); });
    gsap.delayedCall(5, gata);
  }
  // Doar ultima țeavă se scoate: ce era bun rămâne.
  function desfa() { mers = -1; bobite.forEach((o) => { o.visible = false; }); A.sterge(tevi.pop()); cere(); }
  const langa = (e, cat) => {
    const q = L.peSol(e, 0.5, -30), d = L.peEcran(V(q.x, q.y, q.z)), apro = Object.entries(NOD).map(([id, n]) => { const s = L.peEcran(n.arata); return { id, d: Math.hypot(s.x - d.x, s.y - d.y) }; }).sort((a, b) => a.d - b.d)[0];
    return apro.d < cat ? apro.id : null;
  };
  gsap.delayedCall(0.8, cere);
  return {
    cadru(s) {
      if (mers < 0) return;
      mers += s;
      p.elice.rotation.z -= s * 9;
      sunet.bucla('apa', 0.4);
      bobite.forEach((o, i) => { const k = (mers * 0.24 - i / bobite.length + 1) % 1, q = drum.getPoint(k); o.visible = mers * 0.24 > i / bobite.length; o.position.copy(q); o.position.y += 0.02; o.scale.setScalar(1.15); o.material.color.copy(prin.includes('filtru') && k > drumFiltru() ? CURAT : VERDE); });
    },
    jos(e) { ultim = null; tras = true; apasat = null; const id = langa(e, 95); if (id === 'bazin' && prin.length < 2) apasat = { x: e.clientX, y: e.clientY }; else if (id && id !== (prin.at(-1) ?? 'bazin')) { ultim = id; leaga(id); } else if (!id && L.ceAtinge(e, [apa], 0)) apasat = { x: e.clientX, y: e.clientY }; },
    misca(e) { if (!tras || A.stare !== 'circuit') return; const id = langa(e, 70); if (id === 'bazin' && prin.length < 2) return; if (id && id !== ultim && id !== (prin.at(-1) ?? 'bazin')) { ultim = id; leaga(id); } },
    // Apa atinsă închide cercul abia la ridicare: din ea poate începe și o tragere. La fel gura piscinei, cât lipsește ceva: drumul spre filtru trece pe lângă ea.
    sus(e) { const a = apasat, trasese = tras; tras = false; ultim = apasat = null; if (a && e.type !== 'pointercancel' && A.stare === 'circuit' && prin.length && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 12) leaga('bazin'); else if (trasese && e.type !== 'pointercancel' && A.stare === 'circuit' && prin.length === 1 && langa(e, 70) === 'bazin') leaga('bazin'); },
    arata() { const ramas = ['pompa', 'filtru'].find((id) => !prin.includes(id)); arataMana(L.peEcran(prin.length ? NOD[prin.at(-1)].la : NOD.bazin.la), L.peEcran(ramas ? L_MIJ(ramas) : NOD.bazin.arata)); },
    pas() { leaga(['pompa', 'filtru'].find((id) => !prin.includes(id)) ?? 'bazin'); },
    proba: () => ({ prin: [...prin], noduri: Object.fromEntries(Object.entries(NOD).map(([id, n]) => [id, L.peEcran(n.arata)])) }),
  };
  function L_MIJ(id) { return NOD[id].arata; }
  // A câta parte din drum e până la filtru.
  function drumFiltru() { return (prin.indexOf('filtru') + 1) / (prin.length + 1); }
};

// ---- baia ---- Fiecare urs atins (sau tras) urcă scara, alunecă și rămâne în apă.
const baia = (A, primul) => (gata) => {
  const { L, scena, facut, bucati } = A, tob = facut.tobogan, ursi = [primul, privitor(A, GOL.x + 4.4, GOL.z + 3.4)], inauntru = [];
  ursi[1].scale.setScalar(0.8);
  let merge = false;
  const cere = () => A.cere('baie', 'creste-baie');
  function du(u) {
    if (!u || merge || inauntru.includes(u)) return;
    merge = true; A.sta();
    const jos = tob.localToWorld(V(2.3, 0, 0)), sus = tob.localToWorld(V(1.75, 1.62, 0)), marg = V(GOL.x, 0, GOL.z - 3.1);
    const t = u.mergi([[GOL.x + 3.4, 0, GOL.z - 2.7], [marg.x, 0, marg.z], [jos.x, 0, GOL.z - 1.6], [jos.x, 0, jos.z], [sus.x, sus.y, sus.z]], 6.5), k = { k: 0.05 }, i = inauntru.length, [x, z] = LOC_URS[i];
    gsap.delayedCall(t + 0.1, () => { sunet.fas(); gsap.to(u.rotation, { y: Math.PI / 2, x: -0.35, duration: 0.2 }); u.picioare.forEach((q) => { q.rotation.x = -1.3; }); u.brate.forEach((q, j) => { q.rotation.z = (j ? 1 : -1) * 2.4; }); });
    gsap.to(k, { k: 1, duration: 0.9, delay: t + 0.25, ease: 'power1.in', onUpdate() { const q = tob.localToWorld(tob.drum.getPoint(k.k)); u.position.set(q.x, q.y - 0.12, q.z); }, onComplete() {
      const la = inApa(x, z), de = u.position.clone(), v = { k: 0 };
      gsap.to(v, { k: 1, duration: 0.45, ease: 'none', onUpdate() { u.position.lerpVectors(de, V(la.x, DUNGA - 0.62, la.z), v.k); u.position.y += Math.sin(v.k * Math.PI) * 0.45; }, onComplete() {
        sunet.pleosc(); sunet.hihi();
        for (let n = 0; n < 34; n++) bucati.arunca(S.apa, V(la.x, DUNGA + 0.1, la.z), V(la.x, DUNGA, la.z), { arc: 1.1, risipa: 3, durata: 0.7, marime: 1.4 });
        u.rotation.set(0, i ? -0.3 : 0.3, 0); u.picioare.forEach((q) => { q.rotation.x = 0; });
        u.saluta(); inauntru.push(u); merge = false;
        if (inauntru.length === ursi.length) { A.bine(V(GOL.x, 1, GOL.z)); gsap.delayedCall(0.5, gata); } else gsap.delayedCall(0.4, cere);
      } });
    } });
  }
  const urmatorul = () => ursi.find((u) => !inauntru.includes(u));
  let prins = null;
  gsap.delayedCall(0.7, cere);
  return {
    cadru(s, t) { inauntru.forEach((u, i) => { u.position.y = DUNGA - 0.62 + 0.04 * Math.sin(t * 1.8 + i * 2); }); },
    jos(e) { prins = L.ceAtinge(e, [...ursi.filter((u) => !inauntru.includes(u)), tob], 130); if (prins) sunet.ia(); }, misca() {},
    sus(e) { const u = prins; prins = null; if (u && e.type !== 'pointercancel') du(u === tob ? urmatorul() : u); },
    arata: () => arataMana(L.peEcran(urmatorul().position.clone().setY(0.7)), L.peEcran(tob.localToWorld(V(1.7, 1.5, 0)))),
    pas: () => du(urmatorul()),
    proba: () => ({ ursi: ursi.filter((u) => !inauntru.includes(u)).map((u, i) => ({ id: i, ...L.peEcran(u.position.clone().setY(0.6)) })), tobogan: L.peEcran(tob.localToWorld(V(1.2, 1.3, 0))) }),
  };
};

export function baiaUrsilor(A) {
  const { facut } = A, plutesc = facut.lucruri.filter((o) => LUCRURI[o.fel]);
  inceput(A);
  inverzeste(facut.apa, 1);
  const urs = privitor(A), r = insira(A, [frunzele(A), circuitul(A), baia(A, urs)], () => A.bravo('creste-curata', 3.4)), { cadru } = r;
  return { ...r, cadru(s, t) { cadru(s, t); leagana(plutesc, t); } };
}
