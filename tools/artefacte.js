// Caută într-o scenă 3D bucățile care stau în aer: fără drum, din atingere în atingere, până la pământ.
// Fără three.js aici: `bucati` și `plutesc` primesc numere (testate în Node), `dinScena` doar le strânge din scenă (în browser).

export const PAS = 0.04; // cât de fin se eșantionează fețele, în metri; o crăpătură sub ~PAS nu se vede
export const PAMANT = 0.08; // ce coboară până aici stă pe pământ

// Împarte o plasă de triunghiuri (9 numere pe triunghi, în lume) în bucățile legate prin vârfuri comune.
// `topeste()` lipește piese diferite într-o singură plasă: un balot în aer s-ar ascunde în ea.
export function bucati(t, lipit = 0.005) {
  const n = t.length / 9, parinte = Array.from({ length: n }, (_, i) => i), varf = new Map();
  const cap = (i) => { while (parinte[i] !== i) i = parinte[i] = parinte[parinte[i]]; return i; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 9; j += 3) {
    const k = `${Math.round(t[i * 9 + j] / lipit)},${Math.round(t[i * 9 + j + 1] / lipit)},${Math.round(t[i * 9 + j + 2] / lipit)}`;
    if (varf.has(k)) parinte[cap(i)] = cap(varf.get(k)); else varf.set(k, i);
  }
  const grupe = new Map();
  for (let i = 0; i < n; i++) { const c = cap(i); if (!grupe.has(c)) grupe.set(c, []); grupe.get(c).push(i); }
  return [...grupe.values()].map((l) => { const b = new Float32Array(l.length * 9); l.forEach((i, q) => { for (let j = 0; j < 9; j++) b[q * 9 + j] = t[i * 9 + j]; }); return b; });
}

const cheia = (x, y, z) => ((x + 4096) * 8192 + (y + 4096)) * 8192 + (z + 4096);

// Cubulețele prin care trec fețele unei bucăți.
function cuburi(t, pas) {
  const set = new Set();
  for (let i = 0; i < t.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = t.subarray ? t.subarray(i, i + 9) : t.slice(i, i + 9);
    const lung = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz));
    const n = Math.max(1, Math.ceil(lung / pas));
    for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) {
      const a = u / n, b = v / n, c = 1 - a - b;
      set.add(cheia(Math.floor((ax * c + bx * a + cx * b) / pas), Math.floor((ay * c + by * a + cy * b) / pas), Math.floor((az * c + bz * a + cz * b) / pas)));
    }
  }
  return set;
}

export function cutia(t) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < t.length; i++) { const k = i % 3; if (t[i] < min[k]) min[k] = t[i]; if (t[i] > max[k]) max[k] = t[i]; }
  return { min, max };
}

const DEDESUBT = 1; // terenul peste un vârf cu cel mult atât îl ține (piesa e puțin îngropată); mai sus e cer sau acoperiș

// Pentru suprafețele late (teren, drum).
export function sprijin(teren, latura = 4) {
  const celule = new Map();
  for (const t of teren) for (let i = 0; i < t.length; i += 9) {
    const { min, max } = cutia(t.subarray(i, i + 9));
    for (let x = Math.floor(min[0] / latura); x <= Math.floor(max[0] / latura); x++) for (let z = Math.floor(min[2] / latura); z <= Math.floor(max[2] / latura); z++) {
      const k = `${x},${z}`;
      if (!celule.has(k)) celule.set(k, []);
      celule.get(k).push(t.subarray(i, i + 9));
    }
  }
  // Cât e punctul deasupra celei mai înalte suprafețe de sub el (sau puțin peste el); Infinity dacă n-are nimic dedesubt.
  return (x, y, z) => (celule.get(`${Math.floor(x / latura)},${Math.floor(z / latura)}`) ?? []).reduce((gol, [ax, ay, az, bx, by, bz, cx, cy, cz]) => {
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-9) return gol;
    const a = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, b = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, c = 1 - a - b;
    if (a < -1e-6 || b < -1e-6 || c < -1e-6) return gol;
    const h = a * ay + b * by + c * cy;
    return h <= y + DEDESUBT ? Math.min(gol, Math.max(0, y - h)) : gol;
  }, Infinity);
}

// `lista`: [{ t, nume }]. Întoarce grupurile care nu ating pământul nici direct, nici prin alte bucăți.
// O scenă foarte mare nu încape la pasul fin (o hartă din JS ține cam 16 milioane de chei): se ia atunci unul mai rar.
export function plutesc(lista, optiuni = {}) {
  try { return grupuri(lista, optiuni); }
  catch (e) {
    const pas = optiuni.pas ?? PAS;
    if (!(e instanceof RangeError) || pas > 0.3) throw e;
    return plutesc(lista, { ...optiuni, pas: pas * 2 });
  }
}
function grupuri(lista, { pas = PAS, pamant = PAMANT, firimitura = 0.03, teren = lista.teren ?? [] } = {}) {
  const parinte = lista.map((_, i) => i), cap = (i) => { while (parinte[i] !== i) i = parinte[i] = parinte[parinte[i]]; return i; };
  const unde = new Map(), cutii = lista.map((b) => cutia(b.t));
  const vecini = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) vecini.push(x * 8192 * 8192 + y * 8192 + z);
  lista.forEach((b, i) => {
    for (const c of cuburi(b.t, pas)) {
      for (const d of vecini) { const j = unde.get(c + d); if (j !== undefined && j !== i) parinte[cap(i)] = cap(j); }
      unde.set(c, i);
    }
  });
  const grupe = new Map();
  lista.forEach((b, i) => {
    const c = cap(i), g = grupe.get(c) ?? { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], nume: new Set(), bucati: 0, plase: [] };
    for (let k = 0; k < 3; k++) { g.min[k] = Math.min(g.min[k], cutii[i].min[k]); g.max[k] = Math.max(g.max[k], cutii[i].max[k]); }
    g.nume.add(b.nume); g.bucati++; g.plase.push(b.t); grupe.set(c, g);
  });
  const doua = (v) => Math.round(v * 100) / 100;
  const deasupra = sprijin(teren);
  const golul = (plase) => { let m = Infinity; for (const t of plase) for (let i = 0; i < t.length && m > pamant; i += 3) m = Math.min(m, deasupra(t[i], t[i + 1], t[i + 2])); return m; };
  return [...grupe.values()].filter((g) => g.max.some((v, k) => v - g.min[k] >= firimitura)).map((g) => [g, golul(g.plase)]).filter(([g, peste]) => (peste === Infinity ? g.min[1] : peste) > pamant).map(([g, peste]) => ({
    peste: peste === Infinity ? null : doua(peste),
    loc: g.min.map((v, k) => doua((v + g.max[k]) / 2)), marime: g.min.map((v, k) => doua(g.max[k] - v)), gol: doua(g.min[1]), bucati: g.bucati, nume: [...g.nume].slice(0, 3).join(' '),
  }));
}

// Strânge din scena three.js tot ce se vede, ca triunghiuri în lume.
export function dinScena(scena, { lat = 60 } = {}) {
  scena.updateMatrixWorld(true);
  const lista = [];
  lista.teren = [];
  const umbla = (o) => {
    if (!o.visible) return;
    const m = [o.material].flat()[0];
    if (o.isMesh && m && m.visible !== false && m.colorWrite !== false && !(m.transparent && m.opacity < 0.3) && m.type !== 'ShadowMaterial' && m.side !== 1) {
      const p = o.geometry.getAttribute('position'), idx = o.geometry.index, n = idx ? idx.count : p.count, v = o.position.clone();
      const nume = `${o.name || o.parent?.name || o.geometry.type}#${m.color?.getHexString() ?? ''}`;
      const unul = (mat) => {
        const t = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { o.getVertexPosition(idx ? idx.getX(i) : i, v); if (mat) v.applyMatrix4(mat); v.applyMatrix4(o.matrixWorld); t[i * 3] = v.x; t[i * 3 + 1] = v.y; t[i * 3 + 2] = v.z; }
        const c = cutia(t);
        // Cerul, norii și terenul întins nu sunt piese.
        if (c.max[0] - c.min[0] > lat || c.max[2] - c.min[2] > lat) { lista.teren.push(t); return; }
        if (c.min[1] > 30) return; // blocul cu macara trece de 12 m
        for (const b of bucati(t)) lista.push({ t: b, nume });
      };
      if (o.isInstancedMesh) { const mat = o.matrixWorld.clone(); for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, mat); if (Math.abs(mat.determinant()) > 1e-9) unul(mat.clone()); } } else unul(null);
    }
    o.children.forEach(umbla);
  };
  umbla(scena);
  return lista;
}
