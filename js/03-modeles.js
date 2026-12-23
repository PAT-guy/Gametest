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

function buildConvoy() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const wood = M(0x6b4a2a), cloth = M(0xe8dcc0), dark = M(0x2a2a30), flag = M(0xf2c14e), ox = M(0x8a5a3a);
  part(Box(1.7, 0.25, 3.0), wood, 0, 0.75, 0, g);
  [[-0.95, -1.0], [0.95, -1.0], [-0.95, 1.0], [0.95, 1.0]].forEach(([x, z]) => { const w = part(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 8), dark, x, 0.55, z, g); w.rotation.z = Math.PI / 2; });
  part(Box(1.5, 1.1, 2.1), cloth, 0, 1.5, -0.2, g);
  part(Box(1.3, 0.3, 1.9), cloth, 0, 2.2, -0.2, g);
  part(Box(0.55, 0.5, 0.5), wood, 0.3, 1.15, 1.15, g);
  [-0.45, 0.45].forEach(x => { part(Box(0.6, 0.7, 1.1), ox, x, 0.95, 2.2, g); part(Box(0.35, 0.35, 0.4), ox, x, 1.2, 2.9, g); });
  part(Box(0.08, 1.6, 0.08), dark, 0, 2.9, -1.1, g);
  part(Box(0.7, 0.4, 0.05), flag, 0.38, 3.5, -1.1, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 1.5 };
  return g;
}

function buildJeep() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const body = M(0x5a6a3a), dark = M(0x2a2a30), glass = M(0x9ec8e0), gunm = M(0x1a1c2c);
  part(Box(1.5, 0.5, 2.8), body, 0, 0.75, 0, g);
  part(Box(1.5, 0.5, 1.0), body, 0, 1.15, 0.7, g);
  part(Box(1.3, 0.08, 0.5), glass, 0, 1.55, 0.2, g);
  part(Box(1.5, 0.35, 0.9), body, 0, 1.05, -0.9, g);
  [[-0.85, -0.95], [0.85, -0.95], [-0.85, 0.95], [0.85, 0.95]].forEach(([x, z]) => { const w = part(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 8), dark, x, 0.45, z, g); w.rotation.z = Math.PI / 2; });
  const bust = newGroup(0, 1.75, -0.65, g); headgear(part, M, bust, 'stetson', 0x8f7d52); part(Box(0.62, 0.6, 0.4), M(0xd9622b), 0, -0.25, 0, bust); [-1, 1].forEach(s => limb(part, M(0xd9622b), V3(s * 0.3, -0.05, 0), V3(s * 0.08, -0.18, 0.5), 0.1, 0.08, bust, 5));
  part(Box(0.1, 0.1, 1.2), gunm, 0, 1.55, -0.1, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 1.55, 0.55), chest: 1.1 };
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
function loft(part, parent, pts, mats, pat, sub = 2) {
  const N = 10, S = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sub; k++) { const q = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; S.push([0, 1, 2, 3].map(j => { const v = cr(q[0][j], q[1][j], q[2][j], q[3][j], k / sub); return j > 1 ? Math.max(0.01, v) : v; })); }
  S.push(pts[pts.length - 1]);
  const R = S.map((s, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[1] - a[1]) / l, tz = (b[0] - a[0]) / l;
    return Array.from({ length: N }, (_, j) => { const t = (j - 0.5) / N * 6.2832, c = Math.cos(t) * s[3]; return [Math.sin(t) * s[2], s[1] + c * tz, s[0] - c * ty]; });
  });
  const out = { dos: [], peau: [], ventre: [], motif: [] }, tri = (k, a, b, c) => out[k].push(...a, ...b, ...c);
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N; j++) {
    const j2 = (j + 1) % N, t = Math.min(j, N - j) / N * 6.2832, A = R[i][j], B = R[i][j2], C = R[i + 1][j2], D = R[i + 1][j];
    const k = pat && t < 1.95 && pat(i, t, R.length) ? 'motif' : t < 0.7 ? 'dos' : t < 1.95 ? 'peau' : 'ventre';
    tri(k, A, C, B); tri(k, A, D, C);
  }
  const first = [0, S[0][1], S[0][0]], last = [0, S[S.length - 1][1], S[S.length - 1][0]];
  for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; tri('peau', first, R[0][j], R[0][j2]); tri('peau', last, R[R.length - 1][j2], R[R.length - 1][j]); }
  for (const k in out) if (out[k].length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out[k], 3)); part(g, mats[k] || mats.peau, 0, 0, 0, parent); }
}
const PAT = {
  bandes: (i, t) => i % 3 === 1 && t < 1.6,
  fines: (i, t) => i % 2 === 1 && t < 1.3,
  taches: (i, t) => (i * 7 + Math.round(t * 10)) % 5 < 2 && t < 1.7,
  selle: (i, t, n) => t < 1.3 && i > n * 0.12 && i < n * 0.5,
};
const newGroup = (x, y, z, parent) => { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; };
function skins(M, o) { return { dos: M(o.dark), peau: M(o.skin), ventre: M(o.belly), motif: M(o.mark === undefined ? o.dark : o.mark) }; }
function eyes(part, M, head, x, y, z, e, c) { const w = M(c || 0xffe08a), b = M(0x1a1c2c); [-1, 1].forEach(s => { part(Box(e * 0.7, e, e * 1.25), w, s * x, y, z, head); part(Box(e * 0.75, e * 0.95, e * 0.5), b, s * (x + e * 0.08), y, z + e * 0.3, head); }); }

// ================= Chasseurs =================
// Huit métiers, huit silhouettes : la coiffe, le sac et l'arme suffisent à les distinguer.
function headgear(part, M, h, kind, c) {
  const m = M(c), d = M(0x1a1c2c), skin = M(0xe0b07a), hair = M(0x3b2a22);
  part(Box(0.36, 0.38, 0.36), skin, 0, 0.2, 0, h); part(Box(0.1, 0.1, 0.1), skin, 0, 0.17, 0.21, h);
  if (kind !== 'masque') { [-0.09, 0.09].forEach(x => part(Box(0.07, 0.08, 0.04), d, x, 0.24, 0.18, h)); part(Box(0.4, 0.26, 0.2), hair, 0, 0.22, -0.12, h); }
  if (kind === 'stetson') { const b = part(new THREE.CylinderGeometry(0.42, 0.38, 0.07, 8), m, 0, 0.4, 0, h); b.scale.z = 1.15; part(new THREE.CylinderGeometry(0.17, 0.24, 0.28, 6), m, 0, 0.55, 0, h); part(new THREE.CylinderGeometry(0.245, 0.25, 0.07, 6), d, 0, 0.46, 0, h); }
  if (kind === 'capuche') { part(Cone(0.34, 0.62, 6), m, 0, 0.42, -0.08, h).rotation.x = -0.25; part(Box(0.5, 0.2, 0.34), m, 0, 0.02, -0.08, h); }
  if (kind === 'casquette') { part(Box(0.42, 0.16, 0.42), m, 0, 0.44, -0.01, h); part(Box(0.36, 0.06, 0.26), m, 0, 0.38, 0.3, h); part(Box(0.34, 0.14, 0.1), hair, 0, 0.05, 0.17, h); }
  if (kind === 'casque') { const q = part(Sph(0.32), m, 0, 0.34, 0, h); q.scale.y = 0.8; part(new THREE.CylinderGeometry(0.33, 0.36, 0.06, 8), m, 0, 0.3, 0, h); part(Box(0.42, 0.07, 0.1), d, 0, 0.38, 0.28, h); }
  if (kind === 'masque') { const q = part(Sph(0.31), m, 0, 0.28, -0.02, h); q.scale.y = 1.1; part(Box(0.32, 0.12, 0.12), M(0x8cc5d6), 0, 0.27, 0.24, h); part(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 6), d, 0, 0.1, 0.28, h).rotation.x = Math.PI / 2; }
  if (kind === 'colonial') { const q = part(Sph(0.31), m, 0, 0.38, 0, h); q.scale.y = 0.85; const b = part(new THREE.CylinderGeometry(0.36, 0.45, 0.09, 8), m, 0, 0.35, 0.02, h); b.scale.z = 1.2; part(new THREE.CylinderGeometry(0.33, 0.34, 0.06, 8), M(0x5d3b2a), 0, 0.41, 0, h); }
  if (kind === 'croix') { const q = part(Sph(0.32), m, 0, 0.34, 0, h), r = M(0xc4452e); q.scale.y = 0.85; part(Box(0.12, 0.07, 0.42), r, 0, 0.6, 0, h); part(Box(0.42, 0.07, 0.12), r, 0, 0.6, 0, h); }
}
function buildHunter(o) {
  const g = new THREE.Group(), b = new THREE.Group(), K = 1.2; b.scale.setScalar(K); g.add(b);
  const { mats, M, part } = kit();
  const vest = M(o.vest), shirt = M(o.shirt || 0xe0b07a), pants = M(o.pants || 0x6b5a3e), boot = M(0x3b2a22), belt = M(0x1a1c2c), skin = M(0xe0b07a), gun = M(0x23262f), steel = M(0x6e6e78), wood = M(0x8a5a3a);
  const big = o.big || 1, legs = [];
  [-1, 1].forEach(s => {
    const hip = newGroup(s * 0.15 * big, 0.92, 0, b);
    limb(part, pants, V3(0, 0.02, 0), V3(0, -0.6, 0), 0.16 * big, 0.12 * big, hip); part(Box(0.24, 0.34, 0.26), boot, 0, -0.72, 0, hip); part(Box(0.24, 0.14, 0.2), boot, 0, -0.84, 0.18, hip);
    legs.push(hip);
  });
  const torso = part(new THREE.CylinderGeometry(0.4 * big, 0.29 * big, 0.68, 8), vest, 0, 1.28, 0, b); torso.scale.z = 0.68;
  part(Box(0.16 * big, 0.62, 0.1), shirt, 0, 1.3, 0.23 * big, b);
  const bl = part(new THREE.CylinderGeometry(0.31 * big, 0.31 * big, 0.1, 8), belt, 0, 0.96, 0, b); bl.scale.z = 0.75; part(Box(0.14, 0.16, 0.12), belt, -0.28 * big, 0.92, 0.1, b);
  // l'arme se tient à deux mains, à hauteur de poitrine ; le lance-roquettes se porte à l'épaule
  const y = o.gun === 'tube' ? 1.72 : 1.3, x = o.gun === 'tube' ? 0.4 : 0.14, L = o.gunLen, sh = 0.4 * big;
  const h1 = V3(x, y - 0.05, 0.3), h2 = V3(x - 0.02, y - 0.04, Math.min(0.62, L * 0.55));
  [[sh, h1, 0.2], [-sh, h2, -0.14]].forEach(([sx, h, k]) => { const s = V3(sx, 1.52, 0), e = V3(sx + k * 0.6, 1.24, 0.14); part(Sph(0.15 * big), vest, s.x, s.y, s.z, b); limb(part, o.sleeve ? shirt : vest, s, e, 0.12 * big, 0.1 * big, b, 5); limb(part, o.sleeve ? skin : shirt, e, h, 0.095, 0.08, b, 5); part(Sph(0.09), skin, h.x, h.y, h.z, b); });
  const bar = (w, len, z, mat, dy = 0) => part(Box(w, w, len), mat, x, y + dy, z, b);
  if (o.gun === 'tube') { limb(part, M(0x5a6a3a), V3(x, y, -0.65), V3(x, y, 0.95), 0.15, 0.15, b, 7); part(Cone(0.17, 0.42, 6), M(0xc4452e), x, y, 1.12, b).rotation.x = Math.PI / 2; limb(part, gun, V3(x, y, -0.8), V3(x, y, -0.62), 0.21, 0.15, b, 7); }
  else if (o.gun === 'croix') { part(Box(0.42, 0.3, 0.2), M(0xf4e8c1), x, y - 0.15, 0.5, b); part(Box(0.24, 0.08, 0.05), M(0xc4452e), x, y - 0.14, 0.62, b); part(Box(0.08, 0.22, 0.05), M(0xc4452e), x, y - 0.14, 0.62, b); }
  else {
    const w = o.gunW; part(Box(0.1, 0.2, 0.42), wood, x, y - 0.06, 0.08, b); bar(w * 1.3, L * 0.45, 0.28 + L * 0.18, gun); bar(w * 0.8, L * 0.7, L * 0.68, steel, 0.02);
    if (o.gun === 'lunette') part(Box(0.09, 0.09, 0.38), gun, x, y + 0.15, 0.42, b);
    if (o.gun === 'pompe') bar(0.17, 0.26, 0.62, wood, -0.05);
    if (o.gun === 'lourde') { part(Box(0.24, 0.26, 0.24), M(0x8f7d52), x - 0.05, y - 0.2, 0.42, b); [-1, 1].forEach(s => limb(part, gun, V3(x, y, L * 0.9), V3(x + s * 0.16, y - 0.24, L * 0.95), 0.03, 0.03, b, 4)); }
    if (o.gun === 'feu') { part(Cone(0.12, 0.24, 6), M(0xf2c14e), x, y + 0.02, L * 1.1, b).rotation.x = Math.PI / 2; limb(part, gun, V3(0.18, 1.2, -0.3), V3(x + 0.16, y - 0.1, 0.35), 0.04, 0.04, b, 4); }
    if (o.gun === 'aiguille') { part(Box(0.12, 0.12, 0.3), M(0x5a9ab8), x, y + 0.13, 0.42, b); part(Cone(0.05, 0.16, 4), M(0xe8743b), x, y + 0.02, L * 1.06, b).rotation.x = Math.PI / 2; }
  }
  if (o.pack === 'cuves') { const c = M(0xc4452e); [-0.17, 0.17].forEach(s => { part(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 7), c, s, 1.36, -0.4, b); part(Sph(0.15), steel, s, 1.74, -0.4, b); }); }
  if (o.pack === 'sac') { part(Box(0.52, 0.56, 0.3), M(o.packC), 0, 1.32, -0.4, b); const r = part(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 6), M(0x8f7d52), 0, 1.68, -0.4, b); r.rotation.z = Math.PI / 2; }
  if (o.pack === 'soin') { const w = M(0xf4e8c1), r = M(0xc4452e); part(Box(0.58, 0.62, 0.32), w, 0, 1.32, -0.4, b); part(Box(0.36, 0.12, 0.04), r, 0, 1.34, -0.57, b); part(Box(0.12, 0.36, 0.04), r, 0, 1.34, -0.57, b); }
  if (o.pack === 'cape') { const c = M(o.vest), c2 = M(0x5a8a3a); part(Cone(0.52, 0.95, 7), c, 0, 1.2, -0.12, b).scale.z = 0.75; [[-0.3, 1.1, -0.35], [0.3, 1.25, -0.3], [0, 0.9, -0.45], [0.34, 0.95, -0.05]].forEach(p => part(Box(0.14, 0.16, 0.12), c2, ...p, b)); }
  if (o.strap) { const s = part(Box(0.12, 0.82, 0.06), M(o.strap), 0, 1.3, 0.27 * big, b); s.rotation.z = 0.7; }
  const head = newGroup(0, 1.6, 0.02, b); headgear(part, M, head, o.hatK, o.hat);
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
    limb(part, S.peau, p, e, aw, aw * 0.8, g, 5); limb(part, S.dos, e, h, aw * 0.8, aw * 0.55, g, 5); part(Cone(aw * 0.7, aw * 2.4, 4), claw, h.x, h.y - aw * 0.4, h.z + aw, g).rotation.x = 2.2;
    if (o.thumb) part(Cone(aw * 0.6, aw * 3.4, 4), ivory, h.x + s * aw * 0.6, h.y + aw, h.z, g).rotation.z = -s * 0.6;
    if (o.plumes) plate(part, acc, [[h.x, h.y, h.z], [e.x + s * bw * 0.5, e.y + al * 0.15, e.z - al * 0.1], [e.x + s * bw * 0.95, e.y - al * 0.05, e.z - al * 1.3], [e.x, e.y + al * 0.35, e.z - al * 1.5], [p.x, p.y, p.z]], g);
  });
  if (o.plumes) { const w = bw * 1.0; plate(part, acc, [[0, tl * 0.05, -tl * 0.55], [w * 0.8, tl * 0.08, -tl * 0.85], [w * 0.5, tl * 0.12, -tl * 1.16], [0, tl * 0.13, -tl * 1.05], [-w * 0.5, tl * 0.12, -tl * 1.16], [-w * 0.8, tl * 0.08, -tl * 0.85]], tail); }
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
  g.userData = { legs, knees, tail, head, jaw, mats, chest: o.chest || lh + bh, muzzle: V3(0, ey, ez + hl * 0.6) };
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
  if (o.crest) { limb(part, acc, V3(0, hh * 0.35, hl * 0.25), V3(0, hh * 1.15, -hl * 0.55), 0.13, 0.13, head, 5); limb(part, acc, V3(0, hh * 1.12, -hl * 0.5), V3(0, hh * 1.05, -hl * 1.15), 0.13, 0.07, head, 5); }
  if (o.frill) { // collerette à festons, trois cornes, bec
    const F = M(o.frillC), n = 9, pt = (i, r) => { const t = -1.9 + i / n * 3.8; return [Math.sin(t) * r, hh * 0.35 + Math.cos(t) * r * 0.95, -hl * 0.15 - Math.cos(t) * r * 0.32]; };
    for (let i = 0; i < n; i++) { plate(part, F, [[0, hh * 0.1, 0], pt(i, 0.82), pt(i + 1, 0.82)], head); plate(part, i % 2 ? acc : S.peau, [pt(i, 0.82), pt(i, 1.2), pt(i + 1, 1.2), pt(i + 1, 0.82)], head); const q = pt(i + 0.5, 1.27); part(Box(0.16, 0.16, 0.12), ivory, ...q, head); }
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
  g.userData = { legs, tail, head, mats, chest: o.chest || lh + bh, quad: true, muzzle: V3(0, ey, ez + hl * 0.5) };
  return g;
}

// ================= Volants =================
function buildFlyer(o) {
  const g = new THREE.Group(), { mats, M, part } = kit(), S = skins(M, o), wing = M(o.wing), edge = M(o.edge), acc = M(o.acc), s = o.s, nl = o.nl * s, hl = o.hl * s;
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
    wings.push({ g: w, side: sd });
  };
  [-1, 1].forEach(q => addWing(q, 0.22 * s, 0.15 * s, 2.25 * s * o.span, 1.0 * s));
  if (o.fourWings) [-1, 1].forEach(q => addWing(q, 0.15 * s, -0.45 * s, 1.4 * s * o.span, 0.7 * s));
  [-1, 1].forEach(q => { limb(part, S.dos, V3(q * 0.14 * s, -0.12 * s, -0.4 * s), V3(q * 0.18 * s, -0.22 * s, -0.95 * s), 0.06 * s, 0.03 * s, g, 4); });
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
  const g = new THREE.Group(), { mats, M, part } = kit();
  const body = M(0x4a5a3a), dark = M(0x2a2a30), glass = M(0x8cc5d6), cloth = M(0x8f7d52);
  part(Box(1.9, 0.4, 4.4), dark, 0, 0.7, 0, g);
  part(Box(1.8, 1.3, 1.2), body, 0, 1.5, 1.5, g); part(Box(1.6, 0.5, 0.1), glass, 0, 1.75, 2.12, g);
  part(Box(1.9, 0.5, 2.8), body, 0, 1.1, -0.7, g); part(Box(1.8, 1.0, 2.6), cloth, 0, 1.8, -0.7, g); part(Box(1.3, 0.3, 2.6), cloth, 0, 2.4, -0.7, g);
  [[-1, -1.5], [1, -1.5], [-1, 1.4], [1, 1.4], [-1, -0.5], [1, -0.5]].forEach(([x, z]) => { part(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 8), dark, x, 0.5, z, g).rotation.z = Math.PI / 2; });
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 1.6, 2), chest: 1.4 }; return g;
}
function buildHelico() {
  const g = new THREE.Group(), { mats, M, part } = kit();
  const body = M(0x5a8a3a), dark = M(0x2a2a30), glass = M(0x8cc5d6);
  part(Box(1.4, 1.3, 2.4), body, 0, 0.9, 0, g); part(Box(1.2, 0.8, 0.7), glass, 0, 0.95, 1.4, g);
  part(Box(0.35, 0.35, 3), body, 0, 1.2, -2.4, g); part(Box(0.12, 1.1, 0.5), body, 0, 1.7, -3.8, g);
  [-0.6, 0.6].forEach(x => part(Box(0.1, 0.1, 2.4), dark, x, 0, 0.1, g)); part(Box(0.12, 0.12, 0.8), dark, 0.5, 0.4, 1.5, g);
  const rotor = new THREE.Group(); rotor.position.set(0, 1.85, 0); g.add(rotor);
  part(Box(0.25, 0.06, 6), dark, 0, 0, 0, rotor); part(Box(6, 0.06, 0.25), dark, 0, 0, 0, rotor);
  g.userData = { legs: [], mats, rotor, muzzle: new THREE.Vector3(0.5, 0.4, 1.9), chest: 0.9 }; return g;
}
function buildTourelle() {
  const g = new THREE.Group(), { mats, M, part } = kit();
  const sand = M(0x8f7d52), dark = M(0x2a2a30), st = M(0x5a6a4a);
  for (let i = 0; i < 7; i++) { const a = -2.2 + i * 0.73; const b = part(Box(0.75, 0.5, 0.4), sand, Math.sin(a) * 0.95, 0.25, Math.cos(a) * 0.95, g); b.rotation.y = a; }
  part(new THREE.CylinderGeometry(0.12, 0.3, 1, 5), dark, 0, 0.6, 0, g); part(Box(0.5, 0.4, 0.6), st, 0, 1.25, 0, g); part(Box(0.12, 0.12, 1.5), dark, 0, 1.3, 0.8, g);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(0, 1.3, 1.5), chest: 0.9 }; return g;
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
  const g = new THREE.Group(), { mats, M, part } = kit(), b = M(0x5a6a3a), d = M(0x2a2a30), l = M(0x8f7d52);
  [-1.6, 1.6].forEach(x => part(Box(0.9, 1.1, 6), d, x, 0.6, 0, g)); part(Box(2.8, 0.9, 5.4), b, 0, 1.2, 0, g); part(Box(2.3, 1, 2.6), b, 0, 2.1, -0.4, g); part(Box(1.2, 0.4, 1.2), l, 0, 2.8, -0.6, g);
  part(new THREE.CylinderGeometry(0.2, 0.2, 4, 6), d, 0, 2.2, 2.8, g).rotation.x = Math.PI / 2;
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
  return protos[type] = { g, top, knees: (ud.knees || []).map(ix), tail: ix(ud.tail), head: ix(ud.head), jaw: ix(ud.jaw), legs: (ud.legs || []).map(ix), wings: (ud.wings || []).map(w => ({ i: ix(w.g), side: w.side })), segs: (ud.segs || []).map(ix), rotor: ud.rotor ? ix(ud.rotor) : -1, chest: ud.chest, muzzle: ud.muzzle || new THREE.Vector3(0, ud.chest, 1), quad: ud.quad };
}
function makeMesh(type) {
  const p = protos[type] || makeProto(type), g = p.g.clone(true), mat = unitMaterial(), all = [];
  g.traverse(o => { all.push(o); if (o.isMesh) o.material = mat; });
  g.rotation.order = 'YXZ';
  g.userData = { mat, top: p.top, knees: p.knees.map(i => all[i]), tail: all[p.tail], head: all[p.head], jaw: all[p.jaw], legs: p.legs.map(i => all[i]), wings: p.wings.map(w => ({ g: all[w.i], side: w.side })), segs: p.segs.map(i => all[i]), rotor: p.rotor >= 0 ? all[p.rotor] : null, chest: p.chest, muzzle: p.muzzle, quad: p.quad };
  return g;
}
