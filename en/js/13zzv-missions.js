// ================= Dix contrats de plus, dont des captures (la bête doit rester vivante) =================
Object.assign(CONTRATS, {
  enterrement: { nom: "The wake", risque: "Easy", desc: "Old Marcel is dead and the family arrives at noon. Two iguanodons to console them. Marcel had offered to be served. We said no.", cible: { iguanodon: 2 }, faune: { iguanodon: 3, gallimimus: 2, compy: 2 } },
  omelette: { nom: "The omelette", risque: "Easy", desc: "Jonah wants the eggs. The three oviraptors disagree. Remove the disagreement.", cible: { oviraptor: 3 }, faune: { oviraptor: 4, gallimimus: 2, iguanodon: 1 } },
  concession: { nom: "Plot held in perpetuity", risque: "Tense", desc: "Some compsognathus have opened up the cemetery and redone the inventory. Six to remove. The families would rather not know what's missing.", cible: { compy: 6 }, faune: { compy: 9, gallimimus: 2, dilophosaurus: 1 } },
  menagerie: { nom: "The menagerie", vivant: true, risque: "Tense", desc: "A zoo is opening at the harbour. Two live protoceratops, with the tranquiliser rifle. The zoo notes that dead ones sell fewer tickets.", cible: { protoceratops: 2 }, faune: { protoceratops: 4, gallimimus: 2, dilophosaurus: 1 } },
  sourds: { nom: "Talking to a wall", risque: "Tense", desc: "Two pachycephalosaurs have been headbutting since dawn. Nobody can sleep. Aim anywhere but the dome, there's nothing in there to break.", cible: { pachycephalosaurus: 2 }, faune: { pachycephalosaurus: 3, gallimimus: 2, iguanodon: 1 } },
  visite: { nom: "Medical check-up", vivant: true, risque: "Dangerous", desc: "Damien wants to take a stegosaurus's temperature. Put it to sleep first. The tail stays awake longer than the rest.", cible: { stegosaurus: 1 }, faune: { stegosaurus: 2, gallimimus: 3, compy: 2 } },
  notaire: { nom: "Trophy: at the solicitor's", trophee: true, risque: "Dangerous", desc: "A solicitor wants an allosaurus skull above his desk, for heirs who argue. Intact: no bullet in the head.", cible: { allosaurus: 1 }, faune: { allosaurus: 2, iguanodon: 2, gallimimus: 2 } },
  parking: { nom: "Illegal parking", risque: "Dangerous", desc: "Two ankylosaurs parked outside the town hall since Tuesday. The fine did nothing. The armour stops nearly everything: go for the belly and lower flanks.", cible: { ankylosaurus: 2 }, faune: { ankylosaurus: 2, gallimimus: 2, raptor: 2 } },
  voisin: { nom: "The neighbour upstairs", risque: "Dangerous", desc: "A brachiosaurus is grazing on widow Morel's roof tiles. She asks for it to leave, and for the left thigh as compensation.", cible: { brachiosaurus: 1 }, faune: { brachiosaurus: 1, parasaurolophus: 2, gallimimus: 2 } },
  syndic: { nom: "Residents' meeting", risque: "Deadly", desc: "A carnotaurus and a baryonyx are fighting over the pond. The property manager tried to mediate. His glasses turned up.", cible: { carnotaurus: 1, baryonyx: 1 }, faune: { iguanodon: 2, parasaurolophus: 2, gallimimus: 3 } },
});
Object.assign(SEUIL, { enterrement: 2, omelette: 2, concession: 3, menagerie: 3, sourds: 4, visite: 4, notaire: 5, parking: 5, voisin: 6, syndic: 6 });
// une capture libre se fait au fusil hypodermique : on le met en main sans changer le choix du joueur
demarreChasse = (de => function () {
  const C = CONTRATS[REG.contrat], a = REG.arme; if (C && C.vivant && REG.recit === undefined) REG.arme = 'aiguille';
  try { return de.apply(this, arguments); } finally { REG.arme = a; }
})(demarreChasse);
compter = (de => function (u, capt) {
  de(u, capt); if (!capt && !SIM && !u.juv && CH.C.vivant && CH.C.cible && CH.C.cible[u.type] && !chapitre()) say("Dead. That one doesn't count, the contract wanted it alive.", 5);
})(compter);
