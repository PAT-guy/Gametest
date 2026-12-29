// ================= Dinosaures : un squelette commun, une anatomie par espèce =================
// gaine() tend une peau sur un chemin : corps, cou, pattes, doigts, cornes. Chaque face reçoit sa
// couleur d'une « robe » (dos sombre, ventre clair, motif). ESP donne à chaque espèce son crâne,
// son tronc et ses attributs. Les cotes viennent de DEFS : les organes et l'équilibre en dépendent.
// Trois niveaux de détail : allégé de loin et en bataille, fin en chasse, très fin à moins de 16 m.
const fines = {};
const VOLANTS = new Set(['pteranodon', 'quetzalcoatlus', 'microraptor', 'mosasaurus']), estFine = t => !!ESP[t] || VOLANTS.has(t);
// SEXE vaut 'f' pendant la construction d'une femelle : teintes éteintes, ornements réduits. Sinon c'est le mâle, seul modèle des batailles.
let SEXE = '';
const orn = f => SEXE === 'f' ? f : 1, terne = c => SEXE === 'f' ? mel(c, 0x857458, 0.5) : c;
function parSexe(o) { if (SEXE !== 'f') return o; const q = Object.assign({}, o); q.skin = mel(o.skin, 0x8c7a5c, 0.42); q.dark = mel(o.dark, 0x4e4434, 0.45); if (o.acc !== undefined) q.acc = mel(o.acc, q.skin, 0.55); if (o.mark !== undefined) q.mark = mel(o.mark, q.dark, 0.5); if (o.tip !== undefined) q.tip = mel(o.tip, q.skin, 0.5); if (o.crestC !== undefined) q.crestC = mel(o.crestC, q.skin, 0.6); if (o.frillC !== undefined) q.frillC = mel(o.frillC, q.skin, 0.62); if (o.sail) q.sail = o.sail * 0.68; return q; }
function geoFines(type, v = 1, sx = '') {
  const c = type + sx + v; if (fines[c]) return fines[c]; const L = []; RELIEF = v > 0; SEXE = sx; try { aFinesse(v, () => assemble(type).g.traverse(o => { if (o.isMesh) L.push(o.geometry); })); } finally { RELIEF = false; SEXE = ''; } return fines[c] = L;
}
function finesse(m, type, v) { // échange les géométries, les articulations ne changent pas
  const ud = m.userData; v = +v; if ((ud.fin || 0) === v || !estFine(type)) return; const L = v || ud.sx ? geoFines(type, v, ud.sx || '') : null;
  if (!ud.pieces) { ud.pieces = []; m.traverse(o => { if (o.isMesh) ud.pieces.push([o, o.geometry]); }); }
  ud.fin = v; ud.pieces.forEach(([o, g], i) => { o.geometry = L && L[i] ? L[i] : g; });
}
function feminise(m, type) { if (!estFine(type)) return; const ud = m.userData; ud.sx = 'f'; ud.fin = -1; finesse(m, type, 0); }
const _mel = {}, mel = (a, b, k) => { const c = a + '_' + b + '_' + k; return _mel[c] === undefined ? _mel[c] = new THREE.Color(a).lerp(new THREE.Color(b), k).getHex() : _mel[c]; };
const ton = (c, k) => { const q = c + '*' + k; return _mel[q] === undefined ? _mel[q] = new THREE.Color(c).multiplyScalar(k).getHex() : _mel[q]; };
const grain = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

// P : lignes [x, y, z, demi-largeur, demi-hauteur]. Vu dans le sens du chemin, t = 0 est le dessus.
function gaine(part, M, parent, P, col, { N = 0, sub = 0, q = 1 } = {}) {
  const libre = !N, dense = FIN > 1 && !SOBRE; N = N ? (dense ? Math.round(N * 1.75) : N) : SOBRE ? 10 : FIN > 1 ? 32 : nf(16, 10); sub = sub ? (dense ? sub * 2 : sub) : SOBRE ? 2 : FIN > 1 ? 6 : nf(3, 2); const f = typeof col === 'function' ? col : () => col, S = [], n = P.length;
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) { const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n - 1, i + 2)]; S.push([0, 1, 2, 3, 4].map(j => { const v = cr(A[j], B[j], C[j], D[j], k / sub); return j > 2 ? Math.max(0.004, v) : v; })); } S.push(P[n - 1]);
  const d = V3(0, 0, 0), X = V3(0, 0, 0), U = V3(0, 0, 0), sg = v => Math.sign(v) * Math.pow(Math.abs(v), q);
  let arc = 0; const plisse = RELIEF && FIN > 1 && typeof col === 'function', R = S.map((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); X.set(1, 0, 0); if (Math.abs(d.x) > 0.92) X.set(0, 0, -Math.sign(d.x)); X.addScaledVector(d, -X.dot(d)).normalize(); U.crossVectors(d, X); if (i) arc += Math.hypot(s[0] - a[0], s[1] - a[1], s[2] - a[2]) / Math.max(0.02, (s[3] + s[4]) / 2);
    return Array.from({ length: N }, (_, j) => { const t = (j - 0.5) / N * 6.2832, e = plisse && i && i < S.length - 1 ? plisPeau(arc, t, libre ? 1 : 0.6) : 1, x = sg(Math.sin(t)) * s[3] * e, y = sg(Math.cos(t)) * s[4] * e; return [s[0] + X.x * x + U.x * y, s[1] + X.y * x + U.y * y, s[2] + X.z * x + U.z * y]; }); });
  const out = new Map(), tri = (c, ...L) => { let a = out.get(c); if (!a) out.set(c, a = []); for (const p of L) a.push(p[0], p[1], p[2]); };
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N; j++) { const j2 = (j + 1) % N, h = Math.min(j, N - j), t = h / N * 6.2832, A = R[i][j], C = R[i + 1][j2], c = f(i / (R.length - 1), t, j < N / 2 ? 1 : -1, i, h, (A[2] + C[2]) / 2); tri(c, A, C, R[i][j2]); tri(c, A, R[i + 1][j], C); }
  const c0 = f(0, 1, 1, 0, 3, S[0][2]), c1 = f(1, 1, 1, R.length, 3, S[S.length - 1][2]); for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; tri(c0, S[0], R[0][j], R[0][j2]); tri(c1, S[S.length - 1], R[R.length - 1][j2], R[R.length - 1][j]); }
  for (const [c, a] of out) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const mt = M(c); mt.userData.ec = typeof col === 'function' && col.length > 1; part(g, mt, 0, 0, 0, parent); }
}
const plisPeau = (u, t, k) => 1 + k * (0.016 * Math.sin(u * 5.2 + Math.sin(t * 2) * 1.4) + 0.02 * Math.sin(u * 1.9 + 1) * Math.sin(t * 3 + u) - 0.02 * Math.pow(Math.abs(Math.sin(u * 2.7 + Math.cos(t) * 1.2)), 9)); // muscles longs, plis en travers
// ---- Robes ----
const MOTIF = { // (z en longueurs de corps, t du dos au ventre) : vrai là où passe la marque
  tigre: (n, s = 0.2, a = 1.1) => (z, t) => Math.sin(z * n + Math.sin(t * 2.6 + z * 5) * a) > s + t * 0.42,
  bandes: (n, s = 0) => (z, t) => Math.sin(z * n + Math.sin(t * 4 + z * 3) * 0.55) > s + Math.max(0, t - 0.9) * 0.9,
  marbre: (n, s = 0.35) => (z, t) => Math.sin(z * n + t * 2) * Math.cos(t * 3.4 - z * n * 0.6) + 0.45 * Math.sin(z * n * 2.3 + t * 5) > s,
  points: (n, s = 0.72) => (z, t) => { const a = z * n, b = t * 2.7 + (Math.floor(a) % 2) * 0.5; return t > 0.25 && Math.hypot(a - Math.floor(a) - 0.5, b - Math.floor(b) - 0.5) < 0.5 - s * 0.35; },
  girafe: n => (z, t) => { const a = z * n + Math.floor(t * 2.2) * 0.5, b = t * 2.2; return Math.max(Math.abs(a - Math.floor(a) - 0.5), Math.abs(b - Math.floor(b) - 0.5)) < 0.36; },
  selle: (z, t) => t < 1.25 && z > -0.75 && z < 0.35 && Math.sin(z * 9) * 0.25 + t < 1.15,
};
function robe(o, motif, { haut = 0.6, bas = 2.05, L = 1, dz = 0, usure = 0.16 } = {}) {
  const mk = o.mark === undefined ? ton(o.dark, 0.85) : o.mark;
  return (k, t, s, i, j, z) => {
    let c = motif && t < bas - 0.1 && motif((z + dz) / L, t) ? mk : t < haut ? o.dark : t < haut + 0.42 ? mel(o.dark, o.skin, 0.5) : t < bas - 0.36 ? o.skin : t < bas ? mel(o.skin, o.belly, 0.5) : o.belly;
    const g = grain(i, j); return g < 0.2 ? ton(c, 1 - usure) : g > 0.86 ? ton(c, 1 + usure * 0.6) : c;
  };
}
// ---- Pièces communes ----
const griffe = (part, M, parent, p, d, L, r, c, courbe = 0.5) => { const a = V3(...p), v = V3(...d).normalize(), m = a.clone().addScaledVector(v, L * 0.55), e = a.clone().addScaledVector(v, L); m.y += L * courbe * 0.22; e.y -= L * courbe * 0.4; gaine(part, M, parent, [[a.x, a.y, a.z, r, r * 1.2], [m.x, m.y, m.z, r * 0.66, r * 0.85], [e.x, e.y, e.z, r * 0.05, r * 0.05]], c, { N: FIN ? 6 : 4, sub: FIN ? 2 : 1 }); };
const interp = (R, z, c) => { for (let i = 0; i < R.length - 1; i++) if (z <= R[i + 1][0]) { const a = R[i], b = R[i + 1], k = clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return a[c] + (b[c] - a[c]) * k; } return R[R.length - 1][c]; };
function oeil(part, M, head, x, y, z, r, iris, paup, fente) {
  for (const s of [-1, 1]) {
    const cr = part(new THREE.SphereGeometry(r * 1.45, nf(8, 6), nf(6, 4)), M(ton(paup, 0.62)), s * (x - r * 0.75), y, z, head); cr.scale.set(0.62, 1, 1.15);
    const e = part(new THREE.SphereGeometry(r, nf(8, 6), nf(6, 4)), M(iris), s * (x - r * 0.08), y, z + r * 0.1, head); e.scale.x = 0.7;
    part(Box(r * 0.4, r * (fente ? 1.45 : 1), r * (fente ? 0.42 : 0.85)), M(0x1a1c2c), s * (x + r * 0.5), y, z + r * 0.16, head); if (FIN) part(Box(r * 0.2, r * 0.34, r * 0.34), M(0xffffff), s * (x + r * 0.68), y + r * 0.4, z + r * 0.42, head);
    gaine(part, M, head, [[s * (x - r * 0.5), y + r * 0.95, z - r * 1.6, r * 0.4, r * 0.3], [s * (x + r * 0.05), y + r * 1.22, z, r * 0.62, r * 0.4], [s * (x - r * 0.4), y + r * 0.75, z + r * 1.7, r * 0.36, r * 0.26]], ton(paup, 0.82), { N: 6, sub: FIN ? 2 : 1 });
  }
}
function dents(part, M, parent, n, z0, z1, xy, h, sens, r) { // couronnes coniques, inégales, implantées au bord de la mâchoire
  n = FIN ? n : Math.ceil(n * 0.55); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1), z = z0 + (z1 - z0) * k, [x, y] = xy(z), l = h * (0.6 + 0.4 * Math.sin(k * 2.6 + 0.5)) * (0.75 + grain(i, 3) * 0.45), m = part(new THREE.ConeGeometry(r, l, 4), M(i % 3 ? 0xfbf3d9 : 0xead9ac), s * x, y - sens * l * 0.42, z, parent); m.rotation.set(sens > 0 ? Math.PI - 0.12 : 0.12, 0, s * 0.06 * sens); }
}
// Tête : lignes [z, haut, bas, largeur] en unités de la tête (longueur, hauteur, demi-largeur)
const crane = (R, hw, hh, hl, oy = 0, oz = 0) => R.map(([z, a, b, w]) => [0, (a + b) / 2 * hh - oy, z * hl - oz, w * hw, (a - b) / 2 * hh]);
const M_THERO = [[-0.16, -0.22, -0.52, 0.52], [0.1, -0.36, -0.72, 0.56], [0.4, -0.4, -0.7, 0.42], [0.7, -0.38, -0.64, 0.32], [0.88, -0.34, -0.52, 0.2]];
const T_THERO = [[-1.02, 0.26, 0.4, 0.5], [-0.66, 0.2, 0.68, 0.82], [-0.28, 0.04, 0.84, 0.93], [0.08, -0.1, 0.98, 1.02], [0.45, -0.1, 0.98, 1.0], [0.74, 0.1, 0.8, 0.82]];

// ---- Plumes : de vraies lames, dans un plan qu'on voit de côté ----
function plume(part, M, parent, a, dir, larg, L, c, bout, lat) { // lat : direction de la largeur
  const p = V3(...a), d = V3(...dir).normalize(), w = V3(...lat).normalize(), at = (k, q) => { const v = p.clone().addScaledVector(d, L * k).addScaledVector(w, larg * q); return [v.x, v.y, v.z]; };
  plate(part, M(c), [at(0, 0.25), at(0.45, 0.5), at(0.74, 0.46), at(0.74, -0.46), at(0.45, -0.5), at(0, -0.25)], parent); plate(part, M(bout), [at(0.74, 0.46), at(1, 0), at(0.74, -0.46)], parent);
}
function plumage(X) { // ailes repliées, éventail caudal, duvet du cou et du dos
  const { part, M, g, tail, o, bw, bh, bl, by, lh, tl, head, hw, hh, hl } = X, tip = o.tip || o.belly, n = nf(9, 5), al = o.plumeL || X.al;
  for (const s of [-1, 1]) { const { e, h, p } = X.bras[s];
    for (let i = 0; i < n; i++) { const k = i / (n - 1), r = V3(...h).lerp(V3(...e), k), L = al * (1.75 - k * 0.55); plume(part, M, g, [r.x + s * bw * 0.05, r.y, r.z], [s * (0.42 - k * 0.12), -0.5 - k * 0.3, -1], al * 0.36, L * 1.4, i % 2 ? o.acc : o.dark, tip, [0, 1, -0.4]); }
    for (let i = 0; i < n; i++) { const k = i / (n - 1), r = V3(...h).lerp(V3(...p), k), L = al * 0.85; plume(part, M, g, [r.x + s * bw * 0.12, r.y + al * 0.07, r.z], [s * 0.32, -0.5, -1], al * 0.36, L * 1.25, i % 2 ? o.skin : ton(o.skin, 0.86), o.dark, [0, 1, -0.4]); } }
  const m = nf(9, 5); for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const k = i / (m - 1); plume(part, M, tail, [s * bw * 0.06, X.queueY(0.55 + k * 0.42), -tl * (0.55 + k * 0.42)], [s * (0.75 - k * 0.55), 0.06, -1], bw * 0.34, tl * (0.24 + k * 0.05) * orn(0.62), i % 2 ? o.acc : o.dark, tip, [1, 0.25 * s, s * 0.5]); }
  const u = nf(13, 6); for (let i = 0; i < u; i++) { const k = i / (u - 1), q = X.dos(k); for (const s of FIN ? [-1, 0, 1] : [0]) plume(part, M, g, [s * q[2] * 0.42, q[0] - Math.abs(s) * q[2] * 0.12, q[1]], [s * 0.35, 0.42 + k * 0.3, -1], bw * 0.16, bh * (0.36 + 0.14 * k), i % 2 ? o.dark : ton(o.skin, 0.9), i % 2 ? o.acc : o.dark, [1, s * -0.4, 0]); }
  if (FIN && X.flanc) { const a = FIN > 1 ? 20 : 11, b = FIN > 1 ? 6 : 4; for (const s of [-1, 1]) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { // manteau : des rangs qui se recouvrent, de la nuque à la croupe
    const k = 0.05 + (i + (j % 2) * 0.5) / a * 0.88, t = 0.4 + j / (b - 1) * 1.65, q = X.flanc(k, t, s), c = X.robe(k, t, s, i, j, q[2]), r = q[3] / bw; plume(part, M, g, q, [s * 0.42 * Math.sin(t), 0.2 * Math.cos(t) - 0.12, -1], bw * (0.17 + 0.2 * r), bh * (0.36 + 0.36 * r), c, ton(c, (i + j) % 2 ? 1.22 : 0.76), [s * Math.cos(t), -Math.sin(t), 0]); } }
  if (o.nape) for (let i = 0; i < (nf(7, 4)); i++) plume(part, M, head, [((i % 3) - 1) * hw * 0.22, hh * (0.62 - i * 0.05), -hl * (0.05 + i * 0.045)], [((i % 3) - 1) * 0.35, 0.7 - i * 0.08, -1], hw * 0.24, hh * 0.95 * orn(0.6), i % 2 ? o.acc : o.dark, tip, [1, 0, 0]);
}

const nezTrous = (X, z, y) => { for (const s of [-1, 1]) X.part(Box(X.hw * 0.07, X.hh * 0.09, X.hl * 0.05), X.M(0x1a1c2c), s * interp(X.R, z, 3) * X.hw * 0.86, y * X.hh, z * X.hl, X.head); };
const fosse = (X, z0, z1, y0, y1) => { for (const s of [-1, 1]) { const w = z => s * (interp(X.R, z, 3) * X.hw * 1.0 + 0.008), c = X.M(ton(X.o.skin, 0.68)), m = (z0 + z1) / 2; plate(X.part, c, [[w(z0), (y0 + 0.1) * X.hh, z0 * X.hl], [w(m) + s * 0.004, y1 * X.hh, m * X.hl], [w(z1), (y0 + y1) / 2 * X.hh, z1 * X.hl], [w(m) + s * 0.004, y0 * X.hh, m * X.hl]], X.head); } }; // creux devant l'œil

const ESP = {
  trex: { R: [[-0.36, 0.36, -0.36, 0.46], [-0.18, 0.74, -0.52, 0.8], [0.02, 0.84, -0.44, 0.82], [0.18, 0.72, -0.37, 0.6], [0.42, 0.64, -0.37, 0.5], [0.7, 0.55, -0.38, 0.42], [0.9, 0.34, -0.36, 0.32], [0.99, 0.06, -0.28, 0.18]], dents: [9, 0.36], cuisse: 1.18, doigts: 2, motif: MOTIF.tigre(8.5, 0.12, 0.9), oeil: [0.05, 0.42, 0.12],
    plus(X) { fosse(X, 0.24, 0.52, -0.02, 0.44); nezTrous(X, 0.88, 0.16); const { part, M, head, hw, hh, hl, o } = X; for (let i = 0, n = nf(9, 4); i < n; i++) { const z = 0.24 + i / n * 0.6; part(new THREE.DodecahedronGeometry(hh * (0.09 - i / n * 0.036), 0), M(ton(o.dark, 0.8)), (i % 2 ? 1 : -1) * hw * 0.09, hh * interp(X.R, z, 1), hl * z, head); } for (const s of [-1, 1]) griffe(part, M, head, [s * hw * 0.5, hh * 0.68, hl * 0.06], [s * 0.45, 1, -0.25], hh * 0.42 * orn(0.45), hh * 0.17, SEXE === 'f' ? ton(o.dark, 0.9) : 0xa03a28, 0); } },
  allosaurus: { R: [[-0.36, 0.3, -0.36, 0.42], [-0.18, 0.62, -0.5, 0.66], [0.02, 0.76, -0.42, 0.62], [0.2, 0.66, -0.36, 0.46], [0.45, 0.52, -0.36, 0.38], [0.72, 0.42, -0.37, 0.31], [0.92, 0.24, -0.35, 0.22], [1, 0, -0.28, 0.12]], dents: [12, 0.38], cuisse: 1.05, doigts: 3, motif: MOTIF.bandes(9, 0.15), oeil: [0.05, 0.36, 0.12],
    plus(X) { fosse(X, 0.24, 0.55, -0.05, 0.36); nezTrous(X, 0.9, 0.06); const { part, M, head, hw, hh, hl, o } = X; for (const s of [-1, 1]) { gaine(part, M, head, [[s * hw * 0.4, hh * 0.6, hl * 0.04, hw * 0.08, hl * 0.1], [s * hw * 0.48, hh * (0.6 + 0.38 * orn(0.45)), hl * 0.12, hw * 0.06, hl * 0.07], [s * hw * 0.5, hh * (0.6 + 0.62 * orn(0.45)), hl * 0.12, 0.01, 0.01]], (k => k > 0.6 ? o.acc : ton(o.acc, 0.75)), { N: 6 }); gaine(part, M, head, [[s * hw * 0.26, hh * 0.62, hl * 0.2, hw * 0.05, hh * 0.09], [s * hw * 0.22, hh * 0.56, hl * 0.5, hw * 0.06, hh * 0.12], [s * hw * 0.14, hh * 0.34, hl * 0.84, hw * 0.03, hh * 0.04]], ton(o.dark, 0.8), { N: 6 }); } } },
  spinosaurus: { R: [[-0.3, 0.34, -0.36, 0.56], [-0.14, 0.66, -0.44, 0.8], [0.02, 0.62, -0.38, 0.7], [0.16, 0.42, -0.34, 0.46], [0.4, 0.26, -0.34, 0.34], [0.64, 0.16, -0.36, 0.28], [0.78, 0.1, -0.3, 0.24], [0.92, 0.12, -0.4, 0.33], [1.02, 0, -0.34, 0.2]], J: [[-0.14, -0.22, -0.52, 0.56], [0.1, -0.36, -0.7, 0.5], [0.45, -0.38, -0.64, 0.32], [0.76, -0.36, -0.6, 0.24], [0.94, -0.42, -0.72, 0.34], [1.02, -0.42, -0.6, 0.18]], dents: [17, 0.42], cuisse: 0.95, doigts: 3, motif: MOTIF.bandes(11, 0.25), oeil: [0.0, 0.34, 0.15],
    plus(X) { const { part, M, head, hw, hh, hl, o, g, by, bh, bl, bw } = X; nezTrous(X, 0.36, 0.1); gaine(part, M, head, [[0, hh * 0.5, hl * 0.1, hw * 0.05, hh * 0.1], [0, hh * 0.72, hl * 0.2, hw * 0.05, hh * 0.24], [0, hh * 0.3, hl * 0.42, hw * 0.03, hh * 0.05]], o.acc, { N: 6 });
      const n = nf(18, 10), top = i => { const k = i / n; return [by + bh * 0.8 + Math.pow(Math.max(0, Math.sin(0.1 + k * 2.95)), 0.62) * o.sail * (1 - 0.1 * Math.exp(-Math.pow((k - 0.52) * 9, 2))), bl * 0.9 - k * bl * 1.9 - 0.12 * Math.sin(k * 3.1)]; }; // voile à deux bosses, tendue sur des épines
      const cv = [0x8e2c25, 0xc4452e, 0xe8743b, 0xf2c14e].map(terne); for (let i = 0; i < n; i++) { const A = top(i), B = top(i + 1), b = by + bh * 0.35, m = nf(5, 3); for (let j = 0; j < m; j++) { const y = (T, q) => [0, b + (T[0] - b) * q, T[1]], q0 = j / m, q1 = (j + 1) / m, oc = Math.hypot((i % 6) - 2.5, (j - m * 0.62) * 1.4) < 1.1; plate(part, M(oc ? 0x1a1c2c : j === m - 1 ? o.dark : cv[Math.min(3, Math.floor((1 - Math.abs(q0 - 0.45) * 1.7) * 3.4) + (i % 2 ? 0 : 0))] || cv[0]), [y(A, q0), y(A, q1), y(B, q1), y(B, q0)], g); } }
      for (let i = 0; i <= n; i++) { const T = top(i); limb(part, M(i % 2 ? o.dark : ton(o.dark, 0.75)), V3(0, by + bh * 0.4, T[1]), V3(0, T[0] + bh * 0.05, T[1]), bw * 0.055, bw * 0.02, g, 4); } } },
  raptor: { R: [[-0.36, 0.26, -0.36, 0.46], [-0.2, 0.62, -0.46, 0.7], [0.0, 0.68, -0.4, 0.66], [0.18, 0.44, -0.34, 0.44], [0.45, 0.28, -0.32, 0.34], [0.72, 0.27, -0.33, 0.29], [0.92, 0.18, -0.32, 0.22], [1, -0.02, -0.26, 0.12]], dents: [12, 0.34], cuisse: 1.05, doigts: 3, motif: MOTIF.tigre(15, 0.3, 1.3), oeil: [0.03, 0.3, 0.19], plus(X) { fosse(X, 0.22, 0.5, -0.08, 0.2); nezTrous(X, 0.9, 0.04); } },
  dilophosaurus: { R: [[-0.36, 0.26, -0.36, 0.42], [-0.18, 0.6, -0.46, 0.62], [0.02, 0.64, -0.4, 0.56], [0.2, 0.5, -0.34, 0.42], [0.5, 0.42, -0.34, 0.33], [0.72, 0.32, -0.24, 0.26], [0.88, 0.24, -0.36, 0.27], [1, 0, -0.3, 0.12]], dents: [11, 0.42], cuisse: 0.95, doigts: 3, motif: MOTIF.points(5.2, 0.45), oeil: [0.04, 0.3, 0.17],
    plus(X) { fosse(X, 0.24, 0.52, -0.05, 0.3); nezTrous(X, 0.9, 0.02); const { part, M, head, hw, hh, hl, o } = X, n = nf(9, 5); for (const s of [-1, 1]) { const pt = (k, r) => [s * hw * (0.2 + r * 0.32), hh * (0.4 + r * Math.sin(0.35 + k * 2.6) * 1.25 * orn(0.5)), hl * (0.72 - k * 0.92 - r * 0.06)]; for (let i = 0; i < n; i++) for (const [a, b, c] of [[0, 0.55, terne(0xe8743b)], [0.55, 0.85, o.acc], [0.85, 1, terne(0xf2c14e)]]) plate(part, M(i % 2 ? c : ton(c, 0.84)), [pt(i / n, a), pt(i / n, b), pt((i + 1) / n, b), pt((i + 1) / n, a)], head); } } }, // deux crêtes minces en V
  compy: { R: [[-0.36, 0.26, -0.34, 0.44], [-0.18, 0.62, -0.42, 0.66], [0.02, 0.6, -0.38, 0.6], [0.22, 0.38, -0.32, 0.42], [0.55, 0.22, -0.3, 0.28], [0.85, 0.08, -0.28, 0.17], [0.98, -0.1, -0.24, 0.07]], dents: [8, 0.16], cuisse: 0.95, doigts: 3, motif: MOTIF.tigre(14, 0.35), oeil: [0.02, 0.24, 0.26], tete: 0.78, plus(X) { nezTrous(X, 0.86, -0.02); } },
  gallimimus: { R: [[-0.34, 0.26, -0.34, 0.5], [-0.14, 0.62, -0.4, 0.76], [0.06, 0.56, -0.36, 0.68], [0.26, 0.32, -0.32, 0.46], [0.6, 0.14, -0.3, 0.34], [0.88, 0.02, -0.28, 0.27], [1.02, -0.12, -0.27, 0.16]], bec: 0.52, cuisse: 1.1, doigts: 3, motif: MOTIF.tigre(13, 0.35), oeil: [0.02, 0.22, 0.27], plus(X) { nezTrous(X, 0.62, 0.0); } },
  oviraptor: { R: [[-0.42, 0.24, -0.34, 0.46], [-0.18, 0.74, -0.46, 0.72], [0.08, 0.94, -0.42, 0.66], [0.36, 0.82, -0.4, 0.46], [0.62, 0.42, -0.5, 0.32], [0.8, 0, -0.66, 0.16], [0.84, -0.28, -0.74, 0.06]], J: [[-0.18, -0.26, -0.54, 0.5], [0.1, -0.42, -0.86, 0.5], [0.38, -0.46, -0.98, 0.34], [0.62, -0.52, -0.86, 0.18]], bec: 0.34, cuisse: 1.05, doigts: 3, motif: MOTIF.tigre(16, 0.35), oeil: [0.04, 0.24, 0.25],
    plus(X) { const { part, M, head, hw, hh, hl, o } = X; nezTrous(X, 0.5, 0.42); gaine(part, M, head, [[0, hh * 0.72, -hl * 0.2, hw * 0.12, hh * 0.2], [0, hh * (0.7 + 0.5 * orn(0.4)), -hl * 0.02, hw * 0.12, hh * 0.34 * orn(0.7)], [0, hh * (0.7 + 0.66 * orn(0.4)), hl * 0.22, hw * 0.1, hh * 0.3 * orn(0.7)], [0, hh * 0.86, hl * 0.52, hw * 0.06, hh * 0.1]], (k, t) => t < 0.8 ? terne(0xf2c14e) : o.acc); // casque creux, comme un casoar
      for (const s of [-1, 1]) gaine(part, M, head, [[s * hw * 0.16, -hh * 0.72, hl * 0.1, hw * 0.08, hw * 0.08], [s * hw * 0.2, -hh * 1.1, hl * 0.12, hw * 0.14, hw * 0.12], [s * hw * 0.18, -hh * 1.42, hl * 0.12, hw * 0.05, hw * 0.05]], 0xc4452e, { N: 6 }); } },
  pachycephalosaurus: { R: [[-0.42, 0.28, -0.34, 0.5], [-0.2, 0.52, -0.46, 0.76], [0.06, 0.56, -0.42, 0.72], [0.34, 0.4, -0.4, 0.52], [0.64, 0.12, -0.42, 0.36], [0.88, -0.08, -0.42, 0.24], [0.96, -0.22, -0.38, 0.12]], bec: 0.72, becC: 0x4a4a52, cuisse: 1.08, doigts: 3, motif: MOTIF.marbre(5, 0.5), oeil: [0.08, 0.26, 0.17],
    plus(X) { const { part, M, head, hw, hh, hl, o } = X; nezTrous(X, 0.76, 0.0); gaine(part, M, head, [[0, hh * 0.42, -hl * 0.44, hw * 0.4, hh * 0.24], [0, hh * 0.62, -hl * 0.2, hw * 0.66 * orn(0.82), hh * 0.5 * orn(0.62)], [0, hh * 0.72 * orn(0.8), hl * 0.06, hw * 0.64 * orn(0.82), hh * 0.52 * orn(0.6)], [0, hh * 0.5, hl * 0.34, hw * 0.36, hh * 0.22]], (k, t, s, i, j) => grain(i, j) < 0.3 ? ton(o.acc, 0.8) : t < 0.7 ? mel(o.acc, 0xf4e8c1, 0.25) : o.acc); // dôme d'os
      const n = nf(9, 5); for (const r of FIN ? [0, 1] : [0]) for (let i = 0; i < n; i++) { const a = -1.9 + i / (n - 1) * 3.8; griffe(part, M, head, [Math.sin(a) * hw * 0.66, hh * (0.34 - r * 0.24), -hl * (0.12 + Math.cos(a) * 0.3)], [Math.sin(a), 0.35, -Math.cos(a)], hh * (0.36 - r * 0.12), hh * 0.09, 0xead9ac, 0); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) part(new THREE.DodecahedronGeometry(hh * 0.07, 0), M(0xead9ac), s * hw * (0.3 - i * 0.05), hh * (0.4 - i * 0.12), hl * (0.44 + i * 0.09), head); } },
  iguanodon: { R: [[-0.36, 0.3, -0.36, 0.5], [-0.16, 0.62, -0.5, 0.68], [0.06, 0.62, -0.46, 0.62], [0.34, 0.46, -0.42, 0.44], [0.64, 0.34, -0.42, 0.36], [0.86, 0.2, -0.44, 0.4], [1.0, -0.04, -0.46, 0.32]], J: [[-0.16, -0.24, -0.62, 0.52], [0.1, -0.42, -0.8, 0.5], [0.5, -0.44, -0.74, 0.32], [0.84, -0.46, -0.66, 0.34], [0.92, -0.48, -0.58, 0.2]], bec: 0.8, cuisse: 1.12, doigts: 3, motif: MOTIF.selle, oeil: [0.08, 0.32, 0.15], ventreBas: 1.1, plus(X) { nezTrous(X, 0.86, 0.02); echine(X, nf(22, 10), 0.13, ton(X.o.dark, 0.8)); } },
};
ESP.deinonychus = Object.assign({}, ESP.raptor, { motif: MOTIF.marbre(7, 0.45), dents: [12, 0.38] });
function echine(X, n, h, c) { for (let i = 0; i < n; i++) { const q = X.dos(i / (n - 1)); griffe(X.part, X.M, X.g, [0, q[0] - X.bh * 0.05, q[1]], [0, 1, -0.55], X.bh * h * (0.8 + grain(i, 1) * 0.5) * 2, X.bw * 0.05, c, 0); } for (let i = 0; i < n * 0.8; i++) { const k = i / (n * 0.8), q = X.dosQ(k); griffe(X.part, X.M, X.tail, [0, q[0] - X.bh * 0.03, q[1]], [0, 1, -0.7], X.bh * h * 1.9 * (1 - k * 0.75), X.bw * 0.045 * (1 - k * 0.6), c, 0); } }
const machoire = (X, S) => { // partagée : crâne, mâchoire, bec, dents, yeux
  const { part, M, head, hw, hh, hl, o } = X, HR = robe(o, null, { haut: 0.75, bas: 2.4 }), bc = S.becC || (typeof o.beak === 'number' ? o.beak : o.beak ? 0xc89a3a : 0x4a4a52);
  X.R = S.R; const bz = S.bec === undefined ? 9 : S.bec, face = o.face, mk = o.mark === undefined ? o.dark : o.mark;
  const peau = (k, t, s, i, j, z) => z / hl > bz ? (t < 1 ? bc : ton(bc, 0.82)) : t > 0.55 && t < 1.5 && z / hl < S.oeil[0] - 0.05 && z / hl > -0.22 && !face && grain(i, j) < 0.75 ? mel(o.skin, mk, 0.55) : face && t > 0.6 ? (grain(i, j) < 0.25 ? ton(face, 0.86) : face) : HR(k, t, s, i, j, z);
  gaine(part, M, head, crane(S.R, hw, hh, hl), peau, { q: 0.86 });
  const oy = -hh * 0.3, oz = -hl * 0.05, jaw = newGroup(0, oy, oz, head), J = S.J || M_THERO; X.jaw = jaw;
  gaine(part, M, jaw, crane(J, hw, hh, hl, oy, oz), (k, t, s, i, j, z) => (z + oz) / hl > bz ? ton(bc, 0.8) : t < 0.6 ? 0x8e2c25 : t < 1.4 ? (grain(i, j) < 0.3 ? ton(o.skin, 0.86) : o.skin) : mel(o.skin, o.belly, 0.7), { q: 0.86, N: FIN ? 12 : 8, sub: 2 });
  if (S.dents) { gaine(part, M, jaw, [[0, -0.36 * hh - oy, hl * 0.05 - oz, hw * 0.24, hh * 0.05], [0, -0.33 * hh - oy, hl * 0.4 - oz, hw * 0.2, hh * 0.06], [0, -0.3 * hh - oy, hl * 0.7 - oz, hw * 0.08, hh * 0.03]], 0xd9622b, { N: 6, sub: 2 }); // langue
    const [n, h] = S.dents, dr = Math.min(hh * 0.075, hl / n * 0.36); dents(part, M, head, n, hl * 0.18, hl * (FIN > 1 ? 0.87 : 0.95), z => [interp(S.R, z / hl, 3) * hw * (FIN > 1 ? 0.8 : 0.86), interp(S.R, z / hl, 2) * hh + hh * (FIN > 1 ? 0.1 : 0.06)], hh * h, 1, dr); dents(part, M, jaw, n - 1, hl * 0.2 - oz, hl * 0.84 - oz, z => [interp(J, (z + oz) / hl, 3) * hw * 0.8, interp(J, (z + oz) / hl, 1) * hh - oy - hh * 0.05], hh * h * 0.62, -1, dr * 0.85); }
  const [ez, ey, er] = S.oeil; oeil(part, M, head, interp(S.R, ez, 3) * hw * 0.97, ey * hh, ez * hl, Math.max(0.028, er * hh), o.eye || (S.dents ? 0xf2a83b : 0x8a5a3a), face || o.skin, !!S.dents);
  for (const s of [-1, 1]) part(new THREE.CylinderGeometry(hh * 0.07, hh * 0.07, 0.01, 7), M(ton(o.skin, 0.5)), s * interp(S.R, -0.2, 3) * hw * 0.99, hh * 0.12, -hl * 0.2, head).rotation.z = Math.PI / 2; // tympan
};

// ================= Bipèdes =================
function buildBiped(o) {
  o = parSexe(o);
  const g = new THREE.Group(), { mats, M, part } = kit(), S = ESP[enCours] || ESP.trex, HB = o.head || 1.25;
  const [kw, kh, kl] = S.crane || [1, 1, 1], lh = o.legH * (S.jambe || 1), bw = o.bw, bh = o.bh, bl = o.bl, by = lh + bh * 0.35, hw = o.hw * HB * kw, hh = o.hh * HB * kh, hl = o.hl * HB * kl, tl = o.tl * (S.fouet || 1), eq = S.queue || 1;
  const a = o.neckAng, nl = o.nl, nr = o.nr || bw * 0.34 + o.hw * 0.3, bz = bl * 0.92, yb = by + bh * 0.42, ez = bz + Math.sin(a) * nl, ey = yb + Math.cos(a) * nl;
  const T = (S.T || T_THERO).map(([z, y, w, h]) => [0, by + y * bh * (S.ventreBas || 1), z * bl, w * bw, h * bh]), sa = Math.sin(a) * nl, ca = Math.cos(a) * nl;
  const corps = T.concat([[0, yb + ca * 0.12, bz + sa * 0.22 + nl * 0.06, nr * 1.28, nr * 1.36], [0, yb + ca * 0.5, bz + sa * 0.52 + nl * 0.08, nr * 0.92, nr * 1.0], [0, yb + ca * 0.82, bz + sa * 0.76 - nl * 0.1, nr * 0.86, nr * 0.94], [0, ey + hh * 0.06, ez - hl * 0.04, Math.min(nr * 0.95, hw * 0.62), nr * 0.95]]);
  const [bc, couIn] = tronc(part, M, g, corps, T.length, robe(o, S.motif, { L: bl })), cou = couIn.parent;
  const tail = newGroup(0, by + bh * 0.22, -bl * 0.85, g), Q = [[0, tl * 0.13, -tl, 0.04, 0.045], [0, tl * 0.04, -tl * 0.78, bw * 0.1 * eq, bh * 0.13 * eq], [0, -tl * 0.035, -tl * 0.52, bw * 0.2 * eq, bh * 0.24 * eq], [0, -tl * 0.04, -tl * 0.26, bw * 0.35 * eq, bh * 0.42 * eq], [0, -bh * 0.04, -tl * 0.08, bw * 0.48, bh * 0.56], [0, 0, bl * 0.12, bw * 0.5, bh * 0.6]];
  const Qs = queue(part, M, tail, Q, robe(o, S.motif, { L: bl, dz: -bl * 0.85 }));
  const head = newGroup(0, ey, ez, g), X = { part, M, g, tail, head, o, bw, bh, bl, by, lh, tl, hw, hh, hl, bras: {} };
  X.queueY = k => { const z = -k * tl; for (let i = 0; i + 1 < Q.length; i++) if (z <= Q[i + 1][2]) return lerp(Q[i][1], Q[i + 1][1], clamp((z - Q[i][2]) / (Q[i + 1][2] - Q[i][2]), 0, 1)); return Q[Q.length - 1][1]; }; // hauteur de l'axe de la queue
  const surDos = (P, k) => { const i = Math.min(P.length - 2, Math.floor(k * (P.length - 1))), f = k * (P.length - 1) - i, A = P[i], B = P[i + 1], y = A[1] + (B[1] - A[1]) * f, z = A[2] + (B[2] - A[2]) * f, h = A[4] + (B[4] - A[4]) * f, w = A[3] + (B[3] - A[3]) * f, d = Math.hypot(B[1] - A[1], B[2] - A[2]) || 1; return [y + h * (B[2] - A[2]) / d, z - h * (B[1] - A[1]) / d, w]; };
  X.dos = k => surDos(corps, 0.97 - k * 0.92); X.dosQ = k => surDos(Q, 0.9 - k * 0.88); X.robe = robe(o, S.motif, { L: bl }); X.flanc = (u, t, s) => { const v = (0.97 - u * 0.92) * (corps.length - 1), i = Math.min(corps.length - 2, Math.floor(v)), f = v - i, A = corps[i], B = corps[i + 1], L = [1, 2, 3, 4].map(j => A[j] + (B[j] - A[j]) * f), d = Math.hypot(B[1] - A[1], B[2] - A[2]) || 1, h = L[3] * Math.cos(t); return [s * Math.sin(t) * L[2], L[0] + h * (B[2] - A[2]) / d, L[1] - h * (B[1] - A[1]) / d, L[2]]; }; if (S.tete) head.scale.setScalar(S.tete);
  machoire(X, S);
  // bras : épaule, coude, poignet, doigts séparés
  const aw = o.armW || 0.1 * (o.lw + 0.25), al = X.al = o.armL || lh * 0.3, noir = 0x2a2026, out = s => (k, t, sd) => sd === s ? (t > 0.4 && t < 2.6 ? o.skin : o.dark) : mel(o.skin, o.belly, 0.4);
  for (const s of [-1, 1]) {
    const p = [s * bw * 0.76, by - bh * 0.2, bl * 0.62], e = [s * bw * 0.94, by - bh * 0.22 - al * 0.7, bl * 0.5], h = [s * bw * 0.84, by - bh * 0.2 - al * 0.82, bl * 0.58 + al * 0.72]; X.bras[s] = { p, e, h };
    gaine(part, M, g, [[s * bw * 0.52, by + bh * 0.28, bl * 0.5, aw * 0.8, aw * 1.3], [p[0], p[1], p[2], aw * 1.35, aw * 2.0], [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2, aw * 0.98, aw * 1.2], [e[0], e[1], e[2], aw * 0.78, aw * 0.85]], out(s), { N: 8, sub: 2 });
    gaine(part, M, g, [[e[0], e[1] + aw * 0.2, e[2] - aw * 0.2, aw * 0.72, aw * 0.72], [e[0] * 0.6 + h[0] * 0.4, e[1] * 0.6 + h[1] * 0.4 - aw * 0.12, e[2] * 0.6 + h[2] * 0.4, aw * 0.8, aw * 0.86], [h[0], h[1], h[2], aw * 0.5, aw * 0.5]], out(s), { N: 8, sub: 2 });
    const nd = S.doigts || 3; for (let i = 0; i < nd; i++) { const q = i - (nd - 1) / 2, b = [h[0] + q * aw * 0.62, h[1] - aw * 0.1, h[2] + aw * 0.2], m = [b[0] + q * aw * 0.35, b[1] - aw * 0.35, b[2] + aw * 1.35]; gaine(part, M, g, [[...b, aw * 0.3, aw * 0.34], [...m, aw * 0.24, aw * 0.26]], o.dark, { N: 5, sub: 1 }); griffe(part, M, g, m, [q * 0.2, -0.45, 1], aw * 1.7, aw * 0.24, noir, 1); }
    if (o.thumb) griffe(part, M, g, [h[0] + s * aw * 0.3, h[1] + aw * 0.2, h[2]], [s * 0.55, 1, 0.35], aw * 3.6, aw * 0.5, 0xead9ac, 0);
  }
  if (o.plumes) plumage(X); if (S.plus) S.plus(X);
  if (o.scutes) echine(X, nf(20, 9), 0.07, ton(o.dark, 0.72)); if (o.spikes) echine(X, nf(16, 9), 0.32, o.acc);
  if (o.scar) [0, 1, 2].forEach(i => { const z = bl * (0.18 - i * 0.13), w = interp(T.map(r => [r[2], 0, 0, r[3]]), z, 3); gaine(part, M, g, [[w * 0.9, by + bh * 0.42, z - bl * 0.06, 0.008, 0.01], [w * 1.0, by + bh * 0.12, z, 0.02, 0.035], [w * 0.98, by - bh * 0.22, z + bl * 0.05, 0.008, 0.01]], mel(o.belly, 0xc4452e, 0.35), { N: 5, sub: 2 }); });
  // pattes : cuisse, jambe avec mollet, métatarse dressé, trois doigts à coussinets, ergot
  const legs = [], knees = [], chev = [], tw = (0.2 * o.lw + bw * 0.12) * (S.cuisse || 1);
  for (const s of [-1, 1]) {
    const hip = newGroup(s * bw * 0.6, lh, -bl * 0.12, g), kn = newGroup(0, -lh * 0.4, lh * 0.16, hip), cp = (k, t, sd, i, j) => { const c = sd === s ? (S.motif && k < 0.7 && S.motif(k * 0.45 + 0.1, 0.5) && t < 2.2 ? mel(o.skin, o.mark === undefined ? o.dark : o.mark, 0.6) : o.skin) : mel(o.skin, o.belly, 0.45); return grain(i + 5, j) < 0.2 ? ton(c, 0.86) : c; }, bas = (k, t, sd, i, j) => grain(i, j + 7) < 0.3 ? ton(o.dark, 0.84) : mel(o.dark, o.skin, 0.25);
    gaine(part, M, hip, [[0, lh * 0.2, -lh * 0.03, tw * 0.42, tw * 0.85], [s * tw * 0.12, lh * 0.04, -lh * 0.01, tw * 0.82, tw * 1.5], [s * tw * 0.12, -lh * 0.14, lh * 0.05, tw * 0.84, tw * 1.36], [0, -lh * 0.31, lh * 0.125, tw * 0.58, tw * 0.86], [0, -lh * 0.43, lh * 0.165, tw * 0.38, tw * 0.48]], cp, { N: FIN ? 12 : 8 });
    gaine(part, M, kn, [[0, lh * 0.05, lh * 0.01, tw * 0.34, tw * 0.42], [0, -lh * 0.05, -lh * 0.05, tw * 0.48, tw * 0.7], [0, -lh * 0.16, -lh * 0.13, tw * 0.36, tw * 0.46], [0, -lh * 0.29, -lh * 0.225, tw * 0.25, tw * 0.28]], cp, { N: 8 });
    const [che, pied] = pivot([0, -lh * 0.29, -lh * 0.225], kn);
    gaine(part, M, pied, [[0, -lh * 0.27, -lh * 0.24, tw * 0.25, tw * 0.3], [0, -lh * 0.33, -lh * 0.215, tw * 0.23, tw * 0.23], [0, -lh * 0.46, -lh * 0.14, tw * 0.24, tw * 0.21], [0, -lh * 0.55, -lh * 0.085, tw * 0.34, tw * 0.25]], bas, { N: 8, sub: 2 });
    rotule(part, M, kn, [0, 0, 0], tw * 0.36, tw * 0.44, o.skin); rotule(part, M, pied, [0, -lh * 0.29, -lh * 0.225], tw * 0.25, tw * 0.28, o.skin);
    const f = Math.max(0.15, tw * 1.6), y0 = -lh * 0.6, z0 = -lh * 0.09; [-1, 0, 1].forEach(q => { const an = q * 0.42, L = f * (q ? 0.95 : 1.15), at = (k, y) => [q * f * 0.12 + Math.sin(an) * L * k, y0 + y, z0 + Math.cos(an) * L * k], sk = o.sickle && q === -s;
      if (sk) { gaine(part, M, pied, [[...at(0, f * 0.24), f * 0.13, f * 0.13], [...at(0.35, f * 0.42), f * 0.11, f * 0.12], [...at(0.55, f * 0.55), f * 0.09, f * 0.1]], bas, { N: 6, sub: 1 }); const c = at(0.55, f * 0.55); gaine(part, M, pied, [[...c, f * 0.08, f * 0.13], [c[0], c[1] + f * 0.3, c[2] + f * 0.22, f * 0.06, f * 0.12], [c[0], c[1] + f * 0.22, c[2] + f * 0.52, f * 0.04, f * 0.07], [c[0], c[1] - f * 0.08, c[2] + f * 0.62, 0.004, 0.004]], 0xead9ac, { N: 6, sub: 2 }); return; } // griffe en faucille, tenue levée
      gaine(part, M, pied, [[...at(0, f * 0.2), f * 0.17, f * 0.17], [...at(0.4, f * 0.17), f * 0.16, f * 0.15], [...at(0.7, f * 0.15), f * 0.13, f * 0.13], [...at(1, f * 0.12), f * 0.12, f * 0.11]], bas, { N: 6, sub: FIN ? 2 : 1 }); griffe(part, M, pied, at(0.97, f * 0.15), [Math.sin(an), -0.05, Math.cos(an)], f * 0.46, f * 0.095, o.claw ? 0xead9ac : noir, 0.55); });
    griffe(part, M, pied, [-s * f * 0.1, y0 + f * 0.42, z0 - f * 0.08], [-s * 0.4, -0.5, -0.7], f * 0.34, f * 0.07, noir, 0.4); // ergot
    legs.push(hip); knees.push(kn); chev.push(che);
  }
  const qs = articule(g, head, tail, couIn, Qs, bc, nr), paup = paupieres(part, M, head, S, o, hw, hh, hl);
  g.userData = { cou, qs, chev, paup, lh, legs, knees, tail, head, jaw: X.jaw, mats, chest: o.chest || lh + bh, muzzle: V3(0, ey, ez + hl * 0.6), anat: anatomie(o, { by, bh, bw, bl, hh, hw, hl }) };
  return g;
}

// ================= Quadrupèdes =================
const T_QUAD = [[-1.0, 0, 0.42, 0.5], [-0.66, 0.1, 0.86, 0.9], [-0.25, 0.04, 1.0, 1.0], [0.15, -0.02, 1.0, 1.0], [0.5, 0, 0.9, 0.9], [0.78, 0.04, 0.62, 0.68]];
Object.assign(ESP, {
  triceratops: { R: [[-0.36, 0.4, -0.4, 0.5], [-0.12, 0.72, -0.5, 0.74], [0.12, 0.66, -0.52, 0.66], [0.38, 0.4, -0.5, 0.46], [0.6, 0.3, -0.54, 0.32], [0.8, 0.08, -0.62, 0.17], [0.92, -0.26, -0.78, 0.06]], J: [[-0.14, -0.3, -0.62, 0.5], [0.16, -0.48, -0.86, 0.46], [0.46, -0.52, -0.86, 0.28], [0.72, -0.62, -0.84, 0.12]], bec: 0.72, becC: 0x3b2a22, oeil: [0.1, 0.24, 0.13], motif: MOTIF.marbre(4.2, 0.42), patte: [1.0, 1.05], T: [[-1.0, 0.02, 0.42, 0.5], [-0.68, 0.16, 0.86, 0.92], [-0.25, 0.12, 1.02, 1.02], [0.15, 0.06, 1.04, 1.0], [0.5, 0, 0.95, 0.92], [0.78, 0, 0.7, 0.74]],
    plus(X) { const { part, M, head, hw, hh, hl, o } = X, n = nf(18, 10), F = (a, r) => { const f = 1 + 0.03 * Math.cos(a * n); return [Math.sin(a) * r * 1.45 * f, hh * 0.3 + Math.cos(a) * r * 1.4 * f, -hl * 0.16 - r * 0.42 + Math.sin(a) ** 2 * r * 0.16]; }, rg = FIN ? [0.2, 0.45, 0.68, 0.88, 1.05] : [0.2, 0.62, 1.05];
      for (let i = 0; i < n; i++) { const a0 = -2 + i / n * 4, a1 = -2 + (i + 1) / n * 4, m = (a0 + a1) / 2; for (let j = 0; j < rg.length - 1; j++) { const r = (rg[j] + rg[j + 1]) / 2, oc = Math.hypot(Math.abs(m) - 0.62, (r - 0.68) * 1.9) < 0.3; plate(part, M(oc ? (Math.hypot(Math.abs(m) - 0.62, (r - 0.68) * 1.9) < 0.14 ? 0x1a1c2c : o.acc) : j === rg.length - 2 ? ton(o.skin, i % 2 ? 0.8 : 0.95) : i % 3 ? o.frillC : ton(o.frillC, 0.82)), [F(a0, rg[j]), F(a0, rg[j + 1]), F(a1, rg[j + 1]), F(a1, rg[j])], head); }
        const e = F(m, 1.04); if (FIN || i % 2) griffe(part, M, head, e, [Math.sin(m), Math.cos(m), -0.25], 0.2, 0.085, 0xead9ac, 0); }
      for (const s of [-1, 1]) { gaine(part, M, head, [[s * hw * 0.42, hh * 0.52, hl * 0.06, hh * 0.18, hh * 0.18], [s * hw * 0.52, hh * (0.52 + 0.46 * orn(0.7)), hl * (0.06 + 0.24 * orn(0.7)), hh * 0.14 * orn(0.85), hh * 0.14 * orn(0.85)], [s * hw * 0.68, hh * (0.52 + 0.8 * orn(0.62)), hl * (0.06 + 0.66 * orn(0.62)), hh * 0.09, hh * 0.09], [s * hw * 0.64, hh * (0.52 + 0.9 * orn(0.62)), hl * (0.06 + 1.14 * orn(0.58)), 0.012, 0.012]], k => k < 0.18 ? ton(o.dark, 0.85) : k > 0.86 ? 0x8a7a5a : k > 0.5 ? 0xfbf3d9 : 0xe0cfa0, { N: 8 }); griffe(part, M, head, [s * hw * 0.66, -hh * 0.36, hl * 0.02], [s, -0.55, -0.1], hh * 0.36, hh * 0.15, o.skin, 0); nez(X, s, 0.6, -0.02); }
      gaine(part, M, head, [[0, hh * 0.22, hl * 0.56, hh * 0.15, hh * 0.18], [0, hh * 0.52, hl * 0.66, hh * 0.1, hh * 0.12], [0, hh * 0.8, hl * 0.72, 0.01, 0.01]], k => k > 0.6 ? 0xfbf3d9 : 0xe0cfa0, { N: 7 }); bosses(X, nf(46, 14), 0.06); } },
  stegosaurus: { R: [[-0.36, 0.34, -0.36, 0.44], [-0.12, 0.5, -0.42, 0.56], [0.12, 0.44, -0.4, 0.5], [0.42, 0.22, -0.38, 0.36], [0.74, 0.02, -0.4, 0.26], [0.95, -0.18, -0.42, 0.14]], bec: 0.72, becC: 0x4a4a52, oeil: [0.1, 0.16, 0.15], motif: MOTIF.marbre(5, 0.4), patte: [0.85, 1.1], avant: 0.72, T: [[-1.0, 0, 0.42, 0.52], [-0.68, 0.22, 0.82, 0.96], [-0.3, 0.3, 0.98, 1.14], [0.1, 0.14, 1.0, 1.08], [0.48, -0.12, 0.86, 0.86], [0.78, -0.24, 0.56, 0.58]],
    plus(X) { const { part, M, g, tail, o, tl, drop, bh, by, bl } = X; nez(X, 1, 0.8, -0.1); nez(X, -1, 0.8, -0.1); const n = nf(11, 9);
      const plaque = (parent, x, y, z, h, inc) => { h *= orn(1.12); const w = h * 0.52 * orn(0.62), O = [[-0.35, 0], [-0.95, 0.42], [-0.62, 0.72], [0.02, 1.08], [0.62, 0.66], [0.85, 0.36], [0.35, 0]], th = 0.035 + h * 0.03, s = Math.sign(x) || 1, P = (q, k = 1, d = 0) => [x + s * (0.12 * h * q[1]) + d, y + (0.42 + (q[1] - 0.42) * k) * h, z + inc * h * q[1] * 0.12 + q[0] * w * k]; for (const d of [-1, 1]) { const c = P([0, 0.45], 1, d * th); for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; plate(part, M(i % 2 ? o.acc : ton(o.acc, 0.86)), [c, P(a, 0.72, d * th * 0.5), P(b, 0.72, d * th * 0.5)], parent); plate(part, M(i > 1 && i < 4 ? terne(0xf2c14e) : ton(o.acc, 0.66)), [P(a, 0.72, d * th * 0.5), P(a), P(b), P(b, 0.72, d * th * 0.5)], parent); } } };
      for (let i = 0; i < n; i++) { const k = i / (n - 1), q = X.dos(k * 0.98), h = 0.3 + Math.pow(Math.sin(0.12 + k * 2.6), 1.4) * 1.15; plaque(g, i % 2 ? 0.17 : -0.17, q[0] - 0.12, q[1], h, 0); } for (let i = 0; i < (nf(6, 3)); i++) { const k = (i + 0.5) / (nf(6, 3)), q = X.dosQ(k * 0.62); plaque(tail, i % 2 ? 0.1 : -0.1, q[0] - 0.06, q[1], 0.72 * (1 - k * 0.72), -0.5); }
      for (const s of [-1, 1]) for (const k of [0.8, 0.94]) gaine(part, M, tail, [[s * 0.05, tl * drop * 0.86, -tl * k, 0.09, 0.09], [s * 0.42, tl * drop * 0.9 + 0.22, -tl * k - 0.12, 0.065, 0.065], [s * 0.86, tl * drop + 0.42, -tl * k - 0.42, 0.008, 0.008]], q => q > 0.5 ? 0xfbf3d9 : 0xe0cfa0, { N: 7 });
      if (FIN) for (let i = 0; i < 30; i++) { const k = (i % 10) / 10, s = (i / 10 | 0) - 1; part(new THREE.DodecahedronGeometry(0.035, 0), M(0xc8b98a), s * 0.12, X.gorge(k)[0] - 0.02, X.gorge(k)[1], g); } } },
  ankylosaurus: { R: [[-0.4, 0.42, -0.4, 0.66], [-0.16, 0.66, -0.46, 0.92], [0.12, 0.62, -0.44, 0.84], [0.42, 0.44, -0.42, 0.66], [0.72, 0.2, -0.44, 0.52], [0.94, -0.12, -0.44, 0.34]], bec: 0.78, becC: 0x4a4a52, oeil: [0.18, 0.22, 0.15], motif: null, patte: [1.05, 1.1], T: [[-1.0, 0.05, 0.42, 0.5], [-0.66, 0.06, 0.96, 0.86], [-0.25, 0.04, 1.08, 1.0], [0.15, 0.04, 1.08, 1.0], [0.5, 0.04, 0.96, 0.9], [0.8, 0.04, 0.66, 0.68]],
    plus(X) { const { part, M, g, head, tail, o, hw, hh, hl, tl, drop, by, bh, bw, bl } = X, os = o.acc; nez(X, 1, 0.84, -0.06); nez(X, -1, 0.84, -0.06);
      const ecu = (parent, x, y, z, nx, ny, w, l, h) => { const N2 = V3(nx, ny, 0).normalize(), t = V3(ny, -nx, 0).normalize(), c = [x + N2.x * h, y + N2.y * h, z - l * 0.25], B = [[-1, -0.7], [-1, 0.7], [0, 1], [1, 0.7], [1, -0.7], [0, -1]].map(([a, b]) => [x + t.x * a * w - N2.x * 0.03, y + t.y * a * w - N2.y * 0.03, z + b * l]); B.forEach((p, i) => plate(part, M(ton(os, [0.78, 1, 1.12, 1, 0.78, 0.68][i])), [c, p, B[(i + 1) % 6]], parent)); }; // écu caréné
      const nr = FIN ? 9 : 6, nc = FIN ? 7 : 5; for (let i = 0; i < nr; i++) { const z = bl * (0.78 - i / (nr - 1) * 1.66), w = interp(X.C, z, 3), h = interp(X.C, z, 4), cy = interp(X.C, z, 1); for (let j = 0; j < nc; j++) { const a = (j - (nc - 1) / 2) / (nc - 1) * 2.5, q = Math.abs(j - (nc - 1) / 2) < 1; ecu(g, Math.sin(a) * w * 1.0, cy + Math.cos(a) * h, z, Math.sin(a) / w, Math.cos(a) / h, bw * (q ? 0.15 : 0.13), bl * 0.085, 0.13); } }
      for (const s of [-1, 1]) for (let i = 0; i < (FIN ? 8 : 5); i++) { const m = FIN ? 7 : 4, z = bl * (0.76 - i / m * 1.5), w = interp(X.C, z, 3), cy = interp(X.C, z, 1); griffe(part, M, g, [s * w * 0.97, cy - bh * 0.06, z], [s, 0.05, -0.4], 0.42 + 0.14 * Math.sin(i / m * 3.1), 0.13, i % 2 ? 0xead9ac : 0xd8c48e, 0); }
      for (const [z, r] of [[0.92, 1], [1.05, 0.84]]) for (let j = 0; j < 7; j++) { const a = (j - 3) / 3 * 1.35, w = bw * 0.5 * r, h = bh * 0.62 * r; ecu(g, Math.sin(a) * w, by + bh * 0.02 + Math.cos(a) * h, bl * z, Math.sin(a), Math.cos(a), 0.11, 0.1, 0.1); }
      for (const s of [-1, 1]) { griffe(part, M, head, [s * hw * 0.66, hh * 0.42, -hl * 0.22], [s, 0.4, -0.7], hh * 0.72, hh * 0.24, 0xead9ac, 0); griffe(part, M, head, [s * hw * 0.74, -hh * 0.32, -hl * 0.08], [s, -0.35, -0.4], hh * 0.5, hh * 0.2, 0xead9ac, 0); } for (let i = 0; i < (nf(16, 6)); i++) { const z = -0.2 + (i % 5) * 0.2, x = ((i * 7) % 5 - 2) / 2.4; ecu(head, x * interp(X.R, z, 3) * hw * 0.7, interp(X.R, z, 1) * hh * (1 - x * x * 0.3), z * hl, x * 0.5, 1, hw * 0.16, hl * 0.08, hh * 0.1); }
      gaine(part, M, tail, [[0, tl * drop, -tl * 1.2, 0.12, 0.1], [0, tl * drop, -tl * 1.1, 0.52 * orn(0.7), 0.26 * orn(0.75)], [0, tl * drop, -tl * 0.98, 0.5 * orn(0.7), 0.28 * orn(0.75)], [0, tl * drop, -tl * 0.86, 0.16, 0.14]], (k, t, s, i, j) => grain(i, j) < 0.35 ? ton(0x9a9aa2, 0.78) : 0x9a9aa2, { N: 10 }); for (let i = 0; i < 6; i++) ecu(tail, 0, X.dosQ(i / 7)[0], X.dosQ(i / 7)[1], 0, 1, 0.13 * (1 - i * 0.08), 0.13, 0.09); } },
  parasaurolophus: { R: [[-0.34, 0.34, -0.36, 0.48], [-0.12, 0.62, -0.48, 0.66], [0.1, 0.56, -0.46, 0.6], [0.36, 0.28, -0.42, 0.42], [0.6, 0.06, -0.42, 0.42], [0.82, -0.12, -0.46, 0.56], [0.98, -0.28, -0.5, 0.48]], J: [[-0.14, -0.26, -0.6, 0.5], [0.12, -0.44, -0.78, 0.48], [0.5, -0.46, -0.66, 0.34], [0.8, -0.5, -0.64, 0.46], [0.94, -0.52, -0.6, 0.36]], bec: 0.76, becC: 0x4a4a52, oeil: [0.1, 0.26, 0.16], motif: MOTIF.tigre(9, 0.05, 0.8), patte: [0.62, 1.12],
    plus(X) { const { part, M, head, o, hw, hh, hl } = X; for (const s of [-1, 1]) nez(X, s, 0.7, -0.08); gaine(part, M, head, [[0, hh * 0.1, hl * 0.62, hw * 0.12, hh * 0.1], [0, hh * 0.5, hl * 0.22, hw * 0.2, hh * 0.2], [0, hh * (0.5 + 0.46 * orn(0.8)), -hl * 0.3 * orn(0.6), hw * 0.21, hh * 0.24 * orn(0.85)], [0, hh * (0.5 + 0.8 * orn(0.62)), -hl * 0.92 * orn(0.5), hw * 0.19, hh * 0.22 * orn(0.8)], [0, hh * (0.5 + 0.76 * orn(0.5)), -hl * 1.42 * orn(0.48), hw * 0.13, hh * 0.15], [0, hh * (0.5 + 0.62 * orn(0.4)), -hl * 1.62 * orn(0.48), hw * 0.05, hh * 0.05]], (k, t) => Math.sin(k * 26) > 0.35 && t < 2 ? terne(ton(0xc4452e, 0.95)) : t < 0.8 ? o.acc : ton(o.acc, 0.84)); // crête tubulaire
      plate(part, M(mel(o.acc, o.skin, 0.55)), [[0, hh * 0.4, -hl * 0.2], [0, hh * 0.92 * orn(0.85), -hl * 0.5 * orn(0.7)], [0, hh * 1.12 * orn(0.7), -hl * 1.2 * orn(0.5)], [0, hh * 0.1, -hl * 0.55]], head); echine(X, nf(30, 12), 0.09, ton(o.acc, 0.8)); } },
  brachiosaurus: { R: [[-0.36, 0.3, -0.36, 0.44], [-0.14, 0.52, -0.44, 0.58], [0.08, 0.98, -0.4, 0.5], [0.3, 0.92, -0.36, 0.42], [0.48, 0.3, -0.34, 0.42], [0.74, 0.12, -0.36, 0.4], [0.94, -0.1, -0.38, 0.28]], oeil: [0.04, 0.2, 0.14], motif: MOTIF.girafe(3.2), patte: [1.05, 1.0], T: [[-1.0, -0.12, 0.42, 0.5], [-0.66, -0.08, 0.86, 0.9], [-0.25, 0.02, 1.0, 1.02], [0.15, 0.14, 1.04, 1.06], [0.5, 0.26, 0.96, 1.0], [0.78, 0.4, 0.7, 0.8]],
    plus(X) { for (const s of [-1, 1]) nez(X, s, 0.34, 0.6); echine(X, nf(34, 14), 0.05, ton(X.o.dark, 0.8)); } },
});
// ---- Articulations : un pivot, puis un repère qui annule le déplacement, pour garder les mêmes cotes ----
const pivot = (p, parent) => { const a = newGroup(p[0], p[1], p[2], parent), b = newGroup(-p[0], -p[1], -p[2], a); return [a, b]; };
// La peau du tronc reste au tronc ; chaque tronçon mobile rentre un peu dans son voisin, pour qu'aucun jour ne s'ouvre.
const rentre = (p, vers, k = 0.8) => { const d = V3(p[0] - vers[0], p[1] - vers[1], p[2] - vers[2]), l = Math.min(d.length() * 0.7, Math.min(p[3], p[4]) * 0.7); d.setLength(l); return [p[0] + d.x, p[1] + d.y, p[2] + d.z, p[3] * k, p[4] * k]; }; // un bout court et plus fin, caché dans le voisin
function tronc(part, M, g, corps, n, col) {
  const n0 = g.children.length; gaine(part, M, g, corps.slice(0, n + 1), col); g.children.slice(n0).forEach(m => m.userData.peau = true);
  const bc = corps[n], [cou, couIn] = pivot([0, bc[1], bc[2]], g); gaine(part, M, couIn, [rentre(bc, corps[n + 1]), ...corps.slice(n)], col); couIn.children.forEach(m => m.userData.peau = true);
  return [bc, couIn];
}
function queue(part, M, tail, Q, col) { // trois tronçons, chacun peint directement dans son articulation
  const [t2, i2] = pivot([0, Q[3][1], Q[3][2]], tail), [t3, i3] = pivot([0, Q[1][1], Q[1][2]], i2), o = { N: FIN ? 12 : 8 };
  for (const [ou, P] of [[i3, [Q[0], Q[1], rentre(Q[1], Q[0])]], [i2, [Q[1], Q[2], Q[3], rentre(Q[3], Q[2])]], [tail, Q.slice(3)]]) { if (P.length < 2) continue; const n0 = ou.children.length; gaine(part, M, ou, P, col, o); ou.children.slice(n0).forEach(m => m.userData.peau = true); }
  return { t2, t3, i2, i3, a: Q[3][2], b: Q[1][2] };
}
const rotule = (part, M, parent, p, rx, ry, c) => { const m = part(new THREE.SphereGeometry(1, 8, 6), M(c), p[0], p[1], p[2], parent); m.scale.set(rx, ry, ry); return m; };
function articule(g, head, tail, cou, Q, neckFrom, nr) { // range les pièces de la queue et du cou dans leurs articulations
  const centre = m => { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(V3(0, 0, 0)); return c.applyEuler(m.rotation).add(m.position); };
  for (const m of tail.children.filter(c => c.isMesh && !c.userData.peau)) { const z = centre(m).z; if (z < Q.b) Q.i3.add(m); else if (z < Q.a) Q.i2.add(m); }
  const vy = head.position.y - neckFrom[1], vz = head.position.z - neckFrom[2], l2 = vy * vy + vz * vz || 1; // ce qui longe l'axe du cou bouge avec lui
  for (const m of g.children.filter(c => c.isMesh && !c.userData.peau)) { const c = centre(m), t = ((c.y - neckFrom[1]) * vy + (c.z - neckFrom[2]) * vz) / l2, q = clamp(t, 0, 1), d = Math.hypot(c.x, c.y - neckFrom[1] - vy * q, c.z - neckFrom[2] - vz * q); if (t > 0.04 && d < nr * 3.2) cou.add(m); }
  cou.add(head); return [tail, Q.t2, Q.t3];
}
function paupieres(part, M, head, S, o, hw, hh, hl) {
  const g = newGroup(0, 0, 0, head), [ez, ey, er] = S.oeil, r = Math.max(0.028, er * hh), x = interp(S.R, ez, 3) * hw * 0.97;
  for (const s of [-1, 1]) { const m = part(new THREE.SphereGeometry(r * 1.2, 6, 4), M(ton(o.face || o.skin, 0.8)), s * (x - r * 0.1), ey * hh, ez * hl + r * 0.12, g); m.scale.set(0.8, 0.92, 1.05); }
  g.visible = false; return g;
}
const nez = (X, s, z, y) => X.part(Box(X.hw * 0.06, X.hh * 0.11, X.hl * 0.07), X.M(0x1a1c2c), s * interp(X.R, z, 3) * X.hw * 0.9, y * X.hh, z * X.hl, X.head);
function bosses(X, n, r) { for (let i = 0; i < n; i++) { const z = X.bl * (0.62 - grain(i, 11) * 1.4), a = (grain(i, 23) - 0.5) * 2.9, w = interp(X.C, z, 3), h = interp(X.C, z, 4), y = interp(X.C, z, 1); X.part(new THREE.DodecahedronGeometry(r * (0.7 + grain(i, 2) * 0.6), 0), X.M(ton(X.o.dark, 0.85)), Math.sin(a) * w, y + Math.cos(a) * h, z, X.g); } }
function buildQuad(o) {
  o = parSexe(o);
  const g = new THREE.Group(), { mats, M, part } = kit(), S = ESP[enCours] || ESP.triceratops;
  const lh = o.legH * (S.jambe || 1), bw = o.bw, bh = o.bh, bl = o.bl, by = lh + bh * 0.5, hw = o.hw * 1.2, hh = o.hh * 1.2, hl = o.hl * 1.15, tl = o.tl, drop = o.drop === undefined ? -0.12 : o.drop, hump = (o.hump || 0) * (S.bosse === undefined ? 1 : S.bosse);
  const nl = o.nl, a = o.neckAng, nr = o.nr || 0.34, bz = bl * 0.86, yb = by + bh * (o.neckY || 0.1), ez = bz + Math.sin(a) * nl, ey = yb + Math.cos(a) * nl, bend = o.bend || 0;
  const T = (S.T || T_QUAD).map(([z, y, w, h]) => [0, by + y * bh + hump * 0.7 * Math.max(0, 1 - Math.abs(z + 0.15) * 1.6), z * bl, w * bw, h * bh + hump * 0.3 * Math.max(0, 1 - Math.abs(z + 0.15) * 1.6)]);
  const cou = [[0.14, 1.32, 1.42], [0.4, 1.1, 1.16], [0.7, 0.96, 1.0], [1, 0.84, 0.86]].map(([k, w, h]) => [0, yb + (ey - yb) * k, bz + (ez - bz) * k + bend * Math.sin(k * 3.1) + nl * 0.04, nr * w, nr * h]), corps = T.concat(cou);
  const Q = [[0, tl * drop, -tl, 0.035, 0.035], [0, tl * drop * 0.86, -tl * 0.74, bw * 0.08, bh * 0.11], [0, tl * drop * 0.55, -tl * 0.46, bw * 0.17, bh * 0.22], [0, tl * drop * 0.2, -tl * 0.2, bw * 0.31, bh * 0.4], [0, 0, bl * 0.1, bw * 0.47, bh * 0.56]];
  const [bc, couIn] = tronc(part, M, g, corps, T.length, robe(o, S.motif, { L: bl })), gcou = couIn.parent;
  const tail = newGroup(0, by + (S.T ? S.T[0][1] * bh : 0), -bl * 0.86, g); const Qs = queue(part, M, tail, Q, robe(o, S.motif, { L: bl, dz: -bl * 0.86 }));
  const head = newGroup(0, ey, ez, g), X = { part, M, g, tail, head, o, bw, bh, bl, by, lh, tl, hw, hh, hl, drop, C: T.map(r => [r[2], r[1], 0, r[3], r[4]]) };
  const surDos = (P, k, bas = 1) => { const i = Math.min(P.length - 2, Math.floor(k * (P.length - 1))), f = k * (P.length - 1) - i, A = P[i], B = P[i + 1], y = A[1] + (B[1] - A[1]) * f, z = A[2] + (B[2] - A[2]) * f, h = (A[4] + (B[4] - A[4]) * f) * bas, d = Math.hypot(B[1] - A[1], B[2] - A[2]) || 1; return [y + h * (B[2] - A[2]) / d, z - h * (B[1] - A[1]) / d, A[3]]; };
  X.dos = k => surDos(corps, 0.95 - k * 0.92); X.dosQ = k => surDos(Q, 0.94 - k * 0.92); X.gorge = k => surDos(corps, 0.7 + k * 0.28, -1);
  machoire(X, S); if (S.plus) S.plus(X);
  // pattes en colonnes : coude en arrière devant, genou en avant derrière, sabots
  const legs = [], knees = [], [fa, fr] = S.patte || [1, 1];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, z]) => {
    const av = z > 0, hip = newGroup(x * bw * 0.66, lh, z * bl * (av ? 0.56 : 0.58), g), r = 0.27 * o.lw * (av ? fa : fr), h0 = av ? S.avant || 1 : 1, dx = -x * bw * 0.08;
    const cp = (k, t, sd, i, j) => { const c = k > 0.8 ? mel(o.skin, o.dark, 0.5) : sd === x ? o.skin : mel(o.skin, o.belly, 0.4); return grain(i + 3, j) < 0.22 ? ton(c, 0.85) : k > 0.5 && i % 3 === 0 && t < 1 ? ton(c, 0.92) : c; };
    const P = av ? [[dx * 2, lh * 0.3 * h0, -lh * 0.02, r * 0.7, r * 1.0], [0, lh * 0.02, -lh * 0.01, r * 1.04, r * 1.38], [x * r * 0.14, -lh * 0.28, -lh * 0.07, r * 0.88, r * 1.04], [x * r * 0.06, -lh * 0.5, -lh * 0.01, r * 0.66, r * 0.7], [0, -lh * 0.78, lh * 0.03, r * 0.6, r * 0.62], [0, -lh * 0.9, lh * 0.04, r * 0.86, r * 0.92], [0, -lh * 0.95, lh * 0.04, r * 0.98, r * 1.06], [0, -lh * 0.995, lh * 0.04, r * 1.0, r * 1.1]]
      : [[dx * 2, lh * 0.34, -lh * 0.05, r * 0.7, r * 1.3], [0, lh * 0.06, 0.01 * lh, r * 1.08, r * 1.66], [x * r * 0.08, -lh * 0.22, lh * 0.08, r * 0.98, r * 1.34], [0, -lh * 0.44, lh * 0.09, r * 0.72, r * 0.86], [0, -lh * 0.64, -lh * 0.02, r * 0.62, r * 0.68], [0, -lh * 0.82, -lh * 0.03, r * 0.6, r * 0.64], [0, -lh * 0.9, lh * 0.0, r * 0.88, r * 0.96], [0, -lh * 0.95, lh * 0.01, r * 0.98, r * 1.1], [0, -lh * 0.995, lh * 0.01, r * 1.0, r * 1.14]], n = P.length - 1, kp = P[3], [ge, bas] = pivot([kp[0], kp[1], kp[2]], hip), teinte = (k0, k1) => (k, t, sd, i, j) => cp(k0 + k * (k1 - k0), t, sd, i, j);
    gaine(part, M, hip, P.slice(0, 4), teinte(0, 3 / n), { N: FIN ? 12 : 8, sub: FIN ? 3 : 1 }); gaine(part, M, bas, P.slice(3), teinte(3 / n, 1), { N: FIN ? 12 : 8, sub: FIN ? 3 : 1 }); rotule(part, M, bas, kp, kp[3] * 0.97, kp[4] * 0.95, o.skin);
    const no = av ? 4 : 3; for (let i = 0; i < no; i++) { const q = (i - (no - 1) / 2) * 0.62, m = part(new THREE.SphereGeometry(r * 0.3, 6, 4), M(0x4a3a30), Math.sin(q) * r * 0.86, -lh + r * 0.2, lh * (av ? 0.04 : 0.01) + Math.cos(q) * r * 1.0, bas); m.scale.set(0.95, 0.85, 0.9); }
    legs.push(hip); knees.push(ge);
  });
  const qs = articule(g, head, tail, couIn, Qs, bc, nr), paup = paupieres(part, M, head, S, o, hw, hh, hl);
  g.userData = { cou: gcou, qs, paup, lh, knees, legs, tail, head, jaw: X.jaw, mats, chest: o.chest || lh + bh, quad: true, muzzle: V3(0, ey, ez + hl * 0.5), anat: anatomie(o, { by, bh, bw, bl, hh, hw, hl, hump }) };
  return g;
}
