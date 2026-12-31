---
paths:
  - "js/{utilaje,desen-utilaje}.js"
  - "js/scene/utilaje.js"
  - "js/trei/utilaje*.js"
---

# Șantierul (`utilaje`)

| Fișier | Rol |
|---|---|
| `js/utilaje.js` | limitele articulațiilor, unde ajunge cupa (`balamaua`), pozele de săpat, grămada împinsă; fără DOM, testat |
| `js/trei/utilaje.js`, `js/scene/utilaje.js` | rundele, pe învelișul comun `santierul()` din `etape.js` |
| `js/trei/utilaje-lama.js` | rundele 1–2, buldozerul; `gramada()` |
| `js/trei/utilaje-brat.js` | rundele 3–5: `bratul` (articulațiile și degetul), `peRand` (câte un pas), `singurPeSantier` (liber) |
| `js/desen-utilaje.js` | desenele pentru card și cerințe; partea de care se trage e colorată altfel |

- Se numește `utilaje`, nu `santier`: `js/santier.js` și `js/trei/santier.js` sunt modulele comune ale casei și blocului.
- Excavatorul e condus prin unghiuri: `ex.pune(...balamaua(j), inclinarea(j), tura)`. `LIMITE` ține tijele în cămăși; o limită nouă trece prin testul care încearcă toate combinațiile.
- Pe ecran, degetul se măsoară ca unghi în jurul articulației. La cupă sensul e invers (`SENS`).
- La runda 5, cupa se umple doar dacă a fost deschisă, apoi strânsă jos, în groapă. Vărsată în afara camionului, zona se umple la loc: runda nu se poate bloca. `fereste()` ridică brațul când se întoarce cabina, ca să nu treacă prin camion.
- Buldozerul merge drept pe banda lui și se răsucește pe loc, fără nimic în jur: altfel trece prin grămada vecină.
- Rundele 6–12 (basculanta, betoniera, ce utilaj trebuie, șantier liber) sunt în `PLAN.md`.
