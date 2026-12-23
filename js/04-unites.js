// ================= Fiches des unités =================
// Une unité = un bloc de données. Coûts réglés par simulation (tests/equilibrage.js).
const DEFS = {
  fusilier: {
    team: 'hunters', label: 'Fusilier', cost: 9, desc: 'Polyvalent. Portée moyenne, tir régulier.',
    build: () => buildHunter({ face: 'moustache', vest: 0xe8743b, shirt: 0xf4e8c1, hat: 0xb8814e, hatK: 'stetson', gunLen: 1.15, gunW: 0.09, gun: 'fusil' }),
    hp: 4, speed: 2.8, range: 17, damage: 1, cooldown: 1.0, ranged: true, keepAway: 8, accuracy: 0.65, radius: 0.5,
  },
  elite: {
    team: 'hunters', label: "Tireur d'élite", cost: 16, desc: 'Très longue portée, gros dégâts, tir lent. À protéger.',
    build: () => buildHunter({ knee: 0x23331f, vest: 0x3e6b2f, shirt: 0x7fae48, pants: 0x2f4a26, hat: 0x3e6b2f, hatK: 'capuche', pack: 'cape', gunLen: 1.75, gunW: 0.08, gun: 'lunette' }),
    hp: 3, speed: 2.4, range: 32, damage: 3, cooldown: 2.6, ranged: true, keepAway: 14, accuracy: 0.85, radius: 0.5,
  },
  pompe: {
    team: 'hunters', label: 'Fusil à pompe', cost: 12, desc: 'Courte portée, dévastateur au contact. Arrête les charges.',
    build: () => buildHunter({ face: 'barbe', vest: 0x8e2c25, shirt: 0x3b2a22, pants: 0x3b6d8f, hat: 0xc4452e, hatK: 'casquette', gunLen: 0.95, gunW: 0.13, gun: 'pompe', strap: 0xf2c14e, sleeve: true, big: 1.12 }),
    hp: 6, speed: 3.0, range: 8, damage: 3, cooldown: 1.3, ranged: true, keepAway: 2.5, accuracy: 0.9, radius: 0.5, falloff: true,
  },
  lanceflammes: {
    team: 'hunters', label: 'Lance-flammes', tag: 'Zone', cost: 14, desc: 'Portée très courte. Brûle plusieurs ennemis à la fois et ignore les armures.',
    build: () => buildHunter({ knee: 0x4a4a52, vest: 0xf2c14e, shirt: 0xf2c14e, pants: 0xb8814e, hat: 0x4a4a52, hatK: 'masque', pack: 'cuves', gunLen: 1.0, gunW: 0.13, gun: 'feu' }),
    hp: 6, speed: 3.0, range: 7, damage: 1, cooldown: 0.5, ranged: true, keepAway: 1.5, accuracy: 0.92, radius: 0.5, splash: 2.2, pierce: true, shotColor: 0xff9a2a,
  },
  mitrailleur: {
    team: 'hunters', label: 'Mitrailleur', tag: 'Cadence', cost: 16, desc: 'Tir très rapide, portée moyenne. Imprécis mais use tout ce qui approche.',
    build: () => buildHunter({ face: 'cigare', knee: 0x363844, vest: 0x5d3b2a, shirt: 0x8f7d52, pants: 0x4a4a52, hat: 0x6e6e78, hatK: 'casque', pack: 'sac', packC: 0x3b2a22, gunLen: 1.35, gunW: 0.14, gun: 'lourde', strap: 0xf2c14e, big: 1.22 }),
    hp: 5, speed: 2.4, range: 15, damage: 1, cooldown: 0.28, ranged: true, keepAway: 7, accuracy: 0.5, radius: 0.5,
  },
  roquettes: {
    team: 'hunters', label: 'Lance-roquettes', tag: 'Explosif', cost: 21, desc: 'Longue portée, explosion qui blesse les dinosaures autour de la cible. Lent.',
    build: () => buildHunter({ knee: 0x363844, vest: 0x8f7d52, shirt: 0xe0b07a, pants: 0x5d3b2a, hat: 0x5a6a3a, hatK: 'casque', pack: 'sac', packC: 0xc4452e, gunLen: 1.2, gunW: 0.2, gun: 'tube' }),
    hp: 5, speed: 2.3, range: 22, damage: 5, cooldown: 2.8, ranged: true, keepAway: 10, accuracy: 0.8, radius: 0.5, splash: 3.2, shotColor: 0xffd24a,
  },
  tranq: {
    team: 'hunters', label: 'Tranquilliseur', tag: 'Ralentit', cost: 13, desc: 'Fléchettes : la cible touchée ralentit et ne peut plus attaquer pendant 4 s. Peu de dégâts.',
    build: () => buildHunter({ face: 'lunettes', vest: 0x5a9ab8, shirt: 0xf4e8c1, pants: 0xe0b07a, hat: 0xf4e8c1, hatK: 'colonial', gunLen: 1.35, gunW: 0.07, gun: 'aiguille', strap: 0x5d3b2a }),
    hp: 4, speed: 2.8, range: 20, damage: 0.5, cooldown: 1.4, ranged: true, keepAway: 9, accuracy: 0.78, radius: 0.5, stun: 4, shotColor: 0x7ad0ff,
  },
  medecin: {
    team: 'hunters', label: 'Médecin', tag: 'Soutien', cost: 12, desc: 'Suit l\'armée et soigne les chasseurs proches. Ne tire pas.',
    build: () => buildHunter({ face: 'lunettes', vest: 0xf4e8c1, shirt: 0xc4452e, pants: 0x9a9aa2, hat: 0xffffff, hatK: 'croix', pack: 'soin', gunLen: 0.4, gunW: 0.1, gun: 'croix' }),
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
    build: () => buildBiped({ tip: 0xf2c14e, skin: 0xd9622b, dark: 0x8e2c25, belly: 0xf4e8c1, acc: 0x3b2a22, mark: 0x3b2a22, pat: 'bandes', legH: 1.15, bw: 0.36, bh: 0.4, bl: 0.8, nl: 0.62, neckAng: 0.45, hw: 0.27, hh: 0.27, hl: 0.62, tl: 2.2, lw: 0.65, teeth: true, plumes: true, nape: true, sickle: true, chest: 1.3 }), hp: 7, speed: 7, range: 1.7, damage: 1, cooldown: 0.6, radius: 0.8, fearsTrex: true,
  },
  triceratops: {
    team: 'dinos', label: 'Tricératops', cost: 22, desc: 'Encaisse énormément. Charge lente mais lourde.',
    build: () => buildQuad({ nubs: true, skin: 0x8f7d52, dark: 0x6b5a3e, belly: 0xe0b07a, acc: 0xf2c14e, face: 0xb8814e, frill: true, frillC: 0xc4452e, pat: 'taches', legH: 1.15, bw: 1.08, bh: 1.0, bl: 1.75, nl: 0.4, nr: 0.55, neckAng: 1.25, hw: 0.78, hh: 0.75, hl: 1.05, tl: 1.9, lw: 1.2, hump: 0.15, chest: 1.8 }), hp: 16, speed: 3.8, range: 3.0, damage: 3, cooldown: 1.4, radius: 1.7,
  },
  trex: {
    team: 'dinos', label: 'T-Rex', cost: 46, desc: 'Le plus puissant. Ses propres raptors le craignent.',
    build: () => buildBiped({ scutes: true, scar: true, skin: 0x8a5a3a, dark: 0x5d3b2a, belly: 0xe0b07a, acc: 0x3b2a22, mark: 0x3b2a22, pat: 'bandes', legH: 2.7, bw: 1.15, bh: 1.2, bl: 2.1, nl: 1.15, nr: 0.72, neckAng: 0.75, hw: 1.15, hh: 1.05, hl: 1.75, tl: 5.0, lw: 1.9, teeth: true, brow: true, claw: true, armL: 0.55, armW: 0.11, chest: 3.2 }), hp: 30, speed: 4.4, range: 4.0, damage: 5, cooldown: 1.6, radius: 2.3,
  },
};
Object.assign(DEFS, {
  compy: {
    team: 'dinos', label: 'Compsognathus', tag: 'Essaim', cost: 6, desc: 'Minuscule, très rapide. Fait diversion.',
    build: () => buildBiped({ skin: 0xa8cc62, dark: 0x5a8a3a, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'fines', legH: 0.68, bw: 0.22, bh: 0.24, bl: 0.42, nl: 0.36, neckAng: 0.45, head: 1.6, hw: 0.17, hh: 0.17, hl: 0.3, tl: 1.1, lw: 0.4, chest: 0.85 }),
    hp: 2, speed: 7.5, range: 1.2, damage: 1, cooldown: 0.7, radius: 0.35,
  },
  allosaurus: {
    team: 'dinos', label: 'Allosaure', tag: 'Mêlée', cost: 30, desc: 'Prédateur massif. Griffes et mâchoires.',
    build: () => buildBiped({ scutes: true, skin: 0xc4452e, dark: 0x5a1e1e, belly: 0xe0b07a, acc: 0xf2c14e, mark: 0x5a1e1e, pat: 'taches', legH: 2.0, bw: 0.78, bh: 0.88, bl: 1.75, nl: 1.0, neckAng: 0.6, hw: 0.72, hh: 0.68, hl: 1.35, tl: 3.8, lw: 1.3, teeth: true, horns: true, brow: true, armL: 0.75, chest: 3.0 }),
    hp: 20, speed: 5, range: 3.2, damage: 4, cooldown: 1.4, radius: 1.9,
  },
  dilophosaurus: {
    team: 'dinos', label: 'Dilophosaure', tag: 'Distance', cost: 8, desc: 'Crache du venin à distance. Fragile.',
    build: () => buildBiped({ scutes: true, skin: 0x3e6b2f, dark: 0x23331f, belly: 0xa8cc62, acc: 0xc4452e, mark: 0xf2c14e, pat: 'fines', legH: 1.35, bw: 0.44, bh: 0.52, bl: 1.05, nl: 0.8, neckAng: 0.45, hw: 0.32, hh: 0.33, hl: 0.72, tl: 2.4, lw: 0.75, crests2: true, teeth: true, chest: 1.9 }),
    hp: 6, speed: 4.5, range: 12, damage: 1, cooldown: 1.2, radius: 0.8, ranged: true, keepAway: 6, accuracy: 0.8, shotColor: 0xa8cc62,
  },
  deinonychus: {
    team: 'dinos', label: 'Deinonychus', tag: 'Meute', cost: 15, desc: 'Plus dangereux en groupe : +20 % de dégâts par congénère proche.',
    build: () => buildBiped({ tip: 0x8cc5d6, skin: 0x6e6e78, dark: 0x1a1c2c, belly: 0xc8c8cc, acc: 0x3b6d8f, mark: 0x1a1c2c, pat: 'taches', legH: 1.05, bw: 0.36, bh: 0.4, bl: 0.8, nl: 0.55, neckAng: 0.5, hw: 0.28, hh: 0.28, hl: 0.6, tl: 1.9, lw: 0.65, teeth: true, plumes: true, nape: true, sickle: true, eye: 0xe8743b, chest: 1.45 }),
    hp: 8, speed: 6.5, range: 1.7, damage: 1, cooldown: 0.5, radius: 0.8, pack: 0.2,
  },
  stegosaurus: {
    team: 'dinos', label: 'Stégosaure', tag: 'Balayage', cost: 24, desc: 'Sa queue à pointes frappe tous les ennemis autour de la cible.',
    build: () => buildQuad({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xf4e8c1, acc: 0xe8743b, pat: 'taches', legH: 1.1, bw: 0.95, bh: 0.95, bl: 1.8, nl: 0.75, nr: 0.3, neckAng: 1.45, neckY: -0.25, hw: 0.4, hh: 0.4, hl: 0.75, tl: 2.4, lw: 1.05, drop: 0.12, hump: 0.35, plates: true, chest: 1.9 }),
    hp: 24, speed: 3, range: 3.2, damage: 3, cooldown: 1.6, radius: 1.9, cleave: 3.2,
  },
  ankylosaurus: {
    team: 'dinos', label: 'Ankylosaure', tag: 'Blindé', cost: 32, desc: 'Cuirasse : réduit de moitié les dégâts des tirs. Massue de queue.',
    build: () => buildQuad({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xe0b07a, acc: 0x9a9aa2, legH: 0.75, bw: 1.2, bh: 0.68, bl: 1.8, nl: 0.3, nr: 0.4, neckAng: 1.4, hw: 0.72, hh: 0.5, hl: 0.85, tl: 2.2, lw: 1.15, drop: 0.08, armor: true, chest: 1.5 }),
    hp: 26, speed: 2.6, range: 3.4, damage: 3, cooldown: 2.0, radius: 1.9, armor: 0.5,
  },
  pachycephalosaurus: {
    team: 'dinos', label: 'Pachycéphalosaure', tag: 'Assomme', cost: 19, desc: 'Coup de tête : la cible touchée ne peut plus agir pendant 2 s.',
    build: () => buildBiped({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'taches', legH: 1.15, bw: 0.5, bh: 0.55, bl: 0.95, nl: 0.5, neckAng: 0.35, hw: 0.44, hh: 0.42, hl: 0.55, tl: 1.7, lw: 0.85, dome: true, snout: 0.8, chest: 1.7 }),
    hp: 12, speed: 5.5, range: 2.0, damage: 2, cooldown: 1.5, radius: 1.0, stun: 2,
  },
  parasaurolophus: {
    team: 'dinos', label: 'Parasaurolophus', tag: 'Soutien', cost: 16, desc: 'Son cri accélère de 30 % les dinosaures alliés proches.',
    build: () => buildQuad({ ridge: true, skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xf2c14e, mark: 0x8cc5d6, pat: 'bandes', legH: 1.4, bw: 0.75, bh: 0.8, bl: 1.6, nl: 1.05, nr: 0.27, neckAng: 0.7, neckY: 0.25, hw: 0.45, hh: 0.48, hl: 0.9, tl: 2.5, lw: 0.9, drop: 0.04, duckbill: true, crest: true, chest: 2.2 }),
    hp: 14, speed: 4.2, range: 2.4, damage: 1, cooldown: 1.8, radius: 1.4, aura: { radius: 11, speed: 1.3 },
  },
  iguanodon: {
    team: 'dinos', label: 'Iguanodon', tag: 'Polyvalent', cost: 17, desc: 'Robuste, pouces-pointes. Bon rapport solidité prix.',
    build: () => buildBiped({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xf4e8c1, acc: 0xf4e8c1, pat: 'selle', legH: 1.6, bw: 0.75, bh: 0.82, bl: 1.45, nl: 0.85, neckAng: 0.55, hw: 0.45, hh: 0.45, hl: 0.85, tl: 2.7, lw: 1.15, thumb: true, beak: 0x4a4a52, armL: 0.8, armW: 0.17, chest: 2.4 }),
    hp: 14, speed: 4, range: 2.4, damage: 2, cooldown: 1.2, radius: 1.3,
  },
  gallimimus: {
    team: 'dinos', label: 'Gallimimus', tag: 'Éclaireur', cost: 10, desc: 'Le plus rapide du champ de bataille. Peu de dégâts.',
    build: () => buildBiped({ tip: 0xf4e8c1, skin: 0xe0b07a, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0x5d3b2a, pat: 'fines', legH: 1.8, bw: 0.42, bh: 0.48, bl: 0.85, nl: 1.35, nr: 0.15, neckAng: 0.22, hw: 0.24, hh: 0.24, hl: 0.5, tl: 2.1, lw: 0.7, beak: true, plumes: true, armL: 0.55, chest: 2.35 }),
    hp: 4, speed: 10, range: 1.6, damage: 1, cooldown: 1.0, radius: 0.7,
  },
  oviraptor: {
    team: 'dinos', label: 'Oviraptor', tag: 'Essaim', cost: 6, desc: 'Petit et bon marché. Crête, bec, griffes.',
    build: () => buildBiped({ tip: 0xf2c14e, wattle: true, skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xe8743b, pat: 'fines', legH: 1.05, bw: 0.34, bh: 0.38, bl: 0.6, nl: 0.55, neckAng: 0.25, hw: 0.28, hh: 0.3, hl: 0.36, tl: 1.1, lw: 0.55, crest: true, beak: true, plumes: true, chest: 1.35 }),
    hp: 3, speed: 6, range: 1.4, damage: 1, cooldown: 0.8, radius: 0.55,
  },
  brachiosaurus: {
    team: 'dinos', label: 'Brachiosaure', tag: 'Géant', cost: 30, desc: 'Colosse lent. Piétine tout autour de sa cible.',
    build: () => buildQuad({ ridge: true, skin: 0x9a9aa2, dark: 0x6e6e78, belly: 0xe0b07a, acc: 0xb8814e, mark: 0x4a4a52, pat: 'taches', legH: 2.8, bw: 1.35, bh: 1.4, bl: 2.4, nl: 4.6, nr: 0.44, neckAng: 0.32, neckY: 0.3, bend: 0.25, hw: 0.62, hh: 0.62, hl: 0.95, tl: 3.6, lw: 1.6, hump: 0.1, chest: 4.3 }),
    hp: 42, speed: 2.3, range: 4.5, damage: 4, cooldown: 2.2, radius: 2.9, cleave: 4.0,
  },
  pteranodon: {
    team: 'dinos', label: 'Ptéranodon', tag: 'Volant', cost: 14, desc: 'Vole au-dessus des obstacles et de la rivière. Pique sur sa cible.',
    build: () => buildFlyer({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xf4e8c1, wing: 0x8a5a3a, edge: 0xe0b07a, acc: 0xf2c14e, crestC: 0xc4452e, s: 1.0, span: 1.05, nl: 0.45, hl: 0.8, crest: 1.1 }),
    hp: 4, speed: 8, range: 1.6, damage: 1, cooldown: 0.9, radius: 0.8, fly: 5,
  },
  quetzalcoatlus: {
    team: 'dinos', label: 'Quetzalcoatlus', tag: 'Volant', cost: 28, desc: 'Géant volant. Frappe fort en piqué.',
    build: () => buildFlyer({ skin: 0x9a9aa2, dark: 0x4a4a52, belly: 0xf4e8c1, wing: 0x4a3a5a, edge: 0x9a9aa2, acc: 0xe8743b, crestC: 0xc4452e, s: 1.9, span: 1.1, nl: 1.1, hl: 1.0, crest: 0.55 }),
    hp: 12, speed: 6.5, range: 2.2, damage: 3, cooldown: 1.6, radius: 1.6, fly: 6.5,
  },
  microraptor: {
    team: 'dinos', label: 'Microraptor', tag: 'Volant', cost: 9, desc: 'Minuscule planeur à quatre ailes. Harcèle.',
    build: () => buildFlyer({ skin: 0x3b6d8f, dark: 0x1a1c2c, belly: 0x5a9ab8, wing: 0x3b6d8f, edge: 0x8cc5d6, acc: 0xf2c14e, s: 0.6, span: 0.9, nl: 0.25, hl: 0.4, longTail: true, fourWings: true, chest: 0.15 }),
    hp: 2, speed: 9, range: 1.2, damage: 1, cooldown: 0.6, radius: 0.4, fly: 3.5,
  },
  spinosaurus: {
    team: 'dinos', label: 'Spinosaure', tag: 'Nageur', cost: 36, desc: 'Grande voile dorsale. Traverse l\'eau sans être ralenti.',
    build: () => buildBiped({ scar: true, skin: 0x5a9ab8, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'bandes', legH: 1.8, bw: 0.78, bh: 0.85, bl: 1.85, nl: 1.0, neckAng: 0.7, hw: 0.45, hh: 0.45, hl: 1.55, snout: 1.15, tl: 3.4, lw: 1.15, sail: 1.7, teeth: true, armL: 0.95, armW: 0.16, chest: 2.7 }),
    hp: 26, speed: 4.4, range: 3.4, damage: 4, cooldown: 1.5, radius: 2.1, swimmer: true,
  },
  mosasaurus: {
    team: 'dinos', label: 'Mosasaure', tag: 'Aquatique', cost: 14, desc: 'Ne quitte jamais l\'eau : se déploie dans la rivière. Bondit hors de l\'eau sur les cibles proches des berges.',
    build: () => buildSerpent({ skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0x8cc5d6, mark: 0x1a1c2c, s: 1.1 }),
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
    build: () => buildBiped({ scar: true, skin: 0xc8c8cc, dark: 0x9a9aa2, belly: 0xffffff, acc: 0x8e2c25, mark: 0x8e2c25, eye: 0xc4452e, spikes: true, pat: 'bandes', legH: 2.7, bw: 1.15, bh: 1.2, bl: 2.1, nl: 1.15, nr: 0.72, neckAng: 0.75, hw: 1.15, hh: 1.05, hl: 1.75, tl: 5.0, lw: 1.9, teeth: true, brow: true, claw: true, armL: 0.55, armW: 0.11, chest: 3.2 }), hp: 62, speed: 4.4, range: 5.5, damage: 5, cooldown: 1.3, radius: 3.2, cleave: 4, boss: true,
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
    build: () => buildQuad({ ridge: true, skin: 0xf2c14e, dark: 0xb8814e, belly: 0xf4e8c1, acc: 0xc4452e, mark: 0x8a5a3a, pat: 'bandes', legH: 1.4, bw: 0.75, bh: 0.8, bl: 1.6, nl: 1.05, nr: 0.27, neckAng: 0.7, neckY: 0.25, hw: 0.45, hh: 0.48, hl: 0.9, tl: 2.5, lw: 0.9, drop: 0.04, duckbill: true, crest: true, chest: 2.3 }),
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
