// ================= Repères : un monument par territoire, visible de loin =================
// Il sert à s'orienter sans carte. Posé avant la faune et les lieux, qui le contournent.
const REPERES = {
  geant: { nom: "The Mother Tree", ic: '♠', c: '#a8dc62', dit: "The Mother Tree. It was already old when the port was only a beach.",
    solides: [[0, 0, 3.3]], echelle: 1.3,
    forme(put) {
      put(new THREE.CylinderGeometry(1.3, 2.6, 17, 9), 0x5d3b2a, 0, 8, 0);
      for (let i = 0; i < 6; i++) { const a = i * 1.05; const b = put(Box(0.9, 0.8, 4.4), 0x744630, Math.sin(a) * 2.8, 0.3, Math.cos(a) * 2.8); b.rotation.y = a; b.rotation.x = 0.18; }
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, b = put(new THREE.CylinderGeometry(0.25, 0.6, 7, 5), 0x5d3b2a, Math.sin(a) * 2.4, 14.5, Math.cos(a) * 2.4); b.rotation.set(Math.cos(a) * 0.95, 0, -Math.sin(a) * 0.95); }
      [[0, 21, 0, 5.6], [5, 17.5, 1, 3.8], [-4.6, 18, -2, 4], [1, 17, -5, 3.6], [-2, 17, 4.8, 3.5], [0.5, 25, 0.5, 3.4]].forEach(([x, y, z, r], i) => { const m = put(new THREE.DodecahedronGeometry(r, 0), i % 2 ? 0x2f4a26 : 0x3e6b2f, x, y, z); m.scale.y = 0.72; m.rotation.y = i; });
    } },
  cascade: { nom: "The Falls", ic: '≋', c: '#8cc5d6', dit: "The Falls. You hear them before you see them, and the animals know it.",
    solides: [[-4.5, 0, 2.8], [0, -0.8, 2.8], [4.5, 0, 2.8]],
    forme(put) {
      [[-5.2, 6, 0, 4.2, 13], [0, 8, -1.6, 7, 17], [5.4, 5, 0.2, 4.4, 11], [-8, 2.5, 1, 2.6, 6], [8.2, 2, 0.6, 2.8, 5]].forEach(([x, y, z, w, h], i) => { put(Box(w, h, 3.6), i % 2 ? 0x6e6e78 : 0x84848e, x, y, z).rotation.y = (i - 2) * 0.06; put(Box(w + 0.1, 0.5, 3.7), 0x3e6b2f, x, y + h / 2, z); });
      put(Box(2.8, 16, 0.3), 0x5a9ab8, 0, 8.2, 0.35); put(new THREE.CylinderGeometry(3.6, 3.9, 0.3, 14), 0x3b6d8f, 0, 0.15, 3.4);
    },
    eau(put) { for (let i = 0; i < 18; i++) put(Box(0.5 + (i % 3) * 0.25, 1.1, 0.12), i % 2 ? 0x8cc5d6 : 0xf4e8c1, -1.1 + (i * 0.77) % 2.2, 16 - (i * 0.9) % 15.5, 0.55); } },
  epave: { nom: "The Wreck", ic: '⚑', c: '#e0b07a', dit: "The Wreck. A cargo ship fifty kilometres from the sea. Nobody can explain it, Guylain has three theories.",
    solides: [[0, -5, 2.4], [0, 0, 2.6], [0, 5, 2.4]],
    forme(put) {
      const coque = put(Box(4.6, 3.4, 14), 0x8e2c25, 0, 1.6, 0); coque.rotation.z = 0.22;
      const pont = put(Box(4.9, 0.3, 14.4), 0x744630, -0.4, 3.45, 0); pont.rotation.z = 0.22;
      const proue = put(Box(3.3, 3.4, 3.3), 0x8e2c25, 0.05, 1.7, 7); proue.rotation.set(0, Math.PI / 4, 0.16);
      put(Box(3, 2.6, 3.4), 0xf4e8c1, -0.9, 4.8, -3.6).rotation.z = 0.22; [-1, 0, 1].forEach(i => put(Box(0.1, 0.5, 0.6), 0x1a1c2c, 0.66, 5.1, -3.6 + i));
      put(new THREE.CylinderGeometry(0.7, 0.8, 4, 7), 0x23262f, -1.9, 7.6, -4.6).rotation.z = 0.3;
      const mat = put(new THREE.CylinderGeometry(0.14, 0.24, 16, 5), 0x5d3b2a, -1.5, 10, 2.5); mat.rotation.z = 0.24;
      put(Box(5, 0.16, 0.16), 0x5d3b2a, -2.6, 15, 2.5).rotation.z = 0.24; put(Box(2.6, 1.5, 0.06), 0xf2c14e, -2.2, 16.9, 2.5).rotation.z = 0.24;
    } },
  squelette: { nom: "The Titan's Ribs", ic: '☠', c: '#f4e8c1', dit: "The Titan's Ribs. You walk under them. You avoid wondering what killed it.",
    solides: [[-4.2, -4, 0.9], [4.2, -4, 0.9], [-4.6, 1, 0.9], [4.6, 1, 0.9], [-4, 6, 0.9], [4, 6, 0.9], [0, 11, 2.2]],
    forme(put) {
      [-4, -1.5, 1, 3.5, 6].forEach((z, i) => { const h = 1 - Math.abs(i - 1.8) * 0.12; [-1, 1].forEach(s => {
        put(Box(0.6, 7 * h, 0.6), 0xead09a, s * 4.6 * h, 3.2 * h, z).rotation.z = s * 0.14; put(Box(0.55, 4.6 * h, 0.55), 0xf4e8c1, s * 3.4 * h, 8 * h, z).rotation.z = s * 0.82; });
        put(Box(1.3, 1.1, 1.5), 0xead09a, 0, 9.5 * h, z); });
      put(Box(0.8, 0.7, 7), 0xead09a, 0, 5.5, -8).rotation.x = -0.55;
      put(Box(3, 2.6, 4.2), 0xf4e8c1, 0, 2, 11).rotation.x = 0.18; put(Box(2.2, 0.7, 3.6), 0xead09a, 0, 0.4, 11.5);
      [-1, 1].forEach(s => { put(Box(0.1, 0.8, 0.9), 0x1a1c2c, s * 1.52, 2.6, 10.6); put(new THREE.ConeGeometry(0.32, 2.4, 5), 0xead09a, s * 0.9, 4.2, 10.4).rotation.x = -0.5; });
    } },
  arche: { nom: "The Red Door", ic: '∩', c: '#e8743b', dit: "The Red Door. Twelve million years of erosion, and some graffiti: \"PIB was here\".",
    solides: [[-6, 0, 2.4], [6, 0, 2.4]],
    forme(put) {
      const strates = [0x8e2c25, 0xc4452e, 0xb8814e, 0xa8382a, 0xd9622b];
      [-1, 1].forEach(s => { for (let i = 0; i < 7; i++) put(Box(4.4 - i * 0.22 + (i % 2) * 0.5, 2.3, 3.8 - (i % 3) * 0.3), strates[i % 5], s * (6 - i * 0.12), 1 + i * 2.25, 0).rotation.y = s * i * 0.07; });
      for (let i = 0; i < 3; i++) put(Box(15.5 - i * 2.4, 1.4, 3.4 - i * 0.4), strates[(i + 2) % 5], 0, 16.6 + i * 1.35, 0);
      put(Box(1.6, 1.8, 1.6), 0xc4452e, 2.5, 21.6, 0).rotation.y = 0.6;
    } },
};
const REPERE_DE = { vallee: 'geant', meandres: 'cascade', marais: 'epave', badlands: 'squelette', canyon: 'arche' };

function placeRepere() {
  CH.repere = null; if (SIM || MAP < 60) return;
  const cles = Object.keys(REPERES), k = REPERE_DE[currentMap] || cles[((MAPCFG.seed || 0) >>> 0) % cles.length], R = REPERES[k], C = CH.camp, B = MAP - 22;
  const sec = (x, z) => [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(([a, b]) => groundY(x + a, z + b) > WATER_Y + 0.4);
  let p = null, note = -1e9;
  for (let i = 0; i < 160; i++) { // loin du camp, au sec, et le moins en pente possible
    const x = rnd(-B, B), z = rnd(-B, B), d = Math.hypot(x - C.x, z - C.z); if (d < 70 || !sec(x, z)) continue;
    const h = [groundY(x + 6, z), groundY(x - 6, z), groundY(x, z + 6), groundY(x, z - 6)], n = Math.min(d, 110) - (Math.max(...h) - Math.min(...h)) * 40;
    if (n > note) { note = n; p = [x, z]; }
  }
  if (!p) return;
  const [x, z] = p, face = Math.atan2(C.x - x, C.z - z), y = Math.min(groundY(x, z), groundY(x + 4, z), groundY(x - 4, z), groundY(x, z + 4), groundY(x, z - 4)) - 0.2;
  const monte = forme => { const { M, part } = kit(), g = new THREE.Group(); forme((geo, c, px, py, pz) => part(geo, M(c), px, py, pz, g)); return mergeMeshes(g.children); };
  const pose = geo => { const m = new THREE.Mesh(geo, flatMat); m.position.set(x, y, z); m.rotation.y = face; m.castShadow = m.receiveShadow = true; scene.add(m); campObj.push(m); return m; };
  pose(monte(R.forme)).scale.setScalar(R.echelle || 1); const eau = R.eau ? pose(monte(R.eau)) : null;
  // plus d'arbres dans son emprise, puis des obstacles là où le monument est plein
  for (const t of trees.slice()) if (Math.hypot(t.x - x, t.z - z) < 18) { oteArbre(t); trees.splice(trees.indexOf(t), 1); nTree[nav(t.x, t.z)] = 0; }
  const c = Math.cos(face), s = Math.sin(face);
  for (const [dx, dz, r] of R.solides) {
    const px = x + dx * c + dz * s, pz = z - dx * s + dz * c; rocks.push({ x: px, z: pz, r, m: null });
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) nBlock[nav(px + a, pz + b)] = 1;
  }
  CH.repere = { k, x, z, face, m: eau, y };
}
function stepReperes(dt) {
  const L = CH.repere, h = CH.h; if (!L) return;
  if (L.m) { L.m.position.y = L.y - (time * 6 % 0.9); }
  if (L.vu || !h.alive || Math.hypot(h.x - L.x, h.z - L.z) > 26) return;
  L.vu = true; const vus = SAVE.chasse.reperes || (SAVE.chasse.reperes = {}); if (vus[L.k]) return;
  vus[L.k] = 1; save(); snd('renfort'); say(REPERES[L.k].dit, 8, 'a');
}
