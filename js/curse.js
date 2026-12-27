// „Curse”, fără DOM și fără three.js: circuitele, rundele și cursa pas cu pas. Copilul conduce; gazul e apăsat singur.
import { circuitul, JUMATATE } from './circuit.js';

// Punctele: [x, z, înălțime]. Primul e startul, iar primele două stau pe o bucată dreaptă.
export const CIRCUITE = {
  pajiste: { fond: 'pajiste', puncte: [[0, 0], [60, 0], [115, 12, 1], [140, 60, 3], [110, 105, 5], [50, 95, 4], [10, 120, 2], [-50, 130, 1], [-95, 95], [-90, 40], [-50, 4]] },
  dealuri: { fond: 'pajiste', puncte: [[0, 0], [60, 0, 1], [120, -10, 7], [170, 20, 3], [165, 75, 0], [115, 95, 6], [60, 75, 9], [15, 100, 4], [-40, 130, 0], [-90, 95, 3], [-85, 35, 5], [-50, 3, 1]] },
  plaja: { fond: 'plaja', puncte: [[0, 0], [60, 0], [120, 8, 1], [165, 45, 2], [150, 95, 1], [95, 100, 0], [60, 70, 1], [15, 65, 2], [-30, 100, 1], [-85, 95, 0], [-105, 45, 1], [-55, 3, 0]] },
  jucarii: { fond: 'jucarii', puncte: [[0, 0, 2], [70, 0, 2], [130, 0, 2], [175, 30, 6], [165, 85, 9], [110, 100, 6], [50, 85, 3], [0, 105, 6], [-55, 95, 9], [-85, 50, 6], [-55, 6, 3]], looping: { la: 72, raza: 10 } },
  oras: { fond: 'oras', puncte: [[0, 0], [70, 0], [130, 6], [155, 45], [140, 90], [85, 100], [55, 60], [10, 55], [-20, 95], [-70, 110], [-110, 75], [-100, 25], [-55, 2]] },
  santier: { fond: 'noroi', puncte: [[0, 0], [60, 0, 1], [105, 15, 6], [120, 60, 1], [165, 90, 5], [140, 140, 2], [75, 135, 7], [30, 100, 2], [-25, 115, 6], [-75, 90, 1], [-90, 40, 4], [-50, 3, 0]] },
  zapada: { fond: 'zapada', puncte: [[0, 0, 2], [60, 0, 2], [115, 15, 7], [130, 65, 11], [90, 105, 8], [35, 85, 5], [-15, 110, 8], [-70, 120, 4], [-110, 75, 1], [-90, 25, 1], [-50, 2, 2]] },
  canion: { fond: 'canion', puncte: [[0, 0, 8], [70, 0, 8], [140, 0, 8], [190, 35, 10], [185, 90, 12], [130, 110, 10], [75, 85, 8], [20, 100, 10], [-40, 125, 12], [-95, 90, 9], [-95, 35, 8], [-55, 3, 8]], prapastie: { la: 96, cat: 22 } },
  spatiu: { fond: 'spatiu', puncte: [[0, 0, 10], [75, 0, 10], [140, -8, 14], [190, 30, 20], [175, 85, 14], [120, 105, 8], [65, 85, 14], [15, 105, 22], [-45, 120, 16], [-95, 85, 10], [-90, 30, 10], [-55, 2, 10]], looping: { la: 78, raza: 11 } },
};
const facute = {};
export const circuit = (id) => (facute[id] ??= circuitul(CIRCUITE[id]));

// Ce e pe drum, la fiecare tur: [fel, partea din tur (0–1), x]. Rampele care trec prăpastia se pun singure.
const O = {
  pajiste: [['fulger', 0.1, 0], ['fulger', 0.17, 3], ['sageti', 0.25, 0], ['fulger', 0.34, -3], ['con', 0.42, 2.5], ['con', 0.425, 3.9], ['fulger', 0.5, -2], ['oi', 0.58, 0], ['sageti', 0.66, -2.5], ['fulger', 0.74, 3], ['fulger', 0.84, 0]],
  dealuri: [['fulger', 0.09, -3], ['rampa', 0.16, 0], ['fulger', 0.19, 0], ['con', 0.28, -3], ['con', 0.285, -1.6], ['fulger', 0.29, 3], ['fan', 0.37, 2.5], ['fan', 0.4, -2.5], ['sageti', 0.46, 0], ['rampa', 0.55, 2], ['fulger', 0.58, 2], ['gaini', 0.67, 0], ['fulger', 0.74, -3], ['cutii', 0.82, 0], ['fulger', 0.9, 3]],
  plaja: [['fulger', 0.09, 3], ['minge', 0.17, 0], ['balta', 0.25, 2.8], ['fulger', 0.26, -3], ['banana', 0.35, 0], ['fulger', 0.4, 3], ['rampa', 0.48, 0], ['fulger', 0.51, 0], ['rate', 0.6, 0], ['balta', 0.68, -2.8], ['sageti', 0.7, 2.8], ['minge', 0.79, -1], ['fulger', 0.88, 0]],
  jucarii: [['fulger', 0.07, 0], ['sageti', 0.095, 0], ['fulger', 0.3, 3], ['cuburi', 0.36, 0], ['fulger', 0.44, -3], ['rampa', 0.52, 0], ['fulger', 0.545, 0], ['minge', 0.62, 1], ['sageti', 0.7, -2.5], ['cuburi', 0.78, 2], ['fulger', 0.86, -3]],
  oras: [['fulger', 0.08, -3], ['con', 0.15, 0], ['con', 0.153, 1.4], ['fulger', 0.21, 3], ['cutii', 0.3, -2], ['sageti', 0.38, 2.5], ['fulger', 0.46, 0], ['banana', 0.53, -2], ['fulger', 0.6, 3], ['rampa', 0.68, 0], ['fulger', 0.71, 0], ['cutii', 0.79, 2], ['fulger', 0.88, -3]],
  santier: [['fulger', 0.08, 0], ['epave', 0.17, 0], ['fulger', 0.25, 3], ['noroi', 0.32, -2.5], ['rampa', 0.4, 0], ['epave', 0.45, 0], ['fulger', 0.53, -3], ['noroi', 0.6, 2.5], ['cauciucuri', 0.67, -2], ['fulger', 0.72, 3], ['rampa', 0.79, 0], ['fulger', 0.82, 0], ['cauciucuri', 0.9, 2]],
  zapada: [['fulger', 0.1, -3], ['om', 0.18, 2.5], ['fulger', 0.26, 0], ['gheata', 0.34, 0], ['om', 0.42, -2.5], ['fulger', 0.47, 3], ['rampa', 0.55, 0], ['fulger', 0.58, 0], ['om', 0.67, 0], ['gheata', 0.75, 2], ['fulger', 0.83, -3], ['om', 0.9, 2.5]],
  canion: [['fulger', 0.05, 0], ['fulger', 0.28, 3], ['cauciucuri', 0.35, -2.5], ['sageti', 0.42, 2.5], ['fulger', 0.49, -3], ['bolovan', 0.57, 0], ['fulger', 0.64, 3], ['rampa', 0.71, 0], ['fulger', 0.74, 0], ['banana', 0.82, -2], ['fulger', 0.9, 2]],
  spatiu: [['fulger', 0.08, 0], ['sageti', 0.1, 0], ['fulger', 0.28, -3], ['rampa', 0.36, 0], ['fulger', 0.4, 0], ['bolovan', 0.49, 2], ['fulger', 0.56, 3], ['sageti', 0.63, 0], ['rampa', 0.71, 0], ['fulger', 0.75, 0], ['bolovan', 0.83, -2], ['fulger', 0.9, 3]],
};
// Cât ține fiecare de-a lungul drumului și cât de aproape de mijlocul lui e „atins”, în metri.
export const LUCRURI = {
  fulger: { lat: 1.7 }, sageti: { lat: 2.2 }, rampa: { lat: 3, lung: 5, inalt: 1.5 }, prag: { lat: 99, lung: 7, inalt: 1.7 }, balta: { lat: 2.4 }, noroi: { lat: 2.6 }, gheata: { lat: 2.8 }, banana: { lat: 1.5 },
  con: { lat: 1.4 }, cutii: { lat: 2.2 }, fan: { lat: 2 }, cuburi: { lat: 2.2 }, cauciucuri: { lat: 1.8 }, om: { lat: 1.8 }, bolovan: { lat: 2 }, minge: { lat: 2.2 }, epave: { lat: 4.5 },
  oi: { lat: 99, viu: true }, gaini: { lat: 99, viu: true }, rate: { lat: 99, viu: true },
};
// Ce are de făcut copilul într-o cursă, pe lângă condus: [partea din tur, x, înălțime]. Ce n-a strâns în primul tur îl așteaptă și în al doilea.
export const TELURI = {
  prima: { fel: 'pui', locuri: [[0.135, -3], [0.21, 3], [0.3, -3], [0.46, 2], [0.7, 0], [0.79, -3]] },
  rampe: { fel: 'rascruce', locuri: [[0.23, 0], [0.62, 0]] },
  plaja: { fel: 'inghetata', locuri: [[0.13, 7], [0.215, -7], [0.305, 7], [0.44, -7], [0.645, 7], [0.745, -7]] },
  uriase: { fel: 'rabla', locuri: [[0.125, -2.6], [0.21, 2.6], [0.285, 0], [0.36, -2.6], [0.565, 2.6], [0.76, -2.6]] },
  spatiu: { fel: 'inel', locuri: [[0.23, -2.5], [0.32, 2.5], [0.389, 0, 3.4], [0.45, -2.5], [0.595, 3], [0.741, 0, 3.4]] },
};
Object.assign(LUCRURI, { pui: { lat: 2.2, tel: true }, inghetata: { lat: 5, tel: true }, rabla: { lat: 2.2, tel: true }, inel: { lat: 2.4, tel: true }, rascruce: { lat: 99, lung: 8, inalt: 2.4, tel: true } });
// Răscrucea: în stânga e tunelul, în dreapta trambulina. `la`: cu cât înainte de capătul trambulinei începe tunelul; `alege`: de unde nu se mai schimbă partea.
export const TUNEL = { la: 8, cat: 34, x: -2.9, alege: 26 };
const PARTE = { '-1': [-3.5, -2.3], 1: [2, 4.2] };
const ZBOARA = ['con', 'cutii', 'fan', 'cuburi', 'cauciucuri', 'om', 'bolovan', 'minge'];
export function lucrurile(id, tel) {
  const c = circuit(id), { prapastie } = CIRCUITE[id];
  const l = O[id].map(([fel, u, x]) => ({ fel, s: u * c.lung, x }));
  if (prapastie) l.push({ fel: 'prag', s: prapastie.la - 1, x: 0 });
  tel?.locuri.forEach(([u, x, h = 0]) => l.push({ fel: tel.fel, s: u * c.lung, x, h }));
  return l.sort((a, b) => a.s - b.s).map((q, i) => ({ ...q, i }));
}

export const GARAJ = [['gt3', 'jeep', 'monstru'], ['testarossa', 'vision', 'cursier'], ['p1', 'ccx', 'countach'], ['berlina', 'g80', 'otel'], ['politie', 'pompieri', 'bronco'], ['chiron', 'balena', 'lat']];
// `roti`: ce cauciucuri cere vremea și după câte tururi intră la boxe (0 = înainte de start). `gonesc`: poliția; `foc`: pompierii.
export const RUNDE = [
  { id: 'prima', pe: 'pajiste', tururi: 2, masini: ['testarossa', 'vision', 'bronco'], rivali: ['g80', 'cursier', 'countach'] },
  { id: 'rampe', pe: 'dealuri', tururi: 2, masini: ['countach', 'jeep', 'berlina'], rivali: ['bronco', 'g80', 'testarossa'] },
  { id: 'plaja', pe: 'plaja', tururi: 2, masini: ['vision', 'bronco', 'gt3'], rivali: ['cursier', 'testarossa', 'g80'] },
  { id: 'looping', pe: 'jucarii', tururi: 2, masini: ['cursier', 'ccx', 'g80'], rivali: ['bronco', 'vision', 'testarossa'] },
  { id: 'ploaie', pe: 'pajiste', tururi: 2, vreme: 'ploaie', roti: { cere: 'ploaie', dupa: 1 }, masini: ['g80', 'countach', 'berlina'], rivali: ['cursier', 'vision', 'bronco'] },
  { id: 'uriase', pe: 'santier', tururi: 2, masini: ['monstru', 'jeep', 'bronco'], rivali: ['bronco', 'otel', 'politie'] },
  { id: 'politia', pe: 'oras', tururi: 2, gonesc: 'testarossa', masini: ['politie'], rivali: [] },
  { id: 'zapada', pe: 'zapada', tururi: 2, vreme: 'ninge', aluneca: true, roti: { cere: 'iarna', dupa: 0 }, masini: ['otel', 'g80', 'jeep'], rivali: ['bronco', 'politie', 'vision'] },
  { id: 'canion', pe: 'canion', tururi: 2, masini: ['gt3', 'testarossa', 'ccx'], rivali: ['countach', 'cursier', 'bronco'] },
  { id: 'pompierii', pe: 'dealuri', tururi: 1, foc: true, masini: ['pompieri'], rivali: [] },
  { id: 'spatiu', pe: 'spatiu', tururi: 2, masini: ['vision', 'cursier', 'p1'], rivali: ['g80', 'countach', 'bronco'] },
  { id: 'cupa', pe: 'jucarii', tururi: 3, roti: { cere: 'curse', dupa: 2 }, cupa: true, masini: ['p1', 'gt3', 'chiron'], rivali: ['cursier', 'vision', 'countach'] },
  { id: 'liber', liber: true, tururi: 1, masini: [], rivali: ['cursier', 'g80', 'bronco'] },
];
export const ROTI = ['ploaie', 'iarna', 'noroi', 'curse'];
// Cele trei cauciucuri din boxe: cel bun și două care nu se potrivesc.
export const deAles = (cere) => [cere, ...{ ploaie: ['curse', 'iarna'], iarna: ['curse', 'ploaie'], curse: ['iarna', 'noroi'], noroi: ['curse', 'ploaie'] }[cere]];

const V0 = 27, LIM = JUMATATE - 1.3, G = 15;
export const ENERGIE = 3; // atâtea fulgere umplu turbo
// Unde stau adversarii față de copil la start, la mijloc și la sfârșit. Cine conduce cu adevărat (turbo, săgeți) îi depășește; cine doar se uită ajunge al doilea. Ultimul nu e niciodată copilul.
const GOLURI = [[12, 14, 6], [6, 7, -17], [18, -20, -27]], LA_START = [[13, 2.8], [6.5, -2.8], [0, -2.8]];
const pas3 = ([a, b, c], u) => (u < 0.5 ? a + (b - a) * u * 2 : b + (c - b) * (u - 0.5) * 2);
const FAPTE = 3; // atâtea lucruri bune îl trec în față și pe primul adversar

export function creeazaCursa(R, pe = R.pe) {
  const c = circuit(pe), lung = c.lung, total = R.tururi * lung, tel = TELURI[R.tel ?? R.id], lucruri = lucrurile(pe, tel), rascruci = lucruri.filter((q) => q.fel === 'rascruce'), cateTel = tel ? tel.locuri.length * (rascruci.length ? R.tururi : 1) : 0, { prapastie } = CIRCUITE[pe], usor = pe === 'spatiu' ? 0.55 : 1;
  const masina = (s, x) => ({ s, x, vx: 0, v: 0, h: 0, vy: 0, aer: false });
  const eu = { ...masina(0, 2.8), turbo: 0, energie: 0, invartit: 0, incet: 0, fapte: 0 };
  if (R.rivali.length === 0) eu.x = 0;
  const rivali = R.gonesc ? [{ ...masina(34, 0), fel: 'hot' }] : R.foc ? [0.12, 0.3, 0.48, 0.66, 0.84].map((u, i) => ({ ...masina(u * total, i % 2 ? 2.6 : 0), fel: 'trafic', merg: 11 })) : LA_START.map(([s, x]) => ({ ...masina(s, x), fel: 'rival' }));
  const luate = new Map(); // `tur|i`: ce a fost deja atins
  const stranse = [];
  let t = 0, gata = false, veste = [];
  const u = () => Math.min(1, Math.max(0, eu.s / total)), zice = (fel, alt) => veste.push({ fel, ...alt });

  function sari(o, cat) { if (o.aer) return; o.aer = true; o.vy = cat; o.panta = 0; }
  // Rampa se termină în dreptul lucrului: până acolo mașina o urcă.
  function urca(o) {
    const s = o.s % lung, q = lucruri.find((l) => LUCRURI[l.fel]?.inalt && s <= l.s && s > l.s - LUCRURI[l.fel].lung && (l.fel === 'rascruce' ? o.x > 0 : Math.abs(o.x - l.x) < LUCRURI[l.fel].lat)), f = q && LUCRURI[q.fel];
    o.panta = q ? Math.atan(f.inalt / f.lung) : 0;
    o.h = q ? f.inalt * (1 - (q.s - s) / f.lung) : 0;
  }
  function zbor(o, dt) {
    if (!o.aer) { urca(o); return false; }
    o.vy -= G * usor * dt; o.h += o.vy * dt;
    if (o.h > 0) return false;
    o.h = 0; o.vy = 0; o.aer = false;
    return true;
  }
  // Cât trebuie să sară ca să treacă prăpastia, la viteza lui.
  const pestePrapastie = (o) => ((prapastie.cat + 9) / Math.max(o.v, 18)) * G * usor * 0.5;
  // Un lucru e trecut când mașina ajunge în dreptul lui.
  function trecute(de, la) {
    const l = [];
    for (let tur = Math.max(0, Math.floor(de / lung)); tur <= Math.floor(la / lung); tur++) for (const q of lucruri) { const s = q.s + tur * lung; if (s > de && s <= la) l.push({ q, tur }); }
    return l;
  }
  // Un lucru strâns rămâne strâns; doar răscrucea se alege din nou la fiecare tur.
  const cheia = (q, tur) => (LUCRURI[q.fel].tel && q.fel !== 'rascruce' ? `tel|${q.i}` : `${tur}|${q.i}`);
  function strange(q, tur) {
    const ce = q.fel === 'rascruce' ? (eu.x > 0 ? 'salt' : 'tunel') : q.fel;
    if (q.h && eu.h < 1) return; // inelul de sus se prinde doar din săritură
    luate.set(cheia(q, tur), true);
    if (ce === 'salt') sari(eu, 9);
    if (ce === 'rabla') { eu.vy = 3.5; eu.aer = true; }
    stranse.push(ce);
    zice('strans', { i: q.i, ce, n: stranse.length });
  }
  function atinge({ q, tur }) {
    const { lat } = LUCRURI[q.fel], d = eu.x - q.x;
    if (Math.abs(d) > lat || luate.has(cheia(q, tur))) return;
    if (LUCRURI[q.fel].tel) { strange(q, tur); return; }
    if (q.fel === 'prag') { sari(eu, pestePrapastie(eu)); zice('salt', { mare: true }); return; }
    if (LUCRURI[q.fel].viu || (eu.aer && eu.h > 1.1 && q.fel !== 'fulger')) return;
    if (q.fel !== 'rampa' && q.fel !== 'sageti') luate.set(`${tur}|${q.i}`, true);
    if (q.fel === 'fulger') { eu.energie = Math.min(ENERGIE, eu.energie + 1); zice('fulger', { i: q.i }); }
    else if (q.fel === 'sageti') { eu.turbo = Math.max(eu.turbo, 1.1); eu.fapte += 0.5; zice('sageti'); }
    else if (q.fel === 'rampa') { sari(eu, 7.5); zice('salt'); }
    else if (q.fel === 'epave') { eu.vy = 3.5; eu.aer = true; zice('zdrobit', { i: q.i }); }
    else if (q.fel === 'balta' || q.fel === 'noroi') { eu.incet = 0.8; zice(q.fel, { i: q.i }); }
    else if (q.fel === 'gheata' || q.fel === 'banana') { eu.invartit = 0.9; zice('invartit', { i: q.i, din: q.fel }); }
    else if (ZBOARA.includes(q.fel)) { eu.incet = Math.max(eu.incet, 0.3); zice('lovit', { i: q.i, din: q.fel, spre: Math.sign(-d) || 1, v: eu.v }); }
  }

  // Două mașini lipite se depărtează lin; lângă margine se dă la o parte cealaltă.
  function departe(a, b, spre, cat, dt) {
    const lipsa = Math.min(cat - Math.abs(a.x - b.x), 9 * dt);
    if (lipsa <= 0) return;
    const x = Math.max(-LIM, Math.min(LIM, a.x + spre * lipsa)), rest = lipsa - Math.abs(x - a.x);
    a.x = x;
    b.x = Math.max(-LIM, Math.min(LIM, b.x - spre * rest));
  }
  // Un adversar care dă peste ceva îl aruncă și el.
  function loveste(o, q, s) {
    const k = `${Math.floor(s / lung)}|${q.i}`, d = o.x - q.x;
    if (Math.abs(d) > LUCRURI[q.fel].lat || luate.has(k)) return;
    luate.set(k, true);
    zice(q.fel === 'epave' ? 'zdrobitDeEi' : 'lovitDeEi', { i: q.i, spre: Math.sign(-d) || 1, v: o.v });
  }

  // La răscruce fiecare mașină rămâne pe partea ei: tunelul are perete.
  function laRascruce(o) {
    const s = o.s % lung, q = rascruci.find((l) => s > l.s - TUNEL.alege && s < l.s - TUNEL.la + TUNEL.cat + 1);
    if (!q) { o.parte = 0; return; }
    if (!o.parte) o.parte = (o.tinta ?? o.x) > 0 ? 1 : -1;
    const [a, b] = PARTE[o.parte];
    o.tinta = Math.max(a, Math.min(b, o.tinta ?? o.x));
    if (s > q.s - TUNEL.la - 2) o.x = Math.max(a, Math.min(b, o.x));
  }

  // Un pas de timp. `tinta`: spre ce loc din lățimea drumului trage degetul (null = rămâne unde e).
  function pas(dt, tinta = null) {
    veste = [];
    if (gata) return veste;
    t += dt;
    if (tinta !== null) eu.tinta = Math.max(-LIM, Math.min(LIM, tinta));
    laRascruce(eu);
    const spre = eu.tinta ?? eu.x, [w, z] = R.aluneca === 'putin' ? [3.6, 0.7] : R.aluneca ? [2.7, 0.5] : [5.5, 1];
    eu.vx += (w * w * (spre - eu.x) - 2 * z * w * eu.vx) * dt * (eu.aer ? 0.35 : 1);
    eu.vx = Math.max(-12, Math.min(12, eu.vx));
    eu.x = Math.max(-LIM, Math.min(LIM, eu.x + eu.vx * dt));
    for (const k of ['turbo', 'invartit', 'incet']) eu[k] = Math.max(0, eu[k] - dt);
    const vrea = V0 * (eu.turbo ? 1.5 : 1) * (eu.invartit ? 0.55 : eu.incet ? 0.7 : 1);
    eu.v += (vrea - eu.v) * Math.min(1, dt * (vrea > eu.v ? 1.5 : 3.5));
    const de = eu.s;
    eu.s += eu.v * dt;
    trecute(de, eu.s).forEach(atinge);
    if (zbor(eu, dt)) zice('aterizat');

    rivali.forEach((o, i) => {
      const inainte = o.s;
      let v;
      if (o.fel === 'trafic') {
        // Mașinile obișnuite se dau la o parte când aud sirena.
        v = o.merg;
        const aproape = o.s - eu.s;
        if (aproape < 30 && aproape > -8) { if (!o.fugit) { o.fugit = true; zice('fugit', { i }); } o.tinta = eu.x >= o.x ? -LIM : LIM; }
      } else {
        const activ = Math.min(1, eu.fapte / FAPTE);
        const gol = o.fel === 'hot' ? Math.max(0, 40 - 24 * activ - 45 * Math.max(0, u() - 0.35)) : pas3(GOLURI[i], u()) - (i === 0 ? 13 * activ * u() : 0);
        v = V0 * (1 + Math.max(-0.32, Math.min(0.32, 0.045 * (gol - (o.s - eu.s))))) * Math.min(1, 0.25 + t * 0.6);
        // Chiar în spatele copilului ar sta în fața camerei: trece repede de locul acela, înapoi sau înainte.
        const d = o.s - eu.s;
        if (o.fel === 'rival' && t > 1.5 && d < -3 && d > -15) v = eu.v * (gol < -3 ? 0.6 : 1.45);
        // Ocolesc ce e pe drum și mașina copilului.
        o.gandit = (o.gandit ?? 0) - dt;
        if (o.gandit <= 0) {
          o.gandit = 0.5;
          const inFata = lucruri.filter((q) => { const d = (((q.s - o.s) % lung) + lung) % lung; return d < 26 && !['fulger', 'sageti', 'rampa', 'prag', 'inel', 'inghetata', 'rascruce'].includes(q.fel) && !LUCRURI[q.fel].viu; });
          const liber = (x) => inFata.reduce((k, q) => k + Math.max(0, LUCRURI[q.fel].lat + 0.8 - Math.abs(q.x - x)), 0) + [eu, ...rivali].reduce((k, q) => k + (q !== o && q.s - o.s > -4 && q.s - o.s < 12 ? Math.max(0, 2.6 - Math.abs(q.x - x)) * 1.5 : 0), 0) + Math.abs(x - (o.tinta ?? o.x)) * 0.08;
          o.tinta = [-3.9, -2, 0, 2, 3.9].map((x) => ({ x, k: liber(x) })).sort((a, b) => a.k - b.k)[0].x;
        }
      }
      laRascruce(o);
      o.v += (v - o.v) * Math.min(1, dt * 3);
      o.vx = Math.max(-5, Math.min(5, ((o.tinta ?? o.x) - o.x) * 2));
      o.x += o.vx * dt;
      o.s += o.v * dt;
      for (const { q } of trecute(inainte, o.s)) {
        if (q.fel === 'prag') sari(o, pestePrapastie(o));
        else if (q.fel === 'rascruce') { if (o.x > 0) sari(o, 9); }
        else if (q.fel === 'rabla') { if (Math.abs(o.x - q.x) < LUCRURI.rabla.lat && !luate.has(cheia(q))) sari(o, 5); } // o lasă copilului
        else if (q.fel === 'rampa' && Math.abs(o.x - q.x) < LUCRURI.rampa.lat) sari(o, 7);
        else if ((ZBOARA.includes(q.fel) || q.fel === 'epave') && o.h < 1.1) loveste(o, q, inainte);
      }
      zbor(o, dt);
      // Bară la bară: se împing ușor în lateral.
      const ds = o.s - eu.s, dx = o.x - eu.x;
      if (o.fel !== 'hot' && Math.abs(ds) < 4 && Math.abs(dx) < 2 && Math.abs(o.h - eu.h) < 1) {
        const spreEl = dx >= 0 ? 1 : -1;
        departe(o, eu, spreEl, 2, dt); o.vx = spreEl * 4;
        if (!(o.atins > t)) { o.atins = t + 2.5; zice('ciocnit', { i, spre: spreEl }); }
      }
    });
    // Nici ei nu trec unul prin altul: se dau în lături, iar cel din spate ridică piciorul.
    rivali.forEach((a, i) => rivali.slice(i + 1).forEach((b) => {
      const ds = a.s - b.s, dx = a.x - b.x;
      if (Math.abs(ds) > 5 || Math.abs(dx) > 2.2 || Math.abs(a.h - b.h) > 1) return;
      departe(a, b, dx >= 0 ? 1 : -1, 2.2, dt);
      (ds < 0 ? a : b).v *= 1 - Math.min(0.5, dt * 1.6);
    }));
    if (rascruci.length) [eu, ...rivali].forEach(laRascruce);
    const hot = rivali.find((o) => o.fel === 'hot');
    if (hot && ((hot.s - eu.s < 7.5 && u() > 0.5) || u() >= 0.97)) { gata = true; zice('prins'); }
    else if (eu.s >= total) { gata = true; zice('sosit', { loc: locul() }); }
    return veste;
  }
  const locul = () => 1 + rivali.filter((o) => o.fel === 'rival' && o.s > eu.s).length;
  // Turbo plin: pleacă racheta. Întoarce dacă a pornit.
  function turbo() {
    if (eu.energie < ENERGIE || gata) return false;
    eu.energie = 0; eu.turbo = 2.6; eu.fapte += 1.5; eu.invartit = 0;
    return true;
  }
  // Ce i-ar folosi copilului mai departe: spre ce x să țină. Pentru „?” și probe.
  function sfat() {
    const { q } = trecute(eu.s + 2, eu.s + 45).find((e) => (LUCRURI[e.q.fel].tel || ['fulger', 'sageti', 'rampa'].includes(e.q.fel)) && !luate.has(cheia(e.q, e.tur))) ?? {};
    if (q && LUCRURI[q.fel].tel) return q.fel === 'rascruce' ? (stranse.at(-1) === 'tunel' ? 2.9 : TUNEL.x) : Math.max(-3.7, Math.min(3.7, q.x));
    const rau = trecute(eu.s + 2, eu.s + 24).find((e) => ['balta', 'noroi', 'banana', 'gheata', 'con', 'cutii', 'bolovan'].includes(e.q.fel) && Math.abs(e.q.x - (q?.x ?? eu.x)) < 2.6);
    return rau && (!q || rau.q.s < q.s) ? (rau.q.x > 0 ? -LIM + 0.4 : LIM - 0.4) : q ? q.x : 0;
  }
  return { c, lung, total, lucruri, eu, rivali, luate, tel, stranse, cateTel, pas, turbo, sfat, locul, progres: u, get gata() { return gata; }, get t() { return t; } };
}
