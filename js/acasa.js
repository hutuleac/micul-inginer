// Jocurile, strânse în cele patru locuri de pe hartă, inelul lor de progres și gazdele. Ecranul unui loc: `js/loc.js`.
import * as sunet from './sunet.js';

export const REPLICI = ['acasa-cere'];
// Cele patru locuri de pe hartă (`js/harta.js`). Fiecare joc stă într-unul singur; unul nou se adaugă aici, în `jocuri`.
export const DOSARE = {
  atelier: { nume: 'Atelier', fond: '#ffe2b8', gazda: 'vulpe', jocuri: ['roti', 'rampa', 'defect', 'motor', 'desfa', 'masina'] },
  drumuri: { nume: 'Drumuri', fond: '#cfe9b9', gazda: 'iepure', jocuri: ['drum', 'robot', 'semafor', 'curse', 'liber', 'oras'] },
  construim: { nume: 'Construim', fond: '#ffd2c4', gazda: 'castor', jocuri: ['utilaje', 'casa', 'creste', 'bloc', 'fabrica', 'ferma', 'forme', 'construiesc', 'blocul'] },
  numere: { nume: 'Numere', fond: '#cfe6f7', gazda: 'bufnita', jocuri: ['lift', 'statia', 'cate', 'scade', 'remorca', 'perechi', 'ridica', 'convoi'] },
};
export const dosarulLui = (id) => Object.keys(DOSARE).find((d) => DOSARE[d].jocuri.includes(id));
// Numele și culoarea fiecărui joc; imaginea lui e `acasa/joc-<joc>.webp`.
export const JOCURI = {
  lift: { nume: 'Liftul', fond: '#cfe6f7' },
  roti: { nume: 'Ce roți punem?', fond: '#ffe2b8' },
  rampa: { nume: 'Proba pe rampă', fond: '#ffe2b8' },
  defect: { nume: 'Ce s-a stricat?', fond: '#ffe2b8' },
  masina: { nume: 'Mașina mea', fond: '#ffe2b8' },
  motor: { nume: 'Cum merge motorul?', fond: '#ffe2b8' },
  desfa: { nume: 'Desfă motorul', fond: '#ffe2b8' },
  drum: { nume: 'Construiește drumul', fond: '#cfe9b9' },
  robot: { nume: 'Robotul șofer', fond: '#cfe9b9' },
  liber: { nume: 'Traseul meu', fond: '#cfe9b9' },
  semafor: { nume: 'Semafor', fond: '#cfe9b9' },
  cate: { nume: 'Câte roți?', fond: '#cfe6f5' },
  scade: { nume: 'Câte rămân?', fond: '#cfe6f5' },
  remorca: { nume: 'Remorca', fond: '#cfe6f5' },
  perechi: { nume: 'Roți duble', fond: '#cfe6f5' },
  ridica: { nume: 'Osia care se ridică', fond: '#cfe6f5' },
  statia: { nume: 'Stația de autobuz', fond: '#cfe6f5' },
  convoi: { nume: 'Continuă șirul', fond: '#cfe6f5' },
  curse: { nume: 'Curse', fond: '#ffd2c4' },
  utilaje: { nume: 'Șantierul', fond: '#ffd2c4' },
  casa: { nume: 'Construim o casă', fond: '#ffd2c4' },
  bloc: { nume: 'Construim un bloc', fond: '#ffd2c4' },
  ferma: { nume: 'Ferma noastră', fond: '#ffd2c4' },
  forme: { nume: 'Din plat în 3D', fond: '#ffd2c4' },
  blocul: { nume: 'Blocul meu', fond: '#ffd2c4' },
  oras: { nume: 'Orașul meu', fond: '#d3e8b8' },
  creste: { nume: 'Casa mea crește', fond: '#ffd2c4' },
  fabrica: { nume: 'Fabrica de perne', fond: '#ffd2c4', gazda: 'gasca' },
  construiesc: { nume: 'Atelierul meu', fond: '#ffd2c4' },
};
export const imagineaJocului = (id, x, y, l, h) => `<image href="acasa/joc-${id}.webp" x="${x}" y="${y}" width="${l}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;

// Cât s-a jucat: un inel cu câte o bucată de rundă (verde = jucată, galben = aici a rămas, gri = nejucată) și numărul celor jucate.
// Jocul terminat primește o stea.
const STEA = Array.from({ length: 10 }, (_, i) => { const u = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 20 : 33; return `${(r * Math.cos(u)).toFixed(1)},${(r * Math.sin(u)).toFixed(1)}`; }).join(' ');
export function inel(total, { facute, acum, gata }) {
  if (gata) return `<polygon class="stea" points="${STEA}"/><text class="cat" dy=".35em">${total}</text>`;
  const cerc = 2 * Math.PI * 24, plin = cerc / total - (total > 14 ? 2 : 3.5);
  const bucati = Array.from({ length: total }, (_, i) => `<circle class="felie${facute.includes(i) ? ' facuta' : i === acum ? ' aici-acum' : ''}" r="24" stroke-dasharray="${plin.toFixed(2)} ${cerc.toFixed(2)}" transform="rotate(${(i * 360) / total - 90})"/>`).join('');
  return `<circle fill="#fff" r="31"/>${bucati}${facute.length ? `<text class="cat" dy=".35em">${facute.length}</text>` : ''}`;
}

// În dosar, un joc cu runde = o bucată de inel; e verde când toate rundele lui sunt jucate. Cele libere nu se numără.
export function stadiulDosarului(dosar, stadii) {
  const jocuri = DOSARE[dosar].jocuri.filter((id) => stadii[id]), facute = jocuri.flatMap((id, i) => (stadii[id].gata ? [i] : []));
  return { total: jocuri.length, facute, acum: jocuri.findIndex((id) => !stadii[id].gata && stadii[id].facute.length), gata: facute.length === jocuri.length };
}
// Gazda unui loc are două înfățișări: liniștită și în plină năzbâtie. `y` e la tălpi.
export const gazda = (cine, x, y, h) => `<g transform="translate(${x} ${y})"><g class="gazda" data-gazda="${cine}"><g class="leagan">${['', '-haios'].map((f) => `<image class="poza${f}" href="acasa/${cine}${f}.webp" x="${-h * 0.4125}" y="${-h}" width="${h * 0.825}" height="${h}"${f ? ' opacity="0"' : ''}/>`).join('')}</g></g></g>`;
export const gazdaJocului = (joc) => JOCURI[joc]?.gazda ?? DOSARE[dosarulLui(joc)]?.gazda;
const SUNETE = { vulpe: 'tuse', castor: 'boing', iepure: 'sonerie', bufnita: 'hihi', gasca: 'mac' };
export function nazbatie(el, cuSunet = true) {
  const [bun, haios] = el.querySelectorAll('image');
  gsap.killTweensOf(el);
  el.revine?.kill();
  if (cuSunet) sunet[SUNETE[el.dataset.gazda]]();
  gsap.set(bun, { opacity: 0 }); gsap.set(haios, { opacity: 1 });
  gsap.fromTo(el, { scaleX: 1.18, scaleY: 0.82 }, { scaleX: 1, scaleY: 1, transformOrigin: '50% 100%', smoothOrigin: false, duration: 0.9, ease: 'elastic.out(1.1, .35)' });
  el.revine = gsap.delayedCall(1.7, () => { gsap.set(bun, { opacity: 1 }); gsap.set(haios, { opacity: 0 }); gsap.fromTo(el, { scaleY: 0.92 }, { scaleY: 1, transformOrigin: '50% 100%', smoothOrigin: false, duration: 0.4, ease: 'back.out(3)' }); });
}
// Gazda de pe un ecran cu alegeri: la atingere face năzbâtia.
export function ascultaGazda(svg) { const g = svg.querySelector('.gazda'); g?.addEventListener('pointerdown', () => nazbatie(g)); return g; }
