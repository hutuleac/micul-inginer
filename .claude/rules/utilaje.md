---
paths:
  - "js/{utilaje,desen-utilaje}.js"
  - "js/scene/utilaje.js"
  - "js/trei/utilaje*.js"
---

# Șantierul (`utilaje`)

| Fișier | Rol |
|---|---|
| `js/utilaje.js` | limitele articulațiilor, unde ajunge cupa (`balamaua`), pozele de săpat, grămada împinsă, bena, câte cupe încap; fără DOM, testat |
| `js/trei/utilaje.js`, `js/scene/utilaje.js` | rundele, pe învelișul comun `santierul()` din `etape.js` |
| `js/trei/utilaje-lama.js` | runda 1, buldozerul (`curataTerenul`); `gramada()` |
| `js/trei/utilaje-brat.js` | rundele 2, 4 și 5: `bratul` (articulațiile și degetul), `peRand` (câte un pas), `singurPeSantier` (liber) |
| `js/trei/utilaje-camion.js` | rundele 3 și 6: `catIncape` (câte cupe: `incarcata`), `aducePiatra` (înapoi, apoi bena) |
| `js/trei/utilaje-beton.js` | rundele 7–8: `faBetonul` (marfa, toba), `toarnaFundatia` (jgheabul; `toarna` împarte betonul pe fâșii) |
| `js/trei/utilaje-liber.js` | runda 9, liberă: cele patru utilaje deodată; `impinge` și `cadeInGroapa` (grămezile) sunt în `js/utilaje.js` |
| `js/desen-utilaje.js` | desenele pentru card și cerințe; partea de care se trage e colorată altfel |

- Se numește `utilaje`, nu `santier`: `js/santier.js` și `js/trei/santier.js` sunt modulele comune ale casei și blocului.
- Excavatorul e condus prin unghiuri: `ex.pune(...balamaua(j), inclinarea(j), tura)`. `LIMITE` ține tijele în cămăși; o limită nouă trece prin testul care încearcă toate combinațiile.
- Pe ecran, degetul se măsoară ca unghi în jurul articulației. La cupă sensul e invers (`SENS`).
- La runda 5, cupa se umple doar dacă a fost deschisă, apoi strânsă jos, în groapă. Vărsată în afara camionului, zona se umple la loc: runda nu se poate bloca. `fereste()` ridică brațul când se întoarce cabina, ca să nu treacă prin camion.
- Buldozerul merge drept pe banda lui și se răsucește pe loc, fără nimic în jur: altfel trece prin grămada vecină.
- **Povestea nu se întoarce:** fiecare rundă începe de unde s-a oprit cealaltă, iar nimic făcut de copil nu se desface la runda următoare (cerut de părinte: umplea groapa, apoi o săpa iar).
- **Șantierul liber e ultima rundă și trebuie să rămână ultima**, ca la fermă: progresul ține minte numărul rundei. Se încheie din săgeată. Cerința e una singură, iar `A.sta()` se cheamă doar la sfârșit: ar opri toate utilajele. Fiecare are `ocupat`.
- La runda 9, pământul nu se pierde: zonele săpate = ce e în cupă, în camion și în grămezi. Verificat cu gesturi la întâmplare; o mișcare nouă trebuie să păstreze suma.
- La runda 9, pe curtea din dreapta gropii lucrează un singur utilaj: camionul așteaptă să plece buldozerul acasă și invers. `camion.bena` și `gura` betonierei sunt puncte fixe, de la creare; pentru un utilaj care s-a mutat, locul se ia din `tot`.
- „Ce utilaj trebuie?” a fost scoasă din plan: ar fi reluat lucruri deja făcute.
