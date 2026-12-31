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
| `js/trei/creste-piscina.js` | rundele piscinei |
| `js/desen-creste.js` | desenele pentru card și cerințe |

- Povestea nu se întoarce, ca la Șantierul: nimic făcut de copil nu se desface la runda următoare. Groapa e gata săpată dinadins: copilul a săpat deja la casă și la Șantierul.
- Forma gropii se alege la întâmplare la runda 1 și se ține în progres (`tinut('creste').forma`); rundele următoare o citesc prin `formaBuna`. Orice desen nou se probează pe toate trei.
- Iarba din jurul gropii se face în coordonate de lume: textura terenului se așază după poziție. Marginea trece prin colțurile golului (`UNGHIURI`), altfel rămân găuri.
- Cu un singur loc rămas, `banc` trimite locul null la atingere.
- Proba: `handoffs/probe/jocuri/creste.mjs`.
