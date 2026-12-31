// „Casa mea crește”, fără DOM: ce se adaugă lângă casa gata. Întâi piscina: formele, locul ei, apa.
export const RUNDE = 1;

// ---- piscina ---- `GOL`: dreptunghiul scos din iarbă, unde e groapa; `ADANC`: cât de adâncă e.
export const GOL = { x: -14.5, z: 2.4, l: 7.6, a: 5.4 }, ADANC = 1.15;
export const FORME = ['rotunda', 'lunga', 'fasole'];
// Marginea fiecărei forme, față de mijloc, la unghiul-parametru `t`.
const margine = {
  rotunda: (t) => [2.15 * Math.cos(t), 2.15 * Math.sin(t)],
  lunga: (t) => { const p = (v) => Math.sign(v) * Math.abs(v) ** 0.3; return [3.2 * p(Math.cos(t)), 1.35 * p(Math.sin(t))]; },
  fasole: (t) => { const x = 3.1 * Math.cos(t), z = 2.05 * Math.sin(t); return [x, z > 0 ? z - 1.35 * Math.exp(-((x / 1.15) ** 2)) * (z / 2.05) : z]; },
};
// Cât de departe e marginea de mijloc, în direcția `u`. Toate formele se văd întregi din mijloc.
export function raza(forma, u) {
  const n = 180, dx = Math.cos(u), dz = Math.sin(u);
  let r = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = margine[forma]((i * 2 * Math.PI) / n), [bx, bz] = margine[forma](((i + 1) * 2 * Math.PI) / n), ex = bx - ax, ez = bz - az, d = dx * ez - dz * ex;
    if (Math.abs(d) < 1e-9) continue;
    const t = (ax * ez - az * ex) / d, k = (ax * dz - az * dx) / d;
    if (t > 0 && k >= -1e-6 && k <= 1 + 1e-6) r = Math.max(r, t);
  }
  return r;
}
// Unghiurile în care se desenează marginea: dese, plus colțurile golului, ca iarba să-l închidă de tot.
export const UNGHIURI = [...Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36), ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => (Math.atan2(b * GOL.a, a * GOL.l) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b);
// Unde taie direcția `u` marginea golului.
export const laGol = (u) => { const c = Math.cos(u), s = Math.sin(u), k = Math.min(GOL.l / 2 / Math.max(1e-9, Math.abs(c)), GOL.a / 2 / Math.max(1e-9, Math.abs(s))); return [k * c, k * s]; };
// Încape doar forma gropii: oricare alta iese undeva peste mal.
export const incape = (forma, groapa) => UNGHIURI.every((u) => raza(forma, u) <= raza(groapa, u) + 0.05);
export const formaBuna = (f) => (FORME.includes(f) ? f : 'fasole');
