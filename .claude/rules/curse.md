---
paths:
  - "js/{curse,circuit,desen-curse}.js"
  - "js/scene/curse.js"
  - "js/trei/{cursa,cursa-lume,cursa-lucruri,cursa-masina,cupa,pista,masini}.js"
---

# Curse

Copilul conduce: camera e în spatele mașinii, care merge singură înainte; degetul ținut pe ecran o duce la stânga sau la dreapta. Nu există răspuns greșit, cronometru sau loc ultim.

| Fișier | Rol |
|---|---|
| `js/circuit.js` | un drum închis din puncte, cu dealuri și looping: poziția și direcția la orice metru (`peCircuit`); fără DOM |
| `js/curse.js` | circuitele (`CIRCUITE`), ce e pe ele (`O`), rundele (`RUNDE`), garajul, cauciucurile și mersul cursei (`creeazaCursa`); fără DOM, testat |
| `js/trei/cursa.js` | jocul: alegerea mașinii, semaforul, cursa cu camera ei, boxele, podiumul, poliția, focul, cursa liberă |
| `js/trei/cursa-lume.js` | drumul, câmpul, decorul fiecărei lumi, tribuna, vremea |
| `js/trei/cursa-lucruri.js` | ce e pe drum: fulgere, săgeți, rampe, cutii, animale |
| `js/trei/cursa-masina.js`, `js/trei/cupa.js` | mașina așezată pe drum, cu roți, arcuri și flăcări; cupa |
| `js/trei/cursa-teluri.js` | țelurile: puii, animalele cu înghețată, rablele, inelele, răscrucea cu tunel; ce duce mașina pe ea |
| `js/desen-curse.js` | cauciucurile, pistele și țelurile (`TEL`), ca desene |
| `js/trei/pista.js` | doar culorile, placa de drum și copacul, folosite de alte jocuri 3D |

- **O rundă nouă** e o linie în `RUNDE`; o pistă nouă, o linie în `CIRCUITE` și una în `O`, plus lumea ei în `cursa-lume.js` și desenul în `PISTE`. Testele cer: circuitul se închide, virajele sunt mai largi decât drumul, cursa se termină în 15–95 s oricum ar conduce copilul.
- **Copilul nu e niciodată ultimul:** adversarii țin distanța din `GOLURI`. Cine ia fulgere și apasă turbo ajunge primul, cine doar se uită, al doilea (test).
- **În spatele copilului, între 3 și 15 m, nu stă nicio mașină** (`creeazaCursa`): ar fi în fața camerei și ar acoperi tot. Ce ajunge totuși lângă cameră nu se desenează.
- **Rampa:** săritura pornește de la capătul ei, iar până acolo mașina o urcă (`urca`, `lung` și `inalt` în `LUCRURI`, aceleași și la desen). Fără asta trece prin ea și dispare. Peste rampă, camera se ridică.
- **Loopingul:** camera se ține de drum, iar privirea vine mai aproape, altfel mașina iese pe jos din cadru.
- **Prăpastia** se trece mereu: puterea săriturii se socotește din viteză (`pestePrapastie`).
- **La boxe**, cauciucul nepotrivit face mașina să patineze pe loc, apoi roțile se dau iar jos și rămân două variante. Când se schimbă înainte de start, poarta și vecinii se ascund: ar sta în fața mașinii.
- Loviturile sunt vesele: cutiile zboară, animalele se feresc singure. Pe banane sau gheață mașina se învârte o dată și merge mai departe.
- Progresul vechi al jocului (16 runde, altele) se șterge o singură dată (`muta`, `js/progres.js`).
- Repere: cel mult circa 470.000 de triunghiuri și 250 de desenări, cu umbre. Ce e mărunt, lângă drum, nu face umbră.
- Girofarurile sunt două materiale comune (`clipeste`, `masini.js`): o mașină nouă cu girofar le ia din `MATERIALE`. O mașină nouă în garaj: fișierul, `MATERIALE` și un loc în `GARAJ`.
- Probe: `curse-gesturi.mjs <dosar>` (deget ținut, turbo, cauciuc greșit apoi bun, prăpastie, looping, foc, garaj). O cursă ține până la un minut și jumătate: la `haos3.mjs`, limita e cel puțin 110.
- **Adversarii nu trec unul prin altul** (`departe`, `js/curse.js`; test: sub 3% din timp). Lovesc și ei lucrurile (`lovitDeEi`, `zdrobitDeEi`), fără sunet și fără zguduit.
- **Volanul e al degetului care ține** (`degete`, `ridicat`): când pleacă ultimul pus, conduce iar cel rămas.
- **O mașină ascunsă la final** primește `m.ascuns`; `asazaMasinile` rescrie `visible` la fiecare cadru. Ce se prinde de `L.cerul.bolta` se scoate în `construieste`.
- **Țelul unei curse** e o linie în `TELURI` (`js/curse.js`), pe `id`-ul rundei: `fel` și locurile. Un fel nou cere: `LUCRURI` cu `tel: true`, forma în `creeazaTelul`, desenul în `TEL`, replica și cerința `curse-<fel>`. Cursa liberă ia țelul rundei cu aceeași pistă (`R.tel`).
- **Ce e strâns rămâne strâns** (cheia `tel|i`), restul așteaptă turul următor; nu se cere nimic și nu se pierde nimic. Un țel stă la cel puțin 12 m de orice alt lucru (test).
- **Răscrucea:** de la `TUNEL.alege` metri înainte, fiecare mașină rămâne pe partea ei (`laRascruce`); altfel ar trece prin perete. În tunel, camera coboară și stă drept în spatele mașinii.
- **Înghețata pleacă cu 15 m înainte de animal**, ca bucuria lui să se vadă înainte să treacă mașina de el.
- **La rampă, `eu.h` crește cât urcă:** ce se sare „pe dedesubt” se verifică cu `eu.aer && eu.h > 1.1`, altfel rampa însăși nu mai aruncă mașina (test).
