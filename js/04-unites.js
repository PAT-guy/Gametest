// ================= Fiches des unités =================
// Une unité = un bloc de données. Coûts réglés par simulation (tests/equilibrage.js).
const DEFS = {
  fusilier: {
    team: 'hunters', label: 'Fusilier', cost: 9, desc: 'Polyvalent. Portée moyenne, tir régulier.',
    build: () => buildHunter({ vest: 0xd9622b, hat: 0x8f7d52, gunLen: 1.15, gunW: 0.09 }),
    hp: 4, speed: 2.8, range: 17, damage: 1, cooldown: 1.0, ranged: true, keepAway: 8, accuracy: 0.65, radius: 0.5,
  },
  elite: {
    team: 'hunters', label: "Tireur d'élite", cost: 16, desc: 'Très longue portée, gros dégâts, tir lent. À protéger.',
    build: () => buildHunter({ vest: 0x3e6b2f, hat: 0x4a3a5a, gunLen: 1.7, gunW: 0.08 }),
    hp: 3, speed: 2.4, range: 32, damage: 3, cooldown: 2.6, ranged: true, keepAway: 14, accuracy: 0.85, radius: 0.5,
  },
  pompe: {
    team: 'hunters', label: 'Fusil à pompe', cost: 12, desc: 'Courte portée, dévastateur au contact. Arrête les charges.',
    build: () => buildHunter({ vest: 0x8e2c25, hat: 0x3b2a22, gunLen: 0.8, gunW: 0.14 }),
    hp: 6, speed: 3.0, range: 8, damage: 3, cooldown: 1.3, ranged: true, keepAway: 2.5, accuracy: 0.9, radius: 0.5, falloff: true,
  },
  lanceflammes: {
    team: 'hunters', label: 'Lance-flammes', tag: 'Zone', cost: 14, desc: 'Portée très courte. Brûle plusieurs ennemis à la fois et ignore les armures.',
    build: () => buildHunter({ vest: 0xe08a2b, hat: 0x5a2a1a, gunLen: 0.9, gunW: 0.16, pack: 0xb03a2a }),
    hp: 6, speed: 3.0, range: 7, damage: 1, cooldown: 0.5, ranged: true, keepAway: 1.5, accuracy: 0.92, radius: 0.5, splash: 2.2, pierce: true, shotColor: 0xff9a2a,
  },
  mitrailleur: {
    team: 'hunters', label: 'Mitrailleur', tag: 'Cadence', cost: 16, desc: 'Tir très rapide, portée moyenne. Imprécis mais use tout ce qui approche.',
    build: () => buildHunter({ vest: 0x4a5a3a, hat: 0x2a2a2a, gunLen: 1.15, gunW: 0.15, pack: 0x2a2a2a }),
    hp: 5, speed: 2.4, range: 15, damage: 1, cooldown: 0.28, ranged: true, keepAway: 7, accuracy: 0.5, radius: 0.5,
  },
  roquettes: {
    team: 'hunters', label: 'Lance-roquettes', tag: 'Explosif', cost: 21, desc: 'Longue portée, explosion qui blesse les dinosaures autour de la cible. Lent.',
    build: () => buildHunter({ vest: 0x5a6a4a, hat: 0x8f7d52, gunLen: 1.35, gunW: 0.22 }),
    hp: 5, speed: 2.3, range: 22, damage: 5, cooldown: 2.8, ranged: true, keepAway: 10, accuracy: 0.8, radius: 0.5, splash: 3.2, shotColor: 0xffd24a,
  },
  tranq: {
    team: 'hunters', label: 'Tranquilliseur', tag: 'Ralentit', cost: 13, desc: 'Fléchettes : la cible touchée ralentit et ne peut plus attaquer pendant 4 s. Peu de dégâts.',
    build: () => buildHunter({ vest: 0x2f5f8a, hat: 0xe0d6b8, gunLen: 1.3, gunW: 0.08 }),
    hp: 4, speed: 2.8, range: 20, damage: 0.5, cooldown: 1.4, ranged: true, keepAway: 9, accuracy: 0.78, radius: 0.5, stun: 4, shotColor: 0x7ad0ff,
  },
  medecin: {
    team: 'hunters', label: 'Médecin', tag: 'Soutien', cost: 12, desc: 'Suit l\'armée et soigne les chasseurs proches. Ne tire pas.',
    build: () => buildHunter({ vest: 0xf2f2f2, hat: 0xd9302b, gunLen: 0.3, gunW: 0.1, pack: 0xd9302b }),
    hp: 4, speed: 3.0, range: 0, damage: 0, cooldown: 99, radius: 0.5, support: true, heal: { radius: 7, rate: 0.35 },
  },
  jeep: {
    team: 'hunters', label: 'Jeep armée', tag: 'Véhicule', cost: 26, desc: 'Très rapide et robuste, mitrailleuse montée. Lente dans l\'eau, où elle ne tire plus.',
    build: buildJeep, hp: 16, speed: 7, range: 13, damage: 1, cooldown: 0.3, ranged: true, keepAway: 4, accuracy: 0.55, radius: 1.3,
  },
  mine: {
    team: 'hunters', label: 'Mine', tag: 'Piège', cost: 7, desc: 'Immobile. Explose au passage d\'un dinosaure terrestre et blesse tout autour. Usage unique.',
    build: buildMine, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.3, trap: { r: 2.0, blast: 3.4, damage: 7 },
  },
  raptor: {
    team: 'dinos', label: 'Raptor', cost: 13, desc: 'Rapide et bon marché. Chasse en meute, fuit le T-Rex.',
    build: buildRaptor, hp: 7, speed: 7, range: 1.7, damage: 1, cooldown: 0.6, radius: 0.8, fearsTrex: true,
  },
  triceratops: {
    team: 'dinos', label: 'Tricératops', cost: 22, desc: 'Encaisse énormément. Charge lente mais lourde.',
    build: buildTriceratops, hp: 16, speed: 3.8, range: 3.0, damage: 3, cooldown: 1.4, radius: 1.7,
  },
  trex: {
    team: 'dinos', label: 'T-Rex', cost: 46, desc: 'Le plus puissant. Ses propres raptors le craignent.',
    build: buildTrex, hp: 30, speed: 4.4, range: 4.0, damage: 5, cooldown: 1.6, radius: 2.3,
  },
};
Object.assign(DEFS, {
  compy: {
    team: 'dinos', label: 'Compsognathus', tag: 'Essaim', cost: 6, desc: 'Minuscule, très rapide. Fait diversion.',
    build: () => buildBiped({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xf4e8c1, acc: 0xc4452e, legH: 0.6, bw: 0.22, bh: 0.25, bl: 0.45, nl: 0.35, neckAng: 0.5, hw: 0.16, hh: 0.16, hl: 0.3, tl: 0.9, tr: 0.12, lw: 0.3 }),
    hp: 2, speed: 7.5, range: 1.2, damage: 1, cooldown: 0.7, radius: 0.35,
  },
  allosaurus: {
    team: 'dinos', label: 'Allosaure', tag: 'Mêlée', cost: 30, desc: 'Prédateur massif. Griffes et mâchoires.',
    build: () => buildBiped({ skin: 0x8a4a2e, dark: 0x3b2a22, belly: 0xe0b07a, acc: 0xe0b07a, legH: 2.0, bw: 0.9, bh: 1.0, bl: 1.9, nl: 0.9, neckAng: 0.5, hw: 0.75, hh: 0.7, hl: 1.5, tl: 3.6, tr: 0.7, lw: 1.2, teeth: true, horns: true }),
    hp: 20, speed: 5, range: 3.2, damage: 4, cooldown: 1.4, radius: 1.9,
  },
  dilophosaurus: {
    team: 'dinos', label: 'Dilophosaure', tag: 'Distance', cost: 8, desc: 'Crache du venin à distance. Fragile.',
    build: () => buildBiped({ skin: 0x3e6b2f, dark: 0x23331f, belly: 0xa8cc62, acc: 0xc4452e, legH: 1.3, bw: 0.5, bh: 0.6, bl: 1.1, nl: 0.7, neckAng: 0.45, hw: 0.3, hh: 0.3, hl: 0.7, tl: 2.2, tr: 0.35, lw: 0.7, crests2: true, teeth: true }),
    hp: 6, speed: 4.5, range: 12, damage: 1, cooldown: 1.2, radius: 0.8, ranged: true, keepAway: 6, accuracy: 0.8, shotColor: 0xa8cc62,
  },
  deinonychus: {
    team: 'dinos', label: 'Deinonychus', tag: 'Meute', cost: 15, desc: 'Plus dangereux en groupe : +20 % de dégâts par congénère proche.',
    build: () => buildBiped({ skin: 0x4a4a52, dark: 0x1a1c2c, belly: 0x9a9aa2, acc: 0xc4452e, legH: 1.0, bw: 0.38, bh: 0.45, bl: 0.85, nl: 0.5, neckAng: 0.5, hw: 0.26, hh: 0.26, hl: 0.6, tl: 1.8, tr: 0.3, lw: 0.6, stripes: true, teeth: true }),
    hp: 8, speed: 6.5, range: 1.7, damage: 1, cooldown: 0.5, radius: 0.8, pack: 0.2,
  },
  stegosaurus: {
    team: 'dinos', label: 'Stégosaure', tag: 'Balayage', cost: 24, desc: 'Sa queue à pointes frappe tous les ennemis autour de la cible.',
    build: () => buildQuad({ skin: 0x5a8a3a, dark: 0x3e6b2f, belly: 0xa8cc62, acc: 0xe8743b, legH: 1.0, bw: 1.1, bh: 0.9, bl: 2.0, nl: 0.5, neckAng: 0.9, hw: 0.5, hh: 0.4, hl: 0.9, tl: 2.2, tr: 0.6, lw: 1.0, plates: true }),
    hp: 24, speed: 3, range: 3.2, damage: 3, cooldown: 1.6, radius: 1.9, cleave: 3.2,
  },
  ankylosaurus: {
    team: 'dinos', label: 'Ankylosaure', tag: 'Blindé', cost: 32, desc: 'Cuirasse : réduit de moitié les dégâts des tirs. Massue de queue.',
    build: () => buildQuad({ skin: 0x6b5a3e, dark: 0x4a3a2a, belly: 0xb8814e, acc: 0x9a9aa2, legH: 0.8, bw: 1.4, bh: 0.7, bl: 2.0, nl: 0.3, neckAng: 1.2, hw: 0.7, hh: 0.4, hl: 0.9, tl: 2.0, tr: 0.45, lw: 1.1, armor: true }),
    hp: 26, speed: 2.6, range: 3.4, damage: 3, cooldown: 2.0, radius: 1.9, armor: 0.5,
  },
  pachycephalosaurus: {
    team: 'dinos', label: 'Pachycéphalosaure', tag: 'Assomme', cost: 19, desc: 'Coup de tête : la cible touchée ne peut plus agir pendant 2 s.',
    build: () => buildBiped({ skin: 0xb8814e, dark: 0x5d3b2a, belly: 0xf4e8c1, acc: 0xc4452e, legH: 1.1, bw: 0.55, bh: 0.6, bl: 1.0, nl: 0.45, neckAng: 0.35, hw: 0.4, hh: 0.35, hl: 0.6, tl: 1.5, tr: 0.4, lw: 0.8, dome: true }),
    hp: 12, speed: 5.5, range: 2.0, damage: 2, cooldown: 1.5, radius: 1.0, stun: 2,
  },
  parasaurolophus: {
    team: 'dinos', label: 'Parasaurolophus', tag: 'Soutien', cost: 16, desc: 'Son cri accélère de 30 % les dinosaures alliés proches.',
    build: () => buildQuad({ skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0x8cc5d6, acc: 0xf2c14e, legH: 1.4, bw: 0.8, bh: 0.8, bl: 1.7, nl: 0.9, neckAng: 0.7, hw: 0.4, hh: 0.4, hl: 0.8, tl: 2.0, tr: 0.5, lw: 0.9, duckbill: true, crest: true }),
    hp: 14, speed: 4.2, range: 2.4, damage: 1, cooldown: 1.8, radius: 1.4, aura: { radius: 11, speed: 1.3 },
  },
  iguanodon: {
    team: 'dinos', label: 'Iguanodon', tag: 'Polyvalent', cost: 17, desc: 'Robuste, pouces-pointes. Bon rapport solidité prix.',
    build: () => buildBiped({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xe0b07a, acc: 0xf4e8c1, legH: 1.6, bw: 0.75, bh: 0.8, bl: 1.5, nl: 0.8, neckAng: 0.4, hw: 0.4, hh: 0.4, hl: 0.9, tl: 2.5, tr: 0.5, lw: 1.0, thumb: true, beak: true }),
    hp: 14, speed: 4, range: 2.4, damage: 2, cooldown: 1.2, radius: 1.3,
  },
  gallimimus: {
    team: 'dinos', label: 'Gallimimus', tag: 'Éclaireur', cost: 10, desc: 'Le plus rapide du champ de bataille. Peu de dégâts.',
    build: () => buildBiped({ skin: 0xe0b07a, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0xc4452e, legH: 1.9, bw: 0.4, bh: 0.45, bl: 0.9, nl: 1.3, neckAng: 0.15, hw: 0.2, hh: 0.2, hl: 0.55, tl: 2.2, tr: 0.2, lw: 0.55, beak: true }),
    hp: 4, speed: 10, range: 1.6, damage: 1, cooldown: 1.0, radius: 0.7,
  },
  oviraptor: {
    team: 'dinos', label: 'Oviraptor', tag: 'Essaim', cost: 6, desc: 'Petit et bon marché. Crête, bec, griffes.',
    build: () => buildBiped({ skin: 0xe8743b, dark: 0x8e2c25, belly: 0xf4e8c1, acc: 0x3b6d8f, legH: 1.0, bw: 0.3, bh: 0.35, bl: 0.6, nl: 0.4, neckAng: 0.3, hw: 0.22, hh: 0.25, hl: 0.35, tl: 1.0, tr: 0.2, lw: 0.45, crest: true, beak: true }),
    hp: 3, speed: 6, range: 1.4, damage: 1, cooldown: 0.8, radius: 0.55,
  },
  brachiosaurus: {
    team: 'dinos', label: 'Brachiosaure', tag: 'Géant', cost: 30, desc: 'Colosse lent. Piétine tout autour de sa cible.',
    build: () => buildQuad({ skin: 0x8f7d52, dark: 0x6b5a3e, belly: 0xb8814e, acc: 0xb8814e, legH: 2.8, bw: 1.5, bh: 1.5, bl: 2.6, nl: 4.2, neckAng: 0.2, nw: 0.8, hw: 0.5, hh: 0.45, hl: 0.8, tl: 2.6, tr: 0.7, lw: 1.5 }),
    hp: 42, speed: 2.3, range: 4.5, damage: 4, cooldown: 2.2, radius: 2.9, cleave: 4.0,
  },
  pteranodon: {
    team: 'dinos', label: 'Ptéranodon', tag: 'Volant', cost: 14, desc: 'Vole au-dessus des obstacles et de la rivière. Pique sur sa cible.',
    build: () => buildFlyer({ skin: 0xb8814e, dark: 0x5d3b2a, wing: 0x8a5a3a, acc: 0xe0b07a, s: 1.0, span: 1.0, nl: 0.6, hl: 0.9, crest: 1.0 }),
    hp: 4, speed: 8, range: 1.6, damage: 1, cooldown: 0.9, radius: 0.8, fly: 5,
  },
  quetzalcoatlus: {
    team: 'dinos', label: 'Quetzalcoatlus', tag: 'Volant', cost: 28, desc: 'Géant volant. Frappe fort en piqué.',
    build: () => buildFlyer({ skin: 0x6e6e78, dark: 0x4a4a52, wing: 0x4a4a52, acc: 0xc4452e, s: 1.9, span: 1.1, nl: 1.2, hl: 1.2, crest: 0.6 }),
    hp: 12, speed: 6.5, range: 2.2, damage: 3, cooldown: 1.6, radius: 1.6, fly: 6.5,
  },
  microraptor: {
    team: 'dinos', label: 'Microraptor', tag: 'Volant', cost: 9, desc: 'Minuscule planeur à quatre ailes. Harcèle.',
    build: () => buildFlyer({ skin: 0x2a4a6b, dark: 0x1a1c2c, wing: 0x5a9ab8, acc: 0xf2c14e, s: 0.5, span: 0.9, nl: 0.4, hl: 0.4, longTail: true, fourWings: true }),
    hp: 2, speed: 9, range: 1.2, damage: 1, cooldown: 0.6, radius: 0.4, fly: 3.5,
  },
  spinosaurus: {
    team: 'dinos', label: 'Spinosaure', tag: 'Nageur', cost: 36, desc: 'Grande voile dorsale. Traverse l\'eau sans être ralenti.',
    build: () => buildBiped({ skin: 0x4a6a3a, dark: 0x23331f, belly: 0xb8814e, acc: 0xc4452e, legH: 1.8, bw: 0.8, bh: 0.9, bl: 1.8, nl: 0.8, neckAng: 0.5, hw: 0.35, hh: 0.3, hl: 1.6, tl: 3.0, tr: 0.55, lw: 1.0, sail: 1.2, teeth: true }),
    hp: 26, speed: 4.4, range: 3.4, damage: 4, cooldown: 1.5, radius: 2.1, swimmer: true,
  },
  mosasaurus: {
    team: 'dinos', label: 'Mosasaure', tag: 'Aquatique', cost: 14, desc: 'Ne quitte jamais l\'eau : se déploie dans la rivière. Bondit hors de l\'eau sur les cibles proches des berges.',
    build: () => buildSerpent({ skin: 0x2f4a26, belly: 0xa8cc62, acc: 0x9a9aa2, s: 1.1 }),
    hp: 38, speed: 8, range: 9, damage: 6, cooldown: 1.4, radius: 2.2, waterOnly: true,
  },
});
Object.assign(DEFS, {
  camion: {
    team: 'hunters', label: 'Camion', tag: 'Transport', cost: 14, desc: 'Embarque jusqu\'à 5 chasseurs à pied, les protège et les dépose au front. Sans arme.',
    build: buildCamion, hp: 22, speed: 6.5, range: 0, damage: 0, cooldown: 99, radius: 1.8, support: true, transport: 5,
  },
  helico: {
    team: 'hunters', label: 'Hélicoptère', tag: 'Volant', cost: 38, desc: 'Mitrailleuse volante, hors de portée des petits prédateurs. Doit se poser 10 s toutes les 40 s pour refroidir : c\'est là qu\'il est vulnérable.',
    build: buildHelico, hp: 15, speed: 7, range: 14, damage: 1, cooldown: 0.3, ranged: true, keepAway: 5, accuracy: 0.55, radius: 1.6, fly: 5.5, hover: true,
  },
  tourelle: {
    team: 'hunters', label: 'Tourelle', tag: 'Défense', cost: 16, desc: 'Mitrailleuse fixe derrière des sacs de sable. Solide, mais ne bouge pas.',
    build: buildTourelle, hp: 14, speed: 0, range: 19, damage: 1, cooldown: 0.35, ranged: true, keepAway: 0, accuracy: 0.6, radius: 1.0, fixed: true,
  },
  barricade: {
    team: 'hunters', label: 'Barricade', tag: 'Défense', cost: 5, desc: 'Pieux qui bloquent le passage des unités terrestres. À placer devant les tireurs.',
    build: buildBarricade, hp: 14, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.3, passive: true, wall: true, fixed: true,
  },
  piege: {
    team: 'hunters', label: 'Piège à mâchoires', tag: 'Piège', cost: 5, desc: 'Immobilise 7 s le premier dinosaure terrestre qui marche dessus.',
    build: buildPiege, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.4, fixed: true, trap: { r: 1.5, blast: 0, damage: 2, stun: 7 },
  },
  titan: {
    team: 'dinos', label: 'Titan', tag: 'Boss', cost: 100, desc: 'Prédateur géant.', scale: 1.55,
    build: buildTitan, hp: 72, speed: 4.4, range: 5.5, damage: 5, cooldown: 1.3, radius: 3.2, cleave: 4, boss: true,
  },
  char: {
    team: 'hunters', label: 'Char lourd', tag: 'Boss', cost: 100, desc: 'Blindage épais, canon à explosion.',
    build: buildChar, hp: 115, speed: 3, range: 17, damage: 5, cooldown: 1.5, ranged: true, keepAway: 0, accuracy: 0.8, radius: 3.0, splash: 3, armor: 0.3, boss: true, shotColor: 0xffd24a,
  },
  tente: { team: 'hunters', label: 'Tente', cost: 0, desc: 'Bâtiment du camp.', build: buildTente, hp: 22, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.9, passive: true, building: true, fixed: true },
  nid: { team: 'dinos', label: 'Nid', cost: 0, desc: 'Nid à défendre.', build: buildNid, hp: 22, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.9, passive: true, building: true, fixed: true },
  convoi: { team: 'hunters', label: 'Convoi', cost: 0, desc: 'Chariot à escorter.', build: buildConvoy, hp: 32, speed: 3, range: 0, damage: 0, cooldown: 99, radius: 1.8, passive: true, convoy: true },
  matriarche: {
    team: 'dinos', label: 'Matriarche', cost: 0, desc: 'Vieille femelle à conduire en lieu sûr.', scale: 1.1,
    build: () => buildQuad({ skin: 0xf2c14e, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0xc4452e, legH: 1.4, bw: 0.9, bh: 0.9, bl: 1.8, nl: 0.9, neckAng: 0.7, hw: 0.4, hh: 0.4, hl: 0.8, tl: 2.0, tr: 0.5, lw: 0.9, duckbill: true, crest: true }),
    hp: 32, speed: 3, range: 0, damage: 0, cooldown: 99, radius: 1.6, passive: true, convoy: true,
  },
  caisse: { team: 'hunters', label: 'Caisse de ravitaillement', cost: 0, desc: '', build: buildCaisse, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.8, passive: true, fixed: true },
});
DEFS.mine.fixed = true;
for (const k in DEFS) DEFS[k].key = k;

const ROSTER = {
  hunters: ['fusilier', 'elite', 'pompe', 'mitrailleur', 'lanceflammes', 'roquettes', 'tranq', 'medecin', 'jeep', 'camion', 'helico', 'tourelle', 'barricade', 'mine', 'piege'],
  dinos: ['compy', 'oviraptor', 'gallimimus', 'microraptor', 'raptor', 'deinonychus', 'pteranodon', 'dilophosaurus', 'pachycephalosaurus', 'iguanodon', 'parasaurolophus', 'triceratops', 'stegosaurus', 'ankylosaurus', 'quetzalcoatlus', 'allosaurus', 'spinosaurus', 'mosasaurus', 'brachiosaurus', 'trex'],
};
const HUNTER_WEIGHT = { fusilier: 1.6, pompe: 1.4, elite: 0.7, mitrailleur: 0.7, lanceflammes: 0.7, roquettes: 0.5, tranq: 0.3, medecin: 0.15, jeep: 0.45, camion: 0.06, helico: 0.2, tourelle: 0.2, barricade: 0.12, mine: 0.15, piege: 0.12 };
const FACTION = { hunters: 'CHASSEURS', dinos: 'DINOSAURES' };
const PREDATORS = new Set(['trex', 'allosaurus', 'spinosaurus', 'titan', 'deinonychus', 'raptor']);
const PREY = new Set(['gallimimus', 'parasaurolophus', 'iguanodon', 'triceratops', 'stegosaurus', 'pachycephalosaurus', 'oviraptor', 'compy', 'matriarche']);
const PACKERS = new Set(['raptor', 'deinonychus', 'compy', 'gallimimus', 'oviraptor']);
const ARMORLESS_FOOT = u => u.def.team === 'hunters' && u.def.radius <= 0.5 && !u.def.fixed;

// ================= Capacités déclenchées =================
// kind 'zone' : on désigne un point au sol. kind 'soi' : effet immédiat autour de l'unité.
const ABIL = {
  grenade: { label: 'Grenade', cd: 34, kind: 'zone', range: 11, r: 2.8, desc: 'Explosion de 2 dégâts dans un rayon de 3 m.' },
  precision: { label: 'Tir précis', cd: 22, kind: 'zone', range: 34, r: 0, desc: 'Un tir qui ne rate pas, dégâts doublés.' },
  suppression: { label: 'Suppression', cd: 22, kind: 'zone', range: 16, r: 4, desc: 'Ralentit et effraie une zone pendant 4 s.' },
  murfeu: { label: 'Mur de feu', cd: 26, kind: 'zone', range: 8, r: 2, desc: 'Enflamme le sol. Attention au vent.' },
  trousse: { label: 'Trousse', cd: 24, kind: 'soi', r: 7, desc: 'Rend 2 PV aux chasseurs proches.' },
  transport: { label: 'Embarquer', cd: 3, kind: 'soi', r: 7, desc: 'Embarque ou débarque les chasseurs à pied.' },
  largage: { label: 'Bombe', cd: 28, kind: 'zone', range: 12, r: 3.2, desc: 'Largue une bombe, 5 dégâts.' },
  charge: { label: 'Charge', cd: 22, kind: 'zone', range: 18, r: 0, desc: 'Fonce en ligne droite, renverse tout sur son passage.' },
  bond: { label: 'Bond', cd: 16, kind: 'zone', range: 9, r: 0, desc: 'Saute sur une cible.' },
  rugissement: { label: 'Rugissement', cd: 28, kind: 'soi', r: 13, desc: 'Effraie tous les ennemis proches.' },
  ralliement: { label: 'Appel', cd: 26, kind: 'soi', r: 14, desc: 'Rend courage aux alliés proches.' },
  carapace: { label: 'Carapace', cd: 24, kind: 'soi', r: 0, desc: 'Presque invulnérable pendant 5 s.' },
  pietinement: { label: 'Piétinement', cd: 24, kind: 'soi', r: 6, desc: 'Secoue le sol : dégâts et étourdissement autour de lui.' },
};
Object.entries({ fusilier: 'grenade', elite: 'precision', mitrailleur: 'suppression', lanceflammes: 'murfeu', medecin: 'trousse', camion: 'transport', helico: 'largage', triceratops: 'charge', pachycephalosaurus: 'charge', titan: 'rugissement', trex: 'rugissement', allosaurus: 'charge', raptor: 'bond', deinonychus: 'bond', parasaurolophus: 'ralliement', ankylosaurus: 'carapace', brachiosaurus: 'pietinement' }).forEach(([k, a]) => { DEFS[k].abil = a; });
// Coûts corrigés d'après tests/valeur.js (régression sur 1800 batailles aléatoires).
Object.entries({ fusilier: 10, elite: 20, pompe: 11, mitrailleur: 18, lanceflammes: 14, roquettes: 21, tranq: 13, medecin: 9, jeep: 26, camion: 8, helico: 46, tourelle: 22, barricade: 3, mine: 6, piege: 4,
  triceratops: 25, allosaurus: 35, pachycephalosaurus: 20, mosasaurus: 16, gallimimus: 7, pteranodon: 11, iguanodon: 15, microraptor: 7, parasaurolophus: 13, stegosaurus: 21, compy: 5, spinosaurus: 33, ankylosaurus: 29, raptor: 12, deinonychus: 14, brachiosaurus: 28, trex: 42, quetzalcoatlus: 26 }).forEach(([k, c]) => { DEFS[k].cost = c; });
