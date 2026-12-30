// ================= Chasse à pied : règles, armes, comportement des animaux =================
// Le joueur incarne un chasseur (CH.h). Les animaux n'utilisent pas l'IA de bataille :
// chacun a un petit cerveau (u.b) avec un état et un niveau d'alerte.
const ARMES = {
  fusil: { role: 'Polyvalent', meca: 'Verrou, magasin fixe', nom: 'Fusil de chasse', desc: 'Polyvalent. Cinq coups, bon à toute distance.', gun: 'fusil', pen: 1.15, len: 1.15, w: 0.09, dmg: 4, mag: 5, res: 25, cd: 0.95, rec: 2, disp: 0.022, vise: 0.0015, zoom: 36, bruit: 42, son: 'lourd', recul: 0.035 },
  lunette: { role: 'Très loin', meca: 'Verrou, chargeur amovible', nom: 'Fusil à lunette', desc: 'Neuf de dégâts, perce les cuirasses. Lent, et inutilisable sans viser.', gun: 'lunette', pen: 2.6, len: 1.6, w: 0.08, dmg: 9, mag: 3, res: 12, cd: 1.7, rec: 2.8, disp: 0.06, vise: 0, zoom: 13, lunette: true, perce: true, bruit: 55, son: 'lourd', recul: 0.06 },
  pompe: { role: 'Très près', meca: 'Pompe, magasin tubulaire', nom: 'Fusil à pompe', desc: 'Huit plombs. Arrête une charge à dix pas, inutile au delà de vingt-cinq mètres.', gun: 'pompe', pen: 0.5, len: 0.95, w: 0.13, dmg: 1.4, plombs: 8, mag: 6, res: 30, cd: 0.85, rec: 2.4, disp: 0.05, vise: 0.032, zoom: 48, portee: 26, bruit: 38, son: 'pompe', recul: 0.05 },
  aiguille: { role: 'Endort', meca: 'Gaz comprimé, un coup à la fois', nom: 'Fusil hypodermique', desc: 'Silencieux. Endort au lieu de tuer : une capture rapporte 60 % de points en plus, mais il faut plusieurs fléchettes, et quelques secondes avant qu\'elle tombe.', gun: 'aiguille', pen: 0.3, len: 1.35, w: 0.07, dmg: 0.2, dose: 1, mag: 4, res: 28, cd: 1, rec: 2, disp: 0.02, vise: 0.002, zoom: 32, bruit: 6, son: 'flechette', recul: 0.012, trace: 0x7ad0ff },
  levier: { role: 'Cadence', meca: 'Levier de sous-garde, magasin tubulaire', prix: 500, nom: 'Carabine à levier', desc: 'Sept coups presque sans quitter la mire. Moins de punch et de portée que le fusil : bonne en sous-bois, juste contre un gros.', gun: 'levier', pen: 0.95, len: 1.02, w: 0.08, dmg: 3.1, mag: 7, res: 35, cd: 0.52, rec: 2.7, disp: 0.017, vise: 0.0032, zoom: 42, bruit: 37, son: 'lourd', recul: 0.028 },
  revolver: { role: 'Léger', poing: true, meca: 'Barillet, double action', prix: 400, nom: 'Revolver de chasse', desc: 'Il laisse les jambes libres : tu marches 15 % plus vite. Au delà de trente mètres, c\'est surtout du bruit.', gun: 'revolver', pen: 0.75, len: 0.78, w: 0.08, dmg: 2.7, mag: 6, res: 36, cd: 0.4, rec: 2.1, disp: 0.019, vise: 0.008, zoom: 48, portee: 42, bruit: 35, son: 'lourd', recul: 0.045, poids: 1.15 },
  pistolet: { role: 'Poing, 15 coups', meca: 'Culasse, chargeur dans la poignée', poing: true, nom: 'Pistolet 9 mm', desc: 'Quinze coups, un par pression. Se dégaine en un clin d\'œil. Sur plus gros qu\'un raptor, ça chatouille.', gun: 'pistolet', pen: 0.4, len: 0.6, w: 0.07, dmg: 1.2, mag: 15, res: 45, cd: 0.17, rec: 1.5, disp: 0.022, vise: 0.007, zoom: 50, portee: 34, bruit: 30, son: 'lourd', recul: 0.018, poids: 1.1, semi: true },
  p45: { role: 'Poing, cogne', meca: 'Culasse, simple action', poing: true, prix: 350, nom: 'Pistolet .45', desc: 'Huit grosses balles lentes. Le dessin date de 1911, Damien aussi dit qu\'il date de 1911.', gun: 'pistolet', pen: 0.55, len: 0.64, w: 0.07, dmg: 2.1, mag: 8, res: 32, cd: 0.24, rec: 1.7, disp: 0.02, vise: 0.007, zoom: 50, portee: 34, bruit: 32, son: 'lourd', recul: 0.032, poids: 1.08, semi: true },
  magnum: { role: 'Poing, lourd', meca: 'Emprunt de gaz, culasse rotative', poing: true, prix: 900, nom: 'Pistolet .50 AE', desc: 'Sept cartouches grosses comme le pouce. Arrête un raptor en vol et te rappelle que tu as des poignets.', gun: 'pistolet', pen: 1.0, len: 0.74, w: 0.09, dmg: 3.9, mag: 7, res: 21, cd: 0.45, rec: 2, disp: 0.022, vise: 0.008, zoom: 46, portee: 40, bruit: 48, son: 'lourd', recul: 0.07, poids: 1.03, semi: true },
  howdah: { role: 'Poing, dernier recours', meca: 'Deux canons courts, deux détentes', poing: true, prix: 800, nom: 'Howdah', desc: 'Le pistolet des chasseurs de tigres : deux canons à bascule, pour quand la bête est déjà sur toi. À dix pas, sans pareil. À trente, décoratif.', gun: 'howdah', pen: 1.4, len: 0.55, w: 0.1, dmg: 6, mag: 2, res: 14, cd: 0.3, rec: 2.4, disp: 0.04, vise: 0.016, zoom: 50, portee: 22, bruit: 52, son: 'lourd', recul: 0.09, poids: 1.05 },
  arbalete: { role: 'Silencieuse', meca: 'Arc à poulies, corde armée au pied', prix: 700, nom: 'Arbalète', desc: 'Presque muette, et la lame fait beaucoup saigner. Un seul carreau à la fois : si tu rates, tu as deux secondes pour y réfléchir.', gun: 'arbalete', pen: 1.2, len: 0.98, w: 0.08, dmg: 5.5, mag: 1, res: 18, cd: 0.4, rec: 2.3, disp: 0.02, vise: 0.0026, zoom: 34, portee: 62, bruit: 5, son: 'flechette', recul: 0.012, sang: 1.45, trace: 0xf4e8c1 },
  ar: { role: 'Semi-auto', meca: 'Emprunt de gaz, un coup par pression', prix: 900, nom: 'Carabine AR', desc: 'Vingt coups précis, un par pression, presque sans recul. Parfaite contre une meute. Contre un gros, la balle s\'arrête bien avant le cœur.', gun: 'ar', pen: 0.6, len: 1.12, w: 0.08, dmg: 1.6, mag: 20, res: 60, cd: 0.15, rec: 1.9, disp: 0.018, vise: 0.0022, zoom: 40, bruit: 42, son: 'rafale', recul: 0.012, semi: true },
  ak: { role: 'Rafale', meca: 'Emprunt de gaz, tire tant que tu appuies', prix: 1000, nom: 'Fusil AK', desc: 'Trente coups en trois secondes. Le premier va où tu vises, les autres vont voir ailleurs. Elle marche sale, mouillée ou prêtée à Damien.', auto: true, gun: 'ak', pen: 0.65, len: 1.04, w: 0.09, dmg: 1.25, mag: 30, res: 90, cd: 0.105, rec: 2.3, disp: 0.032, vise: 0.0075, zoom: 44, bruit: 46, son: 'rafale', recul: 0.017 },
  express: { role: 'Arrêt', meca: 'Deux canons rayés, double détente', prix: 1200, nom: 'Double express', desc: 'Deux énormes balles, coup sur coup, pour arrêter ce qui charge. Ensuite il faut casser l\'arme et recharger.', gun: 'express', pen: 2.3, len: 1.08, w: 0.1, dmg: 8, mag: 2, res: 16, cd: 0.32, rec: 2.7, disp: 0.02, vise: 0.0034, zoom: 42, bruit: 60, son: 'lourd', recul: 0.085 },
};
const CONTRATS = {
  repas: { nom: 'Viande pour le camp', risque: 'Facile', desc: 'Quatre gallimimus, rapides et craintifs. Approche contre le vent.', cible: { gallimimus: 4 }, faune: { gallimimus: 2, iguanodon: 1, oviraptor: 2, compy: 3 } },
  cretes: { nom: 'Les crêtes bleues', risque: 'Facile', desc: 'Deux parasaurolophus. Leur troupeau est surveillé par un prédateur.', cible: { parasaurolophus: 2 }, faune: { parasaurolophus: 2, gallimimus: 2, dilophosaurus: 1, compy: 2 } },
  meute: { nom: 'La meute', risque: 'Dangereux', desc: 'Six raptors en deux bandes. En blesser un prévient les autres.', cible: { raptor: 6 }, faune: { iguanodon: 2, gallimimus: 3 } },
  cornes: { nom: 'Trois cornes', risque: 'Dangereux', desc: 'Un tricératops. Il prévient avant de charger, puis renverse tout. Esquive de côté.', cible: { triceratops: 1 }, faune: { triceratops: 1, pachycephalosaurus: 2, gallimimus: 2, dilophosaurus: 2 } },
  roi: { nom: 'Le roi', risque: 'Mortel', desc: 'Un T-Rex qui chasse lui aussi. Il voit loin, même un chasseur immobile, et son odorat porte à cinquante mètres. Garde un rocher entre vous. Deux morsures suffisent à te tuer. Des raptors suivent ses traces.', cible: { trex: 1 }, faune: { parasaurolophus: 2, gallimimus: 3, raptor: 2 } },
  safari: { nom: 'Safari', risque: 'À toi de voir', desc: 'Aucune cible imposée : tout rapporte des points. Rentre au camp quand tu veux.', cible: null, faune: { gallimimus: 3, parasaurolophus: 2, triceratops: 1, raptor: 2, stegosaurus: 1, allosaurus: 1, compy: 2 } },
};
const CH_DIFF = { facile: { nom: 'Facile', d: 0.65, s: 0.75, p: 0.8 }, normal: { nom: 'Normal', d: 1, s: 1, p: 1 }, difficile: { nom: 'Difficile', d: 1.45, s: 1.3, p: 1.35 } };
// Tempérament : 'fuit' détale, 'garde' menace puis charge, 'chasse' attaque ce qu'il repère.
const TEMPER = { gallimimus: 'fuit', parasaurolophus: 'fuit', iguanodon: 'fuit', oviraptor: 'fuit', compy: 'fuit', triceratops: 'garde', stegosaurus: 'garde', ankylosaurus: 'garde', pachycephalosaurus: 'garde', brachiosaurus: 'garde', raptor: 'chasse', deinonychus: 'chasse', dilophosaurus: 'chasse', allosaurus: 'chasse', trex: 'chasse', spinosaurus: 'chasse', mosasaurus: 'chasse', quetzalcoatlus: 'garde', pteranodon: 'fuit', microraptor: 'fuit' };
// Bêtes propres à chaque territoire, ajoutées hors récit : le ciel, l'eau et les grands blindés.
const EXTRA = { vallee: { pteranodon: 3, ankylosaurus: 1, microraptor: 2 }, marais: { spinosaurus: 1, mosasaurus: 1, pteranodon: 2 }, canyon: { quetzalcoatlus: 1, ankylosaurus: 1, deinonychus: 3 } };

// ---- Personnage ----
const LOOK0 = { nom: 'Chasseur', skin: 0xe0b07a, hair: 0x3b2a22, coupe: 'court', face: 'rien', hatK: 'stetson', hat: 0xb8814e, vest: 0x6b5a3e, shirt: 0xf4e8c1, pants: 0x4a4a52, carrure: 'moyenne', sac: 0x8e2c25 };
const REG0 = { contrat: 'repas', arme: 'fusil', poing: 'pistolet', carte: 'vallee', meteo: 'cycle', diff: 'normal', vue: '1', taille: 'vaste' };
let LOOK = Object.assign({}, LOOK0, SAVE.chasse.look), REG = Object.assign({}, REG0, SAVE.chasse.reg);
function heroModel() {
  const id = CH && phase === 'chasse' ? CH.reg.arme : ARMES[REG.arme] ? REG.arme : 'fusil', A = armeDe(id, cfgVue(id));
  return buildHunter({ heros: true, femme: LOOK.silhouette === 'f', skin: LOOK.skin, hair: LOOK.hair, long: LOOK.coupe === 'long', face: LOOK.face === 'rien' ? 'rase' : LOOK.face, hatK: LOOK.hatK, hat: LOOK.hat, vest: LOOK.vest, shirt: LOOK.shirt, pants: LOOK.pants, knee: LOOK.baskets ? 0 : 0x23262f, baskets: LOOK.baskets, bande: LOOK.bande, plus: LOOK.plus, habit: LOOK.habit, ample: LOOK.ample, ruban: LOOK.ruban, sleeve: !LOOK.long, big: { fine: 0.88, moyenne: 1, large: 1.18 }[LOOK.carrure] || 1, pack: 'sac', packC: LOOK.sac, strap: id === 'pompe' ? 0xf2c14e : 0, gunLen: A.len, gunW: A.w, gun: A.gun, arme: A, bois: A.look.bois, metal: A.look.metal, lunette: A.lunette, sil: A.sil });
}
DEFS.chasseur = { key: 'chasseur', team: 'hunters', label: 'Chasseur', cost: 0, desc: '', build: heroModel, hp: 14, speed: 4, range: 0, damage: 0, cooldown: 99, radius: 0.45, passive: true };
function heroMesh() { delete protos.chasseur; const m = makeMesh('chasseur'); m.userData.heros = true; return m; }

// Une arme d'épaule et une arme de poing. REG.arme peut dater d'une version où le revolver était l'arme unique.
function rangeArmes(reg) {
  if (reg.arme && ARMES[reg.arme] && ARMES[reg.arme].poing) { reg.poing = reg.arme; reg.arme = 'fusil'; }
  if (!ARMES[reg.arme] || !armeAMoi(reg.arme)) reg.arme = 'fusil';
  if (reg.poing && (!ARMES[reg.poing] || !ARMES[reg.poing].poing || !armeAMoi(reg.poing))) reg.poing = 'pistolet';
}
let CH = null; // chasse en cours
let LOIN = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 24 : 42; // en deçà, les animaux passent au modèle fin
let PRES = 16; // et au très fin quand on peut compter les dents
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---- Mise en place ----
function terrainLibre(x, z, r) {
  if (Math.abs(x) > MAP - 5 || Math.abs(z) > MAP - 5 || nBlock[nav(x, z)] || bridgeAt(x, z)) return false;
  for (let a = 0; a < 6.28; a += 0.8) if (groundY(x + Math.cos(a) * r, z + Math.sin(a) * r) < WATER_Y + 0.15) return false;
  if (Math.abs(groundY(x + r, z) - groundY(x - r, z)) + Math.abs(groundY(x, z + r) - groundY(x, z - r)) > r) return false;
  return !trees.some(t => Math.hypot(t.x - x, t.z - z) < r + 0.9) && !rocks.some(t => Math.hypot(t.x - x, t.z - z) < r + t.r);
}
function placeLibre(f, r, n = 300) { let p = null; for (let i = 0; i < n; i++) { p = f(i); if (terrainLibre(p[0], p[1], r)) return p; } return null; }
function campPos() { return MAP > 60 ? placeLibre(() => [rnd(-45, 45), rnd(MAP - 26, MAP - 12)], 3, 900) || placeLibre(() => [rnd(-MAP + 8, MAP - 8), rnd(-MAP + 8, MAP - 8)], 2) || [0, MAP - 16] : placeLibre(i => [rnd(-1, 1) * (4 + i * 0.12), clamp(34 + rnd(-1, 1) * i * 0.05, 20, 40)], 3) || placeLibre(() => [rnd(-MAP + 8, MAP - 8), rnd(-MAP + 8, MAP - 8)], 2) || [0, 34]; }
function ajouteBete(type, x, z, troupe) {
  const u = addUnit(type, x, z, 'wild'); u.rot = rnd(6.28); if (u.mesh) u.mesh.userData.mat.userData.tag.value = 0.85;
  u.hp = u.maxHp = u.maxHp * (type === 'trex' ? 3 : u.def.radius >= 1.6 ? 2.2 : 1.3); // un seul fusil, mais bien plus précis qu'une armée
  u.b = { st: 'calme', al: 0, t: rnd(2, 6), troupe, sx: x, sz: z, gx: x, gz: z, vu: -99, faim: rnd(15, 45), sensT: rnd(0.2), dose: 0, sang: 0, side: Math.random() < 0.5 ? -1 : 1, tmp: TEMPER[type] || 'fuit' };
  return u;
}
function ajouteTroupe(type, n, bord) {
  const C = CH.camp, P = placeLibre(i => { if (bord) { const a = rnd(6.28), m = (MAP - 6) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [Math.cos(a) * m, Math.sin(a) * m]; } const p = [rnd(-MAP + 8, MAP - 8), rnd(-MAP + 8, MAP - 8)]; return Math.hypot(p[0] - C.x, p[1] - C.z) > (i < 200 ? MAP > 60 ? 48 : 34 : 24) ? p : [99, 0]; }, DEFS[type].radius) || [-C.x, -C.z];
  const id = type + (CH.nTroupe = (CH.nTroupe || 0) + 1);
  const T = []; for (let k = 0; k < n; k++) { const q = placeLibre(i => [P[0] + rnd(-1, 1) * (3 + i * 0.06), P[1] + rnd(-1, 1) * (3 + i * 0.06)], DEFS[type].radius * 0.8, 120) || P; T.push(ajouteBete(type, q[0], q[1], id)); }
  peuplePetits(T);
}
function ajouteNageur(type) { // en eau profonde, loin du camp
  for (let i = 0; i < 600; i++) { const x = rnd(-MAP + 8, MAP - 8), z = rnd(-MAP + 8, MAP - 8); if (groundY(x, z) < WATER_Y - 0.6 && !bridgeAt(x, z) && Math.hypot(x - CH.camp.x, z - CH.camp.z) > 40) return ajouteBete(type, x, z, type + 'eau'); }
  return null;
}
function lanceChasse(reg) {
  reg = Object.assign({ poing: '' }, reg); if (ARMES[reg.arme].poing) { reg.poing = reg.arme; reg.arme = 'fusil'; }
  const C = CONTRATS[reg.contrat], A = armeDe(reg.arme);
  clearAll(); gameMode = 'chasse'; heat = 0; newWind(); B = { player: 'hunters', enemy: 'dinos' };
  CH = { reg: Object.assign({}, reg), C, A, D: CH_DIFF[reg.diff] || CH_DIFF.normal, mag: A.mag, res: A.res, cd: 0, rec: 0, vise: false, visK: 0, bas: false, court: false, esq: 0, souffle: 100, soins: 2, yaw: Math.PI, pitch: 0, v: 0, vue: +reg.vue || 1, journal: [], fait: {}, gibier: [], depece: null, carc: null, porte: false, tirs: 0, touches: 0, indice: null, indT: 0, fin: 0, pause: false, camp: null };
  CH.armes = [reg.arme, reg.poing].filter(Boolean).map(id => { const a = armeDe(id); return { id, A: a, mag: a.mag, res: a.res }; }); CH.slot = 0; applyPlat(); CH.equipe = { course: null, ravito: 0 }; CH.depot = [];
  const c = campPos(); CH.camp = { x: c[0], z: c[1] };
  if (!SIM) poseCamp();
  placeRepere();
  delete protos.chasseur; const s = CH.solides ? lieuCamp(0, 5.2) : placeLibre(i => [c[0] + rnd(-1, 1) * (3 + i * 0.03), c[1] - 4 - rnd(2)], 0.7) || [c[0], c[1] - 4];
  const h = CH.h = addUnit('chasseur', s[0], s[1], 'player'); if (h.mesh) h.mesh.userData.mat.userData.tag.value = 0.9; h.rot = CH.yaw = CH.solides ? angleCamp(Math.PI) : Math.atan2(-c[0] * 0.5 - s[0] * 0.5, -s[1]);
  for (const [t, n] of Object.entries(C.cible || {})) { const N = n + (C.faune[t] || 0); if (C.seuls) for (let i = 0; i < N; i++) ajouteTroupe(t, 1); else if (N > 5) { ajouteTroupe(t, N >> 1); ajouteTroupe(t, N - (N >> 1)); } else ajouteTroupe(t, N); }
  for (const [t, n] of Object.entries(C.faune)) if (!C.cible || !C.cible[t]) ajouteTroupe(t, n);
  if (MAP > 60) for (const [t, n] of Object.entries(C.faune)) if (!C.cible || !C.cible[t]) ajouteTroupe(t, n); // territoire plus grand, faune doublée
  if (!chapitre() && reg.contrat !== 'apprendre') for (const [t, n] of Object.entries(EXTRA[reg.carte] || { microraptor: 2, pteranodon: 2 })) t === 'mosasaurus' ? ajouteNageur(t) : ajouteTroupe(t, n);
  placeLieux(); placeCoupes(); placePoches(); initPistage(); initRecit(); initPort(); initHumour(); initSecrets(); initReliques(); if (chapitre() && chapitre().debut) chapitre().debut();
}

// ---- Le chasseur ----
function pente(x0, z0, x1, z1) { // vrai si le pas est trop raide (falaise, bord de pont)
  const d = Math.hypot(x1 - x0, z1 - z0) || 1, k = 0.5 / d; return Math.abs(floorY(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k) - floorY(x0, z0)) > 0.8;
}
function bouge(h, dx, dz) {
  let nx = clamp(h.x + dx, -MAP + 3.5, MAP - 3.5), nz = clamp(h.z + dz, -MAP + 3.5, MAP - 3.5);
  if (pente(h.x, h.z, nx, nz)) { if (Math.abs(dx) > 1e-4 && !pente(h.x, h.z, nx, h.z)) nz = h.z; else if (Math.abs(dz) > 1e-4 && !pente(h.x, h.z, h.x, nz)) nx = h.x; else return; }
  const push = (x, z, r) => { const ex = nx - x, ez = nz - z, d = Math.hypot(ex, ez); if (d < r && d > 0.001) { nx = x + ex / d * r; nz = z + ez / d * r; } };
  for (const t of trees) push(t.x, t.z, 0.85); for (const t of rocks) push(t.x, t.z, t.r * 0.85 + 0.4); if (CH.solides) for (const q of CH.solides) push(q.x, q.z, q.r); else push(CH.camp.x, CH.camp.z, 2.3); if (CH.auto) push(CH.auto.x, CH.auto.z, 2.1); for (const l of CH.lieux) if (l.k === 'cache' || l.k === 'cairn') push(l.x, l.z, 1.15);
  if (CH.gens) for (const g of CH.gens) if (!g.absent && !(CH.ami && CH.ami.g === g && CH.ami.parti)) push(g.x, g.z, 0.62); // on ne traverse pas les gens ; ton compagnon, lui, s'écarte
  for (const u of units) if (u !== h && u.alive && !u.capt && !u.def.fly) { push(u.x, u.z, u.def.radius * 0.8 + 0.4); const a = !u.capt && u.ud && u.ud.anat; if (a && a.bl > 2) { const s = Math.sin(u.rot), c = Math.cos(u.rot), l = a.bl * 0.42, r = a.bw * 0.75 + 0.35; push(u.x + s * l, u.z + c * l, r); push(u.x - s * l, u.z - c * l, r); } } // le corps entier d'une grande bête, pas seulement son centre
  h.x = clamp(nx, -MAP + 3.5, MAP - 3.5); h.z = clamp(nz, -MAP + 3.5, MAP - 3.5);
}
function stepHero(dt, I) {
  const h = CH.h; CH.cd -= dt; CH.chg = Math.max(0, (CH.chg || 0) - dt); CH.esq -= dt; CH.soinT = (CH.soinT || 0) - dt;
  if (CH.rec > 0 && (CH.rec -= dt) <= 0) { const n = Math.min(CH.A.mag - CH.mag, CH.res); CH.mag += n; CH.res -= n; }
  const L = Math.hypot(I.x, I.y), av = L > 0.1;
  CH.court = I.court && av && I.y > 0.3 && !CH.vise && CH.souffle > 0 && !CH.essouffle; if (CH.court) CH.bas = false;
  CH.souffle = clamp(CH.souffle + dt * (!CH.court && CH.effets.souffle ? 1 + CH.effets.souffle : 1) * (CH.court ? (CH.menace < 1 && MAP > 60 ? -8 : -19) * (CH.soupe > 0 ? 0.65 : 1) : av ? 11 : 18), 0, 100); if (CH.souffle <= 0) CH.essouffle = true; if (CH.souffle > 30) CH.essouffle = false;
  const eau = inWaterAt(h.x, h.z); let sp = (CH.court ? 6.3 : CH.bas ? 1.9 : 3.6) * (CH.vise ? 0.5 : 1) * (eau ? 0.55 : 1) * (CH.rec > 0 ? 0.8 : 1) * (CH.A.poids || 1) * (CH.porte ? 0.68 : 1) * (1 + (CH.effets.vitesse || 0)) * Math.min(1, L);
  const fx = Math.sin(CH.yaw), fz = Math.cos(CH.yaw); let dx = 0, dz = 0;
  if (CH.esq > 0) { dx = CH.ex; dz = CH.ez; sp = 11; } else if (av) { dx = (fx * I.y - fz * I.x) / L; dz = (fz * I.y + fx * I.x) / L; } else sp = 0;
  const x0 = h.x, z0 = h.z; if (sp > 0) bouge(h, dx * sp * dt, dz * sp * dt);
  CH.v = Math.hypot(h.x - x0, h.z - z0) / Math.max(dt, 1e-4); h.speedNow = Math.min(CH.v, 6.5); h.rot = CH.yaw;
  if (CH.v > 0.5) { CH.pasD = (CH.pasD || 0) + CH.v * dt; if (CH.pasD > (CH.court ? 2.3 : 1.7)) { CH.pasD = 0; pasHeros(); } }
  h.flash -= 0; h.stunT = 0; const y = h.y; pose(h, dt); h.y = Math.max(floorY(h.x, h.z), WATER_Y - 1.25); if (Math.abs(h.y - y) < 2) h.y = lerp(y, h.y, Math.min(1, dt * 16));
  if (h.mesh) { h.mesh.position.y = h.y; h.mesh.rotation.x = 0; }
  if (fire[nav(h.x, h.z)] > 0) { h.burnT = (h.burnT || 0) - dt; if (h.burnT <= 0) { h.burnT = 0.7; hurt(h, 1, null); } }
}
function esquive(I) {
  if (!CH || CH.esq > -0.25 || CH.souffle < 28 || !CH.h.alive) return false;
  const L = Math.hypot(I.x, I.y), x = L > 0.1 ? I.x / L : 0, y = L > 0.1 ? I.y / L : -1, fx = Math.sin(CH.yaw), fz = Math.cos(CH.yaw);
  CH.ex = fx * y - fz * x; CH.ez = fz * y + fx * x; CH.esq = 0.32; CH.souffle -= 28; dust(CH.h.x, CH.h.z, 3); return true;
}
function remplitArmes() { for (const [i, a] of CH.armes.entries()) { if (i === CH.slot) { a.mag = CH.mag; a.res = CH.res; } a.res = a.A.res + a.A.mag - a.mag; if (i === CH.slot) CH.res = a.res; } }
function changeArme(i = 1 - CH.slot) {
  if (!CH || i === CH.slot || !CH.armes[i] || !CH.h.alive) return false;
  const a = CH.armes[CH.slot]; a.mag = CH.mag; a.res = CH.res; const b = CH.armes[i]; CH.slot = i; CH.A = b.A; CH.mag = b.mag; CH.res = b.res; CH.reg.arme = b.id;
  CH.rec = 0; CH.cd = CH.chg = b.A.poing ? 0.35 : 0.6; CH.vise = false; CH.tirsVus = CH.tirs; CH.ejecte = true; CH.vide = false; armeEnMain(); snd('clic'); return true;
}
function recharger() { if (CH.rec > 0 || CH.mag >= CH.A.mag || !CH.res) return false; CH.rec = CH.A.rec * (1 - (CH.effets.recharge || 0)); CH.vise = false; sonRecharge(); return true; }
function soigner() { const h = CH.h; if (!h.alive || CH.soins <= 0 || CH.soinT > 0 || h.hp >= h.maxHp) return false; CH.soins--; CH.soinT = 1; h.hp = Math.min(h.maxHp, h.hp + 6); snd('ordre'); say('Bandage posé. Il t\'en reste ' + CH.soins + '.'); return true; }

// ---- Tir : rayon contre le sol, les troncs, les rochers et la forme réelle des animaux ----
const _ray = new THREE.Raycaster(), _hit = new THREE.Vector3();
function rayon(o, d, t0, max) {
  let end = max, sol = false, roc = null;
  for (let t = t0; t < max; t += 0.5) { const x = o.x + d.x * t, z = o.z + d.z * t; if (Math.abs(x) > MAP + 14 || Math.abs(z) > MAP + 14) break; if (Math.abs(x) < MAP && Math.abs(z) < MAP && o.y + d.y * t < floorY(x, z)) { end = t; sol = true; break; } }
  const D2 = d.x * d.x + d.z * d.z;
  const V = D2 > 1e-4 ? vegetaux(o, d, t0, end, D2) : null; if (V && V.fin < end) { end = V.fin; sol = true; }
  for (const s of rocks) { const y = groundY(s.x, s.z) + 0.2, t = (s.x - o.x) * d.x + (y - o.y) * d.y + (s.z - o.z) * d.z; const R = s.r * 0.85, e = Math.hypot(o.x + d.x * t - s.x, o.y + d.y * t - y, o.z + d.z * t - s.z); if (t > t0 && e < R) { const q = Math.max(t0, t - Math.sqrt(R * R - e * e)); if (q < end) { end = q; sol = true; roc = s; } } }
  let best = null; _ray.set(o, d); _ray.near = t0;
  for (const u of units) {
    if (!u.alive || u === CH.h || u.tunnel > 0) continue;
    const cy = u.y + u.ud.chest, t = (u.x - o.x) * d.x + (cy - o.y) * d.y + (u.z - o.z) * d.z, R = (DEFS[u.type].radius * 2.4 + 1) * Math.max(1, u.ech || 1); if (t < t0 - R || t > end + R) continue;
    const gap = Math.hypot(o.x + d.x * t - u.x, o.y + d.y * t - cy, o.z + d.z * t - u.z); if (gap > R) continue;
    let q = null, zone = 'corps', J = null;
    if (u.mesh) {
      u.mesh.updateMatrixWorld(true); _ray.far = end; const I = _ray.intersectObject(u.mesh, true)[0];
      if (I) { J = I; q = I.distance; for (let n = I.object; n && n !== u.mesh; n = n.parent) { if (n === u.ud.head || n === u.ud.jaw) { zone = 'tete'; break; } if (n === u.ud.tail) zone = 'queue'; else if (u.ud.legs.includes(n)) zone = 'patte'; } }
    }
    if (q === null && gap < u.def.radius * 0.45 + 0.08 && t > t0 && t < end) q = t; // tolérance pour les petites cibles
    if (q !== null && q < end) { end = q; best = { u, zone, I: J }; sol = false; }
  }
  const e = (V ? energieA(V, end) : 1) * (CH.freine0 || 1); CH.freine = e;
  if (best) best.zone = analyseImpact(best.u, best.zone, best.I, o, d);
  return { t: end, u: best && best.u, zone: best && best.zone, pt: best && best.I && best.I.point, sol, e, V, roc: best ? null : roc };
}
function tirer(o, d, t0, bouche) {
  const A = CH.A, h = CH.h; if (CH.cd > 0 || CH.rec > 0 || !h.alive || CH.esq > 0) return false;
  if (!CH.mag) { CH.cd = 0.3; if (!recharger()) { snd('vide'); if (!CH.res) say('Plus de munitions. Le camp en a.'); } return false; }
  CH.mag--; CH.cd = A.cd; CH.tirs++; h.anim = 0.18; h.animK = -1; sonTir();
  const disp = lerp(A.disp, A.vise, CH.visK) * (CH.v > 4 ? 1.8 : CH.v > 0.5 ? 1.25 : 1) * (CH.bas ? 0.75 : 1), n = A.plombs || 1, sum = new Map();
  for (let i = 0; i < n; i++) {
    const v = d.clone(); v.x += rnd(-disp, disp); v.y += rnd(-disp, disp); v.z += rnd(-disp, disp); v.normalize();
    const r = trajectoire(o, v, t0, A.portee ? A.portee * 1.4 : 120); _hit.copy(r.fin);
    if (!SIM && (n < 3 || i % 2 === 0)) tracer(bouche || o, _hit, A.trace || 0xffe08a);
    if (!r.u && r.roc) { const q = ricoche(r, A); if (q) { const o = sum.get(q.u) || nouvelImpact(q); ajouteImpact(o, q, A.dmg * q.e); o.e = 1; o.ricochet = true; sum.set(q.u, o); } }
    if (r.u) { const f = A.portee ? clamp(1.35 - r.t / A.portee, 0.15, 1) : 1, q = sum.get(r.u) || nouvelImpact(r); ajouteImpact(q, r, A.dmg * f * r.e); q.e = Math.min(q.e === undefined ? 1 : q.e, r.e); sum.set(r.u, q); }
    for (const g of r.S) if (g.V) marqueBois(g, g.o, g.d, A.dmg);
    if (!r.u && r.sol && !r.roc && !SIM && !(r.V && r.V.fin <= r.t)) puff(_hit.x, _hit.y + 0.05, _hit.z, MAPCFG.dust || 0xb8814e, 2);
  }
  if (sum.size) { CH.touches++; CH.marque = 0.18; }
  for (const [u, q] of sum) toucher(u, q);
  bruit(h.x, h.z, A.bruit * WX.hear);
  if (!CH.mag && CH.res) later(0.35, () => { if (CH && CH.h.alive) recharger(); });
  return true;
}
function toucher(u, q) {
  const b = u.b, h = CH.h, A = CH.A, calme = b.st === 'calme' || b.st === 'guet' || b.st === 'mange' || b.st === 'repos'; b.surpris = calme; b.tete = q.tete * 2 > (A.plombs || 1); b.dist = Math.hypot(u.x - h.x, u.z - h.z);
  montreImpact(u, q); if (q.e < 0.93 && !SIM) floatText(u, 'FREINÉE ' + Math.round((1 - q.e) * 100) + ' %', '#c8a878'); if (A.dose) { if (sedate(u, q.dose * A.dose)) q = Object.assign({}, q, { dmg: 0, perte: 0, taux: 0 }); u.slowT = 3; } // une fois la dose passée, la fléchette ne doit plus la tuer
  hurt(u, q.dmg * (calme ? 1.5 : 1), h, { ranged: true, pierce: true });
  CH.marque = 0.18; blesse(u, q);
  if (!u.alive) { compter(u, false); return; }
  voixDe(u, 'mal', 0.9); u.tressaut = { t: 0.55, zone: q.zone, cote: q.pt && (q.pt.x - u.x) * Math.cos(u.rot) - (q.pt.z - u.z) * Math.sin(u.rot) > 0 ? -1 : 1 };
  b.al = 1.2; b.look = { x: h.x, z: h.z }; reagir(u, h, true);
  if (q.zone === 'crane' && q.dmg > 5 && isBig(u) && time > (b.chancT || 0)) { b.chancT = time + 5; b.mord = 0; u.stunT = 1; u.cool = Math.max(u.cool, 1); floatText(u, 'IL CHANCELLE', '#ffe08a'); }
}
function capture(u) { u.capt = true; u.target = null; u.awareState = null; u.b.st = 'dort'; if (!SIM) floatText(u, 'ENDORMI', '#8cc5d6'); compter(u, true); }
function compter(u, capt) {
  if (u.juv) { CH.petits = (CH.petits || 0) + 1; say(capt ? 'Un petit endormi. Ça ne compte pas, et sa mère arrive.' : 'C\'était un petit. Zéro point, et personne n\'en parlera à la veillée.', 4); return; }
  const b = u.b, base = Math.max(20, u.def.cost * 10), p = Math.round(base * (b.tete ? CH.C.trophee ? 0.4 : 1.4 : 1) * (b.surpris ? 1.25 : 1) * (capt ? 1.6 : 1) * CH.D.p + Math.min(60, b.dist)), C = CH.C.cible;
  CH.journal.push({ type: u.type, pts: b.suite ? Math.round(p * 0.5) : p, tete: b.tete, dist: b.dist, capt, surpris: b.surpris, zone: b.zone, tard: b.tard }); if (!CH.C.trophee && (capt || !(((chapitre() && chapitre().vivant) || CH.C.vivant) && C && C[u.type])) && !(CH.C.sansTete && !capt && b.tete)) CH.fait[u.type] = (CH.fait[u.type] || 0) + 1;
  say(u.def.label + (capt ? ' endormi' : ' abattu') + (!capt && b.zone ? ', ' + causeMort({ zone: b.zone, tard: b.tard }) : '') + ' : ' + p + ' points.');
  if (C && !CH.rempli && Object.keys(C).every(t => (CH.fait[t] || 0) >= C[t])) { CH.rempli = true; later(1.6, () => { say('Contrat rempli. Rentre au camp, ou reste pour la suite.', 4); snd('renfort'); }); }
}
const pointsChasse = () => CH.bonus + CH.journal.reduce((s, j) => s + j.pts, 0);

// ---- Sens et réactions des animaux ----
function voit(u, h) { // le relief cache-t-il le chasseur ?
  const ya = u.y + u.ud.chest * 1.3, yb = h.y + (CH.bas ? 1.1 : 2); for (let k = 0.15; k < 0.95; k += 0.14) if (groundY(lerp(u.x, h.x, k), lerp(u.z, h.z, k)) > lerp(ya, yb, k)) return false; return true;
}
// Chaque espèce a ses sens : multiplicateurs de la vue, de l'ouïe et de l'odorat.
const SENS = {
  pteranodon: [1.5, 0.7, 0.5], quetzalcoatlus: [1.5, 0.8, 0.7], microraptor: [1.2, 1, 0.8], mosasaurus: [0.8, 1.1, 1.4],
  gallimimus: [1.4, 1, 0.7], parasaurolophus: [0.9, 1.5, 1], iguanodon: [1, 1.1, 1], oviraptor: [1.2, 1.1, 0.8], compy: [0.6, 0.8, 0.7],
  triceratops: [0.7, 0.9, 1.2], stegosaurus: [0.6, 0.7, 1], ankylosaurus: [0.5, 0.6, 1.1], pachycephalosaurus: [1, 0.9, 0.8], brachiosaurus: [1.3, 0.6, 0.5],
  raptor: [1.15, 1.2, 1.1], deinonychus: [1.15, 1.2, 1.1], dilophosaurus: [1, 1, 1], allosaurus: [1.1, 0.9, 1.3], trex: [1.4, 1.1, 1.7], spinosaurus: [1, 0.9, 1.2],
};
const sensDe = t => SENS[t] || [1, 1, 1];
function porteeVue(t) { // distance à laquelle l'espèce te voit de face, sans obstacle
  const h = CH.h, fige = CH.v < 0.1 && t !== 'trex'; let s = 33 * sensDe(t)[0] * WX.stealth * (CH.lampe && CH.nuit > 0.4 ? 1.7 : 1) * (CH.bas ? (fige ? 0.38 : 0.5) : fige ? 0.75 : CH.court ? 1.35 : 1);
  return inGrass(h.x, h.z) ? s * (CH.bas ? 0.4 : 0.85) : s;
}
const porteeOuie = t => CH.v < 0.3 ? 0 : (CH.court ? 17 : CH.bas ? 2 : 7) * bruitSol() * WX.hear * sensDe(t)[1];
function couvert(u, h) { // part de vue qui passe entre les troncs et les rochers : 1 à découvert, 0 derrière un gros rocher
  const dx = h.x - u.x, dz = h.z - u.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; let k = 1;
  const ecart = o => { const a = (o.x - u.x) * ux + (o.z - u.z) * uz; return a < 1.5 || a > L - 0.3 ? 99 : Math.abs((o.x - u.x) * uz - (o.z - u.z) * ux); };
  for (const r of rocks) if (r.r > (CH.bas ? 0.75 : 1.35) && ecart(r) < r.r * 0.8) return 0;
  for (const t of trees) { const e = ecart(t); if (e < 0.55) k *= 0.55; else if (e < 1.5) k *= 0.82; if (k < 0.12) return 0; }
  return k;
}
function sentir(u) { // gain d'alerte par seconde causé par le chasseur
  const h = CH.h, b = u.b, dx = h.x - u.x, dz = h.z - u.z, d = Math.hypot(dx, dz) || 1; if (!h.alive || d > 64) return 0;
  const front = vigilance(u, (dx * Math.sin(u.rot) + dz * Math.cos(u.rot)) / d); let g = 0, s = porteeVue(u.type) * (front > 0.45 ? 1 : front > -0.3 ? 0.55 : 0.15);
  if (d < s && voit(u, h) && d < (s *= couvert(u, h))) { g = 0.3 + 1.6 * (1 - d / s); b.vu = time; }
  const ouie = porteeOuie(u.type); if (d < ouie) g = Math.max(g, 0.2 + 0.6 * (1 - d / ouie));
  const flair = 30 * WX.smell * sensDe(u.type)[2] * (CH.marc > 0 ? 0.35 : CH.marcAmi ? 0.6 : 1); if (d < flair && (-dx * wind.x - dz * wind.z) / d > 0.6) { g = Math.max(g, 0.06 + 0.24 * (1 - d / flair)); b.flaire = time; }
  if (g) { if (d < 16) b.vu = time; b.look = { x: h.x, z: h.z }; }
  return g * CH.D.s * (b.st === 'mange' ? 0.5 : 1);
}
const texteSens = t => { const q = v => v >= 1.35 ? 'excellent' : v >= 1.1 ? 'bon' : v >= 0.85 ? 'moyen' : 'faible', S = sensDe(t), f = v => q(v).replace('excellent', 'excellente').replace(/bon$/, 'bonne').replace('moyen', 'moyenne'); return `vue ${f(S[0])}, ouïe ${f(S[1])}, odorat ${q(S[2])}`; };
function crier(u, v = 1, k = 'rugit') { voixDe(u, k, v); if (!SIM) { u.anim = k === 'rugit' ? 1.1 : 0.6; u.geste = 'cri'; u.animK = 1; } }
function etat(u, st, t) { u.b.st = st; u.b.t = t; u.path = null; }
function reagir(u, src, blesse) {
  const b = u.b; if (u.capt || b.st === 'fuite' && !blesse) return; const deja = b.st === 'attaque' || b.st === 'charge';
  if (!blesse && src === CH.h && time < (b.renonce || 0)) return; if (!deja) { b.alerteT = time; if (src === CH.h && paisible(b)) donneAlarme(u); }
  if (b.tmp === 'fuit') { b.men = src; etat(u, 'fuite', rnd(7, 10)); b.gT = 0; if (!deja) crier(u, 0.6, 'alarme'); }
  else if (b.tmp === 'chasse') { if (blesse && u.def.radius < 1.2 && u.hp < u.maxHp * 0.35) { b.men = src; etat(u, 'fuite', 6); b.gT = 0; return; } if (!deja && b.st !== 'bluff' && veutBluffer(u, src, blesse)) { lanceBluff(u); return; } if (b.cible !== src || !deja) { b.cible = src; etat(u, 'attaque', 0); crier(u); } b.vu = time; }
  else if (b.st !== 'charge') { b.cible = src; if (blesse && hyp(u, src) < 34) preparerCharge(u); else if (b.st !== 'menace') { etat(u, 'menace', 4); voix(u, 'menace', 0.9); } }
  for (const o of units) if (o !== u && o.alive && o.b && !o.capt && o.b.troupe === b.troupe && (o.b.al < 1 || src === CH.h && paisible(o.b)) && hyp(o, u) < (b.tmp === 'fuit' ? 38 : 20)) { o.b.al = 1; later(rnd(0.3, 1.1), () => { if (o.alive && !o.capt && CH) reagir(o, src); }); }
}
const VCHARGE = { stegosaurus: 5.4, ankylosaurus: 4.6, brachiosaurus: 3.8, iguanodon: 7.5 }; // une masse à pattes courtes ne rattrape pas un homme qui court
function lacheProie(u, t, d) { // un herbivore défend sa place : tu t'en vas, il a gagné
  const b = u.b, p = b.dMen || d; b.dMen = d; if (t !== CH.h || b.boite || b.tmp !== 'garde' || !b.chargeN || d < (b.encorne ? 3.5 : u.hp < u.maxHp * 0.9 ? 15 : 9) || d < p - 0.02 || CH.v < 2) return false;
  b.chargeN = 0; b.encorne = false; b.cible = null; b.al = 0.3; b.renonce = time + 12; etat(u, 'calme', 3); if (time > (CH.lacheT || 0)) { CH.lacheT = time + 20; say(pick([u.def.label + ' s\'arrête. Tu as fui, il a gagné, il le racontera.', u.def.label + ' te laisse partir. L\'herbe l\'intéresse plus que toi. L\'herbe, elle, reste digne.']), 3); } return true;
}
function preparerCharge(u) { if (u.b.boite) { u.b.t = 3; if (u.b.st !== 'menace') etat(u, 'menace', 3); if (hyp(u, u.b.cible || CH.h) < u.def.range + 2) { u.b.vu = time - 5; u.b.cible = u.b.cible || CH.h; etat(u, 'attaque', 0); } return; } etat(u, 'elan', 0.75); crier(u, 1); }
function bruit(x, z, r) {
  for (const u of units) {
    if (!u.alive || !u.b || u.capt) continue; const b = u.b, d = Math.hypot(u.x - x, u.z - z); if (d > r) continue;
    b.al += 0.35 + 0.9 * (1 - d / r); b.look = { x, z };
    if (b.st === 'calme' || b.st === 'guet' || b.st === 'mange' || b.st === 'repos') { if (b.al >= 1 || b.tmp === 'fuit' && d < r * 0.6) { b.al = Math.max(1, b.al); if (b.tmp === 'chasse' && d > 12) { b.gx = x; b.gz = z; etat(u, 'cherche', 9); } else if (b.tmp === 'garde' && d > 16) etat(u, 'guet', 4); else later(rnd(0.1, 0.5), () => { if (u.alive && !u.capt && CH) reagir(u, CH.h); }); } else etat(u, 'guet', 3); }
  }
}
function pointFuite(u, m) { let g = null, gs = -1e9; for (let a = 0; a < 6.28; a += 0.45) { const x = u.x + Math.cos(a) * 15, z = u.z + Math.sin(a) * 15; if (Math.abs(x) > MAP - 5 || Math.abs(z) > MAP - 5 || nBlock[nav(x, z)]) continue; const s = Math.hypot(x - m.x, z - m.z) - (inWaterAt(x, z) ? 6 : 0) - Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - MAP + 12) * 0.7 + rnd(2); if (s > gs) { gs = s; g = { x, z }; } } return g || { x: -m.x, z: -m.z }; }
const vCourse = u => clamp(u.def.speed * 1.15, 4.7, 8.6) * allure(u);
// Un tronc ou un rocher entre la gueule et la proie : les dents restent de leur côté.
function masque(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; if (L2 < 0.01) return null;
  const coupe = (o, r) => { const t = ((o.x - a.x) * dx + (o.z - a.z) * dz) / L2; return t > 0.04 && t < 0.97 && Math.hypot(a.x + dx * t - o.x, a.z + dz * t - o.z) < r; };
  return trees.find(o => coupe(o, 0.55)) || rocks.find(o => coupe(o, o.r * 0.8)) || null;
}
function contourne(u, t) { const a = Math.atan2(u.x - t.x, u.z - t.z) + 0.8 * (u.b.side || 1), d = Math.max(hyp(u, t), u.def.radius + 1); return { x: clamp(t.x + Math.sin(a) * d, -MAP + 5, MAP - 5), z: clamp(t.z + Math.cos(a) * d, -MAP + 5, MAP - 5) }; }
function frapper(u, t, k = 1) {
  if (!u.def.ranged && masque(u, t)) { if (t === CH.h) { if (!SIM) snd('sourd', t.x, t.z, 0.8); say('Le tronc a pris le coup.', 1.2); } return; }
  const deg = u.def.damage * 1.5 * k * (t === CH.h ? CH.D.d : 1.3); if (!SIM) { u.anim = 0.3; u.animK = 1; snd('morsure', u.x, u.z, 0.6 + u.def.radius * 0.3); }
  if (t === CH.h) { if (CH.esq > 0) { say('Esquivé !', 1); return; } CH.coup = { x: u.x, z: u.z, t: 1.1 }; shake = Math.max(shake, 0.12 + u.def.radius * 0.12); CH.vise = false; heat = Math.min(1, heat + 0.3); CH.tueur = u; }
  hurt(t, deg, u); if (t.b && t.alive) reagir(t, u, true);
  if (t.b && !t.alive) { etat(u, 'mange', rnd(16, 26)); u.b.cible = null; u.b.gx = t.x; u.b.gz = t.z; u.b.faim = rnd(50, 90); }
}
function stepBete(u, dt) {
  const b = u.b, def = u.def, h = CH.h; let enc = null; u.cool -= dt; u.stunT -= dt; u.slowT -= dt; b.t -= dt;
  if (u.capt) { u.speedNow = 0; poseBete(u, dt); return; }
  if (u.tunnel > 0) { u.tunnel -= dt; if (u.mesh) u.mesh.visible = u.tunnel <= 0; if (u.tunnel <= 0) { u.x = u.tx; u.z = u.tz; } return; }
  if (saigne(u, dt)) return;
  if ((b.sensT -= dt) <= 0) {
    b.sensT = 0.16; const g = sentir(u); b.al = clamp(b.al + (g ? g : -0.09) * 0.16, 0, 1.4);
    if (b.st === 'calme' || b.st === 'guet' || b.st === 'mange' || b.st === 'cherche' || b.st === 'repos') {
      if (b.al >= 1 && g) reagir(u, h); else if (b.al > 0.4 && b.st === 'calme') etat(u, 'guet', 2.5);
      if (b.tmp === 'fuit') for (const o of units) if (o.b && o.alive && o.b.tmp === 'chasse' && !o.capt && hyp(o, u) < (o.b.cible === u ? 15 : o.def.radius > 1.5 ? 10 : 6) && o.b.st !== 'mange') { reagir(u, o); break; }
    }
  }
  let gx = 0, gz = 0, sp = 0, face = null, direct = false; const D = (o, f = 1) => { gx = o.x; gz = o.z; sp = f; };
  if (b.st === 'calme') {
    if (b.t <= 0) { if (Math.random() < 0.45) { b.t = rnd(3, 7); b.gx = u.x; b.gz = u.z; } else if (b.tmp !== 'chasse' && MAPCFG.mares && Math.random() < 0.25 && vaBoire(u)) b.t = rnd(14, 24); else { const q = butCalme(u) || placeLibre(() => [clamp(b.sx + rnd(-13, 13), -MAP + 6, MAP - 6), clamp(b.sz + rnd(-13, 13), -MAP + 6, MAP - 6)], 0.6, 12); b.t = rnd(6, 12); if (q) { b.gx = q[0]; b.gz = q[1]; if (Math.random() < 0.25) { b.sx = q[0]; b.sz = q[1]; } } } }
    if (Math.hypot(b.gx - u.x, b.gz - u.z) > 1.2) D({ x: b.gx, z: b.gz }, b.vite > time ? 2.6 : Math.min(1.4, def.speed * 0.28)); else if (estSent(u)) face = { x: u.x + Math.sin(time * 0.5 + u.id), z: u.z + Math.cos(time * 0.5 + u.id) };
    if (b.tmp === 'chasse' && (b.faim -= dt * (1 + CH.nuit)) <= 0) { let p = null, m = 34; for (const o of units) if (o.b && o.alive && !o.capt && o.b.tmp === 'fuit' && o.def.radius <= def.radius + 0.7 && hyp(o, u) < m) { m = hyp(o, u); p = o; } b.faim = rnd(25, 50); if (p) { b.cible = p; etat(u, 'attaque', 0); b.vu = time + 6; crier(u, 0.8); } }
  } else if (b.st === 'guet') { face = b.look; if (b.t <= 0) { if (b.al < 0.4) etat(u, 'calme', 1); else b.t = 1; } }
  else if (b.st === 'mange') { if (b.t <= 0) etat(u, 'calme', 2); const c = Math.hypot(b.gx - u.x, b.gz - u.z); if (c > def.radius + 1.2) D({ x: b.gx, z: b.gz }, c > 9 ? 3.4 : 1.2); else { face = { x: b.gx, z: b.gz }; if (!SIM && Math.random() < dt * 1.2) { u.anim = 0.3; u.animK = 1; } } }
  else if (b.st === 'repos') { if ((b.arr -= dt) > 0 && Math.hypot(b.gx - u.x, b.gz - u.z) > 1) D({ x: b.gx, z: b.gz }, 1.6); else face = b.look || null; if (b.t <= 0) { b.sx = u.x; b.sz = u.z; etat(u, 'calme', 2); } }
  else if (b.st === 'cherche') { if (Math.hypot(b.gx - u.x, b.gz - u.z) > 3) D({ x: b.gx, z: b.gz }, def.speed * 0.6); else face = { x: u.x + Math.sin(time * 1.2 + u.id), z: u.z + Math.cos(time * 1.2 + u.id) }; if (b.t <= 0) { b.al = 0.3; b.sx = u.x; b.sz = u.z; etat(u, 'calme', 2); } }
  else if (b.st === 'fuite') {
    const m = b.men || h; if (!accule(u, m)) { if ((b.gT = (b.gT || 0) - dt) <= 0 || Math.hypot((b.fx || 0) - u.x, (b.fz || 0) - u.z) < 2.5) { b.gT = 1.6; const q = fuiteGroupe(u, m) || pointFuite(u, m); b.fx = q.x; b.fz = q.z; }
    D({ x: b.fx, z: b.fz }, vCourse(u) * (u.hp < u.maxHp * 0.4 ? 0.7 : 1)); if (b.t <= 0) { if (hyp(u, m) > 24 || !m.alive) { b.al = 0.25; b.sx = u.x; b.sz = u.z; if (u.hp < u.maxHp * 0.6 || b.boite || b.perte > 0) chercheRepos(u); else etat(u, 'calme', 1); } else b.t = 2; } }
  } else if (b.st === 'bluff') { face = stepBluff(u, dt, D); }
  else if (b.st === 'attaque') {
    const t = b.cible, d = t ? hyp(u, t) : 99, port = def.range + t?.def.radius * 0.8;
    if (b.acc2 && time - b.vu > 8.6) { b.acc2 = false; b.men = t; b.cible = null; if (b.tmp === 'fuit') { b.gT = 0; etat(u, 'fuite', 7); } }
    else if (!t || !t.alive || t.capt) { b.cible = null; etat(u, 'calme', 2); if (t === h) { b.gx = h.x; b.gz = h.z; etat(u, 'mange', 20); } }
    else if (time - b.vu > (t === h ? 9 : 7) || d > 55) { b.gx = t.x; b.gz = t.z; b.cible = null; b.al = 0.6; etat(u, 'cherche', 6); }
    else if (b.saut) { stepBond(u, dt); return; }
    else if (b.mord > 0) { face = b.mord > 0.2 ? t : null; b.mord -= dt; if (b.mord <= 0) lanceAttaque(u, t, d, port); }
    else if (def.ranged && d < def.range && d > 4 && t === h) { face = t; if (u.cool <= 0 && voit(u, t) && !masque(u, t)) { u.cool = 2.6; if (!SIM) { _a.set(u.x, u.y + u.ud.chest * 1.4, u.z); _b.set(t.x + rnd(-0.4, 0.4), t.y + 1.4, t.z + rnd(-0.4, 0.4)); tracer(_a, _b, def.shotColor); u.anim = 0.3; u.animK = 1; } snd('crachat', u.x, u.z); if (CH.esq <= 0 && Math.random() < (CH.v > 3 ? 0.35 : 0.7)) frapper(u, t); } }
    else if (d < port + 1.5 && masque(u, t)) { face = null; const q = contourne(u, t); D(q, vCourse(u) * 0.55); direct = true; }
    else if (d < port || bondPossible(u, t, d)) { face = t; if (u.cool <= 0) prepareAttaque(u, t, d, port); }
    else if ((enc = encercle(u, t, d))) { if (Math.hypot(enc.x - u.x, enc.z - u.z) > 2) { D(enc, vCourse(u)); } else face = t; }
    else { // approche ; les petits prédateurs arrivent par les flancs
      const fl = def.radius < 1.2 && d > 6 ? Math.min(7, d * 0.45) * b.side : 0, ux = (t.x - u.x) / d, uz = (t.z - u.z) / d; D({ x: clamp(t.x - uz * fl, -MAP + 5, MAP - 5), z: clamp(t.z + ux * fl, -MAP + 5, MAP - 5) }, vCourse(u) * (u.cool > 0 && d < 5 ? 0.6 : 1)); direct = d < 7;
      if (def.pack === undefined && !def.ranged && isBig(u) && d < 14 && time - (b.rugi || -99) > 14) { b.rugi = time; crier(u, 1.2); shake = Math.max(shake, 0.15); }
    }
  } else if (b.st === 'menace') { const t = b.cible || h, d = hyp(u, t); face = t; if (lacheProie(u, t, d)) return; const pc = d > 12 && placeCercle(u, t); if (pc && Math.hypot(pc.x - u.x, pc.z - u.z) > 1.5) { D(pc, 2.6); face = null; } if (d < 8 + def.radius || (b.t <= 0 && d < 15)) preparerCharge(u); else if (b.t <= 0) { if (d > 22) { b.al = 0.3; etat(u, 'calme', 2); } else { b.t = 2.5; crier(u, 0.6); } } }
  else if (b.st === 'elan') { const t = b.cible || h; face = t; if (!SIM && Math.random() < dt * 9) dust(u.x, u.z, 1); if (b.t <= 0) { const d = hyp(u, t) || 1; b.dx = (t.x - u.x) / d; b.dz = (t.z - u.z) / d; etat(u, 'charge', clamp(d / 8.5 + 0.7, 1, 2.6)); b.touche = false; } }
  else if (b.st === 'charge') {
    const t = b.cible || h; gx = u.x + b.dx * 5; gz = u.z + b.dz * 5; sp = VCHARGE[u.type] || 9; direct = true;
    if (!b.touche && hyp(u, t) < def.radius + t.def.radius + 1.1) { b.touche = true; if (t === h) b.encorne = true; frapper(u, t, 1.35); b.t = Math.min(b.t, 0.4); }
    if (b.t <= 0 || Math.abs(u.x + b.dx) > MAP - 4.5 || Math.abs(u.z + b.dz) > MAP - 4.5) { etat(u, 'menace', 2.2); u.stunT = 0.9; b.chargeN = (b.chargeN || 0) + 1; b.dMen = 0; }
  }
  if (u.stunT > 0) sp = 0;
  marcher(u, gx, gz, sp, face, direct, dt);
}
// Les corps sont pleins. Chaque espèce est mesurée une fois sur son modèle, tranche par tranche, puis couverte de cercles, de la croupe à la tête.
// La queue, trop fine, n'en a pas. Entre deux bêtes, la plus lourde cède le moins.
const CORPS_A = [], CORPS_B = [], SILHOUETTES = {};
function silhouette(u) { // [décalage le long du corps, rayon], à l'échelle 1
  if (SILHOUETTES[u.type]) return SILHOUETTES[u.type]; const m = u.mesh, k = m.scale.x || 1, inv = new THREE.Matrix4(), v = new THREE.Vector3(), W = {}, pas = Math.max(0.12, u.def.radius * 0.2) / k; m.updateMatrixWorld(true); inv.copy(m.matrixWorld).invert();
  m.traverse(o => { const P = o.isMesh && o.geometry.attributes.position; if (P) for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); const z = Math.round(v.z / pas); W[z] = Math.max(W[z] || 0, Math.abs(v.x)); } });
  const max = Math.max(...Object.values(W)), l = z => W[z] === undefined ? Math.max(W[z - 1] || 0, W[z + 1] || 0) : W[z]; let a = 0, b = 0; while (l(a - 1) > max * 0.3) a--; while (l(b + 1) > max * 0.25) b++;
  const L = [], n = clamp(Math.round((b - a) * pas / (max * 0.9)), 1, 6); for (let i = 0; i < n; i++) { const z = lerp(a, b, (i + 0.5) / n); L.push([z * pas, clamp(l(Math.round(z)) * 0.9, max * 0.3, max * 0.8)]); }
  return SILHOUETTES[u.type] = L;
}
function cerclesCorps(u, L, simple) {
  L.length = 0; if (simple || !u.mesh || !u.ud) { L.push(u.x, u.z, u.def.radius * 0.8); return L; }
  const k = u.mesh.scale.x || 1, s = Math.sin(u.rot) * k, c = Math.cos(u.rot) * k; for (const [z, r] of silhouette(u)) L.push(u.x + s * z, u.z + c * z, r * k); return L;
}
function recouvre(u, o, simple) { // profondeur du plus grand recouvrement, et par où en sortir
  const A = cerclesCorps(u, CORPS_A, simple), B = cerclesCorps(o, CORPS_B, simple); let m = 0, x = 0, z = 0;
  for (let i = 0; i < A.length; i += 3) for (let j = 0; j < B.length; j += 3) { const dx = A[i] - B[j], dz = A[i + 1] - B[j + 1], d = Math.hypot(dx, dz), p = A[i + 2] + B[j + 2] - d; if (p > m) { m = p; if (d > 0.01) { x = dx / d; z = dz / d; } else { x = Math.sin(u.id); z = Math.cos(u.id); } } }
  if (m > 0.4) { const dx = u.x - o.x, dz = u.z - o.z, d = Math.hypot(dx, dz); if (d > 0.05) { x = dx / d; z = dz / d; } else { const k = u.id > o.id ? 1 : -1; x = k; z = 0; } } // très emmêlées : on les sépare par le centre, sinon la tête tire d'un côté et la croupe de l'autre
  return m ? { p: m, x, z } : null;
}
function ecarteCorps(u, sp, dt) {
  if (u.def.fly || u.stunT > 1e6) return;
  for (const o of units) {
    if (o === u || !o.alive || !o.b || o.def.fly || o.def.waterOnly !== u.def.waterOnly || Math.hypot(o.x - u.x, o.z - u.z) > (u.def.radius + o.def.radius) * 2.6 + 0.5) continue;
    const q = recouvre(u, o, u.b.cible === o || o.b.cible === u); if (!q || q.p < 0.04) continue; // le chasseur et sa proie doivent pouvoir se toucher
    const mu = u.def.radius ** 2, mo = o.def.radius ** 2, e = Math.min(q.p * (o.capt || o.stunT > 1e6 ? 1 : mo / (mu + mo)), Math.max(2.5, sp) * dt), nx = clamp(u.x + q.x * e, -MAP + 4, MAP - 4), nz = clamp(u.z + q.z * e, -MAP + 4, MAP - 4);
    if (u.def.waterOnly ? groundY(nx, nz) <= WATER_Y - 0.3 : !nBlock[nav(nx, nz)] || nBlock[nav(u.x, u.z)]) { u.x = nx; u.z = nz; }
  }
}
function marcher(u, gx, gz, sp, face, direct, dt) {
  const def = u.def; mv.x = mv.z = 0; const x0 = u.x, z0 = u.z;
  if (sp > 0) direct || def.fly || def.waterOnly ? toward(u, gx, gz) : steer(u, gx, gz);
  for (const o of units) { if (o === u || !o.alive || o === CH.h) continue; const dx = u.x - o.x, dz = u.z - o.z, m = (def.radius + o.def.radius) * 0.95, d = Math.hypot(dx, dz); if (d > 0.001 && d < m) add(dx / d, dz / d, (m - d) * 1.5); }
  const L = Math.hypot(mv.x, mv.z); if (u.tunnel > 0) return;
  if (L > 0.02) {
    let v = Math.max(sp, L > 0.4 ? 0.8 : 0) * Math.min(1, L) * (u.slowT > 0 ? 0.55 : 1) * (inWaterAt(u.x, u.z) && !def.swimmer ? 0.6 : 1); const dx = mv.x / L, dz = mv.z / L;
    let nx = clamp(u.x + dx * v * dt, -MAP + 4, MAP - 4), nz = clamp(u.z + dz * v * dt, -MAP + 4, MAP - 4);
    if (def.waterOnly) { if (groundY(nx, nz) > WATER_Y - 0.3) { nx = u.x; nz = u.z; u.b.gT = 0; u.b.t = Math.min(u.b.t, 0.5); } }
    else if (!def.fly && !nBlock[nav(u.x, u.z)] && nBlock[nav(nx, nz)]) { if (!nBlock[nav(nx, u.z)]) nz = u.z; else if (!nBlock[nav(u.x, nz)]) nx = u.x; else { nx = u.x; nz = u.z; } }
    u.x = nx; u.z = nz; turn(u, face ? face.x - u.x : dx, face ? face.z - u.z : dz, dt * (sp > 2 ? 1 : 0.35));
  } else if (face) turn(u, face.x - u.x, face.z - u.z, dt * 0.6);
  for (const tr of def.fly || def.waterOnly ? [] : trees) { const dx = u.x - tr.x, dz = u.z - tr.z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue; const d = Math.hypot(dx, dz), m = tr.r + def.radius * 0.6; if (d < m) { if (isBig(u) && sp > 3) { fellTree(tr, -dx, -dz); snd('arbre', tr.x, tr.z); break; } if (d > 0.001) { u.x = tr.x + dx / d * m; u.z = tr.z + dz / d * m; } } }
  ecarteCorps(u, sp, dt);
  u.speedNow = Math.hypot(u.x - x0, u.z - z0) / Math.max(dt, 1e-4);
  if (sp > 3 && u.speedNow < sp * 0.15) { u.b.coince = (u.b.coince || 0) + dt; if (u.b.coince > 0.8) { u.b.coince = 0; u.path = null; u.b.gT = 0; u.b.side *= -1; } } else u.b.coince = 0;
  if (u.hp < u.maxHp * 0.65 && (u.b.sang += u.speedNow * dt) > 2.2) { u.b.sang = 0; if (!SIM) goutteSang(u, u.x + rnd(-0.3, 0.3), u.z + rnd(-0.3, 0.3), 0.22 + def.radius * 0.12); }
  if (u.speedNow > 0.4) laissePas(u, dt);
  poseBete(u, dt);
}
function poseBete(u, dt) { // foulée accordée à la taille : un géant ne trottine pas
  const v = u.speedNow; u.phase += dt * (v * 2.9 / u.ud.chest - v * 2.2 - 1.2); pose(u, dt); if (!u.mesh) return;
  const b = u.b;
  if (u.ud.cou) { if (u.capt) { b.couche = Math.min(1, (b.couche || 0) + dt / dureeMort(u)); animMort(u, b.couche, u.y); } return; }
  if (b.boite && v > 0.3 && !u.capt) { u.mesh.rotation.z = Math.sin(u.phase) * 0.09; u.mesh.position.y -= Math.max(0, Math.sin(u.phase)) * u.ud.chest * 0.06; } if (b.st === 'repos' && v < 0.3) { u.mesh.position.y -= u.ud.chest * 0.28; if (u.ud.head) u.ud.head.rotation.x = 0.35; }
  if (u.capt) { u.mesh.rotation.z = lerp(u.mesh.rotation.z || 0, 0, 1); b.couche = Math.min(1, (b.couche || 0) + dt * 0.8); u.mesh.rotation.z = b.couche * 1.45 * u.fallSide; u.mesh.position.y = u.y + b.couche * Math.min(0.9, u.def.radius * 0.35); }
  else if (u.ud.head) { if (estSent(u) && b.st === 'calme') u.ud.head.rotation.x = -0.25; else if (b.st === 'calme' && v < 0.2 && b.tmp !== 'chasse' || b.st === 'mange') u.ud.head.rotation.x = 0.55 + Math.sin(time * 3 + u.id) * 0.08; else if (b.st === 'elan') u.ud.head.rotation.x = 0.4; }
}

function vaBoire(u) { let m = null, d = 50; for (const q of MAPCFG.mares) { const e = Math.hypot(q[0] - u.x, q[1] - u.z); if (e < d) { d = e; m = q; } } if (!m || d < m[2] + 4) return false; const k = (m[2] + 2.5) / d; u.b.gx = m[0] + (u.x - m[0]) * k; u.b.gz = m[1] + (u.z - m[1]) * k; return true; }

// ---- Un pas de chasse ----
function stepChasse(dt, I) {
  time += dt; for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); }
  if (fireCount) stepFire(dt); else flames.count = 0;
  const h = CH.h; if (h.alive) stepHero(dt, I);
  for (const u of units.slice()) if (u !== h || !h.alive) { if (u.alive) { const d = hyp(u, h); if (u.mesh) { u.mesh.visible = d < 125 && !(u.tunnel > 0); const f = u.ud.fin || 0, n = d < PRES + (f > 1 ? 3 : 0) ? 2 : d < LOIN + (f ? 5 : 0) ? 1 : 0; if (f !== n) finesse(u.mesh, u.type, n); } if (d > 70 && u.b && u.b.st === 'calme') { u.b.acc = (u.b.acc || 0) + dt; if (u.b.acc > 0.12) { stepBete(u, u.b.acc); u.b.acc = 0; } } else stepBete(u, dt); } else { if (u.b) u.dead = Math.min(u.dead, 20); if (!SIM) stepCorpse(u, dt); } }
  CH.marque = (CH.marque || 0) - dt; if (CH.coup && (CH.coup.t -= dt) <= 0) CH.coup = null;
  CH.menace = 0; for (const u of units) if (u.b && u.alive && !u.capt) { const b = u.b, k = b.cible === h && (b.st === 'attaque' || b.st === 'charge' || b.st === 'elan' || b.st === 'menace' || b.st === 'bluff') ? 2 : b.al; if (k > CH.menace) CH.menace = k; if (k === 2 && hyp(u, h) < 20) heat = Math.min(1, heat + dt * 0.3); }
  stepGroupes(dt);
  // une piste vague vers la cible la plus proche, rafraîchie de temps en temps
  if ((CH.indT -= dt) <= 0) {
    CH.indT = 7; CH.indice = null; const C = CH.C.cible, L = units.filter(u => u.b && u.alive && !u.capt && !u.juv && (!C || C[u.type] && (CH.fait[u.type] || 0) < C[u.type]) && (!CH.C.trophee || candidat(u)));
    if (!CH.rempli && L.length) { CH.indT = MAP > 60 ? 20 : 7; const q = L.reduce((a, u) => hyp(u, h) < hyp(a, h) ? u : a); CH.indice = { r: clamp(hyp(q, h) * 0.3, 6, 34), x: 0, z: 0 }; const I = CH.indice; I.x = q.x + rnd(-0.7, 0.7) * I.r; I.z = q.z + rnd(-0.7, 0.7) * I.r; }
    if (C && !CH.rempli && !(CH.C.trophee && enAttente())) for (const t in C) { const reste = C[t] - (CH.fait[t] || 0), la = units.filter(u => u.type === t && u.alive && !u.capt && !u.juv && (!CH.C.trophee || candidat(u))).length; if (la < reste) { ajouteTroupe(t, reste - la, true); say('Un autre animal recherché entre dans la vallée.', 2.8, 'a'); } }
  }
  stepLieux(dt); stepCarcasses(dt); stepEquipe(dt); stepPistage(dt); stepRecit(dt); stepPort(dt); stepHumour(dt); stepSecrets(dt); stepReperes(dt); stepReliques(); CH.auCamp = h.alive && Math.hypot(h.x - CH.camp.x, h.z - CH.camp.z) < 5; if (CH.auCamp && time > 3) pleinCamp();
  if (!h.alive) { CH.fin += dt; if (CH.fin > 3) return finChasse(false); }
  return null;
}
// Au camp : le plein se fait tout seul si rien ne te poursuit. On rentre quand le contrat est rempli.
const peutRentrer = () => CH.auCamp && (CH.rempli || (!CH.C.cible && !CH.C.lieux && !CH.C.escorte && CH.journal.length > 0));
const presHabitant = () => CH.voisin && !(CH.ami && CH.ami.g === CH.voisin); // parler passe avant « terminer la chasse »
const agirCamp = () => CH.carte && motoPrete() ? (appelMoto(), null) : CH.pres ? (agirLieu(CH.pres), null) : CH.carc ? (examine(CH.carc), null) : peutRentrer() && !presHabitant() ? finChasse(true) : CH.voisin ? (aborde(), null) : CH.auMoteur ? (rouler(), null) : null;
function pleinCamp() {
  const h = CH.h; if (CH.menace >= 2 || time < (CH.pleinT || 0) || (CH.res + CH.mag >= CH.A.res + CH.A.mag && CH.soins >= nSoins() && CH.pieges >= nPieges() && CH.appats >= nAppats() && h.hp >= h.maxHp)) return;
  CH.pleinT = time + 6; remplitArmes(); CH.soins = nSoins(); CH.pieges = nPieges(); CH.appats = nAppats(); h.hp = h.maxHp; snd('recharge'); say('Le camp te remet à neuf : munitions, bandages, pièges, appâts et repos.');
}
function finChasse(ok) {
  const S = SAVE.chasse, k = CH.reg.contrat, brut = pointsChasse(), pts = ok ? brut : Math.round(brut * (CH.h.alive ? 0.4 : 0.15)), r = { ok, pts, brut, journal: CH.journal, tirs: CH.tirs, touches: CH.touches, time, contrat: k, record: false, bonus: CH.bonus, tueur: CH.tueur, gibier: (CH.gibier || []).slice(), kayoux: (CH.kayoux || []).length, coteK: (CH.kayoux || []).reduce((a, c) => a + coteMin(c), 0) };
  if (!SIM) { S.n++; rangeKayoux(ok); rangeGibier(ok); if (ok) { r.record = pts > (S.rec[k] || 0); if (r.record) S.rec[k] = pts; for (const j of CH.journal) S.troph[j.type] = (S.troph[j.type] || 0) + 1; } r.succes = checkAch({}); r.solde = armu().pts += pts; save(); }
  return CH.res2 = r;
}
