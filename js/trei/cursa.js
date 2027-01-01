// „Curse”: copilul își alege mașina, apoi o conduce cu degetul. Gazul e apăsat singur; fulgerele umplu turbo.
import { creeazaLumea } from './lume.js';
import { lumeaCursei, obiect, cil, cub, sfera, con, luce } from './cursa-lume.js';
import { creeazaLucrurile, peDrum } from './cursa-lucruri.js';
import { creeazaMasina } from './cursa-masina.js';
import { creeazaIncarcatura, closca, CURCUBEU } from './cursa-teluri.js';
import { incarcaMasinile, clipeste } from './masini.js';
import { creeazaPraful } from './particule.js';
import { cupa } from './cupa.js';
import { ursul } from './casa-urs.js';
import { RUNDE, TELURI, TUNEL, GARAJ, CIRCUITE, ENERGIE, deAles, circuit, creeazaCursa } from '../curse.js';
import { peCircuit, JUMATATE } from '../circuit.js';
import { creeazaCalitatea } from '../calitate.js';
import { amesteca } from '../logica.js';
import { punctSvg, piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { MAI_DEPARTE } from '../desen.js';
import * as sunet from '../sunet.js';
import { glas } from '../glas.js';
import { ROATA, PISTE, culoareaRotii, TEL } from '../desen-curse.js';
import { rundaGata } from '../sarbatoare.js';

const TURBO = { x: 1034, y: 640 }, HARTA = { x: 1010, y: 92 }, PRIVIRE = 50, CUM = { ploaie: 'ploaie', iarna: 'ninge', noroi: null, curse: null };
const MARI = { pompieri: 0.8, monstru: 0.86 };
const LINIE = 'stroke="#23404a" stroke-linecap="round" stroke-linejoin="round"';
const CULORI = { eu: '#ffd23c', altii: '#ffffff' };

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 900, umbre: 26, podeaGoala: false, afara: true }), { T, scena, ochi, tinta } = L;
  const V = (a) => new T.Vector3(...a), soare = scena.children.find((o) => o.isDirectionalLight), calitate = creeazaCalitatea();
  let R = { ...RUNDE[runda] }, W = null, K = null, lucruri = null, eu = null, altii = [], fum = null, urs = null, alese = [], decor = [];
  let stare = 'asteapta', t = 0, deget = null, spre = null, pilot = 0, privire = PRIVIRE, dep = 0, cerc = 0, zbor = 0, xOchi = 0, boxaFacuta = false, scutura = 0, rotire = 0, incheiat = false, atins = false, pagina = 0, ocupat = false;
  const camera = { p: new T.Vector3(), l: new T.Vector3(), u: new T.Vector3(0, 1, 0) };

  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="iuteala" pointer-events="none" opacity="0"></g><g id="stropi-ecran" pointer-events="none"></g>
    <g id="harta-cursei" pointer-events="none"></g>
    <g id="teluri" pointer-events="none"></g>
    <g id="turbo" role="button" aria-label="Turbo" transform="translate(${TURBO.x} ${TURBO.y})"><rect class="atins" x="-76" y="-76" width="152" height="152"/><g><circle r="62" fill="#23404a" fill-opacity=".72" stroke="#fff" stroke-width="5"/><g id="segmente"></g><path id="fulger-mare" d="M8 -38L-24 6H-3L-9 38L24 -8H3Z" fill="#ffe14a" ${LINIE} stroke-width="5"/></g></g>
    <g id="masini-pagini"></g><g id="cauciucuri"></g><g id="piste"></g><g id="final-cursa"></g>`);
  const $ = (s) => svg.querySelector(s);
  gsap.set(['#turbo', '#harta-cursei', '#masini-pagini', '#piste', '#final-cursa'], { autoAlpha: 0 });

  const dupa = (s, f) => gsap.delayedCall(s, f);
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  const arunca = (o) => { o.traverse((q) => { if (!q.userData.comun) q.geometry?.dispose(); }); o.removeFromParent(); };

  // ---- lumea și mașinile ----
  function construieste(pe, vreme) {
    if (W) { arunca(W.grup); [...scena.children, ...L.cerul.bolta.children].filter((o) => o.isPoints).forEach(arunca); } // și stelele, prinse de cer
    W = lumeaCursei(L, pe, { vreme });
    fum = creeazaPraful(scena, 260, { fum: true });
  }
  function goleste() {
    duce?.sterge(); duce = null; $('#teluri').innerHTML = '';
    altii.forEach((m) => m.sterge()); altii = [];
    decor.forEach(arunca); decor = [];
    lucruri?.toate.forEach((o) => { gsap.killTweensOf(o.bucati.flatMap((b) => [b.position, b.rotation, b.scale])); arunca(o.g); o.tel?.arunca?.(); });
    lucruri = null;
  }
  const masinaDin = (id) => { const m = creeazaMasina(id, MARI[id] ?? 1); m.g.traverse((o) => { o.userData.comun = true; }); scena.add(m.tot); return m; };
  const pufai = (p, alt) => fum.pune(p, alt);
  const inSpate = (m, x = 0) => m.in1.localToWorld(new T.Vector3(m.cutia.min.x, 0.2, x));

  // ---- 1. alege mașina ----
  // Trei odată, pe linia de start; la jocul liber, săgețile aduc altele.
  const idurile = () => (R.liber ? GARAJ[pagina] : R.masini);
  const locAles = (i, n) => ({ s: 7, x: (i - (n - 1) / 2) * 4.4 });
  function arataMasinile() {
    const ids = idurile();
    stare = 'asteapta'; ocupat = true;
    alese.forEach((m) => m.sterge());
    alese = [];
    return incarcaMasinile(ids).then(() => {
      if (incheiat) return;
      alese = ids.map((id, i) => {
        const m = masinaDin(id), { s, x } = locAles(i, ids.length);
        peDrum(m.tot, W.c, s, x * 1.05);
        m.in1.rotation.y = 0.42 * (i - (ids.length - 1) / 2) - 0.12;
        gsap.from(m.tot.position, { y: m.tot.position.y + 7, duration: 0.6, delay: 0.12 * i, ease: 'bounce.out', onStart: () => sunet.jos() });
        return m;
      });
      dupa(0.9, () => { ocupat = false; if (ids.length > 1) cere('alege', 'curse-alege'); else dupa(0.4, () => alegeMasina(alese[0])); });
    }).catch((e) => { console.warn('Mașinile nu se încarcă:', e); sunet.tuse(); if (incheiat) return; ocupat = false; if (pagina && R.liber) { pagina = 0; arataMasinile(); } });
  }
  function cadruAles() {
    const c = W.c, d = peCircuit(c, 21.5, 0, 3.9), l = peCircuit(c, 6, 0, 0.55);
    camera.p.set(...d.p); camera.l.set(...l.p); camera.u.set(0, 1, 0); privire = 42;
  }
  function alegeMasina(m) {
    if (!m || ocupat) return;
    ocupat = true; stare = 'asteapta'; indiciu.opreste(); ascundeMana();
    sunet.prinde();
    (m.id === 'politie' || m.id === 'pompieri' ? () => sunet.claxonMare() : glas(m.id).claxon)();
    const y = m.tot.position.y;
    gsap.timeline().to(m.tot.position, { y: y + 0.9, duration: 0.2, ease: 'power2.out' }).to(m.tot.position, { y, duration: 0.45, ease: 'bounce.out' });
    gsap.to('#masini-pagini', { autoAlpha: 0, duration: 0.2 });
    // Celelalte pleacă în urmă.
    alese.forEach((q) => { if (q !== m) gsap.to(q.tot.position, { ...(() => { const d = V(peCircuit(W.c, -40, 0).p); return { x: d.x, z: d.z }; })(), duration: 1, ease: 'power2.in' }); });
    eu = m;
    dupa(1.1, () => { alese.forEach((q) => { if (q !== m) q.sterge(); }); alese = []; ocupat = false; if (R.liber && !R.ales) alegePista(); else pregateste(); });
  }
  function deseneazaPagini() {
    $('#masini-pagini').innerHTML = [[120, -1], [1013, 1]].map(([x, d]) => `<g transform="translate(${x} 392)"><g class="piesa" data-pagina="${d}" role="button" aria-label="${d > 0 ? 'Alte mașini' : 'Mașinile dinainte'}"><rect class="atins" x="-68" y="-68" width="136" height="136"/><circle r="54" fill="#fff"/><path d="M${-10 * d} -24L${14 * d} 0L${-10 * d} 24" fill="none" ${LINIE} stroke-width="12"/></g></g>`).join('');
    svg.querySelectorAll('[data-pagina]').forEach((el) => el.addEventListener('pointerup', () => {
      if (stare !== 'alege' || ocupat) return;
      pagina = (pagina + +el.dataset.pagina + GARAJ.length) % GARAJ.length;
      sunet.fas(); indiciu.opreste();
      arataMasinile();
    }));
  }
  // La jocul liber, după mașină se alege și circuitul.
  function alegePista() {
    const ids = Object.keys(CIRCUITE), loc = (i) => ({ x: 566 + ((i % 3) - 1) * 268, y: 190 + Math.floor(i / 3) * 188 });
    $('#piste').innerHTML = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#12323c" fill-opacity=".45"/>${ids.map((id, i) => `<g transform="translate(${loc(i).x} ${loc(i).y})"><g class="piesa" data-pista="${id}" role="button"><rect class="atins" x="-128" y="-90" width="256" height="180"/><g>${PISTE(id, circuit(id))}</g></g></g>`).join('')}`;
    gsap.to('#piste', { autoAlpha: 1, duration: 0.3 });
    svg.querySelectorAll('[data-pista]').forEach((el) => el.addEventListener('pointerup', () => pista(el.dataset.pista)));
    cere('pista', 'curse-pista');
  }
  function pista(id) {
    if (stare !== 'pista') return;
    stare = 'asteapta'; indiciu.opreste(); ascundeMana(); sunet.prinde();
    gsap.to('#piste', { autoAlpha: 0, duration: 0.3 });
    const model = RUNDE.find((q) => q.pe === id);
    R = { ...R, pe: id, ales: true, tururi: 2, aluneca: id === 'zapada', vreme: id === 'zapada' ? 'ninge' : undefined, rivali: RUNDE.at(-1).rivali.map((q) => (q === eu.id ? 'vision' : q)) };
    if (model) { R.model = model.id; if (TELURI[model.id]) R.tel = model.id; }
    dupa(0.35, () => { construieste(id, R.vreme); pregateste(); });
  }

  // ---- 2. la start ----
  function pregateste() {
    mama = null;
    stare = 'asteapta'; atins = false; boxaFacuta = false; pilot = 0; spre = null; rotire = 0;
    const rivali = R.gonesc ? [R.gonesc] : R.foc ? ['g80', 'bronco', 'cursier', 'countach', 'vision'] : R.rivali;
    incarcaMasinile(rivali).then(() => {
      if (incheiat) return;
      goleste();
      K = creeazaCursa(R);
      lucruri = creeazaLucrurile(K, R.pe, scena);
      lucruri.toate.forEach((o) => { if (o.viu) o.striga = () => { ({ oi: sunet.oaie, rate: sunet.mac, gaini: sunet.mac })[o.q.fel](); glas(eu.id).claxon(); }; });
      altii = rivali.map(masinaDin);
      eu.uita();
      if (R.gonesc) { const c = obiect([cub(1.1, 0.8, 1.1, '#c43d6b', [0, 0.4, 0]), cub(1.14, 0.82, 0.24, '#ffd23c', [0, 0.4, 0]), cub(0.24, 0.82, 1.14, '#ffd23c', [0, 0.4, 0])]); c.position.set(-0.5, altii[0].cutia.max.y - 0.05, 0); altii[0].in1.add(c); altii[0].cadou = c; }
      altii.forEach((m, i) => m.pune(W.c, K.rivali[i], 0));
      eu.pune(W.c, K.eu, 0);
      if (R.foc) puneCasa();
      deseneazaHarta(); energia(); deseneazaTelurile();
      if (R.roti?.dupa === 0) boxe(); else semaforul();
    }).catch((e) => { console.warn('Adversarii nu se încarcă:', e); if (!incheiat) { R = { ...R, rivali: [], gonesc: null }; pregateste(); } });
  }
  const becuri = ['#ff3b30', '#ffc42e', '#34e06a'];
  function semaforul() {
    FACE.zis = false; laCondus = null;
    stare = 'start';
    // Camera vine din lateral până în spatele mașinii.
    const din = { p: V(peCircuit(W.c, 6, K.eu.x + 6.5, 2.2).p), l: V(peCircuit(W.c, 0, K.eu.x, 0.8).p) }, k = { a: 0 };
    dep = 0; xOchi = K.eu.x * 0.4;
    const la = () => urmareste(0);
    gsap.to(k, { a: 1, duration: 1.7, ease: 'power2.inOut', onUpdate() { la(); camera.p.lerpVectors(din.p, camera.p.clone(), k.a); camera.l.lerpVectors(din.l, camera.l.clone(), k.a); camera.u.set(0, 1, 0); } });
    $('#final-cursa').innerHTML = `<g transform="translate(566 130)"><rect x="-150" y="-52" width="300" height="104" rx="52" fill="#1c2a30" stroke="#fff" stroke-width="5"/>${becuri.map((c, i) => `<circle cx="${(i - 1) * 88}" r="33" fill="${c}" opacity=".18"/>`).join('')}</g>`;
    gsap.set('#final-cursa', { autoAlpha: 1 });
    const bec = [...svg.querySelectorAll('#final-cursa circle')];
    sunet.porneste();
    [1.9, 2.7, 3.5].forEach((s, i) => dupa(s, () => {
      bec.forEach((b, j) => gsap.set(b, { opacity: i === 2 ? (j === 2 ? 1 : 0.18) : j <= i ? 1 : 0.18 }));
      sunet.ton(i === 2 ? 880 : 440);
      if (i < 2) { eu.apasa(0.05); pufai(inSpate(eu), { cat: 5, culoare: '#dfe6e8', marime: 0.7 }); return; }
      pleaca();
    }));
  }
  function pleaca() {
    glas(eu.id).pleaca(1.4);
    [eu, ...altii].forEach((m) => { for (const x of [-0.8, 0.8]) pufai(inSpate(m, x), { cat: 7, culoare: culoareaPrafului(), marime: 1.1, raza: 0.4 }); });
    gsap.to('#final-cursa', { autoAlpha: 0, duration: 0.4, delay: 0.7 });
    gsap.to(['#turbo', '#harta-cursei'], { autoAlpha: 1, duration: 0.4 });
    cere('cursa', R.gonesc ? 'curse-prinde' : R.foc ? 'curse-foc' : K.tel ? `curse-${K.tel.fel}` : 'curse-condu');
  }
  const culoareaPrafului = () => ({ noroi: '#8d673f', zapada: '#ffffff', plaja: '#ecd59c', canion: '#d99a66', spatiu: '#b79dff' })[CIRCUITE[R.pe].fond] ?? '#e8e8e4';

  // ---- 3. cursa ----
  // Camera stă în spatele mașinii și se ține de drum, deci și în looping.
  let tunel = 0;
  function urmareste(dt) {
    const o = K.eu, inLoop = peCircuit(W.c, o.s + 4).bucla ? 1 : 0;
    cerc += (inLoop - cerc) * Math.min(1, dt * 4);
    const inainte = 7.5 - dep * 0.3 - cerc * 8;
    zbor += ((o.aer || K.lucruri.some((l) => (['rampa', 'prag'].includes(l.fel) || (l.fel === 'rascruce' && o.x > 0)) && (l.s - o.s % K.lung + K.lung) % K.lung < 9) ? 1 : 0) - zbor) * Math.min(1, dt * 7); // peste o rampă camera se ridică, altfel buza ei ascunde mașina
    dep += ((o.turbo ? 1 : 0) - dep) * Math.min(1, dt * 2.4);
    xOchi += (o.x * (0.42 + cerc * 0.4) - xOchi) * Math.min(1, dt * 5);
    // Prin tunel, camera coboară și stă chiar în spatele mașinii, altfel ar trece prin perete.
    const inTunel = o.parte === -1 || K.lucruri.some((l) => l.fel === 'rascruce' && o.x < 0 && (o.s % K.lung) - l.s > 0 && (o.s % K.lung) - l.s < TUNEL.cat - TUNEL.la + 12) ? 1 : 0;
    tunel += (inTunel - tunel) * Math.min(1, dt * (inTunel ? 5 : 3));
    const mare = Math.max(1, eu.cutia.max.y / 2.1), sus = 3.5 * mare + o.h * 0.45 + zbor * 2.4 * (1 - tunel), xo = xOchi + (Math.max(-3.5, Math.min(-2.3, o.x)) - xOchi) * tunel;
    const d = peCircuit(W.c, o.s - (8.6 + dep * (1.6 - cerc)) * (mare + (1 - mare) * tunel) + tunel * 1.4, xo, sus + (2.55 - sus) * tunel), l = peCircuit(W.c, o.s + inainte, xo * (1.15 - 0.15 * tunel), 0.9 + o.h * 0.6);
    camera.p.set(...d.p); camera.l.set(...l.p);
    camera.u.lerp(V(d.u), d.bucla || camera.u.y < 0.96 ? 1 : 0.2).normalize();
    if (scutura > 0) { scutura -= dt; const k = scutura * 0.5; camera.p.x += (Math.random() - 0.5) * k; camera.p.y += (Math.random() - 0.5) * k; }
    privire = PRIVIRE + dep * 13;
  }
  // Unde e degetul pe ecran spune spre ce parte a drumului trage mașina.
  const lateral = (x) => Math.max(-1, Math.min(1, (x - 566) / 360)) * (JUMATATE - 1.3);
  function stropeste(culoare, cat = 14) {
    const loc = $('#stropi-ecran');
    loc.innerHTML = Array.from({ length: cat }, () => { const x = 60 + Math.random() * 1010, y = 40 + Math.random() * 520, r = 12 + Math.random() * 30; return `<g><path transform="translate(${x} ${y})" fill="${culoare}" fill-opacity=".78" d="M0 ${-r}Q${r} ${-r} ${r * 0.95} 0Q${r} ${r} 0 ${r * 1.1}Q${-r} ${r} ${-r * 0.9} 0Q${-r} ${-r} 0 ${-r}Z"/></g>`; }).join('');
    [...loc.children].forEach((g) => gsap.fromTo(g, { opacity: 1, y: 0 }, { opacity: 0, y: 120 + Math.random() * 120, duration: 1.3 + Math.random() * 0.7, ease: 'power1.in' }));
  }
  function energia() {
    const n = K.eu.energie, plin = n >= ENERGIE;
    $('#segmente').innerHTML = [0, 1, 2].map((i) => { const a0 = -90 + i * 120 + 8, a1 = a0 + 104, p = (a) => `${50 * Math.cos((a * Math.PI) / 180)} ${50 * Math.sin((a * Math.PI) / 180)}`; return `<path d="M${p(a0)}A50 50 0 0 1 ${p(a1)}" fill="none" stroke="${i < n ? '#ffe14a' : '#ffffff'}" stroke-opacity="${i < n ? 1 : 0.28}" stroke-width="12" stroke-linecap="round"/>`; }).join('');
    gsap.killTweensOf('#turbo > g');
    gsap.set('#fulger-mare', { opacity: plin ? 1 : 0.45 });
    if (plin) gsap.fromTo('#turbo > g', { scale: 1, svgOrigin: '0 0' }, { scale: 1.14, duration: 0.32, repeat: -1, yoyo: true, ease: 'sine.inOut' }); else gsap.set('#turbo > g', { scale: 1, svgOrigin: '0 0' });
  }
  let laCondus = null;
  function turbo() {
    if (stare !== 'cursa') return;
    if (!K.turbo()) { sunet.cioc(); gsap.fromTo('#turbo > g', { rotation: -7, svgOrigin: '0 0' }, { rotation: 7, duration: 0.07, repeat: 3, yoyo: true, onComplete: () => gsap.set('#turbo > g', { rotation: 0 }) }); return; }
    atins = true;
    energia(); sunet.racheta(); scutura = 0.6; indiciu.atins();
    laCondus?.(); laCondus = null; // „Turbo e plin” nu mai e adevărat
  }
  const LOVIT = { con: sunet.poc, cutii: sunet.lemn, fan: sunet.buf, cuburi: sunet.lemn, cauciucuri: sunet.boing, om: sunet.pleosc, bolovan: sunet.buf, minge: sunet.boing };
  const FACE = {
    fulger(e) { lucruri.ia(e.i); sunet.prinde(); sunet.ton([523, 659, 784][Math.max(0, K.eu.energie - 1)]); energia(); if (K.eu.energie >= ENERGIE && !FACE.zis) { FACE.zis = true; laCondus = voce.trecator('curse-turbo'); } },
    sageti() { sunet.sus(); },
    salt() { sunet.sus(); },
    aterizat() { sunet.buf(); eu.apasa(0.2); scutura = 0.35; for (const x of [-0.9, 0.9]) pufai(inSpate(eu, x), { cat: 8, culoare: culoareaPrafului(), marime: 1.3, raza: 0.6 }); },
    balta() { sunet.pleosc(); stropeste('#8fd3ef'); pufai(inSpate(eu), { cat: 16, culoare: '#c8ecfa', marime: 1.2, raza: 1.2, sus: 2 }); },
    noroi() { sunet.pleosc(); stropeste('#6b4526', 18); pufai(inSpate(eu), { cat: 16, culoare: '#6b4526', marime: 1.2, raza: 1.2, sus: 2 }); },
    invartit(e) { if (e.din === 'banana') lucruri.zboara(e.i, 1, 10); sunet.scrasnet(); dupa(0.5, sunet.hihi); gsap.killTweensOf(invarte); invarte.r = 0; gsap.to(invarte, { r: Math.PI * 2, duration: 0.9, ease: 'power1.out', onComplete: () => { invarte.r = 0; } }); },
    lovit(e) { lucruri.zboara(e.i, e.spre, e.v); LOVIT[e.din]?.(); scutura = 0.25; if (e.din === 'om') pufai(inSpate(eu), { cat: 18, culoare: '#ffffff', marime: 1.6, raza: 1.6, sus: 2 }); },
    zdrobit(e) { lucruri.turteste(e.i); sunet.scrasnet(); sunet.poc(); scutura = 0.5; },
    ciocnit() { sunet.boing(); scutura = Math.max(scutura, 0.15); },
    fugit() { sunet.claxon(); },
  };
  FACE.lovitDeEi = (e) => lucruri.zboara(e.i, e.spre, e.v);
  FACE.zdrobitDeEi = (e) => lucruri.turteste(e.i);
  // ---- țelul cursei: ce e de strâns, pe rândul de sus ----
  const SCARA = [523, 587, 659, 784, 880, 1047];
  function deseneazaTelurile() {
    const f = K.tel?.fel;
    $('#teluri').innerHTML = f ? `<g>${Array.from({ length: K.cateTel }, (_, i) => `<g transform="translate(${44 + i * 57} 46)"><g data-tel="${i}"><circle r="26" fill="#23404a" fill-opacity=".5" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><g opacity=".4">${TEL[f]}</g></g></g>`).join('')}</g>` : '';
    gsap.fromTo('#teluri', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
    if (f === 'pui' || f === 'inghetata') duce = creeazaIncarcatura(eu, f, K.cateTel);
  }
  function umpleTel(n, ce) {
    const g = $(`[data-tel="${n - 1}"]`);
    if (!g) return;
    g.innerHTML = `<circle r="26" fill="#fff" stroke="#2f9e58" stroke-width="5"/>${ce === 'inel' ? TEL.inel.replace('#c77dff', CURCUBEU[(n - 1) % 6]) : TEL[ce]}`;
    gsap.fromTo(g, { scale: 0.4, svgOrigin: '0 0' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  }
  FACE.strans = ({ i, ce, n }) => {
    const o = lucruri.toate[i].tel;
    o.strans();
    indiciu.atins();
    if (ce !== 'tunel') sunet.ton(SCARA[(n - 1) % 6]);
    if (ce === 'pui') { sunet.ciripit(); duce.urca(o.piesa, () => sunet.buf()); }
    if (ce === 'inghetata') { sunet.sus(); duce.da(n - 1, o.piesa, scena, () => { o.ajunge(); sunet.hihi(); }); }
    if (ce === 'rabla') { sunet.scrasnet(); sunet.poc(); scutura = 0.6; pufai(inSpate(eu), { cat: 12, culoare: '#9a8a78', marime: 1.4, raza: 1.4, sus: 1.5 }); }
    if (ce === 'salt') { sunet.sus(); sunet.racheta(); }
    umpleTel(n, ce);
  };
  // La sfârșit numărăm împreună ce s-a strâns.
  function numaraTelurile() {
    const n = K.stranse.length;
    if (!n) return 0;
    svg.querySelectorAll('[data-tel]').forEach((g, i) => { if (i >= n) gsap.to(g, { opacity: 0, duration: 0.3 }); });
    gsap.to('#teluri > g', { x: 600 - (44 + ((n - 1) * 57) / 2) * 1.6, y: 556, scale: 1.6, duration: 0.6, ease: 'power2.inOut' });
    for (let i = 0; i < n; i++) dupa(0.8 + i * 0.45, () => {
      const g = $(`[data-tel="${i}"]`);
      if (!g) return;
      g.insertAdjacentHTML('beforeend', `<g transform="translate(0 46)"><circle r="17" fill="#ffd23c" stroke="#23404a" stroke-width="3"/><text y="8" text-anchor="middle" font-family="system-ui, sans-serif" font-size="23" font-weight="800" fill="#23404a">${i + 1}</text></g>`);
      gsap.fromTo(g, { y: 0 }, { y: -20, duration: 0.16, repeat: 1, yoyo: true, ease: 'power2.out' });
      sunet.ton(SCARA[i % 6]); voce.spune(`nr-${i + 1}`, false); duce?.sare(i); mama?.();
    });
    return 0.8 + n * 0.45;
  }
  let duce = null, mama = null;
  const invarte = { r: 0 };
  function deseneazaHarta() {
    const v = W.c.v, xs = v.map((q) => q.p[0]), zs = v.map((q) => q.p[2]), x0 = Math.min(...xs), z0 = Math.min(...zs), k = Math.min(178 / (Math.max(...xs) - x0), 104 / (Math.max(...zs) - z0)), mx = (Math.max(...xs) + x0) / 2, mz = (Math.max(...zs) + z0) / 2;
    const pe = (q) => [(q[0] - mx) * k, (q[2] - mz) * k];
    $('#harta-cursei').innerHTML = `<g transform="translate(${HARTA.x} ${HARTA.y})"><rect x="-108" y="-74" width="216" height="148" rx="26" fill="#23404a" fill-opacity=".62"/><path d="M${v.filter((_, i) => i % 3 === 0).map((q) => pe(q.p).map((a) => a.toFixed(1)).join(' ')).join('L')}Z" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-opacity=".9"/><path d="M0 -8V8" transform="translate(${pe(v[0].p).join(' ')})" stroke="#e2402f" stroke-width="7"/>
      ${altii.map((_, i) => `<circle data-punct="${i}" r="7" fill="${R.gonesc ? '#e2402f' : R.foc ? '#9fb0b6' : ['#ff8a3c', '#36b6ff', '#b07cff'][i % 3]}" stroke="#23404a" stroke-width="3"/>`).join('')}<circle data-punct="eu" r="11" fill="${CULORI.eu}" stroke="#23404a" stroke-width="4"/></g>
      ${R.tururi > 1 && !R.gonesc ? `<g transform="translate(${HARTA.x - 128} ${HARTA.y - 56})">${Array.from({ length: R.tururi }, (_, i) => `<g transform="translate(${-i * 40} 0)" data-tur="${R.tururi - 1 - i}" opacity=".45"><path d="M0 -14V34" ${LINIE} stroke-width="5"/><path d="M0 -14H28V8H0Z" fill="#fff" stroke="#23404a" stroke-width="3"/><path d="M0 -14H9V-3H0ZM18 -14H28V-3H18ZM9 -3H18V8H9Z" fill="#23404a"/></g>`).join('')}</g>` : ''}`;
    const puncte = [...svg.querySelectorAll('[data-punct]')], steaguri = [...svg.querySelectorAll('[data-tur]')];
    deseneazaHarta.cadru = () => {
      puncte.forEach((el) => { const o = el.dataset.punct === 'eu' ? K.eu : K.rivali[+el.dataset.punct], [x, y] = pe(peCircuit(W.c, o.s).p); el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); });
      steaguri.forEach((el) => el.setAttribute('opacity', K.eu.s >= (+el.dataset.tur + 1) * K.lung - 1 ? 1 : 0.45));
    };
    deseneazaHarta.cadru();
  }
  function conduce(dt) {
    if (pilot > 0) { pilot -= dt; spre = K.sfat(); if (K.eu.energie >= ENERGIE) turbo(); } else if (deget === null && !atins) spre = null;
    const inainte = K.rivali.map((o) => o.s > K.eu.s), veste = K.pas(dt, spre);
    for (const e of veste) FACE[e.fel]?.(e);
    K.rivali.forEach((o, i) => { if (inainte[i] && o.s <= K.eu.s) sunet.treceMasina(); });
    const v = K.eu.v / 27;
    if (K.eu.v > 2) { sunet.bucla('motor', Math.min(1, 0.2 + 0.45 * v), 0.9 + 0.25 * v); sunet.bucla('rulare', Math.min(1, v * 0.5)); }
    if (R.gonesc || R.foc) sunet.bucla('sirena', t % 1.1 < 0.55 ? 0.55 : 0.95);
    if (K.eu.turbo || (Math.random() < dt * 14 && !K.eu.aer && ['noroi', 'zapada', 'plaja', 'canion'].includes(CIRCUITE[R.pe].fond))) pufai(inSpate(eu, (Math.random() - 0.5) * 1.6), { cat: 1, culoare: K.eu.turbo ? '#fff0c0' : culoareaPrafului(), marime: 1.2, raza: 0.3, sus: 1 });
    if (K.tel?.fel === 'inel' && K.stranse.length && Math.random() < dt * 60) pufai(inSpate(eu, (Math.random() - 0.5) * 1.8), { cat: 1, culoare: CURCUBEU[Math.floor(Math.random() * K.stranse.length)], marime: 2.2, raza: 0.25, sus: 0.6 }); // dâra are câte o culoare de fiecare inel
    asazaMasinile(dt);
    if (K.gata) { stare = 'asteapta'; indiciu.opreste(); ascundeMana(); gsap.to(['#turbo', '#harta-cursei'], { autoAlpha: 0, duration: 0.4 }); if (R.gonesc) prins(); else if (R.foc) laFoc(); else sosire(); return; }
    if (R.roti?.dupa > 0 && !boxaFacuta && K.eu.s >= R.roti.dupa * K.lung - 26) { stare = 'asteapta'; indiciu.opreste(); ascundeMana(); gsap.to(['#turbo', '#harta-cursei'], { autoAlpha: 0, duration: 0.3 }); opresteLaBoxe(); }
  }
  function asazaMasinile(dt) {
    eu.pune(W.c, K.eu, dt, { rotire: invarte.r, turbo: K.eu.turbo > 0, t });
    altii.forEach((m, i) => { m.pune(W.c, K.rivali[i], dt, { t }); m.tot.visible = !m.ascuns && m.tot.position.distanceTo(camera.p) > 5.2; }); // lipită de cameră, ar acoperi tot
  }

  // ---- 4. boxele: ursul mecanic, roțile date jos, cauciucul potrivit cu vremea ----
  function opresteLaBoxe() {
    const s0 = K.eu.s, s1 = R.roti.dupa * K.lung - 4, x0 = K.eu.x, o = K.eu, k = { a: 0 };
    sunet.scrasnet();
    gsap.to(k, { a: 1, duration: 1.7, ease: 'power2.out', onUpdate() { o.s = s0 + (s1 - s0) * k.a; o.x = x0 + (2.6 - x0) * Math.min(1, k.a * 1.6); o.vx = 0; o.v = 20 * (1 - k.a); o.h = 0; o.aer = false; asazaMasinile(1 / 60); }, onComplete: boxe });
    // Adversarii intră și ei: așteaptă mai în față.
    K.rivali.forEach((q, i) => gsap.to(q, { s: s1 + 16 + i * 7, x: 2.6, h: 0, duration: 2, ease: 'power2.out' }));
  }
  let boxa = null;
  function boxe() {
    boxaFacuta = true;
    const o = K.eu; Object.assign(o, { v: 0, vx: 0, turbo: 0, h: 0, vy: 0, aer: false, tinta: o.x });
    eu.uita(); eu.pune(W.c, o, 0);
    // Înainte de start, stâlpul porții și vecinii ar sta în fața mașinii.
    if (R.roti.dupa === 0) { W.poarta.visible = false; altii.forEach((m) => { m.tot.visible = false; }); }
    urs = ursul(); const g = urs.g ?? urs.tot ?? urs;
    boxa = { roti: eu.roti.filter((r) => r.dreapta).sort((a, b) => b.fata - a.fata), jos: 0, urs: g };
    peDrum(g, W.c, o.s + 3.9, o.x + 1.2); g.scale.setScalar(1.35); g.rotateY(0.35); scena.add(g);
    const d = V(peCircuit(W.c, o.s + 1.2, o.x + 10.6, 2.6).p), l = V(peCircuit(W.c, o.s + 0.7, o.x, 1.25).p), p0 = camera.p.clone(), l0 = camera.l.clone(), u0 = camera.u.clone(), f0 = privire, k = { a: 0 };
    gsap.to(k, { a: 1, duration: 1, ease: 'power2.inOut', onUpdate() { camera.p.lerpVectors(p0, d, k.a); camera.l.lerpVectors(l0, l, k.a); camera.u.lerpVectors(u0, V([0, 1, 0]), k.a).normalize(); privire = f0 + (38 - f0) * k.a; }, onComplete: () => { gsap.to(eu.in1.position, { y: 0.45, duration: 0.5, ease: 'back.out(1.6)' }); sunet.pompa(); dupa(0.5, () => { if (boxa.roti.length) cere('roti', 'curse-boxe'); else arataCauciucuri(); }); } });
  }
  const loculRotii = (r) => L.peEcran(r.o);
  function scoateRoata(r) {
    if (stare !== 'roti' || !r || r.scoasa) return;
    r.scoasa = true; boxa.jos++; indiciu.atins();
    sunet.pistol();
    const copie = r.o.clone(); copie.traverse((q) => { q.userData.comun = true; });
    r.o.getWorldPosition(copie.position); r.o.getWorldQuaternion(copie.quaternion); r.o.getWorldScale(copie.scale);
    scena.add(copie); r.o.visible = false;
    const q = peCircuit(W.c, K.eu.s, 0), dir = V(q.r), inainte = V(q.t), jos = copie.position.y - 0.45, p = copie.position;
    gsap.timeline({ onComplete: () => copie.removeFromParent() }).to(p, { x: p.x + dir.x * 1.1, y: jos + 0.5, z: p.z + dir.z * 1.1, duration: 0.25, ease: 'power2.out' }).to(p, { y: jos, duration: 0.2, ease: 'bounce.out' }).to(p, { x: p.x + dir.x * 1.6 - inainte.x * 15, z: p.z + dir.z * 1.6 - inainte.z * 15, duration: 1.1, ease: 'power1.in' }, '<');
    gsap.to(copie.rotation, { z: '+=16', duration: 1.5 });
    if (boxa.jos >= boxa.roti.length) { stare = 'asteapta'; indiciu.opreste(); dupa(0.7, arataCauciucuri); }
  }
  let tava = [];
  function arataCauciucuri() {
    $('#cauciucuri').innerHTML = amesteca(deAles(R.roti.cere)).map((f) => `<g class="piesa" data-roata="${f}"><rect class="atins" x="-92" y="-88" width="184" height="176"/><rect x="-86" y="-82" width="172" height="164" rx="28" fill="#fff" stroke="#23404a" stroke-width="4"/><g>${ROATA(f)}</g></g>`).join('');
    tava = [...$('#cauciucuri').children].map((el, i) => ({ el, fel: el.dataset.roata, acasa: { x: 566 + (i - 1) * 214, y: 632 } }));
    gsap.set(tava.map((p) => p.el), { autoAlpha: 0 });
    apar(tava);
    // `piese` pune ascultătorii lui pe svg: după alegere, ai cursei se pun la loc.
    piese(svg, tava, { activ: () => stare === 'cauciuc', ridica: sunet.ia, laTinta: ({ y }) => y < 540, pus: puneCauciucul });
    svg.onpointerdown = (e) => { indiciu.atins(); void e; };
    cere('cauciuc', 'curse-roti');
  }
  function puneCauciucul(p) {
    if (stare !== 'cauciuc') return;
    stare = 'asteapta'; indiciu.opreste(); ascundeMana();
    const bun = p.fel === R.roti.cere, e = p.el, tl = gsap.timeline();
    const c = loculRotii(boxa.roti[0] ?? { o: eu.in1 });
    tl.to(e, { x: c.x, y: c.y, scale: 0.35, duration: 0.35, ease: 'power2.in' }).set(e, { autoAlpha: 0 });
    eu.incalta(culoareaRotii(p.fel));
    boxa.roti.forEach((r, i) => dupa(0.4 + i * 0.35, () => { r.o.visible = true; sunet.pistol(); gsap.from(r.o.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 0.3, ease: 'back.out(2)' }); }));
    dupa(1.3, () => { gsap.to(eu.in1.position, { y: 0, duration: 0.25, ease: 'power2.in' }); sunet.buf(); });
    if (bun) { gsap.to(tava.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.3 }); dupa(1.7, () => { sunet.bravo(); sare(boxa.urs); }); dupa(2.7, iesDinBoxe); return; }
    // Nepotrivit: roțile se învârt pe loc, mașina dansează în lateral, apoi se întoarce la urs.
    dupa(1.7, () => {
      const o = K.eu, x0 = o.x; sunet.scrasnet(); dupa(0.9, sunet.hihi);
      gsap.to(eu.in1.rotation, { keyframes: [{ y: 0.3, duration: 0.3 }, { y: -0.3, duration: 0.35 }, { y: 0.2, duration: 0.3 }, { y: 0, duration: 0.3 }] });
      gsap.to({}, { duration: 1.25, onUpdate() { eu.roti.forEach((r) => { r.o.rotation.z -= 0.7; }); if (Math.random() < 0.6) pufai(inSpate(eu, (Math.random() - 0.5) * 1.6), { cat: 2, culoare: { ploaie: '#cfeefb', iarna: '#ffffff' }[R.roti.cere] ?? '#dfe3e4', marime: 1.2, sus: 1.6 }); }, onComplete() {
        o.x = x0; e.style.opacity = '';
        gsap.to(eu.in1.position, { y: 0.45, duration: 0.4, ease: 'back.out(1.6)' });
        boxa.roti.forEach((r) => { r.o.visible = false; }); sunet.pistol();
        gsap.set(e, { ...p.acasa, scale: 1 }); gsap.to(e, { autoAlpha: 1, duration: 0.3 });
        cere('cauciuc', 'curse-roti');
      } });
    });
  }
  const sare = (g) => gsap.to(g.position, { y: '+=0.6', duration: 0.18, repeat: 3, yoyo: true, ease: 'power2.out' });
  function iesDinBoxe() {
    $('#cauciucuri').innerHTML = ''; tava = [];
    asculta();
    eu.roti.forEach((r) => { r.o.visible = true; delete r.scoasa; });
    dupa(1.4, () => { const g = boxa.urs; g.removeFromParent(); });
    K.eu.tinta = K.eu.x; spre = null;
    if (R.roti.dupa === 0) { W.poarta.visible = true; altii.forEach((m) => { m.tot.visible = true; }); if (R.aluneca) R.aluneca = 'putin'; semaforul(); return; }
    K.rivali.forEach((o, i) => { o.s = K.eu.s + 12 - i * 8; o.v = 0; o.x = [-2.6, 0, -2.6][i]; });
    boxa.urs.removeFromParent();
    asazaMasinile(0); // se mută cât camera încă se uită din lateral
    const p0 = camera.p.clone(), l0 = camera.l.clone(), k = { a: 0 };
    xOchi = K.eu.x * 0.42;
    stare = 'iese';
    glas(eu.id).pleaca(1.4);
    gsap.to(k, { a: 1, duration: 1, ease: 'power2.inOut', onUpdate() { urmareste(1 / 60); camera.p.lerpVectors(p0, camera.p.clone(), k.a); camera.l.lerpVectors(l0, camera.l.clone(), k.a); }, onComplete() { gsap.to(['#turbo', '#harta-cursei'], { autoAlpha: 1, duration: 0.3 }); cere('cursa', 'curse-condu'); } });
  }

  // ---- 5. sosirea și podiumul ----
  function sosire() {
    const loc = K.locul(), o = K.eu;
    sunet.bravo(); W.bucurie = true;
    // Mai merge puțin, cu camera care rămâne în urmă și se ridică.
    gsap.to(o, { s: o.s + 38, h: 0, duration: 1.8, ease: 'power2.out', onUpdate() { o.v = 12; o.vx = 0; o.turbo = 0; asazaMasinile(1 / 60); camera.l.lerp(eu.tot.position, 0.12); camera.u.lerp(V([0, 1, 0]), 0.1).normalize(); privire += (40 - privire) * 0.05; } });
    K.rivali.forEach((q) => gsap.to(q, { s: q.s + 38, h: 0, duration: 2, ease: 'power2.out' }));
    const p = V(peCircuit(W.c, 7, 4.6, 4.2).p); gsap.to(camera.p, { x: p.x, y: p.y, z: p.z, duration: 1.3, ease: 'power2.inOut' });
    dupa(1.9, () => podium(loc));
  }
  function podium(loc) {
    const s = 40, c = W.c, q0 = peCircuit(c, s, 0), INALT = [1.7, 1.05, 0.6], X = [0, -4.9, 4.9], ordine = K.rivali.map((o, i) => ({ s: o.s, m: altii[i] })).sort((a, b) => b.s - a.s).map((q) => q.m);
    ordine.splice(loc - 1, 0, eu);
    const g = obiect([0, 1, 2].map((i) => [cub(4.7, INALT[i], 6, ['#ffd23c', '#d5dde1', '#e09a5a'][i], [0, INALT[i] / 2, X[i]].map((v) => v)), Array.from({ length: i + 1 }, (_, k) => luce(sfera(0.24, '#ffffff', [2.4, INALT[i] / 2, X[i] + (k - i / 2) * 0.75], [0.35, 1, 1], 12)))]).map((l) => l.map((p) => (Array.isArray(p) ? p : { ...p, s: p.s ?? [1, 1, 0.78] }))));
    peDrum(g, c, s, 0); scena.add(g); decor.push(g);
    lucruri.toate.forEach((o) => { if (Math.abs(o.q.s - s) < 16) o.g.visible = false; });
    ordine.forEach((m, i) => {
      if (i > 2) { m.tot.visible = false; return; }
      m.uita(); peDrum(m.tot, c, s, X[i], INALT[i]);
      m.in1.rotation.y = 0.45 + (i === 1 ? -0.95 : i === 2 ? 0.1 : -0.45);
      m.in1.scale.setScalar(Math.min(1, 4.3 / (m.cutia.max.x - m.cutia.min.x)) * (MARI[m.id] ?? 1));
    });
    const k = { a: 0 };
    const cadreaza = () => { const d = peCircuit(c, s + 17 - k.a * 2, -6 + k.a * 8, 4.6); camera.p.set(...d.p); camera.l.set(q0.p[0], q0.p[1] + 2.3, q0.p[2]); camera.u.set(0, 1, 0); privire = 44; };
    cadreaza();
    gsap.to(k, { a: 1, duration: 5, ease: 'sine.inOut', onUpdate: cadreaza });
    const cu = cupa(); cu.scale.setScalar(loc === 1 ? 0.95 : 0.7); scena.add(cu); decor.push(cu);
    const xm = X[Math.min(2, loc - 1)], sus = peCircuit(c, s, xm, INALT[Math.min(2, loc - 1)] + eu.cutia.max.y + (K.tel?.fel === 'pui' && K.stranse.length ? 1 : 0.15)).p, mare = eu.tot.position.y;
    gsap.fromTo(cu.position, { x: sus[0], y: sus[1] + 9, z: sus[2] }, { y: sus[1], duration: 1, delay: 0.3, ease: 'bounce.out', onStart: () => sunet.jos() });
    gsap.to(cu.rotation, { y: 6.28, duration: 5, ease: 'none' });
    dupa(1.2, () => { glas(eu.id).claxon(); gsap.to(eu.tot.position, { y: mare + 0.5, duration: 0.2, repeat: 5, yoyo: true, ease: 'power2.out' }); });
    ordine.slice(0, 3).forEach((m, i) => { if (m !== eu) dupa(1.9 + i * 0.35, () => { glas(m.id).claxon(); m.apasa(0.12); }); });
    // Cloșca își așteaptă puii lângă podium.
    if (K.tel?.fel === 'pui') { const m = closca(); m.scale.setScalar(0.8); peDrum(m, c, s + 3.4, 5.4); m.rotateY(Math.PI + 0.9); scena.add(m); decor.push(m); const y = m.position.y; mama = () => { gsap.fromTo(m.position, { y }, { y: y + 0.5, duration: 0.14, repeat: 1, yoyo: true }); }; dupa(0.7, sunet.gaina); }
    dupa(Math.max(1.4, 0.3 + numaraTelurile()), final);
  }
  function final() {
    voce.spune('curse-gata', false);
    if (!R.liber) { rundaGata(svg, terminat); dupa(2.8, terminat); return; }
    // La jocul liber: încă o cursă sau gata.
    sunet.bravo();
    dupa(1.2, () => {
      $('#final-cursa').innerHTML = `<g transform="translate(456 640)"><g class="piesa" data-iar="1" role="button" aria-label="Încă o cursă"><circle r="66" fill="#fff"/><path d="M27 -20A34 34 0 1 0 34 8M31 -40V-17H8" fill="none" ${LINIE} stroke-width="11"/></g></g><g transform="translate(676 640)"><g class="piesa" data-iar="0" role="button" aria-label="Gata"><g transform="scale(.87)">${MAI_DEPARTE}</g></g></g>`;
      gsap.to('#final-cursa', { autoAlpha: 1, duration: 0.3 });
      svg.querySelectorAll('[data-iar]').forEach((el) => el.addEventListener('pointerup', () => incheie(el.dataset.iar === '1')));
      cere('final', 'curse-iar');
    });
  }
  function incheie(iar) {
    if (stare !== 'final') return;
    stare = 'asteapta'; indiciu.opreste(); ascundeMana(); sunet.prinde();
    gsap.to('#final-cursa', { autoAlpha: 0, duration: 0.2 });
    if (!iar) { terminat(); return; }
    goleste(); eu.sterge(); eu = null; W.bucurie = false;
    R = { ...RUNDE[runda] };
    deLaCapat();
  }
  function terminat() { if (incheiat) return; incheiat = true; gata(); }

  // ---- finalurile celorlalte două: hoțul prins și casa stinsă ----
  function prins() {
    const o = K.eu, h = K.rivali[0], m = altii[0];
    sunet.scrasnet();
    gsap.to(h, { s: o.s + 24, x: 2.6, h: 0, duration: 1.6, ease: 'power2.out', onUpdate() { h.v = 6; h.vx = 0; } });
    gsap.to(o, { s: o.s + 19, x: -2.4, h: 0, duration: 1.6, ease: 'power2.out', onUpdate() { o.v = 6; o.vx = 0; o.turbo = 0; asazaMasinile(1 / 60); }, onComplete() {
      const c = m.cadou, loc = V(peCircuit(W.c, o.s, o.x, eu.cutia.max.y - 0.05).p);
      const p = c.getWorldPosition(new T.Vector3()); scena.attach(c); decor.push(c);
      // Cadoul furat sare înapoi, pe mașina poliției.
      sunet.sus();
      gsap.to(p, { x: loc.x, z: loc.z, duration: 0.9, ease: 'sine.inOut' });
      gsap.to(p, { keyframes: [{ y: loc.y + 4, duration: 0.45, ease: 'power2.out' }, { y: loc.y, duration: 0.45, ease: 'power2.in' }], onUpdate: () => c.position.copy(p), onComplete() { sunet.prinde(); eu.apasa(); glas('politie').claxon(); m.apasa(); sunet.hihi(); } });
      dupa(1.3, final);
    } });
    const s = o.s + 21, d = V(peCircuit(W.c, s + 13, -5, 3.6).p), l = V(peCircuit(W.c, s, 0, 0.8).p);
    gsap.to(camera.p, { x: d.x, y: d.y, z: d.z, duration: 1.5, ease: 'power2.inOut' }); gsap.to(camera.l, { x: l.x, y: l.y, z: l.z, duration: 1.3, ease: 'power2.inOut' });
    camera.u.set(0, 1, 0); gsap.to({}, { duration: 1.5, onUpdate() { privire += (44 - privire) * 0.08; } });
  }
  let casa = null;
  function puneCasa() {
    const g = obiect([cub(9, 5.4, 8, '#fff0cf', [0, 2.7, 0]), [-1, 1].map((k) => cub(9.8, 0.5, 6, '#b8452e', [0, 6.6, k * 2.35], [k * 0.62, 0, 0])), cub(9, 2, 4.4, '#fff0cf', [0, 5.9, 0]), cub(2, 3.4, 0.2, '#7a4a2a', [0, 1.7, -4.05]), [-3, 3].map((x) => [cub(1.8, 1.7, 0.2, '#ffffff', [x, 3, -4.02]), cub(1.4, 1.3, 0.3, '#33505c', [x, 3, -4.02])])]);
    const q = peCircuit(W.c, 26, JUMATATE + 9.5); peDrum(g, W.c, 26, JUMATATE + 9.5); g.position.y = q.p[1] - 0.6; scena.add(g); decor.push(g);
    const jos = obiect([cub(13, 5, 12, '#7fb35c', [0, -2.5, 0])]); g.add(jos);
    const flacara = () => { const f = obiect([luce(con(1, 3, '#ff6a13', [0, 1.4, 0], 8)), luce(con(0.62, 2, '#ffc42e', [0, 1.1, -0.35], 8)), luce(sfera(0.95, '#ff6a13', [0, 0.3, 0], [1, 0.6, 1], 8)), luce(con(0.32, 1.1, '#fff3b0', [0, 0.8, -0.75], 7))]); return f; };
    const locuri = [[-3, 3.2, -4.3], [3, 3.2, -4.3], [-2.2, 7.2, -1.6], [2.4, 7.4, -1.6]];
    casa = { g, foc: locuri.map((p, i) => { const f = flacara(); f.position.set(...p); f.userData.k = 1; f.userData.i = i; g.add(f); return f; }), tinta: null };
  }
  function laFoc() {
    const o = K.eu, s1 = K.total + 19;
    sunet.scrasnet();
    altii.forEach((m) => { m.ascuns = true; });
    gsap.to(o, { s: s1, x: 2.6, h: 0, duration: 2, ease: 'power2.out', onUpdate() { o.v = 6; o.vx = 0; o.turbo = 0; asazaMasinile(1 / 60); }, onComplete: () => cere('foc', 'curse-stinge') });
    const d = V(peCircuit(W.c, 13, -9, 6.2).p), l = V(peCircuit(W.c, 24, 7, 3.2).p);
    gsap.to(camera.p, { x: d.x, y: d.y, z: d.z, duration: 1.9, ease: 'power2.inOut' }); gsap.to(camera.l, { x: l.x, y: l.y, z: l.z, duration: 1.7, ease: 'power2.inOut' });
    camera.u.set(0, 1, 0); gsap.to({}, { duration: 1.8, onUpdate() { privire += (48 - privire) * 0.08; } });
    lucruri.toate.forEach((q) => { if (q.q.s < 50) q.g.visible = false; });
  }
  const arde = () => casa.foc.filter((f) => f.userData.k > 0);
  function jetul(dt) {
    casa.foc.forEach((f) => { const k = f.userData.k; f.visible = k > 0; f.scale.set(1.2 * k, (1.1 + 0.28 * Math.sin(t * 11 + f.userData.i * 2)) * k, 1.2 * k); f.rotation.y = t * 1.5 + f.userData.i; if (k > 0 && Math.random() < dt * 5) pufai(f.getWorldPosition(new T.Vector3()).add(V([0, 2.4 * k, 0])), { cat: 1, culoare: '#4a4744', marime: 2, sus: 3, durata: 1.8 }); });
    if (stare !== 'foc' || !casa.tinta) return;
    const f = casa.tinta, de = eu.in1.localToWorld(new T.Vector3(-0.5, eu.cutia.max.y / (MARI[eu.id] ?? 1), 0)), la = f.getWorldPosition(new T.Vector3()).add(V([0, 0.8, 0]));
    // Stropii pleacă în arc și cad pe flacără.
    for (let i = 0; i < 26; i++) { const a = (i + (t * 30) % 1) / 26, p = de.clone().lerp(la, a); p.y += Math.sin(a * Math.PI) * 2.4; casa.apa[i].position.copy(p); casa.apa[i].visible = true; }
    sunet.bucla('apa', 0.8);
    f.userData.k = Math.max(0, f.userData.k - dt * 0.85);
    if (Math.random() < dt * 22) pufai(la, { cat: 2, culoare: '#ffffff', marime: 1.6, sus: 3 });
    if (f.userData.k <= 0) { casa.tinta = null; casa.apa.forEach((q) => { q.visible = false; }); sunet.fas(); if (!arde().length) { stare = 'asteapta'; indiciu.opreste(); ascundeMana(); sunet.bravo(); glas('pompieri').claxon(); eu.apasa(); dupa(1.2, final); } else indiciu.asteapta(); }
  }
  function stinge(f) {
    if (stare !== 'foc' || !f || f.userData.k <= 0) return;
    casa.apa ??= Array.from({ length: 26 }, () => { const o = obiect([luce(sfera(0.2, '#9fe0ff', [0, 0, 0], [1, 1, 1], 7))]); scena.add(o); decor.push(o); return o; });
    casa.tinta = f; indiciu.opreste(); ascundeMana();
  }

  // ---- cadrul ----
  let gol = 0;
  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    t += s;
    if (stare === 'cursa') conduce(s);
    if (stare === 'cursa') urmareste(s);
    if (stare === 'alege' || (stare === 'asteapta' && !K)) cadruAles();
    if (K && deseneazaHarta.cadru && stare === 'cursa') deseneazaHarta.cadru();
    lucruri?.cadru(t, s);
    if (R.gonesc || R.foc || eu?.id === 'politie' || eu?.id === 'pompieri') clipeste(t);
    if (casa && R.foc) jetul(s);
    if (urs?.cadru && urs.g?.parent) urs.cadru(t);
    ochi.position.copy(camera.p); tinta.copy(camera.l); ochi.up.copy(camera.u);
    const a = innerWidth / innerHeight, RAP = 1133 / 744, fov = a >= RAP ? privire : (2 * Math.atan(Math.tan((privire * Math.PI) / 360) * (RAP / a)) * 180) / Math.PI;
    if (Math.abs(ochi.fov - fov) > 0.01) { ochi.fov = fov; ochi.updateProjectionMatrix(); }
    const iute = K && stare === 'cursa' ? dep : 0;
    if (iute > 0.05 && (gol += s) > 0.05) { gol = 0; $('#iuteala').innerHTML = Array.from({ length: 16 }, () => { const u = Math.random() * 6.28, r0 = 330 + Math.random() * 160, r1 = r0 + 150 + Math.random() * 240; return `<path d="M${566 + Math.cos(u) * r0 * 1.35} ${372 + Math.sin(u) * r0}L${566 + Math.cos(u) * r1 * 1.35} ${372 + Math.sin(u) * r1}" stroke="#fff" stroke-width="${3 + Math.random() * 5}" stroke-linecap="round" stroke-opacity=".6"/>`; }).join(''); }
    $('#iuteala').setAttribute('opacity', Math.min(0.85, iute).toFixed(2));
    W.cadru(t, ochi, W.bucurie);
    fum.cadru(s);
    // Umbrele merg cu ce se vede în față.
    const u = K && stare !== 'alege' ? peCircuit(W.c, K.eu.s + 8).p : camera.l.toArray();
    soare.target.position.set(...u); soare.position.set(u[0] + 13, u[1] + 28, u[2] + 16);
    const c = calitate.pas(dt); if (c) L.calitate(c);
    L.deseneaza(stare === 'cursa');
  }

  // ---- degetele: ultimul pus conduce ----
  const peTurbo = (p) => Math.abs(p.x - TURBO.x) < 78 && Math.abs(p.y - TURBO.y) < 78;
  // Când pleacă degetul care conducea, conduce iar cel rămas pe ecran (o palmă atinsă în treacăt nu ia volanul).
  const degete = new Map();
  let miscat = 0;
  function ridicat(id) {
    degete.delete(id);
    if (id !== deget) return false;
    deget = [...degete.keys()].at(-1) ?? null;
    if (deget !== null && stare === 'cursa') spre = lateral(degete.get(deget));
    return true;
  }
  function asculta() {
    svg.onpointerdown = (e) => {
      const p = punctSvg(svg, e.clientX, e.clientY);
      if (stare === 'cursa' && peTurbo(p)) { turbo(); return; }
      deget = e.pointerId;
      degete.set(deget, p.x);
      if (stare === 'cursa') { atins = true; pilot = 0; spre = lateral(p.x); indiciu.atins(); return; }
      indiciu.atins();
      if (stare === 'foc') stinge(L.ceAtinge(e, arde(), 150));
      if (stare === 'start') { sunet.vruum(0.5); eu.apasa(0.06); pufai(inSpate(eu), { cat: 4, culoare: '#dfe6e8', marime: 0.8 }); }
    };
    svg.onpointermove = (e) => { if (degete.has(e.pointerId)) degete.set(e.pointerId, punctSvg(svg, e.clientX, e.clientY).x); if (e.pointerId !== deget) return; if (stare === 'cursa') { spre = lateral(degete.get(deget)); if (t - miscat > 3) { miscat = t; indiciu.atins(); } } else if (stare === 'foc' && !casa.tinta) stinge(L.ceAtinge(e, arde(), 90)); };
    svg.onpointercancel = (e) => ridicat(e.pointerId);
    svg.onpointerup = (e) => {
      if (!ridicat(e.pointerId)) return;
      if (e.target.closest?.('[data-pagina],[data-pista],[data-iar]')) return;
      if (stare === 'alege') { const o = L.ceAtinge(e, alese.map((m) => m.tot), 130); if (o) alegeMasina(alese.find((m) => m.tot === o)); } else if (stare === 'roti') { const l = boxa.roti.filter((r) => !r.scoasa), p = punctSvg(svg, e.clientX, e.clientY), a = l.map((r) => ({ r, d: Math.hypot(loculRotii(r).x - p.x, loculRotii(r).y - p.y) })).sort((x, y) => x.d - y.d)[0]; if (a?.d < 110) scoateRoata(a.r); }
    };
  }
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') { const o = L.peEcran(alese[Math.floor(Math.random() * alese.length)].tot); arataMana(o); } else if (stare === 'pista') arataMana({ x: 298 + Math.floor(Math.random() * 3) * 268, y: 378 });
      else if (stare === 'cursa') { if (K.eu.energie >= ENERGIE) arataMana(TURBO); else if (!atins) arataMana({ x: 400, y: 560 }, { x: 740, y: 560 }); } else if (stare === 'roti') arataMana(loculRotii(boxa.roti.find((r) => !r.scoasa)));
      else if (stare === 'cauciuc') { const p = tava[Math.floor(Math.random() * 3)]; arataMana(p.acasa, { x: 520, y: 400 }); } else if (stare === 'foc') { const f = arde()[0]; if (f) arataMana(L.peEcran(f)); } else if (stare === 'final') arataMana({ x: 676, y: 640 });
    },
  });
  function deLaCapat() {
    K = null; pagina = 0;
    construieste(R.pe ?? 'pajiste', R.liber ? undefined : R.vreme);
    asculta();
    if (R.liber) { deseneazaPagini(); gsap.set('#masini-pagini', { autoAlpha: 1 }); }
    cadruAles();
    arataMasinile();
  }
  deLaCapat();
  gsap.ticker.add(cadru);

  return {
    // Pentru „?” și probe: pasul de acum; în cursă, conduce singur câteva secunde.
    pas() {
      if (stare === 'alege') alegeMasina(alese[Math.floor(alese.length / 2)]);
      else if (stare === 'pista') pista(Object.keys(CIRCUITE)[1]);
      else if (stare === 'cursa') { pilot = 4; atins = true; }
      else if (stare === 'roti') scoateRoata(boxa.roti.find((r) => !r.scoasa));
      else if (stare === 'cauciuc') puneCauciucul(tava.find((p) => p.fel === R.roti.cere));
      else if (stare === 'foc') { if (!casa.tinta) stinge(arde()[0]); } else if (stare === 'final') incheie(false);
    },
    opreste() { incheiat = true; gsap.ticker.remove(cadru); indiciu.opreste(); svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null; [eu, ...altii, ...alese].forEach((m) => m?.sterge()); L.inchide(); },
    desenate: L.desenate,
    stare: () => ({ stare, runda, loc: K?.locul(), u: K?.progres(), energie: K?.eu.energie, x: K?.eu.x, masini: stare === 'alege' ? alese.map((m) => ({ fel: m.id, ...L.peEcran(m.tot) })) : [], roti: stare === 'roti' ? boxa.roti.filter((r) => !r.scoasa).map(loculRotii) : [], tava: stare === 'cauciuc' ? tava.map((p) => ({ fel: p.fel, bun: p.fel === R.roti.cere, ...p.acasa })) : [], foc: stare === 'foc' ? arde().map((f) => L.peEcran(f)) : [] }),
    // Pentru probe: cursa însăși, ca s-o poată duce mai repede.
    proba: { cursa: () => K, sari: (u) => { if (K) K.eu.s = u * K.total; } },
  };
}
