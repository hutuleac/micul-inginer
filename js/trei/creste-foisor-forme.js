// Foișorul: doar formele. Originea e la mijlocul lui, pe iarbă.
import { T, S, grup, cutie, cilindru, corp, sir, topeste, suprafata } from './santier.js';
import { creanga } from './creste-copac-forme.js';
import { FOISOR, LOCURI_STALPI, locStalp, unghiStalp } from '../creste.js';

const { r: R, h: H, jos: JOS, acoperis: RA, coama: COAMA } = FOISOR, dublu = (m) => Object.assign(m.clone(), { side: 2 }), TIGLE = [dublu(S.rosu), dublu(S.toc)];
// Podeaua cu șase laturi, din scânduri, și papucul de metal al fiecărui stâlp.
export const podeaFoisor = () => topeste(grup(corp(new T.CylinderGeometry(R, R + 0.05, JOS, 6), S.scandura2, [0, JOS / 2, 0], [0, Math.PI / 6 + Math.PI / 3, 0]),
  sir(9, (i) => { const z = -1.72 + i * 0.43, l = 2 * Math.min(R - Math.abs(z) / Math.tan(Math.PI / 3), R) - 0.16; return cutie(l, 0.03, 0.39, i % 2 ? S.scandura : S.scandura2, [0, JOS + 0.012, z]); }),
  sir(LOCURI_STALPI, (i) => { const [x, z] = locStalp(i); return cilindru(0.2, 0.05, S.tabla, [x, JOS + 0.03, z], 'y', 0.17, 16); })));
// Originea stâlpului e la piciorul lui.
export const stalpul = (m = S.toc) => topeste(grup(cilindru(0.1, H, m, [0, H / 2, 0], 'y', 0.09, 14), cilindru(0.15, 0.16, m, [0, 0.1, 0], 'y', 0.14, 14), cilindru(0.12, 0.12, m, [0, H - 0.08, 0], 'y', 0.16, 14)));
// Acoperișul ascuțit; originea e la baza lui, pe capetele stâlpilor. Popii scurți îl leagă de grinda de pe stâlpi.
export function acoperisFoisor() {
  const colt = (i, r, y) => { const u = unghiStalp(i); return [r * Math.cos(u), y, r * Math.sin(u)]; };
  return topeste(grup(sir(6, (i) => suprafata({ puncte: [colt(i, RA, 0.06), colt(i + 1, RA, 0.06), [0, COAMA, 0]], fete: [0, 2, 1] }, TIGLE[i % 2])),
    sir(6, (i) => [creanga(colt(i, RA, 0.04), colt(i + 1, RA, 0.04), 0.07, 0.07, S.scandura2, 8), creanga(colt(i, RA, 0.06), [0, COAMA, 0], 0.045, 0.045, S.scandura2, 8), creanga(colt(i, FOISOR.rs, 0), colt(i + 1, FOISOR.rs, 0), 0.06, 0.06, S.scandura2, 8), creanga(colt(i, FOISOR.rs, 0), colt(i, FOISOR.rs, 0.06 + COAMA * (1 - FOISOR.rs / RA)), 0.05, 0.05, S.scandura2, 8)]),
    corp(new T.SphereGeometry(0.14, 16, 12), S.galben, [0, COAMA + 0.08, 0])));
}
// Foișorul gata, cu stâlpii la locurile din `stalpi`.
export function foisorul(stalpi) {
  const a = acoperisFoisor(), g = grup(podeaFoisor(), stalpi.map((i) => { const o = stalpul(), [x, z] = locStalp(i); o.position.set(x, JOS + 0.05, z); return o; }), a);
  a.position.y = JOS + 0.05 + H;
  const o = topeste(g);
  o.position.set(FOISOR.x, 0, FOISOR.z);
  return o;
}
