// ================= Chasse à pied : caméra, horizon, commandes, affichage =================
Object.assign(SND, {
  marche: (t, v) => noise(t, 0.07, v * 0.16, 'lowpass', 700, 200),
  plouf: (t, v) => noise(t, 0.16, v * 0.3, 'bandpass', 900, 400),
  recharge: (t, v) => { noise(t, 0.05, v * 0.3, 'highpass', 2500); tone(t + 0.12, 0.05, v * 0.2, 'square', 300, 180); noise(t + 0.3, 0.05, v * 0.35, 'highpass', 1800); },
  vide: (t, v) => tone(t, 0.04, v * 0.25, 'square', 900, 500),
});
const CP = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 320);

// ---- Ciel et lointain : la carte s'arrête à 46 m, l'horizon non ----
let decorLoin = [];
// Vus d'en bas, les sapins de la carte sont trop courts : la chasse a ses arbres, sous lesquels on marche.
const faitSapin = k => {
  const s = 1 + k * 0.16, L = [], put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); L.push(m); return m; };
  put(new THREE.CylinderGeometry(0.24, 0.42, 5.4 * s, 6), k % 2 ? 0x5d3b2a : 0x744630, 0, 2.7 * s, 0); for (let i = 0; i < 4; i++) { const a = i * 1.6 + k, b = put(new THREE.CylinderGeometry(0.08, 0.2, 1.1, 4), 0x5d3b2a, Math.cos(a) * 0.42, 0.18, Math.sin(a) * 0.42); b.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * -1.1); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + k * 0.7, b = put(new THREE.CylinderGeometry(0.03, 0.07, 1.1, 4), 0x5d3b2a, Math.cos(a) * 0.55, (2.6 + i * 0.35) * s, Math.sin(a) * 0.55); b.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); }
  const E = FIN > 1 ? 9 : 6; for (let i = 0; i < E; i++) { const t = i / (E - 1), n = FIN > 1 ? 20 - 2 * Math.round(t * 4) : 12, r = lerp(2.75, 0.62, Math.pow(t, 0.9)) * (1 + ((i * 7 + k * 3) % 5 - 2) * 0.03), c = put(couronne(r * s, lerp(2.0, 1.55, t) * s, n, 0.66 + (i % 3) * 0.04), [0x2f4a26, 0x3e6b2f, 0x36592a][(i + k) % 3], Math.sin(i * 2.3 + k) * 0.07, lerp(4.2, 8.75, t) * s, Math.cos(i * 2.3 + k) * 0.07); c.rotation.y = i * 0.9 + k; c.rotation.z = (i % 2 ? 1 : -1) * 0.05; }
  if (FIN > 1) for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, q = 1.3 + (i % 3) * 0.35; put(new THREE.CylinderGeometry(0.05, 0.075, 0.24, 6), 0x744630, Math.cos(a) * q * s, (4.15 + (i % 4) * 0.55) * s, Math.sin(a) * q * s); } // cônes
  if (FIN < 2) return mergeMeshes(L); L.forEach(feuillu); return tachete(mergeMeshes(L));
};
const grandArbre = [0, 1, 2, 3].map(faitSapin); let grandArbreFin = null;
const grandisArbres = () => { trees.forEach(t => { t.m.geometry = grandArbre[t.k]; }); habilleFlore(currentMap); habilleVent(); if (MAP > 60) regroupeDecor(); peintFond(); };
const CIEL = {
  clair: { haut: 0x3b6d8f, bas: 0x8cc5d6, brume: 0x8cc5d6, n: 55, f: 230 },
  nuit: { haut: 0x1a2438, bas: 0x2a4a6b, brume: 0x2a4a6b, n: 18, f: 120 },
  pluie: { haut: 0x5c5c66, bas: 0x9a9aa2, brume: 0x84848e, n: 14, f: 90 },
  brouillard: { haut: 0x9a9aa2, bas: 0xb2b2b8, brume: 0xb2b2b8, n: 3, f: 34 },
};
function hautLoin(x, z) {
  const m = Math.max(Math.abs(x), Math.abs(z)), s = Math.max(0, m - MAP), k = m > MAP ? MAP / m : 1, e = groundY(x * k, z * k), bord = Math.max(e, lerp(e, WATER_Y + 0.4, clamp(s / 3, 0, 1)));
  const col = 7 + 5 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.04) + 4 * Math.sin((x + z) * 0.027) + 9 * smooth(50, 115, s) * (0.6 + 0.4 * Math.sin(x * 0.06) * Math.sin(z * 0.07 + 2));
  return lerp(bord, Math.max(1, col), smooth(0, 42, s));
}
function faitLointain() {
  retireLointain(); grandisArbres(); const c = CIEL[WX.id] || CIEL.clair, pal = MAPCFG.col || COL_VERTE;
  scene.fog = new THREE.Fog(c.brume, c.n, c.f); hemi.groundColor.setHex(0x7c7a58); if (WX.id === 'nuit') hemi.intensity = 1.75; scene.background.setHex(c.brume);
  const S = [0, 1.5, 3, 7, 13, 21, 31, 44, 60, 80, 105, 135], N = MAP * 2, P = [], C = [], I = [], cols = [pal.a, pal.b, pal.c].map(q => new THREE.Color(q)), coin = [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]];
  for (const s of S) for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) {
    const q = coin[k], x = (q[0] + q[2] * 2 * i / N) * (MAP + s), z = (q[1] + q[3] * 2 * i / N) * (MAP + s), n = Math.sin(x * 0.21) * Math.cos(z * 0.18) + Math.sin(x * 0.07 + z * 0.09), t = cols[n > 0.6 ? 2 : n > -0.4 ? 1 : 0];
    P.push(x, hautLoin(x, z) - (s ? 0 : 0.03), z); C.push(t.r, t.g, t.b);
  }
  const W = 4 * N; for (let r = 0; r < S.length - 1; r++) for (let i = 0; i < W; i++) { const a = r * W + i, b = r * W + (i + 1) % W; I.push(a, b, a + W, b, b + W, a + W); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  decorLoin.push(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), R = makeRng(77), sec = MAPCFG.treeMax < 10;
  grandArbre.forEach(tg => { const n = Math.round((sec ? 8 : 60) * (MAP > 60 ? 1.7 : 1)), im = new THREE.InstancedMesh(tg, flatMat, n); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = MAP + 3 + R() * R() * 70, m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), x = Math.cos(a) / m * d, z = Math.sin(a) / m * d; M.compose(new THREE.Vector3(x, hautLoin(x, z) - 0.2, z), Q.setFromAxisAngle(up, R() * 6), new THREE.Vector3().setScalar(1 + R() * 0.7)); im.setMatrixAt(i, M); } im.frustumCulled = false; decorLoin.push(im); });
  // voûte du ciel en bandes franches, étoiles ou nuages
  const dome = new THREE.SphereGeometry(280, 24, 14), dp = dome.attributes.position, dc = [], h1 = new THREE.Color(c.haut), h0 = new THREE.Color(c.bas), t = new THREE.Color();
  for (let i = 0; i < dp.count; i++) { t.copy(h0).lerp(h1, smooth(0.02, 0.55, dp.getY(i) / 280)); dc.push(t.r, t.g, t.b); } dome.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
  const ciel = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); ciel.renderOrder = -2; ciel.userData.ciel = ciel.userData.dome = true; decorLoin.push(ciel);
  const cyc = REG.meteo === 'cycle' && WX.id === 'clair'; for (const quand of ['nuit', 'jour']) { const L = []; if (quand === 'nuit' && (WX.id === 'nuit' || cyc)) { for (let i = 0; i < 150; i++) { const a = R() * 6.28, e = 0.15 + R() * 1.2, s = 0.5 + R() * 0.7, m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), lambert(0xf4e8c1)); m.position.set(Math.cos(a) * Math.cos(e) * 260, Math.sin(e) * 260, Math.sin(a) * Math.cos(e) * 260); L.push(m); } const l = new THREE.Mesh(new THREE.SphereGeometry(11, 10, 8), lambert(0xfbf3d9)); l.position.set(130, 150, 150); L.push(l); }
  else if (quand === 'jour' && WX.id === 'clair') for (let i = 0; i < 15; i++) { const a = R() * 6.28, y = 60 + R() * 70, d = 230; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(9 + R() * 8, 0), lambert(k % 2 ? 0xffffff : 0xe6eef0)); m.scale.y = 0.35; m.position.set(Math.cos(a + k * 0.05) * d, y + R() * 4, Math.sin(a + k * 0.05) * d); L.push(m); } }
  if (L.length) { const m = new THREE.Mesh(mergeMeshes(L), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false })); m.renderOrder = -1; m.userData.ciel = true; m.userData.astre = quand; m.visible = quand === 'jour' || !cyc; decorLoin.push(m); } }
  decorLoin.forEach(m => scene.add(m));
}
function retireLointain() { sansEffets(); decorLoin.forEach(m => { scene.remove(m); if (m.geometry && !grandArbre.includes(m.geometry)) m.geometry.dispose(); if (m.material !== flatMat) m.material.dispose(); if (m.isInstancedMesh) m.dispose(); }); decorLoin = []; scene.fog = null; hemi.groundColor.setHex(0x5a5a3a); }
let campObj = [];
function poseCamp() {
  campObj.forEach(m => scene.remove(m)); campObj = []; const c = CH ? CH.camp : salon.camp, put = (m, x, z, r = 0) => { m.position.set(x, floorY(x, z), z); m.rotation.y = r; scene.add(m); campObj.push(m); };
  const t = makeMesh('tente'); t.userData.mat.userData.tag.value = 1; put(t, c.x, c.z, Math.PI); put(makeMesh('caisse'), c.x + 2.6, c.z - 1.2, 0.5); campObj[1].userData.mat.userData.tag.value = 1;
  const { M, part } = kit(), g = new THREE.Group(); for (let i = 0; i < 6; i++) part(new THREE.DodecahedronGeometry(0.2, 0), M(0x6e6e78), Math.cos(i * 1.05) * 0.55, 0.1, Math.sin(i * 1.05) * 0.55, g); for (let i = 0; i < 3; i++) { const b = part(Box(0.16, 0.16, 0.9), M(0x5d3b2a), 0, 0.14, 0, g); b.rotation.y = i * 1.05; } part(Cone(0.3, 0.8, 5), M(0xe8743b), 0, 0.5, 0, g); part(Cone(0.17, 0.5, 5), M(0xffe08a), 0.05, 0.42, 0.12, g); put(g, c.x - 2.4, c.z - 2.2);
}

// ---- L'arme vue à la première personne ----
let bras = null, brasBout = null, brasMire = -0.07;
// Après un changement d'arme : les bras de la première personne et le corps vu de dos prennent la nouvelle.
function armeEnMain() {
  faitBras(CH.reg.arme); const h = CH.h; if (!h.mesh) return; const m = heroMesh(); m.position.copy(h.mesh.position); m.rotation.copy(h.mesh.rotation); m.scale.copy(h.mesh.scale); m.userData.mat.userData.tag.value = h.mesh.userData.mat.userData.tag.value; scene.remove(h.mesh); h.mesh = m; h.ud = m.userData; scene.add(m);
}
function faitBras(id) { aFinesse(OPT.qual === 'bas' ? 0 : 2, () => montreBras(id)); }
function matiereDePeau() { // l'alpha 0,92 demande la correction des peaux : sans elle, l'ombre et la lune les rendent grises
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, fog: false, shininess: 20, specular: 0x2a2a2c }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, 'gl_FragColor.a = 0.92; }'); }; m.customProgramCacheKey = () => 'peau'; return m;
}
function montreBras(id) {
  if (bras) scene.remove(bras); const A = armeDe(id), { M, part } = kit(), g = new THREE.Group(), { L, mire, mains, axe, mob } = piecesArme(Object.assign({}, A, { anime: true }), g, part, M); brasMire = -mire - 0.004;
  // Mains : paume, quatre doigts repliés, pouce ; poignet, puis manche retroussée avec son ourlet.
  const peau = LOOK.skin, main = ([x, y, z], s, ex, ey, ez) => {
    const P = (k, d = 0) => [lerp(x, ex, k), lerp(y, ey, k) + d, lerp(z, ez, k)], G = (Q, c, o) => gaine(part, M, g, Q, c, Object.assign({ N: 8, sub: 2 }, o));
    G([[...P(0.0, -0.004), 0.03, 0.024], [...P(0.1), 0.031, 0.027], [...P(0.2), 0.025, 0.024], [...P(0.42), 0.036, 0.036]], (k, t, q, i, j) => grain(i, j) < 0.25 ? ton(peau, 0.92) : peau, { N: 10 }); for (let i = 0; i < 4; i++) { const d = (i - 1.5) * 0.0175; G([[x + s * 0.024, y - 0.004, z + d, 0.0085, 0.0085], [x + s * 0.034, y + 0.018, z + d + 0.003, 0.008, 0.008], [x + s * 0.022, y + 0.037, z + d + 0.004, 0.007, 0.007], [x + s * 0.004, y + 0.04, z + d + 0.004, 0.0055, 0.0055]], i % 2 ? peau : ton(peau, 0.95), { N: 6 }); }
    G([[x - s * 0.018, y + 0.002, z - 0.012, 0.0105, 0.0105], [x - s * 0.031, y + 0.022, z + 0.006, 0.0092, 0.0092], [x - s * 0.026, y + 0.034, z + 0.028, 0.0075, 0.0075]], ton(peau, 0.97), { N: 6 }); G([[...P(0.36), 0.05, 0.05], [...P(0.4), 0.056, 0.056], [...P(0.44), 0.051, 0.051]], ton(LOOK.shirt, 0.8), { N: 10 }); G([[...P(0.42), 0.05, 0.05], [...P(0.6), 0.057, 0.06], [...P(1), 0.074, 0.076]], (k, t, q, i, j) => grain(i, j) < 0.25 ? ton(LOOK.shirt, 0.88) : LOOK.shirt, { N: 10 });
  };
  const mainD = newGroup(0, 0, 0, g), mainG = newGroup(0, 0, 0, g), poser = (m, fn) => { const av = g.children.length; fn(); g.children.slice(av).forEach(c => m.add(c)); };
  poser(mainD, () => main(mains[0], -1, -0.16, -0.34, -0.34)); poser(mainG, () => main(mains[1], 1, 0.3, -0.4, 0.02));
  const mat = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, fog: false, shininess: 38, specular: 0x3a3a40 }), fond = (n, q = mat) => { const l = n.children.filter(c => c.isMesh); if (!l.length) return; const f = new THREE.Mesh(mergeMeshes(l), q); l.forEach(c => n.remove(c)); n.add(f); };
  const m = new THREE.Group(), mobiles = { mainD: { a: mainD }, mainG: { a: mainG } }; for (const k in mob) { fond(mob[k].b); mobiles[k] = mob[k]; } fond(mainD, matiereDePeau()); fond(mainG, matiereDePeau()); fond(g); m.add(g);
  bras = new THREE.Group(); m.rotation.y = Math.PI; bras.add(m); for (const k in mobiles) mobiles[k].base = mobiles[k].a.position.clone(); bras.userData = { mobiles, gun: A.gun }; brasBout = new THREE.Vector3(0, axe, -L); bras.rotation.order = 'YXZ'; scene.add(bras);
}

// ---- Les pièces qui bougent : verrou, pompe, levier, barillet, chargeur, corde, et les étuis ----
const etuis = [], pointe = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)); // monte entre a et b, redescend entre c et d
function etui(n = 1, gros) { // le laiton part à droite, tombe et reste un instant
  if (!bras || !bras.visible || etuis.length > 24) return;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(gros ? Box(0.014, 0.014, 0.042) : Box(0.009, 0.009, 0.024), new THREE.MeshLambertMaterial({ color: CH.A.gun === 'pompe' ? 0xc4452e : 0xc89a3a, emissive: CH.A.gun === 'pompe' ? 0x4a120a : 0x5a3e10, fog: false }));
    m.position.set(0.035, 0.015, -0.3).applyMatrix4(bras.matrixWorld);
    const v = new THREE.Vector3(1.1 + Math.random() * 0.6, 0.9 + Math.random() * 0.5, 0.25 - Math.random() * 0.4).applyQuaternion(CP.quaternion);
    scene.add(m); etuis.push({ m, v, t: 0.9 });
  }
}
function videEtuis() { for (const e of etuis) scene.remove(e.m); etuis.length = 0; }
function stepEtuis(dt) { for (let i = etuis.length - 1; i >= 0; i--) { const e = etuis[i]; e.v.y -= 6.5 * dt; e.m.position.addScaledVector(e.v, dt); e.m.rotation.x += dt * 14; e.m.rotation.z += dt * 9; if ((e.t -= dt) <= 0) { scene.remove(e.m); e.m.geometry.dispose(); e.m.material.dispose(); etuis.splice(i, 1); } } }
function animeArme(dt) {
  const A = CH.A, M = bras.userData.mobiles, gun = bras.userData.gun, T = CH.cd > 0 && CH.tirs ? clamp(1 - CH.cd / A.cd, 0, 1) : 1, R = CH.rec > 0 ? clamp(1 - CH.rec / A.rec, 0, 1) : -1;
  for (const k in M) { M[k].a.position.copy(M[k].base); M[k].a.rotation.set(0, 0, 0); M[k].a.visible = true; }
  const bouge = (k, x, y, z) => { if (M[k]) { M[k].a.position.x += x; M[k].a.position.y += y; M[k].a.position.z += z; } };
  const neuf = CH.tirs !== CH.tirsVus; if (neuf) { CH.tirsVus = CH.tirs; CH.ejecte = false; CH.tours = (CH.tours || 0) + 1; }
  const ejecte = (quand, n, gros) => { if (!CH.ejecte && T >= quand && CH.tirs) { CH.ejecte = true; etui(n, gros); } };
  // le rechargement s'entend : la même horloge fait bouger les mains
  if (R >= 0) { const q = pointe(R, 0.08, 0.25, 0.7, 0.9), tac = Math.abs(Math.sin(R * 22)) * q;
    if (gun === 'ar' || gun === 'ak') { bouge('chargeur', 0, -0.22 * pointe(R, 0.12, 0.3, 0.52, 0.72), 0); if (M.chargeur) M.chargeur.a.visible = R < 0.34 || R > 0.48; bouge('mainG', 0.02 * q, -0.17 * pointe(R, 0.12, 0.3, 0.52, 0.72), -0.16 * q); }
    else if (gun === 'express' || gun === 'howdah') basculeCanons(M, R, gun);
    else if (gun === 'pistolet') { bouge('chargeur', 0, -0.2 * pointe(R, 0.1, 0.3, 0.5, 0.7), 0); if (M.chargeur) M.chargeur.a.visible = R < 0.32 || R > 0.46; bouge('mainG', 0.01 * q, -0.15 * pointe(R, 0.1, 0.3, 0.52, 0.72), -0.04 * q); bouge('culasse', 0, 0, -0.05 * pointe(R, 0.74, 0.8, 0.84, 0.9)); }
    else if (gun === 'revolver') { bouge('barillet', 0.045 * q, -0.012 * q, 0); if (M.barillet) M.barillet.a.rotation.z = R * 14; bouge('mainG', 0.02 * q, -0.04 * q, 0.05 * q); if (!CH.vide && R > 0.3) { CH.vide = true; etui(Math.min(6, A.mag)); } }
    else if (gun === 'arbalete') { bouge('mainD', 0, 0.02 * tac, -0.12 * pointe(R, 0.1, 0.45, 0.55, 0.75)); }
    else if (gun === 'pompe') { bouge('mainG', 0.03 * q, -0.07 * tac, -0.22 * q); }
    else { if (M.culasse) { M.culasse.a.rotation.z = -1.0 * q; bouge('culasse', 0, 0, -0.075 * q); } bouge('mainD', -0.02 * tac, 0.05 * q, 0.05 * q + 0.03 * tac); }
  } else CH.vide = false;
  // entre deux coups : le mécanisme fait son travail
  if (T < 1 && R < 0) {
    if (gun === 'fusil' || gun === 'lunette' || gun === 'aiguille') { const tourne = pointe(T, 0.22, 0.34, 0.74, 0.86), tire = pointe(T, 0.34, 0.5, 0.58, 0.74); if (M.culasse) { M.culasse.a.rotation.z = -1.0 * tourne; bouge('culasse', 0, 0, -0.075 * tire); } bouge('mainD', -0.012 * tourne, 0.075 * tourne, 0.16 * tourne - 0.07 * tire); if (gun !== 'aiguille') ejecte(0.48, 1); }
    else if (gun === 'pompe') { const q = pointe(T, 0.2, 0.45, 0.55, 0.82); bouge('pompe', 0, 0, -0.095 * q); bouge('mainG', 0, 0, -0.095 * q); ejecte(0.45, 1, true); }
    else if (gun === 'levier') { const q = pointe(T, 0.18, 0.45, 0.55, 0.85); if (M.levier) M.levier.a.rotation.x = -0.75 * q; bouge('mainD', 0, -0.06 * q, -0.025 * q); ejecte(0.45, 1); }
    else if (gun === 'revolver') { if (M.barillet) M.barillet.a.rotation.z = (CH.tours - 1 + smooth(0.05, 0.4, T)) * 6.283 / Math.max(5, A.mag); }
    else if (gun === 'ar' || gun === 'ak') ejecte(0.05, 1);
    else if (gun === 'pistolet') { bouge('culasse', 0, 0, -0.055 * pointe(T, 0, 0.12, 0.3, 0.55)); ejecte(0.08, 1); }
    else if (gun === 'arbalete') bouge('mainD', 0, 0, 0);
  }
  if (gun === 'arbalete') { const tendue = R < 0 ? CH.mag > 0 && !(T < 1) : R > 0.45; if (M.corde) M.corde.a.visible = tendue; if (M.detendue) M.detendue.a.visible = !tendue; if (M.carreau) M.carreau.a.visible = R < 0 ? CH.mag > 0 && T >= 0.6 : R > 0.7; }
  else if (M.detendue) M.detendue.a.visible = false;
  if (M.balles && !(R >= 0)) M.balles.a.visible = false;
  if (M.chienD) for (const [k, n] of [['chienD', 2], ['chienG', 1]]) { const but = CH.mag < n && !(R > 0.93) ? 0.75 : 0, v = M[k].v ?? but; M[k].v = but > v ? Math.min(but, v + dt * 26) : Math.max(but, v - dt * 9); M[k].a.rotation.x = M[k].v; } // un coup, un chien qui tombe ; on les arme en refermant
}
// Arme basculante : on casse les canons, les étuis sautent, la main droite va chercher deux cartouches, les pousse dans les chambres, puis on referme.
const BASC = { express: { p: [0, -0.012, 0.245], a: 0.62, z: 0.19, y: 0.012, m: [-0.004, -0.06, 0.02] }, howdah: { p: [0, -0.004, 0.395], a: 0.62, z: 0.355, y: 0.02, m: [-0.004, -0.062, 0.25] } };
function basculeCanons(M, R, gun) {
  const B = BASC[gun], th = B.a * smooth(0.04, 0.17, R) * (1 - smooth(0.82, 0.92, R)), c = Math.cos(th), s = Math.sin(th), P = B.p, tourne = (a, dz = 0) => { a.rotation.x = th; a.position.y = P[1] - s * dz; a.position.z = P[2] + c * dz; };
  if (M.canons) M.canons.a.rotation.x = th; if (M.mainG) { const g = M.mainG.a; g.rotation.x = th; g.position.y += P[1] - (c * P[1] - s * P[2]); g.position.z += P[2] - (s * P[1] + c * P[2]); } // la main gauche reste sur le fût et descend avec lui
  if (!CH.vide && R > 0.2) { CH.vide = true; etui(2, true); }
  const recule = 0.075 * (1 - smooth(0.56, 0.68, R)); if (M.balles) { M.balles.a.visible = R > 0.4 && R < 0.93; tourne(M.balles.a, -recule); }
  const la = smooth(0.4, 0.54, R) * (1 - smooth(0.68, 0.8, R)), poche = smooth(0.2, 0.32, R) * (1 - smooth(0.4, 0.54, R)), D = M.mainD && M.mainD.a; if (!D) return;
  const dy = B.y - P[1], dz = B.z - P[2] - 0.05 - recule, cy = P[1] + c * dy - s * dz, cz = P[2] + s * dy + c * dz; // le culot des cartouches, dans le repère de l'arme
  D.position.x += 0.012 * la + 0.05 * poche; D.position.y += (cy - B.m[1] - 0.03) * la - 0.24 * poche; D.position.z += (cz - B.m[2] - 0.02) * la - 0.06 * poche; if (M.balles && R < 0.54) M.balles.a.position.y -= 0.24 * (1 - smooth(0.4, 0.54, R));
}

// ---- Caméra ----
const _cd = new THREE.Vector3(), _co = new THREE.Vector3(), _cr = new THREE.Vector3(), _cb = new THREE.Vector3(); let camY = 0, fovNow = 62, secousse = 0;
const vueActive = () => !CH.h.alive ? 3 : CH.A.lunette && CH.visK > 0.6 ? 1 : CH.vue; // la lunette passe toujours par l'œil
function regard() { const c = Math.cos(CH.pitch); return _cd.set(Math.sin(CH.yaw) * c, Math.sin(CH.pitch), Math.cos(CH.yaw) * c); }
function reglePersp(fov) { CP.aspect = innerWidth / innerHeight; CP.fov = fov; CP.updateProjectionMatrix(); postMat.uniforms.persp.value.set(CP.near, CP.far, scene.fog ? scene.fog.far : 999); vueCam = CP; }
function placeChasse(dt) {
  majEffets(dt); const h = CH.h, A = CH.A, v = vueActive(), haut = innerHeight > innerWidth ? 14 : 0;
  CH.visK = clamp(CH.visK + (CH.vise ? dt : -dt) * 6, 0, 1); const cible = v === 3 ? lerp(56 + haut, Math.max(30, A.zoom), CH.visK) : lerp(64 + haut, A.zoom, CH.visK); fovNow = cible + (CH.court ? 4 : 0);
  const oeil = h.y + (h.alive ? CH.terre > 0 ? 0.55 : CH.bas ? 1.45 : 2.12 : 0.6); CH.terreK = lerp(CH.terreK || 0, CH.terre > 0.25 ? 1 : 0, Math.min(1, dt * 9)); camY = Math.abs(camY - oeil) > 3 ? oeil : lerp(camY, oeil, Math.min(1, dt * 14));
  CH.pasC = (CH.pasC || 0) + CH.v * dt * 2.1; const bob = v === 1 && !OPT.calme ? Math.sin(CH.pasC) * 0.035 * Math.min(1, CH.v / 3.5) * (1 - CH.visK * 0.8) : 0;
  CH.recul = Math.max(0, (CH.recul || 0) - dt * 0.22); const d = balance(regard(), dt); secousse = shake > 0 && !OPT.calme ? shake : 0;
  const jx = rnd(-1, 1) * secousse * 0.12, jy = rnd(-1, 1) * secousse * 0.12; _cr.set(-Math.cos(CH.yaw), 0, Math.sin(CH.yaw));
  if (v === 1) _co.set(h.x + Math.sin(CH.yaw) * 0.12 + jx, camY + bob + jy, h.z + Math.cos(CH.yaw) * 0.12);
  else {
    const D = h.alive ? lerp(4.3, 2.5, CH.visK) : 6, S = h.alive ? lerp(0.85, 0.75, CH.visK) : 0;
    _co.set(h.x, camY + 0.45, h.z).addScaledVector(_cr, S).addScaledVector(d, -D); if (!h.alive) _co.y = h.y + 4;
    const sol = Math.abs(_co.x) < MAP && Math.abs(_co.z) < MAP ? Math.max(floorY(_co.x, _co.z), WATER_Y) : hautLoin(_co.x, _co.z); _co.y = Math.max(_co.y, sol + 0.45); _co.x += jx; _co.y += jy;
  }
  CP.position.copy(_co); if (h.alive) CP.lookAt(_co.x + d.x, _co.y + d.y, _co.z + d.z); else CP.lookAt(h.x, h.y + 0.5, h.z); if (CH.terreK > 0.01 && !OPT.calme) CP.rotateZ(CH.terreK * 0.45 * (CH.terreC || 1)); // jeté à terre
  CP.clearViewOffset(); reglePersp(fovNow); CP.updateMatrixWorld();
  stepEtuis(dt); stepLumieres(); if (MAP > 60) suisOmbre(h.x, h.z); camTarget.set(h.x, 0, h.z); viewH = 30; // sert à l'atténuation des sons
  const m = h.mesh; if (m) { const vu = v === 3; m.traverse(o => { if (o.isMesh) { o.material.colorWrite = vu; o.material.depthWrite = vu; } }); }
  if (bras) {
    bras.visible = v === 1 && h.alive && !(A.lunette && CH.visK > 0.6); const k = CH.visK, r = CH.rec > 0 ? Math.sin(clamp(CH.rec / A.rec, 0, 1) * Math.PI) : 0, c = CH.court ? 1 : 0; CH.courK = lerp(CH.courK || 0, c, Math.min(1, dt * 9));
    const kick = clamp((CH.cd - A.cd + 0.16) / 0.16, 0, 1);
    const G = gaucher() ? -1 : 1; bras.scale.x = G; // arme tenue de l'autre main : la vue entière est en miroir
    _cb.set(G * lerp(ARMES[CH.reg.arme].poing ? 0.1 : 0.19, 0, k) + Math.sin(CH.pasC * 0.5) * 0.012 * (1 - k), lerp(ARMES[CH.reg.arme].poing ? -0.135 : -0.18, brasMire, k) - Math.abs(bob) * 0.4 - r * 0.015 - CH.courK * 0.07, lerp(-0.4, -0.3, k) + kick * 0.09 + (ARMES[CH.reg.arme].poing ? lerp(0.16, 0.08, k) : 0)).applyQuaternion(CP.quaternion);
    animeArme(dt);
    _cb.addScaledVector(_cr.set(0, -1, 0).applyQuaternion(CP.quaternion), clamp((CH.chg || 0) / 0.5, 0, 1) * 0.22); bras.position.copy(CP.position).add(_cb); bras.quaternion.copy(CP.quaternion); const bs = A.gun === 'express' || A.gun === 'howdah'; bras.rotateX(kick * 0.09 + (bs ? r * 0.2 : -r * 0.1) - CH.courK * 0.25); bras.rotateY(G * (lerp(0.05, 0, k) + CH.courK * 0.55)); bras.rotateZ(G * r * (bs ? 0.12 : 0.5)); bras.updateMatrixWorld(true);
  }
  for (const o of decorLoin) if (o.userData.ciel) { o.position.set(CP.position.x, 0, CP.position.z); }
}
function feu() {
  const h = CH.h, A = CH.A, v = vueActive(); CP.updateMatrixWorld(); const d = new THREE.Vector3(0, 0, -1).applyQuaternion(CP.quaternion), o = CP.position.clone(), t0 = v === 1 ? 0.3 : Math.max(0.3, (h.x - o.x) * d.x + (h.y + 1.5 - o.y) * d.y + (h.z - o.z) * d.z + 0.5);
  const m = h.ud.muzzle, c = Math.cos(h.rot), s = Math.sin(h.rot), bout = v === 1 && bras.visible ? brasBout.clone().applyMatrix4(bras.matrixWorld) : v === 1 ? o.clone().addScaledVector(d, 1).add(new THREE.Vector3(0, -0.2, 0)) : new THREE.Vector3(h.x + m.x * c + m.z * s, h.y + m.y * (CH.bas ? 0.78 : 1), h.z - m.x * s + m.z * c);
  if (tirer(o, d, t0, bout)) { CH.pitch = clamp(CH.pitch + A.recul * (1 - (CH.effets.recul || 0)) * (CH.bas ? 0.6 : 1), -1.2, 1.2); CH.yaw += rnd(-1, 1) * A.recul * 0.3; shake = Math.max(shake, A.recul * 2.5); return true; } return false;
}

// ---- Commandes : clavier et souris, ou doigts ----
const cht = new Set(); let lache = null; // état de la visée à rendre après un tir au relâchement
let gachette = false, coupDu = false, verrou = false, libre = false, stick = null, vueDoigt = null;
const enJeu = () => phase === 'chasse' && CH && !CH.pause;
let repriseT = -1e9; // une libération signalée juste après la reprise vient de la pause précédente
function verrouille() { if (matchMedia('(pointer: coarse)').matches) return; try { const p = cvs.requestPointerLock(); if (p && p.catch) p.catch(() => { libre = true; }); } catch (e) { libre = true; } }
document.addEventListener('pointerlockchange', () => { const v = document.pointerLockElement === cvs; if (v && !enJeu()) { verrou = false; document.exitPointerLock(); return; } if (verrou && !v && enJeu()) { if (performance.now() - repriseT < 1000) { verrou = false; libre = true; verrouille(); return; } pauseChasse(true); } verrou = v; if (v) libre = false; });
document.addEventListener('pointerlockerror', () => { libre = true; });
const gaucher = () => !!OPT.gauche && auDoigt(), coteManette = x => gaucher() ? x > innerWidth * 0.58 : x < innerWidth * 0.42; // la main qui marche
function tourne(dx, dy) { const k = 0.0023 * fovNow / 62 * (OPT.sens || 1); CH.yaw = angle(CH.yaw - dx * k); CH.pitch = clamp(CH.pitch - dy * k * (OPT.inv ? -1 : 1), -1.25, 1.25); }
addEventListener('mousemove', e => { if (enJeu() && CH.h.alive && (verrou || libre) && Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) tourne(e.movementX, e.movementY); }); // au delà de 400 : saut parasite du navigateur
let toucheT = -1e9, pointeur = 'mouse'; // après un toucher, le navigateur envoie un faux clic : il ne doit jamais tirer
for (const t of ['pointerdown', 'pointermove', 'touchstart']) addEventListener(t, e => { if (t === 'pointermove' && !e.movementX && !e.movementY) return; pointeur = t === 'touchstart' ? 'touch' : e.pointerType || 'mouse'; }, { capture: true, passive: true });
cvs.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') toucheT = performance.now(); }); cvs.addEventListener('touchend', e => { toucheT = performance.now(); if (enJeu() && e.cancelable) e.preventDefault(); });
cvs.addEventListener('mousedown', e => { if (!enJeu() || auDoigt() || pointeur !== 'mouse' || performance.now() - toucheT < 900) return; if (!verrou) verrouille(); if (e.button === 0) gachette = coupDu = true; if (e.button === 2) CH.vise = true; });
addEventListener('mouseup', e => { if (e.button === 0) gachette = false; if (e.button === 2 && CH) CH.vise = false; });
addEventListener('keyup', e => cht.delete(e.code)); addEventListener('blur', () => { cht.clear(); gachette = false; if (enJeu()) pauseChasse(true); });
function commande(c) {
  if (!enJeu()) return; const h = CH.h;
  if (c === 'pause') pauseChasse(true); if (!h.alive) return;
  if (c === 'vue') { CH.vue = CH.vue === 1 ? 3 : 1; REG.vue = String(CH.vue); snd('clic'); }
  if (c === 'bas') CH.bas = !CH.bas; if (c === 'arme2') changeArme(); if (c === 'radio') ouvreRadio(); if (c === 'recharge') recharger(); if (c === 'soin') soigner(); if (c === 'esquive') esquive(entree()); if (c === 'vise') CH.vise = !CH.vise; if (c === 'ecran') changeEcran();
  if (c === 'appeau') appeler(); if (c === 'piege' || c === 'appat') pose2(c); if (c === 'lampe') basculeLampe(); if (c === 'plus') $('chDoigt').classList.toggle('ouvert');
  if (c === 'carte') { CH.carte = !CH.carte; snd('clic'); }
  if (c === 'camp') { const r = agirCamp(); if (r) montreFin(r); }
}
addEventListener('keydown', e => {
  if (!enJeu() || e.ctrlKey || e.metaKey) return; cht.add(e.code); if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); else if (actionDe(e)) e.preventDefault(); if (e.repeat) return;
  const c = actionDe(e); if (c) commande(c); else if (e.code === 'Digit1' || e.code === 'Digit2') { if (CH.h.alive) changeArme(+e.code.slice(5) - 1); }
});
let moletteT = 0; // un cran de molette change d'arme ; la longue glissade d'un pavé tactile ne compte que pour un cran
function molette(e) { const t = performance.now(), libre = t - moletteT > 180 && e.timeStamp > moletteT; moletteT = t; if (libre && enJeu() && Math.abs(e.deltaY) > 1 && changeArme()) moletteT = performance.now(); }
function entree() { if (stick) return { x: stick.x, y: stick.y, court: Math.hypot(stick.x, stick.y) > 0.92 }; return { x: tenue('droite') - tenue('gauche'), y: tenue('avant') - tenue('arriere'), court: tenue('court') === 1 }; }
cvs.addEventListener('pointerdown', e => { if (!enJeu() || e.pointerType !== 'touch') return; if (coteManette(e.clientX) && !stick) stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, d: 0 }; else if (!vueDoigt) vueDoigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (stick && e.pointerId === stick.id) pousseManche(e.clientX, e.clientY); else if (vueDoigt && e.pointerId === vueDoigt.id && enJeu()) { tourneDoigt(e.clientX - vueDoigt.x, e.clientY - vueDoigt.y); vueDoigt.x = e.clientX; vueDoigt.y = e.clientY; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (stick && e.pointerId === stick.id) stick = null; if (vueDoigt && e.pointerId === vueDoigt.id) vueDoigt = null; });
const bDoigt = L => L.map(([c, l]) => `<button class="pxb d-${c}" data-c="${c}">${l}</button>`).join('');
$('chDoigt').innerHTML = bDoigt([['feu', 'Tirer'], ['esquive', 'Esquive'], ['recharge', 'Recharger'], ['bas', 'Baissé'], ['arme2', 'Changer'], ['plus', 'Plus'], ['pause', 'Pause']]) + `<div id="chPlus">${bDoigt([['photo', 'Photo'], ['soin', 'Bandage'], ['radio', 'Radio'], ['vue', 'Vue'], ['carte', 'Carte'], ['appeau', 'Appeau'], ['piege', 'Piège'], ['appat', 'Appât'], ['lampe', 'Lampe'], ['ecran', 'Écran']])}</div>`;
// Au doigt, « Tirer » vise tant qu'on appuie et tire au relâchement. Les armes automatiques visent et tirent dès l'appui.
let appui = null;
function presseFeu() { if (!enJeu() || !CH.h.alive) return; appui = { avant: CH.vise }; CH.vise = true; if (CH.A.auto) gachette = coupDu = true; }
function relacheFeu(tire) { const a = appui; appui = null; if (!a || !CH) return; gachette = false; if (CH.A.auto) CH.vise = a.avant; else if (tire && enJeu() && CH.h.alive) { coupDu = true; lache = a.avant; } else CH.vise = a.avant; }
// « Tirer » garde le doigt : en glissant dessus, on continue d'orienter le regard.
$('chDoigt').querySelectorAll('button').forEach(b => { const c = b.dataset.c; b.addEventListener('pointerdown', e => { e.preventDefault(); if (c === 'feu') { try { b.setPointerCapture(e.pointerId); } catch (x) { } if (!vueDoigt) vueDoigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; } if (c === 'feu') presseFeu(); else { commande(c); if (b.parentNode.id === 'chPlus') $('chDoigt').classList.remove('ouvert'); } }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { if (c === 'feu') relacheFeu(t === 'pointerup'); }); });
$('chInvite').onclick = () => commande('camp');

// ---- Boucle ----
let salon = null, hudC = 0;
function chasseFrame(dt) {
  if (salon) { stepSalon(dt); return; } if (phase !== 'chasse') return;
  if (!CH.pause) {
    if (libre && !verrou && mouse.x) { const m = innerWidth * 0.1, k = mouse.x < m ? -1 : mouse.x > innerWidth - m ? 1 : 0; if (k) tourne(k * 700 * dt, 0); } // sans verrouillage, le bord de l'écran fait tourner
    const r = stepChasse(dt, entree()); if (r) { montreFin(r); return; }
    if ((coupDu || gachette && !CH.A.semi) && CH.h.alive && CH.cd <= 0) feu(); coupDu = false; // un appui plus bref qu'une image compte quand même
    if (lache !== null) { CH.vise = lache; lache = null; } // tiré : on baisse l'arme
  }
  placeChasse(CH.pause ? 0 : dt); if ((hudC -= dt) <= 0) { hudC = 0.1; majChasse(); stepGuide(); }
}

// ---- Affichage ----
const htmlDe = {}; function pose1(id, h) { if (htmlDe[id] !== h) { htmlDe[id] = h; $(id).innerHTML = h; } }
function majChasse() {
  const h = CH.h, C = CH.C, A = CH.A, F = CH.fait, touch = matchMedia('(pointer: coarse)').matches;
  pose1('chBut', `<b class="or">${C.nom}</b>` + (C.cible ? Object.entries(C.cible).map(([t, n]) => `<div class="${(F[t] || 0) >= n ? 'bon' : ''}">${img(t)} ${DEFS[t].label} <b>${Math.min(n, F[t] || 0)} / ${n}</b></div>`).join('') : C.siege ? ligneSiege() : C.lieux ? Object.entries(C.lieux).map(([k, n]) => `<div class="${faitLieux(k) >= n ? 'bon' : ''}">${LIEUX[k].ic} ${LIEUX[k].nom} <b>${Math.min(n, faitLieux(k))} / ${n}</b></div>`).join('') : `<div>${CH.journal.length} prise(s)</div>`) + `<div class="dim">${pointsChasse()} points${CH.cycle ? ' · ' + texteHeure() : ''}</div>`);
  pose1('chVie', hudVie());
  pose1('chArme', `<span>${A.nom}<br><small>${A.calNom}</small></span><b>${ic('balle')} ${CH.rec > 0 ? '...' : CH.mag}<small> / ${CH.res}</small></b>${touch ? '' : `<span class="dim">${CH.armes.length > 1 ? kb('arme2') + ' ' + ARMES[CH.armes[1 - CH.slot].id].nom.toLowerCase() + ' ' : ''}${kb('radio')} radio ${kb('recharge')} recharger ${kb('carte')} carte ${kb('pause')} aide</span>`}`);
  const inv = !h.alive ? '' : CH.burin ? 'Burin : encore ' + Math.ceil(10 - CH.burin.t) + ' s, ne bouge pas' : CH.depece ? PARTS[CH.depece.part].verbe + ' : encore ' + Math.ceil(CH.depece.dur - CH.depece.t) + ' s, ne bouge pas' : motoPrete() ? (touch ? '▶ ' : kb('camp') + ' ') + 'appeler Lucas pour rentrer au camp' : CH.pres ? (touch ? '▶ ' : kb('camp') + ' ') + LIEUX[CH.pres.k].e : CH.carc ? (touch ? '▶ ' : kb('camp') + ' ') + (CH.carc.alive ? 't\'occuper de la bête endormie (' : 'examiner la carcasse (') + CH.carc.def.label.toLowerCase() + ')' : peutRentrer() && !presHabitant() ? (touch ? 'Terminer la chasse' : kb('camp') + ' terminer la chasse et rentrer') : CH.voisin ? (touch ? '▶ ' : kb('camp') + ' ') + motAborder(CH.voisin) + (METIER_CAMP[CH.voisin.k] && motAborder(CH.voisin).startsWith('parler') ? ' (' + METIER_CAMP[CH.voisin.k] + ')' : '') : CH.auMoteur ? (touch ? '▶ ' : kb('camp') + ' ') + 'monter dans le Kurwa, direction ' + destination().nom : CH.lu && traceEcrite() ? texteLu() : ''; $('chInvite').classList.toggle('info', !!CH.lu && !CH.pres && !CH.carc && !CH.voisin && !CH.auMoteur && !motoPrete() && !(peutRentrer() && !presHabitant())); pose1('chInvite', inv); $('chInvite').style.display = inv ? 'block' : 'none';
}
function texte(s, x, y, c, f = 'bold 10px monospace') { ox.font = police(f); ox.lineWidth = OPT.contraste ? 4 : 2.5; ox.lineJoin = 'round'; ox.strokeStyle = '#1a1c2c'; ox.strokeText(s, x, y); ox.lineWidth = 1; ox.fillStyle = c; ox.fillText(s, x, y); }
function drawChasse(dt) {
  ox.clearRect(0, 0, ov.width, ov.height); ox.textAlign = 'center'; ox.lineWidth = 1; const W = ov.width, T = ov.height, cx = W / 2, cy = T / 2, h = CH.h, N = niveauEcran();
  if (WX.id === 'pluie') { ox.strokeStyle = 'rgba(140,197,214,.55)'; ox.beginPath(); for (const d of drops) { d[1] += dt * 2.4 * d[2]; if (d[1] > 1) { d[1] = 0; d[0] = Math.random(); } ox.moveTo(d[0] * W, d[1] * T); ox.lineTo(d[0] * W + 1, d[1] * T + 11); } ox.stroke(); }
  for (const u of units) { // ce que l'animal pense de toi, seulement si tu peux le voir
    if (!u.b || !u.alive || u.capt) continue; const d = hyp(u, h), b = u.b; if (d > 45 || !voit(u, h)) continue;
    const ic = time - (b.alerteT || -9) < 1.6 ? '!' : b.st === 'elan' || (b.mord > 0 && isBig(u)) ? '!!' : b.st === 'bluff' ? '...' : b.al > 0.35 && b.al < 1 && (b.st === 'guet' || b.st === 'calme' || b.st === 'mange') ? '?' : ''; if (!ic) continue;
    const p = toScreen(u.x, u.y + (u.ud.top || 2) * (u.def.scale || 1) + 0.4, u.z); if (!p.hors) texte(ic, p.x, p.y, ic === '?' ? '#ffe08a' : '#ff6a55', 'bold 14px monospace');
  }
  for (const f of N < 2 ? floats : []) { const p = toScreen(f.x, f.y, f.z); if (!p.hors) texte(f.text, p.x, p.y, f.color); }
  if (!h.alive) return;
  if (CH.carte) { drawCarte(); return; } if (N < 2) dessineBulles();
  if (CH.A.lunette && CH.visK > 0.6) {
    const r = T * 0.44; ox.fillStyle = '#10111a'; ox.beginPath(); ox.rect(0, 0, W, T); ox.moveTo(cx + r, cy); ox.arc(cx, cy, r, 0, Math.PI * 2, true); ox.fill(); // sans le moveTo, une fente noire va du coin de l'écran au cercle
    ox.strokeStyle = '#1a1c2c'; ox.lineWidth = 3; ox.beginPath(); ox.arc(cx, cy, r, 0, 6.29); ox.stroke(); ox.lineWidth = 1;
    ox.beginPath(); ox.moveTo(cx - r, cy); ox.lineTo(cx - 5, cy); ox.moveTo(cx + 5, cy); ox.lineTo(cx + r, cy); ox.moveTo(cx, cy - r); ox.lineTo(cx, cy - 5); ox.moveTo(cx, cy + 5); ox.lineTo(cx, cy + r); ox.stroke(); ox.fillStyle = '#c4452e'; ox.fillRect(cx - 1, cy - 1, 2, 2);
  } else if (CH.A.look && CH.A.look.point && CH.visK > 0.8 && vueActive() === 1) { ox.fillStyle = 'rgba(255,60,40,.35)'; ox.fillRect(cx - 3, cy - 3, 6, 6); ox.fillStyle = '#ff3b28'; ox.fillRect(cx - 1.5, cy - 1.5, 3, 3); // là où part la balle, de jour comme de nuit
  } else if (CH.esq <= 0 && !(CH.visK > 0.8 && vueActive() === 1)) {
    const e = Math.round(3 + lerp(CH.A.disp, CH.A.vise, CH.visK) * (CH.v > 4 ? 1.8 : 1) * T * 0.9); ox.fillStyle = '#1a1c2c'; const tr = (x, y, w, k) => { ox.fillStyle = '#1a1c2c'; ox.fillRect(x - 1, y - 1, w + 2, k + 2); ox.fillStyle = '#fbf3d9'; ox.fillRect(x, y, w, k); };
    tr(cx - e - 5, cy, 5, 1); tr(cx + e, cy, 5, 1); tr(cx, cy - e - 5, 1, 5); tr(cx, cy + e, 1, 5);
  }
  if (N < 2) jumelles(cx, cy); if (CH.auto) { const p = N === 0 && CH.auto.loin && toScreen(CH.auto.x, floorY(CH.auto.x, CH.auto.z) + 3, CH.auto.z); if (p && !p.hors) texte('KURWA', p.x, p.y, '#a8dc62'); }
  if (CH.marque > 0) { ox.strokeStyle = CH.marqueT ? '#ff6a55' : '#ffffff'; ox.lineWidth = 1.5; ox.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ox.moveTo(cx + a * 4, cy + b * 4); ox.lineTo(cx + a * 9, cy + b * 9); } ox.stroke(); }
  // direction du dernier coup reçu, et voile rouge quand la vie baisse
  if (CH.coup) { const a = angle(Math.atan2(CH.coup.x - h.x, CH.coup.z - h.z) - CH.yaw); ox.strokeStyle = `rgba(255,69,51,${Math.min(1, CH.coup.t)})`; ox.lineWidth = 5; ox.beginPath(); ox.arc(cx, cy, 62, -Math.PI / 2 - a - 0.35, -Math.PI / 2 - a + 0.35); ox.stroke(); }
  const mal = Math.max(CH.coup ? CH.coup.t * 0.35 : 0, h.hp < h.maxHp * 0.35 ? 0.22 + (OPT.calme ? 0 : Math.sin(time * 5) * 0.06) : 0); if (mal > 0) { const g = ox.createRadialGradient(cx, cy, T * 0.35, cx, cy, W * 0.62); g.addColorStop(0, 'rgba(142,30,30,0)'); g.addColorStop(1, `rgba(168,40,40,${mal * 1.6})`); ox.fillStyle = g; ox.fillRect(0, 0, W, T); }
  yeuxDansLaNuit();
  // boussole : camp, piste, menaces, vent
  if (N === 2) { dessineBruits(cx, T * 0.62); return; }
  const pt = auDoigt(), w = Math.min(150, W * (pt ? 0.14 : 0.33)), by = pt ? 10 : 14, E = OPT.txt, sx = a => cx - a / 1.25 * w; let vise = null; ox.fillStyle = OPT.contraste ? '#0b0c14' : pt ? 'rgba(26,28,44,.35)' : 'rgba(26,28,44,.9)'; if (pt) ox.fillRect(cx - w, by - 6 * E, w * 2, 10 * E); else { ox.fillRect(cx - w, by - 9 * E, w * 2, 15 * E); ox.fillRect(cx + w + 3, by - 9 * E, 26 * E, 15 * E + 11 * E); }
  const cran = (x, z) => angle(Math.atan2(x - h.x, z - h.z) - CH.yaw);
  for (const [l, a] of [['N', Math.PI], ['E', Math.PI / 2], ['S', 0], ['O', -Math.PI / 2]]) { const q = angle(a - CH.yaw); if (Math.abs(q) < 1.2) texte(l, sx(q), by + 2, '#fbf3d9'); }
  const mk = (x, z, s, c, nom) => { const a = cran(x, z), q = clamp(a, -1.18, 1.18); if (nom && Math.abs(a) < 0.16 && (!vise || Math.abs(a) < vise.a)) vise = { a: Math.abs(a), nom: nom + ', ' + Math.round(Math.hypot(x - h.x, z - h.z) / 5) * 5 + ' m', c }; texte(s, sx(q), by + 2, c, 'bold 11px monospace'); };
  for (const l of N ? [] : CH.lieux) if (!l.fait && (Math.hypot(l.x - h.x, l.z - h.z) < 45 || l.k === 'page' && l.vu)) mk(l.x, l.z, LIEUX[l.k].ic, LIEUX[l.k].c, LIEUX[l.k].nom); mk(CH.camp.x, CH.camp.z, '⌂', '#a8dc62', 'Camp'); if (!N && CH.repere) mk(CH.repere.x, CH.repere.z, REPERES[CH.repere.k].ic, REPERES[CH.repere.k].c, REPERES[CH.repere.k].nom); for (const l of N ? [] : (CH.tas || []).concat(CH.rel || [])) if (!l.fait && Math.hypot(l.x - h.x, l.z - h.z) < 35) mk(l.x, l.z, LIEUX[l.k].ic, LIEUX[l.k].c, LIEUX[l.k].nom); if (CH.auto && CH.auto.loin) mk(CH.auto.x, CH.auto.z, 'K', '#a8dc62', 'Kurwa'); if (CH.indice) mk(CH.indice.x, CH.indice.z, '?', '#ffe08a', 'Piste, environ'); if (!N) for (const u of CH.colliers || []) if (u.alive && !u.capt) mk(u.x, u.z, '●', '#ff9a3b', 'Collier, ' + u.def.label.toLowerCase()); for (const u of units) if (u.b && u.alive && u.b.cible === h && !u.capt && hyp(u, h) < 30) mk(u.x, u.z, '▼', '#ff6a55');
  const va = angle(Math.atan2(wind.x, wind.z) - CH.yaw), vx = cx + w + (pt ? 10 : 3 + 13 * E); if (vise) texte(vise.nom, cx, by + 7 * E + 9 * E, vise.c); dessineBruits(cx, T * 0.62); ox.save(); ox.translate(vx, by - 1); ox.rotate(-va); ox.strokeStyle = '#8cc5d6'; ox.lineWidth = 2; ox.beginPath(); ox.moveTo(0, 6); ox.lineTo(0, -6); ox.lineTo(-3, -2); ox.moveTo(0, -6); ox.lineTo(3, -2); ox.stroke(); ox.restore(); ox.font = police('bold 8px monospace'); ox.fillStyle = '#c8ecf7'; if (!pt) ox.fillText('VENT', vx, by + 14 * E);
}

// ---- Écrans : préparation, pause, bilan ----
const TEINTES = {
  skin: [0xf4d3b0, 0xe0b07a, 0xb8814e, 0x8a5a3a, 0x5d3b2a], hair: [0x3b2a22, 0x1a1c2c, 0x744630, 0xe0a042, 0xc4452e, 0xc8c8cc],
  etoffe: [0xb8814e, 0x6b5a3e, 0x5d3b2a, 0x3e6b2f, 0x5a8a3a, 0x3b6d8f, 0x8e2c25, 0xe8743b, 0xf2c14e, 0x4a3a5a, 0x4a4a52, 0xf4e8c1],
};
const NOM_TEINTE = { 0xf4d3b0: 'claire', 0xe0b07a: 'dorée', 0xb8814e: 'sable', 0x8a5a3a: 'brune', 0x5d3b2a: 'brun foncé', 0x3b2a22: 'châtain foncé', 0x1a1c2c: 'noir', 0x744630: 'châtain', 0xe0a042: 'blond', 0xc4452e: 'roux', 0xc8c8cc: 'gris clair', 0x6b5a3e: 'kaki', 0x3e6b2f: 'vert foncé', 0x5a8a3a: 'vert', 0x3b6d8f: 'bleu', 0x8e2c25: 'rouge', 0xe8743b: 'orange', 0xf2c14e: 'jaune', 0x4a3a5a: 'violet', 0x4a4a52: 'gris', 0xf4e8c1: 'crème' };
let ongPerso = 'corps', habit = 'hat';
const HABITS = { hat: 'Coiffe', vest: 'Veste', shirt: 'Chemise', pants: 'Pantalon', sac: 'Sac' };
const nuancier = (name, list, cur) => `<div class="rang teintes" data-g="${name}">` + list.map(c => `<button class="tn${c === +cur ? ' on' : ''}" data-v="${c}" id="${name}_${c}" aria-label="${NOM_TEINTE[c] || 'couleur'}" title="${NOM_TEINTE[c] || ''}" aria-pressed="${c === +cur}" style="background:#${c.toString(16).padStart(6, '0')}"></button>`).join('') + '</div>';
let onglet = 'recit', cleSalon = '';
function installeSalon() { // le chasseur pose devant son camp, sur la carte choisie
  const cle = REG.carte + REG.meteo; if (cle !== cleSalon || !salon) { if (salon && salon.mesh) scene.remove(salon.mesh); /* sinon l'ancien mannequin reste dans le décor de la chasse */ clearAll(); gameMode = 'chasse'; CH = null; rendSoleil(); applyMap({ map: REG.carte }); setWeather(REG.meteo); postMat.uniforms.fog.value = 0; const c = campPos(); salon = { camp: { x: c[0], z: c[1] }, rot: 0, mesh: null }; faitLointain(); poseCamp(); cleSalon = cle; for (const L of [trees, grass]) for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x - c[0], L[i].z - c[1] + 6) < 11) { L === trees ? oteArbre(L[i]) : scene.remove(L[i].m); L.splice(i, 1); } }
  sun.position.set(-12, 34, -34); // de face, pour voir le personnage
  if (salon.mesh) scene.remove(salon.mesh); videEtuis(); if (bras) { scene.remove(bras); bras = null; } const m = salon.mesh = onglet === 'armes' ? maquetteArme(armeDe(vitrine(), cfgVue(vitrine()))) : heroMesh(), x = salon.camp.x + 0.5, z = salon.camp.z - 5; m.position.set(x, floorY(x, z) + (m.userData.maquette ? 1.45 : 0), z); m.rotation.y = Math.PI + 0.35; scene.add(m);
}
function stepSalon(dt) {
  const m = salon.mesh, p = $('page').getBoundingClientRect(), large = innerWidth > 720; salon.rot += dt; if (m.userData.maquette) { m.rotation.y = Math.PI / 2 + Math.sin(salon.rot * 0.5) * 0.45; m.rotation.x = 0; } else { m.rotation.y = Math.PI + 0.3 + Math.sin(salon.rot * 0.5) * 0.7; const ud = m.userData; ud.head.rotation.y = Math.sin(salon.rot * 0.9) * 0.25; }
  const bm = m.userData.maquette ? 1.45 : 0; CP.position.set(m.position.x, m.position.y - bm + 1.9, m.position.z - (large ? 5.4 : 7)); CP.lookAt(m.position.x, m.position.y - bm + (large ? 1.35 : 1.3), m.position.z); CP.setViewOffset(innerWidth, innerHeight, large ? -p.right / 2 : 0, large ? 0 : (innerHeight - p.top) / 2, innerWidth, innerHeight); reglePersp(large ? 40 : 62); CP.updateMatrixWorld();
  for (const o of decorLoin) if (o.userData.ciel) o.position.set(CP.position.x, 0, CP.position.z);
}
function showChasse(o) {
  rendReglages(); if (o) onglet = o; if (onglet !== 'armes') { essaiArme = null; REG.vitrine = ''; rangeArmes(REG); } phase = 'menu'; $('chasse').style.display = 'none'; setBars(); installeSalon(); if (LOOK.hatK === 'aucun' && habit === 'hat') habit = 'vest'; SAVE.chasse.look = LOOK; SAVE.chasse.reg = REG; save(); const S = SAVE.chasse, C = CONTRATS[REG.contrat], A = ARMES[REG.arme];
  const h = onglet === 'recit' ? ongletRecit() : onglet === 'ile' ? ongletIle() : onglet === 'armes' ? ongletArmes() : onglet === 'geode' ? ongletGeode() : onglet === 'gibier' ? ongletGibier() : onglet === 'camp' ? ongletCamp() : onglet === 'perso' ? `<h3>Nom</h3><div class="rang"><input id="chNom" maxlength="16" value="${esc(LOOK.nom)}" aria-label="Nom du chasseur"><button class="pxb mini" id="chHasard">Au hasard</button></div>
      <div class="rang onglets2"><button class="pxb${ongPerso === 'corps' ? ' on' : ''}" id="per_corps">Visage et carrure</button><button class="pxb${ongPerso === 'tenue' ? ' on' : ''}" id="per_tenue">Tenue</button><button class="pxb${ongPerso === 'gaspard' ? ' on' : ''}" id="per_gaspard">Chez Gaspard</button></div>
      ${ongPerso === 'corps' ? `<h3>Silhouette</h3>${opts('silhouette', [['h', 'Chasseur'], ['f', 'Chasseuse']], LOOK.silhouette || 'h')}<h3>Peau</h3>${nuancier('skin', TEINTES.skin, LOOK.skin)}<h3>Cheveux</h3>${opts('coupe', [['court', 'Courts'], ['long', 'Longs']], LOOK.coupe)}${nuancier('hair', TEINTES.hair, LOOK.hair)}
      <h3>Visage</h3>${opts('face', [['rien', 'Rien'], ['barbe', 'Barbe'], ['moustache', 'Moustache'], ['lunettes', 'Lunettes'], ['cigare', 'Cigare']], LOOK.face)}<h3>Carrure</h3>${opts('carrure', [['fine', 'Fine'], ['moyenne', 'Moyenne'], ['large', 'Large']], LOOK.carrure)}`
      : ongPerso === 'gaspard' ? blocGaspard() : `${tenueMise() ? '<p class="dim">Tu portes une tenue de Gaspard : ces réglages se verront quand tu l\'enlèveras.</p>' : ''}<h3>Coiffe</h3>${opts('hatK', [['aucun', 'Tête nue'], ['stetson', 'Stetson'], ['casquette', 'Casquette'], ['colonial', 'Colonial'], ['casque', 'Casque'], ['capuche', 'Camouflage'], ['masque', 'Masque']], LOOK.hatK)}
      <h3>Couleur de</h3><div class="rang">${Object.entries(HABITS).filter(([k]) => k !== 'hat' || LOOK.hatK !== 'aucun').map(([k, n]) => `<button class="pxb${k === habit ? ' on' : ''}" id="hab_${k}">${n}</button>`).join('')}</div>${nuancier(habit, TEINTES.etoffe, LOOK[habit])}`}`
    : onglet === 'trophees' ? `<p>${S.n} sortie(s).</p>${blocRecords()}${blocAlbum()}${Object.keys(S.troph).length ? '<div class="grille">' + Object.entries(S.troph).sort((a, b) => DEFS[b[0]].cost - DEFS[a[0]].cost).map(([t, n]) => `<div class="unite">${img(t)}<b>${DEFS[t].label}</b>${n}</div>`).join('') + '</div>' : '<p class="dim">Aucun trophée pour l\'instant. Seules les chasses terminées au camp comptent.</p>'}<h3>Records</h3><table>${Object.entries(CONTRATS).filter(([, c]) => !c.recit).map(([k, c]) => `<tr><td>${c.nom}</td><td>${S.rec[k] ? S.rec[k] + ' points' : 'à faire'}</td></tr>`).join('')}</table>${blocGeologie()}${blocBestiaire(S)}`
    : `<h3>1. Le contrat</h3>${cartesContrat(S)}<p>${C.desc}</p>${C.cible ? sensIcones(Object.keys(C.cible)[0]) + `<p class="dim">${ic('mire')} <b>Où viser.</b> ${POINT_FAIBLE[Object.keys(C.cible)[0]]}</p>` : ''}${S.rec[REG.contrat] ? `<p class="bon">Record : ${S.rec[REG.contrat]} points.</p>` : ''}
      ${blocDefis()}
      ${blocTerritoires()}<h3>${ouvertAu('territoires') ? 3 : 2}. L'équipement</h3>${pli('Arme d\'épaule : ' + A.nom, `${cartesArme()}<p class="dim">${A.desc}</p><p><b>${armeDe(REG.arme).calNom}</b> <button class="pxb mini" id="chArmu">Régler les armes</button></p>`, !auDoigt())}${pli('Arme de poing : ' + (REG.poing ? ARMES[REG.poing].nom : 'aucune'), `${cartesArme(true)}<p class="dim">${REG.poing ? ARMES[REG.poing].desc : 'Rien à la ceinture.'}</p>`, !auDoigt())}${pli('Compagnon : ' + AMIS[REG.ami].nom, blocAmi(), !auDoigt())}
      ${pli('Réglages avancés : ' + [REG.taille === 'vaste' ? 'vaste' : 'réduite', REG.meteo === 'cycle' ? 'jour et nuit' : WEATHER[REG.meteo].name.toLowerCase(), CH_DIFF[REG.diff].nom.toLowerCase()].join(', '), `<h3>Étendue</h3>${opts('taille', [['vaste', 'Vaste', '200 m de côté, avec des lieux à découvrir'], ['courte', 'Réduite', 'La carte de bataille, pour une partie brève']], REG.taille)}<h3>Temps</h3>${opts('meteo', [['cycle', 'Jour et nuit', 'Départ à 15 h, une heure de jeu dure 30 s']].concat(Object.entries(WEATHER).map(([k, v]) => [k, v.name])), REG.meteo)}
      <h3>Difficulté</h3>${opts('diff', Object.entries(CH_DIFF).map(([k, v]) => [k, v.nom]), REG.diff)}<h3>Vue de départ</h3>${opts('vue', [['1', 'Première personne'], ['3', 'Troisième personne']], REG.vue)}`)}`;
  const garde = page === 'chasse' ? $('page').scrollTop : 0;
  show('chasse', `<h2>Chasser</h2><div class="rang onglets">${[['recit', 'Récit'], ['chasse', 'Chasse libre'], ['armes', 'Armurerie'], ['geode', 'Géode' + (geode().sac.length ? ' (' + geode().sac.length + ')' : '')], ['gibier', 'Gibier' + (gibier().length ? ' (' + gibier().length + ')' : '')], ['camp', 'Table et musique'], ['perso', 'Ton chasseur'], ['trophees', 'Trophées'], ['ile', 'L\'île']].map(([k, l]) => `<button class="pxb${k === onglet ? ' on' : ''}" id="ong_${k}">${l}</button>`).join('')}</div>${h}
    <div class="pied"><button class="pxb" id="retour">Retour</button>${onglet === 'recit' && recit().chap < CHAPITRES.length ? `<button class="pxb go" id="recGo">Jouer le chapitre ${recit().chap + 1}</button>` : '<button class="pxb go" id="chGo">Partir en chasse libre</button>'}</div>`); $('page').scrollTop = garde;
  $('ecran').classList.add('salon'); lieRecit(); for (const k of ['recit', 'chasse', 'armes', 'geode', 'gibier', 'camp', 'perso', 'trophees', 'ile']) on('ong_' + k, () => { page = ''; dernierMot = null; showChasse(k); });
  on('chArmu', () => { page = ''; showChasse('armes'); }); if (onglet === 'chasse') lieDefis(); if (onglet === 'armes') lieArmes(); else if (onglet === 'geode') lieGeode(); else if (onglet === 'gibier') lieGibier(); else if (onglet === 'camp') lieCamp(); else bindOpts(onglet === 'perso' ? LOOK : REG, k => { if (onglet === 'perso' && LOOK[k] !== '' && !isNaN(LOOK[k])) LOOK[k] = +LOOK[k]; showChasse(); });
  lieGaspard(); for (const k of ['corps', 'tenue', 'gaspard']) on('per_' + k, () => { ongPerso = k; showChasse(); }); for (const k in HABITS) on('hab_' + k, () => { habit = k; showChasse(); });
  const n = $('chNom'); if (n) n.onchange = () => { LOOK.nom = n.value.trim() || 'Chasseur'; save(); };
  on('chHasard', () => { const e = () => pick(TEINTES.etoffe); Object.assign(LOOK, { skin: pick(TEINTES.skin), hair: pick(TEINTES.hair), coupe: pick(['court', 'long']), face: pick(['rien', 'barbe', 'moustache', 'lunettes', 'cigare']), carrure: pick(['fine', 'moyenne', 'large']), hatK: pick(['aucun', 'stetson', 'casquette', 'colonial', 'casque', 'capuche', 'masque']), hat: e(), vest: e(), shirt: e(), pants: e(), sac: e() }); showChasse(); });
  on('retour', quitteChasse); on('chGo', () => { if (n) LOOK.nom = n.value.trim() || 'Chasseur'; save(); demarreChasse(); });
}
function fermeSalon() { if (salon && salon.mesh) scene.remove(salon.mesh); salon = null; cleSalon = ''; rendSoleil(); $('ecran').classList.remove('salon'); }
function demarreChasse() {
  pleinEcran();
  if (CONTRATS[REG.contrat].lieux) REG.taille = 'vaste'; fermeSalon(); hideScreen(); clearAll(); monteTerritoire(REG); fondCarte = null; setWeather(REG.meteo); postMat.uniforms.fog.value = 0; faitLointain(); lanceChasse(REG); faitBras(REG.arme);
  phase = 'chasse'; setBars(); for (const k in htmlDe) delete htmlDe[k]; cht.clear(); gachette = coupDu = false; stick = vueDoigt = null; camY = 0; $('chasse').style.display = 'block'; document.body.classList.add('achasse'); verrouille(); majChasse(); say((chapitre() ? 'Chapitre ' + (REG.recit + 1) + ', ' + chapitre().titre : CH.C.nom) + '. ' + (chapitre() ? chapitre().but : CH.C.cible ? 'La carte montre les zones où se tient ton gibier. Garde le vent de face.' : 'Rapporte ce que tu veux.'), 5); initGuide();
}
function metsPause(v) { // fige la chasse le temps d'un écran posé par-dessus
  CH.pause = v; gachette = false; cht.clear(); stick = null; if (!v) { hideScreen(); repriseT = performance.now(); verrouille(); } else if (document.exitPointerLock && verrou) { verrou = false; document.exitPointerLock(); }
}
function pauseChasse(v) {
  if (!CH || phase !== 'chasse') return; CH.pause = v; gachette = false; cht.clear(); stick = null; if (!v) { hideScreen(); repriseT = performance.now(); verrouille(); return; } if (document.exitPointerLock && verrou) { verrou = false; document.exitPointerLock(); }
  const touch = auDoigt();
  show('chpause', `<h2>Pause</h2><p><b class="or">But.</b> ${chapitre() ? chapitre().but : CH.C.desc}</p>${touch ? `<p>Pouce ${gaucher() ? 'droit' : 'gauche'} : marcher, hors du cercle pour courir. « Tirer » : appuie pour viser, glisse pour suivre la bête, lève pour tirer. Pour renoncer, touche « Ne pas tirer » avec l’autre pouce. Pouce ${gaucher() ? 'gauche' : 'droit'} : regarder.</p>` : tableTouches()}
    ${pli('Aide de chasse', `${pli('Lire la boussole', signesBoussole())}${pli('Tenir la mire', `<p>En visant, la mire bouge puis se pose au bout d\'une seconde. Tu as quatre à cinq secondes pour tirer avant de manquer d\'air. Accroupi, ou contre un tronc ou un rocher, tu trembles bien moins.</p><p>La balle tombe avec la distance : presque rien à 50 m, sensible au delà de 80, davantage avec une arme de poing. En facile, la mire ne bouge pas et la balle va tout droit.</p>`)}
    ${pli('Trophées et bêtes blessées', `<p>Pour un trophée, choisis un adulte du bon sexe, évite la tête et la chevrotine, puis prélève le trophée sur la carcasse. Le bestiaire dit à quoi reconnaître mâles et femelles.</p><p>Une bête blessée que tu abandonnes te retire des points. Elle peut revenir plus tard, boiteuse et méfiante.</p>`)}
    ${pli('Tirer à travers les plantes', `<p>Une balle perd sa force sur l\'épaisseur de bois qu\'elle traverse. En plein cœur d\'un conifère, un fusil s\'arrête. Sur le bord, ou plus haut là où le tronc est fin, il peut passer.</p><p>Le cycas et la fougère arborescente sont mous. Le ginkgo et l\'araucaria sont durs. L\'herbe et les feuilles freinent à peine.</p><p>Le fusil à lunette traverse presque tout, l\'arme de poing presque rien. Un tronc trop touché finit par tomber, dans le sens du tir.</p>`)}
    ${pli('Rester caché', `<p>${ic('oeil0')} <b>La vue.</b> Accroupi, dans les herbes, derrière un tronc ou un rocher, tu disparais presque.</p><p>${ic('oreille')} <b>L'ouïe.</b> Courir s'entend de loin. Accroupi, presque pas.</p><p>${ic('nez')} <b>L'odorat.</b> Ton odeur suit le vent. Approche avec le vent de face.</p><p>Marche sur des empreintes pour les lire : elles précisent la piste.</p>`)}${pli('Lire le terrain', `<p><b>${geoDe().roche}.</b> ${geoDe().desc}</p><p>Un affleurement (◆ sur la carte) se lit au marteau et rapporte des points. Fougères arborescentes et prêles poussent près de l'eau.</p>`)}${pli('Lire un groupe', `<p><b>Troupeau.</b> Une bête garde la tête haute : c'est la sentinelle. Si elle te voit, tous le savent. Les petits restent au centre, ne rapportent rien, et leurs parents les défendent.</p><p><b>Meute.</b> Un raptor se montre, les autres passent sur tes flancs. Adosse-toi à un rocher. Quand il en reste un tiers, ils s'enfuient.</p><p><b>Grand prédateur.</b> Seul, il te teste d'abord. Fais-lui face sans courir : il renonce plus d'une fois sur deux.</p><p><b>Carcasse.</b> Elle attire les compsognathus, puis plus gros. Bon affût, mauvais pique-nique.</p>`)}${pli('Où viser', `<p><b>Cœur et poumons</b>, derrière l'épaule, en milieu de corps : la bête s'enfuit, puis tombe. Suis le sang.</p><p><b>Tête</b> : le cerveau est minuscule, et l'os fait ricocher les balles qui frôlent.</p><p><b>Patte</b> : elle boite, court moins vite et ne charge plus.</p>${CH.C.cible ? `<p class="or">${DEFS[Object.keys(CH.C.cible)[0]].label} : ${POINT_FAIBLE[Object.keys(CH.C.cible)[0]]}</p>` : ''}`)}`)}
    <div class="pied">${boutonPlein('chPlein')}<button class="pxb" id="chOpt">Options</button><button class="pxb" id="chStop">Quitter la mission</button><button class="pxb go" id="chRep">Reprendre</button></div>`);
  on('chPlein', basculePlein); on('chOpt', () => showOptions(() => pauseChasse(true))); on('chRep', () => pauseChasse(false)); deuxFois('chStop', 'Appuie encore : tu gardes 40 % des points', () => montreFin(finChasse(false)));
}
function montreFin(r) {
  $('chasse').style.display = 'none';  CH.pause = true; gachette = false; if (document.exitPointerLock && verrou) { verrou = false; document.exitPointerLock(); } snd(r.ok ? 'victoire' : 'defaite'); const L = r.journal, best = L.slice().sort((a, b) => b.dist - a.dist)[0], mort = !CH.h.alive; document.body.classList.remove('achasse');
  const suite = finGuide(r) + epitaphe(r) + clotChapitre(r) + bilanPort(r), ch = chapitre(), avance = r.ok && (ch || r.contrat === 'apprendre');
  show('chfin', `<h1>${r.ok ? 'CHASSE RÉUSSIE' : mort ? 'TU ES MORT' : 'CHASSE ABANDONNÉE'}</h1><p>${mort ? (r.tueur ? 'Tué par : ' + r.tueur.def.label.toLowerCase() + '. ' : '') + 'Tes trophées sont perdus.' : r.ok ? CONTRATS[r.contrat].nom + ', en ' + clock(r.time) + '.' : 'Tes trophées restent sur place.'}</p>
    ${L.length ? '<table>' + L.map(j => `<tr><td>${DEFS[j.type].label}</td><td class="dim">${[j.nom, j.taille ? metres(j.type, j.taille) + ', ' + j.med : '', causeMort(j), j.surpris ? 'par surprise' : '', Math.round(j.dist) + ' m'].filter(Boolean).join(', ')}</td><td>${j.pts}</td></tr>`).join('') + '</table>' : '<p class="dim">Aucune prise.</p>'}
    ${r.bonus - (r.prime || 0) > 0 ? `<p>Découvertes et primes : <b>${r.bonus - (r.prime || 0)}</b></p>` : ''}${r.bilan || ''}<p><b class="or">${r.pts} points</b>${r.solde !== undefined ? ` <span class="dim">(${r.solde} à dépenser à l'armurerie)</span>` : ''}${r.ok ? '' : r.brut ? ' (sur ' + r.brut + ', faute d\'être rentré au camp)' : ''}${r.record ? ' · <span class="bon">Nouveau record</span>' : ''}</p><p class="dim">${r.tirs} tir(s), ${r.tirs ? Math.round(r.touches / r.tirs * 100) : 0} % au but${best ? ', plus loin : ' + Math.round(best.dist) + ' m' : ''}.</p>${(r.succes || []).map(n => `<p class="bon">Succès : ${n}</p>`).join('')}
    ${bilanKayoux(r)}${bilanGibier(r)}${suite}<div class="pied"><button class="pxb" id="chAvis">Donner mon avis</button><button class="pxb" id="chMenu">Menu</button><button class="pxb${avance ? ' go' : ''}" id="chPrep">${ch || r.contrat === 'apprendre' ? 'Suite du récit' : 'Préparer une autre chasse'}</button><button class="pxb${avance ? '' : ' go'}" id="chRe">Recommencer</button></div>`, !suite);
  on('chGeode', () => { $('chasse').style.display = 'none'; salon = null; showChasse('geode'); }); on('chAvis', ouvreAvis); on('chScore', () => navigator.clipboard.writeText(r.partage).then(() => { $('chScore').textContent = 'Copié'; }, () => { prompt('Copie ce texte', r.partage); })); on('chMenu', quitteChasse); on('chPrep', () => { $('chasse').style.display = 'none'; salon = null; showChasse(ch || r.contrat === 'apprendre' ? 'recit' : 'chasse'); }); on('chRe', demarreChasse);
}
function quitteChasse() { // rend l'écran et la caméra au reste du jeu
  if (document.exitPointerLock && document.pointerLockElement) { verrou = false; document.exitPointerLock(); } rendReglages(); fermeSalon(); videEtuis(); if (bras) { scene.remove(bras); bras = null; } campObj.forEach(m => scene.remove(m)); campObj = []; retireLointain(); CH = null; phase = 'menu'; $('chasse').style.display = 'none'; $('guide').style.display = 'none'; document.body.classList.remove('achasse'); vueCam = camera; postMat.uniforms.persp.value.set(0, 0, 0); mapReady = false; showMenu(); // showMenu remet la météo, donc le fond
}
