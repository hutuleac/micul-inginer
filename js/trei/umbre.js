// Umbrele se refac doar când s-a mișcat ceva care face umbră: altfel rămân cele de dinainte, identice.
// `prag`: sub o jumătate de punct din harta umbrelor, în metri, mișcarea nu se vede.
export function mutat(a, b, raza, prag) {
  let t = 0, r = 0;
  for (let i = 12; i < 15; i++) t = Math.max(t, Math.abs(a[i] - b[i]));
  for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) r = Math.max(r, Math.abs(a[i] - b[i]));
  return t + r * raza > prag;
}

export function creeazaPaza(scena, soare) {
  const vechi = new Map();
  let tura = 0;
  // Adevărat dacă harta umbrelor trebuie refăcută. Matricele scenei sunt deja la zi.
  return () => {
    const prag = soare.shadow.camera.right / soare.shadow.mapSize.x;
    let nou = !soare.shadow.map, cate = 0;
    tura++;
    const vede = (o, fel, raza) => {
      const g = o.geometry, e = vechi.get(o) ?? { m: new Float32Array(16), fel: null };
      if (g && !raza && !g.boundingSphere) g.computeBoundingSphere();
      if (e.fel !== fel || mutat(o.matrixWorld.elements, e.m, raza ?? g?.boundingSphere.radius ?? 1, prag)) { nou = true; e.fel = fel; e.m.set(o.matrixWorld.elements); }
      e.tura = tura; vechi.set(o, e); cate++;
    };
    vede(soare, ''); vede(soare.target, '');
    scena.traverseVisible((o) => {
      if (!o.castShadow || !o.geometry) return;
      if (o.isSkinnedMesh) o.skeleton.bones.forEach((q) => { if (vechi.get(q)?.tura !== tura) vede(q, '', 0.3); }); // pielea se mișcă odată cu oasele
      const g = o.geometry, d = g.drawRange;
      vede(o, `${g.id} ${g.attributes.position?.version} ${g.index?.version} ${d.start} ${d.count} ${o.count} ${o.instanceMatrix?.version}`);
    });
    if (cate !== vechi.size) { nou = true; for (const [o, e] of vechi) if (e.tura !== tura) vechi.delete(o); }
    return nou;
  };
}
