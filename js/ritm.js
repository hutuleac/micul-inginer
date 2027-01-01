// Cât de des se desenează: 60 de cadre pe secundă doar cât se mișcă ceva cu rost; altfel 30, iar o scenă nemișcată, de două ori pe secundă.
// Desenatul fără oprire, și când copilul doar se uită, încălzește iPad-ul. Calculele sunt fără DOM, testate.
export const VIU = 12, IUTE = 20, BLAND = 28, STA = 500; // milisecunde între două desenări
// Un ecran de 120 Hz poate merge egal și la 40 (fiecare al treilea cadru), ceea ce unul de 60 nu poate: acolo 40 ar sacada, deci rămâne la 60.
const DUPA_DEGET = 1500; // după ce ridici degetul, lucrurile încă se așază

// O mișcare cu sfârșit cere tot ritmul; una care se repetă la nesfârșit (legănat, sclipit) merge și la jumătate.
export const felul = (animatii, conteaza = () => true) => animatii.reduce((f, a) => (!a.isActive() || !conteaza(a) ? f : a.totalDuration() < 1e6 ? 'viu' : f ?? 'bland'), null);

// Balonul cu cerința, mâna și semnele sunt desen, peste scena 3D: ea nu trebuie refăcută pentru ele.
export const inScena = (a) => (a.targets ? !!a.vars.onUpdate || a.targets().some((t) => !t.nodeType) : a.getChildren().some(inScena));

export const cadenta = ({ deget, misca, animatii, linistita, iute }) => (deget || misca || animatii === 'viu' ? (iute ? IUTE : VIU) : linistita && !animatii ? STA : BLAND);

// Degetele de pe ecran: `aici(acum)` e adevărat cât ține unul și încă puțin după.
export function creeazaDegetul() {
  const jos = new Set();
  let ultima = -Infinity;
  return {
    apasa(id, acum) { jos.add(id); ultima = acum; },
    ridica(id, acum) { jos.delete(id); ultima = acum; },
    parasit: (acum) => jos.size === 0 && acum - Math.max(ultima, 0) > PAUZA,
    misca(acum) { ultima = acum; },
    aici: (acum) => jos.size > 0 || acum - ultima < DUPA_DEGET,
  };
}

// Ecranul e iute dacă 30 de cadre la rând vin, în medie, mai des de 10 ms. Odată aflat, nu se mai schimbă: altfel ritmul ar sări încolo și încoace.
export function creeazaEcranul() {
  let iute = false, cate = 0, suma = 0;
  return (ms) => {
    if (iute || ms <= 0) return iute;
    suma += ms;
    if (++cate === 30) { iute = suma / 30 < 10; cate = suma = 0; }
    return iute;
  };
}
export const ecranIute = creeazaEcranul();

export const PAUZA = 180000; // neatins trei minute: nu mai mișcă nimic până la următoarea atingere
export const degetul = creeazaDegetul();
if (globalThis.document) {
  addEventListener('pointerdown', (e) => degetul.apasa(e.pointerId, performance.now()), true);
  addEventListener('pointermove', () => degetul.misca(performance.now()), true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => degetul.ridica(e.pointerId, performance.now()), true);
}
