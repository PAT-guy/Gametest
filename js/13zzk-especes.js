// ================= Six espèces de plus en chasse : sens, caractère, voix, attaques, fiches, territoires et trois contrats =================
Object.assign(TEMPER, { carnotaurus: 'chasse', baryonyx: 'chasse', therizinosaurus: 'garde', styracosaurus: 'garde', diplodocus: 'garde', dimetrodon: 'garde' });
Object.assign(SENS, { carnotaurus: [1.2, 0.9, 1.4], baryonyx: [0.9, 1, 1.3], therizinosaurus: [1.1, 0.9, 0.8], styracosaurus: [0.8, 1, 1.2], diplodocus: [1.1, 0.6, 0.6], dimetrodon: [0.9, 0.5, 1] });
Object.assign(VCHARGE, { diplodocus: 3.8, therizinosaurus: 5, dimetrodon: 5 });
Object.assign(ECH, { carnotaurus: 0.92, baryonyx: 0.98, therizinosaurus: 1.15, styracosaurus: 0.95, diplodocus: 1.45, dimetrodon: 0.72 });
Object.assign(LONGUEUR, { carnotaurus: 8, baryonyx: 9, therizinosaurus: 9.5, styracosaurus: 5.5, diplodocus: 26, dimetrodon: 3 });
Object.assign(DIMO, {
  carnotaurus: { m: 1, f: 0.96, v: 0.1, t: 'Un seul squelette connu : personne n\'en sait rien. Ici, le mâle a les cornes plus longues.' }, baryonyx: { m: 1, f: 0.95, v: 0.11, t: 'Rien de connu. Supposé.' },
  therizinosaurus: { m: 1, f: 0.95, v: 0.1, t: 'On ne connaît que les bras et des bouts de pattes. Le sexe attendra.' }, styracosaurus: { m: 1, f: 0.92, v: 0.12, t: 'Pointes plus longues chez le mâle. Supposé : elles varient beaucoup d\'un crâne à l\'autre.' },
  diplodocus: { m: 1, f: 0.97, v: 0.14, t: 'Aucune différence connue.' }, dimetrodon: { m: 1, f: 0.86, v: 0.12, t: 'Voile plus haute chez le mâle. Proposé il y a longtemps, jamais prouvé.' },
});
Object.assign(POINT_FAIBLE, {
  carnotaurus: 'Derrière l\'épaule, quand il passe. Il tourne mal : esquive, puis tire.', baryonyx: 'Derrière l\'épaule. Le museau est long et presque vide.', therizinosaurus: 'La panse est énorme, le cœur est au-dessus. Reste hors de portée des griffes.',
  styracosaurus: 'Le flanc, derrière l\'épaule. De face, tout est os ou pointe.', diplodocus: 'Le bas de la poitrine, avec du calibre. Ne reste jamais derrière lui.', dimetrodon: 'Sous la voile, derrière l\'épaule. La voile saigne et ne tue pas.',
});
Object.assign(VUE, {
  carnotaurus: 'Carnotaure ! Des cornes de taureau et des bras encore plus courts que ceux du T-Rex. Même lui se moque.', baryonyx: 'Baryonyx ! Trouvé par un plombier dans une carrière anglaise. Un plombier qui se déplace, tu te rends compte.', therizinosaurus: 'Thérizinosaure ! Des griffes de cinquante centimètres, et c\'est pour les feuilles. En principe.',
  styracosaurus: 'Styracosaure ! Un tricératops qui a mis tout son budget dans la collerette.', diplodocus: 'Diplodocus ! La tête est ici. La queue arrive demain.', dimetrodon: 'Ah non. NON. Ça, c\'est un dimétrodon. Ce n\'est PAS un dinosaure. Il est plus proche de toi que du T-Rex. Bwarhh !',
});
Object.assign(BESTIAIRE, {
  carnotaurus: ['Environ 8 m. Deux cornes au-dessus des yeux, bras minuscules. On a retrouvé l\'empreinte de sa peau, couverte de bosses.', 'Il court très vite, tout droit, et il ne sait pas tourner. Il a été chef de projet.'], baryonyx: ['Environ 9 m. Griffe du pouce de 31 cm. Des écailles de poisson étaient encore dans son ventre.', 'Il passe ses journées au bord de l\'eau et il dit qu\'il travaille. Paulin a demandé où on postule.'],
  therizinosaurus: ['Environ 9,5 m. Griffes de plus de 50 cm. À sa découverte, on l\'a pris pour une sorte de tortue géante.', 'Un mètre de couteaux au bout de chaque bras, et il mange de la salade. Jonah dit que c\'est du gâchis de matériel.'], styracosaurus: ['Environ 5,5 m. Longue corne sur le nez, six grandes pointes au bord de la collerette.', 'Impossible de lui faire la bise. Il a eu trois mariages.'],
  diplodocus: ['Jusqu\'à 26 m, dont plus de la moitié de queue. Dents en crayon, seulement à l\'avant de la bouche.', 'Si tu lui marches sur la queue le lundi, il crie le mercredi. Le service des pensions fonctionne pareil.'], dimetrodon: ['Environ 3 m. Pas un dinosaure : un cousin lointain des mammifères, disparu des dizaines de millions d\'années avant le premier d\'entre eux.', 'Il est rangé chez les dinosaures dans tous les magasins de jouets. J\'ai été sorti de celui de la zone commerciale par la sécurité. Deux fois.'],
});
Object.assign(EPITAPHES, {
  carnotaurus: [['guylain', 'Il allait tout droit. Il suffisait d\'être ailleurs.'], ['adrien', 'Encorné par un animal sans bras. J\'ai mis « circonstances floues ».']], therizinosaurus: [['jonah', 'Émincé. Dans l\'épaisseur. Je n\'aurais pas fait mieux.'], ['damien', 'Coupe nette, pas de bavure. Enfin, si, la mienne. Slurp.']],
  baryonyx: [['pib', 'Il t\'a pris pour une truite. Une petite.']], styracosaurus: [['adrien', 'Six trous. Je facture au trou, la famille est prévenue.']], diplodocus: [['vauquelin', 'Tué par la queue d\'un animal dont la tête n\'était pas au courant.']], dimetrodon: [['guylain', 'Tué par un dimétrodon. Et ce n\'est même pas un dinosaure. Je ne peux rien faire de cette mort.']],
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
  permien: { nom: 'Erreur de catalogue', risque: 'Tendu', desc: 'Trois dimétrodons. Ce ne sont pas des dinosaures et Guylain veut que ça se sache. Lents, têtus, et mordants si tu marches dessus.', cible: { dimetrodon: 3 }, faune: { gallimimus: 2, oviraptor: 2, compy: 3 } },
  taureau: { nom: 'Le taureau', risque: 'Dangereux', desc: 'Un carnotaure. Il charge plus vite que tu ne cours, mais il tourne mal. Laisse-le passer, puis tire.', cible: { carnotaurus: 1 }, faune: { gallimimus: 3, styracosaurus: 2, iguanodon: 1 } },
  faucheur: { nom: 'Le jardinier', risque: 'Dangereux', desc: 'Un thérizinosaure s\'est installé dans le potager d\'Adrien. Il a déjà taillé la haie, le puits et l\'employé.', cible: { therizinosaurus: 1 }, faune: { parasaurolophus: 2, gallimimus: 2, dilophosaurus: 1 } },
});
Object.assign(SEUIL, { permien: 3, taureau: 4, faucheur: 5 });
