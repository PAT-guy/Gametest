// ================= Modèles des unités =================
function kit() {
  const mats = [];
  const M = c => { const m = lambert(c); mats.push(m); return m; };
  const part = (geo, mat, x, y, z, parent) => {
    const m = shadowed(new THREE.Mesh(geo, mat));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  return { mats, M, part };
}
const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// roue complète : pneu, jante claire, moyeu
function wheel(part, M, x, y, z, r, w, parent) {
  const t = part(new THREE.CylinderGeometry(r, r, w, 12), M(0x23262f), x, y, z, parent), s = Math.sign(x) || 1; t.rotation.z = Math.PI / 2;
  part(new THREE.CylinderGeometry(r * 0.58, r * 0.58, w * 1.08, 8), M(0x84848e), x, y, z, parent).rotation.z = Math.PI / 2; part(new THREE.CylinderGeometry(r * 0.2, r * 0.2, w * 1.3, 6), M(0x363844), x, y, z, parent).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const b = part(Box(w * 1.02, r * 2.04, r * 0.12), M(0x363844), x, y, z, parent); b.rotation.x = i * 0.785; }
}
function buildConvoy() {
  const g = new THREE.Group(), { mats, M, part } = kit();
  const wood = M(0x744630), light = M(0xa26a44), cloth = M(0xf4e8c1), fold = M(0xead09a), dark = M(0x363844), flag = M(0xf2c14e), ivory = M(0xfbf3d9);
  for (let i = 0; i < 5; i++) part(Box(0.32, 0.2, 3.0), i % 2 ? wood : light, -0.68 + i * 0.34, 0.78, 0, g);
  [-0.85, 0.85].forEach(x => { part(Box(0.08, 0.35, 3), wood, x, 1.0, 0, g); });
  [[-0.98, -1.0], [0.98, -1.0], [-0.98, 1.0], [0.98, 1.0]].forEach(([x, z]) => { const r = part(new THREE.TorusGeometry(0.52, 0.07, 4, 12), dark, x, 0.56, z, g); r.rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) part(Box(0.06, 1.0, 0.07), light, x, 0.56, z, g).rotation.x = i * 0.785; part(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 6), dark, x, 0.56, z, g).rotation.z = Math.PI / 2; });
  loft(part, g, [[-1.3, 1.6, 0.78, 0.72], [-0.65, 1.68, 0.82, 0.8], [0, 1.64, 0.8, 0.74], [0.65, 1.7, 0.82, 0.8], [1.0, 1.66, 0.8, 0.76]], { dos: cloth, peau: cloth, ventre: wood, motif: fold }, i => i % 3 === 0);
  part(Box(0.55, 0.5, 0.5), light, 0.45, 1.2, 1.25, g); part(Box(0.58, 0.08, 0.53), dark, 0.45, 1.2, 1.25, g); const b = part(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 8), wood, -0.4, 1.2, 1.25, g); part(new THREE.CylinderGeometry(0.255, 0.255, 0.08, 8), dark, -0.4, 1.2, 1.25, g);
  // deux bœufs attelés
  const O = { dos: M(0x744630), peau: M(0xa26a44), ventre: M(0xead09a), motif: M(0xf4e8c1) };
  [-0.5, 0.5].forEach((x, n) => { const o = newGroup(x, 0, 2.55, g); loft(part, o, [[-0.72, 1.0, 0.18, 0.24], [-0.4, 1.02, 0.34, 0.36], [0.1, 1.02, 0.36, 0.4], [0.45, 1.12, 0.3, 0.38], [0.75, 1.2, 0.18, 0.24]], O, (i, t) => (i * 5 + n + Math.round(t * 3)) % 6 === 0, 2); loft(part, o, [[0.6, 1.26, 0.15, 0.17], [0.85, 1.2, 0.17, 0.18], [1.15, 1.08, 0.12, 0.12]], O, null, 2); part(Box(0.22, 0.14, 0.06), O.motif, 0, 1.06, 1.16, o);
    [-1, 1].forEach(s => { limb(part, ivory, V3(s * 0.12, 1.36, 0.8), V3(s * 0.36, 1.55, 0.86), 0.05, 0.015, o, 4); part(Box(0.05, 0.06, 0.06), dark, s * 0.16, 1.25, 0.95, o); [-0.45, 0.4].forEach(z => { limb(part, O.peau, V3(s * 0.2, 0.9, z), V3(s * 0.2, 0.12, z), 0.12, 0.08, o, 5); part(Box(0.17, 0.12, 0.19), dark, s * 0.2, 0.06, z + 0.02, o); }); }); limb(part, O.dos, V3(0, 1.15, -0.7), V3(0, 0.5, -0.85), 0.04, 0.06, o, 4); });
  part(Box(1.5, 0.12, 0.14), wood, 0, 1.5, 3.05, g); part(Box(0.1, 0.1, 1.9), wood, 0, 0.95, 2.2, g);
  part(Box(0.08, 1.6, 0.08), dark, 0, 2.9, -1.1, g); part(Box(0.7, 0.4, 0.05), flag, 0.38, 3.5, -1.1, g); part(Box(0.16, 0.4, 0.06), M(0xc4452e), 0.38, 3.5, -1.1, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 1.5 };
  return g;
}
function buildJeep() {
  const g = new THREE.Group(), { mats, M, part } = kit(), body = M(0x7c6c48), shade = M(0x6b5a3e), dark = M(0x23262f), metal = M(0x5c5c66), glass = M(0x8cc5d6), lamp = M(0xffe08a), red = M(0xc4452e);
  part(Box(1.35, 0.22, 2.9), dark, 0, 0.55, 0, g); part(Box(1.45, 0.42, 1.0), body, 0, 0.92, 0.85, g); part(Box(1.25, 0.1, 0.95), shade, 0, 1.17, 0.85, g); [-0.25, 0, 0.25].forEach(z => part(Box(0.8, 0.04, 0.07), dark, 0, 1.24, 0.85 + z, g));
  part(Box(1.3, 0.36, 0.06), shade, 0, 0.9, 1.37, g); for (let i = 0; i < 6; i++) part(Box(0.07, 0.28, 0.04), dark, -0.35 + i * 0.14, 0.92, 1.41, g); [-0.54, 0.54].forEach(x => { part(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 8), lamp, x, 0.95, 1.42, g).rotation.x = Math.PI / 2; part(Box(0.12, 0.09, 0.05), red, x, 0.85, -1.44, g); });
  part(Box(1.55, 0.14, 0.14), metal, 0, 0.6, 1.52, g); part(Box(1.5, 0.12, 0.12), metal, 0, 0.6, -1.5, g);
  [-0.7, 0.7].forEach(x => { part(Box(0.1, 0.42, 1.75), body, x, 0.92, -0.5, g); part(Box(0.12, 0.06, 1.75), shade, x, 1.14, -0.5, g); [0.95, -0.95].forEach(z => { part(Box(0.42, 0.08, 1.05), shade, x * 1.22, 1.0, z, g); part(Box(0.4, 0.2, 0.08), shade, x * 1.22, 0.9, z + 0.5, g); }); part(Box(0.07, 0.75, 0.07), dark, x * 0.93, 1.5, -0.95, g); });
  part(Box(1.35, 0.07, 0.07), dark, 0, 1.88, -0.95, g); part(Box(1.3, 0.42, 0.08), body, 0, 0.92, -1.36, g); part(Box(1.3, 0.08, 1.7), dark, 0, 0.72, -0.5, g);
  const w = newGroup(0, 1.2, 0.3, g); w.rotation.x = -0.25; part(Box(1.25, 0.42, 0.04), glass, 0, 0.24, 0, w); [-0.63, 0, 0.63].forEach(x => part(Box(0.06, 0.5, 0.07), shade, x, 0.24, 0, w)); part(Box(1.32, 0.06, 0.07), shade, 0, 0.47, 0, w);
  const sp = newGroup(0, 1.08, -1.5, g); sp.rotation.y = Math.PI / 2; wheel(part, M, 0, 0, 0, 0.36, 0.2, sp); [[-0.88, -0.95], [0.88, -0.95], [-0.88, 0.95], [0.88, 0.95]].forEach(([x, z]) => wheel(part, M, x, 0.45, z, 0.46, 0.3, g));
  const drv = newGroup(-0.32, 1.42, -0.2, g); headgear(part, M, drv, 'casquette', 0x5a6a3a); part(Box(0.5, 0.5, 0.32), M(0x8f7d52), 0, -0.22, 0, drv); [-1, 1].forEach(s => limb(part, M(0x8f7d52), V3(s * 0.24, -0.08, 0), V3(s * 0.1, -0.22, 0.38), 0.08, 0.07, drv, 5)); part(new THREE.TorusGeometry(0.15, 0.03, 4, 8), dark, 0, -0.2, 0.4, drv).rotation.x = -0.5;
  // tireur debout derrière la mitrailleuse
  const bust = newGroup(0.1, 1.95, -0.95, g); headgear(part, M, bust, 'stetson', 0xb8814e, 'moustache'); part(Box(0.6, 0.62, 0.38), M(0xe8743b), 0, -0.27, 0, bust); part(Box(0.16, 0.5, 0.05), M(0xf4e8c1), 0, -0.25, 0.2, bust); part(Box(0.5, 0.5, 0.3), M(0x6b5a3e), 0, -0.8, 0, bust); [-1, 1].forEach(s => limb(part, M(0xe8743b), V3(s * 0.32, -0.06, 0), V3(s * 0.08, -0.2, 0.5), 0.1, 0.08, bust, 5));
  part(Box(0.07, 0.55, 0.07), dark, 0.1, 1.5, -0.4, g); part(Box(0.16, 0.18, 0.55), metal, 0.1, 1.74, -0.35, g); limb(part, dark, V3(0.1, 1.76, -0.1), V3(0.1, 1.76, 0.75), 0.05, 0.05, g, 6); part(Box(0.2, 0.2, 0.2), M(0x5a6a3a), 0.28, 1.68, -0.35, g); part(Box(0.36, 0.34, 0.3), M(0x5a6a3a), -0.42, 0.95, -1.15, g); part(Box(0.24, 0.42, 0.14), red, 0.76, 0.98, -0.2, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0.1, 1.76, 0.75), chest: 1.1 };
  return g;
}

function buildMine() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  part(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 8), M(0x3a3a42), 0, 0.12, 0, g);
  part(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 6), M(0xd9302b), 0, 0.27, 0, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 0.2 };
  return g;
}

// ================= Êtres vivants : outils =================
// Un corps est une peau continue tendue sur une suite de sections, de l'arrière vers
// l'avant. Le dos, le flanc et le ventre ont chacun leur teinte, plus un motif.
const Sph = r => new THREE.SphereGeometry(r, 7, 5);
const Cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0);
function limb(part, mat, a, b, r1, r2, parent, n = 6) { // membre tendu entre deux points
  const d = b.clone().sub(a), m = part(new THREE.CylinderGeometry(r2, r1, d.length(), n), mat, 0, 0, 0, parent);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}
function plate(part, mat, pts, parent) { // surface mince visible des deux côtés
  const P = []; for (let i = 1; i < pts.length - 1; i++) { P.push(...pts[0], ...pts[i], ...pts[i + 1], ...pts[0], ...pts[i + 1], ...pts[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return part(g, mat, 0, 0, 0, parent);
}
// pts : [z, y, demi-largeur, demi-hauteur] ; mats : { dos, peau, ventre, motif } ; pat(anneau, angle) dit où va le motif
function loft(part, parent, pts, mats, pat, sub = 3) {
  const N = 12, S = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sub; k++) { const q = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; S.push([0, 1, 2, 3].map(j => { const v = cr(q[0][j], q[1][j], q[2][j], q[3][j], k / sub); return j > 1 ? Math.max(0.01, v) : v; })); }
  S.push(pts[pts.length - 1]);
  const R = S.map((s, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[1] - a[1]) / l, tz = (b[0] - a[0]) / l;
    return Array.from({ length: N }, (_, j) => { const t = (j - 0.5) / N * 6.2832, c = Math.cos(t) * s[3]; return [Math.sin(t) * s[2], s[1] + c * tz, s[0] - c * ty]; });
  });
  const out = { dos: [], dos2: [], peau: [], peau2: [], ventre: [], motif: [] }, tri = (k, a, b, c) => out[k].push(...a, ...b, ...c);
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N; j++) {
    const j2 = (j + 1) % N, t = Math.min(j, N - j) / N * 6.2832, A = R[i][j], B = R[i][j2], C = R[i + 1][j2], D = R[i + 1][j];
    let k = pat && t < 1.95 && pat(i, t, R.length) ? 'motif' : t < 0.7 ? 'dos' : t < 1.95 ? 'peau' : 'ventre';
    if ((k === 'dos' || k === 'peau') && (i * 13 + Math.min(j, N - j) * 7 + (i * j) % 5) % 4 === 0) k += '2'; // écailles : une face sur quatre est plus sombre
    tri(k, A, C, B); tri(k, A, D, C);
  }
  const first = [0, S[0][1], S[0][0]], last = [0, S[S.length - 1][1], S[S.length - 1][0]];
  for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; tri('peau', first, R[0][j], R[0][j2]); tri('peau', last, R[R.length - 1][j2], R[R.length - 1][j]); }
  for (const k in out) if (out[k].length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out[k], 3)); part(g, mats[k] || mats[k.replace('2', '')] || mats.peau, 0, 0, 0, parent); }
}
const PAT = {
  bandes: (i, t) => (i % 5 < 2 && t < 1.2) || (i % 5 === 0 && t < 1.75),
  fines: (i, t) => (i % 3 === 1 && t < 1.4),
  taches: (i, t) => (i * 7 + Math.round(t * 10)) % 5 < 2 && t < 1.7,
  selle: (i, t, n) => t < 1.3 && i > n * 0.12 && i < n * 0.5,
};
const newGroup = (x, y, z, parent) => { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; };
const nuance = (c, k) => new THREE.Color(c).multiplyScalar(k);
function skins(M, o) { return { dos: M(o.dark), dos2: M(nuance(o.dark, 0.72)), peau: M(o.skin), peau2: M(nuance(o.skin, 0.74)), ventre: M(o.belly), motif: M(o.mark === undefined ? o.dark : o.mark) }; }
function eyes(part, M, head, x, y, z, e, c) { const w = M(c || 0xffe08a), b = M(0x1a1c2c); [-1, 1].forEach(s => { part(Box(e * 0.7, e, e * 1.25), w, s * x, y, z, head); part(Box(e * 0.75, e * 0.95, e * 0.5), b, s * (x + e * 0.08), y, z + e * 0.3, head); }); }

// ================= Chasseurs =================
// Huit métiers, huit silhouettes : la coiffe, le sac et l'arme suffisent à les distinguer.
function headgear(part, M, h, kind, c, face = '', sk = 0xe0b07a, hr = 0x3b2a22, long = false) {
  const m = M(c), d = M(0x1a1c2c), skin = M(sk), hair = M(hr);
  if (long) { part(Box(0.44, 0.52, 0.14), hair, 0, 0.08, -0.17, h); [-0.2, 0.2].forEach(x => part(Box(0.08, 0.34, 0.2), hair, x, 0.14, -0.06, h)); }
  if (kind === 'aucun') { part(Box(0.42, 0.14, 0.42), hair, 0, 0.42, -0.02, h); part(Box(0.38, 0.09, 0.12), hair, 0, 0.38, 0.17, h); }
  part(Box(0.36, 0.38, 0.36), skin, 0, 0.2, 0, h); part(Box(0.1, 0.1, 0.1), skin, 0, 0.17, 0.21, h);
  if (kind !== 'masque') { [-0.09, 0.09].forEach(x => part(Box(0.07, 0.08, 0.04), d, x, 0.24, 0.18, h)); part(Box(0.4, 0.26, 0.2), hair, 0, 0.22, -0.12, h); [-0.1, 0.1].forEach(x => part(Box(0.1, 0.03, 0.04), hair, x, 0.3, 0.185, h)); [-0.2, 0.2].forEach(x => part(Box(0.05, 0.1, 0.09), skin, x, 0.2, 0.02, h)); part(Box(0.12, 0.03, 0.03), M(0x8e2c25), 0, 0.07, 0.18, h); }
  if (face === 'barbe') { const g = M(hr === 0x3b2a22 ? 0x744630 : hr); part(Box(0.38, 0.17, 0.12), g, 0, 0.04, 0.15, h); part(Box(0.24, 0.12, 0.12), g, 0, -0.08, 0.15, h); }
  if (face === 'moustache') part(Box(0.24, 0.06, 0.07), M(0x9a9aa2), 0, 0.11, 0.2, h);
  if (face === 'cigare') { limb(part, M(0x744630), V3(0.06, 0.08, 0.18), V3(0.12, 0.06, 0.36), 0.03, 0.03, h, 4); part(Box(0.05, 0.05, 0.04), M(0xe8743b), 0.125, 0.06, 0.37, h); part(Box(0.37, 0.1, 0.37), M(0x744630), 0, 0.04, 0, h); }
  if (face === 'lunettes') [-0.1, 0.1].forEach(x => part(Box(0.13, 0.12, 0.05), M(0x72b0c8), x, 0.24, 0.2, h));
  if (kind === 'stetson') { const b = part(new THREE.CylinderGeometry(0.42, 0.38, 0.07, 8), m, 0, 0.4, 0, h); b.scale.z = 1.15; part(new THREE.CylinderGeometry(0.17, 0.24, 0.28, 6), m, 0, 0.55, 0, h); part(new THREE.CylinderGeometry(0.245, 0.25, 0.07, 6), d, 0, 0.46, 0, h); limb(part, M(0xc4452e), V3(0.24, 0.46, 0), V3(0.36, 0.78, -0.14), 0.05, 0.015, h, 4); }
  if (kind === 'capuche') { part(Cone(0.34, 0.62, 6), m, 0, 0.42, -0.08, h).rotation.x = -0.25; part(Box(0.5, 0.2, 0.34), m, 0, 0.02, -0.08, h); [[0.2, 0.5, 0.05], [-0.18, 0.42, 0.1], [0.05, 0.62, -0.16], [-0.24, 0.3, -0.14], [0.26, 0.25, -0.1]].forEach((q, i) => { const f = part(Cone(0.07, 0.3, 4), M(i % 2 ? 0x94b957 : 0x744630), ...q, h); f.rotation.z = -q[0] * 4; f.rotation.x = -0.6; }); part(Box(0.38, 0.12, 0.05), M(0x23331f), 0, 0.09, 0.19, h); }
  if (kind === 'casquette') { part(Box(0.42, 0.16, 0.42), m, 0, 0.44, -0.01, h); part(Box(0.36, 0.06, 0.26), m, 0, 0.38, 0.3, h); if (face !== 'rase') part(Box(0.34, 0.14, 0.1), hair, 0, 0.05, 0.17, h); }
  if (kind === 'casque') { const q = part(Sph(0.32), m, 0, 0.34, 0, h); q.scale.y = 0.8; [-0.12, 0.12].forEach(x => part(Box(0.14, 0.11, 0.05), M(0x72b0c8), x, 0.4, 0.33, h)); [-0.21, 0.21].forEach(x => part(Box(0.03, 0.34, 0.05), d, x, 0.12, 0.06, h)); part(new THREE.CylinderGeometry(0.33, 0.36, 0.06, 8), m, 0, 0.3, 0, h); part(Box(0.42, 0.07, 0.1), d, 0, 0.38, 0.28, h); }
  if (kind === 'masque') { const q = part(Sph(0.31), m, 0, 0.28, -0.02, h); q.scale.y = 1.1; part(Box(0.32, 0.12, 0.12), M(0x8cc5d6), 0, 0.27, 0.24, h); part(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 6), d, 0, 0.1, 0.28, h).rotation.x = Math.PI / 2; [-0.18, 0.18].forEach(x => { const f = part(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), M(0x9a9aa2), x, 0.1, 0.22, h); f.rotation.x = Math.PI / 2; f.rotation.z = -x * 3; }); part(Box(0.64, 0.05, 0.06), d, 0, 0.42, 0, h); }
  if (kind === 'colonial') { const q = part(Sph(0.31), m, 0, 0.38, 0, h); q.scale.y = 0.85; const b = part(new THREE.CylinderGeometry(0.36, 0.45, 0.09, 8), m, 0, 0.35, 0.02, h); b.scale.z = 1.2; part(new THREE.CylinderGeometry(0.33, 0.34, 0.06, 8), M(0x5d3b2a), 0, 0.41, 0, h); }
  if (kind === 'croix') { const q = part(Sph(0.32), m, 0, 0.34, 0, h), r = M(0xc4452e); q.scale.y = 0.85; part(Box(0.12, 0.07, 0.42), r, 0, 0.6, 0, h); part(Box(0.42, 0.07, 0.12), r, 0, 0.6, 0, h); }
}
function buildHunter(o) {
  const g = new THREE.Group(), b = new THREE.Group(), K = 1.2; b.scale.setScalar(K); g.add(b);
  const { mats, M, part } = kit();
  const vest = M(o.vest), shirt = M(o.shirt || 0xe0b07a), pants = M(o.pants || 0x6b5a3e), boot = M(0x3b2a22), belt = M(0x1a1c2c), skin = M(o.skin || 0xe0b07a), gun = M(0x23262f), steel = M(0x6e6e78), wood = M(o.bois || 0x8a5a3a);
  const big = o.big || 1, legs = [];
  [-1, 1].forEach(s => {
    const hip = newGroup(s * 0.15 * big, 0.92, 0, b);
    limb(part, pants, V3(0, 0.02, 0), V3(0, -0.6, 0), 0.16 * big, 0.12 * big, hip); part(Box(0.24, 0.34, 0.26), boot, 0, -0.72, 0, hip); part(Box(0.24, 0.14, 0.2), boot, 0, -0.84, 0.18, hip); part(Box(0.27, 0.05, 0.5), belt, 0, -0.9, 0.08, hip); [-0.62, -0.72].forEach(q => part(Box(0.14, 0.03, 0.03), shirt, 0, q, 0.14, hip)); part(Box(0.2, 0.16, 0.1), o.knee ? M(o.knee) : pants, 0, -0.34, 0.11, hip); part(Box(0.07, 0.2, 0.18), M(nuance(o.pants || 0x6b5a3e, 0.7)), s * 0.14 * big, -0.2, 0, hip);
    legs.push(hip);
  });
  const torso = part(new THREE.CylinderGeometry(0.4 * big, 0.29 * big, 0.68, 8), vest, 0, 1.28, 0, b); torso.scale.z = 0.68;
  part(Box(0.16 * big, 0.62, 0.1), shirt, 0, 1.3, 0.23 * big, b);
  const bl = part(new THREE.CylinderGeometry(0.31 * big, 0.31 * big, 0.1, 8), belt, 0, 0.96, 0, b); bl.scale.z = 0.75; part(Box(0.14, 0.16, 0.12), belt, -0.28 * big, 0.92, 0.1, b); part(Box(0.12, 0.1, 0.04), M(0xf2c14e), 0, 0.96, 0.24 * big, b);
  [-1, 1].forEach(s => { part(Box(0.15, 0.15, 0.05), M(nuance(o.vest, 0.72)), s * 0.2 * big, 1.36, 0.245 * big, b); part(Box(0.15, 0.04, 0.06), belt, s * 0.2 * big, 1.43, 0.25 * big, b); part(Box(0.16, 0.12, 0.14), M(nuance(o.vest, 0.72)), s * 0.19 * big, 1.58, 0.1, b); });
  { const c = part(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 7), M(0x5c5c66), 0.31 * big, 0.9, -0.08, b); c.rotation.z = Math.PI / 2; part(Box(0.07, 0.34, 0.09), wood, 0.33 * big, 0.78, 0.1, b); }
  // l'arme se tient à deux mains, à hauteur de poitrine ; le lance-roquettes se porte à l'épaule
  const y = o.gun === 'tube' ? 1.72 : 1.3, x = o.gun === 'tube' ? 0.4 : 0.14, L = o.gunLen, sh = 0.4 * big;
  const h1 = V3(x, y - 0.05, 0.3), h2 = V3(x - 0.02, y - 0.04, Math.min(0.62, L * 0.55));
  [[sh, h1, 0.2], [-sh, h2, -0.14]].forEach(([sx, h, k]) => { const s = V3(sx, 1.52, 0), e = V3(sx + k * 0.6, 1.24, 0.14); part(Sph(0.15 * big), vest, s.x, s.y, s.z, b); limb(part, o.sleeve ? shirt : vest, s, e, 0.12 * big, 0.1 * big, b, 5); limb(part, o.sleeve ? skin : shirt, e, h, 0.095, 0.08, b, 5); part(Sph(0.09), skin, h.x, h.y, h.z, b); });
  const bar = (w, len, z, mat, dy = 0) => part(Box(w, w, len), mat, x, y + dy, z, b);
  if (o.gun === 'tube') { limb(part, M(0x5a6a3a), V3(x, y, -0.65), V3(x, y, 0.95), 0.15, 0.15, b, 7); part(Cone(0.17, 0.42, 6), M(0xc4452e), x, y, 1.12, b).rotation.x = Math.PI / 2; limb(part, gun, V3(x, y, -0.8), V3(x, y, -0.62), 0.21, 0.15, b, 7); }
  else if (o.gun === 'marteau') { part(Box(0.07, 0.07, 0.6), wood, x, y, 0.4, b); part(Box(0.34, 0.18, 0.18), steel, x, y, 0.72, b); part(Box(0.46, 0.5, 0.05), M(0x744630), 0, 1.02, 0.27, b); }
  else if (o.gun === 'louche') { part(Box(0.06, 0.06, 0.7), steel, x, y, 0.45, b); part(Sph(0.13), steel, x, y - 0.03, 0.84, b); part(Box(0.4, 0.45, 0.05), M(0xf4e8c1), 0, 1.02, 0.27, b); }
  else if (o.gun === 'sabre') { part(Box(0.09, 0.09, 0.24), steel, x, y, 0.36, b); limb(part, M(0x7ad0ff), V3(x, y, 0.48), V3(x, y + 0.55, 1.1), 0.045, 0.045, b, 5); }
  else if (o.gun === 'guitare') { const c = M(0xc4452e), k = part(Box(0.34, 0.4, 0.1), c, -0.02, 1.16, 0.38, b); k.rotation.z = -0.5; part(Box(0.26, 0.26, 0.1), c, 0.14, 1.34, 0.38, b).rotation.z = -0.5; part(Box(0.07, 0.62, 0.06), wood, 0.36, 1.6, 0.38, b).rotation.z = -0.85; part(Box(0.1, 0.1, 0.02), belt, 0.02, 1.2, 0.44, b); }
  else if (o.gun === 'carnet') { part(Box(0.36, 0.05, 0.42), M(0x744630), x, y - 0.04, 0.42, b); part(Box(0.3, 0.03, 0.36), M(0xf4e8c1), x, y, 0.42, b); }
  else if (o.gun === 'croix') { part(Box(0.42, 0.3, 0.2), M(0xf4e8c1), x, y - 0.15, 0.5, b); part(Box(0.24, 0.08, 0.05), M(0xc4452e), x, y - 0.14, 0.62, b); part(Box(0.08, 0.22, 0.05), M(0xc4452e), x, y - 0.14, 0.62, b); }
  else {
    const w = o.gunW; part(Box(0.1, 0.2, 0.42), wood, x, y - 0.06, 0.08, b); bar(w * 1.3, L * 0.45, 0.28 + L * 0.18, gun); bar(w * 0.8, L * 0.7, L * 0.68, steel, 0.02);
    if (o.sil) bar(0.1, 0.3, L * 0.98, gun, 0.02); if (o.gun === 'lunette' || o.lunette) part(Box(0.09, 0.09, 0.38), gun, x, y + 0.15, 0.42, b);
    if (o.gun === 'pompe') bar(0.17, 0.26, 0.62, wood, -0.05);
    if (o.gun === 'lourde') { part(Box(0.24, 0.26, 0.24), M(0x8f7d52), x - 0.05, y - 0.2, 0.42, b); [-1, 1].forEach(s => limb(part, gun, V3(x, y, L * 0.9), V3(x + s * 0.16, y - 0.24, L * 0.95), 0.03, 0.03, b, 4)); }
    if (o.gun === 'feu') { part(Cone(0.12, 0.24, 6), M(0xf2c14e), x, y + 0.02, L * 1.1, b).rotation.x = Math.PI / 2; limb(part, gun, V3(0.18, 1.2, -0.3), V3(x + 0.16, y - 0.1, 0.35), 0.04, 0.04, b, 4); }
    if (o.gun === 'aiguille') { part(Box(0.12, 0.12, 0.3), M(0x5a9ab8), x, y + 0.13, 0.42, b); part(Cone(0.05, 0.16, 4), M(0xe8743b), x, y + 0.02, L * 1.06, b).rotation.x = Math.PI / 2; }
  }
  if (o.pack === 'cuves') { const c = M(0xc4452e); [-0.17, 0.17].forEach(s => { part(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 7), c, s, 1.36, -0.4, b); part(Sph(0.15), steel, s, 1.74, -0.4, b); }); }
  if (o.pack === 'sac') { part(Box(0.52, 0.56, 0.3), M(o.packC), 0, 1.32, -0.4, b); const r = part(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 6), M(0x8f7d52), 0, 1.68, -0.4, b); r.rotation.z = Math.PI / 2; [-0.18, 0.18].forEach(x => { part(Box(0.06, 0.6, 0.04), belt, x, 1.32, -0.565, b); part(Box(0.08, 0.06, 0.05), M(0xf2c14e), x, 1.22, -0.58, b); part(Box(0.07, 0.29, 0.29), belt, x, 1.68, -0.4, b); }); part(Box(0.3, 0.2, 0.08), M(nuance(o.packC, 0.7)), 0, 1.18, -0.57, b); }
  if (o.pack === 'soin') { const w = M(0xf4e8c1), r = M(0xc4452e); part(Box(0.58, 0.62, 0.32), w, 0, 1.32, -0.4, b); part(Box(0.36, 0.12, 0.04), r, 0, 1.34, -0.57, b); part(Box(0.12, 0.36, 0.04), r, 0, 1.34, -0.57, b); }
  if (o.pack === 'cape') { const c = M(o.vest), c2 = M(0x5a8a3a); part(Cone(0.52, 0.95, 7), c, 0, 1.2, -0.12, b).scale.z = 0.75; [[-0.3, 1.1, -0.35], [0.3, 1.25, -0.3], [0, 0.9, -0.45], [0.34, 0.95, -0.05]].forEach(p => part(Box(0.14, 0.16, 0.12), c2, ...p, b)); }
  if (o.strap) { const s = part(Box(0.12, 0.82, 0.06), M(nuance(o.strap, 0.55)), 0, 1.3, 0.27 * big, b); s.rotation.z = 0.7; const c = M(o.strap); for (let i = 0; i < 6; i++) { const k = -0.32 + i * 0.128; part(Box(0.05, 0.13, 0.06), c, -k * 0.64, 1.3 + k * 0.76, 0.31 * big, b).rotation.z = -0.87; } }
  const head = newGroup(0, 1.6, 0.02, b); headgear(part, M, head, o.hatK, o.hat, o.face, o.skin, o.hair, o.long);
  if (o.plus) o.plus(part, M, b, head);
  g.userData = { legs, mats, head, muzzle: V3(x * K, y * K, (o.gun === 'tube' ? 1.2 : L * 1.05) * K), chest: 1.3 };
  return g;
}

// ================= Dinosaures bipèdes =================
function buildBiped(o) {
  const g = new THREE.Group(), { mats, M, part } = kit(), S = skins(M, o), acc = M(o.acc), claw = M(0x1a1c2c), ivory = M(0xfbf3d9), pat = PAT[o.pat];
  const lh = o.legH, bw = o.bw, bh = o.bh, bl = o.bl, by = lh + bh * 0.35, HB = o.head || 1.25, hw = o.hw * HB, hh = o.hh * HB, hl = o.hl * HB;
  const a = o.neckAng, nl = o.nl, nr = o.nr || bw * 0.34 + o.hw * 0.3, bz = bl * 0.92, yb = by + bh * 0.42, ez = bz + Math.sin(a) * nl, ey = yb + Math.cos(a) * nl;
  // tronc et cou d'un seul tenant, cou en S
  loft(part, g, [[-bl * 1.02, by + bh * 0.22, bw * 0.5, bh * 0.52], [-bl * 0.5, by + bh * 0.12, bw * 0.92, bh * 0.92], [0, by - bh * 0.04, bw, bh], [bl * 0.5, by + bh * 0.02, bw * 0.88, bh * 0.86], [bz, yb, nr * 1.35, nr * 1.45], [bz + Math.sin(a) * nl * 0.45 - nl * 0.06, yb + Math.cos(a) * nl * 0.55, nr, nr * 1.05], [ez, ey, nr * 0.92, nr * 0.95]], S, pat);
  const tail = newGroup(0, by + bh * 0.22, -bl * 0.85, g), tl = o.tl, tr = bh * 0.56;
  loft(part, tail, [[-tl, tl * 0.1, 0.03, 0.03], [-tl * 0.66, tl * 0.04, bw * 0.16, tr * 0.32], [-tl * 0.3, 0, bw * 0.34, tr * 0.68], [0.05, 0, bw * 0.52, tr]], S, pat, 3);
  const head = newGroup(0, ey, ez, g), nose = o.snout || 1;
  loft(part, head, [[-hl * 0.3, -hh * 0.05, hw * 0.4, hh * 0.42], [-hl * 0.05, hh * 0.1, hw * 0.62, hh * 0.6], [hl * 0.25, hh * 0.08, hw * 0.52, hh * 0.48], [hl * 0.62, 0, hw * 0.38 * nose, hh * 0.34], [hl * 0.88, -hh * 0.06, hw * 0.28 * nose, hh * 0.24]], { dos: S.dos, peau: S.peau, ventre: S.peau, motif: S.motif });
  let jaw = null;
  if (o.beak) { const k = M(o.beak === true ? 0xf2c14e : o.beak); loft(part, head, [[hl * 0.5, 0, hw * 0.36, hh * 0.32], [hl * 0.85, -hh * 0.1, hw * 0.24, hh * 0.26], [hl * 1.1, -hh * 0.32, hw * 0.06, hh * 0.08]], { dos: k, peau: k, ventre: k }); }
  else {
    jaw = newGroup(0, -hh * 0.3, -hl * 0.05, head);
    loft(part, jaw, [[0, 0, hw * 0.46, hh * 0.24], [hl * 0.45, -hh * 0.06, hw * 0.38 * nose, hh * 0.18], [hl * 0.86, -hh * 0.02, hw * 0.24 * nose, hh * 0.12]], { dos: M(0x8e2c25), peau: S.ventre, ventre: S.ventre });
    if (o.teeth) [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) part(Cone(hh * 0.1, hh * 0.34, 4), ivory, s * hw * (0.44 - i * 0.05) * (i > 1 ? nose : 1), -hh * 0.36, hl * (0.26 + i * 0.17), head).rotation.x = Math.PI; });
  }
  eyes(part, M, head, hw * 0.52, hh * 0.24, hl * 0.12, Math.max(0.07, hh * 0.26), o.eye);
  [-1, 1].forEach(s => { part(Box(hw * 0.12, hh * 0.09, hl * 0.3), S.dos2, s * hw * 0.55, hh * 0.42, hl * 0.12, head); if (!o.beak) part(Box(hw * 0.08, hh * 0.1, hl * 0.07), claw, s * hw * 0.2 * nose, hh * 0.08, hl * 0.8, head); });
  if (jaw) { part(Box(hw * 0.3 * nose, hh * 0.08, hl * 0.6), M(0xd9622b), 0, hh * 0.2, hl * 0.42, jaw); if (o.teeth) [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) part(Cone(hh * 0.07, hh * 0.24, 4), ivory, s * hw * (0.36 - i * 0.05) * (i > 0 ? nose : 1), hh * 0.2, hl * (0.38 + i * 0.17), jaw); }); }
  [-1, 1].forEach(s => { const m = part(Sph(1), S.peau, s * bw * 0.66, by - bh * 0.02, bl * 0.52, g); m.scale.set(bw * 0.34, bh * 0.5, bl * 0.22); m.rotation.x = 0.5; }); // épaules
  if (o.scutes) { // écailles dressées du cou au bout de la queue
    for (let i = 0; i < 9; i++) { const k = i / 8, z = bl * 0.7 - k * bl * 1.5; part(Cone(bw * 0.09, bh * 0.24, 4), S.dos2, 0, by + bh * (1.06 - Math.abs(k - 0.42) * 0.28), z, g).rotation.x = -0.5; }
    for (let i = 0; i < 7; i++) { const k = i / 7; part(Cone(bw * 0.08 * (1.1 - k), bh * 0.24 * (1.15 - k), 4), S.dos2, 0, tr * (1 - k) * 0.95 + tl * 0.1 * k, -tl * k * 0.92, tail).rotation.x = -0.7; }
  }
  if (o.scar) [0, 1, 2].forEach(i => { const c = part(Box(bw * 0.05, bh * 0.5, bl * 0.035), M(0xe0b07a), bw * 0.93, by + bh * 0.12, bl * (0.12 - i * 0.12), g); c.rotation.x = 0.5; c.rotation.z = 0.25; });
  if (o.wattle) loft(part, head, [[-hl * 0.15, -hh * 0.55, hw * 0.1, hh * 0.1], [hl * 0.1, -hh * 0.85, hw * 0.24, hh * 0.32], [hl * 0.35, -hh * 0.6, hw * 0.1, hh * 0.1]], { dos: acc, peau: acc, ventre: acc }, null, 2);
  if (o.brow) [-1, 1].forEach(s => part(Box(hw * 0.22, hh * 0.18, hl * 0.4), S.dos, s * hw * 0.46, hh * 0.5, hl * 0.14, head));
  if (o.horns) [-1, 1].forEach(s => { const c = part(Cone(hh * 0.2, hh * 0.75, 4), acc, s * hw * 0.42, hh * 0.78, hl * 0.12, head); c.rotation.z = -s * 0.25; });
  if (o.crests2) [-1, 1].forEach(s => plate(part, acc, [[s * hw * 0.2, hh * 0.35, hl * 0.7], [s * hw * 0.5, hh * 1.15, hl * 0.42], [s * hw * 0.62, hh * 1.5, hl * 0.02], [s * hw * 0.4, hh * 1.0, -hl * 0.32], [s * hw * 0.2, hh * 0.35, -hl * 0.15]], head));
  if (o.dome) { const d = part(Sph(hh * 0.62), acc, 0, hh * 0.55, -hl * 0.02, head); d.scale.set(hw / hh * 0.95, 1, 1.05); for (let i = 0; i < 5; i++) { const t = -1.3 + i * 0.65; part(Cone(hh * 0.12, hh * 0.36, 4), ivory, Math.sin(t) * hw * 0.62, hh * 0.3, -hl * 0.12 - Math.cos(t) * hl * 0.32, head).rotation.x = -1.2; } }
  if (o.crest) plate(part, acc, [[0, hh * 0.3, hl * 0.55], [0, hh * 1.35, hl * 0.3], [0, hh * 1.5, -hl * 0.1], [0, hh * 0.9, -hl * 0.4], [0, hh * 0.2, -hl * 0.3]], head);
  if (o.nape) for (let i = 0; i < 4; i++) { const c = part(Cone(hw * 0.2, hh * (1.2 - i * 0.12), 4), acc, 0, hh * (0.55 - i * 0.24), -hl * (0.12 + i * 0.12), head); c.rotation.x = -1.0 - i * 0.2; }
  if (o.sail) { // voile d'un seul tenant, nervurée
    const top = [], n = 9; for (let i = 0; i <= n; i++) { const k = i / n; top.push([0, by + bh * 0.85 + Math.pow(Math.sin(0.12 + k * 2.9), 0.7) * o.sail, bl * 0.85 - k * bl * 1.75]); }
    for (let i = 0; i < n; i++) plate(part, i % 2 ? acc : M(0xe8743b), [[0, by + bh * 0.4, top[i][2]], top[i], top[i + 1], [0, by + bh * 0.4, top[i + 1][2]]], g);
    for (let i = 0; i <= n; i += 2) part(Box(0.1, 0.3, 0.12), S.dos, 0, top[i][1], top[i][2], g);
  }
  if (o.spikes) for (let i = 0; i < 9; i++) { const k = i / 8; part(Cone(bw * 0.16, bh * (0.5 + 0.35 * Math.sin(k * 3.1)), 4), acc, 0, by + bh * (1.12 - Math.abs(k - 0.4) * 0.3), bl * 0.75 - k * bl * 1.65, g).rotation.x = -0.35; }
  // bras, avec plumes pour les espèces à plumage
  const aw = o.armW || 0.1 * (o.lw + 0.25), al = o.armL || lh * 0.3;
  [-1, 1].forEach(s => {
    const p = V3(s * bw * 0.78, by - bh * 0.22, bl * 0.62), e = V3(s * bw * 0.95, by - bh * 0.22 - al * 0.7, bl * 0.55), h = V3(s * bw * 0.8, by - bh * 0.25 - al * 0.75, bl * 0.62 + al * 0.8);
    limb(part, S.peau, p, e, aw, aw * 0.8, g, 5); limb(part, S.dos, e, h, aw * 0.8, aw * 0.55, g, 5); [-1, 0, 1].forEach(q => { const c = part(Cone(aw * 0.4, aw * 2.2, 4), claw, h.x + q * aw * 0.6, h.y - aw * 0.4, h.z + aw, g); c.rotation.x = 2.2; c.rotation.z = -q * 0.25; });
    if (o.thumb) part(Cone(aw * 0.6, aw * 3.4, 4), ivory, h.x + s * aw * 0.6, h.y + aw, h.z, g).rotation.z = -s * 0.6;
    if (o.plumes) for (let i = 0; i < 6; i++) { // rémiges une à une, pointe claire
      const k = i / 5, r = h.clone().lerp(p, k), d = V3(s * bw * (0.85 - k * 0.45), al * 0.12, -al * (1.0 + Math.sin(k * 3.1) * 0.55)), w = al * 0.27, tip = r.clone().add(d), mid = r.clone().addScaledVector(d, 0.72);
      plate(part, i % 2 ? acc : S.dos, [[r.x, r.y, r.z + w], [mid.x + s * w * 0.5, mid.y, mid.z + w], [mid.x - s * w * 0.5, mid.y, mid.z - w], [r.x, r.y, r.z - w]], g);
      plate(part, o.tip ? M(o.tip) : S.ventre, [[mid.x + s * w * 0.5, mid.y, mid.z + w], [tip.x, tip.y, tip.z], [mid.x - s * w * 0.5, mid.y, mid.z - w]], g);
    }
  });
  if (o.plumes) for (let i = 0; i < 7; i++) { // éventail de la queue
    const q = i - 3, z0 = -tl * (0.95 - Math.abs(q) * 0.11), y0 = tl * 0.085, w = bw * 0.27, x1 = q * bw * 0.36, z1 = z0 - tl * 0.24;
    plate(part, i % 2 ? acc : S.dos, [[-w * 0.5, y0, z0], [w * 0.5, y0, z0], [x1 + w, y0 + tl * 0.03, z1], [x1 - w, y0 + tl * 0.03, z1]], tail);
    plate(part, o.tip ? M(o.tip) : S.ventre, [[x1 - w, y0 + tl * 0.03, z1], [x1 + w, y0 + tl * 0.03, z1], [x1 * 1.12, y0 + tl * 0.04, z1 - tl * 0.08]], tail);
  }
  // pattes : cuisse musclée, puis jambe et pied pliés au genou
  const legs = [], knees = [], lw = o.lw, tw = 0.2 * lw + bw * 0.12;
  [-1, 1].forEach(s => {
    const hip = newGroup(s * bw * 0.62, lh, -bl * 0.12, g), th = part(Sph(1), S.peau, 0, -lh * 0.14, lh * 0.06, hip); th.scale.set(tw * 0.95, lh * 0.36, tw * 1.55); th.rotation.x = -0.3;
    const kn = newGroup(0, -lh * 0.4, lh * 0.16, hip), an = V3(0, -lh * 0.3, -lh * 0.24), fo = V3(0, -lh * 0.55, -lh * 0.08);
    limb(part, S.peau, V3(0, lh * 0.06, 0), an, tw * 0.72, tw * 0.36, kn, 5); limb(part, S.dos, an, fo, tw * 0.38, tw * 0.36, kn, 5);
    const f = Math.max(0.16, tw * 1.7); [-0.55, 0, 0.55].forEach(q => { const t = part(Box(f * 0.3, f * 0.28, f * 0.95), S.dos, q * f * 0.62, -lh * 0.6 + f * 0.16, -lh * 0.08 + f * 0.4, kn); t.rotation.y = q * 0.6; part(Cone(f * 0.13, f * 0.32, 4), o.claw ? ivory : claw, q * f * 0.95, -lh * 0.6 + f * 0.14, -lh * 0.08 + f * 0.95, kn).rotation.x = 1.6; });
    if (o.sickle) part(Cone(f * 0.2, f * 0.8, 4), ivory, -s * f * 0.3, -lh * 0.6 + f * 0.6, -lh * 0.08 + f * 0.5, kn).rotation.x = 0.5;
    legs.push(hip); knees.push(kn);
  });
  g.userData = { legs, knees, tail, head, jaw, mats, chest: o.chest || lh + bh, muzzle: V3(0, ey, ez + hl * 0.6), anat: anatomie(o, { by, bh, bw, bl, hh, hw, hl }) };
  return g;
}

// ================= Dinosaures quadrupèdes =================
function buildQuad(o) {
  const g = new THREE.Group(), { mats, M, part } = kit(), S = skins(M, o), acc = M(o.acc), ivory = M(0xfbf3d9), nail = M(0x3b2a22), pat = PAT[o.pat];
  const lh = o.legH, bw = o.bw, bh = o.bh, bl = o.bl, by = lh + bh * 0.5, hw = o.hw * 1.2, hh = o.hh * 1.2, hl = o.hl * 1.15;
  const nl = o.nl, a = o.neckAng, nr = o.nr || 0.34, hump = o.hump || 0, bz = bl * 0.86, yb = by + bh * (o.neckY || 0.1), ez = bz + Math.sin(a) * nl, ey = yb + Math.cos(a) * nl, bend = o.bend || 0;
  loft(part, g, [[-bl * 1.0, by, bw * 0.42, bh * 0.5], [-bl * 0.62, by + bh * 0.1, bw * 0.86, bh * 0.88], [-bl * 0.1, by + hump, bw, bh + hump * 0.5], [bl * 0.45, by + hump * 0.3, bw * 0.9, bh * 0.9], [bz, yb, Math.max(nr * 1.3, bw * 0.5), Math.max(nr * 1.4, bh * 0.56)], [bz + Math.sin(a) * nl * 0.5 + bend, yb + Math.cos(a) * nl * 0.5, nr * 1.08, nr * 1.12], [ez, ey, nr * 0.85, nr * 0.85]], S, pat);
  const tl = o.tl, tail = newGroup(0, by, -bl * 0.86, g), drop = o.drop === undefined ? -0.12 : o.drop;
  loft(part, tail, [[-tl, tl * drop, 0.04, 0.04], [-tl * 0.62, tl * drop * 0.8, bw * 0.12, bh * 0.16], [-tl * 0.28, tl * drop * 0.3, bw * 0.26, bh * 0.34], [0.05, 0, bw * 0.45, bh * 0.54]], S, pat, 2);
  const head = newGroup(0, ey, ez, g), HS = { dos: S.dos, peau: o.face ? M(o.face) : S.peau, ventre: S.ventre };
  if (o.duckbill) loft(part, head, [[-hl * 0.3, 0, hw * 0.4, hh * 0.45], [0, hh * 0.08, hw * 0.55, hh * 0.58], [hl * 0.4, -hh * 0.1, hw * 0.36, hh * 0.36], [hl * 0.72, -hh * 0.26, hw * 0.56, hh * 0.18], [hl * 0.95, -hh * 0.32, hw * 0.46, hh * 0.12]], HS);
  else loft(part, head, [[-hl * 0.35, 0, hw * 0.42, hh * 0.45], [0, hh * 0.06, hw * 0.6, hh * 0.58], [hl * 0.4, -hh * 0.08, hw * 0.46, hh * 0.44], [hl * 0.8, -hh * 0.22, hw * 0.28, hh * 0.26]], HS);
  eyes(part, M, head, hw * 0.5, hh * 0.24, hl * 0.12, Math.max(0.1, hh * 0.24), o.eye);
  [-1, 1].forEach(s => { part(Box(hw * 0.1, hh * 0.1, hl * 0.3), S.dos2, s * hw * 0.52, hh * 0.42, hl * 0.12, head); part(Box(hw * 0.1, hh * 0.1, hl * 0.08), nail, s * hw * 0.16, o.duckbill ? -hh * 0.06 : hh * 0.0, hl * (o.duckbill ? 0.6 : 0.68), head); part(Box(hw * 0.06, hh * 0.05, hl * 0.5), nail, s * hw * 0.4, -hh * 0.3, hl * 0.4, head); });
  if (o.nubs) for (let i = 0; i < 26; i++) { const k = (i * 0.618) % 1, t = ((i * 7) % 11 / 10 - 0.5) * 2.4, w = Math.sqrt(1 - Math.pow(k * 1.5 - 0.75, 2)); part(Cone(0.09, 0.16, 4), i % 3 ? S.dos2 : S.ventre, Math.sin(t) * bw * w * 1.0, by + hump * 0.6 + Math.cos(t) * bh * w * 1.02, bl * 0.72 - k * bl * 1.5, g).rotation.z = -t; }
  if (o.ridge) { for (let i = 0; i < 12; i++) { const k = i / 11; part(Cone(0.1, 0.3, 4), acc, 0, by + hump * 0.8 + bh * (1.02 - Math.pow(k * 1.7 - 0.8, 2) * 0.35), bl * 0.75 - k * bl * 1.6, g); } for (let i = 0; i < 8; i++) { const k = i / 8; part(Cone(0.09, 0.26 * (1.1 - k), 4), acc, 0, bh * 0.54 * (1 - k) + tl * drop * k, -tl * k * 0.9, tail); } }
  if (o.crest) { limb(part, acc, V3(0, hh * 0.35, hl * 0.25), V3(0, hh * 1.15, -hl * 0.55), 0.13, 0.13, head, 5); limb(part, acc, V3(0, hh * 1.12, -hl * 0.5), V3(0, hh * 1.05, -hl * 1.15), 0.13, 0.07, head, 5); }
  if (o.frill) { // collerette à festons, trois cornes, bec
    const F = M(o.frillC), n = 11, pt = (i, r) => { const t = -1.9 + i / n * 3.8; return [Math.sin(t) * r, hh * 0.35 + Math.cos(t) * r * 0.95, -hl * 0.15 - Math.cos(t) * r * 0.32]; };
    for (let i = 0; i < n; i++) { plate(part, F, [[0, hh * 0.1, 0], pt(i, 0.82), pt(i + 1, 0.82)], head); plate(part, i % 2 ? acc : S.peau, [pt(i, 0.82), pt(i, 1.2), pt(i + 1, 1.2), pt(i + 1, 0.82)], head); const q = pt(i + 0.5, 1.27); part(Cone(0.1, 0.24, 4), ivory, ...q, head).rotation.z = 1.9 - (i + 0.5) / n * 3.8; const e = pt(i + 0.5, 0.62); if (i % 2) part(Box(0.15, 0.15, 0.06), M(0x3b2a22), e[0], e[1], e[2] + 0.05, head); }
    [-1, 1].forEach(s => { limb(part, ivory, V3(s * hw * 0.4, hh * 0.5, hl * 0.12), V3(s * hw * 0.62, hh * 1.15, hl * 1.15), 0.14, 0.02, head, 5); }); limb(part, ivory, V3(0, hh * 0.05, hl * 0.6), V3(0, hh * 0.65, hl * 0.86), 0.12, 0.02, head, 5); part(Cone(hw * 0.24, hl * 0.4, 5), nail, 0, -hh * 0.36, hl * 0.86, head).rotation.x = 2.2;
  }
  if (o.plates) {
    const n = 8; for (let i = 0; i < n; i++) { const k = i / (n - 1), h = 0.5 + Math.sin(0.25 + k * 2.7) * 1.05, w = 0.24 + h * 0.26, x = i % 2 ? 0.16 : -0.16, z = bl * 0.95 - k * bl * 2.0, y0 = by + bh * 0.62 + hump * (1 - Math.abs(k - 0.5)) * 1.2 - Math.abs(k - 0.45) * bh * 0.5; plate(part, acc, [[x, y0, z - w * 0.6], [x * 1.5, y0 + h * 0.5, z - w], [x * 1.8, y0 + h, z - w * 0.15], [x * 1.5, y0 + h * 0.5, z + w * 0.8], [x, y0, z + w * 0.6]], g); plate(part, M(0xf2c14e), [[x * 1.7 + (x > 0 ? 0.03 : -0.03), y0 + h * 0.72, z - w * 0.55], [x * 1.9 + (x > 0 ? 0.03 : -0.03), y0 + h * 1.04, z - w * 0.15], [x * 1.7 + (x > 0 ? 0.03 : -0.03), y0 + h * 0.72, z + w * 0.45]], g); }
    [-1, 1].forEach(s => [0.74, 0.92].forEach(k => limb(part, ivory, V3(0, tl * drop * 0.9, -tl * k), V3(s * 0.55, tl * drop + 0.55, -tl * k - 0.35), 0.08, 0.015, tail, 4)));
  }
  if (o.armor) { // carapace bombée, rangées de plaques, pointes latérales, massue
    const A = { dos: acc, peau: M(0x6e6e78), ventre: S.peau, motif: M(0xc8c8cc) };
    loft(part, g, [[-bl * 0.95, by + bh * 0.25, bw * 0.45, bh * 0.45], [-bl * 0.55, by + bh * 0.3, bw * 0.98, bh * 0.85], [0, by + bh * 0.32, bw * 1.1, bh * 0.95], [bl * 0.5, by + bh * 0.28, bw * 0.98, bh * 0.82], [bl * 0.9, by + bh * 0.2, bw * 0.5, bh * 0.45]], A, (i, t) => i % 2 === 0 && Math.round(t * 1.6) % 2 === 0);
    [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) { const z = bl * 0.62 - i * bl * 0.31, w = bw * (1.05 - Math.abs(i - 2) * 0.08); limb(part, ivory, V3(s * w * 0.95, by + bh * 0.1, z), V3(s * (w + 0.5), by + bh * 0.05, z - 0.2), 0.14, 0.02, g, 4); } });
    [-1, 1].forEach(s => { limb(part, ivory, V3(s * hw * 0.42, hh * 0.3, -hl * 0.12), V3(s * hw * 0.9, hh * 0.5, -hl * 0.5), 0.1, 0.02, head, 4); const c = part(Sph(0.42), M(0x9a9aa2), s * 0.25, tl * drop, -tl * 1.0, tail); c.scale.y = 0.75; });
  }
  const legs = [];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, z]) => {
    const hip = newGroup(x * bw * 0.66, lh, z * bl * (z > 0 ? 0.56 : 0.58), g), r = 0.27 * o.lw, back = z < 0 ? 1.15 : 0.95;
    const th = part(Sph(1), S.peau, 0, -lh * 0.02, 0, hip); th.scale.set(r * 1.2, lh * 0.42, r * 1.55 * back);
    limb(part, S.peau, V3(0, -lh * 0.1, 0), V3(0, -lh * 0.9, z < 0 ? 0.04 : 0), r * 1.02 * back, r * 0.78, hip, 6); part(new THREE.CylinderGeometry(r * 0.88, r * 1.02, lh * 0.14, 7), S.dos, 0, -lh * 0.93, 0.04, hip);
    [-0.5, 0, 0.5].forEach(q => part(Box(r * 0.42, r * 0.34, r * 0.3), nail, q * r * 1.05, -lh + r * 0.18, r * (1.0 - Math.abs(q) * 0.3), hip));
    legs.push(hip);
  });
  g.userData = { legs, tail, head, mats, chest: o.chest || lh + bh, quad: true, muzzle: V3(0, ey, ez + hl * 0.5), anat: anatomie(o, { by, bh, bw, bl, hh, hw, hl, hump }) };
  return g;
}

// ================= Volants =================
function buildFlyer(o) {
  const g = new THREE.Group(), { mats, M, part } = kit(), S = skins(M, o), wing = M(o.wing), edge = M(o.edge), acc = M(o.acc), acc2 = M(0x72b0c8), s = o.s, nl = o.nl * s, hl = o.hl * s;
  loft(part, g, [[-0.75 * s, 0, 0.08 * s, 0.07 * s], [-0.35 * s, 0.02 * s, 0.25 * s, 0.2 * s], [0.2 * s, 0.03 * s, 0.36 * s, 0.31 * s], [0.6 * s, 0.1 * s, 0.2 * s, 0.2 * s], [0.65 * s + nl * 0.5, 0.18 * s + nl * 0.18, 0.12 * s, 0.13 * s], [0.65 * s + nl, 0.25 * s + nl * 0.25, 0.11 * s, 0.12 * s]], S, null);
  const head = newGroup(0, 0.25 * s + nl * 0.25, 0.65 * s + nl, g);
  if (o.fourWings) loft(part, head, [[-0.15 * s, 0, 0.12 * s, 0.13 * s], [0.08 * s, 0.03 * s, 0.17 * s, 0.17 * s], [0.45 * s, -0.04 * s, 0.05 * s, 0.05 * s]], S, null);
  else { loft(part, head, [[-0.15 * s, 0, 0.12 * s, 0.13 * s], [0.08 * s, 0.03 * s, 0.16 * s, 0.17 * s], [0.3 * s, 0, 0.1 * s, 0.11 * s]], S, null); limb(part, acc, V3(0, 0, 0.2 * s), V3(0, -0.06 * s, 0.25 * s + hl), 0.11 * s, 0.015, head, 5); }
  eyes(part, M, head, 0.14 * s, 0.07 * s, 0.1 * s, 0.08 * s, o.eye);
  if (o.crest) plate(part, M(o.crestC), [[0, 0.06 * s, 0.25 * s], [0, 0.32 * s * o.crest, -0.05 * s], [0, 0.42 * s * o.crest, -0.85 * s * o.crest], [0, 0.05 * s, -0.12 * s]], head);
  let tail = null;
  if (o.longTail) { tail = newGroup(0, 0, -0.6 * s, g); limb(part, S.peau, V3(0, 0, 0.1), V3(0, 0.05 * s, -1.2 * s), 0.08 * s, 0.03 * s, tail, 4); plate(part, edge, [[0, 0.06 * s, -0.7 * s], [0.34 * s, 0.06 * s, -1.2 * s], [0.2 * s, 0.06 * s, -1.65 * s], [0, 0.06 * s, -1.5 * s], [-0.2 * s, 0.06 * s, -1.65 * s], [-0.34 * s, 0.06 * s, -1.2 * s]], tail); }
  // aile en pointe : bras épais jusqu'au poignet, puis long doigt ; bord de fuite plus clair
  const wings = [], addWing = (sd, x, z, len, ch) => {
    const w = newGroup(sd * x, 0.12 * s, z, g), P = (k, q, y = 0) => [sd * len * k, y, q * ch];
    plate(part, wing, [P(0, 0.3), P(0.38, 0.52), P(1, -0.42), P(0.62, -0.3), P(0.32, -0.42), P(0, -0.75)], w);
    plate(part, edge, [P(0.38, 0.0, 0.03), P(1, -0.42, 0.03), P(0.62, -0.3, 0.03), P(0.32, -0.42, 0.03)], w);
    limb(part, S.peau, V3(...P(0, 0.3)), V3(...P(0.38, 0.52)), 0.09 * s, 0.07 * s, w, 5); limb(part, S.dos, V3(...P(0.38, 0.52)), V3(...P(1, -0.42)), 0.06 * s, 0.02 * s, w, 4);
    if (o.fourWings) for (let i = 0; i < 6; i++) { const k = 0.2 + i * 0.13; plate(part, i % 2 ? S.dos : acc2, [P(k, 0.36 - i * 0.1, 0.05), P(k + 0.05, 0.34 - i * 0.1, 0.05), P(k + 0.06, -0.32, 0.05)], w); }
    else { [[0.62, -0.3], [0.32, -0.42]].forEach(q => limb(part, S.dos, V3(...P(0.38, 0.5, 0.02)), V3(...P(q[0], q[1], 0.04)), 0.035 * s, 0.012 * s, w, 4)); [0, 1, 2].forEach(i => part(Cone(0.03 * s, 0.16 * s, 4), M(0x1a1c2c), sd * len * (0.36 + i * 0.03), 0.02, ch * 0.58, w).rotation.x = 1.5); }
    wings.push({ g: w, side: sd });
  };
  [-1, 1].forEach(q => addWing(q, 0.22 * s, 0.15 * s, 2.25 * s * o.span, 1.0 * s));
  if (o.fourWings) [-1, 1].forEach(q => addWing(q, 0.15 * s, -0.45 * s, 1.4 * s * o.span, 0.7 * s));
  [-1, 1].forEach(q => { limb(part, S.dos, V3(q * 0.14 * s, -0.12 * s, -0.4 * s), V3(q * 0.18 * s, -0.22 * s, -0.95 * s), 0.06 * s, 0.03 * s, g, 4); [-1, 0, 1].forEach(t => part(Cone(0.025 * s, 0.16 * s, 4), M(0x1a1c2c), q * 0.18 * s + t * 0.05 * s, -0.23 * s, -1.02 * s, g).rotation.x = -1.6); });
  g.userData = { legs: [], wings, tail, head, mats, chest: o.chest || 0.3 * s, flyer: true, muzzle: V3(0, 0, 1) };
  return g;
}

// ================= Mosasaure =================
function buildSerpent(o) {
  const g = new THREE.Group(), { mats, M, part } = kit(), S = skins(M, o), acc = M(o.acc), ivory = M(0xfbf3d9), s = o.s, n = 9, segs = [], R = [0.8, 0.95, 1.0, 0.92, 0.76, 0.58, 0.42, 0.3, 0.22];
  for (let i = 0; i < n; i++) {
    const q = newGroup(0, 0, -i * 0.95 * s, g), r0 = R[i] * s * 0.82, r1 = (R[i + 1] || 0.12) * s * 0.82; q.userData.baseZ = q.position.z;
    loft(part, q, [[-0.62 * s, 0, r1 * 0.94, r1 * 0.85], [0, 0.02, (r0 + r1) / 2, (r0 + r1) / 2 * 0.88], [0.62 * s, 0, r0 * 0.94, r0 * 0.85]], S, (k, t) => k % 4 === 1 && t < 1.7);
    if (i > 0 && i < 7) part(Cone(0.14 * s, 0.4 * s, 4), S.motif, 0, (r0 + r1) / 2 * 0.95, 0, q).rotation.x = -0.5;
    if (i === 1 || i === 4) [-1, 1].forEach(x => { const k = i === 1 ? 1 : 0.7; plate(part, acc, [[x * r0 * 0.7, -0.1, 0.3 * s], [x * (r0 + 0.75 * s * k), -0.22, -0.05 * s], [x * (r0 + 1.05 * s * k), -0.28, -0.6 * s], [x * (r0 + 0.5 * s * k), -0.2, -0.5 * s], [x * r0 * 0.7, -0.1, -0.35 * s]], q); });
    if (i === n - 1) { plate(part, acc, [[0, 0.05, 0.2 * s], [0, 0.95 * s, -0.75 * s], [0, 0.35 * s, -0.7 * s], [0, 0, -0.55 * s]], q); plate(part, acc, [[0, 0, 0.2 * s], [0, 0, -0.55 * s], [0, -0.4 * s, -0.9 * s], [0, -0.95 * s, -1.0 * s]], q); }
    segs.push(q);
  }
  const head = newGroup(0, 0.05, 0.55 * s, g), jaw = newGroup(0, -0.22 * s, 0, head);
  loft(part, head, [[-0.3 * s, 0, 0.62 * s, 0.55 * s], [0.25 * s, 0.05 * s, 0.6 * s, 0.46 * s], [0.95 * s, -0.02 * s, 0.4 * s, 0.3 * s], [1.6 * s, -0.08 * s, 0.2 * s, 0.17 * s]], { dos: S.dos, peau: S.peau, ventre: S.peau });
  loft(part, jaw, [[-0.1 * s, 0, 0.5 * s, 0.2 * s], [0.8 * s, -0.05 * s, 0.36 * s, 0.15 * s], [1.5 * s, 0, 0.17 * s, 0.08 * s]], { dos: M(0x8e2c25), peau: S.ventre, ventre: S.ventre });
  for (let i = 0; i < 5; i++) [-1, 1].forEach(x => part(Cone(0.07 * s, 0.24 * s, 4), ivory, x * (0.42 - i * 0.055) * s, -0.24 * s, (0.5 + i * 0.22) * s, head).rotation.x = Math.PI);
  eyes(part, M, head, 0.5 * s, 0.22 * s, 0.4 * s, 0.17 * s);
  g.userData = { legs: [], segs, head, jaw, mats, chest: 0.5 * s, muzzle: V3(0, 0, 1) };
  return g;
}

// ================= Nouveaux modèles V0.14 =================
function buildCamion() {
  const g = new THREE.Group(), { mats, M, part } = kit(), body = M(0x5a6a3a), shade = M(0x3e4a2c), dark = M(0x23262f), metal = M(0x5c5c66), glass = M(0x8cc5d6), wood = M(0x8a5a3a), lamp = M(0xffe08a);
  part(Box(1.0, 0.3, 4.6), dark, 0, 0.72, 0, g); part(Box(1.7, 0.95, 0.9), body, 0, 1.3, 1.95, g); part(Box(1.45, 0.12, 0.85), shade, 0, 1.82, 1.95, g); part(Box(1.8, 1.55, 0.95), body, 0, 1.75, 1.05, g); part(Box(1.7, 0.1, 1.0), shade, 0, 2.56, 1.05, g);
  part(Box(1.5, 0.55, 0.06), glass, 0, 2.16, 1.54, g); part(Box(0.08, 0.6, 0.08), shade, 0, 2.16, 1.55, g); [-0.91, 0.91].forEach(x => { part(Box(0.04, 0.5, 0.55), glass, x, 2.16, 1.05, g); part(Box(0.05, 0.06, 0.2), metal, x * 1.01, 1.65, 0.85, g); part(Box(0.14, 0.3, 0.05), dark, x * 1.14, 2.1, 1.55, g); part(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8), lamp, x * 0.72, 1.4, 2.43, g).rotation.x = Math.PI / 2; part(Box(0.42, 0.1, 1.15), shade, x * 1.02, 1.08, 1.75, g); });
  for (let i = 0; i < 6; i++) part(Box(0.08, 0.62, 0.05), dark, -0.3 + i * 0.12, 1.32, 2.42, g); part(Box(1.9, 0.18, 0.16), metal, 0, 0.8, 2.52, g); limb(part, metal, V3(-0.98, 1.2, 0.5), V3(-0.98, 2.85, 0.5), 0.07, 0.07, g, 6);
  for (let i = 0; i < 4; i++) [-0.96, 0.96].forEach(x => part(Box(0.07, 0.14, 2.8), i % 2 ? wood : M(0x744630), x, 1.05 + i * 0.16, -0.95, g)); part(Box(1.95, 0.12, 2.85), wood, 0, 0.95, -0.95, g); part(Box(1.95, 0.6, 0.08), wood, 0, 1.3, -2.38, g); part(Box(0.7, 0.24, 0.04), M(0xf4e8c1), 0, 1.3, -2.43, g);
  loft(part, g, [[-2.36, 2.0, 0.95, 0.72], [-1.9, 2.0, 0.99, 0.8], [-1.42, 2.0, 0.96, 0.74], [-0.95, 2.0, 0.99, 0.8], [-0.48, 2.0, 0.96, 0.74], [0, 2.0, 0.99, 0.8], [0.42, 2.0, 0.95, 0.72]], { dos: M(0xb8a06a), peau: M(0x8f7d52), ventre: M(0x7c6c48), motif: M(0x6b5a3e) }, i => i % 6 === 2);
  [[-1, -1.75], [1, -1.75], [-1, 1.75], [1, 1.75], [-1, -0.7], [1, -0.7]].forEach(([x, z]) => wheel(part, M, x, 0.52, z, 0.52, 0.32, g));
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 1.6, 2), chest: 1.4 }; return g;
}
function buildHelico() {
  const g = new THREE.Group(), { mats, M, part } = kit(), dark = M(0x23262f), metal = M(0x84848e), glass = M(0x8cc5d6), red = M(0xc4452e), ivory = M(0xf4e8c1);
  const S = { dos: M(0x5a6a3a), dos2: M(0x4c5a30), peau: M(0x6d7a41), peau2: M(0x5a6a3a), ventre: M(0x3e4a2c), motif: glass };
  loft(part, g, [[-3.9, 1.35, 0.1, 0.14], [-2.4, 1.28, 0.18, 0.22], [-1.3, 1.1, 0.55, 0.6], [-0.3, 0.95, 0.8, 0.78], [0.7, 0.9, 0.78, 0.74], [1.4, 0.8, 0.6, 0.56], [1.85, 0.68, 0.25, 0.25]], S, (i, t, n) => i >= n - 6 && i < n - 2 && t > 0.25);
  part(Box(0.7, 0.45, 1.5), S.dos, 0, 1.72, -0.35, g); [-0.38, 0.38].forEach(x => { part(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 7), dark, x, 1.68, -1.05, g).rotation.x = Math.PI / 2; });
  [-1, 1].forEach(s => { part(Box(0.05, 0.85, 0.9), dark, s * 0.8, 0.95, -0.2, g); part(Box(0.06, 0.2, 0.5), ivory, s * 0.42, 1.2, -1.75, g); limb(part, dark, V3(s * 0.75, -0.02, -1.2), V3(s * 0.75, -0.02, 1.3), 0.06, 0.06, g, 5); limb(part, dark, V3(s * 0.75, -0.02, 1.3), V3(s * 0.75, 0.16, 1.6), 0.06, 0.05, g, 5); [-0.7, 0.7].forEach(z => limb(part, metal, V3(s * 0.45, 0.45, z), V3(s * 0.75, 0, z), 0.05, 0.05, g, 5)); part(Box(0.6, 0.07, 0.28), S.dos, s * 1.0, 0.75, 0.1, g); limb(part, metal, V3(s * 1.2, 0.62, -0.35), V3(s * 1.2, 0.62, 0.55), 0.15, 0.15, g, 7); part(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 6), dark, s * 1.2, 0.62, 0.57, g).rotation.x = Math.PI / 2; });
  plate(part, S.dos, [[0.03, 1.3, -3.3], [0.03, 2.35, -4.2], [0.03, 2.35, -4.5], [0.03, 1.2, -4.0]], g); part(Box(0.07, 0.3, 0.32), red, 0.03, 2.2, -4.28, g); part(Box(1.3, 0.06, 0.32), S.dos, 0, 1.35, -3.4, g); [0, 1].forEach(i => part(Box(0.05, 1.1, 0.1), dark, 0.18, 1.7, -4.05, g).rotation.x = i * 1.57 + 0.4);
  limb(part, dark, V3(0, 0.35, 1.2), V3(0, 0.3, 2.1), 0.06, 0.06, g, 6);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.15, -0.2); g.add(rotor); part(new THREE.CylinderGeometry(0.2, 0.14, 0.24, 7), metal, 0, 0, 0, rotor);
  [0, 1, 2, 3].forEach(i => { const p = newGroup(0, 0.06, 0, rotor); p.rotation.y = i * 1.5708; part(Box(0.26, 0.05, 2.7), dark, 0, 0, 1.45, p); part(Box(0.27, 0.06, 0.3), M(0xf2c14e), 0, 0, 2.8, p); });
  g.userData = { legs: [], mats, rotor, muzzle: new THREE.Vector3(0, 0.3, 2.1), chest: 0.9 }; return g;
}
function buildTourelle() {
  const g = new THREE.Group(), { mats, M, part } = kit(), S1 = M(0xb8a06a), S2 = M(0x8f7d52), dark = M(0x23262f), metal = M(0x5c5c66), st = M(0x5a6a3a), brass = M(0xf2c14e);
  [[0.95, 0.18, 9, 0], [0.92, 0.48, 8, 0.2]].forEach(([r, y, n, o]) => { for (let i = 0; i < n; i++) { const a = -2.3 + o + i * (4.6 - o * 2) / (n - 1), b = part(Sph(1), (i + (y > 0.3 ? 1 : 0)) % 2 ? S1 : S2, Math.sin(a) * r, y, Math.cos(a) * r, g); b.scale.set(0.33, 0.18, 0.22); b.rotation.y = a; } });
  [0, 2.1, 4.2].forEach(a => limb(part, dark, V3(0, 0.85, 0), V3(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5), 0.06, 0.05, g, 5)); part(Box(0.24, 0.26, 0.85), metal, 0, 1.12, 0.1, g); [-0.08, 0.08].forEach(x => limb(part, dark, V3(x, 1.16, 0.5), V3(x, 1.16, 1.5), 0.05, 0.05, g, 6)); part(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 7), metal, 0, 1.16, 1.45, g).rotation.x = Math.PI / 2;
  [-1, 1].forEach(s => { const p = part(Box(0.42, 0.62, 0.06), st, s * 0.34, 1.2, 0.42, g); p.rotation.y = -s * 0.35; }); part(Box(0.32, 0.28, 0.4), st, 0.36, 1.0, -0.05, g); for (let i = 0; i < 4; i++) part(Box(0.05, 0.13, 0.05), brass, 0.18 - i * 0.02, 1.2 - i * 0.03, -0.12 + i * 0.09, g);
  const h = newGroup(0, 1.28, -0.48, g); headgear(part, M, h, 'casque', 0x5a6a3a, 'cigare'); part(Box(0.56, 0.6, 0.34), M(0x8f7d52), 0, -0.28, 0, h); [-1, 1].forEach(s => limb(part, M(0x8f7d52), V3(s * 0.28, -0.08, 0), V3(s * 0.08, -0.16, 0.36), 0.09, 0.07, h, 5)); [-1, 1].forEach(s => limb(part, M(0x5d3b2a), V3(s * 0.14, -0.55, 0), V3(s * 0.2, -1.25, 0.05), 0.13, 0.1, h, 5));
  part(Box(0.4, 0.26, 0.28), st, -0.65, 0.14, -0.35, g); part(Box(0.42, 0.05, 0.3), brass, -0.65, 0.2, -0.35, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 1.16, 1.5), chest: 0.9 }; return g;
}
function buildBarricade() {
  const g = new THREE.Group(), { mats, M, part } = kit(), w = M(0x8a5a3a), d = M(0x5d3b2a);
  for (let i = 0; i < 6; i++) { const l = part(new THREE.CylinderGeometry(0.13, 0.13, 2, 5), i % 2 ? w : d, -1.25 + i * 0.5, 0.8, 0, g); l.rotation.x = 0.35; part(Cone(0.13, 0.35, 5), w, -1.25 + i * 0.5, 1.9, 0.38, g).rotation.x = 0.35; }
  part(Box(3, 0.18, 0.18), d, 0, 0.7, -0.15, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 0.8 }; return g;
}
function buildPiege() {
  const g = new THREE.Group(), { mats, M, part } = kit(), m = M(0x9a9aa2), d = M(0x3b2a22);
  part(new THREE.CylinderGeometry(0.55, 0.6, 0.08, 8), d, 0, 0.06, 0, g);
  for (let i = 0; i < 8; i++) { const a = i * 0.785; part(Cone(0.08, 0.35, 4), m, Math.cos(a) * 0.5, 0.25, Math.sin(a) * 0.5, g); }
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 0.2 }; return g;
}
function buildTente() {
  const g = new THREE.Group(), { mats, M, part } = kit(), c = M(0xe0b07a), d = M(0x8a5a3a), f = M(0xc4452e), p = M(0x3b2a22);
  const t = part(new THREE.CylinderGeometry(0.05, 1.9, 2.2, 4), c, 0, 1.1, 0, g); t.rotation.y = Math.PI / 4;
  part(Box(0.9, 1.1, 0.1), d, 0, 0.5, 1.2, g); part(Box(0.08, 1.4, 0.08), p, 0, 2.7, 0, g); part(Box(0.7, 0.4, 0.05), f, 0.38, 3.1, 0, g);
  part(Box(0.7, 0.6, 0.7), d, 1.7, 0.3, 0.6, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 1.2 }; return g;
}
function buildNid() {
  const g = new THREE.Group(), { mats, M, part } = kit(), b = M(0x5d3b2a), s = M(0x8a5a3a), e = M(0xf4e8c1);
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; const r = part(Box(1.1, 0.5, 0.5), i % 2 ? b : s, Math.sin(a) * 1.5, 0.3, Math.cos(a) * 1.5, g); r.rotation.y = a + 0.2; }
  [[0, 0], [0.55, 0.3], [-0.5, 0.35], [0.1, -0.6]].forEach(([x, z]) => { part(Sph(0.36), e, x, 0.5, z, g).scale.y = 1.35; });
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 0.7 }; return g;
}
function buildChar() {
  const g = new THREE.Group(), { mats, M, part } = kit(), b = M(0x6d7a41), sh = M(0x4c5a30), d = M(0x23262f), me = M(0x5c5c66), l = M(0x8f7d52), red = M(0xc4452e), ivory = M(0xf4e8c1);
  [-1.6, 1.6].forEach(x => { // chenilles : patins, galets, garde-boue
    part(Box(0.8, 0.8, 5.4), d, x, 0.62, 0, g); [-2.7, 2.7].forEach(z => part(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 10), d, x, 0.62, z, g).rotation.z = Math.PI / 2);
    for (let i = 0; i < 14; i++) { part(Box(0.88, 0.08, 0.2), me, x, 1.04, -2.7 + i * 0.415, g); part(Box(0.88, 0.08, 0.2), me, x, 0.2, -2.7 + i * 0.415, g); }
    for (let i = 0; i < 6; i++) { part(new THREE.CylinderGeometry(0.34, 0.34, 0.9, 9), me, x, 0.55, -2.3 + i * 0.92, g).rotation.z = Math.PI / 2; part(new THREE.CylinderGeometry(0.13, 0.13, 0.96, 6), d, x, 0.55, -2.3 + i * 0.92, g).rotation.z = Math.PI / 2; }
    part(Box(0.95, 0.1, 5.7), sh, x, 1.2, 0, g); part(Box(0.5, 0.34, 1.1), l, x, 1.42, -1.5, g);
  });
  part(Box(2.4, 0.8, 5.2), sh, 0, 0.95, 0, g); const gl = part(Box(2.6, 0.7, 1.5), b, 0, 1.38, 2.0, g); gl.rotation.x = 0.35; part(Box(2.7, 0.5, 3.6), b, 0, 1.45, -0.6, g); for (let i = 0; i < 6; i++) part(Box(1.6, 0.05, 0.1), d, 0, 1.73, -1.5 - i * 0.16, g);
  const tu = part(new THREE.CylinderGeometry(1.0, 1.35, 0.95, 9), b, 0, 2.15, -0.3, g); tu.scale.z = 1.15; part(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 9), sh, 0, 2.62, -0.3, g).scale.z = 1.12; part(Box(1.2, 0.6, 0.5), sh, 0, 2.15, 1.0, g); part(Box(1.6, 0.5, 0.6), l, 0, 2.2, -1.65, g);
  limb(part, sh, V3(0, 2.2, 1.0), V3(0, 2.2, 2.2), 0.27, 0.24, g, 9); limb(part, b, V3(0, 2.2, 2.2), V3(0, 2.2, 4.4), 0.19, 0.17, g, 9); part(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 9), d, 0, 2.2, 4.55, g).rotation.x = Math.PI / 2; [1.7, 3.3].forEach(z => part(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 9), ivory, 0, 2.2, z, g).rotation.x = Math.PI / 2);
  part(new THREE.CylinderGeometry(0.42, 0.46, 0.26, 8), sh, 0.42, 2.76, -0.45, g); const h = newGroup(0.42, 2.95, -0.45, g); headgear(part, M, h, 'casque', 0x4a4a52, 'moustache'); part(Box(0.5, 0.3, 0.34), M(0x5d3b2a), 0, -0.12, 0, h);
  part(Box(0.12, 0.14, 0.5), me, -0.5, 2.86, -0.1, g); limb(part, d, V3(-0.5, 2.88, 0.1), V3(-0.5, 2.88, 0.8), 0.045, 0.045, g, 5); limb(part, d, V3(-0.8, 2.5, -1.3), V3(-0.8, 4.6, -1.5), 0.035, 0.02, g, 4); part(Box(0.04, 0.3, 0.5), red, -0.8, 4.4, -1.75, g);
  [-1, 1].forEach(s => { part(Box(0.05, 0.5, 0.5), ivory, s * 1.22, 2.1, -0.4, g).rotation.z = s * 0.3; part(Box(0.07, 0.3, 0.3), red, s * 1.23, 2.1, -0.4, g).rotation.z = s * 0.3; part(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 8), M(0xffe08a), s * 1.0, 1.62, 2.6, g).rotation.x = Math.PI / 2; part(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 7), me, s * 0.8, 1.35, -2.75, g).rotation.x = Math.PI / 2; });
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 2.2, 4.8), chest: 1.8 }; return g;
}
function buildCaisse() {
  const g = new THREE.Group(), { mats, M, part } = kit(); part(Box(1.3, 1.1, 1.3), M(0x8a5a3a), 0, 0.55, 0, g); part(Box(1.4, 0.2, 1.4), M(0xf2c14e), 0, 0.55, 0, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 0.6 }; return g;
}

// ================= Prototypes fusionnés =================
// Chaque espèce est construite une fois, ses pièces fixes sont fusionnées en une
// seule géométrie par groupe mobile, puis clonée. Une unité passe d'une trentaine
// d'appels de dessin à 1 à 6.
const protos = {};
function makeProto(type) {
  const g = DEFS[type].build(), ud = g.userData, keep = new Set((ud.segs || []).filter(m => m.isMesh));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const visit = n => {
    const mix = n.children.filter(c => c.isMesh && !keep.has(c)), sub = n.children.filter(c => !c.isMesh);
    if (mix.length) { const m = shadowed(new THREE.Mesh(mergeMeshes(mix), mat)); mix.forEach(c => n.remove(c)); n.add(m); }
    sub.forEach(visit);
  };
  visit(g);
  keep.forEach(m => { const p = m.position.clone(), s = m.scale.clone(); m.position.set(0, 0, 0); m.scale.set(1, 1, 1); m.geometry = mergeMeshes([m]); m.material = mat; m.position.copy(p); m.scale.copy(s); });
  const all = []; g.traverse(o => all.push(o));
  const ix = o => all.indexOf(o);
  g.updateMatrixWorld(true); const top = new THREE.Box3().setFromObject(g).max.y;
  g.userData = {};
  return protos[type] = { g, top, knees: (ud.knees || []).map(ix), tail: ix(ud.tail), head: ix(ud.head), jaw: ix(ud.jaw), legs: (ud.legs || []).map(ix), wings: (ud.wings || []).map(w => ({ i: ix(w.g), side: w.side })), segs: (ud.segs || []).map(ix), rotor: ud.rotor ? ix(ud.rotor) : -1, chest: ud.chest, muzzle: ud.muzzle || new THREE.Vector3(0, ud.chest, 1), quad: ud.quad, anat: ud.anat };
}
function makeMesh(type) {
  const p = protos[type] || makeProto(type), g = p.g.clone(true), mat = unitMaterial(), all = [];
  g.traverse(o => { all.push(o); if (o.isMesh) o.material = mat; });
  g.rotation.order = 'YXZ';
  g.userData = { mat, top: p.top, knees: p.knees.map(i => all[i]), tail: all[p.tail], head: all[p.head], jaw: all[p.jaw], legs: p.legs.map(i => all[i]), wings: p.wings.map(w => ({ g: all[w.i], side: w.side })), segs: p.segs.map(i => all[i]), rotor: p.rotor >= 0 ? all[p.rotor] : null, chest: p.chest, muzzle: p.muzzle, quad: p.quad, anat: p.anat };
  return g;
}
