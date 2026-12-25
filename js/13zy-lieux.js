// ================= Nouveaux lieux : volcan, côte à marées, grottes, orages et crues, fouille d'un squelette sur plusieurs sorties =================
MAPS.volcan = {
  name: 'Volcan', desc: 'Une rivière de lave, un cône qui gronde. Il crache des bombes : quand le sol tremble, regarde en l\'air.', chasse: true, lave: true,
  river: x => Math.sin(x * 0.06) * 5 + Math.sin(x * 0.17) * 1.5, rw: 5.6, rd: 2.1, clear: 8, treeMax: 9, rockP: 0.55, fuel: 0.2, grass: 4,
  h: (x, z) => { const d = Math.hypot(x - 46, z + 52); return 0.35 + 0.35 * Math.sin(x * 0.14) + 0.35 * Math.cos(z * 0.12) + 14 * smooth(37, 7, d) - 5 * smooth(7.5, 2.5, d); },
  col: { a: '#4a3a3a', b: '#5e4b46', c: '#6f6a45', sand: '#3a2c2c', mud: '#2a2026' }, bridges: [-20, 20],
};
MAPS.cote = {
  name: 'Côte', desc: 'Une grande plage au nord. La marée monte et descend : à marée basse, l\'estran livre ce que la mer a pris.', chasse: true, mer: true,
  river: x => -84 + Math.sin(x * 0.05) * 4, rw: 40, rd: 3.2, clear: 55, plage: true, treeMax: 16, rockP: 0.25, fuel: 0.4, grass: 9,
  h: (x, z) => 0.75 + 0.35 * Math.sin(x * 0.1) + 0.3 * Math.cos(z * 0.11) + 2.6 * smooth(-30, 0, z) * (0.6 + 0.4 * Math.sin(x * 0.05)), col: { a: '#4f7a3a', b: '#7f9a4e', c: '#a5b05e', sand: '#e0c890', mud: '#a08a5c' },
};
Object.assign(GEO, {
  volcan: { roche: 'Basalte et cendres', milieu: 'flanc d\'un volcan', col: ['#4a4248', '#6b5a58', '#38303a'], repere: '#c98a5a', nomRepere: 'le lit de scories rouges', bloc: 0x4a4248, garde: 1.2, pas: 'dalle', terrain: 'Des coulées noires et massives, entre des lits de cendre tendre. La roche est criblée de bulles.', faux: ['Un charbon', 'Un granite brûlé'], fauxMil: ['un fond de lac', 'une plage de sable'], indice: 'Les bulles sont celles du gaz qui s\'échappait de la lave. Une coulée massive, un lit de cendre, une coulée : le volcan alternait.', fossile: 'Moule d\'arbre', desc: 'La cendre garde très bien les empreintes, la coulée figée n\'en garde aucune.' },
  cote: { roche: 'Craie à silex', milieu: 'mer chaude et peu profonde', col: ['#f0ead8', '#dcd6c0', '#e8e0c8'], repere: '#3a3438', nomRepere: 'le cordon de silex', bloc: 0xe8e0c8, garde: 0.8, pas: 'galets', terrain: 'Du blanc qui tache les doigts, traversé par des rognons noirs et durs, bien alignés.', faux: ['Un marbre', 'Un granite très propre'], fauxMil: ['un désert de dunes', 'un marécage'], indice: 'La craie est faite de coquilles microscopiques tombées au fond. La silice des éponges a migré pour former les silex.', fossile: 'Oursin fossile', desc: 'Le sable mouillé garde tes pas jusqu\'à la marée suivante.' },
});
Object.assign(POUSSE, { volcan: ['araucaria', 'cycas'], cote: ['cycas', 'araucaria', 'conifere'] }); Object.assign(TOUFFE, { volcan: 'tSec', cote: 'tSec' }); Object.assign(REPERE_DE, { volcan: 'squelette', cote: 'epave' });
Object.assign(ACOUSTIQUE, { volcan: [2.2, 0.8, 0.3], cote: [0.8, 0.4, 0] });
Object.assign(AMBIANCES, { volcan: { vent: 1.4, tapis: [0.2, 0.15], hz: [5200, 4200], rythme: 5.5, L: { eboulis: [3, 3, 3, 3], bourrasque: [2, 2, 2, 2], corridor: [2, 2, 2, 3], cigale: [0, 1, 0, 0] } }, cote: { vent: 1.6, tapis: [0.25, 0.4], hz: [4800, 4200], rythme: 3, L: { clapot: [6, 6, 6, 6], bourrasque: [2, 3, 2, 2], sifflet: [3, 2, 2, 0], roucoule: [1, 1, 1, 0], grillon: [0, 0, 1, 2] } } });
Object.assign(EXTRA, { volcan: { ankylosaurus: 1, deinonychus: 3, quetzalcoatlus: 1 }, cote: { mosasaurus: 1, pteranodon: 5, spinosaurus: 1 } });
Object.assign(MINERAUX, {
  soufre: { nom: 'Soufre', c: 'volcan', f: 'S', s: 'orthorhombique', d: '1,5 à 2,5', prix: 35, rar: 6, col: 0xf2e24e, col2: 0xd8b82a, forme: 'crete', t: 'Se dépose autour des fumerolles. Sent l\'œuf, comme Damien le lundi.' },
  olivine: { nom: 'Olivine', c: 'volcan', f: '(Mg,Fe)₂SiO₄', s: 'orthorhombique', d: '6,5 à 7', prix: 70, rar: 3, col: 0x7fae48, col2: 0x4f7a3a, forme: 'bille', t: 'Des grains verts remontés du manteau dans la lave. Le plus long voyage de ta journée.' },
  obsidienne: { nom: 'Obsidienne', c: 'volcan', f: 'verre riche en SiO₂', s: 'amorphe', d: '5 à 5,5', prix: 130, rar: 1, col: 0x23262f, col2: 0x3a3a4a, forme: 'opale', t: 'Une lave refroidie trop vite pour cristalliser. Coupe mieux qu\'un scalpel. Demande à Jonah.' },
  silex: { nom: 'Silex', c: 'cote', f: 'SiO₂', s: 'cryptocristallin', d: '7', prix: 30, rar: 6, col: 0x3a3438, col2: 0x6b6258, forme: 'bille', t: 'Un rognon de silice dans la craie. L\'outil préféré de l\'humanité pendant deux millions d\'années.' },
  glauconite: { nom: 'Glauconite', c: 'cote', f: '(K,Na)(Fe,Al,Mg)₂(Si,Al)₄O₁₀(OH)₂', s: 'monoclinique', d: '2', prix: 60, rar: 3, col: 0x4a7a4a, col2: 0x2f5a3a, forme: 'poudre', t: 'Des grains verts qui ne se forment qu\'en mer, là où presque rien ne se dépose. Un minéral patient. Pas comme Jonah à table.' },
  aragonite: { nom: 'Aragonite', c: 'cote', f: 'CaCO₃', s: 'orthorhombique', d: '3,5 à 4', prix: 125, rar: 1, col: 0xf0dcc0, col2: 0xd8a888, forme: 'crete', t: 'La nacre des ammonites en est faite. Avec le temps, elle devient de la calcite. Tout le monde finit banal.' },
});

// ---- Chaque pays a sa lumière ----
const CIEL_CLAIR = Object.assign({}, CIEL.clair), CIELS = {
  volcan: { haut: 0x3a2a3a, bas: 0xb8604a, brume: 0x8a5a52, n: 34, f: 190 }, canyon: { haut: 0x3a7aa8, bas: 0xe0b98a, brume: 0xd8ae84, n: 60, f: 240 }, badlands: { haut: 0x4a7a9a, bas: 0xe8c89a, brume: 0xd0a080, n: 50, f: 210 },
  marais: { haut: 0x4a6a6a, bas: 0xa8b894, brume: 0x93a585, n: 28, f: 140 }, cote: { haut: 0x2f74b0, bas: 0xbfe2ea, brume: 0xb4d8e2, n: 70, f: 260 }, meandres: { haut: 0x3b6d8f, bas: 0x9fcbc0, brume: 0x9cc6bc, n: 48, f: 210 },
};
const CRATERE = [46, -52];
const _retireCiel = retireLointain; retireLointain = function () { _retireCiel(); FX.lave.value = 0; waterMesh.material.color.setHex(0x3b6d8f); waterMesh.material.emissive.setHex(0); };
const _faitCiel = faitLointain; faitLointain = function () {
  Object.assign(CIEL.clair, CIEL_CLAIR, CIELS[currentMap]); _faitCiel();
  if (MAPCFG.lave) { FX.lave.value = 1; waterMesh.material.color.setHex(0xff7a30); waterMesh.material.emissive.setHex(0x8a2408); if (MAP > 60) { const d = new THREE.Mesh(new THREE.CircleGeometry(6.4, 18), new THREE.MeshBasicMaterial({ color: 0xf08a30 })); d.rotation.x = -Math.PI / 2; d.position.set(CRATERE[0], groundY(...CRATERE) + 1.7, CRATERE[1]); scene.add(d); decorLoin.push(d); } }
  if (MAPCFG.mer && MAP > 60) { const M = new THREE.Matrix4(), V = new THREE.Vector3(); for (const m of decorLoin) if (m.isInstancedMesh) { for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); if (V.setFromMatrixPosition(M).z < -46) m.setMatrixAt(i, _m4.makeScale(0, 0, 0)); } m.instanceMatrix.needsUpdate = true; } } // pas de sapins en pleine mer
};

// ---- Grotte : un couloir creusé dans une butte, un toit par-dessus, le noir dedans ----
const GROTTES = new Set(['canyon', 'cote', 'volcan', 'badlands', 'vallee']), LG = 13; let grotte = null;
const _grandeCarteLieux = grandeCarte; grandeCarte = function (id) {
  const c = _grandeCarteLieux(id); grotte = null; if (!GROTTES.has(id)) return c; const h0 = c.h; let S = null, n = 1e9;
  for (let i = 0; i < 160; i++) { const x = rnd(-74, 74), z = rnd(-66, 40), a = rnd(3.14); if (Math.abs(z - c.river(x)) < c.rw + 24 || c.mares.some(m => Math.hypot(m[0] - x, m[1] - z) < m[2] + 21) || c.lave && Math.hypot(x - 46, z + 52) < 56 || c.mer && z < -28) continue; const u = Math.sin(a), v = Math.cos(a), y = h0(x, z), e = [-18, -9, 9, 18].reduce((s, k) => s + Math.abs(h0(x + u * k, z + v * k) - y), 0); if (e < n) { n = e; S = { x, z, a, y: Math.max(y, WATER_Y + 1.2) }; } }
  if (!S) return c; grotte = S; const s = Math.sin(S.a), k = Math.cos(S.a);
  c.h = (x, z) => { const h = h0(x, z), dx = x - S.x, dz = z - S.z; if (dx * dx + dz * dz > 900) return h; const u = Math.abs(dx * s + dz * k), v = Math.abs(dx * k - dz * s); if (u > LG + 6 || v > 14) return h; const e = smooth(LG + 6, LG, u); return lerp(h, S.y + 4.6 * smooth(2.7, 4.1, v) * smooth(LG + 2, LG - 1, u), e * smooth(14, 8.5, v)); };
  return c;
};
const dansGrotte = (x, z, m = 0) => { if (!grotte) return false; const dx = x - grotte.x, dz = z - grotte.z, s = Math.sin(grotte.a), k = Math.cos(grotte.a); return Math.abs(dx * s + dz * k) < LG - 1 + m && Math.abs(dx * k - dz * s) < 3.6 + m; };
const _monteLieux = monteTerritoire; monteTerritoire = function (reg) {
  WATER_Y = EAU0; waterMesh.position.y = EAU0; grotte = null; const L = !!(MAPS[reg.carte] && MAPS[reg.carte].lave); const r = _monteLieux(reg); if (reg.taille === 'courte') grotte = null; if (L) { for (let i = trees.length - 1; i >= 0; i--) if (Math.hypot(trees[i].x - CRATERE[0], trees[i].z - CRATERE[1]) < 27) { oteArbre(trees[i]); nTree[nav(trees[i].x, trees[i].z)] = 0; trees.splice(i, 1); } }
  if (grotte) { for (let i = trees.length - 1; i >= 0; i--) if (dansGrotte(trees[i].x, trees[i].z, 5)) { oteArbre(trees[i]); nTree[nav(trees[i].x, trees[i].z)] = 0; trees.splice(i, 1); } for (let i = rocks.length - 1; i >= 0; i--) if (dansGrotte(rocks[i].x, rocks[i].z, 4)) { if (rocks[i].m) scene.remove(rocks[i].m); rocks.splice(i, 1); } for (let i = grass.length - 1; i >= 0; i--) if (dansGrotte(grass[i].x, grass[i].z, 5)) { if (grass[i].m) scene.remove(grass[i].m); grass.splice(i, 1); } } return r;
};
const _navLave = buildNav; buildNav = function () { _navLave(); if (MAPCFG.lave) lavePleine(); };
function lavePleine() { for (let c = 0; c < NC; c++) if (nWater[c]) nBlock[c] = 1; } // aucune bête ne met la patte dans la lave
function poseGrotte() {
  if (!grotte || SIM) return; const G = grotte, B = GEO[CH.reg.carte] ? GEO[CH.reg.carte].bloc : 0x6e6e78, P = atelier(), H0 = 4.75; const r = i => ((i * 7919) % 100) / 100;
  for (let i = 0; i < 13; i++) { const z = -LG + 1 + i * 2; P(Box(9.6 + r(i) * 1.6, 1.1 + r(i + 3) * 0.7, 2.5), nuance(B, 0.75 + r(i + 5) * 0.3), (r(i + 1) - 0.5) * 0.8, H0 + r(i + 2) * 0.35, z, 0, (r(i) - 0.5) * 0.14, 0); if (i % 2) P(new THREE.DodecahedronGeometry(1.5 + r(i), 0), nuance(B, 0.95), (r(i + 4) - 0.5) * 6, H0 + 0.9, z, r(i), i, 0).scale.y = 0.6; if (i > 1 && i < 11) for (let k = 0; k < 2; k++) { const x = (r(i * 3 + k) - 0.5) * 4.4, l = 0.5 + r(i + k * 5) * 0.9; P(new THREE.ConeGeometry(0.13, l, 6), 0xd8cfae, x, H0 - 0.55 - l / 2, z + r(k + i), Math.PI); if (Math.abs(x) > 1.5) P(new THREE.ConeGeometry(0.16, l * 0.6, 6), 0xcdbf97, x, l * 0.3, z + r(k + i)); } }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const q = P(new THREE.DodecahedronGeometry(1 + r(i * 3 + 2) * 0.55, 0), nuance(B, 0.8 + r(i + 7) * 0.25), -4.8 + i * 1.6, H0 + 0.35 + (i % 2) * 0.5 + (i === 0 || i === 6 ? -0.6 : 0), s * (LG + 0.5 + r(i) * 0.5), i, r(i) * 3, i * 2); q.scale.set(1.15, 0.85, 0.9); }
  for (let i = 0; i < 22; i++) P(new THREE.DodecahedronGeometry(1.1 + r(i * 5) * 0.8, 0), nuance(B, 0.85 + r(i) * 0.2), (r(i * 7 + 1) - 0.5) * 9.5, H0 + 0.75, (r(i * 3 + 4) - 0.5) * 24, i, i * 2, 0).scale.y = 0.55;
  const m = P.fini(G.x, G.z, G.a); m.position.y = G.y;
}
// Dans le noir : l'image s'assombrit, on y voit avec la lampe, et les bêtes t'entendent bien mieux.
function gainGrotte() { postMat.uniforms.gain.value = CH.gain0 * (1 - 0.62 * (CH.sombre || 0)); }
const _cielGrotte = stepCiel; stepCiel = function () { _cielGrotte(); if (!SIM && CH) { CH.gain0 = postMat.uniforms.gain.value; gainGrotte(); } };
function stepSombre(dt) {
  if (!grotte) return; if (CH.gain0 === undefined) CH.gain0 = postMat.uniforms.gain.value; const h = CH.h, k = dansGrotte(h.x, h.z) ? 1 : 0, s0 = CH.sombre || 0; CH.sombre = clamp(s0 + (k - s0) * Math.min(1, dt * 2.5), 0, 1); if (Math.abs(CH.sombre - s0) > 0.001) gainGrotte();
  if (k && !CH.grotteVue) { CH.grotteVue = 1; say('Une grotte. Il fait noir, ça sent le vieux, et quelque chose respire. J\'espère que c\'est toi.', 5); }
}

// ---- Volcan ----
function brule(dt) {
  if (!MAPCFG.lave) return; const h = CH.h; if (!h.alive || !inWaterAt(h.x, h.z) && !(MAP > 60 && Math.hypot(h.x - CRATERE[0], h.z - CRATERE[1]) < 5.4)) { CH.feuT = 0; return; } h.hp -= 6 * dt; CH.feuT = (CH.feuT || 0) - dt; if (CH.feuT <= 0) { CH.feuT = 1.2; snd('morsure', h.x, h.z, 0.4); puff(h.x, h.y + 0.6, h.z, 0xe8743b, 4); say(pick(['C\'est de la lave. C\'est chaud. C\'est toute la définition.', 'Tu cuis. Jonah approuve la cuisson.', 'Sors de là, tu passes à point.']), 1.6); } if (h.hp <= 0) { h.hp = 0; die(h, null); CH.tueur = null; }
}
const BOMBES = [];
function lanceBombe(x, z) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), new THREE.MeshLambertMaterial({ color: 0x3a2020, emissive: 0xc4400e })), o = new THREE.Mesh(new THREE.CircleGeometry(2.3, 14), new THREE.MeshBasicMaterial({ color: 0x1a0c0c, transparent: true, opacity: 0.45, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, floorY(x, z) + 0.12, z); m.position.set(x, 60, z); scene.add(m, o); BOMBES.push({ x, z, t: 1.9, m, o }); }
function videBombes() { for (const b of BOMBES) scene.remove(b.m, b.o); BOMBES.length = 0; }
function stepVolcan(dt) {
  if (!MAPCFG.lave) return; const h = CH.h; if (CH.erupT === undefined) CH.erupT = rnd(50, 80); CH.erupT -= dt;
  if (CH.erupT < 5 && !CH.gronde) { CH.gronde = 1; snd('tonnerre'); say('Le sol tremble. Lève les yeux, les ombres au sol montrent où ça tombe.', 4); } if (CH.gronde) shake = Math.max(shake, 0.18);
  if (CH.erupT <= 0) { CH.erupT = rnd(90, 150); CH.gronde = 0; for (let i = 0; i < 11; i++) later(i * 0.45, () => { if (!CH || !CH.h) return; const a = rnd(6.28), d = i % 4 === 0 ? rnd(0, 3) : rnd(4, 22), x = clamp(CH.h.x + Math.sin(a) * d, -MAP + 4, MAP - 4), z = clamp(CH.h.z + Math.cos(a) * d, -MAP + 4, MAP - 4); if (Math.hypot(x - CH.camp.x, z - CH.camp.z) > 17 && !dansGrotte(x, z)) lanceBombe(x, z); }); }
  for (let i = BOMBES.length - 1; i >= 0; i--) { const b = BOMBES[i]; b.t -= dt; const y = floorY(b.x, b.z); b.m.position.y = y + Math.max(0, b.t) * 28; b.m.rotation.x += dt * 5; if (Math.random() < dt * 20) puff(b.x, b.m.position.y + 1, b.z, 0x5c5c66, 1); if (b.t > 0) continue; scene.remove(b.m, b.o); BOMBES.splice(i, 1); dust(b.x, b.z, 9); puff(b.x, y + 0.5, b.z, 0xe8743b, 6); snd('arbre', b.x, b.z, 1.2); shake = Math.max(shake, 0.35); bruit(b.x, b.z, 22);
    for (const u of units.slice()) if (u.alive && Math.hypot(u.x - b.x, u.z - b.z) < 2.3 + u.def.radius * 0.6) { if (u === h) { if (CH.esq > 0) continue; CH.tueur = null; hurt(h, 5, null); CH.coup = { x: b.x, z: b.z, t: 1 }; } else if (u.b && !u.capt) { hurt(u, 6, null); if (u.alive) { u.b.men = { x: b.x, z: b.z, alive: true, def: DEFS.chasseur }; u.b.gT = 0; etat(u, 'fuite', 6); } } } }
  if ((CH.fumeT = (CH.fumeT || 0) - dt) <= 0) { CH.fumeT = 0.5; puff(46 + rnd(-2, 2), groundY(46, -52) + 3, -52 + rnd(-2, 2), 0x5c5c66, 2); }
}
const _boireLave = vaBoire; vaBoire = function (u) { return MAPCFG.lave ? false : _boireLave(u); };

// ---- Marées, orages et crues : le niveau de l'eau bouge pour de bon ----
function niveauEau(y) { if (Math.abs(y - WATER_Y) < 0.003) return; WATER_Y = y; waterMesh.position.y = y; if (CH.merLoin) CH.merLoin.position.y = y; if (Math.abs(y - (CH.eauNav === undefined ? EAU0 : CH.eauNav)) > 0.13) { CH.eauNav = y; const avant = nBlock.slice(); buildNav(); for (let c = 0; c < NC; c++) if (avant[c]) nBlock[c] = 1; // les repères posés à la main restent solides
    if (!SIM) peintFond(); } }
const MAREE = 420; // une marée complète en sept minutes
const phaseMaree = () => (time / MAREE + 0.1) % 1;
function stepEau(dt) {
  if (MAP < 60) return; if (MAPCFG.mer) {
    const p = phaseMaree(); niveauEau(-0.82 + 0.76 * Math.cos(p * 6.2832)); auLarge(); const bas = p > 0.38 && p < 0.62; if (bas && !CH.mareeB) { CH.mareeB = 1; say('Marée basse. L\'estran est découvert, va voir ce que la mer a rendu.', 5); } if (!bas && CH.mareeB && p > 0.66) { CH.mareeB = 0; say('La mer remonte. Ceux qui traînent sont comptés avec les algues.', 5); } return; }
  if (WX.id !== 'pluie' && CH.reg.meteo !== 'pluie' || MAPCFG.lave) return; CH.pluieT = (CH.pluieT || 0) + dt; niveauEau(EAU0 + 0.5 * smooth(60, 260, CH.pluieT)); if (CH.pluieT > 90 && !CH.crueD) { CH.crueD = 1; say('L\'eau monte. Les gués vont disparaître, choisis ta rive.', 5); }
  if ((CH.eclairT = (CH.eclairT === undefined ? rnd(25, 45) : CH.eclairT) - dt) > 0) return; CH.eclairT = rnd(28, 60); const h = CH.h, sous = trees.find(t => Math.hypot(t.x - h.x, t.z - h.z) < 2), T = sous && Math.random() < 0.4 ? sous : pick(trees.filter(t => { const d = Math.hypot(t.x - h.x, t.z - h.z); return d > 12 && d < 60; })); if (!T) return;
  if (!OPT.calme) postMat.uniforms.flash.value = 0.7; snd('tonnerre'); fellTree(T, rnd(-1, 1), rnd(-1, 1)); puff(T.x, floorY(T.x, T.z) + 2, T.z, 0xffe08a, 8); bruit(T.x, T.z, 40); if (T === sous) { CH.tueur = null; hurt(h, 6, null); say('S\'abriter sous un arbre pendant un orage. Adrien a sorti le registre.', 5); }
}

const _nageurMer = ajouteNageur; ajouteNageur = function (type) { if (!MAPCFG.mer) return _nageurMer(type); const x = rnd(-60, 60); return ajouteBete(type, x, riverZ(x) + rnd(-6, 6), type + 'eau'); };
function auLarge() { for (const u of units) if (u.alive && u.def.waterOnly && nDist[nav(u.x, u.z)] > 0) u.z += clamp(riverZ(u.x) - u.z, -0.8, 0.8); } // la mer se retire, le nageur la suit
// ---- L'estran ----
const LAISSES = [['Une botte', 140, 'Une botte. Lourde. Le pied est resté fidèle.'], ['Une caisse de vin', 220, 'Une caisse de vin intacte. Adrien va pleurer, puis boire, puis pleurer.'], ['Une ammonite', 260, 'Une ammonite grande comme une roue. Guylain va vouloir dormir avec.'], ['Une bouteille à la mer', 120, 'Un message : « Au secours. » Daté d\'il y a neuf ans. On va dire que c\'est réglé.'], ['Un dentier', 160, 'Un dentier. Il sourit. C\'est le seul ici.']];
LIEUX.laisse = { nom: 'Laisse de mer', ic: '≈', c: '#8cc5d6', r: 2.6, e: 'ramasser', forme(put) { put(Box(0.9, 0.4, 0.6), 0x744630, 0, 0.2, 0).rotation.z = 0.2; put(new THREE.TorusGeometry(0.35, 0.12, 6, 12), 0xc9b078, 0.7, 0.15, 0.3).rotation.x = 1.3; put(new THREE.SphereGeometry(0.5, 6, 4), 0x3e6b2f, -0.5, 0.05, 0.3).scale.y = 0.25; }, agir(l) { if (groundY(l.x, l.z) < WATER_Y - 0.35) { l.fait = false; say('C\'est sous l\'eau. Reviens à marée basse.', 3); return; } const L = LAISSES[l.n % LAISSES.length]; CH.bonus += L[1]; if (l.m) scene.remove(l.m); snd('renfort'); say(`${L[2]} ${L[1]} points.`, 5); } };
LIEUX.grotte = { nom: 'Fond de la grotte', ic: '∩', c: '#c8a8e8', r: 2.4, e: 'fouiller la dépouille', forme(put) { const os = 0xf4e8c1; put(new THREE.SphereGeometry(0.17, 7, 6), os, 0, 0.17, 0.75); put(Box(0.36, 0.2, 0.6), 0x5a4a3a, 0, 0.12, 0.25); for (const s of [-1, 1]) { put(cyl(0.035, 0.7, 5), os, s * 0.13, 0.08, -0.4).rotation.x = 1.57; put(cyl(0.03, 0.55, 5), os, s * 0.34, 0.08, 0.25).rotation.set(1.57, 0, s * 0.4); } put(Box(0.06, 0.06, 1.1), 0x5d3b2a, 0.75, 0.06, 0.1); }, agir(l) { CH.bonus += 300; snd('renfort'); const n = Math.max(1, numero() - 1); say(`Un chasseur, ton numéro ${n > 1 ? n - 1 : 'zéro'}. Dans sa main, une note de PIB impayée. Tu gardes l'argent, tu laisses la note. 300 points.`, 7); } };
// ---- La fouille : huit os, un par sortie, puis le squelette se dresse au camp ----
const OS_FOUILLE = ['le fémur', 'le bassin', 'une vertèbre grande comme un tabouret', 'les côtes', 'la queue, en vingt morceaux', 'une patte complète', 'la mâchoire', 'le crâne'];
const fouille = () => SAVE.chasse.fouille || 0;
LIEUX.fouille = { nom: 'Chantier de fouille', ic: '♦', c: '#f4e8c1', r: 3, e: 'dégager un os', forme(put) { put(Box(3.2, 0.12, 2.4), 0x8a5a3a, 0, 0.03, 0); for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) put(cyl(0.04, 0.8, 5), 0xf4e8c1, x, 0.4, z); for (let i = 0; i < 4; i++) put(cyl(0.09, 1.3, 6, 0.13), 0xe8dcb0, -0.9 + i * 0.6, 0.16, (i % 2) * 0.5 - 0.2).rotation.set(1.57, 0, i * 0.7); }, agir(l) { const n = fouille(); SAVE.chasse.fouille = n + 1; save(); CH.bonus += 120; bruit(CH.h.x, CH.h.z, 18); snd('marteau'); say(n + 1 < 8 ? `Tu dégages ${OS_FOUILLE[n]}. Squelette : ${n + 1} sur 8. Guylain a déjà choisi un prénom.` : 'Le crâne ! Squelette complet. Il se dressera au camp à ta prochaine sortie. 1 500 points.', 6); if (n + 1 === 8) CH.bonus += 1500; } };
const _placeLieuxPlus = placeLieux; placeLieux = function () {
  _placeLieuxPlus(); if (MAP < 60 || CH.C.guide) return; const L = CH.lieux, B = MAP - 14, pose = l => { L.push(l); if (!SIM) poseLieu(l); };
  if (grotte) { pose({ k: 'grotte', x: grotte.x, z: grotte.z, rot: grotte.a, fait: false }); poseGrotte(); if (!chapitre()) for (const s of [-1, 1]) { const u = ajouteBete('deinonychus', grotte.x + Math.sin(grotte.a) * s * 5, grotte.z + Math.cos(grotte.a) * s * 5, 'grotte'); u.b.dodo = true; u.b.arr = 0; etat(u, 'repos', 1e5); } }
  if (SIM || chapitre()) return;
  if (MAPCFG.mer) for (let i = 0, n = 0; i < 900 && n < 4; i++) { const x = rnd(-B, B), z = rnd(-B, -20), y = groundY(x, z); if (y > -1.45 && y < -0.95 && L.every(q => Math.hypot(q.x - x, q.z - z) > 18)) { pose({ k: 'laisse', x, z, n: Math.floor(rnd(5)) + n, fait: false }); n++; } }
  if (fouille() < 8) { const p = placeLibre(i => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - CH.camp.x, z - CH.camp.z) > 34 && !dansGrotte(x, z, 6) && L.every(q => Math.hypot(q.x - x, q.z - z) > 24 - i * 0.03) ? [x, z] : [999, 0]; }, 2, 700); if (p) pose({ k: 'fouille', x: p[0], z: p[1], fait: false }); }
  if (MAPCFG.mer) { const m = CH.merLoin = new THREE.Mesh(new THREE.PlaneGeometry(700, 260), new THREE.MeshLambertMaterial({ color: 0x35657f })); m.rotation.x = -Math.PI / 2; m.position.set(0, WATER_Y, -MAP - 129.5); scene.add(m); decorLoin.push(m); }
};
const _hautMer = hautLoin; hautLoin = function (x, z) { const y = _hautMer(x, z); return MAPCFG.mer && z < -MAP ? lerp(y, -4, smooth(MAP, MAP + 6, -z)) : y; };
const _campSquelette = poseCamp; poseCamp = function () {
  const r = _campSquelette(); if (!CH || !CH.solides || SIM || fouille() < 8) return r; const [x, z] = lieuCamp(13.6, 1); if (inWaterAt(x, z) || nBlock[nav(x, z)] || Math.abs(x) > MAP - 3 || Math.abs(z) > MAP - 3) return r; const P = atelier(), os = 0xf4e8c1, o2 = 0xd8cfae;
  P(Box(1.6, 0.2, 6), BOIS2, 0, 0.1, 0); for (const q of [-0.6, 0.9]) P(cyl(0.05, 2.2, 6), NOIR, 0, 1.2, q); for (let i = 0; i < 20; i++) { const t = i / 19, y = 2.3 + Math.sin(t * 3.1) * 0.35 + (t > 0.72 ? (t - 0.72) * 3.4 : 0); P(Box(0.2, 0.24, 0.22), i % 2 ? os : o2, 0, y - (t < 0.4 ? (0.4 - t) * 1.1 : 0), -3 + t * 5.4); } for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const c = P(new THREE.TorusGeometry(0.55 - Math.abs(i - 3) * 0.05, 0.045, 5, 8, 2.4), os, 0, 2.05, -0.35 + i * 0.24); c.rotation.set(0, s > 0 ? 0 : Math.PI, -1.57); } for (const s of [-1, 1]) { P(cyl(0.08, 1.05, 6, 0.11), os, s * 0.36, 1.65, -0.5, 0.35); P(cyl(0.06, 1, 6), os, s * 0.36, 0.75, -0.45, -0.4); P(Box(0.2, 0.1, 0.5), os, s * 0.36, 0.26, -0.15); P(cyl(0.03, 0.4, 5), os, s * 0.3, 1.75, 1.35, -0.6); } P(Box(0.42, 0.4, 0.95), os, 0, 3.35, 2.85); P(Box(0.34, 0.14, 0.8), o2, 0, 3.02, 2.8, 0.2); for (const s of [-1, 1]) P(Box(0.02, 0.13, 0.16), NOIR, s * 0.215, 3.42, 2.62);
  P.fini(x, z, angleCamp(-1.57)); CH.solides.push({ x, z, r: 1.7 }); return r;
};
const _pasLieux = stepChasse; stepChasse = function (dt, I) { const r = _pasLieux(dt, I); if (CH && CH.h && !SIM && !r) { stepSombre(dt); brule(dt); stepVolcan(dt); if ((CH.eauT = (CH.eauT || 0) - dt) <= 0) { CH.eauT = 0.25; stepEau(0.25); } } return r; };
const _quitteLieux = quitteChasse; quitteChasse = function () { videBombes(); WATER_Y = EAU0; waterMesh.position.y = EAU0; grotte = null; _quitteLieux(); };
