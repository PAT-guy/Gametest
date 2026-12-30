// ================= Dix contrats de plus, dont des captures (la bête doit rester vivante) =================
Object.assign(CONTRATS, {
  enterrement: { nom: 'Le repas d\'enterrement', risque: 'Facile', desc: 'Le vieux Marcel est mort, sa famille arrive à midi. Deux iguanodons pour les consoler. Marcel avait proposé de servir, on a dit non.', cible: { iguanodon: 2 }, faune: { iguanodon: 3, gallimimus: 2, compy: 2 } },
  omelette: { nom: 'L\'omelette', risque: 'Facile', desc: 'Jonah veut les œufs. Les trois oviraptors ne veulent pas. Supprime le désaccord.', cible: { oviraptor: 3 }, faune: { oviraptor: 4, gallimimus: 2, iguanodon: 1 } },
  concession: { nom: 'Concession perpétuelle', risque: 'Tendu', desc: 'Des compsognathus ont ouvert le cimetière et refait l\'inventaire. Six à supprimer. Les familles préfèrent ne pas savoir ce qui manque.', cible: { compy: 6 }, faune: { compy: 9, gallimimus: 2, dilophosaurus: 1 } },
  menagerie: { nom: 'La ménagerie', vivant: true, risque: 'Tendu', desc: 'Un zoo ouvre au port. Deux protocératops vivants, au fusil hypodermique. Le zoo précise que les morts font moins d\'entrées.', cible: { protoceratops: 2 }, faune: { protoceratops: 4, gallimimus: 2, dilophosaurus: 1 } },
  sourds: { nom: 'Dialogue de sourds', risque: 'Tendu', desc: 'Deux pachycéphalosaures se cognent la tête depuis l\'aube. Plus personne ne dort. Vise ailleurs que le dôme, il n\'y a rien à casser dedans.', cible: { pachycephalosaurus: 2 }, faune: { pachycephalosaurus: 3, gallimimus: 2, iguanodon: 1 } },
  visite: { nom: 'Visite médicale', vivant: true, risque: 'Dangereux', desc: 'Damien veut prendre la température d\'un stégosaure. Endors-le d\'abord. La queue reste réveillée plus longtemps que le reste.', cible: { stegosaurus: 1 }, faune: { stegosaurus: 2, gallimimus: 3, compy: 2 } },
  notaire: { nom: 'Trophée : chez le notaire', trophee: true, risque: 'Dangereux', desc: 'Un notaire veut un crâne d\'allosaure au-dessus de son bureau, pour les héritiers qui discutent. Intact : aucune balle dans la tête.', cible: { allosaurus: 1 }, faune: { allosaurus: 2, iguanodon: 2, gallimimus: 2 } },
  parking: { nom: 'Stationnement gênant', risque: 'Dangereux', desc: 'Deux ankylosaures garés devant la mairie depuis mardi. L\'amende n\'a rien donné. La cuirasse arrête presque tout : cherche le ventre et les flancs bas.', cible: { ankylosaurus: 2 }, faune: { ankylosaurus: 2, gallimimus: 2, raptor: 2 } },
  voisin: { nom: 'Le voisin du dessus', risque: 'Dangereux', desc: 'Un brachiosaure broute les tuiles de la veuve Morel. Elle demande qu\'il parte, et la cuisse gauche pour le dédommagement.', cible: { brachiosaurus: 1 }, faune: { brachiosaurus: 1, parasaurolophus: 2, gallimimus: 2 } },
  syndic: { nom: 'Réunion de copropriété', risque: 'Mortel', desc: 'Un carnotaure et un baryonyx se disputent la mare. Le syndic a tenté une médiation. On a retrouvé ses lunettes.', cible: { carnotaurus: 1, baryonyx: 1 }, faune: { iguanodon: 2, parasaurolophus: 2, gallimimus: 3 } },
});
Object.assign(SEUIL, { enterrement: 2, omelette: 2, concession: 3, menagerie: 3, sourds: 4, visite: 4, notaire: 5, parking: 5, voisin: 6, syndic: 6 });
// une capture libre se fait au fusil hypodermique : on le met en main sans changer le choix du joueur
demarreChasse = (de => function () {
  const C = CONTRATS[REG.contrat], a = REG.arme; if (C && C.vivant && REG.recit === undefined) REG.arme = 'aiguille';
  try { return de.apply(this, arguments); } finally { REG.arme = a; }
})(demarreChasse);
compter = (de => function (u, capt) {
  de(u, capt); if (!capt && !SIM && !u.juv && CH.C.vivant && CH.C.cible && CH.C.cible[u.type] && !chapitre()) say('Mort. Celui-là ne compte pas, le contrat le voulait vivant.', 5);
})(compter);
