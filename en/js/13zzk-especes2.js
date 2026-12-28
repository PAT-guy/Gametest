// ================= Encore six espèces en chasse : sens, caractère, voix, attaques, fiches, territoires et trois contrats =================
Object.assign(TEMPER, { protoceratops: 'garde', kentrosaurus: 'garde', amargasaurus: 'garde', cryolophosaurus: 'chasse', deinocheirus: 'garde', giganotosaurus: 'chasse' });
Object.assign(SENS, { protoceratops: [0.8, 1, 1.1], kentrosaurus: [0.8, 0.9, 1.1], amargasaurus: [1.1, 0.7, 0.7], cryolophosaurus: [1.2, 1, 1.1], deinocheirus: [0.8, 0.9, 1], giganotosaurus: [0.9, 1, 1.5] });
Object.assign(VCHARGE, { amargasaurus: 4.2, deinocheirus: 4.8, kentrosaurus: 4 });
Object.assign(ECH, { protoceratops: 0.8, kentrosaurus: 0.95, amargasaurus: 1.2, cryolophosaurus: 0.95, deinocheirus: 1.12, giganotosaurus: 1.22 });
Object.assign(LONGUEUR, { protoceratops: 2, kentrosaurus: 4.5, amargasaurus: 10, cryolophosaurus: 6.5, deinocheirus: 11, giganotosaurus: 12.5 });
Object.assign(DIMO, {
  protoceratops: { m: 1, f: 0.92, v: 0.12, t: "Taller frill in males. Studied on dozens of skulls, still argued about." }, kentrosaurus: { m: 1, f: 0.94, v: 0.11, t: "Two shapes of thigh bone are known. Male and female, maybe." },
  amargasaurus: { m: 1, f: 0.94, v: 0.11, t: "One skeleton only. Guesswork, politely put." }, cryolophosaurus: { m: 1, f: 0.94, v: 0.11, t: "Taller crest in males. Pure guesswork: we only have one." },
  deinocheirus: { m: 1, f: 0.96, v: 0.1, t: "Two partial skeletons and a pair of arms. Nothing to conclude." }, giganotosaurus: { m: 1, f: 1.04, v: 0.12, t: "No idea. The female is slightly bigger here, to be safe." },
});
Object.assign(POINT_FAIBLE, {
  protoceratops: "Behind the frill, on the flank. Small target: get closer.", kentrosaurus: "The flank, ahead of the big spike. Never come at it from the tail.", amargasaurus: "Low on the chest. The neck spines stop the bullet.",
  cryolophosaurus: "Behind the shoulder, or the skull under the crest. The crest protects nothing.", deinocheirus: "The chest, under the hump, with a heavy calibre. Those arms reach far.", giganotosaurus: "The heart, behind the arm. Head on, all you see is mouth: wait.",
});
Object.assign(VUE, {
  protoceratops: "Protoceratops! The sheep of the Cretaceous. Found in Mongolia with a velociraptor hanging off its arm. Neither one let go.", kentrosaurus: "Kentrosaurus! Spikes everywhere. Even its mother waves from a distance.", amargasaurus: "Amargasaurus! Look at those spines. Sail or no sail, we're still fighting about it. Bwarhh!",
  cryolophosaurus: "Cryolophosaurus! Its discoverers nicknamed it Elvis. It lived in Antarctica, so it couldn't leave the building either.", deinocheirus: "Deinocheirus! For fifty years all we had was the arms. The rest is worse than anything we imagined.", giganotosaurus: "Giganotosaurus! Found by an amateur, a car mechanic. Longer than T. rex, and it wants that known.",
});
Object.assign(BESTIAIRE, {
  protoceratops: ["About 2 m. Powerful beak, short frill, no horn. Whole clutches have been found huddled together.", "They die as a family. That's more than most of us will manage."], kentrosaurus: ["About 4.5 m. Plates along the front of the back, long spikes on hips, tail and shoulders.", "It is covered in spikes and wonders why it's single."],
  amargasaurus: ["About 10 m. An Argentinian sauropod with two rows of spines down its neck.", "You can't put a scarf on it. The geologists tried, for science, on the lab budget."], cryolophosaurus: ["About 6.5 m. A crest set crosswise on the skull. Found in the Transantarctic Mountains.", "A rocker's quiff and arms too short to fix it. It's not coping."],
  deinocheirus: ["About 11 m, with 2.4 m arms. Ate plants and fish, with stones in its stomach to grind them.", "Its skull and feet were stolen and sold to a collector. They came back. It never noticed."], giganotosaurus: ["About 12.5 m. A carcharodontosaur from Argentina, with blade teeth.", "Everyone calls it “the big T. rex”. That's how you make a killer."],
});
Object.assign(EPITAPHES, {
  protoceratops: [['jonah', "Beaten by a sheep. Larry would like to meet whoever did it."], ['guylain', "It weighed eighty kilos. So did you, once."]], kentrosaurus: [['adrien', "Skewered. All that was missing was the onions."]],
  amargasaurus: [['damien', "It went over you with a fine-tooth comb. Slurp."]], cryolophosaurus: [['pib', "Killed by Elvis. You have left the building."]],
  deinocheirus: [['vauquelin', "It took you in its arms. First time anyone had in a long while."]], giganotosaurus: [['guylain', "Don't say T. rex. It's touchy. Well, too late."]],
});
Object.assign(ATTAQUES, {
  protoceratops: [{ n: 'happe', arme: 0.4, loin: 0.2, arc: 0.4, k: 0.8, effet: 'sang' }], kentrosaurus: [{ n: 'queue', arme: 0.65, loin: 1.2, arc: -1, k: 1.1, effet: 'sang' }],
  amargasaurus: [{ n: 'queue', arme: 0.85, loin: 1.8, arc: -1, k: 1.1, effet: 'terre' }], cryolophosaurus: [{ n: 'happe', arme: 0.5, loin: 0.5, arc: 0.45, k: 0.8 }, { n: 'griffe', arme: 0.5, loin: 0.3, arc: 0.1, k: 0.8, effet: 'sang' }],
  deinocheirus: [{ n: 'griffe', arme: 0.8, loin: 1.4, arc: -0.1, k: 1.1, effet: 'sang' }], giganotosaurus: [{ n: 'happe', arme: 0.65, loin: 1, arc: 0.4, k: 1.1, effet: 'sang' }, { n: 'tete', arme: 0.6, loin: 0.6, arc: 0.2, k: 0.8, effet: 'terre' }],
});
for (const t of ['cryolophosaurus', 'giganotosaurus']) PRED.add(t); PETITS.add('protoceratops'); PETITS.add('amargasaurus'); RIVAUX.push('kentrosaurus', 'deinocheirus', 'giganotosaurus');
Object.assign(FORCE_DB, { protoceratops: -20, kentrosaurus: -18, amargasaurus: -17, cryolophosaurus: -18, deinocheirus: -17, giganotosaurus: -16 });
const VOIX_NEUVES_2 = {
  protoceratops: { f: 260, n: 3, d: 0.18, o: 'square', F: [700, 1900], am: 30, br: 0.5, gl: 1.15 }, kentrosaurus: { f: 138, n: 2, d: 0.36, o: 'sawtooth', F: [420, 1050], am: 18, br: 0.9, gl: 0.82 }, amargasaurus: { f: 78, n: 1, d: 1.5, o: 'sawtooth', F: [230, 560], am: 6, br: 0.3, gl: 1.12, sub: true },
  cryolophosaurus: { f: 160, n: 3, d: 0.3, o: 'sawtooth', F: [520, 1500], am: 40, br: 0.6, gl: 0.9 }, deinocheirus: { f: 96, n: 2, d: 0.7, o: 'square', F: [300, 760], am: 9, br: 0.4, gl: 1.25 }, giganotosaurus: { f: 58, n: 1, d: 1.4, o: 'sawtooth', F: [260, 720], am: 27, br: 0.9, gl: 0.62, sub: true },
};
Object.assign(VOIX, VOIX_NEUVES_2); for (const k in VOIX_NEUVES_2) for (const e in EMOTIONS) { SND['vx_' + k + '_' + e] = (t, v) => gorge(t, v, VOIX[k], EMOTIONS[e]); BRUITS['vx_' + k + '_' + e] = EMOTIONS[e].nom; }
/*MESURE*/ Object.assign(MESURE, {vx_protoceratops_menace:-8.5,vx_protoceratops_rugit:-15.9,vx_protoceratops_alarme:-5.9,vx_protoceratops_appel:-15.7,vx_protoceratops_mal:-6.4,vx_protoceratops_mort:-12,vx_kentrosaurus_menace:-14.7,vx_kentrosaurus_rugit:-10.8,vx_kentrosaurus_alarme:-12.7,vx_kentrosaurus_appel:-16.3,vx_kentrosaurus_mal:-11.9,vx_kentrosaurus_mort:-12.1,vx_amargasaurus_menace:-11.9,vx_amargasaurus_rugit:-9.3,vx_amargasaurus_alarme:-7.3,vx_amargasaurus_appel:-12,vx_amargasaurus_mal:-10.8,vx_amargasaurus_mort:-7.1,vx_cryolophosaurus_menace:-14.7,vx_cryolophosaurus_rugit:-12.7,vx_cryolophosaurus_alarme:-14.8,vx_cryolophosaurus_appel:-17.5,vx_cryolophosaurus_mal:-14,vx_cryolophosaurus_mort:-14,vx_deinocheirus_menace:-8.1,vx_deinocheirus_rugit:-15.5,vx_deinocheirus_alarme:-5,vx_deinocheirus_appel:-12.4,vx_deinocheirus_mal:-12.9,vx_deinocheirus_mort:-5.2,vx_giganotosaurus_menace:-15.3,vx_giganotosaurus_rugit:-13.6,vx_giganotosaurus_alarme:-13.4,vx_giganotosaurus_appel:-18.4,vx_giganotosaurus_mal:-14.3,vx_giganotosaurus_mort:-15});
// ---- Chaque territoire a les siennes ----
for (const [m, L] of Object.entries({ vallee: { protoceratops: 3, cryolophosaurus: 1, kentrosaurus: 1 }, marais: { deinocheirus: 1, amargasaurus: 1 }, meandres: { amargasaurus: 2, protoceratops: 2 }, badlands: { protoceratops: 3, giganotosaurus: 1 }, canyon: { cryolophosaurus: 1, kentrosaurus: 2 }, volcan: { giganotosaurus: 1, kentrosaurus: 2 }, cote: { deinocheirus: 1, protoceratops: 2 } })) EXTRA[m] = Object.assign(EXTRA[m] || {}, L);
Object.assign(CONTRATS, {
  elvis: { nom: "Elvis is not dead", risque: "Dangerous", desc: "A cryolophosaurus has been practising its singing under Adrien's window for four nights. Adrien wants it to stop. So, apparently, does the cryolophosaurus.", cible: { cryolophosaurus: 1 }, faune: { protoceratops: 3, gallimimus: 2, kentrosaurus: 1 } },
  moutons: { nom: "Counting sheep", risque: "Tense", desc: "Three protoceratops are wrecking the seedlings. They're sheep-sized. Larry wishes to state he has no connection with them.", cible: { protoceratops: 3 }, faune: { gallimimus: 2, oviraptor: 2, kentrosaurus: 1 } },
  second: { nom: "Forever runner-up", risque: "Deadly", desc: "A giganotosaurus. Don't say T. rex in front of it. Take your biggest calibre and say goodbye to someone.", cible: { giganotosaurus: 1 }, faune: { iguanodon: 2, amargasaurus: 1, gallimimus: 3 } },
});
Object.assign(SEUIL, { elvis: 4, moutons: 3, second: 6 });
