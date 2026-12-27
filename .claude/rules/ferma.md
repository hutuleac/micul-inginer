---
paths:
  - "js/{ferma,cerinte-ferma}.js"
  - "js/scene/ferma.js"
  - "js/trei/ferma*.js"
---

# Ferma noastră

| Fișier | Rol |
|---|---|
| `js/ferma.js` | locurile, câmpul, ce se potrivește cu ce, comenzile de la piață, ferma salvată; fără DOM, testat |
| `js/trei/ferma.js`, `js/scene/ferma.js` | jocul, pe învelișul `santierul({ curat: true })`: iarbă peste tot, fără groapă și fără scule |
| `js/trei/ferma-straturi.js` | formele și `fermaPana(n)`, ferma la începutul rundei `n`; `campulNou` ține fâșiile |
| `js/trei/ferma-schelet.js`, `modele/{vaca,porc,oaie,gaina,iepure}.glb` | animalele mari: modelele, oasele mișcate din cod, `mergi`, `mananca`, `nu`, `sare` |
| `js/trei/ferma-reactii.js` | `poanta(A, a)`: ce face un animal atins |
| `js/trei/ferma-animale.js`, `js/trei/ferma-utilaje.js` | fabricile de animale, puiul din forme, pălăria; tractorul, combina, camionul, ce se leagă de tractor |
| `js/trei/ferma-curte.js` | formele de pe pământul nou, peste pod, și `curteaNoua(n)` |
| `js/trei/ferma-ajutor.js` | părțile din care se compun rundele: `alegePiesa` (o piesă bună din câteva, la un singur loc), `unde` (o piesă, mai multe locuri), `numara` (lucruri atinse pe rând, cu cifra), `deCateOri` (același gest de câteva ori), `condu`; apoi `vedere` (mută camera, apoi începe), `aduce` (animalele care se văd în rundă), `arunca` |
| `js/trei/ferma-construit.js` (1–4), `ferma-camp.js` (5–8), `ferma-ingrijit.js` (9–13), `ferma-parau.js` (14–16), `ferma-moara.js` (17–18), `ferma-livada.js` (19–21), `ferma-furtuna.js` (22–23), `ferma-libera.js` (24) | rundele, din părți pentru `insira` |
| `js/cerinte-ferma.js` | cerințele desenate și semnele de peste scenă |

- Ferma liberă e ultima rundă și trebuie să rămână ultima: progresul ține minte numărul rundei. O rundă nouă înaintea ei mută progresul copiilor.
- Fâșiile se arată până la un `k` și de la un capăt (`dela`): `arat`, `seminte`, `plantele`, `paie`. Vehiculul merge cu `lucru(A, v, varf)`; `varf` e cât e de la el până unde lucrează, negativ când unealta e în spate.
- Coapte și necoapte se deosebesc greu din culoarea câmpului, deci fiecare fâșie are și un semn (`verde` = necoaptă).
- Piesele din față nu intră în pătratul butonului din colț (stânga jos): mută `x` sau camera.
- Un gol, o ușă, o fâșie: mărimile sunt în `js/ferma.js`, iar testul spune care singură se potrivește.
- **Oasele** se întorc doar prin `intoarce(nume, x, y, z)`, în axele animalului: axele lor din fișier diferă de la un model la altul, iar la porc numele stânga/dreapta sunt amestecate. Fiecare copie are scheletul ei (`copie`); `clone` singur le-ar mișca pe toate deodată. Modelele nu se trec prin `topeste`.
- **Poantele din runde** (`joaca`, `js/trei/ferma.js`): răspund doar animalele fără treabă în rundă (`OCUPATE`). O atingere lângă o piesă sau un loc al rundei (`LANGA`) e a rundei, iar un gest care pleacă la drum i se dă ei. O rundă nouă care mișcă sau cere un animal îl trece în `OCUPATE`. Proba: `ferma-vii.mjs`.
- O poantă mișcă doar `sus`, nu animalul: locul lui e cel salvat. Oul găinii e de joacă și dispare.
- Plantele nu fac umbră: altfel desenările cresc mult. Reper: sub 330.000 de triunghiuri și 430 de desenări, la ferma liberă plină (`CEL_MULT`).
- `suna(fel)` dă glasul fiecărui animal. Iepurele nu are glas: se aude cum ronțăie. Un animal fără înregistrare ia pocnetul scurt, nu sunetul altuia.
- La ferma liberă, atingerile se socotesc din punctul de pe ecran (`dinTava`, `inCerc`, `cladirea`), nu din elemente SVG. Ce se salvează trece prin `citita`, iar locurile prin `locBun`, deja rotunjite.
- **Pământul nou** e centrat pe `CURTE_X`, dincolo de pârâu, și are camera lui. `facut.vede('veche' | 'noua' | 'tot')` ascunde curtea care nu se vede: împreună trec de bugetul de triunghiuri. La ferma liberă, butonul de pe margine trece dintr-o curte în alta, iar ce pune copilul stă doar în cea veche.
- Ce se construiește în runda R apare în `fermaPana(n)` de la n = R. Runda 22 se joacă în curtea veche, iar peticul de pe acoperiș rămâne.
- La `aduce`, animalele care nu sunt în listă se ascund. Cele aduse fac poante, dacă nu sunt în `OCUPATE`.
- Piesele de jos trebuie să încapă pe ecran cu tot cu zona de atins: patru piese cer pas mic sau cameră mai departe. O piesă scăpată în afară nu dă eroare; se vede abia la proba cu degetul.
- Moara se oprește mereu cu aripile pe diagonală (`stai`), altfel acoperă roțile dințate.
- **Alegerile de culoare:** `deAlesAici(A, fel, loc)` (`js/trei/ferma-ajutor.js`) e o parte din `insira`: grajdul în runda 1, tractorul în 5 și 14, moara în 17. Materialul se leagă cu `seVopseste(fel, material)` (`js/trei/alese.js`), din fișierul fermei, ca `alese.js` să nu încarce ferma peste tot.
- **Relief pe pământ și iarbă**, numai la fermă (ales de părinte pe 27 decembrie 2026): `terenul(true)`, cerut de `teren(liber, plin)`; înălțimile sunt în `materiale.js`. De urmărit pe iPad: să nu licărească la mișcarea camerei.
