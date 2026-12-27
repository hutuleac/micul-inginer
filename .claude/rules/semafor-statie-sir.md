---
paths:
  - "js/{intersectie,desen-semafor,statie,desen-statie,convoi,desen-convoi,sir,desen-sir,lumi-sir,final-sir,joc-sir}.js"
  - "js/scene/{semafor,statia,convoi}.js"
---

# Semafor, Stația de autobuz, Continuă șirul

| Fișier | Rol |
|---|---|
| `js/intersectie.js`, `js/scene/semafor.js`, `js/desen-semafor.js` | jocul „Semafor”: benzile, verdele și rundele (fără DOM, testat); scena; intersecția și mașinile cu girofar. Direcțiile sunt legate: una singură are verde. `comuta` (semaforul atins) face și roșu, `cere` („?”, mașina atinsă) doar verde. Cine nu mai poate frâna e `hotarat` și trece. Sirena trece și pe roșu, dar numai când copilul i-a făcut loc: `cedeaza` trage la margine mașina atinsă (`cedat`, `lat`), iar cealaltă direcție nu are verde. Aici mâna arată chiar ce e de atins. Banda `d` face la dreapta singură și cedează; cu ea, brațul din dreapta începe cu `LARGA` mai încolo, iar zebra de jos lipsește. Testul verifică dreptunghiurile vehiculelor la atingeri întâmplătoare |
| `js/statie.js`, `js/scene/statia.js`, `js/desen-statie.js` | jocul „Stația de autobuz”: rundele (`erau`, `statii`, `aburit`, `invers`), locurile și covrigii (fără DOM, testat); scena; oamenii (`om(i)`, capul în 0,0) și autobuzul, desenate la locul din stație, deci oprit are deplasarea 0. Cine e în scaun are clasa `asezat` și se vede doar bustul; nimic din coafură nu trece de y = −46, altfel iese de sub abur și trădează răspunsul |
| `js/convoi.js`, `js/scene/convoi.js`, `js/desen-convoi.js` | „Continuă șirul”: rundele (`grup`, `n`, `lipsa`, `tava`; testul cere un singur răspuns bun), scena, vehiculele din lateral cu botul spre stânga (`convoiul('fel:culoare')`). Un singur loc gol e la rând odată. O notă pe fel de vehicul: `sunet.ton` |
| `js/sir.js`, `js/joc-sir.js`, `js/desen-sir.js`, `js/lumi-sir.js`, `js/final-sir.js` | „Continuă șirul”, rundele 13–26 (scena trece la ele din `porneste`): rundele și locurile (`RUNDE_NOI`, fără DOM, testat); jocul comun; piesele (`piesa('fel:formă:culoare')`); decorul fiecărei lumi; finalul ei |

La „Continuă șirul”, de la runda 13:

- `RUNDE` rămâne doar cu vehicule (testele ei cer un grup care se repetă și roți); o rundă de alt fel merge în `RUNDE_NOI`, cu regula ei rescrisă în `REGULI` din test. O lume nouă cere intrare în `LOCURI`, `LUMI` și `FINALE`.
- `grupe` spune cum se cântă și ce se colorează după o alegere nepotrivită; cu `odata`, grupul sare deodată (perechile din oglindă, rândurile și coloanele).
- Conturul locului gol are mereu aceeași mărime, iar piesele de pe tavă aceeași scară: altfel arată răspunsul la cele care cresc.
- Mărimea, rotirea și săritura unei piese stau în `o.s`, `o.r`, `o.dy` (cu `o.aseaza`), locul în `x`, `y` din GSAP: nu le anima pe `o.sare` direct.
- Intrusul scos e o copie; originalul se șterge, că poate e încă un deget pe el.
- La fructe e un singur gol: cu două, merge și un șir care se repetă din trei în trei.
- Aici nu se cheamă `deAles`: nu e niciun vehicul de care să agăți ceva.
- Planșa: rundele 13–26 se fotografiază întregi (`DECUPAJ`, 0, 0, 1116, 744), cu tava ascunsă, mai puțin la 26.
- **La șirurile noi**, `DE_ALES` (`js/joc-sir.js`) spune ce se alege la final, pe lumi: pălăria la `colier` și `fructe`, culoarea la `rachete`.
