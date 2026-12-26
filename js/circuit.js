// Circuitele de la „Curse”, fără DOM: din câteva puncte iese un drum închis, cu dealuri, curbe înclinate și, unde se cere, un looping.
// Fiecare punct are locul `p`, înainte `t`, în sus `u` și la dreapta `r`; mașina stă la `s` metri de la start și la `x` metri de mijloc.
export const PAS = 2, JUMATATE = 5.5; // metri între puncte; jumătate din lățimea drumului

const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mic = (a, b) => plus(a, b, -1), norma = (a) => Math.hypot(...a), unu = (a) => { const n = norma(a) || 1; return a.map((q) => q / n); };
const vectorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lin = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

// Curba lină prin toate punctele, închisă (Catmull-Rom).
function curba(puncte, t) {
  const n = puncte.length, i = Math.floor(t), f = t - i, q = (k) => puncte[(((i + k) % n) + n) % n];
  const [a, b, c, d] = [q(-1), q(0), q(1), q(2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3));
}

// `puncte`: [x, z, y]; startul e la primul. `looping`: { la, raza }, pe o bucată dreaptă; drumul iese pe alături, ca să nu se întâlnească cu el însuși.
export function circuitul({ puncte, looping }) {
  const P = puncte.map(([x, z, y = 0]) => [x, y, z]), des = [], N = 60;
  for (let i = 0; i < P.length * N; i++) des.push(curba(P, i / N));
  const pe = [0];
  des.forEach((p, i) => pe.push(pe[i] + norma(mic(des[(i + 1) % des.length], p))));
  const lung = pe.at(-1), n = Math.round(lung / PAS), loc = [];
  for (let i = 0, j = 0; i < n; i++) {
    const s = (i * lung) / n;
    while (pe[j + 1] < s) j++;
    const f = (s - pe[j]) / (pe[j + 1] - pe[j]), a = des[j], b = des[(j + 1) % des.length];
    loc.push(plus(a, mic(b, a), f));
  }
  let v = loc.map((p, i) => {
    const t = unu(mic(loc[(i + 1) % n], loc[(i + n - 1) % n])), t2 = unu(mic(loc[(i + 3) % n], p)), t1 = unu(mic(p, loc[(i + n - 3) % n]));
    // Curba spre dreapta e plus. Drumul se înclină spre interiorul ei.
    const cotit = (t1[0] * t2[2] - t1[2] * t2[0]) / (3 * PAS), r0 = unu(vectorial(t, [0, 1, 0])), inclina = Math.max(-0.2, Math.min(0.2, cotit * 7));
    const u = unu(plus(vectorial(r0, t), r0, inclina));
    return { p, t, u, r: unu(vectorial(t, u)), cotit };
  });
  if (looping) v = cuLooping(v, looping);
  return { v, n: v.length, lung: v.length * PAS };
}
function cuLooping(v, { la, raza }) {
  const i0 = Math.round(la / PAS), LAT = 2 * JUMATATE + 1.5, VIN = 22, m = Math.round((2 * Math.PI * raza) / PAS), muta = (q, k) => ({ ...q, p: plus(q.p, q.r, k) });
  const inainte = v.slice(0, i0).map((q, i) => muta(q, (-LAT / 2) * lin((i - i0 + VIN) / VIN))), dupa = v.slice(i0).map((q, i) => muta(q, (LAT / 2) * lin(1 - i / VIN)));
  const b = v[i0], t = unu([b.t[0], 0, b.t[2]]), r = unu(vectorial(t, [0, 1, 0]));
  const cerc = Array.from({ length: m }, (_, i) => {
    const a = (i * 2 * Math.PI) / m, sus = [0, 1, 0];
    const p = plus(plus(plus(b.p, t, raza * Math.sin(a)), sus, raza * (1 - Math.cos(a))), r, LAT * (lin(i / m) - 0.5));
    return { p, t: plus(t.map((q) => q * Math.cos(a)), sus, Math.sin(a)), u: plus(sus.map((q) => q * Math.cos(a)), t, -Math.sin(a)), r, cotit: 0, bucla: true };
  });
  return [...inainte, ...cerc, ...dupa];
}

// Unde e un loc de pe circuit: la `s` metri de start, `x` metri spre dreapta, `h` metri deasupra drumului.
export function peCircuit(c, s, x = 0, h = 0) {
  const k = (((s / PAS) % c.n) + c.n) % c.n, i = Math.floor(k), f = k - i, a = c.v[i], b = c.v[(i + 1) % c.n], intre = (q) => plus(a[q], mic(b[q], a[q]), f);
  const t = unu(intre('t')), u = unu(intre('u')), r = unu(intre('r'));
  return { p: plus(plus(intre('p'), r, x), u, h), t, u, r, bucla: a.bucla };
}
