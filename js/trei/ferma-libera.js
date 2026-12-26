// Ultima rundă: ferma rămâne a copilului. Din tavă vin animale și pomi, o fâșie atinsă trece la treaba următoare, iar săgeata încheie runda.
import { S, grup, prinde } from './santier.js';
import { V } from './ferma-ajutor.js';
import { lucru, cuUnealta, aspersorul } from './ferma-camp.js';
import { tractor, combina } from './ferma-utilaje.js';
import { ANIMALE } from './ferma-animale.js';
import { dovleacul, suna, fermierul } from './ferma-ingrijit.js';
import { copac } from './bloc-parc.js';
import { marul } from './ferma-curte.js';
import { LOC, LOC2, fasieZ, FASIE, CAPAT, TREABA, dupaTreaba, DE_PUS, CEL_MULT, locBun, citita } from '../ferma.js';
import { DE_PUS_MIC } from '../cerinte-ferma.js';
import { poanta } from './ferma-reactii.js';
import { MAI_DEPARTE } from '../desen.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import { glas } from '../glas.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const MAL = 9.9; // utilajele pornesc de pe malul pârâului, nu de dincolo
const PAS = 116, Y = 684, X = (i) => 566 + (i - (DE_PUS.length - 1) / 2) * PAS, SAGEATA = { x: 1066, y: 676, r: 56 }, CER = { x: 1066, y: 78, r: 56 }, DINCOLO = { x: 1066, y: 377, r: 56 }; // dincolo de pod butonul trece în stânga, spre casă
const VREMURI = ['zi', 'ploaie', 'noapte'], SEMN = {
  zi: '<circle r="19" fill="#ffce3a"/><path stroke="#ffce3a" stroke-width="7" stroke-linecap="round" d="M0 -34V-29M0 34V29M-34 0H-29M34 0H29M-24 -24L-20 -20M24 24L20 20M24 -24L20 -20M-24 24L-20 20"/>',
  ploaie: '<path fill="#8fa6b2" d="M-26 6A15 15 0 0 1 -18 -20A20 20 0 0 1 18 -18A13 13 0 0 1 24 6Z"/><path stroke="#3fb2ff" stroke-width="6" stroke-linecap="round" d="M-14 16L-18 28M2 16L-2 28M18 16L14 28"/>',
  noapte: '<path fill="#ffe08a" d="M8 -28A30 30 0 1 0 28 14A24 24 0 0 1 8 -28Z"/>',
};
// Butonul care duce peste pod: în el e desenat ce se află dincolo.
const PARTE = {
  veche: `<path fill="#fff" d="M-10 28L-6 -8H6L10 28Z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M-22 -30L22 10M22 -30L-22 10"/><path fill="none" stroke="#ffd93a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M28 -8L37 2L28 12"/>`,
  noua: `<path fill="#e2402f" stroke="#fff" stroke-width="3" d="M-18 26V-4L4 -24L26 -4V26Z"/><path fill="#fff" d="M-4 26V6H12V26Z"/><path fill="none" stroke="#ffd93a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M-29 -8L-38 2L-29 12"/>`,
};
const VEDERE = { veche: [[0, 9.6, 25.5], [0, 0.9, 0.4], 0], noua: [[24.6, 8.9, 24.8], [24.6, 0.9, -0.2], 24.5] };
const cerc = (o, desen, id) => `<g id="${id}" transform="translate(${o.x} ${o.y})">${desen}</g>`;
const faLucrul = (fel) => { if (ANIMALE[fel]) return ANIMALE[fel](); if (fel === 'copac') { const c = copac({ x: 0, z: 0 }); c.scale.setScalar(0.85); return c; } return dovleacul(); };

export function libera(A) {
  const { L, svg, facut, scena } = A, { camp, animale } = facut, stiut = citita(progres.tinut('ferma')), stari = stiut.fasii, puse = [], coada = [], urs = fermierul();
  let vreme = 0, treaba = null, mana = null, start = null, ud = 0;
  const pod = { ...DINCOLO };
  let curte = 'veche', trece = false, vehicul = null;
  A.L.lumineaza(0);
  A.priveste(VEDERE.veche[0], VEDERE.veche[1]);
  urs.position.set(-1.2, 0, 1.2); scena.add(urs);
  const arata = (i) => { const f = camp.fasii[i], s = stari[i]; f.arat(s ? 1 : 0); f.seminte(s === 2 ? 1 : 0); f.plantele(s === 3 ? 1 : 0); f.paie(s === 4 ? 1 : 0); };
  stari.forEach((_, i) => arata(i));
  const salveaza = () => progres.tine('ferma', { fasii: [...stari], puse: puse.map((p) => ({ fel: p.fel, x: p.acasa.x, z: p.acasa.z })) });

  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="tava-ferma" pointer-events="none"><rect x="${X(0) - PAS / 2 - 6}" y="${Y - 54}" width="${PAS * DE_PUS.length + 12}" height="108" rx="26" fill="#fff" fill-opacity=".82"/>${DE_PUS.map((f, i) => `<g transform="translate(${X(i)} ${Y}) scale(.84)">${DE_PUS_MIC[f]}</g>`).join('')}</g>
    ${cerc(SAGEATA, `<g transform="scale(.68)">${MAI_DEPARTE}</g>`, 'gata-ferma')}${cerc(CER, `<circle r="50" fill="#24506e"/><g id="semn-cer">${SEMN.ploaie}</g>`, 'cer-ferma')}${cerc(DINCOLO, `<circle r="50" fill="#24506e"/><g id="semn-curte">${PARTE.veche}</g>`, 'curte-ferma')}`);

  // ---- ce pune copilul ----
  function adauga(fel, x, z) { const o = Object.assign(grup(faLucrul(fel), prinde(1.1, 1.3, 1.1, [0, 0.6, 0])), { fel, acasa: { x, y: 0, z } }); o.position.set(x, 0, z); o.rotation.y = ANIMALE[fel] ? Math.random() * 1.6 - 0.8 : 0; scena.add(o); puse.push(o); return o; }
  stiut.puse.forEach((p) => adauga(p.fel, p.x, p.z));
  const incape = () => puse.length < CEL_MULT;
  const apare = (o) => gsap.fromTo(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.45, ease: 'back.out(1.8)' });
  function lasa(o) { const p = locBun(o.position.x, o.position.z); o.acasa = { x: p.x, y: 0, z: p.z }; gsap.to(o.position, { ...o.acasa, duration: 0.3, ease: 'power2.in', onComplete: () => A.bucati.praf(o.position, { cat: 5, raza: 0.5, tare: 0.35 }) }); sunet.prinde(); salveaza(); }
  function scoate(o) { puse.splice(puse.indexOf(o), 1); sunet.pleosc(); gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, onComplete: () => A.sterge(o) }); salveaza(); }
  const reactie = (o) => { const a = o.sus ? o : o.children[0]; if (a.stare) { if (!poanta(A, a)) suna(a.fel); } else { sunet.poc(); gsap.fromTo(o.rotation, { z: -0.07 }, { z: 0.07, duration: 0.1, repeat: 5, yoyo: true, onComplete: () => { o.rotation.z = 0; } }); } };

  // ---- câmpul ---- Câte o treabă odată; celelalte așteaptă.
  function urmeaza() {
    const i = coada[0];
    if (i === undefined) { treaba = null; return; }
    const ce = TREABA[stari[i]], f = camp.fasii[i], z = fasieZ(i), gata = () => { stari[i] = dupaTreaba(stari[i]); arata(i); salveaza(); coada.shift(); urmeaza(); };
    if (ce === 'uda') {
      const o = aspersorul(), u = { h: 0 };
      o.position.set(LOC.camp.x, 0.1, z); scena.add(o); apare(o);
      treaba = { cadru(s) { if ((ud += s) < 0.03) return; ud = 0; sunet.bucla('apa', 0.5); A.bucati.arunca(S.apa, V(LOC.camp.x, 1.1, z), V(LOC.camp.x + (Math.random() * 2 - 1) * CAPAT, 0.1, z), { arc: 0.7, risipa: 1, durata: 0.6, marime: 0.7 }); } };
      gsap.to(o.rotation, { y: 14, duration: 2.8, ease: 'none' });
      gsap.to(u, { h: 1, duration: 2.2, delay: 0.6, ease: 'sine.inOut', onUpdate: () => f.plantele(u.h), onComplete() { A.sterge(o); gata(); } });
      return;
    }
    const taie = ce === 'taie', v = taie ? combina() : tractor(), l = lucru(A, v, taie ? 1.75 : -2, -1);
    if (!taie) cuUnealta(v, ce === 'ara' ? 'plug' : 'semanatoare');
    v.position.set(MAL, 0, z); v.rotation.y = Math.PI; scena.add(v); apare(v); v.visible = curte === 'veche'; vehicul = v;
    glas(taie ? 'combina' : 'tractor').pleaca();
    const facutPana = { ara: (k, d) => { if (stari[i] === 4) f.paie(1 - k, -d); else f.arat(k, d); }, seamana: (k, d) => f.seminte(k, d), taie: (k, d) => { f.plantele(1, k, d); f.paie(k, d); v.plin(k); } }[ce];
    treaba = { cadru() {} };
    l.spre(i, -1, () => { treaba = l.lucreaza({ i, singur: true, facut: facutPana, gata() {
      treaba = { cadru() {} };
      const x = v.position.x, u = { k: 0 };
      gsap.to(u, { k: 1, duration: 1.3, ease: 'power1.inOut', onUpdate() { const n = x + (MAL - x) * u.k; v.rostogoleste(v.position.x - n); v.position.x = n; }, onComplete: () => gsap.to(v.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(v) }) });
      gsap.delayedCall(1.7, gata);
    } }); });
  }
  function cere(i) { if (coada.includes(i)) { sunet.clic(); return; } sunet.sus(); coada.push(i); if (coada.length === 1) urmeaza(); }

  // ---- clădirile ---- răspund doar cu mișcare și sunet.
  let deschis = false, ocupat = false;
  const CLADIRI = {
    grajd() { deschis = !deschis; sunet.scartie(); gsap.to(facut.usa.foaie.rotation, { y: deschis ? -1.9 : 0, duration: 0.5 }); if (deschis) gsap.delayedCall(0.4, sunet.vaca); },
    siloz() { sunet.clopot(); for (let i = 0; i < 18; i++) gsap.delayedCall(i * 0.03, () => A.bucati.arunca(S.galben, V(LOC.siloz.x, 4.6, LOC.siloz.z), V(LOC.siloz.x, 0, LOC.siloz.z + 1.6), { arc: 1.2, risipa: 1.6, durata: 0.8, marime: 0.5 })); },
    cotet() { reactie(animale.gaina); },
    sera() { sunet.clic(); facut.sera.children.at(-1).scale.y = 1; gsap.fromTo(facut.sera.children.at(-1).scale, { y: 1 }, { y: 1.25, duration: 0.25, repeat: 3, yoyo: true }); },
  };
  const cladirea = (e) => { for (const [k, h] of [['grajd', 1.6], ['siloz', 2.4], ['cotet', 1.1], ['sera', 1]]) { const o = LOC[k], p = L.peSol(e, -40, o.z + o.a / 2); if (Math.abs(p.x - o.x) < o.l / 2 && p.y > 0 && p.y < h * 2) return k; } return null; };
  // ---- peste pod ---- Fiecare lucru făcut în rundele de dincolo răspunde la atingere.
  const N = facut.noua, pornit = {}, sterge = (o, t) => gsap.delayedCall(t, () => A.sterge(o)), stropi = (m, de, la, cat = 14) => { for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.04, () => A.bucati.arunca(m, de, la, { arc: 0.4, risipa: 0.5, durata: 0.5, marime: 0.6 })); };
  const LUCRURI = {
    fantana: { la: V(LOC2.fantana.x - 1, 1.2, LOC2.fantana.z), face() { sunet.pompa(); gsap.timeline().to(N.fantana.maneta.rotation, { z: 0.3, duration: 0.25 }).to(N.fantana.maneta.rotation, { z: -0.35, duration: 0.3 }); gsap.delayedCall(0.3, () => { sunet.fas(); stropi(S.apaVie, V(LOC2.fantana.x + 0.6, 1.2, LOC2.fantana.z), V(LOC2.fantana.x + 0.8, 0.5, LOC2.fantana.z)); }); } },
    gradina: { la: V(LOC2.gradina.x, 0.5, LOC2.gradina.z + 1.2), face() { sunet.scartie(); pornit.gradina = !pornit.gradina; const k = pornit.gradina ? 1 : 0; N.gradina.porti.forEach((q, i) => gsap.to(q.placa.position, { y: k * 0.5, duration: 0.35, delay: i * 0.12 })); N.gradina.fire.forEach((q) => { const u = { k: 1 - k }; gsap.to(u, { k, duration: 1.4, delay: 0.3, onUpdate: () => q.curge(u.k) }); }); if (k) gsap.delayedCall(0.4, sunet.fas); } },
    moara: { la: V(LOC2.moara.x, 2.6, LOC2.moara.z + 1), face() { sunet.lemn(); gsap.killTweensOf(N.moara.vant); gsap.to(N.moara.vant, { v: 4, duration: 0.6 }); gsap.to(N.moara.vant, { v: 0.6, duration: 1.6, delay: 2 }); } },
    cuptor: { la: V(LOC2.cuptor.x, 1.2, LOC2.cuptor.z + 1), face() { sunet.pufait(); for (let i = 0; i < 6; i++) gsap.delayedCall(i * 0.18, () => A.bucati.praf(V(LOC2.cuptor.x - 0.6, 3, LOC2.cuptor.z - 0.3), { cat: 3, raza: 0.25, marime: 0.7, culoare: '#e8e4dc', tare: 0.6, sus: 1.2 })); } },
    livada: { la: V(LOC2.livada.x, 2, LOC2.livada.z), face() { sunet.scartie(); gsap.fromTo(N.livada.rotation, { z: -0.02 }, { z: 0.02, duration: 0.08, repeat: 7, yoyo: true, onComplete: () => { N.livada.rotation.z = 0; } }); const m = marul(0.15), x = LOC2.livada.x - 1 + Math.random() * 2; m.position.set(x, 2, LOC2.livada.z + 1.4); scena.add(m); gsap.to(m.position, { y: 0.15, duration: 0.5, ease: 'bounce.out' }); gsap.delayedCall(0.3, sunet.poc); gsap.to(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 2.2 }); sterge(m, 2.6); } },
    stupi: { la: V(LOC2.stupi.x, 0.8, LOC2.stupi.z), face() { sunet.ciripit(); gsap.fromTo(N.roi.scale, { x: 1, y: 1, z: 1 }, { x: 1.04, y: 1.6, z: 1.3, duration: 0.5, repeat: 3, yoyo: true }); } },
    fan: { la: V(LOC2.fan.x, 1.2, LOC2.fan.z), face() { sunet.buf(); gsap.fromTo(N.fan.position, { y: 0 }, { y: 0.08, duration: 0.1, repeat: 3, yoyo: true }); A.bucati.praf(V(LOC2.fan.x, 1.6, LOC2.fan.z), { cat: 10, raza: 0.8, tare: 0.5, culoare: '#dcb65c' }); } },
    cantar: { la: V(LOC2.masa.x, 1.6, LOC2.masa.z + 0.6), face() { sunet.clopot(); pornit.cantar = -(pornit.cantar ?? -1); N.cantar.inclina(pornit.cantar); gsap.delayedCall(1, () => N.cantar.inclina(0)); } },
  };
  const laDeget = (q) => { let bun = null, d = 105; for (const o of Object.values(LUCRURI)) { const p = L.peEcran(o.la), k = Math.hypot(p.x - q.x, p.y - q.y); if (k < d) { d = k; bun = o; } } return bun; };
  function dincolo() {
    if (trece) return;
    trece = true; sunet.sus(); curte = curte === 'veche' ? 'noua' : 'veche';
    const [de, spre, x] = VEDERE[curte];
    facut.vede('tot'); [...puse, ...(vehicul ? [vehicul] : [])].forEach((o) => { o.visible = true; });
    Object.assign(pod, curte === 'veche' ? DINCOLO : { x: 67, y: 190 });
    svg.querySelector('#semn-curte').innerHTML = PARTE[curte]; svg.querySelector('#curte-ferma').setAttribute('transform', `translate(${pod.x} ${pod.y})`); svg.querySelector('#tava-ferma').style.display = curte === 'veche' ? '' : 'none';
    A.priveste(de, spre, 1.5); A.L.lumineaza(x);
    urs.position.set(...(curte === 'veche' ? [-1.2, 0, 1.2] : [22.8, 0, 4.4]));
    gsap.delayedCall(1.55, () => { facut.vede(curte); [...puse, ...(vehicul ? [vehicul] : [])].forEach((o) => { o.visible = curte === 'veche'; }); trece = false; });
  }
  const inCerc = (q, o) => Math.hypot(q.x - o.x, q.y - o.y) < o.r + 8;
  const dinTava = (q) => { const i = Math.floor((q.x - X(0)) / PAS + 0.5); return curte === 'veche' && q.y > Y - 62 && i >= 0 && i < DE_PUS.length ? DE_PUS[i] : null; };
  const incheie = () => { if (ocupat) return; ocupat = true; A.sta(); salveaza(); urs.saluta(); sunet.clopot(); gsap.delayedCall(1, () => A.bravo('ferma-bravo', 2.4)); };
  function schimbaVremea() { vreme = (vreme + 1) % VREMURI.length; sunet.clic(); L.cerul.vreme(VREMURI[vreme], 0.8); svg.querySelector('#semn-cer').innerHTML = SEMN[VREMURI[(vreme + 1) % VREMURI.length]]; }
  const oriunde = (fel) => { const p = locBun(-2 + Math.random() * 11 - 5, 5.4 + Math.random() * 1.2, puse.map((o) => o.acasa)); apare(adauga(fel, p.x, p.z)); sunet.prinde(); salveaza(); };

  gsap.delayedCall(0.6, () => A.cere('liber', 'ferma-libera'));
  return {
    cadru(s) {
      treaba?.cadru?.(s);
      if (VREMURI[vreme] === 'ploaie') for (let i = 0; i < 2; i++) { const x = Math.random() * 22 - 11 + VEDERE[curte][2], z = Math.random() * 14 - 6; A.bucati.arunca(S.apa, V(x + 0.3, 9, z), V(x, 0, z), { arc: 0, risipa: 0, durata: 0.5, marime: 0.8 }); }
    },
    jos(e) {
      const q = punctSvg(svg, e.clientX, e.clientY);
      start = { x: e.clientX, y: e.clientY, q, miscat: false };
      mana = null;
      if (inCerc(q, SAGEATA) || inCerc(q, CER) || inCerc(q, pod) || trece || curte === 'noua') return;
      const fel = dinTava(q);
      if (fel) { start.fel = fel; return; }
      mana = L.ceAtinge(e, [...puse, ...Object.values(animale)], 40);
      if (mana) gsap.killTweensOf(mana.position);
    },
    misca(e) {
      if (!start) return;
      start.miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12;
      if (!start.miscat) return;
      const p = L.peSol(e, 0.2, -7.4);
      if (start.fel && !mana) { if (!incape()) { if (!start.zis) { start.zis = true; sunet.nuPorneste(); } return; } mana = adauga(start.fel, p.x, p.z); apare(mana); sunet.ia(); }
      if (mana && puse.includes(mana)) mana.position.set(p.x, 0.35, p.z);
    },
    sus(e) {
      if (!start) return;
      const { q, miscat, fel } = start, o = mana, rupt = e.type === 'pointercancel';
      start = mana = null;
      if (miscat) { if (o && puse.includes(o)) { const u = rupt ? null : punctSvg(svg, e.clientX, e.clientY); if (u && u.y > Y - 62) scoate(o); else lasa(o); } return; }
      if (rupt) return;
      if (inCerc(q, SAGEATA)) { incheie(); return; }
      if (inCerc(q, CER)) { schimbaVremea(); return; }
      if (inCerc(q, pod)) { dincolo(); return; }
      if (trece) return;
      if (curte === 'noua') { laDeget(q)?.face(); return; }
      if (fel) { if (incape()) oriunde(fel); else sunet.nuPorneste(); return; }
      if (o) { reactie(o); return; }
      const c = cladirea(e);
      if (c) { CLADIRI[c](); return; }
      const p = L.peSol(e, 0.3), i = Math.round((p.z - fasieZ(0)) / FASIE);
      if (Math.abs(p.x - LOC.camp.x) < CAPAT + 0.3 && i >= 0 && i < stari.length) cere(i);
    },
    // Mâna arată pe rând tava și câmpul.
    arata() { if (curte === 'noua') { arataMana(L.peEcran(LUCRURI.moara.la)); return; } if (Math.random() < 0.5 && incape()) arataMana({ x: X(1), y: Y }, L.peEcran(V(-1, 0.3, 5.8))); else arataMana(L.peEcran(V(LOC.camp.x, 0.4, fasieZ(1)))); },
    pas() { if (curte === 'noua') { const l = Object.values(LUCRURI); l[Math.floor(Math.random() * l.length)].face(); return; } const i = stari.findIndex((_, k) => !coada.includes(k)); if (i >= 0) cere(i); else if (incape()) oriunde(DE_PUS[0]); },
    proba: () => ({ liber: true, fasii: stari.map((s, i) => ({ s, ...L.peEcran(V(LOC.camp.x, 0.3, fasieZ(i))) })), coada: coada.length, tava: DE_PUS.map((f, i) => ({ id: f, x: X(i), y: Y })), puse: puse.map((p) => ({ fel: p.fel, ...L.peEcran(p) })), locuitori: Object.fromEntries(Object.entries(animale).map(([f, a]) => [f, L.peEcran(a)])), sageata: { x: SAGEATA.x, y: SAGEATA.y }, cer: { x: CER.x, y: CER.y }, dincolo: { x: pod.x, y: pod.y }, curte, ...(curte === 'noua' && { lucruri: Object.values(LUCRURI).map((o) => L.peEcran(o.la)) }) }),
  };
}
