// ================= Fiches des unités =================
// Une unité = un bloc de données. Coûts réglés par simulation (tests/equilibrage.js).
const DEFS = {
  fusilier: {
    team: 'hunters', label: "Rifleman", cost: 9, desc: "All-rounder. Medium range, steady fire.",
    build: () => buildHunter({ face: 'moustache', vest: 0xe8743b, shirt: 0xf4e8c1, hat: 0xb8814e, hatK: 'stetson', gunLen: 1.15, gunW: 0.09, gun: 'fusil' }),
    hp: 4, speed: 2.8, range: 17, damage: 1, cooldown: 1.0, ranged: true, keepAway: 8, accuracy: 0.65, radius: 0.5,
  },
  elite: {
    team: 'hunters', label: "Sharpshooter", cost: 16, desc: "Very long range, heavy damage, slow fire. Needs protecting.",
    build: () => buildHunter({ knee: 0x23331f, vest: 0x3e6b2f, shirt: 0x7fae48, pants: 0x2f4a26, hat: 0x3e6b2f, hatK: 'capuche', pack: 'cape', gunLen: 1.75, gunW: 0.08, gun: 'lunette' }),
    hp: 3, speed: 2.4, range: 32, damage: 3, cooldown: 2.6, ranged: true, keepAway: 14, accuracy: 0.85, radius: 0.5,
  },
  pompe: {
    team: 'hunters', label: "Shotgun", cost: 12, desc: "Short range, devastating up close. Stops charges.",
    build: () => buildHunter({ face: 'barbe', vest: 0x8e2c25, shirt: 0x3b2a22, pants: 0x3b6d8f, hat: 0xc4452e, hatK: 'casquette', gunLen: 0.95, gunW: 0.13, gun: 'pompe', strap: 0xf2c14e, sleeve: true, big: 1.12 }),
    hp: 6, speed: 3.0, range: 8, damage: 3, cooldown: 1.3, ranged: true, keepAway: 2.5, accuracy: 0.9, radius: 0.5, falloff: true,
  },
  lanceflammes: {
    team: 'hunters', label: "Flamethrower", tag: "Area", cost: 14, desc: "Very short range. Burns several enemies at once and ignores armour.",
    build: () => buildHunter({ knee: 0x4a4a52, vest: 0xf2c14e, shirt: 0xf2c14e, pants: 0xb8814e, hat: 0x4a4a52, hatK: 'masque', pack: 'cuves', gunLen: 1.0, gunW: 0.13, gun: 'feu' }),
    hp: 6, speed: 3.0, range: 7, damage: 1, cooldown: 0.5, ranged: true, keepAway: 1.5, accuracy: 0.92, radius: 0.5, splash: 2.2, pierce: true, shotColor: 0xff9a2a,
  },
  mitrailleur: {
    team: 'hunters', label: "Machine gunner", tag: "Rate of fire", cost: 16, desc: "Very fast fire, medium range. Inaccurate, but wears down anything that comes near.",
    build: () => buildHunter({ face: 'cigare', knee: 0x363844, vest: 0x5d3b2a, shirt: 0x8f7d52, pants: 0x4a4a52, hat: 0x6e6e78, hatK: 'casque', pack: 'sac', packC: 0x3b2a22, gunLen: 1.35, gunW: 0.14, gun: 'lourde', strap: 0xf2c14e, big: 1.22 }),
    hp: 5, speed: 2.4, range: 15, damage: 1, cooldown: 0.28, ranged: true, keepAway: 7, accuracy: 0.5, radius: 0.5,
  },
  roquettes: {
    team: 'hunters', label: "Rocket launcher", tag: "Explosive", cost: 21, desc: "Long range, blast hurts dinosaurs around the target. Slow.",
    build: () => buildHunter({ knee: 0x363844, vest: 0x8f7d52, shirt: 0xe0b07a, pants: 0x5d3b2a, hat: 0x5a6a3a, hatK: 'casque', pack: 'sac', packC: 0xc4452e, gunLen: 1.2, gunW: 0.2, gun: 'tube' }),
    hp: 5, speed: 2.3, range: 22, damage: 5, cooldown: 2.8, ranged: true, keepAway: 10, accuracy: 0.8, radius: 0.5, splash: 3.2, shotColor: 0xffd24a,
  },
  tranq: {
    team: 'hunters', label: "Tranquilliser", tag: "Slows", cost: 13, desc: "Darts: the target slows down and cannot attack for 4 s. Little damage.",
    build: () => buildHunter({ face: 'lunettes', vest: 0x5a9ab8, shirt: 0xf4e8c1, pants: 0xe0b07a, hat: 0xf4e8c1, hatK: 'colonial', gunLen: 1.35, gunW: 0.07, gun: 'aiguille', strap: 0x5d3b2a }),
    hp: 4, speed: 2.8, range: 20, damage: 0.5, cooldown: 1.4, ranged: true, keepAway: 9, accuracy: 0.78, radius: 0.5, stun: 4, shotColor: 0x7ad0ff,
  },
  medecin: {
    team: 'hunters', label: "Medic", tag: "Support", cost: 12, desc: "Follows the army and heals nearby hunters. Does not shoot.",
    build: () => buildHunter({ face: 'lunettes', vest: 0xf4e8c1, shirt: 0xc4452e, pants: 0x9a9aa2, hat: 0xffffff, hatK: 'croix', pack: 'soin', gunLen: 0.4, gunW: 0.1, gun: 'croix' }),
    hp: 4, speed: 3.0, range: 0, damage: 0, cooldown: 99, radius: 0.5, support: true, heal: { radius: 7, rate: 0.35 },
  },
  jeep: {
    team: 'hunters', label: "Armed jeep", tag: "Vehicle", cost: 26, desc: "Very fast and sturdy, mounted machine gun. Slow in water, where it stops firing.",
    build: buildJeep, hp: 16, speed: 7, range: 13, damage: 1, cooldown: 0.3, ranged: true, keepAway: 4, accuracy: 0.55, radius: 1.3,
  },
  mine: {
    team: 'hunters', label: 'Mine', tag: "Trap", cost: 7, desc: "Doesn't move. Explodes under any land dinosaur and hurts everything around. Single use.",
    build: buildMine, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.3, trap: { r: 2.0, blast: 3.4, damage: 7 },
  },
  raptor: {
    team: 'dinos', label: 'Raptor', cost: 13, desc: "Fast and cheap. Hunts in packs, runs from the T-Rex.",
    build: () => buildBiped({ tip: 0xf2c14e, skin: 0xd9622b, dark: 0x8e2c25, belly: 0xf4e8c1, acc: 0x3b2a22, mark: 0x3b2a22, pat: 'bandes', legH: 1.15, bw: 0.36, bh: 0.4, bl: 0.8, nl: 0.62, neckAng: 0.45, hw: 0.27, hh: 0.27, hl: 0.62, tl: 2.2, lw: 0.65, teeth: true, plumes: true, nape: true, sickle: true, chest: 1.3 }), hp: 7, speed: 7, range: 1.7, damage: 1, cooldown: 0.6, radius: 0.8, fearsTrex: true,
  },
  triceratops: {
    team: 'dinos', label: "Triceratops", cost: 22, desc: "Takes a huge beating. Slow but heavy charge.",
    build: () => buildQuad({ nubs: true, skin: 0x8f7d52, dark: 0x6b5a3e, belly: 0xe0b07a, acc: 0xf2c14e, face: 0xb8814e, frill: true, frillC: 0xc4452e, pat: 'taches', legH: 1.15, bw: 1.08, bh: 1.0, bl: 1.75, nl: 0.4, nr: 0.55, neckAng: 1.25, hw: 0.78, hh: 0.75, hl: 1.05, tl: 1.9, lw: 1.2, hump: 0.15, chest: 1.8 }), hp: 16, speed: 3.8, range: 3.0, damage: 3, cooldown: 1.4, radius: 1.7,
  },
  trex: {
    team: 'dinos', label: 'T-Rex', cost: 46, desc: "The most powerful. Its own raptors fear it.",
    build: () => buildBiped({ scutes: true, scar: true, skin: 0x8a5a3a, dark: 0x5d3b2a, belly: 0xe0b07a, acc: 0x3b2a22, mark: 0x3b2a22, pat: 'bandes', legH: 2.7, bw: 1.15, bh: 1.2, bl: 2.1, nl: 1.15, nr: 0.72, neckAng: 0.75, hw: 1.15, hh: 1.05, hl: 1.75, tl: 5.0, lw: 1.9, teeth: true, brow: true, claw: true, armL: 0.55, armW: 0.11, chest: 3.2 }), hp: 30, speed: 4.4, range: 4.0, damage: 5, cooldown: 1.6, radius: 2.3,
  },
};
Object.assign(DEFS, {
  compy: {
    team: 'dinos', label: 'Compsognathus', tag: "Swarm", cost: 6, desc: "Tiny, very fast. A distraction.",
    build: () => buildBiped({ skin: 0xa8cc62, dark: 0x5a8a3a, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'fines', legH: 0.68, bw: 0.22, bh: 0.24, bl: 0.42, nl: 0.36, neckAng: 0.45, head: 1.6, hw: 0.17, hh: 0.17, hl: 0.3, tl: 1.1, lw: 0.4, chest: 0.85 }),
    hp: 2, speed: 7.5, range: 1.2, damage: 1, cooldown: 0.7, radius: 0.35,
  },
  allosaurus: {
    team: 'dinos', label: "Allosaurus", tag: "Melee", cost: 30, desc: "Massive predator. Claws and jaws.",
    build: () => buildBiped({ scutes: true, skin: 0xc4452e, dark: 0x5a1e1e, belly: 0xe0b07a, acc: 0xf2c14e, mark: 0x5a1e1e, pat: 'taches', legH: 2.0, bw: 0.78, bh: 0.88, bl: 1.75, nl: 1.0, neckAng: 0.6, hw: 0.72, hh: 0.68, hl: 1.35, tl: 3.8, lw: 1.3, teeth: true, horns: true, brow: true, armL: 0.75, chest: 3.0 }),
    hp: 20, speed: 5, range: 3.2, damage: 4, cooldown: 1.4, radius: 1.9,
  },
  dilophosaurus: {
    team: 'dinos', label: "Dilophosaurus", tag: "Ranged", cost: 8, desc: "Spits venom from afar. Fragile.",
    build: () => buildBiped({ scutes: true, skin: 0x3e6b2f, dark: 0x23331f, belly: 0xa8cc62, acc: 0xc4452e, mark: 0xf2c14e, pat: 'fines', legH: 1.35, bw: 0.44, bh: 0.52, bl: 1.05, nl: 0.8, neckAng: 0.45, hw: 0.32, hh: 0.33, hl: 0.72, tl: 2.4, lw: 0.75, crests2: true, teeth: true, chest: 1.9 }),
    hp: 6, speed: 4.5, range: 12, damage: 1, cooldown: 1.2, radius: 0.8, ranged: true, keepAway: 6, accuracy: 0.8, shotColor: 0xa8cc62,
  },
  deinonychus: {
    team: 'dinos', label: 'Deinonychus', tag: "Pack", cost: 15, desc: "Deadlier in a group: +20% damage per packmate nearby.",
    build: () => buildBiped({ tip: 0x8cc5d6, skin: 0x6e6e78, dark: 0x1a1c2c, belly: 0xc8c8cc, acc: 0x3b6d8f, mark: 0x1a1c2c, pat: 'taches', legH: 1.05, bw: 0.36, bh: 0.4, bl: 0.8, nl: 0.55, neckAng: 0.5, hw: 0.28, hh: 0.28, hl: 0.6, tl: 1.9, lw: 0.65, teeth: true, plumes: true, nape: true, sickle: true, eye: 0xe8743b, chest: 1.45 }),
    hp: 8, speed: 6.5, range: 1.7, damage: 1, cooldown: 0.5, radius: 0.8, pack: 0.2,
  },
  stegosaurus: {
    team: 'dinos', label: "Stegosaurus", tag: "Sweep", cost: 24, desc: "Its spiked tail hits every enemy around the target.",
    build: () => buildQuad({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xf4e8c1, acc: 0xe8743b, pat: 'taches', legH: 1.1, bw: 0.95, bh: 0.95, bl: 1.8, nl: 0.75, nr: 0.3, neckAng: 1.45, neckY: -0.25, hw: 0.4, hh: 0.4, hl: 0.75, tl: 2.4, lw: 1.05, drop: 0.12, hump: 0.35, plates: true, chest: 1.9 }),
    hp: 24, speed: 3, range: 3.2, damage: 3, cooldown: 1.6, radius: 1.9, cleave: 3.2,
  },
  ankylosaurus: {
    team: 'dinos', label: "Ankylosaurus", tag: "Armoured", cost: 32, desc: "Armour: halves damage from bullets. Tail club.",
    build: () => buildQuad({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xe0b07a, acc: 0x9a9aa2, legH: 0.75, bw: 1.2, bh: 0.68, bl: 1.8, nl: 0.3, nr: 0.4, neckAng: 1.4, hw: 0.72, hh: 0.5, hl: 0.85, tl: 2.2, lw: 1.15, drop: 0.08, armor: true, chest: 1.5 }),
    hp: 26, speed: 2.6, range: 3.4, damage: 3, cooldown: 2.0, radius: 1.9, armor: 0.5,
  },
  pachycephalosaurus: {
    team: 'dinos', label: "Pachycephalosaurus", tag: "Stuns", cost: 19, desc: "Headbutt: the target cannot act for 2 s.",
    build: () => buildBiped({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'taches', legH: 1.15, bw: 0.5, bh: 0.55, bl: 0.95, nl: 0.5, neckAng: 0.35, hw: 0.44, hh: 0.42, hl: 0.55, tl: 1.7, lw: 0.85, dome: true, snout: 0.8, chest: 1.7 }),
    hp: 12, speed: 5.5, range: 2.0, damage: 2, cooldown: 1.5, radius: 1.0, stun: 2,
  },
  parasaurolophus: {
    team: 'dinos', label: 'Parasaurolophus', tag: "Support", cost: 16, desc: "Its call speeds up nearby allied dinosaurs by 30%.",
    build: () => buildQuad({ ridge: true, skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xf2c14e, mark: 0x8cc5d6, pat: 'bandes', legH: 1.4, bw: 0.75, bh: 0.8, bl: 1.6, nl: 1.05, nr: 0.27, neckAng: 0.7, neckY: 0.25, hw: 0.45, hh: 0.48, hl: 0.9, tl: 2.5, lw: 0.9, drop: 0.04, duckbill: true, crest: true, chest: 2.2 }),
    hp: 14, speed: 4.2, range: 2.4, damage: 1, cooldown: 1.8, radius: 1.4, aura: { radius: 11, speed: 1.3 },
  },
  iguanodon: {
    team: 'dinos', label: 'Iguanodon', tag: "All-rounder", cost: 17, desc: "Sturdy, spiked thumbs. Good toughness for the price.",
    build: () => buildBiped({ skin: 0x7fae48, dark: 0x3e6b2f, belly: 0xf4e8c1, acc: 0xf4e8c1, pat: 'selle', legH: 1.6, bw: 0.75, bh: 0.82, bl: 1.45, nl: 0.85, neckAng: 0.55, hw: 0.45, hh: 0.45, hl: 0.85, tl: 2.7, lw: 1.15, thumb: true, beak: 0x4a4a52, armL: 0.8, armW: 0.17, chest: 2.4 }),
    hp: 14, speed: 4, range: 2.4, damage: 2, cooldown: 1.2, radius: 1.3,
  },
  gallimimus: {
    team: 'dinos', label: 'Gallimimus', tag: "Scout", cost: 10, desc: "Fastest on the battlefield. Little damage.",
    build: () => buildBiped({ tip: 0xf4e8c1, skin: 0xe0b07a, dark: 0x8a5a3a, belly: 0xf4e8c1, acc: 0x5d3b2a, pat: 'fines', legH: 1.8, bw: 0.42, bh: 0.48, bl: 0.85, nl: 1.35, nr: 0.15, neckAng: 0.22, hw: 0.24, hh: 0.24, hl: 0.5, tl: 2.1, lw: 0.7, beak: true, plumes: true, armL: 0.55, chest: 2.35 }),
    hp: 4, speed: 10, range: 1.6, damage: 1, cooldown: 1.0, radius: 0.7,
  },
  oviraptor: {
    team: 'dinos', label: 'Oviraptor', tag: "Swarm", cost: 6, desc: "Small and cheap. Crest, beak, claws.",
    build: () => buildBiped({ tip: 0xf2c14e, wattle: true, skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xe8743b, pat: 'fines', legH: 1.05, bw: 0.34, bh: 0.38, bl: 0.6, nl: 0.55, neckAng: 0.25, hw: 0.28, hh: 0.3, hl: 0.36, tl: 1.1, lw: 0.55, crest: true, beak: true, plumes: true, chest: 1.35 }),
    hp: 3, speed: 6, range: 1.4, damage: 1, cooldown: 0.8, radius: 0.55,
  },
  brachiosaurus: {
    team: 'dinos', label: "Brachiosaurus", tag: "Giant", cost: 30, desc: "Slow colossus. Tramples everything around its target.",
    build: () => buildQuad({ ridge: true, skin: 0x9a9aa2, dark: 0x6e6e78, belly: 0xe0b07a, acc: 0xb8814e, mark: 0x4a4a52, pat: 'taches', legH: 2.8, bw: 1.35, bh: 1.4, bl: 2.4, nl: 4.6, nr: 0.44, neckAng: 0.32, neckY: 0.3, bend: 0.25, hw: 0.62, hh: 0.62, hl: 0.95, tl: 3.6, lw: 1.6, hump: 0.1, chest: 4.3 }),
    hp: 42, speed: 2.3, range: 4.5, damage: 4, cooldown: 2.2, radius: 2.9, cleave: 4.0,
  },
  pteranodon: {
    team: 'dinos', label: "Pteranodon", tag: "Flyer", cost: 14, desc: "Flies over obstacles and the river. Dives on its target.",
    build: () => buildFlyer({ skin: 0xb8814e, dark: 0x8a5a3a, belly: 0xf4e8c1, wing: 0x8a5a3a, edge: 0xe0b07a, acc: 0xf2c14e, crestC: 0xc4452e, s: 1.0, span: 1.05, nl: 0.45, hl: 0.8, crest: 1.1 }),
    hp: 4, speed: 8, range: 1.6, damage: 1, cooldown: 0.9, radius: 0.8, fly: 5,
  },
  quetzalcoatlus: {
    team: 'dinos', label: 'Quetzalcoatlus', tag: "Flyer", cost: 28, desc: "Flying giant. Hits hard in a dive.",
    build: () => buildFlyer({ skin: 0x9a9aa2, dark: 0x4a4a52, belly: 0xf4e8c1, wing: 0x4a3a5a, edge: 0x9a9aa2, acc: 0xe8743b, crestC: 0xc4452e, s: 1.9, span: 1.1, nl: 1.1, hl: 1.0, crest: 0.55 }),
    hp: 12, speed: 6.5, range: 2.2, damage: 3, cooldown: 1.6, radius: 1.6, fly: 6.5,
  },
  microraptor: {
    team: 'dinos', label: 'Microraptor', tag: "Flyer", cost: 9, desc: "Tiny four-winged glider. Harasses.",
    build: () => buildFlyer({ skin: 0x3b6d8f, dark: 0x1a1c2c, belly: 0x5a9ab8, wing: 0x3b6d8f, edge: 0x8cc5d6, acc: 0xf2c14e, s: 0.6, span: 0.9, nl: 0.25, hl: 0.4, longTail: true, fourWings: true, chest: 0.15 }),
    hp: 2, speed: 9, range: 1.2, damage: 1, cooldown: 0.6, radius: 0.4, fly: 3.5,
  },
  spinosaurus: {
    team: 'dinos', label: "Spinosaurus", tag: "Swimmer", cost: 36, desc: "Great sail on its back. Crosses water at full speed.",
    build: () => buildBiped({ scar: true, skin: 0x5a9ab8, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0xc4452e, pat: 'bandes', legH: 1.8, bw: 0.78, bh: 0.85, bl: 1.85, nl: 1.0, neckAng: 0.7, hw: 0.45, hh: 0.45, hl: 1.55, snout: 1.15, tl: 3.4, lw: 1.15, sail: 1.7, teeth: true, armL: 0.95, armW: 0.16, chest: 2.7 }),
    hp: 26, speed: 4.4, range: 3.4, damage: 4, cooldown: 1.5, radius: 2.1, swimmer: true,
  },
  mosasaurus: {
    team: 'dinos', label: "Mosasaurus", tag: "Aquatic", cost: 14, desc: "Never leaves the water: deploy it in the river. Leaps out at targets near the banks.",
    build: () => buildSerpent({ skin: 0x3b6d8f, dark: 0x2a4a6b, belly: 0xf4e8c1, acc: 0x8cc5d6, mark: 0x1a1c2c, s: 1.1 }),
    hp: 38, speed: 8, range: 9, damage: 6, cooldown: 1.4, radius: 2.2, waterOnly: true,
  },
});
Object.assign(DEFS, {
  camion: {
    team: 'hunters', label: "Truck", tag: 'Transport', cost: 14, desc: "Carries up to 5 hunters on foot, shields them and drops them at the front. Unarmed.",
    build: buildCamion, hp: 22, speed: 6.5, range: 0, damage: 0, cooldown: 99, radius: 1.8, support: true, transport: 5,
  },
  helico: {
    team: 'hunters', label: "Helicopter", tag: "Flyer", cost: 38, desc: "Flying machine gun, out of reach of small predators. Must land for 10 s every 40 s to cool down: that's when it's vulnerable.",
    build: buildHelico, hp: 15, speed: 7, range: 14, damage: 1, cooldown: 0.3, ranged: true, keepAway: 5, accuracy: 0.55, radius: 1.6, fly: 5.5, hover: true,
  },
  tourelle: {
    team: 'hunters', label: "Turret", tag: "Defence", cost: 16, desc: "Fixed machine gun behind sandbags. Solid, but going nowhere.",
    build: buildTourelle, hp: 14, speed: 0, range: 19, damage: 1, cooldown: 0.35, ranged: true, keepAway: 0, accuracy: 0.6, radius: 1.0, fixed: true,
  },
  barricade: {
    team: 'hunters', label: 'Barricade', tag: "Defence", cost: 5, desc: "Stakes that block land units. Put them in front of your shooters.",
    build: buildBarricade, hp: 14, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.3, passive: true, wall: true, fixed: true,
  },
  piege: {
    team: 'hunters', label: "Jaw trap", tag: "Trap", cost: 5, desc: "Holds the first land dinosaur that steps on it for 7 s.",
    build: buildPiege, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.4, fixed: true, trap: { r: 1.5, blast: 0, damage: 2, stun: 7 },
  },
  titan: {
    team: 'dinos', label: 'Titan', tag: 'Boss', cost: 100, desc: "Giant predator.", scale: 1.55,
    build: () => buildBiped({ scar: true, skin: 0xc8c8cc, dark: 0x9a9aa2, belly: 0xffffff, acc: 0x8e2c25, mark: 0x8e2c25, eye: 0xc4452e, spikes: true, pat: 'bandes', legH: 2.7, bw: 1.15, bh: 1.2, bl: 2.1, nl: 1.15, nr: 0.72, neckAng: 0.75, hw: 1.15, hh: 1.05, hl: 1.75, tl: 5.0, lw: 1.9, teeth: true, brow: true, claw: true, armL: 0.55, armW: 0.11, chest: 3.2 }), hp: 62, speed: 4.4, range: 5.5, damage: 5, cooldown: 1.3, radius: 3.2, cleave: 4, boss: true,
  },
  char: {
    team: 'hunters', label: "Heavy tank", tag: 'Boss', cost: 100, desc: "Thick armour, explosive cannon.",
    build: buildChar, hp: 115, speed: 3, range: 17, damage: 5, cooldown: 1.5, ranged: true, keepAway: 0, accuracy: 0.8, radius: 3.0, splash: 3, armor: 0.3, boss: true, shotColor: 0xffd24a,
  },
  tente: { team: 'hunters', label: "Tent", cost: 0, desc: "Camp building.", build: buildTente, hp: 22, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.9, passive: true, building: true, fixed: true },
  nid: { team: 'dinos', label: "Nest", cost: 0, desc: "Nest to defend.", build: buildNid, hp: 22, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 1.9, passive: true, building: true, fixed: true },
  convoi: { team: 'hunters', label: "Convoy", cost: 0, desc: "Cart to escort.", build: buildConvoy, hp: 32, speed: 3, range: 0, damage: 0, cooldown: 99, radius: 1.8, passive: true, convoy: true },
  matriarche: {
    team: 'dinos', label: "Matriarch", cost: 0, desc: "Old female to lead to safety.", scale: 1.1,
    build: () => buildQuad({ ridge: true, skin: 0xf2c14e, dark: 0xb8814e, belly: 0xf4e8c1, acc: 0xc4452e, mark: 0x8a5a3a, pat: 'bandes', legH: 1.4, bw: 0.75, bh: 0.8, bl: 1.6, nl: 1.05, nr: 0.27, neckAng: 0.7, neckY: 0.25, hw: 0.45, hh: 0.48, hl: 0.9, tl: 2.5, lw: 0.9, drop: 0.04, duckbill: true, crest: true, chest: 2.3 }),
    hp: 32, speed: 3, range: 0, damage: 0, cooldown: 99, radius: 1.6, passive: true, convoy: true,
  },
  caisse: { team: 'hunters', label: "Supply crate", cost: 0, desc: '', build: buildCaisse, hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.8, passive: true, fixed: true },
});
DEFS.mine.fixed = true;
for (const k in DEFS) DEFS[k].key = k;

const ROSTER = {
  hunters: ['fusilier', 'elite', 'pompe', 'mitrailleur', 'lanceflammes', 'roquettes', 'tranq', 'medecin', 'jeep', 'camion', 'helico', 'tourelle', 'barricade', 'mine', 'piege'],
  dinos: ['compy', 'oviraptor', 'gallimimus', 'microraptor', 'raptor', 'deinonychus', 'pteranodon', 'dilophosaurus', 'pachycephalosaurus', 'iguanodon', 'parasaurolophus', 'triceratops', 'stegosaurus', 'ankylosaurus', 'quetzalcoatlus', 'allosaurus', 'spinosaurus', 'mosasaurus', 'brachiosaurus', 'trex'],
};
const HUNTER_WEIGHT = { fusilier: 1.6, pompe: 1.4, elite: 0.7, mitrailleur: 0.7, lanceflammes: 0.7, roquettes: 0.5, tranq: 0.3, medecin: 0.15, jeep: 0.45, camion: 0.06, helico: 0.2, tourelle: 0.2, barricade: 0.12, mine: 0.15, piege: 0.12 };
const FACTION = { hunters: "HUNTERS", dinos: "DINOSAURS" };
const PREDATORS = new Set(['trex', 'allosaurus', 'spinosaurus', 'titan', 'deinonychus', 'raptor']);
const PREY = new Set(['gallimimus', 'parasaurolophus', 'iguanodon', 'triceratops', 'stegosaurus', 'pachycephalosaurus', 'oviraptor', 'compy', 'matriarche']);
const PACKERS = new Set(['raptor', 'deinonychus', 'compy', 'gallimimus', 'oviraptor']);
const ARMORLESS_FOOT = u => u.def.team === 'hunters' && u.def.radius <= 0.5 && !u.def.fixed;

// ================= Capacités déclenchées =================
// kind 'zone' : on désigne un point au sol. kind 'soi' : effet immédiat autour de l'unité.
const ABIL = {
  grenade: { label: 'Grenade', cd: 34, kind: 'zone', range: 11, r: 2.8, desc: "Blast of 2 damage in a 3 m radius." },
  precision: { label: "Aimed shot", cd: 22, kind: 'zone', range: 34, r: 0, desc: "A shot that never misses, double damage." },
  suppression: { label: 'Suppression', cd: 22, kind: 'zone', range: 16, r: 4, desc: "Slows and scares an area for 4 s." },
  murfeu: { label: "Wall of fire", cd: 26, kind: 'zone', range: 8, r: 2, desc: "Sets the ground ablaze. Mind the wind." },
  trousse: { label: "Med kit", cd: 24, kind: 'soi', r: 7, desc: "Gives 2 HP to nearby hunters." },
  transport: { label: "Board", cd: 3, kind: 'soi', r: 7, desc: "Loads or unloads hunters on foot." },
  largage: { label: "Bomb", cd: 28, kind: 'zone', range: 12, r: 3.2, desc: "Drops a bomb, 5 damage." },
  charge: { label: 'Charge', cd: 22, kind: 'zone', range: 18, r: 0, desc: "Runs in a straight line, knocks over everything in its way." },
  bond: { label: "Leap", cd: 16, kind: 'zone', range: 9, r: 0, desc: "Jumps on a target." },
  rugissement: { label: "Roar", cd: 28, kind: 'soi', r: 13, desc: "Scares every nearby enemy." },
  ralliement: { label: "Call", cd: 26, kind: 'soi', r: 14, desc: "Gives nearby allies their courage back." },
  carapace: { label: "Shell", cd: 24, kind: 'soi', r: 0, desc: "Almost invulnerable for 5 s." },
  pietinement: { label: "Stomp", cd: 24, kind: 'soi', r: 6, desc: "Shakes the ground: damage and stun around it." },
};
Object.entries({ fusilier: 'grenade', elite: 'precision', mitrailleur: 'suppression', lanceflammes: 'murfeu', medecin: 'trousse', camion: 'transport', helico: 'largage', triceratops: 'charge', pachycephalosaurus: 'charge', titan: 'rugissement', trex: 'rugissement', allosaurus: 'charge', raptor: 'bond', deinonychus: 'bond', parasaurolophus: 'ralliement', ankylosaurus: 'carapace', brachiosaurus: 'pietinement' }).forEach(([k, a]) => { DEFS[k].abil = a; });
// Coûts corrigés d'après tests/valeur.js (régression sur 1800 batailles aléatoires).
Object.entries({ fusilier: 10, elite: 20, pompe: 11, mitrailleur: 18, lanceflammes: 14, roquettes: 21, tranq: 13, medecin: 9, jeep: 26, camion: 8, helico: 46, tourelle: 22, barricade: 3, mine: 6, piege: 4,
  triceratops: 25, allosaurus: 35, pachycephalosaurus: 20, mosasaurus: 16, gallimimus: 7, pteranodon: 11, iguanodon: 15, microraptor: 7, parasaurolophus: 13, stegosaurus: 21, compy: 5, spinosaurus: 33, ankylosaurus: 29, raptor: 12, deinonychus: 14, brachiosaurus: 28, trex: 42, quetzalcoatlus: 26 }).forEach(([k, c]) => { DEFS[k].cost = c; });
