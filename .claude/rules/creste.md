---
paths:
  - "js/{creste,desen-creste}.js"
  - "js/scene/creste.js"
  - "js/trei/creste*.js"
---

# Casa mea crește (`creste`)

| Fișier | Rol |
|---|---|
| `js/creste.js` | formele piscinei (`raza`), golul din iarbă (`GOL`), ce încape; fără DOM, testat |
| `js/trei/creste.js`, `js/scene/creste.js` | rundele, pe învelișul comun `santierul()`, cu `gol: GOL` |
| `js/trei/creste-straturi.js` | `gataPana(n)`: casa locuită (`casaPana(18)`) plus ce s-a adăugat; groapa, piscina, scărița, toboganul |
| `js/trei/creste-piscina.js` | rundele 1–2: forma, umplutul, ce plutește; `inceput`, `privitor` |
| `js/trei/creste-apa.js` | runda 3: plasa, pompa și filtrul (`urmareApa`), baia |
| `js/trei/creste-garaj-forme.js` | garajul (schelet, pereți, acoperiș) și mașina familiei cu bagaje (`masinaFamiliei`) |
| `js/trei/creste-garaj.js` | runda 4: ce garaj încape (`probaGaraj`), pereții și acoperișul; `inceputGaraj`, `condu` |
| `js/trei/creste-usa.js` | runda 5: șina, rolele, motorul și telecomanda (`urmareUsa`); `peTelecomanda`, `pornesteUsa` |
| `js/trei/creste-parcare.js` | runda 6: sosirea, datul înapoi cu senzor (`vitezaParcare`, `pauzaBip`, `cateLiniute`), încărcatul |
| `js/trei/creste-copac-forme.js` | cei trei copaci, podeaua, proptelele, căsuța; `casaInCopac(ordine)` = tot ce e gata după runda 7 |
| `js/trei/creste-copac.js` | runda 7: ursul încearcă copacul (`probaCopac`), podeaua se îndreaptă (`ridicaCapat`, `mingeaPePodea`), căsuța |
| `js/trei/creste-scara.js` | runda 8: treptele (`urca`, `locTreapta`), apoi gardul (`LOCURI_GARD`) |
| `js/trei/creste-scripete.js` | runda 9: coșul, frânghia, a doua roată (`poateRidica`, `urcaCosul`) |
| `js/trei/creste-foisor-forme.js`, `js/trei/creste-foisor.js` | runda 10: stâlpii (`golul`, `staDrept`), acoperișul, ploaia; stă în stânga piscinei (`FOISOR`) |
| `js/trei/creste-petrecere-forme.js`, `js/trei/creste-petrecere.js` | runda 11: scaunele, tava potrivită (`cumAjung`), șirul de becuri (`panaUnde`) |
| `js/trei/creste-curte.js` | runda 12, liberă: privirea (`STATII`), ce răspunde la atingere (`LUCRU`) |
| `js/desen-creste.js` | desenele pentru card și cerințe |

- Povestea nu se întoarce, ca la Șantierul: nimic făcut de copil nu se desface la runda următoare. Groapa e gata săpată dinadins: copilul a săpat deja la casă și la Șantierul.
- Forma gropii se alege la întâmplare la runda 1 și se ține în progres (`tinut('creste').forma`); rundele următoare o citesc prin `formaBuna`. Orice desen nou se probează pe toate trei.
- Iarba din jurul gropii se face în coordonate de lume: textura terenului se așază după poziție. Marginea trece prin colțurile golului (`UNGHIURI`), altfel rămân găuri.
- Ce a pus copilul în apă la runda 2 rămâne acolo (`tinut('creste').lucruri`), și ce s-a dus la fund. Locurile din apă (`PE_APA`, `PE_FUND`) sunt testate la toate formele.
- Ordinea pompă/filtru nu contează (merge și în realitate); contează să fie amândouă.
- Legatul pompei n-are pauză între noduri (`A.sta()` doar la închiderea cercului): altfel un deget iute sare filtrul și gestul bun iese greșit.
- Pompa, filtrul și țevile stau în `gataPana(n > 2)`, în ordinea aleasă de copil (`tinut('creste').prin`).
- Garajul are pragul ușii la `GARAJ.x`, spre dreapta, și se întinde spre casă: așa se vede din profil. Cel scurt e cel mai înalt, iar cel scund cel mai lung, ca mărimea singură să nu dea răspunsul (test).
- Mașina familiei e `bronco`, electrică: la runda 6 se încarcă, deci sună cu `bucla('electric')`, nu cu `vruum`.
- Peretele dinspre noi al garajului coboară cât se lucrează înăuntru (`garaj.arata(false)`) și se ridică la sfârșit. Ce trebuie văzut înăuntru stă sub y = 2,4: mai sus îl acoperă streașina.
- Ușa deschisă stă toată sub tavan, peste bagaje (`panoul`, test).
- Lângă perete mașina încetinește, ca degetul să apuce să se ridice în locul bun (peste 1,2 s, test). La a doua lovitură se așază singură.
- După runda 6 mașina rămâne la încărcat (`masinaParcata`, în `gataPana(n > 5)`) și se vede prin geam.
- Copacul bun stă mereu în `COPAC_B`; se amestecă doar ceilalți doi, iar camera se mută după grup. Ordinea se ține în progres (`tinut('creste').copaci`), iar rundele următoare o citesc prin `ordineaCopacilor`.
- Cel uscat e cel mai gros, iar cel subțire cel mai înalt, ca mărimea să nu dea răspunsul (test).
- La scară nu există treaptă greșită: ursul urcă după fiecare cât ajunge (`AJUNGE_URS` locuri). Sunt trepte pentru toate locurile, deci runda nu se blochează. Cele puse de copil rămân (`tinut('creste').trepte`). Scara e lată, ca ursul să nu acopere locurile.
- Scripetele e adevărat: cu două roți, coșul urcă jumătate din frânghia trasă (test). Frânghia rămâne prinsă când se ridică degetul; mânerul se întoarce singur sus. A doua roată se poate pune și înainte de prima încercare.
- Coșul gol, gustarea și lada rămân în `casaInCopac(…, cuScripete)`, pentru rundele de după 9.
- Acoperișul foișorului stă doar dacă mijlocul lui e între stâlpi: din 15 așezări, cad cele șase cu toți patru la rând (test). Se apleacă spre gol, iar copilul mută un singur stâlp, nu o ia de la capăt. Locurile se țin în progres (`stalpi`).
- Becurile sunt pe un singur fir, altceva decât cercul cu fir roșu și albastru de la „Casa”: un loc gol le ține pe toate stinse. Numărul de musafiri se ține în progres (`musafiri`).
- **Curtea liberă e ultima rundă și trebuie să rămână ultima**, ca la Șantierul. `A.sta()` se cheamă doar la sfârșit; fiecare lucru are steagul lui de ocupat.
- Toată curtea deodată cere peste 500 de desenări, deci privirea merge de-a lungul ei. Cel mai aglomerat loc, lângă piscină, stă puțin sub 430 (424 cu cinci jucării și piscina lungă): ce se adaugă și nu se mișcă se topește (`topeste`), iar umbrele care nu se văd se opresc. Măsurat cu `handoffs/probe/jocuri/creste-max.mjs`.
- Podeaua stă într-un cui: orice jumătate de ecran ridică de capătul ei, tras sau cu atingeri. Se acceptă la ridicarea degetului (`eDreapta`).
- Cu un singur loc rămas, `banc` trimite locul null la atingere: `loc ??= B.goale()[0]`. Proba prin atingere, cu toate piesele puse, o prinde.
- Proba: `handoffs/probe/jocuri/creste.mjs` (`FORMA=rotunda|lunga|fasole`); la runda 12, `creste-liber.mjs` și `creste-alegeri.mjs` (alte alegeri ale copilului, plecat din mijlocul mișcării).
