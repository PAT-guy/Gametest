// ================= Encore six espèces en chasse : sens, caractère, voix, attaques, fiches, territoires et trois contrats =================
Object.assign(TEMPER, { protoceratops: 'garde', kentrosaurus: 'garde', amargasaurus: 'garde', cryolophosaurus: 'chasse', deinocheirus: 'garde', giganotosaurus: 'chasse' });
Object.assign(SENS, { protoceratops: [0.8, 1, 1.1], kentrosaurus: [0.8, 0.9, 1.1], amargasaurus: [1.1, 0.7, 0.7], cryolophosaurus: [1.2, 1, 1.1], deinocheirus: [0.8, 0.9, 1], giganotosaurus: [0.9, 1, 1.5] });
Object.assign(VCHARGE, { amargasaurus: 4.2, deinocheirus: 4.8, kentrosaurus: 4 });
Object.assign(ECH, { protoceratops: 0.8, kentrosaurus: 0.95, amargasaurus: 1.2, cryolophosaurus: 0.95, deinocheirus: 1.12, giganotosaurus: 1.22 });
Object.assign(LONGUEUR, { protoceratops: 2, kentrosaurus: 4.5, amargasaurus: 10, cryolophosaurus: 6.5, deinocheirus: 11, giganotosaurus: 12.5 });
Object.assign(DIMO, {
  protoceratops: { m: 1, f: 0.92, v: 0.12, t: 'Collerette plus haute chez le mâle. Étudié sur des dizaines de crânes, toujours discuté.' }, kentrosaurus: { m: 1, f: 0.94, v: 0.11, t: 'Deux formes de fémur connues. Mâle et femelle, peut-être.' },
  amargasaurus: { m: 1, f: 0.94, v: 0.11, t: 'Un seul squelette. Supposé, et poliment.' }, cryolophosaurus: { m: 1, f: 0.94, v: 0.11, t: 'Crête plus haute chez le mâle. Pure supposition : on n\'en a qu\'un.' },
  deinocheirus: { m: 1, f: 0.96, v: 0.1, t: 'Deux squelettes partiels et une paire de bras. Rien à conclure.' }, giganotosaurus: { m: 1, f: 1.04, v: 0.12, t: 'Aucune idée. La femelle est un peu plus grosse ici, par prudence.' },
});
Object.assign(POINT_FAIBLE, {
  protoceratops: 'Derrière la collerette, sur le flanc. La cible est petite : approche.', kentrosaurus: 'Le flanc, en avant de la grande pointe. Ne le prends jamais par la queue.', amargasaurus: 'Le bas de la poitrine. Les épines de la nuque arrêtent la balle.',
  cryolophosaurus: 'Derrière l\'épaule, ou le crâne sous la crête. La crête ne protège rien.', deinocheirus: 'La poitrine, sous la bosse, avec du calibre. Les bras couvrent loin.', giganotosaurus: 'Le cœur, derrière le bras. De face, tu ne vois que la bouche : attends.',
});
Object.assign(VUE, {
  protoceratops: 'Protocératops ! Le mouton du Crétacé. Trouvé en Mongolie avec un vélociraptor accroché au bras. Aucun des deux n\'a lâché.', kentrosaurus: 'Kentrosaure ! Des pointes partout. Même sa mère le salue de loin.', amargasaurus: 'Amargasaure ! Regarde-moi ces épines. Voile ou pas voile, on se dispute encore. Bwarhh !',
  cryolophosaurus: 'Cryolophosaure ! Les découvreurs l\'ont surnommé Elvis. Il vivait en Antarctique, il n\'a pas pu ressortir non plus.', deinocheirus: 'Deinocheirus ! Pendant cinquante ans on n\'a eu que les bras. Le reste est pire que tout ce qu\'on imaginait.', giganotosaurus: 'Giganotosaure ! Découvert par un mécanicien amateur. Plus long que le T-Rex, et il tient à ce que ça se sache.',
});
Object.assign(BESTIAIRE, {
  protoceratops: ['Environ 2 m. Bec puissant, collerette courte, pas de corne. On en a trouvé des nichées entières serrées les unes contre les autres.', 'Ils meurent en famille. C\'est plus que ce que feront la plupart d\'entre nous.'], kentrosaurus: ['Environ 4,5 m. Plaques sur l\'avant du dos, longues pointes sur la croupe, la queue et les épaules.', 'Il a des piquants partout et il s\'étonne d\'être célibataire.'],
  amargasaurus: ['Environ 10 m. Sauropode d\'Argentine avec deux rangs d\'épines sur le cou.', 'Impossible de lui mettre une écharpe. Les géologues ont essayé, pour la science, avec le budget du laboratoire.'], cryolophosaurus: ['Environ 6,5 m. Une crête en travers du crâne. Trouvé dans les monts Transantarctiques.', 'Une banane de rocker et des bras trop courts pour se recoiffer. Il vit mal.'],
  deinocheirus: ['Environ 11 m, bras de 2,4 m. Mangeait des plantes et des poissons, avec des pierres dans l\'estomac pour broyer.', 'On a volé son crâne et ses pieds pour les vendre à un collectionneur. Ils sont revenus. Lui n\'a rien remarqué.'], giganotosaurus: ['Environ 12,5 m. Carcharodontosaure d\'Argentine, dents en lames.', 'Tout le monde l\'appelle « le gros T-Rex ». C\'est comme ça qu\'on fabrique un tueur.'],
});
Object.assign(EPITAPHES, {
  protoceratops: [['jonah', 'Battu par un mouton. Larry demande à rencontrer le responsable.'], ['guylain', 'Il faisait quatre-vingts kilos. Toi aussi, avant.']], kentrosaurus: [['adrien', 'Embroché. Il ne restait qu\'à mettre les oignons.']],
  amargasaurus: [['damien', 'Il t\'a passé au peigne fin. Slurp.']], cryolophosaurus: [['pib', 'Tué par Elvis. Tu as quitté le bâtiment.']],
  deinocheirus: [['vauquelin', 'Il t\'a pris dans ses bras. C\'est la première fois que quelqu\'un le faisait depuis longtemps.']], giganotosaurus: [['guylain', 'Ne dis pas T-Rex. Il est susceptible. Enfin, trop tard.']],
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
  elvis: { nom: 'Elvis n\'est pas mort', risque: 'Dangereux', desc: 'Un cryolophosaure s\'entraîne à chanter sous la fenêtre d\'Adrien depuis quatre nuits. Adrien veut que ça cesse. Le cryolophosaure aussi, visiblement.', cible: { cryolophosaurus: 1 }, faune: { protoceratops: 3, gallimimus: 2, kentrosaurus: 1 } },
  moutons: { nom: 'Compter les moutons', risque: 'Tendu', desc: 'Trois protocératops ravagent les semis. Ils font la taille d\'un mouton. Larry tient à préciser qu\'il n\'a aucun lien avec eux.', cible: { protoceratops: 3 }, faune: { gallimimus: 2, oviraptor: 2, kentrosaurus: 1 } },
  second: { nom: 'L\'éternel second', risque: 'Mortel', desc: 'Un giganotosaure. Ne prononce pas le mot T-Rex devant lui. Prends ton plus gros calibre et dis adieu à quelqu\'un.', cible: { giganotosaurus: 1 }, faune: { iguanodon: 2, amargasaurus: 1, gallimimus: 3 } },
});
Object.assign(SEUIL, { elvis: 4, moutons: 3, second: 6 });
