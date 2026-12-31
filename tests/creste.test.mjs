import test from 'node:test';
import assert from 'node:assert/strict';
import { FORME, GOL, UNGHIURI, raza, laGol, incape, formaBuna, nivelul, cumE, FUNDUL, DUNGA, LUCRURI, alegeLucruri, PE_APA, PE_FUND, jucariile, urmareApa, locFrunza, FRUNZE, LOC_URS, ordineaPompei, GARAJ, GARAJE, MASINA, probaGaraj, opreste, USA_G, peSina, panoul, urmareUsa, PARCARE, cumParcheaza, vitezaParcare, pauzaBip, cateLiniute, LINIUTE, COPAC_B, COPACI, probaCopac, ordineaCopacilor, xCopac, mijlocCopaci, PODEA, STRAMB, ridicaCapat, mingeaPePodea, TREPTE, urca, treaptaBuna, trepteleBune, locTreapta, LOCURI_GARD, L_GARD, SCARA_C, SUS_COS, poateRidica, urcaCosul, catTragi, LOCURI_STALPI, STALPI, golul, staDrept, stalpiiBuni, undeStalp, ceMut, MUSAFIRI, laMasa, tavile, cumAjung, BECURI, panaUnde, peSir, tBec, STATII, inCurte, statiaUrmatoare } from '../js/creste.js';

const aproape = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('piscina: în fiecare groapă încape o singură formă', () => {
  for (const g of FORME) assert.deepEqual(FORME.filter((f) => incape(f, g)), [g]);
});
test('piscina: marginile, din măsurile formelor', () => {
  aproape(raza('rotunda', 1), 2.15); aproape(raza('lunga', 0), 3.2); aproape(raza('lunga', Math.PI / 2), 1.35);
  aproape(raza('fasole', Math.PI / 2), 0.7); aproape(raza('fasole', -Math.PI / 2), 2.05); // 2,05 − 1,35 în față
});
test('piscina: orice groapă stă în golul din iarbă, cu loc de margine', () => {
  for (const f of FORME) for (const u of UNGHIURI) assert.ok(raza(f, u) + 0.25 < Math.hypot(...laGol(u)), `${f} ${u}`);
  aproape(laGol(0)[0], GOL.l / 2);
});
test('piscina: o formă necunoscută din memorie nu strică runda', () => { assert.equal(formaBuna('patrat'), 'fasole'); assert.equal(formaBuna(undefined), 'fasole'); assert.equal(formaBuna('lunga'), 'lunga'); });

test('apa: urcă de la fund la dungă, iar prea multă dă pe dinafară', () => {
  assert.ok(nivelul(0) > FUNDUL); aproape(nivelul(1), DUNGA); assert.ok(nivelul(1.22) < 0.05);
  assert.deepEqual([0.5, 1, 1.3].map(cumE), ['putina', 'plina', 'varsa']);
});
test('ce plutește: mereu trei din cinci', () => {
  for (const f of [(l) => l, (l) => [...l].reverse()]) { const l = alegeLucruri(f); assert.equal(l.length, 5); assert.equal(l.filter((q) => LUCRURI[q]).length, 3); }
  assert.deepEqual(jucariile(['minge', 'elefant']), ['minge']); assert.deepEqual(jucariile(null), []);
});
test('ce plutește: locurile din apă sunt în piscină la orice formă', () => {
  for (const f of FORME) for (const [x, z] of [...PE_APA, ...PE_FUND]) assert.ok(Math.hypot(x, z) + 0.45 < raza(f, Math.atan2(z, x)), `${f} ${x},${z}`);
});

test('apa curată: fără pompă stă, fără filtru rămâne verde, iar ordinea lor nu contează', () => {
  assert.equal(urmareApa([], 'bazin'), 'nimic'); assert.equal(urmareApa([], 'filtru'), 'leaga'); assert.equal(urmareApa(['pompa'], 'pompa'), 'nimic');
  assert.equal(urmareApa(['pompa'], 'bazin'), 'verde'); assert.equal(urmareApa(['filtru'], 'bazin'), 'sta');
  assert.equal(urmareApa(['pompa', 'filtru'], 'bazin'), 'bun'); assert.equal(urmareApa(['filtru', 'pompa'], 'bazin'), 'bun');
});
test('frunzele și urșii stau pe apă la orice formă', () => {
  for (const f of FORME) for (const [x, z] of [...Array.from({ length: FRUNZE }, (_, i) => locFrunza(f, i)), ...LOC_URS]) assert.ok(Math.hypot(x, z) + 0.15 < raza(f, Math.atan2(z, x)), `${f} ${x},${z}`);
});

test('pompa: ordinea copilului rămâne, una stricată nu', () => {
  assert.deepEqual(ordineaPompei(['filtru', 'pompa']), ['filtru', 'pompa']);
  for (const rau of [undefined, null, ['pompa'], ['pompa', 'pompa'], 'pompa']) assert.deepEqual(ordineaPompei(rau), ['pompa', 'filtru']);
});
test('garajul: încape doar într-unul, iar cel mai mare nu e răspunsul', () => {
  for (const [id, g] of Object.entries(GARAJE)) assert.equal(probaGaraj(g), id);
  const { bun, scurt, scund } = GARAJE;
  assert.ok(scurt.h > bun.h && scund.l > bun.l);
  assert.ok(scurt.h > MASINA.h && scurt.l < MASINA.l); // scurtul greșește doar la lungime
  assert.ok(scund.l > MASINA.l && scund.h < MASINA.h); // scundul, doar la înălțime
});
test('garajul: unde se oprește mașina', () => {
  const bot = (f) => opreste(f) + MASINA.l / 2, coada = (f) => opreste(f) - MASINA.l / 2;
  assert.ok(bot('bun') < GARAJ.x && coada('bun') > GARAJ.x - GARAJE.bun.l);
  assert.ok(bot('scurt') > GARAJ.x + 0.8 && coada('scurt') > GARAJ.x - GARAJE.scurt.l);
  assert.ok(opreste('scund') - MASINA.spate > GARAJ.x); // bagajele rămân afară
});

test('ușa: închisă stă dreaptă, deschisă stă toată sub tavan, peste bagaje', () => {
  for (let i = 0; i < USA_G.panouri; i++) {
    assert.deepEqual(panoul(i, 0).u < 0.9, true);
    const p = panoul(i, 1);
    aproape(p.u, Math.PI / 2); aproape(p.y, USA_G.sus);
    assert.ok(p.x > -GARAJE.bun.l + 0.3);
  }
  assert.ok(USA_G.sus - 0.05 > MASINA.h + 0.05 && USA_G.sus < GARAJE.bun.h - 0.2);
});
test('ușa: șina e neîntreruptă', () => {
  for (let s = 0; s < 5; s += 0.05) { const a = peSina(s), b = peSina(s + 0.05); assert.ok(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 0.05) < 0.002); }
});
test('ușa: fiecare piesă lipsă are urmarea ei', () => {
  assert.equal(urmareUsa([]), 'nimic'); assert.equal(urmareUsa(['sina', 'role']), 'nimic');
  assert.equal(urmareUsa(['motor', 'role']), 'cade'); assert.equal(urmareUsa(['motor', 'sina']), 'freaca');
  assert.equal(urmareUsa(['role', 'motor', 'sina']), 'bun');
});

test('parcarea: toată înăuntru înseamnă că ușa se poate închide', () => {
  assert.equal(cumParcheaza(PARCARE.de), 'afara'); assert.equal(cumParcheaza(PARCARE.loc), 'bine'); assert.equal(cumParcheaza(PARCARE.bum), 'bum');
  assert.ok(PARCARE.bine + MASINA.l / 2 < GARAJ.x + USA_G.x); // botul trece de ușă
  assert.ok(PARCARE.bum - MASINA.l / 2 > GARAJ.x - GARAJE.bun.l); // spatele nu intră în perete
});
test('parcarea: ținută apăsat, mașina stă destul în locul bun ca degetul să se ridice', () => {
  let x = PARCARE.de, total = 0, inBun = 0;
  while (cumParcheaza(x) !== 'bum') { x -= vitezaParcare(x) / 60; total += 1 / 60; if (cumParcheaza(x) === 'bine') inBun += 1 / 60; }
  assert.ok(inBun > 1.2, `${inBun}`); assert.ok(total > 4 && total < 14, `${total}`);
});
test('parcarea: bipurile se îndesesc, liniuțele se umplu', () => {
  for (let x = PARCARE.de; x > PARCARE.bine; x -= 0.5) { assert.ok(pauzaBip(x - 0.4) < pauzaBip(x)); assert.ok(cateLiniute(x - 0.4) >= cateLiniute(x)); assert.ok(cateLiniute(x) < LINIUTE); }
  assert.equal(pauzaBip(PARCARE.loc), 0); assert.equal(cateLiniute(PARCARE.loc), LINIUTE);
});

test('copacul: fiecare greșește dintr-un singur motiv, iar mărimea nu dă răspunsul', () => {
  for (const [id, c] of Object.entries(COPACI)) assert.equal(probaCopac(c), id);
  const { bun, subtire, uscat } = COPACI;
  assert.ok(uscat.r > bun.r && subtire.h > bun.h);
});
test('copacii: cel bun stă pe loc, ceilalți lângă el, oricum ar fi amestecați', () => {
  for (const o of [['bun', 'uscat', 'subtire'], ['uscat', 'bun', 'subtire'], ['subtire', 'uscat', 'bun']]) {
    assert.deepEqual(ordineaCopacilor(o), o); assert.equal(xCopac(o, 'bun'), COPAC_B.x);
    const x = o.map((f) => xCopac(o, f)); assert.ok(x[0] < x[1] && x[1] < x[2]); assert.equal(mijlocCopaci(o), x[1]);
  }
  for (const rau of [undefined, ['bun'], ['bun', 'bun', 'uscat'], 'bun']) assert.equal(ordineaCopacilor(rau).length, 3);
});
test('podeaua: din orice colț strâmb, atingerile pe capătul de jos o fac dreaptă', () => {
  for (const u0 of [0.24, -0.24, 0.32, -0.32, 0.07, -0.11]) { let u = u0, n = 0; while (u && n < 9) { u = ridicaCapat(u, u > 0 ? -1 : 1); n++; } assert.equal(u, 0); assert.ok(n <= 4, `${u0}: ${n}`); }
  assert.equal(ridicaCapat(0.32, 1), 0.32);
});
test('podeaua: strâmbă, mingea cade la capătul de jos; dreaptă, stă', () => {
  const dupa = (u, s) => { let m = { x: 0, v: 0 }; for (let i = 0; i < s * 60; i++) m = mingeaPePodea(m, u, 1 / 60); return m.x; };
  assert.ok(dupa(STRAMB, 3) < -PODEA.l / 2); assert.ok(dupa(-STRAMB, 3) > PODEA.l / 2); assert.equal(Math.abs(dupa(0, 3)), 0);
});

test('scara: ursul urcă până la primul gol prea mare', () => {
  assert.deepEqual(urca([]), []); assert.deepEqual(urca([3]), []); assert.deepEqual(urca([1]), [1]);
  assert.deepEqual(urca([2, 5]), [2]); assert.deepEqual(urca([2, 4, 5]), [2, 4, 5, 7]); assert.deepEqual(urca([2, 4, 6], 2), [4, 6, 7]);
  assert.deepEqual(urca([1, 2, 3, 4, 5, 6]), [1, 2, 3, 4, 5, 6, 7]);
});
test('scara: oricum ar pune treptele, cu toate puse ajunge sus; cele mai puține sunt trei', () => {
  let k = 0, n = 0; const puse = []; while (k <= TREPTE) { puse.push(treaptaBuna(k)); n++; k = urca(puse, k).at(-1); } assert.equal(n, 3);
  for (const rau of [undefined, [], [1], [2, 6], [2, 4, 9], 'x']) assert.deepEqual(trepteleBune(rau), [2, 4, 6]);
  assert.deepEqual(trepteleBune([5, 1, 3]), [5, 1, 3]);
  assert.ok(locTreapta(TREPTE + 1).y === PODEA.y && locTreapta(2).y - locTreapta(0).y < 0.8);
});
test('balustrada: locul scării e singurul greșit, iar panourile încap pe podea', () => {
  assert.deepEqual(LOCURI_GARD.filter((q) => !q.bun).map((q) => q.x), [SCARA_C.x]);
  LOCURI_GARD.forEach((q, i) => { assert.ok(Math.abs(q.x) + L_GARD / 2 <= PODEA.l / 2 + 0.02); if (i) assert.ok(q.x - LOCURI_GARD[i - 1].x >= L_GARD); });
});

test('scripetele: lada cere două roți, iar atunci frânghia trasă e dublă', () => {
  assert.ok(poateRidica('gustare', 1)); assert.ok(!poateRidica('lada', 1)); assert.ok(poateRidica('lada', 2));
  assert.equal(urcaCosul(1, 1), 1); assert.equal(urcaCosul(1, 2), 0.5); assert.equal(catTragi(2), 2 * catTragi(1)); assert.equal(urcaCosul(catTragi(2), 2), SUS_COS); assert.equal(urcaCosul(99, 1), SUS_COS);
});

test('foișorul: patru stâlpi la rând îl lasă să se aplece spre golul lor; altfel stă', () => {
  const toate = []; for (let m = 0; m < 1 << LOCURI_STALPI; m++) { const l = [...Array(LOCURI_STALPI).keys()].filter((i) => m & (1 << i)); if (l.length === STALPI) toate.push(l); }
  assert.equal(toate.length, 15); assert.equal(toate.filter((l) => !staDrept(l)).length, 6); // doar cei șase „toți la rând”
  assert.ok(!staDrept([0, 1, 2, 3])); aproape(golul([0, 1, 2, 3]).spre, (3 * Math.PI) / 2); // golul e în spate, între locurile 3 și 0
  assert.ok(staDrept([0, 1, 3, 4])); assert.ok(staDrept([0, 2, 4])); assert.ok(!staDrept([0, 3]));
  for (const l of toate.filter((q) => !staDrept(q))) { const { de, la } = ceMut(l); assert.ok(staDrept([...l.filter((i) => i !== de), la])); }
  for (const start of [[], [0], [2, 3], [0, 1, 2], [5, 0, 1]]) { const l = [...start]; while (l.length < STALPI) l.push(undeStalp(l)); assert.ok(staDrept(l), l.join()); }
  for (const rau of [undefined, [0, 1, 2, 3], [0, 0, 3, 4], [0, 1, 3], [0, 1, 3, 9]]) assert.deepEqual(stalpiiBuni(rau), [0, 1, 3, 4]);
});

test('petrecerea: o singură tavă are câte farfurii sunt musafiri; scaunele nu se calcă', () => {
  for (const n of MUSAFIRI) {
    assert.deepEqual(tavile(n).map((k) => cumAjung(k, n)), ['putine', 'bun', 'multe']);
    for (let i = 0; i < n; i++) { const [x, z] = laMasa(i, n, 1.25); assert.ok(z < 0); if (i) { const [a, b] = laMasa(i - 1, n, 1.25); assert.ok(Math.hypot(x - a, z - b) > 0.8, `${n}`); } }
  }
});
test('becurile: curentul se oprește la primul loc gol; cu toate puse, trece până la capăt', () => {
  assert.equal(panaUnde([4, 1, 5]), 1); assert.equal(panaUnde([4]), 4); assert.equal(panaUnde([]), BECURI);
  const x = Array.from({ length: BECURI }, (_, i) => peSir(tBec(i))); x.forEach((p, i) => { assert.ok(p[1] > 0); if (i) assert.ok(p[0] > x[i - 1][0] + 0.5); });
});

test('curtea: săgețile trec prin toate stațiile și se opresc la capete', () => {
  assert.equal(statiaUrmatoare(STATII[0], -1), null); assert.equal(statiaUrmatoare(STATII.at(-1), 1), null);
  assert.equal(statiaUrmatoare(STATII[0], 1), STATII[1]); assert.equal(statiaUrmatoare(STATII[2], -1), STATII[1]); assert.equal(statiaUrmatoare(10, 1), STATII[2]); assert.equal(statiaUrmatoare(10, -1), STATII[1]);
  assert.equal(inCurte(-99), STATII[0]); assert.equal(inCurte(99), STATII.at(-1)); assert.equal(inCurte(3), 3);
});
