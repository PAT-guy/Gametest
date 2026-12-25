// ================= Terrain =================
// Tout repose sur une grille de hauteurs H (93 x 93 points espacés de 1 m, plus grande à la chasse).
// Cartes écrites, cartes générées et cartes de l'éditeur remplissent la même grille.
const EAU0 = -0.75; let WATER_Y = EAU0; // le niveau ne bouge qu'à la chasse : marées et crues
let MAP = 46, GN = MAP * 2 + 1; // MAP : demi-côté du monde, changé seulement par tailleMonde()
let H = new Float32Array(GN * GN);
const COL_VERTE = { a: '#3e6b2f', b: '#5a8a3a', c: '#7fae48', sand: '#b8814e', mud: '#5d3b2a' };
const MAPS = {
  vallee: {
    name: 'Vallée', desc: 'Rivière tranquille, bois épars. Un pont à l\'est, un gué à l\'ouest.',
    river: x => Math.sin(x * 0.09) * 3 + 1, rw: 4.5, rd: 2.2, clear: 6, treeMax: 22, rockP: 0.2, fuel: 0.5, grass: 9,
    h: (x, z) => 0.6 * Math.sin(x * 0.11) + 0.5 * Math.cos(z * 0.09) + 0.3 * Math.sin((x - z) * 0.2),
    col: COL_VERTE, bridges: [14], fords: [-13],
  },
  meandres: {
    name: 'Méandres', desc: 'Rivière sinueuse entre deux collines. Le tir plonge depuis les hauteurs. Deux ponts.',
    river: x => Math.sin(x * 0.13) * 6 + Math.sin(x * 0.31) * 1.2, rw: 3.4, rd: 2.4, clear: 5, treeMax: 26, rockP: 0.2, fuel: 0.5, grass: 9,
    h: (x, z) => 0.4 * Math.sin(x * 0.11) + 0.3 * Math.cos(z * 0.2) + 3.4 * smooth(7, 22, Math.abs(z)),
    col: { a: '#365f2c', b: '#527d36', c: '#78a544', sand: '#b8814e', mud: '#5d3b2a' }, bridges: [-15, 15],
  },
  marais: {
    name: 'Marais', desc: 'Large bande d\'eau peu profonde, trois gués. Dans l\'eau on ralentit et on ne tire pas.',
    river: x => Math.sin(x * 0.07 + 1) * 2.5 - 1, rw: 9.5, rd: 2.1, clear: 0, treeMax: 40, rockP: 0.05, fuel: 0.12, grass: 14,
    h: (x, z) => 0.5 * Math.sin(x * 0.17) * Math.cos(z * 0.15) + 0.25 * Math.sin((x + z) * 0.3),
    col: { a: '#2f5a2a', b: '#476f30', c: '#5f8a38', sand: '#8a8a4e', mud: '#4a3a2a' }, fords: [-16, 0, 16],
  },
  badlands: {
    name: 'Badlands', desc: 'Deux mesas, un cours d\'eau mince. Une grotte relie les deux rives : seules les petites unités y passent.',
    river: x => Math.sin(x * 0.05 + 2) * 2, rw: 2.8, rd: 2.1, clear: 4, treeMax: 7, rockP: 0.75, fuel: 0.15, grass: 3,
    h: (x, z) => 0.3 * Math.sin(x * 0.13) + 0.3 * Math.cos(z * 0.11)
      + 3.6 * smooth(0.55, 0.9, Math.exp(-((x + 17) ** 2 + (z - 13) ** 2) / 90)) + 3.6 * smooth(0.55, 0.9, Math.exp(-((x - 17) ** 2 + (z + 13) ** 2) / 90)),
    col: { a: '#a8623a', b: '#c4803f', c: '#dba15a', sand: '#d9b27a', mud: '#7a4a32' }, fords: [0], caves: [[-28, 11, -28, -11]],
  },
  canyon: {
    name: 'Canyon', desc: 'Gorge infranchissable. On passe par l\'arche centrale, par deux ponts ou par une grotte.',
    river: x => Math.sin(x * 0.08) * 2, rw: 5, rd: 0, clear: 7, treeMax: 14, rockP: 0.5, fuel: 0.25, grass: 6,
    h: (x, z) => {
      const dr = Math.abs(z - Math.sin(x * 0.08) * 2), base = 1.6 + 0.3 * Math.sin(x * 0.15) + 0.3 * Math.cos(z * 0.14);
      const arch = smooth(8.5, 6, Math.abs(x));
      return lerp(lerp(-2.6, base, smooth(3.4, 4.6, dr)), base, arch);
    },
    col: { a: '#8a5a3a', b: '#b8814e', c: '#7fae48', sand: '#b8814e', mud: '#5d3b2a' }, bridges: [-18, 18], caves: [[27, 12, -27, -12]],
  },
};
let MAPCFG = MAPS.vallee, currentMap = 'vallee';
const riverZ = x => MAPCFG.river ? MAPCFG.river(x) : 0;

// Carte générée : relief, rivière, ponts et grottes tirés d'une graine.
function randomMap(seed) {
  const r = makeRng(seed), R = (a, b) => a + r() * (b - a);
  const a1 = R(1, 5), f1 = R(0.04, 0.14), p1 = R(0, 6), hills = [];
  for (let i = 0, n = 2 + Math.floor(r() * 5); i < n; i++) hills.push([R(-30, 30), (r() < 0.5 ? -1 : 1) * R(12, 30), R(1.5, 4), R(40, 130)]);
  const f2 = R(0.08, 0.2), f3 = R(0.08, 0.2), am = R(0.2, 0.7), wet = r() < 0.82, dry = r() < 0.35;
  const bridges = [], fords = [], caves = [];
  [-17, 0, 17].forEach(x => { const k = r(); if (k < 0.35) bridges.push(x + R(-3, 3)); else if (k < 0.75) fords.push(x + R(-3, 3)); });
  if (r() < 0.4) { const x = R(18, 30) * (r() < 0.5 ? -1 : 1); caves.push([x, 12, r() < 0.5 ? x : -x, -12]); }
  return {
    name: 'Carte n° ' + seed, desc: 'Carte générée à partir du numéro ' + seed + '. Le même numéro redonne la même carte.', seed,
    river: x => Math.sin(x * f1 + p1) * a1, rw: wet ? R(2.8, 7) : 1, rd: wet ? R(2, 2.6) : 0, clear: wet ? 5 : 0,
    treeMax: Math.floor(R(8, 38)), rockP: dry ? 0.6 : 0.15, fuel: dry ? 0.3 : 0.5, grass: Math.floor(R(4, 14)),
    h: (x, z) => am * Math.sin(x * f2) + am * Math.cos(z * f3) + hills.reduce((s, q) => s + q[2] * smooth(0.4, 0.9, Math.exp(-((x - q[0]) ** 2 + (z - q[1]) ** 2) / q[3])), 0),
    col: dry ? MAPS.badlands.col : COL_VERTE, bridges: wet ? bridges : [], fords, caves,
  };
}

const gi = (ix, iz) => iz * GN + ix;
function groundY(x, z) {
  const fx = clamp(x + MAP, 0, GN - 1.001), fz = clamp(z + MAP, 0, GN - 1.001);
  const ix = fx | 0, iz = fz | 0, u = fx - ix, v = fz - iz, i = iz * GN + ix;
  return (H[i] * (1 - u) + H[i + 1] * u) * (1 - v) + (H[i + GN] * (1 - u) + H[i + GN + 1] * u) * v;
}
// Ponts : tablier plat posé au-dessus de l'eau, orienté nord-sud.
let bridges = [], caves = [];
function bridgeAt(x, z) { for (const b of bridges) if (Math.abs(x - b.x) < 1.9 && z > b.z0 && z < b.z1) return b; return null; }
function floorY(x, z) {
  const g = groundY(x, z), b = bridges.length ? bridgeAt(x, z) : null;
  return b ? Math.max(g, b.y) : g;
}
const inWaterAt = (x, z) => groundY(x, z) < WATER_Y && !bridgeAt(x, z);

let groundMesh, waterMesh;
function solGeo() {
  const geo = new THREE.PlaneGeometry(MAP * 2, MAP * 2, GN - 1, GN - 1);
  geo.rotateX(-Math.PI / 2);
  geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(GN * GN * 3), 3));
  return geo;
}
{
  groundMesh = new THREE.Mesh(solGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(MAP * 2, MAP * 2), new THREE.MeshLambertMaterial({ color: 0x3b6d8f }));
  water.rotation.x = -Math.PI / 2; water.position.y = WATER_Y; water.receiveShadow = true;
  scene.add(water); waterMesh = water;
}
function paintTerrain() {
  const geo = groundMesh.geometry, pos = geo.attributes.position, col = geo.attributes.color, k = MAPCFG.col || COL_VERTE;
  const C = {}; for (const n in k) C[n] = new THREE.Color(k[n]);
  C.a.lerp(C.b, 0.55); C.c.lerp(C.b, 0.6); // sol calme : les unités doivent ressortir
  const rock = new THREE.Color('#6b5a3e'), ash = new THREE.Color('#3b2a22');
  for (let iz = 0; iz < GN; iz++) for (let ix = 0; ix < GN; ix++) {
    const i = gi(ix, iz), x = ix - MAP, z = iz - MAP, y = H[i];
    pos.setY(i, y);
    const n = Math.sin(x * 0.7) * Math.cos(z * 0.6) + Math.sin(x * 0.23 + z * 0.31);
    let c = n > 0.6 ? C.c : n > -0.4 ? C.b : C.a;
    if (y < (MAPCFG.plage ? 0.5 + n * 0.12 : -0.2)) c = C.sand;
    if (y < -0.9) c = C.mud;
    const s = Math.abs(H[gi(Math.min(GN - 1, ix + 1), iz)] - H[gi(Math.max(0, ix - 1), iz)]) + Math.abs(H[gi(ix, Math.min(GN - 1, iz + 1))] - H[gi(ix, Math.max(0, iz - 1))]);
    if (s > 2.4) c = rock;
    if (MAPCFG.strate && s > 1.1 && y > -0.2) c = MAPCFG.strate(x, y, z); // chasse : les couches se voient sur les versants
    if (burnt[nav(x, z)]) c = ash;
    col.setXYZ(i, c.r, c.g, c.b);
  }
  pos.needsUpdate = col.needsUpdate = true;
  geo.computeVertexNormals(); geo.computeBoundingSphere();
}

// ================= Grille de navigation (cases de 2 m) =================
let NN = MAP, NC = NN * NN;
const nav = (x, z) => clamp((z + MAP) >> 1, 0, NN - 1) * NN + clamp((x + MAP) >> 1, 0, NN - 1);
const navX = c => (c % NN) * 2 - MAP + 1, navZ = c => ((c / NN) | 0) * 2 - MAP + 1;
let nBlock = new Uint8Array(NC), nWater = new Uint8Array(NC), nTree = new Uint8Array(NC), nDist = new Uint8Array(NC);
let fire = new Float32Array(NC), burnt = new Uint8Array(NC), fuel = new Float32Array(NC);
let fireCount = 0, deepCells = 0;
function buildNav() {
  deepCells = 0;
  const q = [];
  for (let c = 0; c < NC; c++) {
    const x = navX(c), z = navZ(c), b = bridgeAt(x, z);
    let lo = 9, hi = -9;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) { const y = groundY(x + dx, z + dz); if (y < lo) lo = y; if (y > hi) hi = y; }
    nBlock[c] = !b && hi - lo > 2.3 ? 1 : 0;
    nWater[c] = !b && groundY(x, z) < WATER_Y ? 1 : 0;
    nTree[c] = 0; nDist[c] = 255;
    if (groundY(x, z) < WATER_Y - 0.3) { nDist[c] = 0; q.push(c); deepCells++; }
  }
  for (const t of trees) nTree[nav(t.x, t.z)] = 1;
  // distance (en cases) à l'eau profonde : sert aux unités aquatiques
  for (let k = 0; k < q.length; k++) {
    const c = q[k], cx = c % NN;
    for (const d of [cx > 0 ? -1 : 0, cx < NN - 1 ? 1 : 0, -NN, NN]) { const n = c + d; if (d && n >= 0 && n < NC && nDist[n] > nDist[c] + 1) { nDist[n] = nDist[c] + 1; q.push(n); } }
  }
}
// kind : 'sol' (grandes unités), 'petit' (peut prendre les grottes), 'nage', 'eau' (ne quitte pas l'eau)
function cellCost(c, kind) {
  if (kind === 'eau') return nDist[c] === 0 ? 1 : -1;
  if (nBlock[c]) return -1;
  return 1 + (nWater[c] && kind !== 'nage' ? 2.2 : 0) + (nTree[c] ? 0.8 : 0) + (fire[c] > 0 ? 7 : 0);
}
function lineClear(x0, z0, x1, z1, kind) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 1.2);
  for (let i = 1; i <= n; i++) {
    const c = nav(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n);
    if (kind === 'eau') { if (nDist[c] !== 0) return false; continue; }
    if (nBlock[c] || fire[c] > 0 || (nWater[c] && kind !== 'nage')) return false;
  }
  return true;
}
let aG = new Float32Array(NC), aFrom = new Int16Array(NC), aSeen = new Uint8Array(NC);
function tailleMonde(n) { // n pair ; refait toutes les grilles à la nouvelle taille
  if (n === MAP) return; MAP = NN = n; GN = n * 2 + 1; NC = NN * NN; H = new Float32Array(GN * GN);
  nBlock = new Uint8Array(NC); nWater = new Uint8Array(NC); nTree = new Uint8Array(NC); nDist = new Uint8Array(NC); fire = new Float32Array(NC); burnt = new Uint8Array(NC); fuel = new Float32Array(NC);
  aG = new Float32Array(NC); aFrom = new Int16Array(NC); aSeen = new Uint8Array(NC);
  groundMesh.geometry.dispose(); groundMesh.geometry = solGeo(); waterMesh.scale.setScalar(n / 46);
}
function findPath(x0, z0, x1, z1, kind) {
  aG.fill(1e9); aSeen.fill(0);
  const s = nav(x0, z0), goal = nav(x1, z1), gx = goal % NN, gz = (goal / NN) | 0;
  const hs = c => { const dx = Math.abs(c % NN - gx), dz = Math.abs(((c / NN) | 0) - gz); return dx + dz - 0.58 * Math.min(dx, dz); };
  const heap = [[hs(s), s]]; aG[s] = 0; aFrom[s] = -1;
  let best = s, bh = hs(s);
  const push = (f, c) => { let i = heap.push([f, c]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[i][0] <= heap[a][0]) break; [heap[a], heap[i]] = [heap[i], heap[a]]; i = a; } } return t; };
  const relax = (c, n, w) => { const g = aG[c] + w; if (g < aG[n]) { aG[n] = g; aFrom[n] = c; push(g + hs(n), n); } };
  while (heap.length) {
    const c = pop()[1];
    if (aSeen[c]) continue; aSeen[c] = 1;
    const h = hs(c); if (h < bh) { bh = h; best = c; }
    if (c === goal) break;
    const cx = c % NN, cz = (c / NN) | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= NN || nz >= NN) continue;
      const n = nz * NN + nx, w = cellCost(n, kind); if (w < 0 || aSeen[n]) continue;
      if (dx && dz && (cellCost(cz * NN + nx, kind) < 0 || cellCost(nz * NN + cx, kind) < 0)) continue;
      relax(c, n, w * (dx && dz ? 1.42 : 1));
    }
    if (kind === 'petit') for (const v of caves) { if (c === v.ca) relax(c, v.cb, 5); else if (c === v.cb) relax(c, v.ca, 5); }
  }
  const cells = []; for (let c = best; c !== -1; c = aFrom[c]) cells.push(c);
  cells.reverse();
  const out = []; let px = x0, pz = z0, i = 1;
  while (i < cells.length) {
    const a = cells[i - 1], b = cells[i];
    if (Math.abs(a % NN - b % NN) > 1 || Math.abs(((a / NN) | 0) - ((b / NN) | 0)) > 1) { out.push({ x: navX(b), z: navZ(b), cave: true }); px = navX(b); pz = navZ(b); i++; continue; }
    let j = i;
    while (j + 1 < cells.length && j - i < 14 && Math.abs(cells[j + 1] % NN - cells[j] % NN) <= 1 && Math.abs(((cells[j + 1] / NN) | 0) - ((cells[j] / NN) | 0)) <= 1 && lineClear(px, pz, navX(cells[j + 1]), navZ(cells[j + 1]), kind)) j++;
    px = navX(cells[j]); pz = navZ(cells[j]); out.push({ x: px, z: pz }); i = j + 1;
  }
  if (best === goal && out.length && !out[out.length - 1].cave) { out[out.length - 1] = { x: x1, z: z1 }; }
  return out;
}

// ================= Décor : arbres, rochers, hautes herbes, ponts, grottes =================
const trees = [], scenery = [], rocks = [], grass = [];
const treeGeo = []; // quatre modèles d'arbres fusionnés, partagés par tous
const flatMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function mergeMeshes(list) { // fusionne des meshes (déjà placés) en une géométrie à couleurs par sommet
  const P = [], C = [], E = [], ec = list.some(m => m.material.userData.ec); const v = new THREE.Vector3();
  for (const m of list) {
    m.updateMatrix();
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, c = m.material.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); if (ec) E.push(m.material.userData.ec ? 1 : 0); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  if (ec) g.setAttribute('ec', new THREE.Uint8BufferAttribute(E, 1)); // là où il y a des écailles
  g.computeVertexNormals(); return g;
}
function couronne(r, h, n, creux = 0.7) { // un étage de conifère : branches en étoile, pointes qui retombent, dessous fermé
  const P = [], v = (j, d = 1) => { const a = j / n * 6.2832, b = j % 2 ? creux : 1; return [Math.cos(a) * r * b * d, -h / 2 + (j % 2 ? h * 0.13 : -h * 0.05), Math.sin(a) * r * b * d]; };
  for (let j = 0; j < n; j++) { const a = v(j), b = v(j + 1); P.push(0, h / 2, 0, ...b, ...a, 0, -h * 0.22, 0, ...a, ...b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
}
for (let k = 0; k < 4; k++) {
  const s = 0.8 + k * 0.2, L = [];
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.6, 5), lambert(0x5d3b2a)); trunk.position.y = 0.8; L.push(trunk);
  [[2.25, 2.0, 1.95], [1.8, 1.7, 2.8], [1.3, 1.4, 3.6], [0.75, 1.2, 4.3]].forEach(([r, h, y], i) => { const c = new THREE.Mesh(couronne(r * s, h * s, 10), lambert((i + k) % 2 ? 0x2f4a26 : 0x3e6b2f)); c.position.y = y * s; c.rotation.y = i + k; L.push(c); });
  treeGeo.push(mergeMeshes(L));
}
const rockGeo = mergeMeshes([new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), lambert(0x6e6e78))]);
const tuftGeo = mergeMeshes([0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 3, 1, true), lambert(i % 2 ? 0xa8cc62 : 0x7fae48)); m.position.set(Math.cos(i * 2.5) * 0.4, 0.6, Math.sin(i * 2.5) * 0.4); m.rotation.z = Math.cos(i) * 0.3; return m; }));
function addTree(x, z, k = Math.floor(rnd(4))) {
  const m = shadowed(new THREE.Mesh(treeGeo[k], flatMat));
  m.position.set(x, groundY(x, z), z); m.rotation.y = rnd(6);
  scene.add(m); scenery.push(m); trees.push({ x, z, r: 0.8, m, k });
}
function addRock(x, z, r = rnd(0.7, 1.6)) {
  const m = shadowed(new THREE.Mesh(rockGeo, flatMat));
  m.scale.setScalar(r); m.position.set(x, groundY(x, z) + 0.2, z); m.rotation.set(rnd(), rnd(), rnd());
  scene.add(m); scenery.push(m); rocks.push({ x, z, r, m });
}
function addGrass(x, z, r = rnd(2.4, 4)) {
  const n = Math.floor(r * r * 2.2), im = new THREE.InstancedMesh(tuftGeo, flatMat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const a = rnd(6.28), d = Math.sqrt(rnd()) * r, gx = x + Math.cos(a) * d, gz = z + Math.sin(a) * d; M.compose(p.set(gx, groundY(gx, gz), gz), q.setFromAxisAngle(up, rnd(6)), s.setScalar(rnd(0.7, 1.15))); im.setMatrixAt(i, M); }
  im.receiveShadow = true; scene.add(im); scenery.push(im); grass.push({ x, z, r, m: im });
}
const inGrass = (x, z) => { for (const g of grass) if ((g.x - x) ** 2 + (g.z - z) ** 2 < g.r * g.r) return true; return false; };
function addBridge(x) {
  // cherche les deux berges autour de la rivière
  let z0 = riverZ(x), z1 = z0; const top = MAPCFG.h ? 0 : 0.2;
  while (z0 > -24 && groundY(x, z0) < WATER_Y + 0.55) z0 -= 0.5;
  while (z1 < 24 && groundY(x, z1) < WATER_Y + 0.55) z1 += 0.5;
  if (z1 - z0 < 1.5) return;
  const y0 = groundY(x, z0 - 1.5), y1 = groundY(x, z1 + 1.5), y = Math.max(y0, y1, WATER_Y + 0.6) + 0.12;
  const b = { x, z0: z0 - 1.6, z1: z1 + 1.6, y }; bridges.push(b);
  const L = b.z1 - b.z0, wood = lambert(0x8a5a3a), dark = lambert(0x5d3b2a), list = [];
  for (let i = 0; i < L; i += 0.8) { const m = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 0.7), (i / 0.8 | 0) % 2 ? wood : dark); m.position.set(0, 0, i - L / 2 + 0.4); list.push(m); }
  [-1.9, 1.9].forEach(px => { for (let i = 0; i <= L; i += L / 4) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.2), dark); m.position.set(px, -0.6, i - L / 2); list.push(m); } const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, L), wood); r.position.set(px, 0.8, 0); list.push(r); });
  const g = shadowed(new THREE.Mesh(mergeMeshes(list), flatMat)); g.position.set(x, y - 0.1, (b.z0 + b.z1) / 2); scene.add(g); scenery.push(g);
}
function addCave(a) {
  const mk = (x, z, dir) => {
    const L = [[1.6, -1.5, 0.9], [1.6, 1.5, 0.9], [1.7, 0, 2.3], [1.4, -1.2, 2.1], [1.4, 1.2, 2.1]].map(([s, px, py]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s * 0.72, 0), lambert(0x6e6e78)); m.position.set(px, py, -0.6); return m; });
    const hole = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2, 0.4), lambert(0x1a1c2c)); hole.position.set(0, 1, 0.25); L.push(hole);
    const g = shadowed(new THREE.Mesh(mergeMeshes(L), flatMat)); g.position.set(x, groundY(x, z), z + dir * 1.6); g.rotation.y = dir > 0 ? Math.PI : 0; scene.add(g); scenery.push(g);
  };
  mk(a[0], a[1], Math.sign(a[1])); mk(a[2], a[3], Math.sign(a[3]));
  caves.push({ ax: a[0], az: a[1], bx: a[2], bz: a[3], ca: nav(a[0], a[1]), cb: nav(a[2], a[3]) });
}
function clearScenery() {
  scenery.forEach(m => { scene.remove(m); if (m.isInstancedMesh) m.dispose(); });
  scenery.length = trees.length = rocks.length = grass.length = 0; bridges = []; caves = [];
}
function buildMap(cfg) {
  MAPCFG = cfg; clearScenery(); tailleMonde(cfg.taille || 46);
  fire.fill(0); burnt.fill(0); fireCount = 0;
  const ce = cfg.data;
  for (let iz = 0; iz < GN; iz++) for (let ix = 0; ix < GN; ix++) {
    const x = ix - MAP, z = iz - MAP; let h;
    if (ce) h = ce.H[gi(ix, iz)];
    else {
      h = cfg.h(x, z);
      const dr = Math.abs(z - cfg.river(x));
      if (dr < cfg.rw && cfg.rd) h -= cfg.rd * Math.pow(1 - dr / cfg.rw, 0.8);
      for (const f of cfg.fords || []) { const k = smooth(4.2, 2.6, Math.abs(x - f)); if (k > 0 && dr < cfg.rw + 2) h = Math.max(h, lerp(h, -0.5, k)); }
    }
    H[gi(ix, iz)] = h;
  }
  (ce ? ce.bridges : cfg.bridges || []).forEach(addBridge);
  (ce ? [] : cfg.caves || []).forEach(addCave);
  if (ce) {
    ce.trees.forEach(t => addTree(t[0], t[1])); ce.rocks.forEach(t => addRock(t[0], t[1])); ce.grass.forEach(t => addGrass(t[0], t[1], 3));
  } else {
    const R = cfg.seed ? makeRng(cfg.seed + 7) : Math.random, near = (x, z) => bridges.some(b => Math.abs(x - b.x) < 4 && z > b.z0 - 3 && z < b.z1 + 3) || caves.some(c => Math.hypot(x - c.ax, z - c.az) < 5 || Math.hypot(x - c.bx, z - c.bz) < 5);
    if (cfg.taille) semeGrand(cfg, near);
    else for (let i = 0; i < 260; i++) {
      const x = (R() - 0.5) * MAP * 1.9, z = (R() - 0.5) * MAP * 1.9;
      if (Math.abs(z - riverZ(x)) < cfg.clear || groundY(x, z) < WATER_Y + 0.35 || near(x, z)) continue;
      const inField = Math.abs(x) < 26 && Math.abs(z) < 27;
      if (inField && trees.some(t => Math.hypot(t.x - x, t.z - z) < 5)) continue;
      if (inField && trees.length >= cfg.treeMax && R() < 0.9) continue;
      if (R() >= cfg.rockP) addTree(x, z); else addRock(x, z);
    }
    for (let i = 0, n = 0; i < 200 && n < cfg.grass && !cfg.taille; i++) {
      const x = (R() - 0.5) * 60, z = (R() - 0.5) * 60;
      if (groundY(x, z) < WATER_Y + 0.7 || grass.some(g => Math.hypot(g.x - x, g.z - z) < 7) || near(x, z)) continue;
      addGrass(x, z); n++;
    }
  }
  buildNav(); buildFuel(); paintTerrain();
}
function oteArbre(t) { scene.remove(t.m); if (t.inst) { const { im, i } = t.inst; im.setMatrixAt(i, _m4.makeScale(0, 0, 0)); im.instanceMatrix.needsUpdate = true; t.inst = null; } }
function fellTree(t, dx, dz) { // un géant renverse l'arbre
  const i = trees.indexOf(t); if (i < 0) return;
  if (t.inst) { oteArbre(t); scene.add(t.m); } trees.splice(i, 1);
  const c = nav(t.x, t.z); nTree[c] = trees.some(o => nav(o.x, o.z) === c) ? 1 : 0;
  t.m.rotation.set(0, Math.atan2(dx, dz), 0); t.m.rotation.order = 'YXZ'; t.fall = 0;
  if (SIM) t.m.rotation.x = 1.45; else falling.push(t);
}
const falling = [];

// ================= Feu =================
const flameGeo = mergeMeshes([[0, 0.7, 0, 0.5, 1.6, 0xe8743b], [0.5, 0.45, 0.3, 0.32, 1, 0xffe08a], [-0.45, 0.4, -0.2, 0.35, 1, 0xc4452e]].map(([x, y, z, r, h, c]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), lambert(c)); m.position.set(x, y, z); return m; }));
const flames = new THREE.InstancedMesh(flameGeo, new THREE.MeshBasicMaterial({ vertexColors: true }), 260);
flames.count = 0; flames.frustumCulled = false; scene.add(flames);
function buildFuel() {
  for (let c = 0; c < NC; c++) fuel[c] = nWater[c] || groundY(navX(c), navZ(c)) < -0.3 ? 0 : MAPCFG.fuel === undefined ? 0.4 : MAPCFG.fuel;
  for (const t of trees) fuel[nav(t.x, t.z)] = 1.4;
  for (const g of grass) for (let dz = -g.r; dz <= g.r; dz += 2) for (let dx = -g.r; dx <= g.r; dx += 2) if (dx * dx + dz * dz <= g.r * g.r) fuel[nav(g.x + dx, g.z + dz)] = 1.6;
}
function ignite(x, z, force) {
  const c = nav(x, z);
  if (fire[c] > 0 || burnt[c] || fuel[c] <= 0 || (WX.id === 'pluie' && !force)) return false;
  fire[c] = 5 + fuel[c] * 4; fireCount++; return true;
}
let fireT = 0;
function stepFire(dt) {
  if (!fireCount) { flames.count = 0; return; }
  fireT -= dt; const spread = fireT <= 0; if (spread) fireT = 0.5;
  let n = 0, ash = false;
  for (let c = 0; c < NC; c++) {
    if (fire[c] <= 0) continue;
    fire[c] -= dt * (WX.id === 'pluie' ? 3 : 1);
    const x = navX(c), z = navZ(c);
    if (fire[c] <= 0) {
      fire[c] = 0; burnt[c] = 1; fireCount--; ash = true;
      for (let i = trees.length - 1; i >= 0; i--) if (nav(trees[i].x, trees[i].z) === c) { oteArbre(trees[i]); trees.splice(i, 1); nTree[c] = 0; }
      for (let i = grass.length - 1; i >= 0; i--) if (Math.hypot(grass[i].x - x, grass[i].z - z) < 1.5) { scene.remove(grass[i].m); grass.splice(i, 1); }
      continue;
    }
    if (spread && WX.id !== 'pluie') for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const w = 1 + (dx * wind.x + dz * wind.z) * 0.8, k = nav(x + dx * 2, z + dz * 2);
      if (Math.random() < 0.05 * fuel[k] * w) ignite(x + dx * 2, z + dz * 2);
    }
    if (!SIM && n < 260) { const s = 0.8 + Math.sin(performance.now() * 0.012 + c) * 0.25; _m4.makeScale(1, s, 1); _m4.setPosition(x, groundY(x, z), z); flames.setMatrixAt(n++, _m4); if (Math.random() < dt * 0.7) puff(x, groundY(x, z) + 1.5, z, 0x4a4a52, 1); }
  }
  flames.count = n; flames.instanceMatrix.needsUpdate = true;
  if (ash && !SIM) paintTerrain();
}
const _m4 = new THREE.Matrix4();

// ================= Météo et vent =================
const WEATHER = {
  clair: { id: 'clair', name: 'Temps clair', sight: 99, acc: 0, stealth: 1, smell: 1, hear: 1, desc: 'Aucun effet.' },
  nuit: { id: 'nuit', name: 'Nuit', sight: 15, acc: -0.05, stealth: 0.6, smell: 1, hear: 1.1, desc: 'On ne tire pas à plus de 15 m. Discrétion facilitée. Avantage aux dinosaures.' },
  pluie: { id: 'pluie', name: 'Pluie', sight: 24, acc: -0.08, stealth: 0.8, smell: 0.2, hear: 0.6, desc: 'Le feu s\'éteint, les bruits et les odeurs sont couverts, tirs moins précis. Léger avantage aux dinosaures.' },
  brouillard: { id: 'brouillard', name: 'Brouillard', sight: 12, acc: -0.03, stealth: 0.55, smell: 1.1, hear: 1, desc: 'On ne voit pas au delà de 12 m.' },
};
let WX = WEATHER.clair;
const wind = { x: 1, z: 0 };
const blancNuit = n => postMat.uniforms.blanc.value.set(lerp(1, 1.2, n), lerp(1, 0.98, n), lerp(1, 0.7, n)) && postMat.uniforms.gens.value.set(lerp(1.27, 1.54, n), lerp(1.05, 1.25, n), lerp(0.92, 0.9, n));
function setWeather(id) {
  postMat.uniforms.gain.value = id === 'nuit' ? 1.9 : 1.12;
  blancNuit(id === 'nuit' ? 1 : 0); WX = WEATHER[id] || WEATHER.clair;
  const night = id === 'nuit', dull = id === 'pluie' || id === 'brouillard';
  sun.intensity = night ? 1.7 : dull ? 1.3 : 2.4; sun.color.setHex(night ? 0x8fb0ff : 0xfff0d0);
  hemi.intensity = night ? 1.15 : dull ? 1.05 : 1.1; hemi.color.setHex(night ? 0x7f9fe8 : 0xcfe4ff);
  scene.background.setHex(night ? 0x1a1c2c : dull ? 0x6e6e78 : 0x2a4a6b);
  postMat.uniforms.fog.value = id === 'brouillard' ? 0.75 : 0;
}
function newWind() { const a = rnd(6.28); wind.x = Math.cos(a); wind.z = Math.sin(a); }
