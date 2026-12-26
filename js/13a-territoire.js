// ================= Territoires de chasse : 200 m de côté, lieux à découvrir, carte =================
// Les cartes de bataille font 92 m. Pour la chasse, on prolonge leur relief et on sème
// forêts, clairières, mares et lieux particuliers. tailleMonde() redimensionne les grilles.
const VASTE = 100;
function grandeCarte(id) {
  const c = MAPS[id], P = [rnd(6), rnd(6), rnd(6)], hills = [], mares = [], loin = (L, x, z, d) => L.every(q => Math.hypot(q[0] - x, q[1] - z) > d);
  for (let i = 0; i < 200 && hills.length < 12; i++) { const x = rnd(-88, 88), z = rnd(-88, 88); if (Math.abs(z - c.river(x)) > 24 && loin(hills, x, z, 30)) hills.push([x, z, rnd(2.2, 5), rnd(110, 260)]); }
  for (let i = 0; i < 300 && mares.length < 6; i++) { const x = rnd(-86, 86), z = rnd(-86, 86); if (Math.abs(z - c.river(x)) > c.rw + 14 && loin(hills, x, z, 17) && loin(mares, x, z, 34)) mares.push([x, z, rnd(3.5, 6.5)]); }
  const foret = (x, z) => Math.sin(x * 0.055 + P[0]) * Math.cos(z * 0.06 + P[1]) + 0.6 * Math.sin((x + z) * 0.035 + P[2]) + 0.35 * Math.sin(x * 0.13) * Math.sin(z * 0.11);
  const pas = [-82, -49, 49, 82], gue = !!(c.fords && c.fords.length);
  return Object.assign({}, c, {
    taille: VASTE, mares, foret, strate: strateDe(id),
    h: (x, z) => {
      let h = c.h(x, z); for (const q of hills) { const d = (x - q[0]) ** 2 + (z - q[1]) ** 2; if (d < 900) h += q[2] * smooth(0.12, 0.95, Math.exp(-d / q[3])); }
      for (const m of mares) { const d = Math.hypot(x - m[0], z - m[1]) + Math.sin(Math.atan2(z - m[1], x - m[0]) * 3 + m[0]) * 0.7; if (d < m[2] + 4) h = lerp(h, -1.6, smooth(m[2] + 4, m[2] - 1.5, d)); }
      return h;
    },
    bridges: (c.bridges || []).concat(c.bridges ? pas.filter((_, i) => !gue || i % 2) : []), fords: (c.fords || []).concat(gue ? pas.filter((_, i) => !c.bridges || !(i % 2)) : []),
  });
}
function semeGrand(cfg, near) { // bois denses et clairières au lieu d'un semis régulier
  const L = MAP * 0.97, dens = clamp(cfg.treeMax / 22, 0.35, 1.35), pris = [];
  for (let i = 0; i < 3200 && trees.length + rocks.length < 760; i++) {
    const x = rnd(-L, L), z = rnd(-L, L); if (Math.random() > lerp(0.05, 0.75, smooth(0, 0.8, cfg.foret(x, z))) * dens) continue;
    if (Math.abs(z - riverZ(x)) < cfg.clear || groundY(x, z) < WATER_Y + 0.5 || near(x, z) || pris.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 14)) continue;
    pris.push([x, z]); if (Math.random() < cfg.rockP * 0.8) addRock(x, z); else addTree(x, z);
  }
  const N = Math.round(46 * clamp(cfg.grass / 9, 0.5, 1.5));
  for (let i = 0, n = 0; i < 900 && n < N; i++) { const x = rnd(-L, L) * 0.95, z = rnd(-L, L) * 0.95; if (groundY(x, z) < WATER_Y + 0.6 || near(x, z) || grass.some(g => Math.hypot(g.x - x, g.z - z) < 8)) continue; addGrass(x, z, rnd(2.6, 4.6)); n++; }
}
// Des centaines d'arbres, mais peu d'appels de dessin : on les regroupe par modèle et par parcelle de 40 m.
function regroupeDecor() {
  const G = new Map(), cote = 40;
  for (const L of [trees, rocks]) for (const t of L) { if (!t.m || t.inst) continue; t.m.updateMatrix(); scene.remove(t.m); const g = t.m.geometry, k = g.id + '_' + Math.floor(t.x / cote) + '_' + Math.floor(t.z / cote); if (!G.has(k)) G.set(k, { g, L: [] }); G.get(k).L.push(t); }
  for (const { g, L } of G.values()) { const im = new THREE.InstancedMesh(g, L[0].m.material, L.length); L.forEach((t, i) => { im.setMatrixAt(i, t.m.matrix); t.inst = { im, i }; }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); scenery.push(im); }
}
function monteTerritoire(reg) { if (reg.taille === 'courte' && !MAPS[reg.carte].chasse) applyMap({ map: reg.carte }); else { buildMap(grandeCarte(reg.carte)); currentMap = reg.carte; mapReady = false; } }

// ---- Lieux ----
const LIEUX = {
  cairn: { nom: 'Promontoire', ic: '▲', c: '#fbf3d9', r: 4.5 }, cache: { nom: 'Cache de ravitaillement', ic: '■', c: '#8cc5d6', r: 3, e: 'ouvrir la cache' },
  os: { nom: 'Ossements de géant', ic: '✚', c: '#e0b07a', r: 7 }, nid: { nom: 'Nid', ic: '●', c: '#f2c14e', r: 2.8, e: 'voler un œuf' },
};
function placeLieux() {
  CH.lieux = []; CH.bonus = 0; CH.reperT = 0; if (MAP < 60) return; const C = CH.camp, L = CH.lieux, B = MAP - 12;
  const libre = (x, z, d) => Math.hypot(x - C.x, z - C.z) > 32 && L.every(q => Math.hypot(q.x - x, q.z - z) > d), mets = (k, r) => { const p = placeLibre(i => { const q = [rnd(-B, B), rnd(-B, B)]; return libre(q[0], q[1], 40 - i * 0.05) ? q : [999, 0]; }, r, 600); if (p) L.push({ k, x: p[0], z: p[1], fait: false }); };
  for (let n = 0; n < 2; n++) { let m = null, my = -9; for (let i = 0; i < 260; i++) { const x = rnd(-B, B), z = rnd(-B, B), y = groundY(x, z); if (y > my && libre(x, z, 60) && terrainLibre(x, z, 1.2)) { m = [x, z]; my = y; } } if (m) L.push({ k: 'cairn', x: m[0], z: m[1], fait: false }); }
  mets('cache', 1.2); mets('cache', 1.2); mets('os', 2.6); mets('nid', 1.6);
  const n = L.find(q => q.k === 'nid'); if (n) { const facile = CH.C.risque === 'Facile', t = facile || CH.C.cible && CH.C.cible.raptor ? 'dilophosaurus' : 'raptor'; for (let k = 0; k < (facile ? 1 : 2); k++) { const q = placeLibre(() => [n.x + rnd(-9, 9), n.z + rnd(-9, 9)], 0.8, 80); if (q) { const u = ajouteBete(t, q[0], q[1], 'nid'); u.b.sx = n.x; u.b.sz = n.z; } } }
  for (const l of L) if (l.k === 'cairn') for (let i = trees.length - 1; i >= 0; i--) if (Math.hypot(trees[i].x - l.x, trees[i].z - l.z) < 7) { oteArbre(trees[i]); nTree[nav(trees[i].x, trees[i].z)] = 0; trees.splice(i, 1); } // un promontoire se voit de loin
  if (!SIM) L.forEach(poseLieu);
}
function poseLieu(l) {
  const M = [], put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); M.push(m); return m; }, os = 0xf4e8c1;
  if (LIEUX[l.k].forme) LIEUX[l.k].forme(put, l);
  if (l.k === 'cairn') { [[0.75, 0.35], [0.58, 1], [0.42, 1.5], [0.28, 1.9]].forEach(([r, y], i) => { put(new THREE.DodecahedronGeometry(r, 0), i % 2 ? 0x8a8a92 : 0x6e6e78, 0, y, 0).scale.y = 0.65; }); put(new THREE.BoxGeometry(0.09, 3.4, 0.09), 0x5d3b2a, 0.5, 1.7, 0); put(new THREE.BoxGeometry(0.9, 0.5, 0.05), 0xc4452e, 1, 3.1, 0); }
  if (l.k === 'cache') { put(new THREE.BoxGeometry(1.5, 0.8, 0.9), 0x744630, 0, 0.4, 0); put(new THREE.BoxGeometry(1.56, 0.14, 0.96), 0xe0a042, 0, 0.55, 0); put(new THREE.BoxGeometry(0.7, 0.6, 0.7), 0x8a5a3a, 0.2, 1.1, 0).rotation.y = 0.4; put(new THREE.BoxGeometry(0.09, 3, 0.09), 0x5d3b2a, -0.95, 1.5, 0); put(new THREE.BoxGeometry(0.8, 0.5, 0.05), 0x3b6d8f, -0.5, 2.7, 0); }
  if (l.k === 'os') {
    for (let i = 0; i < 9; i++) put(new THREE.BoxGeometry(0.4, 0.32, 0.42), i % 2 ? os : 0xe0b07a, 0, 0.5 + Math.sin(i / 8 * 3.1) * 1.5, i * 0.8 - 3.2);
    for (let i = 1; i < 7; i++) for (const s of [-1, 1]) { const R = 0.9 + Math.sin(i / 7 * 3.1) * 0.8, t = put(new THREE.TorusGeometry(R, 0.09, 4, 7, 2.1), os, 0, 0.5 + Math.sin(i / 8 * 3.1) * 1.5 - R, i * 0.8 - 3.2); t.rotation.set(0, s > 0 ? 0 : Math.PI, Math.PI / 2 - 2.1); }
    put(new THREE.BoxGeometry(0.9, 0.75, 1.3), os, 0.3, 0.45, 4.6).rotation.y = 0.3; put(new THREE.BoxGeometry(0.6, 0.3, 1.2), 0xe0b07a, 0.6, 0.35, 5.6).rotation.y = 0.3; put(new THREE.BoxGeometry(0.2, 0.25, 0.3), 0x1a1c2c, 0.72, 0.6, 4.9);
  }
  if (l.k === 'page') { put(new THREE.BoxGeometry(0.1, 1.7, 0.1), 0x5d3b2a, 0, 0.85, 0); put(new THREE.BoxGeometry(0.62, 0.74, 0.05), 0xf4e8c1, 0, 1.35, 0.07); for (let i = 0; i < 4; i++) put(new THREE.BoxGeometry(0.42, 0.05, 0.02), 0x3b2a22, 0, 1.56 - i * 0.13, 0.11); put(new THREE.DodecahedronGeometry(0.3, 0), 0x6e6e78, 0.1, 0.12, 0); }
  if (l.k === 'nid') { for (let i = 0; i < 11; i++) { const a = i * 0.571, m = put(new THREE.BoxGeometry(0.95, 0.35, 0.3), i % 2 ? 0x8a5a3a : 0x5d3b2a, Math.cos(a) * 1.15, 0.2, Math.sin(a) * 1.15); m.rotation.y = -a + 1.57 + (i % 3) * 0.2; m.rotation.z = (i % 2 ? 1 : -1) * 0.15; } for (let i = 0; i < 5; i++) put(new THREE.SphereGeometry(0.27, 6, 5), i % 2 ? 0xf4e8c1 : 0xe0b07a, Math.cos(i * 1.3) * 0.42, 0.3, Math.sin(i * 1.3) * 0.42).scale.y = 1.35; }
  const g = shadowed(new THREE.Mesh(mergeMeshes(M), flatMat)); g.position.set(l.x, groundY(l.x, l.z) - 0.05, l.z); g.rotation.y = l.rot === undefined ? l.x : l.rot; scene.add(g); campObj.push(g); l.m = g;
}
function stepLieux(dt) {
  CH.pres = null; CH.reperT -= dt; stepPoches(dt); const h = CH.h; if (!h.alive) return; if (CH.burin) return;
  for (const l of CH.lieux) {
    if (l.fait) continue; const T = LIEUX[l.k]; if (Math.hypot(l.x - h.x, l.z - h.z) > T.r) continue; l.vu = true;
    if (T.e) { CH.pres = l; continue; } l.fait = true; snd('renfort');
    if (l.k === 'cairn') { CH.reperT = 90; say('Promontoire : pendant 90 s, les animaux apparaissent sur ta carte (Tab).', 5); } else { CH.bonus += 120; say('Ossements de géant : 120 points de découverte.', 4); }
  }
}
function agirLieu(l) {
  l.fait = true; CH.pres = null; const h = CH.h; if (LIEUX[l.k].agir) { LIEUX[l.k].agir(l); return; }
  if (l.k === 'page') { if (l.m) scene.remove(l.m); prendsPage(); return; }
  if (l.k === 'cache') { remplitArmes(); CH.soins = nSoins(); CH.pieges = nPieges(); CH.appats = nAppats(); h.hp = Math.min(h.maxHp, h.hp + 6); snd('recharge'); say('Cache vidée : munitions, bandages, pièges et appâts.'); }
  else { CH.bonus += 180; snd('petitcri', l.x, l.z, 1); say('Œuf volé : 180 points, si tu rentres vivant. Les parents arrivent.', 4); for (const u of units) if (u.alive && u.b && !u.capt && u.b.troupe === 'nid') { u.b.al = 1.3; u.b.vu = time + 8; reagir(u, h); } }
}

// ---- Carte du territoire (Tab) ----
let fondCarte = null;
function dessineFond() {
  const c = fondCarte = document.createElement('canvas'); c.width = c.height = GN; const x = c.getContext('2d'), I = x.createImageData(GN, GN), col = groundMesh.geometry.attributes.color, s = v => Math.pow(clamp(v, 0, 1), 0.4545) * 255;
  for (let i = 0; i < GN * GN; i++) { const eau = H[i] < WATER_Y, k = clamp(0.82 + (H[i] - H[Math.max(0, i - GN - 1)]) * 0.5 + H[i] * 0.035, 0.45, 1.25), o = i * 4; I.data[o] = eau ? 59 : s(col.getX(i)) * k; I.data[o + 1] = eau ? 109 : s(col.getY(i)) * k; I.data[o + 2] = eau ? 143 : s(col.getZ(i)) * k; I.data[o + 3] = 255; }
  x.putImageData(I, 0, 0); x.fillStyle = '#2f4a26'; for (const t of trees) x.fillRect(Math.round(t.x + MAP) - 1, Math.round(t.z + MAP) - 1, 3, 3); x.fillStyle = '#6e6e78'; for (const t of rocks) x.fillRect(Math.round(t.x + MAP), Math.round(t.z + MAP), 2, 2); x.fillStyle = '#b8814e'; for (const b of bridges) x.fillRect(b.x + MAP - 2, b.z0 + MAP, 4, b.z1 - b.z0);
}
// Une zone par groupe d'animaux demandés : large, décalée, remise à jour toutes les vingt secondes. On sait où chercher, pas où tirer.
function zonesQuete() {
  if (CH.zones && time < CH.zonesT) return CH.zones; CH.zonesT = time + 20; const Z = CH.zones = [], C = CH.C.cible; if (!C || CH.rempli) return Z; const G = {};
  for (const u of units) if (u.b && u.alive && !u.capt && !u.juv && C[u.type] && (CH.fait[u.type] || 0) < C[u.type] && (!CH.C.trophee || candidat(u))) (G[u.b.troupe] || (G[u.b.troupe] = [])).push(u);
  for (const k in G) { const L = G[k], x = L.reduce((s, u) => s + u.x, 0) / L.length, z = L.reduce((s, u) => s + u.z, 0) / L.length, q = Math.sin(L[0].id * 12.9 + Math.floor(time / 20)) * 43758.5, a = (q - Math.floor(q)) * 6.28, r = clamp(MAP * 0.16, 9, 16); Z.push({ x: clamp(x + Math.cos(a) * r * 0.55, -MAP + 6, MAP - 6), z: clamp(z + Math.sin(a) * r * 0.55, -MAP + 6, MAP - 6), r, n: L.length, type: L[0].type }); }
  return Z;
}
function drawCarte() {
  if (!fondCarte) dessineFond(); const W = ov.width, T = ov.height, haut = T > W, S = haut ? Math.min(W * 0.78, T * 0.38) : T * 0.8, x0 = (W - S) / 2, y0 = haut ? 68 : (T - S) / 2 + 8, k = S / (MAP * 2), X = x => x0 + (x + MAP) * k, Y = z => y0 + (z + MAP) * k, h = CH.h;
  ox.fillStyle = 'rgba(26,28,44,.94)'; ox.fillRect(x0 - 5, y0 - 5, S + 10, S + 10); ox.imageSmoothingEnabled = false; ox.drawImage(fondCarte, x0, y0, S, S);
  texte('⌂', X(CH.camp.x), Y(CH.camp.z) + 4, '#a8dc62', 'bold 14px monospace');
  for (const k in QUETES) if (recit().q[k] === 1 && QUETES[k].lieu) for (const l of CH.lieux) if (l.k === QUETES[k].lieu) l.vu = true; // le lieu d'une quête acceptée est indiqué
  for (const l of CH.lieux) { const q = LIEUX[l.k]; ox.globalAlpha = l.fait ? 0.45 : 1; texte(l.vu ? q.ic : '?', X(l.x), Y(l.z) + 4, l.vu ? q.c : '#fbf3d9', 'bold 12px monospace'); ox.globalAlpha = 1; }
  for (const u of units) if (u.b && u.alive && !u.capt && (CH.reperT > 0 || u.collier)) { ox.fillStyle = '#1a1c2c'; ox.fillRect(X(u.x) - 2.5, Y(u.z) - 2.5, 5, 5); ox.fillStyle = u.collier ? '#ff9a3b' : CH.C.cible && CH.C.cible[u.type] ? '#ffe08a' : u.b.tmp === 'fuit' ? '#a8dc62' : '#ff6a55'; ox.fillRect(X(u.x) - 1.5, Y(u.z) - 1.5, 3, 3); }
  for (const q of zonesQuete()) { ox.fillStyle = 'rgba(255,224,138,.2)'; ox.strokeStyle = 'rgba(255,224,138,.75)'; ox.lineWidth = 1; ox.beginPath(); ox.arc(X(q.x), Y(q.z), q.r * k, 0, 6.29); ox.fill(); ox.stroke(); const nom = DEFS[q.type].label + (q.n > 1 ? ' x' + q.n : ''), m = nom.length * 3.2 + 4; texte(nom, clamp(X(q.x), x0 + m, x0 + S - m), clamp(Y(q.z) + 3, y0 + 10, y0 + S - 18), '#ffe08a', 'bold 10px monospace'); }
  if (CH.indice) { ox.strokeStyle = '#ffe08a'; ox.lineWidth = 1.5; ox.beginPath(); ox.arc(X(CH.indice.x), Y(CH.indice.z), Math.max(5, CH.indice.r * k), 0, 6.29); ox.stroke(); }
  ox.save(); ox.translate(X(h.x), Y(h.z)); ox.rotate(Math.PI - CH.yaw); ox.fillStyle = '#1a1c2c'; ox.beginPath(); ox.moveTo(0, -8); ox.lineTo(6, 6); ox.lineTo(-6, 6); ox.fill(); ox.fillStyle = '#ffffff'; ox.beginPath(); ox.moveTo(0, -5); ox.lineTo(3.5, 4); ox.lineTo(-3.5, 4); ox.fill(); ox.restore();
  texte(CH.C.cible ? 'Jaune : gibier   ? : lieu inconnu' : 'Cercle : piste   ? : lieu inconnu', W / 2, y0 + S - 5, '#fbf3d9', 'bold 9px monospace');
}

// ---- Les ombres suivent le chasseur, calées sur la grille de l'ombre pour ne pas scintiller ----
const _om = { d: new THREE.Vector3(25, 40, 15).normalize(), r: new THREE.Vector3(), u: new THREE.Vector3(), p: new THREE.Vector3() };
_om.r.crossVectors(new THREE.Vector3(0, 1, 0), _om.d).normalize(); _om.u.crossVectors(_om.d, _om.r);
function suisOmbre(x, z) {
  const t = 100 / 2048, p = _om.p.set(x, 0, z), a = Math.round(p.dot(_om.r) / t) * t, b = Math.round(p.dot(_om.u) / t) * t, c = p.dot(_om.d);
  p.set(0, 0, 0).addScaledVector(_om.r, a).addScaledVector(_om.u, b).addScaledVector(_om.d, c); sun.target.position.copy(p); sun.target.updateMatrixWorld(); sun.position.copy(p).addScaledVector(_om.d, 49.5);
}
function rendSoleil() { sun.position.set(25, 40, 15); sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld(); }
