---
paths:
  - "js/trei/*.js"
  - "js/scena3d.js"
  - "js/{dinamica,calitate}.js"
  - "modele/*"
  - "texturi/*"
---

# Tot ce e 3D: pachetul three.js, lumea, materiale, modele

| Fișier | Rol |
|---|---|
| `js/trei/cer.js`, `js/trei/materiale.js` | cerul de afară și vremea (`L.cerul.vreme('zi')`, `ploaie`, `frig`, `amurg`, `noapte`); detaliul suprafețelor, terenul, frunzișul |
| `js/trei/particule.js`, `js/trei/miscari.js` | bulgări, stropi, praf, scântei, șuvoiul de beton; cum apare, cade și zboară o piesă |
| `js/scena3d.js` | învelișul comun al jocurilor 3D: încărcare, ieșire, rezervă fără 3D |
| `js/dinamica.js` | cum se mișcă lucrurile grele: `apropie` (pornește și se oprește lin), `arc` (se leagănă); fără DOM, testat |
| `js/ritm.js` | cât de des se desenează scena: 60 pe secundă cât e degetul jos sau se mișcă ceva, altfel 30; testat |
| `js/trei/umbre.js` | harta umbrelor se reface doar când s-a mișcat ceva care face umbră, peste o jumătate de punct din ea; testat |
| `js/calitate.js` | scade singură rezoluția, apoi umbrele, când dispozitivul nu ține pasul; fără DOM, testat, folosit la `motor` prin `L.calitate()` |
| `modele/` | mașinile (GLB, CC BY 4.0) utilajele și mobila (CC0), cu autorii în `SURSE.md` |
| `texturi/` | patru texturi CC0 cenușii, doar pentru detaliu, și `atelier.hdr`, lumina de la motor, cu sursele în `SURSE.md` |

- `lib/three.min.js` e three.js 0.188.0 (MIT), redus la ce folosim. Ca să adaugi o clasă, exporteaz-o dintr-un fișier mic (împreună cu toate cele de acum, plus `RoundedBoxGeometry`, `mergeGeometries`, `GLTFLoader` și `MeshoptDecoder` din `three/addons`) și refă pachetul: `npx esbuild intrare.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js`.
- Se încarcă abia când e ales jocul. Scena din `js/scene/` nu importă three.js direct: testele o deschid în Node.
- `strunjit` cere punctele de jos în sus; invers, piesa se vede pe dinăuntru.
- `creeazaLumea({ atelier: true })` luminează cu fotografia HDR adusă de `incarcaAtelierul()` (`lume.js`), la `motor` și `desfa`; fără el, jocurile păstrează încăperea calculată.
- Un joc dintr-o clădire folosește tot `santierul()` (`etape.js`), cu `hala(runda)`: fără teren, cer și groapă (vezi `fabrica.md`).
- **`L.deseneaza()` se cheamă la fiecare cadru, dar nu desenează mereu** (`js/ritm.js`): tot ritmul îl cer degetul, camera și animațiile GSAP cu sfârșit care mișcă ceva din scenă. Ce se mișcă altfel, din `cadru` (motorul pornit, mașina care merge), se spune prin `L.deseneaza(activ)`. `linistita: true` e pentru o scenă în care nimic nu se mișcă singur: de două ori pe secundă. O animație fără sfârșit cere `repeat: -1`; refăcută la nesfârșit din bucăți scurte, ține iPad-ul la 60. Nu folosi `gsap.ticker.fps()` în jocurile 3D: `calitate.js` ar crede că dispozitivul nu ține pasul.
- **Umbrele nu se refac singure** (`shadowMap.autoUpdate = false`): `umbre.js` urmărește matricea, geometria și vizibilitatea celor cu `castShadow`. Ce schimbă umbra altfel (un shader care mișcă punctele) trebuie spus acolo.
- **`topeste` și `cuGranulatie` păstrează punctele comune** și scot fâșiile turtite de la `strunjit`, mutând punctul dublat peste perechea lui; fără mutare rămân crăpături, puncte de altă culoare pe fețele netede. Piesele mici (`rotunjit`, `bila`, `inel`, `cilindru`) au mai puține muchii, după mărime. Rezoluția rămâne 2: la 1,5 se vede neclar (hotărât de părinte pe 1 ianuarie 2027).
- **Materialele mate sunt simplificate singure** (`faraLuciu`, `materiale.js`, chemat din `lume.js`): orice `MeshStandardMaterial` cu `roughness` de la 0,8 în sus și fără metal pierde luciul calculat. Dacă o suprafață trebuie să lucească, dă-i sub 0,8. Un shader stricat nu oprește jocul, doar nu se mai desenează: caută `Shader Error` în consolă.
- **Jocul lăsat singur trei minute se oprește** (`PAUZA`, `js/ritm.js`; `js/joc.js`): o probă mai lungă, fără evenimente `pointer`, îngheață.
- `creeazaLumea` primește `departe`, `umbre`, `cer`; la scene mari, `lumineaza(x)` mută umbrele după acțiune.
- `incarcaMasinile(ids)` aduce doar mașinile cerute; fără listă, cele trei vechi (`VECHI`, pentru „Desfă motorul”). `modele(runda)` din scenă spune ce cere runda.
- Modele: merge licența corectă sau originea neclară, nu ce e interzis clar (luat din jocuri, reetichetat). Citește și descrierea modelului, nu doar eticheta.
- Liniile (`LineSegments`) prind raza de atingere de la un metru: fără `raycast` gol, se alege altă piesă.
- Ursul și prietenii lui (`PRIETENI`, `js/trei/casa-urs.js`) au același trup și aceleași materiale; un prieten nou primește o față (`FATA`) și o coadă (`COADA`) din materialele de acolo, altfel crește numărul de desenări. Vecinii stau mereu în ordinea din `VECINI`, aceeași cu `fata(i)`.
- Pe un obiect three.js nu pune `id`: e doar de citit și scena nu mai pornește. Folosește alt nume (`fel`, `camera`).
- Când un vehicul frânează, se încarcă sau e lovit, se mișcă doar caroseria (`sasiu` la utilaje, nodul `caroserie` la mașini), pe `arc`. Nu turti și nu înclina tot vehiculul: s-ar mișca și roțile.
- Un material de șantier se face cu `detaliu(...)`: textura se așază după poziție, deci nu cere coordonate, iar `clone()` o păstrează. Culoarea o dă materialul.
- Vremea se schimbă doar prin `L.cerul.vreme(id, durata, bolta)` (`bolta`: într-un tunel se stinge lumina, dar cerul de la capăt rămâne), nu prin `scena.background`: ține împreună cerul, soarele, ceața și umbrele. Doar scenele cu `afara: true` au cer.
- O piesă care apare sau cade folosește `vino` și `cade` (`miscari.js`), nu un tween propriu.
- `scena3d({ modele })` spune ce modele încarcă jocul; fără el, cele trei mașini.
- Pânza stă în spatele SVG-ului; mâna și butoanele rămân în SVG. Fără 3D pe dispozitiv, jocul se întoarce acasă.
- Pachetul three.js e redus: o clasă lipsă (de exemplu `Euler`) dă eroare abia în joc, nu la teste.
- Un singur deget: rotire prin tragere sau atingere. Camera se apropie singură.
- O mașină sau un motor trece prin `topeste()`, care lipește piesele pe materiale; altfel iPad-ul desenează sute de bucăți. Ce se învârte (`userData.invarte`, `roata`) rămâne separat.
- Metalul turnat, periat și lacul sunt în `M` (`unelte.js`), cu granulație calculată, fără fișiere.
- Mașinile sunt modele CC BY, fără sigle, autocolante și plăcuțe cu text. Un model nou: bot spre +x, roți pe y = 0, câte un nod pe roată cu `extras.roata` = raza, autorul în `SURSE.md`. Culorile se schimbă în `MATERIALE`, după numele materialului.
- Nu simplifica tabla unei mașini care are două straturi (lac și ornamente): se străpung și apar pete.
- **Rapier, de luat în seamă în viitor** (hotărât pe 27 decembrie 2026), acolo unde ceva chiar se prăbușește sau se rostogolește liber: lăzi, baloți, stive dărâmate. Nu pentru cursă sau mecanisme: urmarea lor trebuie să fie previzibilă și fără blocaje. `rapier3d-compat` ar adăuga cam 2,2 MB (816 KB comprimat; cifre neoficiale) la ce se ține offline; neîncercat aici și pe iPad. MuJoCo nu: e de robotică, pachetul are 13 MB.
