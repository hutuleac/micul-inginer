// Cât de des se desenează: 60 de cadre pe secundă doar cât se mișcă ceva cu rost; altfel 30, iar o scenă nemișcată, de două ori pe secundă.
// Desenatul fără oprire, și când copilul doar se uită, încălzește iPad-ul. Calculele sunt fără DOM, testate.
export const VIU = 12, BLAND = 28, STA = 500; // milisecunde între două desenări; 12 ține un ecran de 120 Hz la 60
const DUPA_DEGET = 1500; // după ce ridici degetul, lucrurile încă se așază

// O mișcare cu sfârșit cere tot ritmul; una care se repetă la nesfârșit (legănat, sclipit) merge și la jumătate.
export const felul = (animatii, conteaza = () => true) => animatii.reduce((f, a) => (!a.isActive() || !conteaza(a) ? f : a.totalDuration() < 1e6 ? 'viu' : f ?? 'bland'), null);

// Balonul cu cerința, mâna și semnele sunt desen, peste scena 3D: ea nu trebuie refăcută pentru ele.
export const inScena = (a) => (a.targets ? !!a.vars.onUpdate || a.targets().some((t) => !t.nodeType) : a.getChildren().some(inScena));

export const cadenta = ({ deget, misca, animatii, linistita }) => (deget || misca || animatii === 'viu' ? VIU : linistita && !animatii ? STA : BLAND);

// Degetele de pe ecran: `aici(acum)` e adevărat cât ține unul și încă puțin după.
export function creeazaDegetul() {
  const jos = new Set();
  let ultima = -Infinity;
  return {
    apasa(id, acum) { jos.add(id); ultima = acum; },
    ridica(id, acum) { jos.delete(id); ultima = acum; },
    aici: (acum) => jos.size > 0 || acum - ultima < DUPA_DEGET,
  };
}

export const degetul = creeazaDegetul();
if (globalThis.document) {
  addEventListener('pointerdown', (e) => degetul.apasa(e.pointerId, performance.now()), true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => degetul.ridica(e.pointerId, performance.now()), true);
}
