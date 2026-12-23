// ================= Modèles des unités =================
// Formes simples assumées : en basse résolution, seule la silhouette compte.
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
  const body = M(0x5a6a3a), dark = M(0x2a2a30), glass = M(0x9ec8e0), gunm = M(0x1a1c2c), skin = M(0xe0b07a), hat = M(0x8f7d52);
  part(Box(1.5, 0.5, 2.8), body, 0, 0.75, 0, g);
  part(Box(1.5, 0.5, 1.0), body, 0, 1.15, 0.7, g);
  part(Box(1.3, 0.08, 0.5), glass, 0, 1.55, 0.2, g);
  part(Box(1.5, 0.35, 0.9), body, 0, 1.05, -0.9, g);
  [[-0.85, -0.95], [0.85, -0.95], [-0.85, 0.95], [0.85, 0.95]].forEach(([x, z]) => { const w = part(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 8), dark, x, 0.45, z, g); w.rotation.z = Math.PI / 2; });
  part(new THREE.SphereGeometry(0.2, 6, 4), skin, 0, 1.75, -0.6, g);
  part(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 8), hat, 0, 1.9, -0.6, g);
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

function buildHunter(opt) {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const vest = M(opt.vest), pants = M(0x4a4a52), skin = M(0xe0b07a), hat = M(opt.hat), gun = M(0x1a1c2c);
  const legs = [];
  [-0.14, 0.14].forEach(x => {
    const hip = new THREE.Group();
    hip.position.set(x, 0.9, 0);
    g.add(hip);
    part(Box(0.22, 0.9, 0.26), pants, 0, -0.45, 0, hip);
    legs.push(hip);
  });
  part(Box(0.62, 0.72, 0.38), vest, 0, 1.26, 0, g);
  part(Box(0.16, 0.55, 0.16), vest, -0.36, 1.25, 0.12, g);
  part(new THREE.SphereGeometry(0.21, 6, 4), skin, 0, 1.82, 0, g);
  part(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 8), hat, 0, 1.95, 0, g);
  part(new THREE.CylinderGeometry(0.19, 0.21, 0.17, 8), hat, 0, 2.04, 0, g);
  part(Box(opt.gunW, opt.gunW, opt.gunLen), gun, 0.2, 1.32, opt.gunLen / 2 - 0.1, g);
  if (opt.pack) part(Box(0.42, 0.62, 0.26), M(opt.pack), 0, 1.3, -0.3, g);
  g.userData = { legs, mats, muzzle: new THREE.Vector3(0.2, 1.32, opt.gunLen - 0.1), chest: 1.3 };
  return g;
}

function buildRaptor() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(0xb8814e), dark = M(0x5d3b2a), belly = M(0xe0b07a);
  const body = part(new THREE.SphereGeometry(1, 7, 5), skin, 0, 1.25, 0, g);
  body.scale.set(0.42, 0.48, 0.95);
  const stripe = part(Box(0.3, 0.12, 1.4), dark, 0, 1.68, -0.05, g);
  const neck = part(Box(0.28, 0.7, 0.3), skin, 0, 1.75, 0.75, g);
  neck.rotation.x = 0.5;
  part(Box(0.32, 0.3, 0.72), skin, 0, 2.08, 1.15, g);
  part(Box(0.24, 0.1, 0.55), belly, 0, 1.9, 1.2, g);
  const tail = part(new THREE.ConeGeometry(0.3, 2.3, 5), skin, 0, 1.35, -1.85, g);
  tail.rotation.x = -Math.PI / 2;
  const legs = [];
  [-0.24, 0.24].forEach(x => {
    const hip = new THREE.Group();
    hip.position.set(x, 1.15, -0.1);
    g.add(hip);
    const thigh = part(Box(0.24, 0.65, 0.32), skin, 0, -0.28, 0.08, hip);
    thigh.rotation.x = -0.35;
    const shin = part(Box(0.14, 0.62, 0.14), dark, 0, -0.78, -0.02, hip);
    shin.rotation.x = 0.3;
    part(Box(0.18, 0.08, 0.36), dark, 0, -1.1, 0.12, hip);
    legs.push(hip);
  });
  g.userData = { legs, mats, chest: 1.3 };
  return g;
}

function buildTriceratops() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(0x6b5a3e), light = M(0x8f7d52), frill = M(0x8e2c25), horn = M(0xf4e8c1);
  const body = part(new THREE.SphereGeometry(1, 8, 6), skin, 0, 1.75, 0, g);
  body.scale.set(1.15, 1.0, 1.8);
  const head = new THREE.Group();
  head.position.set(0, 1.55, 2.0);
  g.add(head);
  part(Box(0.9, 0.75, 1.0), light, 0, 0, 0.3, head);
  const fr = part(new THREE.CylinderGeometry(1.05, 1.05, 0.16, 8), frill, 0, 0.55, -0.15, head);
  fr.rotation.x = Math.PI / 2 - 0.35;
  [-0.3, 0.3].forEach(x => {
    const h = part(new THREE.ConeGeometry(0.1, 0.95, 5), horn, x, 0.5, 0.75, head);
    h.rotation.x = Math.PI / 2 - 0.6;
  });
  const nose = part(new THREE.ConeGeometry(0.09, 0.4, 5), horn, 0, 0.15, 0.95, head);
  nose.rotation.x = Math.PI / 2 - 0.9;
  const tail = part(new THREE.ConeGeometry(0.45, 1.8, 6), skin, 0, 1.6, -2.4, g);
  tail.rotation.x = -Math.PI / 2;
  const legs = [];
  [[-0.7, 1.0], [0.7, 1.0], [-0.7, -0.9], [0.7, -0.9]].forEach(([x, z]) => {
    const hip = new THREE.Group();
    hip.position.set(x, 1.2, z);
    g.add(hip);
    part(new THREE.CylinderGeometry(0.28, 0.24, 1.2, 6), skin, 0, -0.6, 0, hip);
    legs.push(hip);
  });
  g.userData = { legs, mats, chest: 1.8, quad: true };
  return g;
}

function buildTrex() {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(0x5d3b2a), light = M(0x8a5a3a), belly = M(0xb8814e), tooth = M(0xf4e8c1);
  const body = part(new THREE.SphereGeometry(1, 8, 6), skin, 0, 3.1, 0, g);
  body.scale.set(1.25, 1.35, 2.2);
  body.rotation.x = 0.12;
  part(Box(1.1, 0.5, 2.4), belly, 0, 2.3, 0.3, g);
  const neck = part(Box(0.9, 1.3, 1.0), skin, 0, 3.9, 1.9, g);
  neck.rotation.x = 0.5;
  const head = new THREE.Group();
  head.position.set(0, 4.4, 2.7);
  g.add(head);
  part(Box(1.0, 0.95, 1.9), light, 0, 0, 0.55, head);
  part(Box(0.85, 0.35, 1.6), skin, 0, -0.6, 0.45, head);
  for (let i = 0; i < 5; i++) {
    [-0.38, 0.38].forEach(x => part(new THREE.ConeGeometry(0.06, 0.25, 4), tooth, x, -0.42, 0.0 + i * 0.32, head).rotation.x = Math.PI);
  }
  [-0.6, 0.6].forEach(x => {
    const arm = part(Box(0.14, 0.5, 0.14), light, x, 2.7, 1.5, g);
    arm.rotation.x = 0.8;
  });
  const tail = part(new THREE.ConeGeometry(0.95, 5.2, 7), skin, 0, 3.2, -3.9, g);
  tail.rotation.x = -Math.PI / 2 - 0.08;
  const legs = [];
  [-0.75, 0.75].forEach(x => {
    const hip = new THREE.Group();
    hip.position.set(x, 2.8, -0.3);
    g.add(hip);
    const thigh = part(Box(0.7, 1.5, 1.0), skin, 0, -0.6, 0.2, hip);
    thigh.rotation.x = -0.3;
    const shin = part(Box(0.4, 1.3, 0.45), light, 0, -1.8, -0.15, hip);
    shin.rotation.x = 0.25;
    part(Box(0.6, 0.2, 0.9), light, 0, -2.7, 0.2, hip);
    legs.push(hip);
  });
  g.userData = { legs, mats, chest: 3.2, head };
  return g;
}

// ================= Constructeurs paramétriques =================
// En pixel art basse résolution seule la silhouette compte : quatre
// gabarits (bipède, quadrupède, volant, serpent) + des options
// distinctives suffisent à rendre chaque espèce reconnaissable.
const Sph = r => new THREE.SphereGeometry(r, 7, 5);
const Cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);

function buildBiped(o) {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(o.skin), dark = M(o.dark), belly = M(o.belly), acc = M(o.acc);
  const lh = o.legH, bw = o.bw, bh = o.bh, bl = o.bl;
  const by = lh + 0.15;
  const body = part(Sph(1), skin, 0, by, 0, g);
  body.scale.set(bw, bh, bl);
  part(Box(bw * 0.9, 0.08, bl * 1.5), dark, 0, by + bh * 0.85, -bl * 0.1, g);
  // cou : direction avant-haut, la tête se pose à son extrémité
  const a = o.neckAng, nl = o.nl;
  const base = new THREE.Vector3(0, by + bh * 0.5, bl * 0.7);
  const dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
  const neck = part(Box(o.nw || 0.3, nl, o.nw || 0.3), skin, 0, 0, 0, g);
  neck.position.copy(base).addScaledVector(dir, nl / 2);
  neck.rotation.x = a;
  const top = base.clone().addScaledVector(dir, nl);
  const hy = top.y, hz = top.z + o.hl * 0.35;
  const head = new THREE.Group();
  head.position.set(0, hy, hz);
  g.add(head);
  part(Box(o.hw, o.hh, o.hl), skin, 0, 0, 0, head);
  part(Box(o.hw * 0.8, o.hh * 0.4, o.hl * 0.92), belly, 0, -o.hh * 0.45, 0.03, head);
  if (o.teeth) for (let i = 0; i < 4; i++) [-1, 1].forEach(x => part(Cone(0.04, 0.17, 4), M(0xf4e8c1), x * o.hw * 0.36, -o.hh * 0.72, o.hl * (0.12 + i * 0.2) - o.hl * 0.2, head).rotation.x = Math.PI);
  if (o.horns) [-1, 1].forEach(x => part(Cone(0.07, 0.34, 4), acc, x * o.hw * 0.42, o.hh * 0.6, o.hl * 0.1, head));
  if (o.crests2) [-1, 1].forEach(x => part(Box(0.05, o.hh * 1.5, o.hl * 0.85), acc, x * o.hw * 0.28, o.hh * 0.9, -o.hl * 0.02, head));
  if (o.dome) part(Sph(o.hh * 0.85), acc, 0, o.hh * 0.6, o.hl * 0.05, head);
  if (o.crest) {
    const c = part(Box(0.08, o.hh * 2.0, o.hl * 0.7), acc, 0, o.hh * 0.9, -o.hl * 0.25, head);
    c.rotation.x = -0.25;
  }
  if (o.beak) part(Cone(o.hh * 0.45, o.hl * 0.45, 4), M(0xf2c14e), 0, -o.hh * 0.1, o.hl * 0.55, head).rotation.x = Math.PI / 2;
  // queue
  const tail = part(Cone(o.tr, o.tl, 5), skin, 0, by + 0.05, -(bl * 0.85 + o.tl * 0.5), g);
  tail.rotation.x = -Math.PI / 2;
  if (o.sail) {
    for (let i = 0; i < 8; i++) {
      const k = i / 7, h = 0.35 + Math.sin(k * Math.PI) * o.sail;
      part(Box(0.07, h, 0.3), acc, 0, by + bh * 0.8 + h / 2, bl * 0.65 - k * bl * 1.5, g);
    }
  }
  if (o.stripes) for (let i = 0; i < 3; i++) part(Box(bw * 1.55, 0.09, 0.12), acc, 0, by + bh * 0.55, -bl * 0.35 + i * 0.4, g);
  if (o.arms !== false) [-1, 1].forEach(x => {
    const arm = part(Box(0.1, 0.4, 0.1), dark, x * bw * 0.75, by - 0.05, bl * 0.55, g);
    arm.rotation.x = 0.7;
    if (o.thumb) part(Cone(0.05, 0.22, 4), acc, x * bw * 0.78, by - 0.28, bl * 0.72, g).rotation.x = Math.PI / 2;
  });
  const legs = [];
  [-1, 1].forEach(x => {
    const hip = new THREE.Group();
    hip.position.set(x * bw * 0.55, lh, -0.05);
    g.add(hip);
    const thigh = part(Box(0.24 * o.lw, lh * 0.52, 0.32 * o.lw), skin, 0, -lh * 0.24, 0.07, hip);
    thigh.rotation.x = -0.35;
    const shin = part(Box(0.14 * o.lw, lh * 0.55, 0.14 * o.lw), dark, 0, -lh * 0.72, -0.02, hip);
    shin.rotation.x = 0.3;
    part(Box(0.18 * o.lw, 0.08, 0.36 * o.lw), dark, 0, -lh * 0.98, 0.1, hip);
    legs.push(hip);
  });
  g.userData = { legs, mats, chest: lh + bh, muzzle: new THREE.Vector3(0, hy, hz + o.hl * 0.5) };
  return g;
}

function buildQuad(o) {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(o.skin), dark = M(o.dark), belly = M(o.belly), acc = M(o.acc);
  const lh = o.legH, bw = o.bw, bh = o.bh, bl = o.bl;
  const by = lh + bh * 0.55;
  const body = part(Sph(1), skin, 0, by, 0, g);
  body.scale.set(bw, bh, bl);
  part(Box(bw * 1.4, 0.18, bl * 1.4), belly, 0, by - bh * 0.55, 0, g);
  // cou + tête
  const nl = o.nl || 0.5, a = o.neckAng === undefined ? 0.9 : o.neckAng;
  const base = new THREE.Vector3(0, by + bh * 0.2, bl * 0.8);
  const dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
  const neck = part(Box(o.nw || 0.6, nl, o.nw || 0.6), skin, 0, 0, 0, g);
  neck.position.copy(base).addScaledVector(dir, nl / 2);
  neck.rotation.x = a;
  const top = base.clone().addScaledVector(dir, nl);
  const head = new THREE.Group();
  head.position.set(0, top.y - 0.05, top.z + o.hl * 0.3);
  g.add(head);
  part(Box(o.hw, o.hh, o.hl), dark, 0, 0, 0, head);
  if (o.duckbill) part(Box(o.hw * 1.15, o.hh * 0.45, o.hl * 0.5), dark, 0, -o.hh * 0.15, o.hl * 0.55, head);
  if (o.crest) { const c = part(Box(0.14, 0.14, 1.3), acc, 0, o.hh * 0.6, -o.hl * 0.6, head); c.rotation.x = -0.5; }
  const tail = part(Cone(o.tr, o.tl, 5), skin, 0, by - 0.05, -(bl * 0.85 + o.tl * 0.5), g);
  tail.rotation.x = -Math.PI / 2;
  if (o.plates) {
    for (let i = 0; i < 7; i++) {
      const k = i / 6, h = 0.6 + Math.sin(k * Math.PI) * 0.9;
      const pl = part(Cone(0.42, h, 4), acc, (i % 2 ? 0.12 : -0.12), by + bh * 0.85 + h * 0.4, bl * 0.65 - k * bl * 1.3, g);
      pl.rotation.y = Math.PI / 4;
    }
    [-1, 1].forEach(x => [0, 1].forEach(j => part(Cone(0.09, 0.8, 4), M(0xf4e8c1), x * 0.28, by + 0.1 + j * 0.15, -(bl * 0.9 + 1.0 + j * 0.5), g).rotation.x = -Math.PI / 2 - 0.4));
  }
  if (o.armor) {
    for (let i = 0; i < 5; i++) part(Box(bw * 1.7, 0.2, 0.55), acc, 0, by + bh * 0.88, bl * 0.6 - i * bl * 0.32, g);
    [-1, 1].forEach(x => { for (let i = 0; i < 4; i++) part(Cone(0.12, 0.5, 4), acc, x * bw * 1.05, by + bh * 0.3, bl * 0.5 - i * bl * 0.3, g).rotation.z = -x * 1.3; });
    part(Sph(0.55), M(0x6e6e78), 0, by - 0.05, -(bl * 0.85 + o.tl * 0.95), g);
  }
  const legs = [];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, z]) => {
    const hip = new THREE.Group();
    hip.position.set(x * bw * 0.62, lh, z * bl * 0.55);
    g.add(hip);
    part(new THREE.CylinderGeometry(0.26 * o.lw, 0.22 * o.lw, lh, 6), skin, 0, -lh / 2, 0, hip);
    legs.push(hip);
  });
  g.userData = { legs, mats, chest: lh + bh, quad: true, muzzle: new THREE.Vector3(0, head.position.y, head.position.z + o.hl * 0.5) };
  return g;
}

function buildFlyer(o) {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(o.skin), dark = M(o.dark), wing = M(o.wing), acc = M(o.acc);
  const s = o.s;
  const body = part(Sph(1), skin, 0, 0, 0, g);
  body.scale.set(0.38 * s, 0.32 * s, 0.75 * s);
  const nl = o.nl * s, hl = o.hl * s;
  const neck = part(Box(0.15 * s, nl, 0.15 * s), skin, 0, 0.1 * s, 0.7 * s + nl * 0.3, g);
  neck.rotation.x = 1.0;
  const head = new THREE.Group();
  head.position.set(0, 0.25 * s + nl * 0.45, 0.75 * s + nl * 0.65);
  g.add(head);
  part(Box(0.2 * s, 0.2 * s, 0.3 * s), skin, 0, 0, 0, head);
  part(Cone(0.075 * s, hl, 4), acc, 0, -0.02 * s, 0.15 * s + hl * 0.5, head).rotation.x = Math.PI / 2;
  if (o.crest) { const c = part(Box(0.06 * s, 0.4 * s * o.crest, 0.5 * s * o.crest), dark, 0, 0.12 * s, -0.25 * s * o.crest, head); c.rotation.x = -0.3; }
  const tail = part(o.longTail ? Box(0.08 * s, 0.05 * s, 1.2 * s) : Cone(0.1 * s, 0.6 * s, 4), skin, 0, 0, -0.75 * s - (o.longTail ? 0.6 : 0.3) * s, g);
  if (!o.longTail) tail.rotation.x = -Math.PI / 2;
  const wings = [];
  const addWing = (x, z, len, chord) => {
    const w = new THREE.Group();
    w.position.set(x, 0.12 * s, z);
    g.add(w);
    const side = Math.sign(x);
    part(Box(len, 0.05 * s, chord), wing, side * len / 2, 0, -chord * 0.2, w);
    part(Box(len, 0.08 * s, 0.1 * s), dark, side * len / 2, 0.02 * s, chord * 0.2, w);
    wings.push({ g: w, side });
  };
  [-1, 1].forEach(x => addWing(x * 0.3 * s, 0.15 * s, 2.0 * s * o.span, 0.85 * s));
  if (o.fourWings) [-1, 1].forEach(x => addWing(x * 0.25 * s, -0.5 * s, 1.5 * s * o.span, 0.7 * s));
  [-1, 1].forEach(x => part(Box(0.07 * s, 0.35 * s, 0.07 * s), dark, x * 0.15 * s, -0.4 * s, 0.1 * s, g));
  g.userData = { legs: [], wings, mats, chest: 0.3 * s, flyer: true, muzzle: new THREE.Vector3(0, 0, 1) };
  return g;
}

function buildSerpent(o) {
  const g = new THREE.Group();
  const { mats, M, part } = kit();
  const skin = M(o.skin), belly = M(o.belly), acc = M(o.acc);
  const segs = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), r = (0.9 - k * 0.6) * o.s;
    const m = part(Sph(1), i % 2 ? skin : belly, 0, 0, -i * 0.95 * o.s, g);
    m.scale.set(r * 0.85, r * 0.8, 0.75 * o.s);
    m.userData.baseZ = m.position.z;
    segs.push(m);
  }
  const head = new THREE.Group();
  head.position.set(0, 0.05, 0.9 * o.s);
  g.add(head);
  part(Box(0.9 * o.s, 0.6 * o.s, 1.3 * o.s), skin, 0, 0, 0.2 * o.s, head);
  part(Box(0.7 * o.s, 0.25 * o.s, 1.2 * o.s), belly, 0, -0.4 * o.s, 0.25 * o.s, head);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(x => part(Cone(0.05, 0.2, 4), M(0xf4e8c1), x * 0.3 * o.s, -0.3 * o.s, (0.15 + i * 0.2) * o.s, head).rotation.x = Math.PI);
  [-1, 1].forEach(x => {
    part(Box(0.9 * o.s, 0.06, 0.45 * o.s), acc, x * 0.75 * o.s, -0.25 * o.s, 0.1 * o.s, g).rotation.z = -x * 0.3;
    part(Box(0.7 * o.s, 0.06, 0.35 * o.s), acc, x * 0.55 * o.s, -0.25 * o.s, -3.2 * o.s, g).rotation.z = -x * 0.3;
  });
  part(Box(0.07, 1.1 * o.s, 0.8 * o.s), acc, 0, 0.1, -8.4 * o.s, g);
  g.userData = { legs: [], segs, mats, chest: 0.5 * o.s, muzzle: new THREE.Vector3(0, 0, 1) };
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
function buildTitan() {
  const g = buildTrex(), c = [0xc8c8cc, 0x9a9aa2, 0x5a1e1e, 0xf4e8c1]; g.userData.mats.forEach((m, i) => m.color.setHex(c[i] || c[0]));
  const { M, part } = kit(), r = M(0x5a1e1e); for (let i = 0; i < 8; i++) part(Cone(0.22, 1, 4), r, 0, 4.6 - Math.abs(i - 3) * 0.18, 1.6 - i * 0.6, g); return g;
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
  const g = DEFS[type].build(), ud = g.userData, keep = new Set(ud.segs || []);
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
  g.userData = {};
  return protos[type] = { g, legs: (ud.legs || []).map(ix), wings: (ud.wings || []).map(w => ({ i: ix(w.g), side: w.side })), segs: (ud.segs || []).map(ix), rotor: ud.rotor ? ix(ud.rotor) : -1, chest: ud.chest, muzzle: ud.muzzle || new THREE.Vector3(0, ud.chest, 1), quad: ud.quad };
}
function makeMesh(type) {
  const p = protos[type] || makeProto(type), g = p.g.clone(true), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), all = [];
  g.traverse(o => { all.push(o); if (o.isMesh) o.material = mat; });
  g.rotation.order = 'YXZ';
  g.userData = { mat, legs: p.legs.map(i => all[i]), wings: p.wings.map(w => ({ g: all[w.i], side: w.side })), segs: p.segs.map(i => all[i]), rotor: p.rotor >= 0 ? all[p.rotor] : null, chest: p.chest, muzzle: p.muzzle, quad: p.quad };
  return g;
}
