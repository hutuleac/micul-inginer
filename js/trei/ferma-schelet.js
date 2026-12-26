// Animalele adevărate: modelele din modele/, cu oasele mișcate din cod. Fața spre +z, labele pe y = 0, ca toate de la fermă.
import { T, grup, prinde } from './santier.js';

// Numele oaselor din fiecare model. `gat`: cât ia fiecare os din mișcarea capului; `picioare`: sus, apoi jos; `jos`: cât apleacă capul ca să mănânce.
const FELURI = {
  vaca: { inalt: 1.42, inainte: 0.14, jos: 1.7, pas: 5.2, gat: { neck2_010: 0.35, neck_011: 0.35, head_012: 0.3 }, urechi: ['earR_015', 'earL_016'], coada: ['tail2_026', 'tail3_027', 'tail4_028'],
    picioare: [['lfl1_017', 'lfl2_018'], ['lfr1_021', 'lfr2_022'], ['lbl1_02', 'twbL_04'], ['lbr1_031', 'twbR_033']] },
  porc: { inalt: 0.95, inainte: 0.1, jos: 1, pas: 8, legat: true, gat: { neck_04: 0.5, head_05: 0.5 }, urechi: ['earbaseL_06', 'earbaseR_07'], coada: ['tailbase_036'],
    picioare: [['arm_upperL_021', 'shinFL_023'], ['arm_upperR_016', 'shinFR_018'], ['thighBL_033', 'shinBL_034'], ['thighBR_028', 'shinBR_029']] },
  oaie: { inalt: 1.12, inainte: 0.08, jos: 1.9, pas: 7, gat: { Neck1_19: 0.3, Neck2_18: 0.25, Neck3_17: 0.2, Head_16: 0.25 }, urechi: [], coada: ['Tail1_9'],
    picioare: [['FrontUpperLegL_11', 'FrontLowerLegL_10'], ['FrontUpperLegR_14', 'FrontLowerLegR_13'], ['BackLegL_2', 'BackLowerLegL_0'], ['BackLegR_6', 'BackLowerLegR_4']] },
  gaina: { inalt: 0.74, inainte: 0, jos: 2.1, pas: 16, intors: true, gat: { Neck_1_06: 0.45, Neck_2_07: 0.25, Neck_3_00: 0.15, Head_08: 0.15 }, urechi: [], coada: ['Tail_03'], aripi: ['Wing_Left_1_010', 'Wing_Right_1_016'],
    picioare: [['Leg_Left_1_037', 'Leg_left_3_039'], ['Leg_Right_1_022', 'Leg_Right_3_024']] },
  iepure: { inalt: 0.88, inainte: 0, jos: 0.55, pas: 6, salt: 0.16, aplecat: 0.1, gat: { Neck_M_019: 0.5, Head_M_020: 0.5 }, urechi: ['Ear_R_023', 'Ear_L_028'], coada: [],
    picioare: [['frontHip_R_015', 'frontKnee_R_00'], ['frontHip_L_033', 'frontKnee_L_034'], ['backHip_R_03', 'backAnkle_R_05'], ['backHip_L_038', 'backAnkle_L_040']] },
};
const modele = {}, U = new T.Quaternion(), R = new T.Quaternion(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);

export async function incarcaAnimalele() {
  const l = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  await Promise.all(Object.keys(FELURI).map(async (fel) => { modele[fel] ??= aseaza(fel, (await l.loadAsync(`modele/${fel}.glb`)).scene); }));
}

// Modelul la mărimea lui, cu labele pe pământ, și felul în care stă fiecare os în repaus.
function aseaza(fel, scena) {
  const f = FELURI[fel], tot = grup(scena), v = new T.Vector3(), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], piei = [];
  scena.traverse((o) => { if (o.isSkinnedMesh) piei.push(o); });
  // La porc, fișierul îl arată în plin mers; poza în care e legat de oase e cea în picioare, culcată pe spate.
  if (f.legat) { piei[0].skeleton.pose(); tot.rotation.x = -Math.PI / 2; }
  if (f.intors) tot.rotation.y = Math.PI;
  if (f.aplecat) tot.rotation.x = f.aplecat;
  tot.updateMatrixWorld(true);
  for (const o of piei) {
    o.skeleton.update();
    for (let i = 0; i < o.geometry.attributes.position.count; i++) { o.applyBoneTransform(i, v.fromBufferAttribute(o.geometry.attributes.position, i)); v.applyMatrix4(o.matrixWorld).toArray().forEach((q, j) => { min[j] = Math.min(min[j], q); max[j] = Math.max(max[j], q); }); }
    // Atingerea se socotește pe o cutie, nu pe piele: aceea se mișcă în placa video.
    Object.assign(o, { castShadow: true, receiveShadow: true, frustumCulled: false, raycast() {} });
  }
  const k = f.inalt / (max[1] - min[1]), lung = (max[2] - min[2]) * k;
  tot.scale.setScalar(k);
  tot.position.set(-k * (min[0] + max[0]) / 2, -k * min[1], -k * (min[2] + max[2]) / 2 + lung * f.inainte);
  tot.updateMatrixWorld(true);
  const oase = {};
  scena.traverse((o) => { if (o.isBone) { const p = o.parent.getWorldQuaternion(new T.Quaternion()); oase[o.name] = { tata: p, invers: p.clone().invert(), repaus: o.quaternion.clone(), x: o.getWorldPosition(v).x, z: v.z }; } });
  return { tot, oase, lung, lat: (max[0] - min[0]) * k };
}

// Pielea se leagă de oasele copiei ei: `clone` singur ar lăsa toate animalele pe același schelet.
function copie(sursa) {
  const nou = sursa.clone(true), vechi = [], noi = [], leg = new Map();
  sursa.traverse((o) => vechi.push(o)); nou.traverse((o) => noi.push(o));
  vechi.forEach((o, i) => leg.set(o, noi[i]));
  vechi.forEach((o, i) => { if (!o.isSkinnedMesh) return; const s = o.skeleton; noi[i].raycast = o.raycast; noi[i].bind(new s.constructor(s.bones.map((b) => leg.get(b)), s.boneInverses), o.bindMatrix); });
  return nou;
}

export function animalViu(fel) {
  const f = FELURI[fel], { tot: sursa, oase, lung, lat } = modele[fel], model = copie(sursa), os = {}, sus = grup(model);
  model.traverse((o) => { if (o.isBone) os[o.name] = o; });
  const tot = grup(sus, prinde(Math.max(0.7, lat * 1.2), f.inalt, Math.max(0.7, lung), [0, f.inalt / 2, lung * f.inainte]));
  // Starea trupului: capul (sus-jos, stânga-dreapta, pe-o parte), urechile, aripile, mersul (cât și unde e pasul).
  const s = { cap: 0, capY: 0, capZ: 0, urechi: 0, aripi: 0, mers: 0, faza: 0, coada: 1 }, dela = Math.random() * 9, mijloc = f.picioare.reduce((q, [a]) => q + oase[a].z, 0) / f.picioare.length;
  // Rotește un os în axele animalului (x: în față și în jos, y: spre stânga, z: pe-o parte), oricum ar sta axele lui.
  function intoarce(nume, x, y = 0, z = 0) {
    const { tata, invers, repaus } = oase[nume];
    R.setFromAxisAngle(Y, y); if (x) R.multiply(U.setFromAxisAngle(X, x)); if (z) R.multiply(U.setFromAxisAngle(Z, z));
    os[nume].quaternion.copy(invers).multiply(R).multiply(tata).multiply(repaus);
  }
  function pune() {
    const t = gsap.ticker.time + dela, clipa = Math.max(0, Math.sin(t * 0.9) - 0.93) * 10; // din când în când mișcă o ureche
    for (const [n, k] of Object.entries(f.gat)) intoarce(n, (s.cap + Math.sin(t * 1.1) * 0.03 + (f.aripi ? Math.sin(s.faza * 2) * 0.22 * s.mers : 0)) * k, (s.capY + Math.sin(t * 0.37) * 0.16) * k, s.capZ * k);
    f.urechi.forEach((n, i) => { const k = Math.sign(oase[n].x); intoarce(n, 0, 0, k * (s.urechi + (i ? 0 : clipa * Math.sin(t * 26) * 0.3))); });
    f.coada.forEach((n) => intoarce(n, 0, fel === 'vaca' ? 0 : Math.sin(t * 5) * 0.2 * s.coada, fel === 'vaca' ? Math.sin(t * 1.7) * 0.16 * s.coada : 0));
    // Aripa strânsă stă spre coadă: întâi se deschide în lături, apoi bate.
    f.aripi?.forEach((n) => { const k = Math.sign(oase[n].x); intoarce(n, 0, -k * s.aripi * 1.15, k * s.aripi * 0.5); });
    for (const [a, b] of f.picioare) {
      const fata = oase[a].z > mijloc, q = s.faza + (f.salt ? (fata ? 0 : Math.PI * 0.8) : (oase[a].x > 0) === (fata || !!f.aripi) ? 0 : Math.PI);
      intoarce(a, Math.sin(q) * 0.42 * s.mers); intoarce(b, Math.max(0, -Math.cos(q)) * 0.6 * s.mers);
    }
    model.scale.y = sursa.scale.y * (1 + Math.sin(t * 1.9) * 0.008);
  }
  gsap.to({}, { duration: 60, repeat: -1, onUpdate: pune });
  pune();
  return Object.assign(tot, {
    fel, sus, stare: s, lung, inalt: f.inalt,
    // Merge prin punctele [x, z]; întoarce cât durează.
    mergi(puncte, viteza = 1.6) {
      const tl = gsap.timeline();
      let din = [tot.position.x, tot.position.z], unghi = tot.rotation.y, cat = 0;
      for (const p of puncte) {
        const a = din, d = Math.hypot(p[0] - a[0], p[1] - a[1]) / viteza, q = { k: 0 }, u = Math.atan2(p[0] - a[0], p[1] - a[1]), nou = unghi + Math.atan2(Math.sin(u - unghi), Math.cos(u - unghi));
        let inainte = 0;
        tl.to(tot.rotation, { y: nou, duration: Math.min(0.35, d) }, cat).to(q, { k: 1, duration: d, ease: 'none', onUpdate() {
          tot.position.x = a[0] + (p[0] - a[0]) * q.k; tot.position.z = a[1] + (p[1] - a[1]) * q.k;
          s.faza += (q.k - inainte) * d * viteza * f.pas; inainte = q.k; s.mers = 1;
          sus.position.y = Math.abs(Math.sin(s.faza / (f.salt ? 2 : 1))) * (f.salt ?? 0.025);
        } }, cat);
        cat += d; din = p; unghi = nou;
      }
      tl.to(s, { mers: 0, duration: 0.25 }, cat).to(sus.position, { y: 0, duration: 0.15 }, cat);
      return cat;
    },
    mananca(ori = 4) { gsap.timeline().to(s, { cap: f.jos, duration: 0.4 }).to(s, { cap: f.jos * 0.86, duration: 0.16, repeat: ori * 2 - 1, yoyo: true }).to(s, { cap: 0, duration: 0.4 }); return 0.8 + ori * 0.32; },
    nu() { gsap.timeline().to(s, { capY: 0.7, duration: 0.14 }).to(s, { capY: -0.7, duration: 0.2, repeat: 3, yoyo: true }).to(s, { capY: 0, duration: 0.14 }); return 1.1; },
    sare(ori = 2) { gsap.to(sus.position, { y: 0.3, duration: 0.18, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' }); gsap.to(s, { aripi: 1, urechi: 0.3, duration: 0.09, repeat: ori * 4 - 1, yoyo: true }); },
  });
}
