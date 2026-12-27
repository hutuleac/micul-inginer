---
paths:
  - "js/{masina,desen-masina}.js"
  - "js/scene/masina.js"
  - "js/trei/{masina,masina-piese,masina-drum,motoare-masini,boxer}.js"
---

# Mașina mea

| Fișier | Rol |
|---|---|
| `js/masina.js` | mașinile (`MASINI`: ritm, ton, locul luminilor, bușonului, țevii și parbrizului pe model), schimbătorul, mersul, benzina, obstacolele (`OBSTACOLE`, ordinea, `ocolire`), vremea, ștergătorul; fără DOM, testat |
| `js/scene/masina.js`, `js/trei/masina.js` | scena; jocul: comenzile, camera (`CADRE`), alimentarea, sunetele, ce arată „?” (`urmatorul`) |
| `js/trei/masina-piese.js` | drumul care curge, luminile, ploaia și stropii, vaca, pompa |
| `js/trei/masina-drum.js` | obstacolele desenate, ce apare pe câmp (`CAMP`), curcubeul |
| `js/trei/motoare-masini.js`, `js/trei/boxer.js` | motoarele tăiate: șase în linie, V8, respectiv boxerul |
| `js/desen-masina.js` | semnele butoanelor, maneta și cerințele |

- Joc liber, fără runde, ca „Atelierul meu”. Se ține minte doar mașina aleasă (`progres.tine`).
- Mașina stă pe loc, iar drumul se mută pe sub ea și se repetă la 60 m. Ce stă pe drum (vaca) se mută cu `dx`.
- Motorul stă mic, fără cadru și fără fundal, în colțul din stânga sus, prins de cameră (`MOTOARE` în `js/trei/masina.js`: locul, mărimea și cum e întors, `mic` și `mare`). La atingere crește 10 secunde, iar mașina se dă la dreapta; la un obstacol nou se strânge singur. Lumina din cilindri se micșorează cu pătratul scării, altfel orbește.
- Fiecare mașină are motorul ei (`motorul` în `MASINI`): BMW șase în linie, Bronco V8, autopompa șase în linie, mare, fără bujii (diesel), toate din `js/trei/motoare-masini.js`; cele trei Porsche, boxer, din `js/trei/boxer.js`. Ordinea scânteilor e în `DECALAJE` (`js/cilindru.js`, testată). Un rând de cilindri înclinat la `b` are manetonul la `b` + decalaj, de aceea la V8 două biele împart același maneton. Piesele vin din `js/trei/motor-piese.js` (`cilindrul`, `miscaCilindrul`, `chiulasa`, `axulCuCame`): o schimbare acolo se vede și la `motor`.
- **Turația arătată** nu e cea a motorului din calcule (`M.n`), ci a cutiei automate (`creeazaCutia`, `cut.n`): bordul, sunetul, motorul tăiat și tremurul o folosesc pe ea. Motorul e `lin`: fără limitator, cerut de părinte.
- **Roțile unui model nou** trebuie să fie drepte pe axul lor: `roti-axe.mjs` (în `handoffs/probe/jocuri/`) spune cu câte grade sunt înclinate, `handoffs/indreapta-roti.mjs` le îndreaptă în fișier.
- Din mers, `R` și `P` așteaptă: mașina frânează singură, apoi intră treapta (`vrea` și `treapta`). START pornește doar în `P` sau `N`.
- Vaca nu e lovită niciodată, oricât apasă pe accelerație (test). Claxonul o alungă.
- O mașină nouă: un rând în `MASINI` și locurile măsurate pe model; stropii se așază singuri pe geam.
- Ploaia și noaptea vin singure (`creeazaVremea`) și trec la 16 s după ce sunt pornite ștergătoarele sau farurile, ori singure, după 75 s.
- Un obstacol nou: un rând în `OBSTACOLE` (`cum`: `claxon`, `ocoleste`, `asteapta`, `peste`) și desenul lui în `FACE`. `m.vaca` e distanța până la orice oprește mașina, nu doar până la vacă.
- Rotitul mută camera, nu mașina. Gardul și copacii sunt pe ambele părți; se văd doar cei din spatele mașinii.
- Probe, în `handoffs/probe/jocuri/`: `masina.mjs <capturi> ob,vreme,rot,masini`, `masina-butoane.mjs`, `masina-haos.mjs`, `masina-vederi.mjs` (cadrele camerei), `masina-semnal.mjs`, `masina-lumini.mjs` (becurile din spate, la toate mașinile).
- **Camera** își schimbă singură cadrul (`camera`, `CADRE`): `tot` din lateral cât stă, `mers` din spate cât merge în `D`, `drum` din spate și mai de sus cât e un obstacol în față (`inFata`), `pesteCabina` la fel, la o mașină înaltă care oprește aproape de obstacol (autopompa). La fiecare trecere, `intoarce()` aduce înapoi unghiul rotit cu degetul. Un obstacol nou se verifică din spate: stânga sus o acoperă motorul, iar ce e înalt și pe dreapta trece prin fața camerei (de aceea semaforul se strânge).
- **Semnalizarea** (`semnal`: -1 stânga, 1 dreapta, 0 stins): doar stânga pornește ocolirea; dreapta clipește și atât, iar la revenire vine singură. Apăsată pe loc, arată mașina din spate 4 secunde. Locul becurilor din spate e măsurat pe model (`stop`, `semnalSpate`, `inapoi` în `MASINI`).
- Butoanele (`BUTOANE`) stau mereu la vedere, mici: săgeata stângă, ștergătoarele, benzina (inelul = cât e în rezervor), farurile și săgeata dreaptă, lipite de marginea de sus, în dreapta balonului cu cerința; claxonul, pe bord. Cresc și bat când e nevoie de ele, sunt galbene cât sunt pornite și merg oricând; semnalizarea fără motiv se stinge singură după 5 secunde. Cerut de părinte, zonele de atins sunt mai mici decât regula de 128: 86 × 128 sus, 128 × 88 la vopsea și la altă mașină, 132 × 74 pe treaptă la schimbător.
- **Vopseaua** (`alegeVopsea`): tava comună (`deAles`), sus, cu jocul mergând mai departe; ținută minte pe mașină (`vopsea-<fel>`). Culoarea originală e în `MASINI` (`vopsea`), materialul în `ALE_EI`. Se schimbă un material nou, doar pe mașina de aici: cele din `M` sunt și ale mașinilor de la `curse`. Proba: `masina-vopsea.mjs`.
