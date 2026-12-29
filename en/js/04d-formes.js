// ================= Les silhouettes : chaque espèce doit se reconnaître en ombre chinoise =================
// T, tronc : [position le long du corps, hauteur de l'axe, demi-largeur, demi-hauteur], en parts du gabarit.
// Bipèdes : crane [largeur, hauteur, longueur], jambe et fouet (longueurs des pattes et de la queue), queue (épaisseur).
const forme = (t, f) => { if (ESP[t]) ESP[t] = Object.assign({}, ESP[t], f); };
// les bipèdes
const PROFIL = (h, y = [0, 0, 0, 0, 0, 0]) => T_THERO.map(([z, a, w, b], i) => [z, a + y[i], w, b * h[i]]);
const COFFRE = PROFIL([1.04, 1.06, 0.96, 1.04, 1.16, 1.14], [0, 0, 0.03, -0.02, -0.04, 0]); // poitrail de bulldozer
const ATHLETE = PROFIL([1.0, 0.92, 0.76, 0.82, 0.94, 0.94], [0, 0.02, 0.08, 0.08, 0.02, 0]); // hanches hautes, ventre rentré
const FIN_CORPS = PROFIL([0.82, 0.8, 0.74, 0.78, 0.82, 0.86], [0, 0.02, 0.06, 0.06, 0.04, 0.04]);
const PANSU = PROFIL([0.9, 1.02, 1.14, 1.18, 1.04, 0.86], [0, -0.04, -0.1, -0.08, 0, 0.04]); // la panse de l'herbivore
forme('trex', { T: COFFRE, crane: [1.32, 1.24, 1.08], queue: 1.4, fouet: 0.86, jambe: 1.04 }); forme('titan', { T: COFFRE, crane: [1.36, 1.28, 1.1], queue: 1.45, fouet: 0.9 });
forme('giganotosaurus', { T: PROFIL([1.0, 1.02, 0.92, 0.94, 0.98, 0.94]), crane: [0.95, 0.92, 1.45], fouet: 1.22, queue: 1.15, jambe: 0.96 });
forme('allosaurus', { T: ATHLETE, crane: [0.92, 0.96, 1.06], jambe: 1.1, fouet: 1.14 });
forme('carnotaurus', { T: ATHLETE, crane: [1.12, 1.34, 0.68], jambe: 1.3, queue: 1.15, fouet: 0.95 });
forme('cryolophosaurus', { T: FIN_CORPS, crane: [0.9, 0.95, 1.05], jambe: 1.08 });
forme('dilophosaurus', { T: FIN_CORPS, crane: [0.8, 0.84, 1.02], jambe: 1.18, fouet: 1.2 });
forme('baryonyx', { T: PROFIL([0.9, 0.9, 0.9, 0.92, 0.9, 0.86], [0, 0, -0.03, -0.04, -0.06, -0.08]), crane: [0.76, 0.76, 1.4], jambe: 0.8, fouet: 1.08 });
forme('compy', { T: FIN_CORPS, jambe: 1.1, fouet: 1.15 });
forme('iguanodon', { T: PANSU, crane: [0.86, 0.86, 1.08], queue: 1.35, jambe: 0.94 }); forme('pachycephalosaurus', { T: PANSU, jambe: 0.96, queue: 1.2 });
// les quadrupèdes : une ligne de dos au lieu d'une bulle
const CERATOPS = [[-1.0, 0.0, 0.4, 0.46], [-0.68, 0.16, 0.82, 0.8], [-0.25, 0.04, 1.0, 0.84], [0.15, -0.02, 1.02, 0.84], [0.5, 0.06, 0.95, 0.9], [0.78, 0.08, 0.72, 0.76]]; // croupe, reins, puis le garrot
const PLAQUES = [[-1.0, 0.0, 0.38, 0.42], [-0.68, 0.18, 0.72, 0.66], [-0.3, 0.18, 0.82, 0.7], [0.1, -0.02, 0.84, 0.66], [0.48, -0.2, 0.74, 0.54], [0.78, -0.3, 0.52, 0.42]]; // hanches hautes, tête au ras du sol
for (const t of ['triceratops', 'matriarche', 'styracosaurus', 'protoceratops']) forme(t, { T: CERATOPS, jambe: 1.14 });
for (const t of ['stegosaurus', 'kentrosaurus']) forme(t, { T: PLAQUES, bosse: 0.2, jambe: 1.1 });
forme('dimetrodon', { T: [[-1.0, 0.0, 0.44, 0.46], [-0.66, 0, 0.86, 0.72], [-0.25, -0.02, 1.02, 0.76], [0.15, -0.02, 1.02, 0.76], [0.5, 0, 0.9, 0.72], [0.78, 0.04, 0.68, 0.64]] });
