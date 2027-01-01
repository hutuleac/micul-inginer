// Meniul părintelui, pe ecranul de acasă: volumul, ecranul complet și „de la zero”, pentru un joc sau pentru toate.
// Ce șterge se ține apăsat două secunde, ca un copil să nu piardă progresul din greșeală.
import { DOSARE, JOCURI } from './acasa.js';

const TINE = 2000, SE_INCHIDE = 30000;

export function tineApasat(el, gata) {
  let ceas = null;
  const lasa = () => { clearTimeout(ceas); el.classList.remove('tine'); };
  el.addEventListener('pointerdown', () => { lasa(); if (el.disabled) return; el.classList.add('tine'); ceas = setTimeout(() => { lasa(); gata(); }, TINE); });
  for (const tip of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(tip, lasa);
  return lasa;
}

// `stadii()`: { [joc]: { inceput, cat } }, `cat` = „3/16” sau nimic la jocurile libere.
export function creeazaMeniulParintelui({ buton, fundal, stadii, sterge, stergeTot }) {
  const $ = (s) => fundal.querySelector(s);
  let inchide = null, deAnulat = [];
  function jocurile() {
    const s = stadii(), html = (id) => `<button class="joc" data-sterge="${id}" ${s[id]?.inceput ? '' : 'disabled'}><span>${JOCURI[id].nume}</span><small>${s[id]?.cat ?? ''}</small></button>`;
    $('#jocuri').innerHTML = Object.values(DOSARE).map(({ nume, jocuri }) => `<div><h3>${nume}</h3>${jocuri.map(html).join('')}</div>`).join('');
    deAnulat = [...fundal.querySelectorAll('.joc')].map((b) => tineApasat(b, () => { sterge(b.dataset.sterge); jocurile(); spune(`Gata: „${JOCURI[b.dataset.sterge].nume}” o ia de la zero`); }));
  }
  const spune = (text) => { $('#ce').textContent = text; };
  const amana = () => { clearTimeout(inchide); inchide = setTimeout(() => arata(false), SE_INCHIDE); };
  function arata(da) {
    clearTimeout(inchide);
    deAnulat.forEach((f) => f());
    fundal.hidden = !da;
    buton.setAttribute('aria-expanded', da);
    if (da) { jocurile(); spune('Ține apăsat două secunde pe ce vrei să ia de la zero.'); amana(); }
  }
  deAnulat.push(tineApasat($('#reset'), () => { stergeTot(); jocurile(); spune('Gata: toate jocurile o iau de la zero'); }));
  buton.addEventListener('pointerup', () => arata(fundal.hidden));
  $('#inchide').addEventListener('pointerup', () => arata(false));
  fundal.addEventListener('pointerdown', (e) => { if (e.target === fundal) arata(false); else amana(); });
  return { arata };
}
