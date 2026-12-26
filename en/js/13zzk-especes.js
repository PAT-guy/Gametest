// ================= Six espèces de plus en chasse : sens, caractère, voix, attaques, fiches, territoires et trois contrats =================
Object.assign(TEMPER, { carnotaurus: 'chasse', baryonyx: 'chasse', therizinosaurus: 'garde', styracosaurus: 'garde', diplodocus: 'garde', dimetrodon: 'garde' });
Object.assign(SENS, { carnotaurus: [1.2, 0.9, 1.4], baryonyx: [0.9, 1, 1.3], therizinosaurus: [1.1, 0.9, 0.8], styracosaurus: [0.8, 1, 1.2], diplodocus: [1.1, 0.6, 0.6], dimetrodon: [0.9, 0.5, 1] });
Object.assign(VCHARGE, { diplodocus: 3.8, therizinosaurus: 5, dimetrodon: 5 });
Object.assign(ECH, { carnotaurus: 0.92, baryonyx: 0.98, therizinosaurus: 1.15, styracosaurus: 0.95, diplodocus: 1.45, dimetrodon: 0.72 });
Object.assign(LONGUEUR, { carnotaurus: 8, baryonyx: 9, therizinosaurus: 9.5, styracosaurus: 5.5, diplodocus: 26, dimetrodon: 3 });
Object.assign(DIMO, {
  carnotaurus: { m: 1, f: 0.96, v: 0.1, t: "Only one skeleton known: nobody has a clue. Here, the male has longer horns." }, baryonyx: { m: 1, f: 0.95, v: 0.11, t: "Nothing known. Assumed." },
  therizinosaurus: { m: 1, f: 0.95, v: 0.1, t: "We only have the arms and bits of leg. Sex will have to wait." }, styracosaurus: { m: 1, f: 0.92, v: 0.12, t: "Longer spikes in males. Assumed: they vary a lot from skull to skull." },
  diplodocus: { m: 1, f: 0.97, v: 0.14, t: "No known difference." }, dimetrodon: { m: 1, f: 0.86, v: 0.12, t: "Taller sail in males. Proposed long ago, never proven." },
});
Object.assign(POINT_FAIBLE, {
  carnotaurus: "Behind the shoulder, as it goes past. It turns badly: dodge, then shoot.", baryonyx: "Behind the shoulder. The snout is long and mostly empty.", therizinosaurus: "The belly is huge, the heart sits above it. Stay out of reach of the claws.",
  styracosaurus: "The flank, behind the shoulder. From the front, it is all bone or spike.", diplodocus: "Low in the chest, with a big calibre. Never stand behind it.", dimetrodon: "Below the sail, behind the shoulder. The sail bleeds and does not kill.",
});
Object.assign(VUE, {
  carnotaurus: "Carnotaurus! Bull's horns and arms even shorter than a T-Rex's. Even the T-Rex laughs.", baryonyx: "Baryonyx! Found by a plumber in an English quarry. A plumber who actually showed up, imagine that.", therizinosaurus: "Therizinosaurus! Fifty-centimetre claws, and they're for leaves. In theory.",
  styracosaurus: "Styracosaurus! A triceratops that spent its whole budget on the frill.", diplodocus: "Diplodocus! The head is here. The tail arrives tomorrow.", dimetrodon: "Oh no. NO. That is a dimetrodon. It is NOT a dinosaur. It is closer to you than to a T-Rex. Bwarhh!",
});
Object.assign(BESTIAIRE, {
  carnotaurus: ["About 8 m. Two horns above the eyes, tiny arms. Impressions of its skin were found, covered in bumps.", "It runs very fast, straight ahead, and cannot turn. It used to be a project manager."], baryonyx: ["About 9 m. A 31 cm thumb claw. Fish scales were still in its belly.", "It spends its days by the water and says it is working. Paulin asked where to apply."],
  therizinosaurus: ["About 9.5 m. Claws over 50 cm long. When first found, it was taken for some kind of giant turtle.", "A metre of knives at the end of each arm, and it eats salad. Jonah calls it a waste of equipment."], styracosaurus: ["About 5.5 m. A long horn on the nose, six big spikes along the frill.", "Impossible to kiss on the cheek. It has been married three times."],
  diplodocus: ["Up to 26 m, more than half of it tail. Pencil-like teeth, only at the front of the mouth.", "Step on its tail on Monday, it screams on Wednesday. The pensions office works the same way."], dimetrodon: ["About 3 m. Not a dinosaur: a distant cousin of mammals, gone tens of millions of years before the first of them.", "Every toy shop files it under dinosaurs. Security walked me out of the one at the retail park. Twice."],
});
Object.assign(EPITAPHES, {
  carnotaurus: [['guylain', "It was going straight. All you had to do was be elsewhere."], ['adrien', "Gored by an animal with no arms. I wrote “unclear circumstances”."]], therizinosaurus: [['jonah', "Sliced. Through the thick. I couldn't have done better."], ['damien', "Clean cut, no dribble. Well, apart from mine. Slurp."]],
  baryonyx: [['pib', "It took you for a trout. A small one."]], styracosaurus: [['adrien', "Six holes. I bill by the hole, the family has been told."]], diplodocus: [['vauquelin', "Killed by the tail of an animal whose head had not been informed."]], dimetrodon: [['guylain', "Killed by a dimetrodon. It's not even a dinosaur. I can't do anything with this death."]],
});
Object.assign(ATTAQUES, {
  carnotaurus: [{ n: 'happe', arme: 0.5, loin: 0.5, arc: 0.45, k: 0.8 }, { n: 'tete', arme: 0.55, loin: 0.4, arc: 0.2, k: 0.7, effet: 'terre' }], baryonyx: [{ n: 'happe', arme: 0.55, loin: 0.7, arc: 0.5, k: 0.8 }, { n: 'griffe', arme: 0.55, loin: 0.4, arc: 0.1, k: 0.9, effet: 'sang' }],
  therizinosaurus: [{ n: 'griffe', arme: 0.75, loin: 1.1, arc: -0.1, k: 1.2, effet: 'sang' }], styracosaurus: [{ n: 'tete', arme: 0.6, loin: 0.4, arc: 0.3, k: 1, effet: 'sang' }],
  diplodocus: [{ n: 'queue', arme: 0.9, loin: 2.6, arc: -1, k: 1.2, effet: 'terre' }], dimetrodon: [{ n: 'happe', arme: 0.45, loin: 0.2, arc: 0.4, k: 0.9, effet: 'sang' }],
});
for (const t of ['carnotaurus', 'baryonyx']) PRED.add(t); PETITS.add('styracosaurus'); PETITS.add('diplodocus'); RIVAUX.push('styracosaurus', 'therizinosaurus', 'carnotaurus');
Object.assign(FORCE_DB, { carnotaurus: -17, baryonyx: -18, therizinosaurus: -18, styracosaurus: -18, diplodocus: -17, dimetrodon: -23 });
const VOIX_NEUVES = {
  carnotaurus: { f: 118, n: 1, d: 0.7, o: 'sawtooth', F: [420, 1250], am: 34, br: 0.7, gl: 0.7 }, baryonyx: { f: 82, n: 2, d: 0.5, o: 'sawtooth', F: [360, 980], am: 24, br: 0.8, gl: 0.85 }, therizinosaurus: { f: 150, n: 2, d: 0.42, o: 'square', F: [480, 1150], am: 14, br: 0.35, gl: 1.2 },
  styracosaurus: { f: 122, n: 2, d: 0.4, o: 'sawtooth', F: [380, 1000], am: 22, br: 0.8, gl: 0.84 }, diplodocus: { f: 64, n: 1, d: 2.1, o: 'sawtooth', F: [190, 470], am: 4, br: 0.25, gl: 0.88, sub: true }, dimetrodon: { f: 175, n: 2, d: 0.3, o: 'sawtooth', F: [600, 1600], am: 0, br: 1.4, gl: 0.8 },
};
Object.assign(VOIX, VOIX_NEUVES); for (const k in VOIX_NEUVES) for (const e in EMOTIONS) { SND['vx_' + k + '_' + e] = (t, v) => gorge(t, v, VOIX[k], EMOTIONS[e]); BRUITS['vx_' + k + '_' + e] = EMOTIONS[e].nom; }
Object.assign(MESURE, { vx_baryonyx_alarme: -14.2, vx_baryonyx_appel: -18.2, vx_baryonyx_mal: -18.3, vx_baryonyx_menace: -16.5, vx_baryonyx_mort: -15.2, vx_baryonyx_rugit: -16.1, vx_carnotaurus_alarme: -13.4, vx_carnotaurus_appel: -16.6, vx_carnotaurus_mal: -12.7, vx_carnotaurus_menace: -15.3, vx_carnotaurus_mort: -12.8, vx_carnotaurus_rugit: -12.5, vx_dimetrodon_alarme: -16.3, vx_dimetrodon_appel: -18.9, vx_dimetrodon_mal: -15.3, vx_dimetrodon_menace: -15.8, vx_dimetrodon_mort: -14.6, vx_dimetrodon_rugit: -13.4, vx_diplodocus_alarme: -7.8, vx_diplodocus_appel: -12, vx_diplodocus_mal: -10.8, vx_diplodocus_menace: -11.6, vx_diplodocus_mort: -6.5, vx_diplodocus_rugit: -7.1, vx_styracosaurus_alarme: -14.6, vx_styracosaurus_appel: -15.7, vx_styracosaurus_mal: -11.7, vx_styracosaurus_menace: -15.5, vx_styracosaurus_mort: -13.5, vx_styracosaurus_rugit: -12.5, vx_therizinosaurus_alarme: -8.1, vx_therizinosaurus_appel: -13.8, vx_therizinosaurus_mal: -10.5, vx_therizinosaurus_menace: -9.1, vx_therizinosaurus_mort: -6.2, vx_therizinosaurus_rugit: -17.4 }); // niveaux mesurés, comme dans 13zr
// ---- Chaque territoire a les siennes ----
for (const [m, L] of Object.entries({ vallee: { styracosaurus: 3, diplodocus: 1 }, marais: { baryonyx: 1, therizinosaurus: 1 }, meandres: { baryonyx: 1, diplodocus: 2, microraptor: 2, pteranodon: 2 }, badlands: { carnotaurus: 1, styracosaurus: 3, pteranodon: 2 }, canyon: { therizinosaurus: 1, dimetrodon: 2 }, volcan: { carnotaurus: 1, dimetrodon: 3 }, cote: { baryonyx: 1, diplodocus: 1 } })) EXTRA[m] = Object.assign(EXTRA[m] || {}, L);
Object.assign(CONTRATS, {
  permien: { nom: "Catalogue error", risque: "Tense", desc: "Three dimetrodons. They are not dinosaurs and Guylain wants people to know. Slow, stubborn, and they bite if you step on them.", cible: { dimetrodon: 3 }, faune: { gallimimus: 2, oviraptor: 2, compy: 3 } },
  taureau: { nom: "The bull", risque: "Dangerous", desc: "One carnotaurus. It charges faster than you run, but turns badly. Let it go past, then shoot.", cible: { carnotaurus: 1 }, faune: { gallimimus: 3, styracosaurus: 2, iguanodon: 1 } },
  faucheur: { nom: "The gardener", risque: "Dangerous", desc: "A therizinosaurus has moved into Adrien's vegetable patch. It has already trimmed the hedge, the well and the employee.", cible: { therizinosaurus: 1 }, faune: { parasaurolophus: 2, gallimimus: 2, dilophosaurus: 1 } },
});
Object.assign(SEUIL, { permien: 3, taureau: 4, faucheur: 5 });
