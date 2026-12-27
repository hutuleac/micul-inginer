---
paths:
  - "js/{robot,desen-robot}.js"
  - "js/scene/robot.js"
---

# Robotul șofer

| Fișier | Rol |
|---|---|
| `js/robot.js` | rundele (`RUNDE`, hărți scrise cu semne), robotul pas cu pas (`executa`, `ruleaza`) și căutarea (`rezolva`, `sfat`), fără DOM, testat |
| `js/scene/robot.js`, `js/desen-robot.js` | scena; robotul văzut de sus și cartonașele |

- **Comenzile sunt din ochii robotului:** `stanga` și `dreapta` îl întorc pe loc, `inainte` merge o căsuță. Săgețile de pe cartonașe se întorc după direcția lui (`directii`, `js/robot.js`): în șir, cea de dinaintea comenzii; în tavă, cea de la capătul șirului; la `iar`, șirul se întoarce din nou. Deci săgeata arată mereu încotro o ia pe ecran. `iar` („de la capăt”) stă mereu ultimul și e unul singur; se oprește când starea se repetă.
- **O rundă nouă** e un rând în `RUNDE`; testul cere să se rezolve în `locuri` (cel mult 8, atâtea încap), ca `ia` și `claxon` să fie în tavă doar când sunt de folos, iar cu `iar`, fără el să nu încapă. Merge pusă la coadă: progresul ține minte numărul rundei.
- **Aici există buton de pornire** (triunghiul verde sau robotul atins), singura excepție de la „alegerea pornește direct urmarea”: programul se face întâi întreg.
- **După o încercare nereușită programul rămâne**; cartonașul la care s-a oprit are un chenar galben, iar urma punctată rămâne pe hartă. Niciodată „greșit”.
- **Umbra** (`umbra: true`, primele șase runde) arată unde ar ajunge programul. Apoi dispare, ca planul să se facă în minte.
- În `pasi`, `i` e cartonașul, iar `care` e vaca sau lucrul atins.
- Proba: `handoffs/probe/jocuri/robot.mjs` (gesturi clare) și `haos3.mjs robot:1-20`.
- **Culoarea se alege la începutul rundei**, înainte de program. `svgOrigin` la `#umbra` se pune o singură dată: repus după o rotire, GSAP o mută din loc.
