// Învelișul comun al jocurilor de șantier: cerința, indiciile, camera, degetul și cadrul. Fiecare rundă e o etapă.
import { creeazaLumea } from './lume.js';
import { teren, pamant, creeazaBucati, recuzita, smocuri, ceas, camp } from './santier.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana } from '../mana.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';
import { vopsesteAles, vopsesteTot } from './alese.js';

// `pasi`: câte o funcție pe etapă; `gataPana(n)`: tot ce e construit înainte de ea; `adanc`: de câte ori e groapa mai adâncă decât la casă.
// `sapat(runda)`: cât e săpat la început din fiecare zonă; `lucruri(runda)`: dacă stau scule pe lângă șantier.
// `gol`: { x, z, l, a }, unde e gaura din iarbă, când nu e groapa casei.
// `hala(runda)`: clădirea pe dinăuntru, în locul terenului, al cerului și al gropii.
// `curat: true`: iarbă peste tot, fără groapă și fără scule pe jos, ca la fermă. `plus(A)` adaugă ce are doar clădirea aceea; `liber(runda)` întoarce, la rundele cu stradă, unde pot sta iarba înaltă și pietrele: (z, x) => bool.
export function santierul({ pasi, gataPana, adanc = 1, plus, zid = () => false, liber, curat = false, joaca, hala, sapat = (runda) => (runda ? [1, 1, 1, 1] : [0, 0, 0, 0]), lucruri = (runda) => runda > 1, gol }) {
  return function porneste(svg, panza, { voce, gata, runda }) {
    const L = creeazaLumea(svg, panza, { departe: 260, umbre: 11, afara: !hala, podeaGoala: false }), { scena, ochi, tinta } = L;
    const sol = pamant();
    sol.o.scale.y = adanc;
    sol.pune(sapat(runda));
    const facut = gataPana(runda);
    scena.add(...(hala ? [hala(runda)] : [teren(liber?.(runda), curat, gol), smocuri(260, liber?.(runda))]), facut);
    if (!curat && !hala) scena.add(sol.o);
    if (lucruri(runda) && !curat && !hala) scena.add(facut.recuzita = recuzita());
    L.lumineaza(0);
    camp.iarba.value = curat ? 1 : 0;
    camp.casa.value = zid(runda) ? 1 : 0;
    let etapa = null;
    const A = {
      svg, L, scena, sol, facut, voce, gata, stare: 'asteapta', bucati: creeazaBucati(scena),
      // Așteaptă ceva de la copil; `sta` oprește indiciile cât se mișcă lucrurile.
      // `cerinta: false` e o reacție: la repetare se aude tot cerința dinainte.
      cere(nou, id, cerinta = true) { A.stare = nou; voce.spune(id, cerinta); indiciu.asteapta(); },
      sta() { A.stare = 'asteapta'; indiciu.opreste(); },
      atins: () => indiciu.atins(),
      priveste(de, spre, durata = 0) {
        if (!durata) { ochi.position.set(...de); tinta.set(...spre); return; }
        gsap.to(ochi.position, { x: de[0], y: de[1], z: de[2], duration: durata, ease: 'sine.inOut' });
        gsap.to(tinta, { x: spre[0], y: spre[1], z: spre[2], duration: durata, ease: 'sine.inOut' });
      },
      // Locul unde vine o piesă clipește până e ocupat.
      loc(o) { scena.add(o); return o; },
      // Un pas de ales: `unde`, în scenă, zboară varianta aleasă.
      alege(fel, unde, apoi) { A.sta(); deAles(svg, { fel, tinta: L.peEcran(unde), pus: (id) => vopsesteAles(fel, id, 0.7) }, apoi); },
      sterge(o) { gsap.killTweensOf([o.position, o.scale, o.rotation]); o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); },
      bine(unde = tinta) { raspunsBun(); A.bucati.scantei(unde); },
      bravo(id, dupa = 3) { rundaGata(svg, gata); voce.spune(id, false); gsap.delayedCall(dupa, gata); },
    };
    plus?.(A);
    vopsesteTot();
    const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => etapa.arata(A.stare) });

    function cadru(timp, dt) {
      const s = Math.min(0.05, dt / 1000);
      etapa.cadru?.(s, timp);
      ceas.value = timp;
      if (L.cerul) L.cerul.cadru(timp);
      A.bucati.cadru?.(s);
      L.deseneaza();
    }
    // `joaca(A, runda)`: ce răspunde la o atingere fără să țină de cerință. Dă, pentru un deget, urmarea lui sau null; dacă degetul pleacă la drum, gestul e al rundei.
    const deJoaca = joaca?.(A, runda, () => etapa.proba?.());
    let deget = null, de = null, miscat = false, atinsa = null, apasat = null;
    svg.onpointerdown = (e) => {
      indiciu.atins();
      // Un deget care doar se sprijină pe ecran lasă locul celui nou; unul care trage o piesă, nu.
      if (deget !== null) { if (miscat) return; etapa.sus({ type: 'pointercancel', pointerId: deget }); }
      deget = e.pointerId; de = { x: e.clientX, y: e.clientY }; miscat = false;
      svg.setPointerCapture(deget);
      atinsa = A.stare === 'asteapta' ? null : deJoaca?.(e) ?? null;
      apasat = e;
      if (A.stare !== 'asteapta' && !atinsa) etapa.jos(e);
    };
    svg.onpointermove = (e) => { if (e.pointerId !== deget) return; miscat ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12; if (atinsa) { if (!miscat) return; atinsa = null; if (A.stare !== 'asteapta') etapa.jos(apasat); } etapa.misca?.(e); };
    svg.onpointerup = svg.onpointercancel = (e) => { if (e.pointerId !== deget) return; deget = null; if (atinsa) { if (e.type === 'pointerup') atinsa(); atinsa = null; return; } etapa.sus(e); };

    etapa = pasi[runda](A);
    gsap.ticker.add(cadru);
    return {
      pas() {
        if (A.stare === 'asteapta') return;
        // Ce ține degetul se lasă întâi jos: altfel aceeași piesă s-ar pune de două ori.
        if (deget !== null) { const pointerId = deget; deget = atinsa = null; etapa.sus({ type: 'pointercancel', pointerId, pas: true }); }
        etapa.pas(A.stare);
      },
      opreste() {
        gsap.ticker.remove(cadru);
        indiciu.opreste();
        svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
        L.inchide();
      },
      desenate: L.desenate,
      // Pentru probe automate.
      stare: () => ({ stare: A.stare, ...etapa.proba(), ...(A.vii && { vii: A.vii().map((a) => ({ fel: a.fel, ocupat: !!a.ocupat, ...L.peEcran(a.position.clone().setY(a.inalt / 2)) })) }) }),
    };
  }
}
