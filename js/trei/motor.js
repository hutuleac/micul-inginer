// „Cum merge motorul?”, rundele 3D. 1: apeși START și motorul prinde viață. 2: ții pedala și asculți turația.
// 3: motorul învârte o roată, iar frâna strânge discul și o oprește. 4–8 își au pașii în motor-runde.js, 10–14 în motor-ingrijire.js și motor-cutie.js.
import { creeazaLumea } from './lume.js';
import * as T from '../../lib/three.min.js';
import { motorul, bordul, BORD, Z } from './motor-piese.js';
import { roata, ROATA } from './motor-roata.js';
import { RUNDE } from './motor-runde.js';
import { creeazaPraful } from './particule.js';
import { creeazaMotorul, creeazaRoata, peEcran, LIMITA, RALANTI } from '../turatie.js';
import { creeazaCalitatea } from '../calitate.js';
import { apropie, arc } from '../dinamica.js';
import { gest, punctSvg } from '../atinge.js';
import { MAI_DEPARTE } from '../desen.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { rundaGata } from '../sarbatoare.js';

const MAI = { x: 1046, y: 640 }, DE_TURAT = 2.2, REPEDE = 3600; // câte secunde peste 3.500 rot/min; de unde roata merge destul de repede ca să se vadă frâna
const calitate = creeazaCalitatea(); // rămâne de la o rundă la alta
// Camera: unghi în jurul motorului, înălțime, distanță și punctul privit. Mai aproape de 4, motorul trece prin bord.
const CADRE = {
  tot: { a: 0.12, h: 1.35, d: 9.3, x: 0.3, y: 0.42 },
  aproape: { a: 0.3, h: 0.9, d: 6.4, x: 0.45, y: 0.5 },
  drum: { a: 0.1, h: 1.1, d: 9.6, x: 2.55, y: 0.36 },
  frana: { a: 0.5, h: 0.8, d: 5.4, x: ROATA.x - 0.15, y: -0.32 },
  rezervor: { a: -0.16, h: 0.45, d: 5.4, x: -2.95, y: -0.36 },
  turbo: { a: 0.05, h: 1.3, d: 4.1, x: 2.3, y: 0.84 },
  cilindru: { a: 0.1, h: 1.0, d: 4.1, x: -0.95, y: 0.8 },
  scantei: { a: 0.05, h: 1.0, d: 6.2, x: 0, y: 0.7 },
  apa: { a: 0.02, h: 1.0, d: 6.9, x: -1.45, y: 0.66 },
  ulei: { a: 0.1, h: 1.25, d: 8.4, x: 0.2, y: 0.66 },
  cutie: { a: 0.08, h: 1.15, d: 9.9, x: 4.5, y: 0.26 },
  turat: { a: 0.16, h: 1.15, d: 9.5, x: 0.62, y: 0.42 },
};
// Înclinarea camerei când tragi în sus sau în jos; de la ce unghi motorul nu mai stă cu fața și zonele de pe el nu se ating.
const INCLINAT = [-0.1, 0.7], DIN_FATA = 0.75, TUR = 2 * Math.PI;
const ture = (a) => a - TUR * Math.round(a / TUR), lin = (k) => k * k * (3 - 2 * k);

export function porneste(svg, panza, { voce, gata, runda }) {
  const cuFrana = runda === 2, alta = RUNDE[runda], lat = cuFrana || !!alta?.lat;
  const L = creeazaLumea(svg, panza, { departe: 80, umbre: lat ? 6 : 4.6, podeaGoala: false, atelier: true }), { scena, ochi, tinta, masa } = L;
  const m = motorul(alta?.piese), b = bordul(cuFrana, alta?.bord), fum = creeazaPraful(scena, 260, { fum: true }), M = creeazaMotorul(), R = cuFrana && creeazaRoata(M), Rm = cuFrana && roata();
  if (Rm) scena.add(Rm.g);
  L.calitate(calitate.acum);
  calitate.odihna();
  scena.add(m.g);
  // Rundele 10–14 aduc piese noi: ca desenările să nu crească, din motor face umbră doar blocul, nu și ce se mișcă în el.
  if (runda > 8) m.bloc.children.slice(1).forEach((o) => o.traverse((q) => { q.castShadow = false; }));
  const podium = new T.Mesh(new T.RoundedBoxGeometry(alta?.lat ?? (cuFrana ? 11.4 : 8.6), 0.14, 2.5, 4, 0.05), new T.MeshStandardMaterial({ color: '#15181a', roughness: 0.62, metalness: 0 }));
  podium.position.set(alta?.lat ? (alta.lat - 7.9) / 2 : cuFrana ? 1.75 : 0.35, -1.13, -0.1);
  podium.receiveShadow = true;
  scena.add(podium);
  // Văzut din jur, motorul se rotește în mijlocul standului, de destul de departe ca niciun capăt să nu treacă prin cameră.
  const IMPREJUR = { h: 1.4, d: 0.8 * podium.geometry.parameters.width + 3.5, x: podium.position.x, y: 0.42 };
  masa.add(b.g);
  L.lumineaza(alta?.lat ? 4.3 : cuFrana ? 2.4 : 0.3, 0);

  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="comenzi"><circle id="b-start" class="piesa atins" r="78" role="button" aria-label="Pornește motorul"/><rect id="b-pedala" class="piesa atins" x="-70" y="-88" width="140" height="176" role="button" aria-label="Pedala de accelerație"/>${cuFrana ? '<rect id="b-frana" class="piesa atins" x="-80" y="-80" width="160" height="160" role="button" aria-label="Pedala de frână"/>' : ''}</g>
    <g transform="translate(${MAI.x} ${MAI.y})"><g id="mai" class="piesa" role="button" aria-label="Mai departe">${MAI_DEPARTE}</g></g>
    ${new URLSearchParams(globalThis.location?.search).has('proba') ? '<text id="cadre" x="170" y="40" font-size="22" font-family="system-ui" fill="#fff"/>' : ''}`);
  const $ = (s) => svg.querySelector(s);
  gsap.set('#mai', { autoAlpha: 0 });

  let stare = 'asteapta', u = 200, tinut = false, tras = null, pedala = 0, tine = 0, apasat = 0, inchis = 0, rotit = 0, palete = 0, prins = 0, cald = 0, fumat = 0, intoarce = false, inclinat = 0, iuteala = 0, laRosu = 0, timpul = 0, reusit = false, cate = 0, sumaMs = 0, joaca = null, frana = 0, peFrana = false, joacaFrana = null, rotitRoata = 0, dinainte = 'oprit';
  const tremur = arc(26, 0.16), cam = Object.fromEntries(Object.entries(CADRE[cuFrana ? 'drum' : 'tot']).map(([k, x]) => [k, { x, v: 0 }]));
  let cadrul = 'tot', prezentarea = null;
  const aplecat = { x: 0, v: 0 };

  // Unde se văd butoanele 3D pe ecran, la orice proporție.
  const locuri = {};
  function asazaZonele() {
    for (const [k, id] of [['start', '#b-start'], ['pedala', '#b-pedala'], ...(cuFrana ? [['frana', '#b-frana']] : [])]) {
      ochi.updateMatrixWorld(true);
      locuri[k] = L.peEcran(new T.Vector3(...BORD[k], Z).applyMatrix4(masa.matrixWorld));
      $(id).setAttribute('transform', `translate(${locuri[k].x} ${locuri[k].y})`);
    }
  }
  // Zone de atins pe motor sau pe tavă: urmează în fiecare cadru punctul lor din scenă.
  const zone = [];
  function zona(nume, punct, l, h, gesturi) {
    $('#comenzi').insertAdjacentHTML('beforeend', `<rect class="piesa atins" x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" role="button" aria-label="${nume}"/>`);
    const el = $('#comenzi').lastElementChild, z = { punct, el, peMotor: true, activa(da) { el.style.display = da ? '' : 'none'; } };
    zone.push(z);
    gest(svg, el, gesturi);
    return z;
  }
  const cere = (nou, id) => { if (reusit) return; stare = nou; if (E && nou !== 'pedala' && nou !== 'start') inFata(); voce.spune(id); indiciu.asteapta(); };
  // Ce văd și ce pot conduce rundele din motor-runde.js.
  const J = {
    L, m, M, fum, cere, zona, inFata: () => inFata(), bord: { start: 1, gaz: 1 }, palete: 0, smucitura: 0, cadrul: 'tot', bordul: b,
    get stare() { return stare; }, get timpul() { return timpul; }, get indiciu() { return indiciu; },
    reuseste: () => reuseste(), preia(unghi) { u = unghi; }, spune: (id) => voce.spune(id, false), atins: () => indiciu.atins(),
    asteapta() { stare = 'asteapta'; indiciu.opreste(); }, dupa: (t, f) => gsap.delayedCall(t, f),
    peMasa(q, z) { const p = new DOMPoint(q.x, q.y).matrixTransform(svg.getScreenCTM()); return L.peMasa({ clientX: p.x, clientY: p.y }, z); },
  };
  const E = alta?.pasi(J), jos = { start: E?.start === false ? 0 : 1, gaz: E?.gaz === false ? 0 : 1 };
  Object.assign(J.bord, jos);
  if (E) Object.assign(cam, Object.fromEntries(Object.entries(CADRE[E.cadru0]).map(([k, x]) => [k, { x, v: 0 }])));


  // ---- START ----
  function apasaStart() {
    if (stare === 'asteapta' && !M.n) return;
    sunet.clic();
    gsap.timeline().to({}, { duration: 0.09, onUpdate() { apasat = this.progress(); } }).to({}, { duration: 0.16, onUpdate() { apasat = 1 - this.progress(); } });
    if (M.stare !== 'oprit') { if (reusit) M.opreste(); return; }
    M.start();
    if (!E) cadrul = 'aproape';
    if (stare === 'start') { stare = 'porneste'; indiciu.opreste(); voce.taci(); }
  }
  function aPornit() {
    if (E) { if (!reusit) { if (stare === 'start' || stare === 'porneste') J.asteapta(); E.aPornit(); } return; }
    gsap.delayedCall(2.4, () => { cadrul = 'tot'; });
    if (stare !== 'porneste') return;
    gsap.delayedCall(1.1, () => voce.spune('motor-pornit', false));
    gsap.delayedCall(3.6, reuseste);
  }
  function reuseste() {
    if (reusit) return;
    reusit = true;
    stare = 'final';
    rundaGata(svg);
    if (E) { if (E.final) gsap.delayedCall(0.8, () => voce.spune(E.final, false)); indiciu.opreste(); } else if (runda) gsap.delayedCall(cuFrana ? 0.2 : 1.2, () => voce.spune(cuFrana ? 'motor-oprit' : 'motor-turat', false));
    // Săgeata apare, dar motorul rămâne al copilului cât vrea.
    gsap.delayedCall(1, () => { gsap.fromTo('#mai', { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }); indiciu.asteapta(); });
  }

  // ---- pedala: cât ții, cât tragi în jos ----
  const calca = (v) => { lasaFrana(); joacaFrana?.kill(); joaca?.kill(); joaca = null; tras = v; tinut = true; };
  const ridicaPiciorul = () => { if (tinut && M.turbo > 0.25) sunet.turbo(M.turbo); tinut = false; tras = null; };
  function apasareScurta() { calca(0.9); joaca = gsap.delayedCall(E?.tap ?? 1.5, ridicaPiciorul); }
  let y0 = 0, t0 = 0;
  gest(svg, $('#b-pedala'), {
    activ: () => stare !== 'asteapta' && J.bord.gaz > 0,
    incepe(q) { y0 = q.y; t0 = timpul; calca(null); indiciu.atins(); },
    misca(q) { tras = Math.max(0.05, Math.min(1, 0.55 + (q.y - y0) / 110)); },
    atinge() { if (timpul - t0 < 0.28) apasareScurta(); else ridicaPiciorul(); },
    lasa: ridicaPiciorul,
  });
  // ---- frâna: cât ții pedala, plăcuțele strâng discul ----
  const calcaFrana = () => { joacaFrana?.kill(); joacaFrana = null; peFrana = true; ridicaPiciorul(); };
  const lasaFrana = () => { peFrana = false; };
  // O simplă atingere frânează cât să se vadă.
  function franaScurta() { calcaFrana(); joacaFrana = gsap.delayedCall(1.3, lasaFrana); }
  let tf = 0;
  if (cuFrana) gest(svg, $('#b-frana'), { activ: () => stare !== 'asteapta', incepe() { tf = timpul; calcaFrana(); indiciu.atins(); }, atinge() { if (timpul - tf < 0.28) franaScurta(); else lasaFrana(); }, lasa: lasaFrana });
  // Întâi prinde viteză, apoi frânează; dacă roata s-a oprit singură, o ia de la capăt.
  let sOprit = 0;
  function urmaresteFrana(s) {
    if (stare === 'pedala' && R.v > REPEDE) cere('frana', 'motor-frana');
    else if (stare === 'frana') {
      if (R.v < 60 && peFrana) { stare = 'asteapta'; indiciu.opreste(); gsap.delayedCall(0.7, reuseste); } else if (R.v < 900 && !peFrana && frana < 0.01) cere('pedala', 'motor-roata');
    }
    // Camera vine la disc cât frânezi și pleacă înapoi când accelerezi.
    sOprit = peFrana ? 1.6 : Math.max(0, sOprit - s);
    cadrul = sOprit > 0 && !tinut ? 'frana' : 'drum';
  }
  $('#b-start').addEventListener('pointerup', apasaStart);
  $('#mai').addEventListener('pointerup', () => { if (reusit) gata(); });

  // ---- te uiți în jur: tragi de motor ----
  let deget = null;
  let deFata = null;
  const dinFata = () => Math.abs(ture(rotit)) < DIN_FATA;
  // Înapoi cu fața, pe drumul cel mai scurt; cât timp degetul rotește motorul, așteaptă să se ridice.
  function inFata() {
    if (deget) { intoarce = true; return; }
    intoarce = false; iuteala = 0;
    rotit = TUR * Math.round(rotit / TUR); inclinat = 0;
  }
  svg.onpointerdown = (e) => { indiciu.atins(); deFata?.kill(); if (!e.target.closest?.('.piesa')) { const q = punctSvg(svg, e.clientX, e.clientY); prezentarea?.kill(); deget = { id: e.pointerId, x: q.x, y: q.y, t: e.timeStamp }; iuteala = 0; } };
  svg.onpointermove = (e) => {
    if (deget?.id !== e.pointerId) return;
    const q = punctSvg(svg, e.clientX, e.clientY), d = (deget.x - q.x) / 230, dt = Math.max(4, e.timeStamp - deget.t) / 1000;
    rotit += d;
    inclinat = Math.max(INCLINAT[0], Math.min(INCLINAT[1], inclinat + (q.y - deget.y) / 330));
    iuteala += (Math.max(-7, Math.min(7, d / dt)) - iuteala) * 0.4;
    Object.assign(deget, { x: q.x, y: q.y, t: e.timeStamp });
  };
  svg.onpointerup = svg.onpointercancel = (e) => { if (deget?.id !== e.pointerId) return; if (e.timeStamp - deget.t > 90) iuteala = 0; deget = null; if (intoarce) inFata(); };

  let scartait = false;
  function sunete(s) {
    if (M.stare === 'demaror') { sunet.bucla('demaror', 0.35 + 0.3 * Math.sin(timpul * 21)); }
    // La limită, motorul ține tonul cel mai înalt; că de acolo nu se mai poate, arată turometrul.
    laRosu = M.taie ? 0.25 : Math.max(0, laRosu - s);
    if (M.stare === 'pornit') sunet.bucla('motor', laRosu ? 1 : Math.max(0, Math.min(1, (M.n - 700) / (LIMITA - 700))));
    if (M.turbo > 0.12) sunet.bucla('aspira', M.gaze * 1.4);
    if (cuFrana) {
      const iute = R.v / LIMITA;
      if (iute > 0.03) sunet.bucla('rulare', iute * 0.7);
      if (frana > 0.2 && iute > 0.02) sunet.bucla('placute', frana * (0.25 + iute));
      if (frana > 0.4 && iute > 0.45 && !scartait) { sunet.scrasnet(); scartait = true; }
      if (!peFrana) scartait = false;
    }
  }
  // Fumul iese cât gazele: puțin la ralanti, mult și mai închis când accelerezi.
  function iesFumul(s) {
    fumat += s * (M.stare === 'pornit' ? 5 + 95 * M.gaze : 0);
    const des = Math.min(1, M.gaze * 1.8);
    for (; fumat > 1; fumat--) fum.pune(m.teava, { cat: 1, raza: 0.06, marime: 0.6 + 0.75 * des, culoare: des > 0.45 ? '#55585b' : des > 0.2 ? '#9a9da0' : '#d3d6d8', tare: 0.42 + 0.14 * des, sus: 0.45, iute: 0.06 + 0.16 * Math.random(), durata: 1.5, spre: new T.Vector3((0.55 + 1.15 * des) * (0.6 + 0.6 * Math.random()), 0.1 + 0.5 * des * Math.random(), lat ? -0.9 : 0.3) });
    fum.cadru(s);
  }
  function camera(s) {
    const c = CADRE[cadrul], w = 2.4;
    // Lăsat din deget, motorul se mai învârte puțin, apoi se oprește.
    if (!deget) { rotit += iuteala * s; iuteala *= Math.exp(-3.2 * s); }
    const f = lin(Math.max(0, Math.min(1, (Math.abs(ture(rotit)) - 0.3) / 0.9)));
    for (const k of Object.keys(c)) apropie(cam[k], k === 'a' ? c.a + rotit : c[k] + (IMPREJUR[k] - c[k]) * f, k === 'a' && (deget || Math.abs(iuteala) > 0.05) ? 9 : f ? 4 : w, s);
    apropie(aplecat, inclinat, deget ? 9 : w, s);
    const zg = 0.006 * Math.max(0, M.n / LIMITA - 0.3);
    const sus = cam.h.x - cam.y.x, raza = Math.hypot(cam.d.x, sus) * (1 + 0.3 * Math.max(0, aplecat.x)), e = Math.atan2(sus, cam.d.x) + aplecat.x;
    ochi.position.set(cam.x.x + raza * Math.cos(e) * Math.sin(cam.a.x) + zg * Math.sin(timpul * 71), cam.y.x + raza * Math.sin(e) + zg * Math.sin(timpul * 83), raza * Math.cos(e) * Math.cos(cam.a.x));
    tinta.set(cam.x.x, cam.y.x, -0.15);
    L.faraReflexie();
  }

  function cadru(_, dt) {
    const s = Math.min(0.05, dt / 1000), inainte = M.n;
    timpul += s;
    // Ținută pe loc, pedala coboară treptat până la capăt; trasă, stă unde e degetul.
    tine = tinut ? tine + s : 0;
    const vrea = !tinut ? 0 : tras ?? Math.min(1, 0.4 + tine * 0.45);
    pedala += (vrea - pedala) * Math.min(1, s * (vrea > pedala ? 11 : 15));
    if (cuFrana) {
      frana += ((peFrana ? 1 : 0) - frana) * Math.min(1, s * (peFrana ? 7 : 14));
      R.pas(s, pedala, frana);
      rotitRoata += peEcran(R.v) * 0.8 * s * (Math.PI / 180);
      Rm.pune(rotitRoata, frana, R.cald);
      // Discul încins scoate puțin fum, doar cât freacă.
      if (frana > 0.5 && R.v > 1200 && Math.random() < s * 26) fum.pune(Rm.freaca, { cat: 1, raza: 0.05, marime: 0.4, culoare: '#c9cccf', tare: 0.3, sus: 0.7, iute: 0.1, durata: 1 });
      urmaresteFrana(s);
    } else if (E?.mers) E.mers(s, pedala); else M.pas(s, pedala);
    if (dinainte === 'demaror' && M.stare === 'pornit') { sunet.aprinde(); aPornit(); }
    if (E && dinainte !== 'oprit' && M.stare === 'oprit' && M.lipsa) E.ratat();
    dinainte = M.stare;
    u += (E?.peEcran ?? peEcran)(M.n) * s;
    const cuMana = E?.cuMana?.();
    if (cuMana) { u = cuMana.u; m.pune(u, cuMana.arde, cuMana.doar); } else m.pune(u, M.stare === 'pornit' ? (M.taie ? 0 : Math.min(1, 0.25 + M.plin)) : M.n > 450 ? 0.5 : 0);
    prins += ((M.stare === 'demaror' ? 1 : 0) - prins) * Math.min(1, s * 18);
    m.demaror(prins, -u * 7 * (Math.PI / 180));
    palete += s * (M.n > 0 ? 2 + 26 * M.turbo : 0);
    m.turbina(palete + J.palete, Math.min(1, M.turbo * 1.6));
    // Metalul se încălzește și se răcește mult mai încet decât se schimbă turația.
    cald += (Math.min(1, M.gaze * 1.5) - cald) * Math.min(1, s * (M.gaze * 1.5 > cald ? 0.45 : 0.18));
    m.incalzeste(cald);
    // Blocul se răsucește pe suporți când turația sare și tremură la fiecare aprindere.
    const smuci = Math.max(-1, Math.min(1, (M.n - inainte) / Math.max(s, 1e-3) / 5000 + 6 * J.smucitura));
    J.smucitura = 0;
    m.bloc.rotation.x = tremur.pas(s, -0.013 * smuci + (M.n ? 0.0022 * Math.sin((u * Math.PI) / 90) : 0));
    if (E) {
      E.cadru(s);
      cadrul = J.cadrul;
      for (const k of ['start', 'gaz']) jos[k] += (J.bord[k] - jos[k]) * Math.min(1, s * 6);
      b.coboara(jos);
      $('#b-start').style.display = J.bord.start ? '' : 'none';
      $('#b-pedala').style.display = J.bord.gaz ? '' : 'none';
    } else if (cuFrana || !runda || stare === 'final') { /* camera e condusă de START */ } else cadrul = M.n > 2600 ? 'turat' : 'tot';
    if (!E && !cuFrana && stare === 'pedala' && M.n > 3500) { inchis += s; if (inchis > DE_TURAT) { indiciu.opreste(); reuseste(); } }
    b.arata(M.n, J.pedala ?? pedala, apasat, M.stare === 'oprit' ? '#ff2a12' : '#ff8a1a', frana);
    b.pulsLumina(stare === 'start' ? 0.9 + 0.8 * Math.sin(timpul * 5) : 0.8);
    b.limita(M.stare === 'pornit' ? laRosu * 4 : 0, timpul);
    sunete(s);
    iesFumul(s);
    camera(s);
    for (const z of zone) { const p = L.peEcran(z.punct()); z.el.setAttribute('transform', `translate(${p.x} ${p.y})`); if (z.peMotor) z.el.style.pointerEvents = dinFata() ? '' : 'none'; }
    L.deseneaza();
    const treapta = calitate.pas(dt);
    if (treapta) L.calitate(treapta);
    // Pentru proba pe tabletă (`?proba`): cadre pe secundă.
    if ($('#cadre')) { cate++; sumaMs += dt; if (sumaMs > 1000) { $('#cadre').textContent = `${Math.round((cate * 1000) / sumaMs)} cadre/s`; cate = sumaMs = 0; } }
  }

  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      const mana = () => { if (reusit || !E?.arata()) arataMana(reusit ? MAI : locuri[locuri[stare] ? stare : 'start']); };
      if (reusit || !E || dinFata()) mana(); else { inFata(); deFata = gsap.delayedCall(1.3, mana); }
    },
  });
  if (runda && !E) M.laRalanti();
  u = 200;
  // Prima dată motorul vine din spate și face aproape o tură: așa se vede că e întreg și că se poate roti.
  if (!runda) {
    const q = { a: -0.72 * TUR };
    rotit = q.a;
    Object.assign(cam.a, { x: CADRE.tot.a + q.a }); for (const k of ['h', 'd', 'x', 'y']) cam[k].x = IMPREJUR[k];
    prezentarea = gsap.to(q, { a: 0, duration: 3, ease: 'sine.inOut', onUpdate() { rotit = q.a; } });
  }
  camera(0);
  asazaZonele();
  addEventListener('resize', asazaZonele);
  gsap.ticker.add(cadru);
  gsap.delayedCall(runda ? 1 : 3.2, () => (E ? E.porneste() : runda ? cere('pedala', cuFrana ? 'motor-roata' : 'motor-pedala') : cere('start', 'motor-start')));
  return {
    pas() {
      if (reusit) gata();
      else if (E?.pas()) return;
      else if (stare === 'start') apasaStart();
      else if (stare === 'pedala') apasareScurta();
      else if (stare === 'frana') franaScurta();
    },
    opreste() {
      gsap.ticker.remove(cadru);
      removeEventListener('resize', asazaZonele);
      indiciu.opreste();
      prezentarea?.kill(); deFata?.kill();
      svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare, motor: M.stare, n: Math.round(M.n), turbo: M.turbo, gaze: M.gaze, pedala, frana, v: R ? Math.round(R.v) : 0, cald: R ? R.cald : 0, pixeli: calitate.acum.pixeli, rotit, inclinat, rosu: laRosu > 0, reusit, locuri, ralanti: RALANTI, ...E?.stare?.() }),
  };
}
