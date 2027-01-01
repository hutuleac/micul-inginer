---
paths:
  - "js/{fabrica,desen-fabrica}.js"
  - "js/scene/fabrica.js"
  - "js/trei/fabrica*.js"
---

# Fabrica de perne (`fabrica`)

| Fișier | Rol |
|---|---|
| `js/fabrica.js` | formele pernelor (`punctPerna`: de la goală la plină), tiparele (`SETURI`, `DE_ALES`, `ceIese`), așezarea pe pânză, foarfeca (`taiePana`, `taieAtins`), marfa; fără DOM, testat |
| `js/trei/fabrica.js`, `js/scene/fabrica.js` | rundele, pe `santierul()` cu `hala`: clădirea pe dinăuntru, fără teren și cer |
| `js/trei/fabrica-hala.js` | hala, materialele ei (`H`), țeava străvezie (`tubClar`, cu `cale`), lada |
| `js/trei/fabrica-perna.js` | `perna(forma, { panza, marime, k, mic })`, cu `pune(k)`; pânzele, desenate aici (`panza(fel)`) |
| `js/trei/fabrica-puf.js` | `roi(scena, 'pana' sau 'puf', cate)`: multe deodată, un singur desen; `morman` |
| `js/trei/fabrica-gasca.js` | gâsca, stăpâna fabricii: `saluta()`, `sare()`, ca ursul |
| `js/trei/fabrica-receptia.js` | runda 1: descărcatul, apoi aerul trage penele pe țeavă |
| `js/trei/fabrica-croit.js` | rundele 2–4: pânza, tiparele, tăiatul, îmbinarea (`croieste(forma)`) |
| `js/trei/fabrica-cusut.js` | runda 5: ața, cusutul, întorsul la colț, gura; datele în `CUSUT` |
| `js/trei/fabrica-spalat.js` | runda 6: ce se pune în mașină, toba învârtită, uscătorul |
| `js/trei/fabrica-turn.js` | runda 7: turnul de sortat; cine trece îl spune `despartitura`, folosită și la test |
| `js/trei/fabrica-umplut.js` | runda 8: cântarul, duza, buncărul; `butonul(A, stare, …)`: ținut sau atins, folosit și la 10 și 12 |
| `js/trei/fabrica-proba.js` | runda 9: gura cusută cu acul, apoi gâsca sare pe perne |
| `js/trei/fabrica-ambalat.js` | runda 10: cutiile, paletul, stivuitorul, camionul |
| `js/trei/fabrica-comanda.js` | runda 11: tabloul și linia; mai multe perne deodată pe bandă |
| `js/trei/fabrica-libera.js` | runda 12, liberă: alegerile (`PASI_LIBER`), raftul, săgeata de sfârșit |
| `js/desen-fabrica.js` | desenele cerințelor |

- **Ordinea rundelor e fixată** (progresul se ține după număr): recepția, croitul × 3, cusutul, spălatul, sortatul, umplutul, închisul, ambalatul, comanda, apoi fabrica liberă, mereu ultima.
- Fluxul și utilajele sunt ca în filmări din fabrici reale de puf: verde, stâlpi galbeni, lăzi închise la culoare, geamuri prin care se vede puful. Albul se vede doar pe fond închis.
- Gazda e gâsca, nu castorul locului: `gazda` în `JOCURI` (`js/acasa.js`) trece înaintea gazdei locului. Imaginile ei (`acasa/gasca*.webp`) și `acasa/joc-fabrica.webp` sunt randate din modelele jocului, cu `handoffs/probe/fabrica/poze.html`, pe alb și pe negru; transparența iese din diferență.
- La croit, prima pernă se alege dintre cele trei forme; următoarele două, dintre bucăți care aproape se potrivesc. Un singur set dă forma cerută (test). Setul greșit se îmbină pe loc și se vede gaura sau capacul, apoi ies penele.
- Banda și foaia rulată au exact lungimea cercului (test). Interiorul foii rulate se întunecă (`cuUmbra`): altfel gaura nu se vede.
- Foarfeca merge doar înainte, după deget, și iartă 16 cm la capăt: degetul nu trece niciodată exact pe linie. A doua bucată la fel se taie singură.
- **Cusutul:** acul stă, pânza se mișcă (`aseaza`), deci gestul e ținut apăsat, nu urmărit cu degetul: pânza ar fugi de sub el. Mașina se oprește singură la colț. Gura e bună în primele 65% dintre bolduri, cât ține cel puțin o secundă (test); mai departe se coase de tot și se descoase.
- **Spălatul:** penele au copii ale materialelor din `fabrica-puf.js`; colorate direct, ar rămâne murdare în toate rundele. Unde stă fiecare pană se calculează din starea mașinii, nu se simulează.
- **Turnul:** o singură treaptă de aer din patru trece doar puful, alta la fiecare înălțime a pereților (test). Maneta nu se confirmă: rezultatul se vede singur. Runda se termină după timp, nu când se așază ultimul fulg. O pană aflată în aer când scade aerul se ia și ea de la capăt, altfel runda se blochează.
- Culoarea sau starea dintr-o linie de timp GSAP se schimbă în `onStart`, nu când se scrie linia.
- **Umplutul:** ținta crește cu cubul laturii (1, 2, 4 pe cântar; test), iar curgerea încetinește înainte de semn, ca degetul să aibă o secundă (test). Se judecă la 0,35 s după ce degetul s-a ridicat.
- **Comanda** numără pernele când pleacă (`trimise`), dar tabloul se umple când ajung (`facute`): altfel copilul poate trimite una în plus cât sunt altele pe bandă. Una în plus trece prin toată linia, apoi sare din cutie.
- **Fabrica liberă** nu are greșeli: umplutul se oprește singur. Pernele stau în `tinut('fabrica').perne` (ultimele opt, reparate cu `pernaBuna`). „?” face o pernă întreagă, apoi încheie runda.
- Pernele și gâsca văzute de departe costă mult: `mic: true` la perne. Măsurat cu `greu.mjs fabrica 1`: cam 215.000 de triunghiuri la runda 1, 146.000 la croit.
- Ce a croit copilul se ține în progres (`tinut('fabrica').croite`) și stă pe polița din spate la rundele următoare.
- Proba: `handoffs/probe/jocuri/fabrica.mjs runda trage,atinge,gresit,intreaba`.
