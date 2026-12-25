// ================= Port-Refuge : tenues, quêtes, le Kurwa, les veillées et le livre deux =================
// ---- Tenues : ce qui distingue chaque habitant, posé sur le corps commun (b) ou la tête (h) ----
const TENUES = {
  damien: { t: 'Marinière sous un tablier de cuir roussi, avant-bras nus, tenailles à la ceinture, marteau en main. Marc de café sur les joues, les bras et le tablier. Un filet de bave au menton, en permanence.', f(part, M, b, h) {
    const bl = M(0xf4e8c1), cu = M(0x744630), marc = M(0x3b2a22), ac = M(0x6e6e78), bave = M(0x8cc5d6);
    for (let i = 0; i < 4; i++) part(Box(0.62 - i * 0.02, 0.05, 0.05), bl, 0, 1.56 - i * 0.07, 0.29, b);
    part(Box(0.5, 0.42, 0.06), cu, 0, 1.16, 0.33, b); part(Box(0.3, 0.14, 0.05), M(0x5d3b2a), 0, 1.02, 0.37, b); [-0.2, 0.2].forEach(x => part(Box(0.05, 0.34, 0.05), cu, x, 1.5, 0.32, b));
    [[-0.14, 1.26, 0.37], [0.16, 1.12, 0.37], [0.05, 1.32, 0.37]].forEach((p, i) => part(Box(0.12 - i * 0.02, 0.07, 0.03), marc, ...p, b)); [-0.5, 0.5].forEach(x => part(Box(0.16, 0.09, 0.2), marc, x, 1.34, 0.12, b));
    [[-0.13, 0.17, 0.05], [0.12, 0.2, 0.08]].forEach(([x, y, w]) => part(Box(w + 0.03, 0.06, 0.03), marc, x, y, 0.185, h)); part(Box(0.16, 0.05, 0.03), marc, 0.02, 0.35, 0.185, h);
    part(Box(0.045, 0.16, 0.04), bave, 0.06, 0.02, 0.235, h); part(Sph(0.035), bave, 0.06, -0.08, 0.24, h);
    [-0.04, 0.04].forEach(z => part(Box(0.04, 0.42, 0.04), ac, -0.42, 0.78, z, b)); part(Box(0.05, 0.08, 0.16), ac, -0.42, 0.56, 0, b); } },
  jonah: { t: 'Bandana madras noué sur le crâne, anneau d\'or à l\'oreille, tablier taché. Trois pochettes d\'épices à la ceinture et, qui dépasse de sa poche, une chaussette qui n\'est pas à lui.', f(part, M, b, h) {
    const R = M(0xc4452e), J = M(0xf2c14e), V = M(0x5a8a3a), or = M(0xf2c14e);
    part(Box(0.45, 0.13, 0.45), R, 0, 0.42, -0.01, h); part(Box(0.46, 0.04, 0.46), J, 0, 0.42, -0.01, h); [-0.12, 0.12].forEach(x => part(Box(0.05, 0.135, 0.455), V, x, 0.42, -0.01, h)); part(Box(0.12, 0.22, 0.06), R, 0.08, 0.28, -0.27, h).rotation.z = 0.35; part(Box(0.1, 0.18, 0.06), J, -0.07, 0.29, -0.27, h).rotation.z = -0.4;
    part(new THREE.TorusGeometry(0.05, 0.016, 4, 8), or, 0.235, 0.13, 0.03, h).rotation.y = 1.57;
    part(Box(0.17, 0.035, 0.03), M(0xfbf3d9), 0.02, 0.085, 0.225, h);
    [[-0.3, R], [-0.16, J], [0.3, V]].forEach(([x, c]) => { part(Box(0.12, 0.15, 0.1), c, x, 0.85, 0.24, b); part(Box(0.13, 0.04, 0.11), M(0x5d3b2a), x, 0.93, 0.24, b); });
    [[0.08, 1.12, 0x8e2c25], [-0.1, 0.95, 0xe8743b]].forEach(([x, y, c]) => part(Box(0.09, 0.07, 0.02), M(c), x, y, 0.3, b));
    part(Box(0.09, 0.26, 0.08), M(0xf4e8c1), 0.36, 0.72, 0.12, b); part(Box(0.1, 0.05, 0.09), M(0x3b6d8f), 0.36, 0.78, 0.12, b); part(Box(0.09, 0.08, 0.15), M(0xf4e8c1), 0.36, 0.57, 0.16, b); } },
  paulin: { t: 'Tunique claire croisée, large ceinture, courte cape brune. Mèche blonde rabattue sur le front, pinces et bobine de cuivre à la hanche, sabre bleu en grille-pain recyclé. Un tire-bouchon pend à son cou.', f(part, M, b, h) {
    const T = M(0xead09a), C = M(0x5d3b2a), cu = M(0xe8743b), ac = M(0xc8c8cc);
    [-1, 1].forEach(s => { const p = part(Box(0.17, 0.72, 0.05), T, s * 0.1, 1.33, 0.29, b); p.rotation.z = s * 0.32; }); part(Box(0.62, 0.2, 0.44), C, 0, 1.0, 0.01, b); part(Box(0.16, 0.12, 0.04), ac, 0, 1.0, 0.25, b); part(Box(0.34, 0.36, 0.04), T, 0, 0.76, 0.22, b);
    part(Box(0.74, 0.86, 0.07), C, 0, 1.2, -0.31, b).rotation.x = 0.12; part(Box(0.78, 0.13, 0.4), C, 0, 1.6, -0.06, b);
    const m = part(Box(0.24, 0.09, 0.08), M(0xf2c14e), -0.08, 0.36, 0.2, h); m.rotation.z = 0.3; part(Box(0.14, 0.07, 0.07), M(0xffe08a), 0.1, 0.4, 0.2, h);
    part(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 7), cu, -0.36, 0.86, 0.1, b).rotation.z = 1.57; part(Box(0.05, 0.28, 0.05), M(0xc4452e), 0.36, 0.8, 0.14, b);
    part(Box(0.12, 0.035, 0.04), M(0x744630), 0, 1.5, 0.34, b); part(Box(0.025, 0.13, 0.025), ac, 0, 1.42, 0.34, b); } },
  lucas: { t: 'Blouson de cuir noir à bandes claires, fermeture éclair, gants, épaules larges. Foulard rouge, lunettes de moto remontées sur le front, chaîne à la ceinture, guitare en travers du torse.', f(part, M, b, h) {
    const N = M(0x23262f), cl = M(0xf4e8c1), ac = M(0xc8c8cc), r = M(0xc4452e);
    [-1, 1].forEach(s => { part(Sph(0.2), N, s * 0.5, 1.54, 0, b); part(Box(0.24, 0.05, 0.26), cl, s * 0.55, 1.46, 0.02, b); part(Box(0.24, 0.03, 0.26), r, s * 0.56, 1.41, 0.02, b); const c = part(Box(0.1, 0.24, 0.07), N, s * 0.14, 1.56, 0.31, b); c.rotation.z = s * 0.5; });
    for (let i = 0; i < 6; i++) part(Box(0.035, 0.05, 0.03), ac, 0.09, 1.5 - i * 0.09, 0.37, b); part(Box(0.4, 0.12, 0.36), r, 0, 1.63, 0.05, b); part(Box(0.16, 0.14, 0.05), r, 0, 1.54, 0.3, b).rotation.z = 0.785;
    part(Box(0.42, 0.1, 0.06), N, 0, 0.42, 0.21, h); [-0.1, 0.1].forEach(x => part(Box(0.14, 0.08, 0.05), M(0xe0a042), x, 0.42, 0.235, h)); part(Box(0.45, 0.05, 0.44), N, 0, 0.41, 0, h);
    for (let i = 0; i < 5; i++) part(Box(0.05, 0.05, 0.05), ac, -0.38 + i * 0.03, 0.88 - Math.sin(i / 4 * 3.1) * 0.12, 0.2 - i * 0.07, b); } },
  guylain: { t: 'Châtain, rasé, casquette rouge. Fusil de chasse en main, jumelles sur la poitrine, petit dinosaure vert cousu à la poche. Dans le dos, un sac bleu Action d\'où sortent un gigot et deux bouteilles de rouge.', f(part, M, b, h) {
    const v = M(0x94b957), n = M(0x23262f), vin = M(0x23331f), etiq = M(0xf4e8c1), bleu = M(0x5a9ab8);
    part(Box(0.15, 0.08, 0.03), v, -0.22, 1.36, 0.3, b); part(Box(0.05, 0.12, 0.03), v, -0.15, 1.42, 0.3, b); part(Box(0.09, 0.05, 0.03), v, -0.12, 1.47, 0.3, b); [-0.27, -0.18].forEach(x => part(Box(0.03, 0.06, 0.03), v, x, 1.3, 0.3, b));
    [-0.07, 0.07].forEach(x => { part(Box(0.1, 0.17, 0.11), n, x, 1.42, 0.36, b); part(Box(0.07, 0.03, 0.08), bleu, x, 1.33, 0.36, b); }); part(Box(0.34, 0.03, 0.3), n, 0, 1.63, 0.14, b);
    part(Box(0.54, 0.14, 0.32), etiq, 0, 1.36, -0.41, b); [-0.18, 0.02].forEach(x => { part(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 7), vin, x, 1.82, -0.42, b); part(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 6), vin, x, 2.05, -0.42, b); part(Box(0.12, 0.13, 0.03), etiq, x, 1.83, -0.5, b); part(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 6), M(0xc4452e), x, 2.14, -0.42, b); });
    const g = part(Sph(0.16), M(0x8e2c25), 0.22, 1.8, -0.4, b); g.scale.y = 1.3; part(Box(0.05, 0.3, 0.05), etiq, 0.25, 2.05, -0.4, b).rotation.z = -0.25;
    part(Box(0.12, 0.07, 0.03), etiq, 0, 0.45, 0.21, h); } },
  pib: { t: 'Fin, cheveux châtain roux, barbe légère, lunettes rondes. Veste crème, foulard rose, une bouteille de champagne à capsule dorée à la main et une coupe accrochée à la ceinture.', f(part, M, b, h) {
    const roux = M(0x8f5a36), N = M(0x23262f), v = M(0xcfe8f0), or = M(0xf2c14e);
    [-0.105, 0.105].forEach(x => { part(Box(0.15, 0.13, 0.02), N, x, 0.245, 0.205, h); part(Box(0.11, 0.09, 0.02), v, x, 0.245, 0.212, h); part(Box(0.04, 0.05, 0.02), N, x, 0.24, 0.225, h); }); part(Box(0.07, 0.025, 0.02), N, 0, 0.26, 0.21, h);
    part(Box(0.3, 0.07, 0.06), roux, 0, 0.045, 0.165, h); part(Box(0.14, 0.025, 0.04), roux, 0, 0.125, 0.19, h); part(Box(0.2, 0.08, 0.14), roux, 0.05, 0.5, 0.06, h).rotation.z = -0.25;
    part(Box(0.34, 0.1, 0.34), M(0xe88aa0), 0, 1.62, 0.04, b); part(Box(0.1, 0.24, 0.05), M(0xe88aa0), 0.06, 1.47, 0.3, b).rotation.z = 0.2;
    part(new THREE.CylinderGeometry(0.07, 0.02, 0.12, 6), v, 0.34, 0.86, 0.16, b); part(Box(0.02, 0.1, 0.02), or, 0.34, 0.76, 0.16, b); } },
  adrien: { t: 'Cheveux bruns en bataille, tablier de cave bordeaux, chemise ouverte. Une bouteille de rouge dans une main, un tire-bouchon dans l\'autre, des bouchons enfilés en bandoulière.', f(part, M, b, h) {
    const T = M(0x6b2737), l = M(0xc9a06a), C = M(0x5d3b2a);
    part(Box(0.46, 0.5, 0.05), T, 0, 0.9, 0.27, b); part(Box(0.5, 0.05, 0.4), C, 0, 1.12, 0.01, b); part(Box(0.18, 0.14, 0.03), C, 0, 0.82, 0.3, b);
    for (let i = 0; i < 7; i++) { const k = -0.3 + i * 0.1; part(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6), l, -k * 0.7, 1.3 + k * 0.75, 0.31, b).rotation.z = 0.8; }
    part(Box(0.22, 0.09, 0.14), M(0x2a1c16), -0.06, 0.5, 0.08, h).rotation.z = 0.3; part(Box(0.07, 0.05, 0.02), M(0xc4667a), 0, 0.17, 0.262, h); } },
  mathilde: { t: 'Gilet bordeaux boutonné, chignon gris, lunettes, trousseau de clés à la ceinture. Le registre ne la quitte pas.', f(part, M, b, h) {
    part(Sph(0.15), M(0xc8c8cc), 0, 0.42, -0.24, h); part(Box(0.3, 0.03, 0.03), M(0x744630), 0, 0.45, -0.24, h).rotation.z = 0.4; for (let i = 0; i < 4; i++) part(Box(0.05, 0.05, 0.03), M(0xf2c14e), 0.13, 1.54 - i * 0.13, 0.3, b);
    part(new THREE.TorusGeometry(0.08, 0.02, 4, 8), M(0xc8c8cc), -0.34, 0.84, 0.2, b); [-0.06, 0, 0.06].forEach(x => part(Box(0.03, 0.17, 0.03), M(x ? 0xf2c14e : 0xc8c8cc), -0.34 + x, 0.72, 0.21, b)); } },
  barnabe: { t: 'Bandage sur l\'oreille perdue, collier de dents, manteau en peaux rapiécées, fusil plus vieux que le port.', f(part, M, b, h) {
    const o = M(0xfbf3d9); part(Box(0.07, 0.2, 0.2), o, 0.215, 0.2, 0.01, h); part(Box(0.41, 0.05, 0.41), o, 0, 0.33, 0, h); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.1; part(Cone(0.03, 0.14, 4), o, a, 1.47 + Math.abs(a) * 0.4, 0.33, b).rotation.x = Math.PI; }
    [[-0.3, 1.2, 0x5d3b2a], [0.28, 1.12, 0xb8814e], [0.2, 1.52, 0x744630]].forEach(([x, y, c]) => part(Box(0.17, 0.18, 0.05), M(c), x, y, 0.3, b).rotation.z = 0.2); } },
  ines: { t: 'Blouse claire tachée de vert, stéthoscope autour du cou, seringue passée dans la poche, bottes de marais.', f(part, M, b) {
    const n = M(0x23262f); [-0.13, 0.13].forEach(x => part(Box(0.035, 0.34, 0.04), n, x, 1.48, 0.29, b)); part(Box(0.28, 0.035, 0.04), n, 0, 1.31, 0.3, b); part(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8), M(0xc8c8cc), 0, 1.25, 0.32, b).rotation.x = 1.57;
    part(Box(0.05, 0.2, 0.05), M(0x8cc5d6), 0.2, 1.44, 0.3, b); [[-0.2, 1.1], [0.12, 1.05]].forEach(([x, y]) => part(Box(0.1, 0.08, 0.03), M(0x94b957), x, y, 0.27, b)); } },
  lou: { t: 'Casque trop grand, radio en bandoulière, antenne montée sur un manche de parapluie, genoux écorchés.', f(part, M, b, h) {
    const n = M(0x23262f); part(Box(0.42, 0.44, 0.22), M(0x5a6a3a), 0, 1.3, -0.36, b); part(Box(0.04, 1.3, 0.04), M(0xc8c8cc), 0.15, 2.1, -0.36, b); [0, 0.785, 1.57, 2.36].forEach(a => { part(Box(0.5, 0.025, 0.025), M(0xc4452e), 0.15, 2.7, -0.36, b).rotation.y = a; });
    part(Box(0.09, 0.15, 0.13), n, -0.23, 0.2, 0.02, h); part(Box(0.03, 0.03, 0.2), n, -0.22, 0.1, 0.16, h); [[-0.1, 1.38], [0, 1.38], [0.1, 1.38]].forEach(([x, y], i) => part(Box(0.05, 0.05, 0.03), M([0xc4452e, 0xf2c14e, 0x94b957][i]), x, y, -0.48, b)); } },
  vauquelin: { t: 'Uniforme violet impeccable, épaulettes dorées, cinq médailles. Onze petites encoches sur la crosse du fusil.', f(part, M, b) {
    const or = M(0xf2c14e); [-1, 1].forEach(s => { part(Box(0.24, 0.06, 0.28), or, s * 0.43, 1.66, 0, b); for (let i = 0; i < 4; i++) part(Box(0.03, 0.12, 0.04), or, s * 0.54, 1.6, -0.1 + i * 0.07, b); });
    for (let i = 0; i < 5; i++) { const x = -0.34 + (i % 3) * 0.1, y = 1.5 - (i > 2 ? 0.15 : 0); part(Box(0.07, 0.06, 0.03), M([0xc4452e, 0x3b6d8f, 0x94b957, 0xe8743b, 0xf4e8c1][i]), x, y, 0.31, b); part(Box(0.05, 0.05, 0.03), or, x, y - 0.06, 0.31, b); } } },
  helene: { t: 'Veste de terrain décolorée par douze ans de soleil, marteau de géologue, loupe au cou, tresse brune passée au gris.', f(part, M, b, h) {
    part(Box(0.05, 0.4, 0.05), M(0x744630), -0.42, 0.78, 0.1, b); part(Box(0.05, 0.08, 0.26), M(0x9a9aa2), -0.42, 0.98, 0.1, b); part(new THREE.TorusGeometry(0.055, 0.018, 4, 8), M(0xc8c8cc), 0, 1.36, 0.32, b);
    for (let i = 0; i < 4; i++) part(Box(0.11 - i * 0.012, 0.12, 0.1), M(i % 2 ? 0x9a9aa2 : 0x744630), 0.2, 0.02 - i * 0.12, 0.08, h); } },
};
function buildKurwa() { // le 4x4 de Guylain : carré, cabossé, chargé de viande et de caisses de vin
  const g = new THREE.Group(), { mats, M, part } = kit(), v = M(0x3e6b2f), v2 = M(0x2f4a26), n = M(0x23262f), ac = M(0x6e6e78), vit = M(0x8cc5d6), r = M(0xb8814e), bois = M(0xa26a44), lamp = M(0xffe08a);
  part(Box(1.7, 0.2, 3.7), n, 0, 0.72, 0, g); part(Box(1.75, 0.6, 1.25), v, 0, 1.1, 1.25, g); part(Box(1.55, 0.06, 1.1), v2, 0, 1.43, 1.25, g); part(Box(1.75, 0.62, 2.45), v, 0, 1.1, -0.6, g);
  part(Box(1.62, 0.62, 1.15), vit, 0, 1.7, 0.02, g); part(Box(1.7, 0.1, 1.25), v, 0, 2.04, 0.02, g); [[-0.8, 0.57], [0.8, 0.57], [-0.8, -0.55], [0.8, -0.55], [-0.8, 0], [0.8, 0]].forEach(([x, z]) => part(Box(0.09, 0.64, 0.09), v2, x, 1.7, z, g));
  part(Box(1.3, 0.3, 0.06), n, 0, 1.12, 1.9, g); for (let i = 0; i < 5; i++) part(Box(0.08, 0.26, 0.04), ac, -0.36 + i * 0.18, 1.12, 1.94, g); [-0.68, 0.68].forEach(x => part(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 8), lamp, x, 1.14, 1.92, g).rotation.x = 1.57);
  part(Box(1.95, 0.2, 0.18), ac, 0, 0.72, 2.0, g); [-0.45, 0.45].forEach(x => part(Box(0.08, 0.62, 0.08), ac, x, 1.05, 2.08, g)); part(Box(1, 0.08, 0.08), ac, 0, 1.36, 2.08, g); part(Box(0.62, 0.18, 0.03), M(0xf4e8c1), 0, 0.72, 2.11, g); for (let i = 0; i < 6; i++) part(Box(0.06, 0.1, 0.02), n, -0.23 + i * 0.092, 0.72, 2.13, g);
  [[-0.88, -1.2], [0.88, -1.2], [-0.88, 1.2], [0.88, 1.2]].forEach(([x, z]) => { wheel(part, M, x, 0.5, z, 0.5, 0.34, g); part(Box(0.36, 0.09, 1.2), n, x, 1.06, z, g); });
  [[-0.885, 1.2, -0.4, 0.5], [0.885, 1.05, 0.3, 0.3], [0.885, 1.25, -1.4, 0.4]].forEach(([x, y, z, l]) => part(Box(0.02, 0.2, l), r, x, y, z, g)); // rouille
  for (let i = 0; i < 4; i++) part(Box(1.5, 0.05, 0.06), ac, 0, 2.16, -0.4 + i * 0.28, g); [-0.45, -0.15, 0.15, 0.45].forEach(x => { part(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 7), lamp, x, 2.24, 0.62, g).rotation.x = 1.57; });
  part(Box(1.5, 0.1, 1.6), n, 0, 1.42, -1.05, g); [-0.42, 0.14].forEach((x, k) => { part(Box(0.5, 0.36, 0.55), bois, x, 1.62, -1.45, g); part(Box(0.52, 0.06, 0.57), M(0x744630), x, 1.62, -1.45, g); for (let i = 0; i < 4; i++) { const px = x - 0.13 + (i % 2) * 0.26, pz = -1.58 + (i >> 1) * 0.26; part(new THREE.CylinderGeometry(0.05, 0.06, 0.26, 6), M(0x23331f), px, 1.9, pz, g); part(Box(0.06, 0.06, 0.06), M(0xc4452e), px, 2.05, pz, g); } });
  const q = part(Sph(0.3), M(0x8e2c25), 0.35, 1.72, -0.82, g); q.scale.set(1.5, 0.9, 1); part(Box(0.5, 0.09, 0.09), M(0xfbf3d9), 0.85, 1.85, -0.82, g).rotation.z = 0.3; part(Sph(0.2), M(0xc4452e), -0.25, 1.66, -0.78, g);
  const sp = newGroup(0, 1.2, -1.95, g); sp.rotation.y = Math.PI / 2; wheel(part, M, 0, 0, 0, 0.42, 0.22, sp);
  g.userData = { legs: [], mats, muzzle: new THREE.Vector3(), chest: 1.2 }; return g;
}
DEFS.kurwa = { key: 'kurwa', team: 'hunters', label: 'Le Kurwa', cost: 0, desc: '', build: buildKurwa, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.6, passive: true };
Object.assign(SND, {
  moteur: (t, v) => { for (let i = 0; i < 9; i++) tone(t + i * 0.13, 0.12, v * 0.16, 'sawtooth', 55 + i * 7, 48 + i * 7); noise(t, 1.1, v * 0.12, 'lowpass', 300); },
  hic: (t, v) => tone(t, 0.09, v * 0.25, 'square', 420, 760),
});

// ---- Quêtes : on les reçoit en parlant, elles se valident en rentrant au camp ----
const QUETES = {
  pib: { titre: 'La cuvée perdue', but: 'Retrouver la caisse de champagne et rentrer.', gain: 'La cave de PIB te fait 30 % de remise.', lieu: 'caisse',
    don: 'Ma caisse a glissé de la remorque quelque part dans la brousse. Douze bouteilles. Ne cours pas avec, ne la secoue pas, et ne la montre pas à Paulin.', pris: 'La caisse est là. Une bouteille a sauté toute seule. Le bouchon est resté planté dans un tronc.',
    fin: [['pib', 'Onze ! Sur douze ! C\'est un sauvetage. Jonah, ça se fête, un zouk !'], ['jonah', 'J\'ai une cuisson.'], ['pib', 'Elle peut zouker aussi.']] },
  adrien: { titre: 'Le tire-bouchon du grand-père', but: 'Retrouver le tire-bouchon et rentrer.', gain: 'La cave d\'Adrien te fait 30 % de remise.', lieu: 'tirebouchon',
    don: 'J\'ai perdu LE tire-bouchon. Celui de mon grand-père. J\'en ai quatre autres, mais aucun ne connaît les chansons.', pris: 'Le tire-bouchon est planté dans une souche, très droit, comme une épée de légende.',
    fin: [['adrien', '♪ Il est revenu, tout tordu, le tire-bouchon du papi ♪'], ['lucas', '... Ça rime à peine.'], ['adrien', 'Ça rimera au troisième verre.']] },
  damien: { titre: 'L\'ancre de la Marie-Jeanne', but: 'Retrouver l\'ancre de son bateau et rentrer.', gain: 'Mâchoires bretonnes : un piège de plus, et il retient ses prises bien plus longtemps.', lieu: 'ancre',
    don: 'Mon bateau s\'est ouvert en deux, la Marie-Jeanne. L\'ancre a fini dans les terres, me demande pas comment. Bon acier de Douarnenez. Ramène-la, slurp, je t\'en fais des pièges.', pris: 'L\'ancre pèse un âne mort. Il y a des traces de dents dessus.',
    fin: [['damien', 'Elle ! C\'est elle ! Attends, je l\'essuie. Non, je l\'empire.'], ['damien', 'Mon père l\'avait forgée. Je vais la refondre en mâchoires. Il aurait aimé que ça morde.']] },
  jonah: { titre: 'Le piment de grand-mère', but: 'Cueillir le piment sauvage et rentrer.', gain: 'Appât de Jonah : un appât de plus, et les prédateurs s\'y attardent presque deux fois plus.', lieu: 'piment',
    don: 'Il y a un buisson de piment quelque part, je le sens d\'ici. Rouge, petit, méchant. C\'est pour une recette. Pas du tout pour le café du commandant.', pris: 'Tu en as touché un, puis ton œil. Tu pleures. Jonah rirait beaucoup.',
    fin: [['jonah', 'Merveilleux. Goûte. Non ? Tu apprends vite.'], ['jonah', 'La moitié pour tes appâts, un raptor ne résiste pas à ça. L\'autre moitié, tu l\'entendras vers midi.'], ['vauquelin', 'QUI A TOUCHÉ À MON CAFÉ ?']] },
  paulin: { titre: 'Un signal dans la forêt', but: 'Remettre en marche la vieille balise et rentrer.', gain: 'Balise réparée : les pages du carnet de Varenne sont indiquées sur ta carte et ta boussole.', lieu: 'balise',
    don: 'La balise de Varenne émet encore, mais de travers. Rebranche le fil bleu sur le fil bleu. C\'est notre seul espoir. J\'ai toujours voulu dire ça.', pris: 'Le fil bleu est rouge. Tu branches quand même. La balise se met à chanter.',
    fin: [['paulin', 'Je la capte ! Elle donne des positions. Hélène avait marqué chaque endroit où elle laissait une page.'], ['lou', 'Pourquoi semer son carnet partout ?'], ['paulin', 'Pour qu\'on la suive. On cache les plans dans le petit robot, pas dans le coffre.']] },
  lucas: { titre: 'La moto du col', but: 'Retrouver sa moto et rentrer.', gain: 'Lucas à ton service : une fois par sortie, ouvre la carte et appelle-le. Il te ramène au camp.', lieu: 'moto',
    don: 'J\'ai laissé ma moto là-bas. Réservoir vide. ... Merci.', pris: 'La moto est intacte. Sur la selle, une bouteille pleine, jamais ouverte, avec une étiquette : « pour Guylain, quand il ira mieux ».',
    fin: [['lucas', 'Elle démarre. ... Tu as vu la bouteille.'], ['lucas', 'N\'en parle pas. Je cherche encore comment le dire.'], ['lucas', 'Si tu es coincé, appelle. Je roule vite.']] },
  guylain: { titre: 'Cinq espèces, zéro balle', but: 'Observer de près cinq espèces différentes avant d\'avoir tiré dans la sortie, puis rentrer.', gain: 'Jumelles Action : en visant, tu lis l\'espèce, la distance et l\'humeur de l\'animal.', lieu: null,
    don: 'Bwarhh, chasser, c\'est bien, mais regarder ! Trouve-moi cinq espèces sans tirer une balle. À moins de trente mètres, hein. Je te file mes jumelles Action. Elles marchent presque.',
    fin: [['guylain', 'Bwarhh ! Cinq ! Raconte. Non, attends, je débouche quelque chose.'], ['paulin', 'Il débouche quelque chose ? J\'arrive.'], ['guylain', 'Tiens, les jumelles. L\'œil gauche voit double, mais c\'est peut-être moi. Votez bien.']] },
};
const quete = k => !!(SAVE.chasse.recit && SAVE.chasse.recit.q && SAVE.chasse.recit.q[k] === 2), nPieges = () => (quete('damien') ? 3 : 2) + bati('forge'), nAppats = () => (quete('jonah') ? 3 : 2) + bati('grenier');
const objetTrouve = (nom, ic, e, k, forme) => ({ nom, ic, c: '#ffe08a', r: 3, e, forme, agir(l) { CH.qf[k] = true; if (l.m && k !== 'paulin') scene.remove(l.m); snd('renfort'); say(QUETES[k].pris + ' Rentre au camp pour valider.', 7); } });
Object.assign(LIEUX, {
  ancre: objetTrouve('Ancre de Damien', '⚓', 'prendre l\'ancre', 'damien', put => { put(Box(0.18, 2.1, 0.18), 0x6e6e78, 0, 1.1, 0).rotation.z = 0.35; put(Box(1.1, 0.16, 0.16), 0x744630, -0.28, 1.85, 0).rotation.z = 0.35; [-1, 1].forEach(s => { put(Box(0.75, 0.18, 0.2), 0x6e6e78, 0.38 + s * 0.35, 0.3, 0).rotation.z = 0.35 + s * 0.6; }); put(new THREE.TorusGeometry(0.2, 0.05, 4, 8), 0x8a8a92, -0.4, 2.2, 0); [[-0.7, 0.8], [0.9, -0.5]].forEach(([x, z]) => put(Box(1.3, 0.12, 0.3), 0x5d3b2a, x, 0.12, z).rotation.y = x); }),
  piment: objetTrouve('Piment sauvage', '♦', 'cueillir le piment', 'jonah', put => { [[0, 0.5, 0, 0.62], [0.5, 0.35, 0.2, 0.42], [-0.4, 0.4, -0.25, 0.46]].forEach(([x, y, z, r], i) => put(new THREE.DodecahedronGeometry(r, 0), i ? 0x5a8a3a : 0x3e6b2f, x, y, z)); for (let i = 0; i < 14; i++) { const a = i * 2.4; put(Cone(0.06, 0.28, 4), i % 3 ? 0xc4452e : 0xf2c14e, Math.cos(a) * 0.62, 0.45 + (i % 4) * 0.17, Math.sin(a) * 0.62).rotation.x = Math.PI; } }),
  balise: objetTrouve('Balise de Varenne', '⌁', 'réparer la balise', 'paulin', put => { put(Box(0.9, 0.7, 0.6), 0x5a6a3a, 0, 0.4, 0); put(Box(0.6, 0.3, 0.05), 0x23262f, 0, 0.5, 0.32); [-0.18, 0, 0.18].forEach((x, i) => put(Box(0.08, 0.08, 0.05), [0xc4452e, 0xf2c14e, 0x7ad0ff][i], x, 0.5, 0.36)); [[-0.35, -0.2], [0.35, -0.2], [0, 0.3]].forEach(([x, z]) => put(Box(0.07, 3, 0.07), 0x8a8a92, x * 0.6, 2.1, z * 0.6).rotation.z = x * 0.2); put(Box(1.3, 0.06, 0.06), 0xc8c8cc, 0, 3.3, 0); put(Box(0.9, 0.06, 0.06), 0xc8c8cc, 0, 3.0, 0); }),
  moto: objetTrouve('Moto de Lucas', '⚙', 'récupérer la moto', 'lucas', put => { [-0.75, 0.75].forEach(z => { put(new THREE.TorusGeometry(0.36, 0.1, 5, 10), 0x23262f, 0, 0.45, z).rotation.y = 1.57; put(Box(0.08, 0.6, 0.08), 0x84848e, 0, 0.45, z); }); put(Box(0.26, 0.34, 0.6), 0x8e2c25, 0, 0.98, 0.18); put(Box(0.3, 0.12, 0.7), 0x23262f, 0, 0.95, -0.42); put(Box(0.34, 0.34, 0.42), 0x5c5c66, 0, 0.55, 0); put(Box(0.8, 0.06, 0.06), 0xc8c8cc, 0, 1.3, 0.5); put(Box(0.07, 0.8, 0.07), 0xc8c8cc, 0, 0.9, 0.65).rotation.x = -0.35; put(Box(0.18, 0.18, 0.1), 0xffe08a, 0, 1.12, 0.72); put(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 6), 0x23331f, 0, 1.15, -0.5); }),
  caisse: objetTrouve('Caisse de champagne', '♣', 'ramasser la caisse', 'pib', put => { put(Box(1.1, 0.55, 0.8), 0x8a5a3a, 0, 0.3, 0).rotation.y = 0.3; put(Box(1.14, 0.08, 0.84), 0x5d3b2a, 0, 0.45, 0).rotation.y = 0.3; for (let i = 0; i < 6; i++) { const x = -0.3 + (i % 3) * 0.3, z = i > 2 ? 0.18 : -0.18; put(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 7), 0x3e6b2f, x, 0.75, z); put(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 6), 0xf2c14e, x, 1.0, z); } }),
  tirebouchon: objetTrouve('Tire-bouchon du grand-père', '¤', 'arracher le tire-bouchon', 'adrien', put => { put(new THREE.CylinderGeometry(0.55, 0.7, 0.6, 7), 0x5d3b2a, 0, 0.3, 0); put(Box(0.8, 0.18, 0.18), 0xb8814e, 0, 1.55, 0); [-0.4, 0.4].forEach(x => put(Sph(0.13), 0xf2c14e, x, 1.55, 0)); for (let i = 0; i < 7; i++) put(new THREE.TorusGeometry(0.12, 0.035, 4, 8), 0xc8c8cc, 0, 0.68 + i * 0.12, 0).rotation.x = 1.57; }),
  colis: { nom: 'Colis Action', ic: '▣', c: '#7ad0ff', r: 3, e: 'ouvrir le colis', forme(put) { put(Box(1.3, 0.9, 1), 0x3b6d8f, 0, 0.45, 0).rotation.y = 0.2; put(Box(1.32, 0.16, 1.02), 0xf4e8c1, 0, 0.6, 0).rotation.y = 0.2; put(Box(0.7, 0.55, 0.7), 0x5a9ab8, 0.9, 0.28, 0.5).rotation.y = 0.7; put(Sph(0.24), 0xc4452e, -0.9, 0.75, 0.3); put(Cone(0.18, 0.4, 6), 0xc4452e, -0.9, 1.05, 0.3); put(Box(0.34, 0.45, 0.28), 0x3b6d8f, -0.9, 0.3, 0.3); put(Box(0.2, 0.2, 0.1), 0xfbf3d9, -0.9, 0.55, 0.48); },
    agir() { const n = faitLieux('colis'); snd('clic'); say(['', 'Quarante lampes frontales, douze lots de gobelets, un nain de jardin. Le bordereau porte une date de l\'an prochain.', 'Des guirlandes, un dinosaure gonflable, et un second bordereau. Même date. Même port de livraison, au nord.', 'Un carnet de bord étanche. La ligne passe à quarante milles d\'ici, deux fois par mois. Depuis onze ans.'][Math.min(3, n)], 8); } },
  refuge: { nom: 'Cabane habitée', ic: '⌂', c: '#ffe08a', r: 5, e: 'parler à la personne', forme(put) { put(Box(3, 1.9, 2.4), 0x744630, 0, 0.95, -1.2); for (let i = 0; i < 5; i++) put(Box(3.05, 0.06, 2.45), 0x5d3b2a, 0, 0.3 + i * 0.38, -1.2); [-1, 1].forEach(s => { put(Box(1.95, 0.14, 2.9), 0x5a8a3a, s * 0.82, 2.35, -1.2).rotation.z = -s * 0.6; }); put(Box(0.8, 1.4, 0.08), 0x3b2a22, 0, 0.7, 0.04); put(Box(0.5, 0.45, 0.08), 0xffe08a, 1, 1.15, 0.04); for (let i = 0; i < 12; i++) put(Box(0.06, 0.2, 0.03), 0xf4e8c1, -1.3 + (i % 6) * 0.12, 1.4 - (i > 5 ? 0.3 : 0), 0.05); },
    agir() { parle('helene', 'Douze ans que je m\'entraîne à dire bonjour, et je trouve seulement ceci : vous marchez trop fort. Entrez. Et dites à Lucas que le thé est chaud.', 10); } },
});
function ajouteLieu(k, dmin = 40, ecart = 26) {
  const B = MAP - 14, p = placeLibre(i => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - CH.camp.x, z - CH.camp.z) > dmin && CH.lieux.every(l => Math.hypot(l.x - x, l.z - z) > ecart - i * 0.03) ? [x, z] : [999, 0]; }, k === 'refuge' ? 2.6 : 1.1, 900);
  if (!p) return null; const l = { k, x: p[0], z: p[1], fait: false }; CH.lieux.push(l); if (!SIM) { poseLieu(l); if (k === 'refuge') { l.m.rotation.y = 0; const m = makeMesh('p_helene'); m.userData.mat.userData.tag.value = 1; m.position.set(l.x + 1.2, floorY(l.x + 1.2, l.z + 1.1), l.z + 1.1); scene.add(m); campObj.push(m); } } return l;
}
function initPort() {
  const R = recit(); Object.assign(CH, { qf: {}, serv: {}, marc: 0, soupe: 0, hoquet: 0, auto: null, moto: false, obsT: 0 }); if (MAP < 60) return;
  for (const [k, n] of Object.entries(CH.C.lieux || {})) if (k === 'colis' || k === 'refuge') for (let i = 0; i < n; i++) ajouteLieu(k, k === 'refuge' ? 90 : 40);
  if (SIM) return; for (const k in QUETES) if (R.q[k] === 1 && QUETES[k].lieu) ajouteLieu(QUETES[k].lieu); if (quete('paulin')) for (const l of CH.lieux) if (l.k === 'page') l.vu = true;
  const C = CH.camp, p = placeLibre(i => { const a = rnd(6.28), d = 11 + i * 0.03; return [C.x + Math.cos(a) * d, C.z + Math.sin(a) * d]; }, 1.7, 400);
  if (p) { const m = makeMesh('kurwa'); m.userData.mat.userData.tag.value = 1; scene.add(m); campObj.push(m); CH.auto = { m, camp: p, loin: false }; gare(p[0], p[1]); }
}
function gare(x, z) { // pose le 4x4 et Guylain à côté
  const A = CH.auto; A.x = x; A.z = z; A.m.position.set(x, floorY(x, z), z); A.m.rotation.y = Math.atan2(CH.camp.x - x, CH.camp.z - z) + 1.3; const g = CH.gens.find(g => g.k === 'guylain'); if (!g) return; const a = A.m.rotation.y + 1.57; g.x = x + Math.sin(a) * 2.9; g.z = z + Math.cos(a) * 2.9; g.base = a; g.m.position.set(g.x, floorY(g.x, g.z), g.z);
}
const destination = () => CH.auto.loin ? { nom: 'le camp' } : (l => l && { l, nom: LIEUX[l.k].nom.toLowerCase() })(CH.lieux.find(l => !l.fait && l.k === 'cairn') || CH.lieux.find(l => !l.fait && l.k === 'os')) || { nom: 'une balade' };
function depose(x, z, r) { const p = placeLibre(i => { const a = rnd(6.28), d = r + i * 0.02; return [x + Math.cos(a) * d, z + Math.sin(a) * d]; }, 0.7, 300); if (p) { CH.h.x = p[0]; CH.h.z = p[1]; CH.h.y = floorY(p[0], p[1]); CH.esq = 0; } return !!p; }
function rouler() {
  const A = CH.auto; if (CH.menace >= 1) { parle('guylain', 'Bwarhh, pas avec ça aux trousses ! Sème-la d\'abord !', 3); return; }
  const D = destination(); let p = A.camp; if (!A.loin) { const x = D.l ? D.l.x : rnd(-60, 60), z = D.l ? D.l.z : rnd(-60, 60); p = placeLibre(i => { const a = rnd(6.28), d = 13 + i * 0.05; return [x + Math.cos(a) * d, z + Math.sin(a) * d]; }, 1.7, 400); if (!p) { parle('guylain', 'Ça passe pas. Même le Kurwa a ses limites.', 3); return; } }
  A.loin = !A.loin; gare(p[0], p[1]); depose(p[0], p[1], 3.6); if (D.l) CH.yaw = Math.atan2(D.l.x - CH.h.x, D.l.z - CH.h.z); snd('moteur'); bruit(p[0], p[1], 30); CH.auMoteur = false;
  parle('guylain', pick(A.loin && CH.ami && CH.ami.g.k === 'guylain' ? ['Terminus ! Je laisse les clés dessus. Qui volerait ça ? Je viens avec toi. Bwarhh.'] : A.loin ? ['Terminus ! Le Kurwa a fait du bruit, bouge-toi. Je t\'attends ici. Bwarhh.', 'J\'ai pris un raccourci, il y avait un arbre. Il y en a moins. Je garde le moteur chaud.', 'Voilà. Si tu trouves un gigot, y a de la place entre les bouteilles.'] : ['Retour au bercail. Paulin a déjà sorti son verre, regarde-le.', 'Et une livraison ! Viande pour tout le monde, vin pour presque tout le monde.']), 5);
}
const motoPrete = () => CH.carte && quete('lucas') && !CH.moto && !CH.auCamp && CH.h.alive;
function appelMoto() { if (CH.menace >= 1) { parle('lucas', 'Pas avec elle derrière toi. Sème-la.', 3); return; } CH.moto = true; CH.carte = false; depose(CH.camp.x, CH.camp.z, 3.4); snd('moteur'); parle('lucas', '... Accroche-toi.', 3); }

// Au camp : la première conversation donne une quête, la suivante un service pour la sortie.
function parlePort(k) {
  const R = recit(), Q = QUETES[k]; if (!Q) return false;
  if (!R.q[k] && MAP > 60) { R.q[k] = 1; save(); if (Q.lieu) ajouteLieu(Q.lieu); parle(k, Q.don, 10); return true; }
  if (CH.serv[k]) return false; CH.serv[k] = 1;
  if (k === 'damien') { CH.marc = 180; parle(k, pick(['Approche, que je t\'enduise. Marc de café, première presse. Avec ça, tu sens le petit déjeuner, pas le chasseur. Slurp.', 'Moi, c\'est tous les matins, de la tête aux pieds. Ça nourrit la peau et ça trompe les bêtes. Bouge pas.']) + ' (Odeur presque masquée pendant 3 min.)', 7); return true; }
  if (k === 'jonah') { if (Math.random() < 0.3) { CH.hoquet = 45; parle(k, 'Bois ma soupe. Tout. ... Elle était au piment. Le hoquet passe en moins d\'une minute, en général.', 6); } else { CH.soupe = 180; CH.h.hp = CH.h.maxHp; parle(k, 'Bois ma soupe. Pourquoi tu me regardes comme ça ? Elle est normale. Cette fois. (Tu t\'essouffles moins vite pendant 3 min.)', 6); } return true; }
  return false;
}
function stepPort(dt) {
  const h = CH.h, R = recit(); CH.auMoteur = false; if (!h.alive || SIM || !CH.serv) return;
  if (CH.auto && Math.hypot(CH.auto.x - h.x, CH.auto.z - h.z) < (CH.voisin ? CH.voisin.d + 0.8 : 3.6)) { CH.auMoteur = true; CH.voisin = null; }
  if (CH.marc > 0 && (CH.marc -= dt) <= 0) say('Le marc de café ne couvre plus ton odeur.', 2.5); if (CH.soupe > 0) CH.soupe -= dt;
  if (CH.hoquet > 0) { const a = Math.floor(CH.hoquet / 9); CH.hoquet -= dt; if (Math.floor(CH.hoquet / 9) !== a) { snd('hic'); say('Hic !', 1); bruit(h.x, h.z, 9); } }
  if (R.q.guylain === 1 && CH.tirs === 0 && R.vus.length < 5 && (CH.obsT -= dt) <= 0) { CH.obsT = 0.5; for (const u of units) if (u.b && u.alive && !R.vus.includes(u.type) && hyp(u, h) < 30 && Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.45 && (u.b.st === 'calme' || u.b.st === 'mange' || u.b.st === 'guet') && voit(u, h)) { R.vus.push(u.type); save(); snd('clic'); say(u.def.label + ' observé : ' + R.vus.length + ' sur 5.' + (R.vus.length > 4 ? ' Rentre le dire à Guylain.' : ''), 3); break; } }
}
function jumelles(cx, cy) { // en visant : espèce, distance et humeur de l'animal le plus proche du centre
  if (!quete('guylain') || CH.visK < 0.6) return; let best = null, m = 60; for (const u of units) { if (!u.b || !u.alive || u.capt || hyp(u, CH.h) > 110) continue; const p = toScreen(u.x, u.y + u.ud.chest, u.z), d = p.hors ? 1e9 : Math.hypot(p.x - cx, p.y - cy); if (d < m && voit(u, CH.h)) { m = d; best = u; } } if (!best) return;
  const e = { calme: 'tranquille', guet: 'aux aguets', mange: 'mange', cherche: 'cherche', repos: 'se repose', bluff: 'te teste', fuite: 'fuit', menace: 'menace', elan: 'va charger', charge: 'charge', attaque: 'attaque' }[best.b.st] || 'en alerte'; texte(best.def.label + ', ' + Math.round(hyp(best, CH.h)) + ' m, ' + e, cx, cy + 46, '#ffe08a', 'bold 11px monospace');
}

// ---- Veillées : une scène autour du feu après chaque sortie réussie ----
const VEILLEES = [
  ['Livraison', [['guylain', 'Bwarhh ! Viande pour les gars ! Et six bouteilles, le Kurwa penchait d\'un côté.'], ['jonah', 'Combien de viande ?'], ['guylain', 'Un gigot.'], ['jonah', 'Un gigot pour six bouteilles.'], ['guylain', 'C\'est l\'équilibre alimentaire.']]],
  ['Le parfum', [['jonah', 'Damien, tu sens le café à trois mètres.'], ['damien', 'C\'est du marc. Je m\'en enduis tous les matins. La peau, ça se travaille comme le fer.'], ['ines', 'Médicalement, je n\'ai rien contre. J\'aurais aimé avoir quelque chose contre.'], ['damien', 'Slurp.']]],
  ['L\'invité', [['guylain', 'Paulin ! Tu viens manger ?'], ['paulin', 'Il y a du vin ?'], ['guylain', 'Il y a du gigot.'], ['paulin', 'Ce n\'est pas la réponse que je cherche.'], ['guylain', 'Il y a du vin.'], ['paulin', 'J\'ai toujours aimé ta cuisine.']]],
  ['Le compte', [['lucas', '... Je peux dire un truc ?'], ['jonah', 'Il parle ! Baissez le feu !'], ['lucas', 'Je crois qu\'on a un problème d\'alcool. Le groupe, je veux dire.'], ['guylain', 'Quel problème ? Il en reste.'], ['lucas', 'Voilà. C\'est celui-là, le problème.']]],
  ['Pourquoi Kurwa', [['lou', 'Pourquoi ta voiture s\'appelle Kurwa ?'], ['guylain', 'Je l\'ai achetée à un mécano polonais. Il a tourné la clé, il a dit ce mot, et elle a démarré. Depuis, faut le dire à chaque fois.'], ['mathilde', 'Lou, tu ne répètes pas ce mot.'], ['lou', 'Et si je veux démarrer ?']]],
  ['Le Tyrannosaure ne danse pas', [['guylain', 'Tu savais que le T-Rex avait des lèvres ? Peut-être. On en débat.'], ['damien', 'Il bavait, alors.'], ['guylain', 'Sûrement.'], ['damien', 'Brave bête.']]],
  ['Vingt-deux', [['lucas', 'J\'ai compté les bouteilles vides derrière la forge.'], ['paulin', 'Combien ?'], ['lucas', 'Vingt-deux. En huit jours.'], ['damien', 'Y en a qui servent à mettre mon marc.'], ['lucas', 'Combien ?'], ['damien', 'Une.']]],
  ['La casserole', [['paulin', 'Quelqu\'un a remplacé mon sabre par une baguette de pain peinte en bleu.'], ['jonah', 'Quelle horreur. Elle était cuite comment ?'], ['paulin', 'Bien cuite.'], ['jonah', 'Alors c\'est quelqu\'un de talent.']]],
  ['Une chanson', [['lou', 'Lucas a joué hier. Personne n\'a parlé pendant tout le morceau.'], ['barnabe', 'Hélène chantait celle-là.'], ['lucas', 'Je sais.'], ['barnabe', 'Comment tu peux le savoir ? Tu n\'étais pas là.'], ['lucas', '... Bonne nuit.']]],
  ['L\'eau', [['guylain', 'J\'ai rapporté de la viande. Et de l\'eau. Voilà. Bwarhh.'], ['paulin', 'De l\'eau ? Pour les fleurs ?'], ['guylain', 'Pour voir.'], ['lucas', 'Je m\'assieds à côté de toi, si tu veux.'], ['jonah', 'Et moi je n\'ai rien mis dedans. Je le jure. Vous pouvez être fiers.']]],
  ['Paulin reste', [['guylain', 'Pas de vin ce soir. Tu peux rentrer, Paulin, je t\'en veux pas.'], ['paulin', 'Il y a quoi à manger ?'], ['guylain', 'Du gigot. Trop cuit.'], ['paulin', '... Pousse-toi, je m\'assieds.'], ['lucas', 'C\'est noté.']]],
  ['La guerre des caves', [['pib', 'Mon champagne est plus fin que ton vin.'], ['adrien', 'Ton champagne, c\'est du vin qui a avalé de travers.'], ['guylain', 'Faites goûter les deux. Plusieurs fois. Je vote après.'], ['paulin', 'Je siège au jury.'], ['lucas', '... Évidemment.']]],
  ['Le zouk', [['pib', 'Jonah. La musique. Toi. Moi.'], ['jonah', 'Lucas joue du métal.'], ['pib', 'Lucas. S\'il te plaît.'], ['lucas', '... (il joue un zouk, sans expression)'], ['jonah', 'Une danse. Et tu fais la vaisselle.'], ['pib', 'Toute la semaine.']]],
  ['Un dimanche', [['mathilde', 'Ce soir, au registre : onze présents, zéro absent.'], ['damien', 'J\'ai fait du café. Du vrai, à boire.'], ['ines', 'Il a un goût de peau.'], ['damien', 'Je l\'ai filtré deux fois.'], ['lucas', '... On est bien, là.'], ['guylain', 'Votez bien.']]],
];

// ---- Livre deux : quatre chapitres après le roi ----
Object.assign(CONTRATS, {
  farce: { nom: 'La farce de trop', recit: true, risque: 'Tendu', desc: 'Trois parasaurolophus à endormir avant qu\'ils n\'atteignent le camp.', cible: { parasaurolophus: 3 }, faune: { parasaurolophus: 3, gallimimus: 2, dilophosaurus: 1 } },
  scrutin: { nom: 'La route du scrutin', recit: true, risque: 'Dangereux', desc: 'Deux stégosaures barrent la route des bureaux de vote.', seuls: true, cible: { stegosaurus: 2 }, faune: { gallimimus: 2, pachycephalosaurus: 1, dilophosaurus: 1 } },
  colis: { nom: 'Le bordereau', recit: true, risque: 'Exploration', desc: 'Trois colis Action éparpillés par la tempête.', cible: null, lieux: { colis: 3 }, faune: { gallimimus: 2, iguanodon: 1, raptor: 3, oviraptor: 2 } },
  nord: { nom: 'La vallée du nord', recit: true, risque: 'Exploration', desc: 'Trouver la cabane dont parle Lucas.', cible: null, lieux: { cairn: 1, refuge: 1 }, faune: { parasaurolophus: 3, gallimimus: 3, brachiosaurus: 1, allosaurus: 1 } },
});
const MAIRES = {
  guylain: { titre: 'Monsieur le maire dit bwarhh', t: [['mathilde', 'Deux animaux endormis, personne de blessé, et les gens ont fait la queue pour les regarder ronfler. Guylain est élu.'], ['guylain', 'Bwarhh ! Première mesure : le Kurwa devient véhicule officiel. Deuxième mesure...'], ['lucas', 'La deuxième, c\'est qu\'on fait un verre sur deux avec de l\'eau.'], ['guylain', '... Voilà. C\'est lui le conseil municipal.']], p: 'Sur le mur de la mairie, l\'affiche « votez bien » est restée. Quelqu\'un a ajouté « merci » dessous.' },
  vauquelin: { titre: 'L\'ordre règne', t: [['mathilde', 'Deux bêtes abattues devant les électeurs. Ça rassure, le sang. Vauquelin est élu.'], ['vauquelin', 'Je ne sais pas si je le mérite. J\'ai fait poser onze chaises vides au conseil.'], ['guylain', 'C\'est bien, ça. Bwarhh. Je vote contre toi quand même.'], ['jonah', 'J\'ai préparé son café d\'investiture.'], ['mathilde', 'Jonah.'], ['jonah', 'Il est normal ! Presque.']], p: 'Le nouveau maire a goûté son café, pleuré, puis demandé la recette.' },
  mathilde: { titre: 'Égalité parfaite', t: [['lou', 'Une bête endormie, une abattue, et autant de voix pour l\'un que pour l\'autre !'], ['mathilde', 'En cas d\'égalité, le règlement désigne la personne qui tient le registre.'], ['vauquelin', 'Qui a écrit ce règlement ?'], ['mathilde', 'Moi. En 41 ans, personne ne l\'avait lu.'], ['guylain', 'Bwarhh. Bien joué.']], p: 'Mathilde Garance est élue sans avoir fait campagne. Rien ne change, et tout le monde a l\'air soulagé.' },
};
CHAPITRES.push(
  { titre: 'La farce de trop', carte: 'vallee', contrat: 'farce', arme: 'aiguille', vivant: true, but: 'Endormir trois parasaurolophus en marche vers le camp. Une bête morte ne compte pas : prends le fusil hypodermique.',
    avant: [['jonah', 'Bon. J\'ai peut-être joué les trois notes à la casserole. Sur le toit du phare. Avec le porte-voix de Paulin.'], ['paulin', 'Mon porte-voix !'], ['jonah', 'Je voulais que Paulin croie à une réponse des étoiles. Ce sont les bêtes qui ont répondu.'], ['lou', 'Elles arrivent. Je les entends toutes. Il y a des enfants sur la plage.'], ['jonah', '... C\'était drôle dans ma tête. Aide-moi, s\'il te plaît.']],
    debut() { const C = CH.camp; for (const u of units) if (u.type === 'parasaurolophus') { const a = Math.atan2(u.x - C.x, u.z - C.z), b = u.b; b.gx = b.sx = clamp(C.x + Math.sin(a) * 20 + rnd(-4, 4), -MAP + 8, MAP - 8); b.gz = b.sz = clamp(C.z + Math.cos(a) * 20 + rnd(-4, 4), -MAP + 8, MAP - 8); b.vite = time + 200; } },
    radio: { debut: ['jonah', 'Elles viennent droit sur le camp. Pose-toi sur leur route et attends-les. Je ne dis plus rien. Je te jure.'], prise: ['ines', 'Une qui dort. Les autres vont s\'écarter, contourne-les contre le vent.'], fini: ['lou', 'Elles s\'arrêtent ! Les autres font demi-tour. Jonah s\'est assis par terre.'] },
    apres: [['mathilde', 'Personne de blessé. J\'ai barré ton nom de la liste des victimes, Jonah, et je l\'ai mis sur une autre.'], ['jonah', 'J\'ai rendu les chaussettes. Toutes. Il y en avait soixante et une.'], ['ines', 'Attendez. Trois notes à la casserole, et elles viennent. On peut donc les appeler. On peut aussi les éloigner.'], ['jonah', 'Donc j\'ai fait avancer la science.'], ['mathilde', 'Non.']] },
  { titre: 'Votez bien', carte: 'meandres', contrat: 'scrutin', but: 'Dégager deux stégosaures de la route. Les abattre plaît au camp de Vauquelin, les endormir à celui de Guylain : ton choix pèsera dans l\'urne. La lunette ou l\'hypodermique conviennent mieux que le fusil de chasse.',
    avant: [['mathilde', 'Le port élit son maire aujourd\'hui. Deux stégosaures dorment sur la route, et la moitié des électeurs est de l\'autre côté.'], ['vauquelin', 'Deux balles, et la démocratie suit son cours. Je suis candidat.'], ['guylain', 'Bwarhh, moi aussi ! Endors-les, on les poussera avec le Kurwa. Et votez bien.'], ['damien', 'J\'ai forgé l\'urne. Elle est étanche. J\'ai vérifié de l\'intérieur. Slurp.'], ['lucas', 'Il n\'y a pas de buvette, cette fois. J\'ai demandé.']],
    radio: { debut: ['lou', 'Les premiers électeurs attendent. Jonah leur sert des beignets, personne n\'ose mordre.'], prise: ['mathilde', 'Un de moins sur la route. Au port, on en parle déjà.'], fini: ['guylain', 'La route est libre ! Le Kurwa fait la navette. Votez bien ! Votez bien !'] },
    fin(r) { const S = r.journal.filter(j => j.type === 'stegosaurus'), d = S.filter(j => j.capt).length, a = S.length - d, k = d > a ? 'guylain' : a > d ? 'vauquelin' : 'mathilde'; recit().maire = k; return MAIRES[k]; }, apres: [] },
  { titre: 'Le bordereau', carte: 'marais', contrat: 'colis', but: 'Ouvrir trois colis Action dispersés dans le marais.',
    avant: [['guylain', 'Regarde. Bordereau du conteneur. La date de livraison, c\'est l\'année prochaine.'], ['paulin', 'Un voyage dans le temps. Je le savais. Je le savais depuis le début.'], ['ines', 'Ou une erreur d\'impression.'], ['guylain', 'Y a encore des colis dans le marais. Trouve-les. S\'il y a des piles, c\'est pour moi.']],
    radio: { debut: ['paulin', 'Si tu croises une version plus âgée de toi, ne lui parle pas.'], prise: ['guylain', 'Ça, c\'est de la viande ! Le Kurwa passera la prendre.'], nuit: ['lou', 'Il y a une lumière au large, très loin. Elle bouge. Elle ne vient pas vers nous.'], fini: ['guylain', 'Bwarhh. Quarante milles. Rentre, il faut que Mathilde lise ça.'] },
    apres: [['mathilde', 'Marchandise commandée un an à l\'avance. Voilà pour la date. Pas de magie, une centrale d\'achat.'], ['paulin', 'C\'est presque plus triste.'], ['guylain', 'Attends. Ça veut dire qu\'un bateau passe à quarante milles. Deux fois par mois. Depuis onze ans.'], ['mathilde', 'Et il n\'a jamais vu notre phare.'], ['paulin', 'Il est éteint les nuits de brouillard. Vauquelin disait que la lumière attirait les bêtes.'], ['lucas', '... Du nord, on le verrait passer. Il faut que je vous dise quelque chose.']] },
  { titre: 'Le secret de Lucas', carte: 'canyon', contrat: 'nord', but: 'Atteindre un promontoire de la vallée du nord, puis la cabane que Lucas a vue.',
    avant: [['lucas', 'La vallée du nord n\'est pas vide. J\'y ai vu de la fumée. Une cabane. Quelqu\'un m\'a joué cette chanson.'], ['barnabe', 'Quelle chanson ?'], ['lucas', 'Celle que tu connais. J\'ai promis de me taire. Cette personne avait peur que Vauquelin vienne avec des fusils.'], ['vauquelin', 'Dis-lui que j\'ai déposé le mien.'], ['barnabe', 'Vas-y, toi. Moi, si je me trompe, je ne tiendrai pas debout.']],
    radio: { debut: ['lucas', 'Suis les hauteurs. Elle ne construit jamais dans les creux.'], lieu: ['barnabe', 'Ce cairn est récent. La mousse n\'a pas repris. ... Il est récent.'], nuit: ['lou', 'La balise a changé de message. Ce n\'est plus une boucle. Quelqu\'un tape en direct.'], fini: ['barnabe', 'C\'est sa voix. Lou, monte le son. C\'est sa voix.'] },
    fin() { const mort = recit().fin === 'tue'; return { titre: 'Hélène', t: [['helene', 'Le gaz a pris les autres. Je suis montée plus haut, puis plus loin. Le grand mâle marchait devant. Je n\'ai fait que suivre.'], mort ? ['helene', 'Vous l\'avez tué. Je m\'en doutais, les troupeaux tournent en rond. Il faudra leur montrer le chemin nous-mêmes.'] : ['helene', 'Il est revenu il y a quelques jours, avec tous les autres. J\'ai compris que quelqu\'un, au port, avait enfin lu.'], mort ? ['jonah', 'J\'ai une casserole.'] : ['guylain', 'Bwarhh. Il va bien ? Il mange ?'], ['vauquelin', 'Madame Varenne. Je vous dois douze ans.'], ['helene', 'Commencez par le thé, commandant.'], ['barnabe', 'Tu chantes toujours aussi faux ?'], ['helene', 'Toujours.']], p: mort ? 'Une semaine plus tard, une étrange procession quitte le port : un homme de deux mètres frappe trois notes sur une casserole, et quarante bêtes le suivent vers le nord. Du col, un cargo a vu le phare.' : 'Du col, Paulin a rallumé un feu, trois éclats, une pause. Au large, pour la première fois en onze ans, un cargo a répondu. Personne n\'est monté à bord le premier jour. Il y avait du gigot.' }; }, apres: [] },
);
const SUITE = { // quatre répliques de plus par habitant pour le livre deux
  pib: ['J\'ai baptisé une cuvée « Hélène ». Douze ans de cave, forcément.', 'Une élection sans bulles, ce n\'est pas une démocratie.', 'Jonah a zouké quatre secondes. J\'ai fait graver la date.', 'Les colis du nord contiennent des coupes en plastique. Quelle barbarie.'],
  adrien: ['♪ Elle est des nôtres ♪ ... Hélène, c\'est de toi qu\'on parle.', 'J\'ai voté Guylain. Il a dit « votez bien », j\'ai bien voté, il m\'a resservi.', 'Vingt-deux bouteilles vides ? Vingt-trois. Lucas en oublie une.', 'Le gaz du cratère, ça fermente ? C\'est pour un projet.'],
  mathilde: ['Soixante et une chaussettes. J\'ai ouvert une page spéciale.', 'Je compte les voix. Personne ne me parle avant ce soir.', 'Onze ans qu\'un bateau passe. Je dois relire tous mes registres.', 'J\'ai rayé une absence, ce matin. La première fois en 41 ans.'],
  barnabe: ['On n\'imite pas ce qu\'on ne comprend pas.', 'Je vote pour celui qui parle le moins. Il ne se présente pas.', 'Un colis, ça ne laisse pas de traces. C\'est reposant.', 'J\'ai mis une chemise propre. Ne dis rien.'],
  ines: ['Trois notes. J\'étudie la casserole.', 'Un stégosaure endormi ronfle à quatre-vingts décibels. J\'ai mesuré.', 'Si le bateau s\'arrête, je veux du désinfectant. Du vrai, pas la réserve de Guylain.', 'Douze ans seule, et elle a de meilleures dents que nous tous.'],
  damien: ['Jonah m\'a pris ma casserole. Elle avait mon marc dedans.', 'J\'ai bavé sur trois bulletins. Ils sont valables, j\'ai demandé.', 'Des colis étanches ! Ça, c\'est du respect pour le métier.', 'Pour la dame, j\'ai mis du marc frais. Faut être présentable.'],
  jonah: ['Je suis puni. Je pèle des racines jusqu\'à Noël.', 'Les beignets sont normaux. C\'est ça, la farce.', 'Si tu trouves un nain de jardin, garde-le. J\'ai une idée pour le lit du commandant.', 'J\'ai fait un gâteau pour Hélène. Un vrai. J\'en tremble.'],
  paulin: ['Il a utilisé MON porte-voix.', 'Une élection, un sénat, des discours. Je sais comment ça finit.', 'Je préfère toujours le voyage dans le temps.', 'Douze ans dans une cabane, un exil volontaire. C\'est l\'épisode que je préfère.'],
  lucas: ['Il s\'est excusé. C\'est rare.', 'J\'ai voté. ... C\'est secret.', 'J\'aurais dû parler plus tôt.', 'Merci d\'y aller.'],
  guylain: ['Trois notes et ils rappliquent ! Bwarhh, c\'est le plus beau jour de ma vie. À part les blessés possibles.', 'Votez bien ! Votez bien ! Votez bien !', 'S\'il reste des lampes frontales, prends-les toutes. Presque toutes marchent.', 'J\'ai chargé le Kurwa. Gigot, couverture, et du jus de raisin. Lucas a vérifié.'],
};
for (const k in SUITE) REPLIQUES[k].push(...SUITE[k]);
CHRONIQUES.push(
  ['Le Kurwa', 'Un 4x4 vert, cabossé de tous les côtés, qui ne démarre que si on l\'insulte en polonais. Guylain part à l\'aube avec un fusil et revient à la nuit avec de la viande pour les gars, et des bouteilles dont personne ne connaît la source. Mathilde a cherché. Elle a trouvé la cave du gouverneur, vide aux deux tiers.'],
  ['Le marc', 'Damien récupère le marc de café de tout le port. Il s\'en enduit au réveil, debout derrière la forge, en chantant. On a ri pendant un an. Puis Barnabé a remarqué que les raptors passaient à côté de lui sans tourner la tête. Depuis, on rit moins, et les chasseurs font la queue.'],
  ['Le pari de Paulin', 'Paulin a toujours dit qu\'il ne venait manger chez Guylain que pour l\'alcool. Lucas a parié qu\'il viendrait un soir sans. Il a attendu quatre mois. L\'enjeu était un silence d\'une journée entière, que Lucas a gagné et que personne n\'a vu de différent.'],
  ['Les bouteilles', 'Lucas les a alignées derrière la forge, puis il a invité les gars à regarder. Personne n\'a ri. Le lendemain, Damien en a fait un vitrail pour la mairie, vert et brun, un peu collant. Le matin, le soleil passe au travers et tout le monde a l\'air en forme.'],
);

// ---- Bilan : quêtes validées et veillée ----
function bilanPort(r) {
  if (!r.ok || !CH.qf) return ''; const R = recit(); let h = '';
  for (const k in QUETES) if (R.q[k] === 1 && (CH.qf[k] || k === 'guylain' && R.vus.length >= 5)) { R.q[k] = 2; h += `<h3>Quête accomplie : ${QUETES[k].titre}</h3>${dialogue(QUETES[k].fin)}<p class="bon">${QUETES[k].gain}</p>`; }
  if (R.veil < VEILLEES.length) { const v = VEILLEES[R.veil++]; h += `<h3>À la veillée : ${v[0]}</h3>${dialogue(v[1])}`; }
  r.succes = (r.succes || []).concat(checkAch({})); save(); return h;
}
const blocQuetes = () => { const R = recit(); return Object.entries(QUETES).map(([k, q]) => { const e = R.q[k] || 0; return `<div class="replique">${portrait(k)}<div><b style="color:${PERSOS[k].c}">${e ? q.titre : PERSOS[k].nom}</b> <span class="${e === 2 ? 'bon' : 'dim'}">${['à découvrir', 'en cours', 'accomplie'][e]}</span><p>${e === 0 ? 'Va lui parler au camp, sur un territoire vaste.' : e === 1 ? q.but + (k === 'guylain' ? ` Observées : ${R.vus.length ? R.vus.map(t => DEFS[t].label).join(', ') : 'aucune'}.` : ` Cherche le signe ${LIEUX[q.lieu].ic} sur la boussole.`) : q.gain}</p></div></div>`; }).join(''); };
