// ================= Humour de situation =================
// Règle de ton : les animaux restent crédibles et ne plaisantent jamais. Ce sont les humains qui réagissent mal.
// Les habitants ne meurent pas : au pire, ils tombent et s'en plaignent.
const AMIS = {
  aucun: { nom: 'Partir seul', desc: 'Personne. Le silence, la forêt, et la radio qui ne s\'arrête jamais.' },
  guylain: { nom: 'Guylain', desc: 'Piste ton gibier, nomme les espèces et leur point faible à voix basse, porte une bête entière à ta place, et tire en l\'air quand une bête te charge (toutes les 90 secondes). Regarde-le et parle-lui : il te dit où aller.' },
  damien: { nom: 'Damien', desc: 'Son marc de café couvre une partie de ton odeur tant qu\'il est près de toi.' },
  jonah: { nom: 'Jonah', desc: 'Une fois par sortie, jette son déjeuner aux bêtes qui t\'attaquent.' },
  paulin: { nom: 'Paulin', desc: 'Une fois par sortie, fait fuir les petits prédateurs avec son sabre.' },
  lucas: { nom: 'Lucas', desc: 'Parle peu. T\'indique d\'où vient la bête qui commence à te remarquer.' },
};
REG0.ami = 'guylain'; if (!AMIS[REG.ami]) REG.ami = 'guylain';

// ---- Parole : une bulle si la personne est visible, la radio sinon ----
function dit(k, txt, t = 3.6) {
  const g = CH.gens.find(g => g.k === k); if (g && Math.hypot(g.x - CH.h.x, g.z - CH.h.z) < (CH.ami && CH.ami.g === g ? 26 : 16) && !CH.carte) { const p = toScreen(g.x, g.m.position.y + 3, g.z); if (!p.hors && p.x > 30 && p.x < ov.width - 30) { CH.bulles = CH.bulles.filter(b => b.g !== g); t = clamp(1.8 + txt.length / 18, 2.4, 6); CH.bulles.push({ g, txt, t, t0: t }); parole(k, txt, g); return; } }
  if (DIT_SCENE) return; const ami = CH.ami && CH.ami.g === g; if (!ami && niveauInfos() < 2) return; parle(k, txt, Math.min(6, t + 1)); // un voisin hors de vue ne remplit pas l'écran
}
let DIT_SCENE = false;
function dessineBulles() {
  for (const b of CH.bulles) {
    const p = toScreen(b.g.x, b.g.m.position.y + (PERSOS[b.g.k].haut ? 3.2 : 2.9), b.g.z); if (p.hors) continue; const L = []; let l = ''; for (const m of b.txt.split(' ')) { if ((l + ' ' + m).length > 30) { L.push(l); l = m; } else l = l ? l + ' ' + m : m; } L.push(l);
    const E = OPT.txt, li = 11 * E; ox.font = police('bold 9px monospace'); const w = Math.max(...L.map(s => ox.measureText(s).width)) + 12, H = L.length * li + 17 * E, x = clamp(p.x - w / 2, 4, ov.width - w - 4), y = clamp(p.y - H - 4, 36 * E, ov.height - H - 40), q = clamp(p.x, x + 8, x + w - 8);
    ox.fillStyle = '#1a1c2c'; ox.fillRect(x - 1, y - 1, w + 2, H + 2); ox.fillStyle = '#fbf3d9'; ox.fillRect(x, y, w, H); ox.beginPath(); ox.moveTo(q - 4, y + H); ox.lineTo(q + 4, y + H); ox.lineTo(q, y + H + 6); ox.fill();
    ox.textAlign = 'left'; ox.fillStyle = '#8e2c25'; ox.fillText(PERSOS[b.g.k].nom.split(' ')[0], x + 6, y + li); ox.fillStyle = '#1a1c2c'; L.forEach((s, i) => ox.fillText(s, x + 6, y + li * 2 + 1 + i * li)); ox.textAlign = 'center';
  }
}

// ---- Réactions à ce que tu fais. Le compagnon parle en priorité, sinon la radio. ----
const REAC = {
  rate: [['jonah', 'On dirait la métropole qui répond à une demande de subvention. Beaucoup de bruit, rien n\'arrive.'], ['guylain', 'Tu vises comme l\'État gère un budget. Dans le tas, et au suivant.'], ['pib', 'À ce niveau, c\'est plus de la chasse. C\'est du feu d\'artifice communal.'], ['guylain', 'L\'arbre est mort. Il avait rien fait, mais il est mort.'], ['damien', 'C\'est pas la balle qui est mauvaise. Je l\'ai faite.'], ['jonah', 'Tu veux que je m\'approche pour leur demander de ne pas bouger ?'], ['paulin', 'Tu tires comme un soldat en armure blanche.'], ['lucas', '... Respire.'], ['adrien', 'Chaque cartouche est au registre. Je dis ça sans méchanceté.'], ['vauquelin', 'Tu leur apprends le bruit du fusil. C\'est généreux.'], ['paulin', 'Le compteur dit que tu as raté. Moi j\'ai rien dit.']],
  loin: [['guylain', 'Bwarhh ! Je l\'avais même pas vu, et j\'ai des jumelles Trocmalin !'], ['guylain', 'Beau tir. Maintenant, va le chercher. C\'est là qu\'on regrette.'], ['lucas', '... Pas mal.'], ['jonah', 'À cette distance, le temps d\'y aller, il sera froid. Je note : carpaccio.'], ['damien', 'Slurp. Pardon. C\'était beau.']],
  tete: [['damien', 'En pleine tête. Chez nous, à Douarnenez, on appelle ça une discussion.'], ['vauquelin', 'Voilà comment on règle un problème social.'], ['jonah', 'Pas la joue ! C\'est le meilleur morceau !'], ['jonah', 'Mort immédiate. C\'est la phrase la plus gentille que je dirai aujourd\'hui.'], ['paulin', 'Propre. Presque élégant. Je vais vomir.'], ['guylain', 'Soixante-huit millions d\'années d\'évolution, et une balle à deux sous. Bwarhh.'], ['adrien', 'Une cartouche, une bête. Vous voyez, quand vous voulez.']],
  compy: [['guylain', 'Fort avec les petits ! Tu devrais travailler aux impôts.'], ['adrien', 'Un compsognathus. Je l\'inscris à « volaille ».'], ['jonah', 'Trois kilos avec les os. On va se battre pour l\'aile qu\'il n\'a pas.'], ['guylain', 'Tu as abattu l\'équivalent d\'un poulet. En colère, certes.'], ['pib', 'Il pesait moins que ta balle, ton fusil et ta fierté.'], ['vauquelin', 'Menace écartée. Je le mettrai dans le rapport. En petit.']],
  prise: [['guylain', 'Allez, au barbecue ! Je sors le tablier avec les faux seins ! Bwarhh !'], ['adrien', 'Déclarez-le, ou Vauquelin inventera une taxe.'], ['jonah', 'Je mets l\'eau à chauffer. L\'eau, Adrien. Juste l\'eau.'], ['guylain', 'Bwarhh ! Ça, ça rentre pas dans le coffre du Kurwa. On va forcer.'], ['lucas', '... Il a pas souffert. Je crois.'], ['pib', 'Garde-moi le foie. Pour accompagner. Ne le dis pas à Jonah.'], ['damien', 'La peau, je la prends. Avec du marc, ça fait des tabliers à vie.'], ['lucas', '... Reste un moment à côté. On leur doit au moins ça.']],
  dort: [['guylain', 'Couché, ronfle, le ventre à l\'air. Il lui manque un transat et c\'est moi au camping.'], ['jonah', 'Il ronfle. C\'est normal. S\'il cesse de ronfler, cours.'], ['guylain', 'Il dort ! Bwarhh. Tu crois qu\'on peut le toucher ? Je l\'ai touché.'], ['jonah', 'J\'ai très envie de lui dessiner une moustache.'], ['paulin', 'Il a l\'air si paisible. On dirait mon oncle, en plus propre.'], ['damien', 'Il bave en dormant. Un frère.']],
  blesse: [['jonah', 'Deux ans d\'attente pour un spécialiste, chez moi. Tu as de la chance, j\'ai des pansements et je suis libre jeudi.'], ['damien', 'C\'est rien. Ma mère m\'a accouché sous la pluie, entre deux marées, et elle a fini sa vaisselle.'], ['jonah', 'Tu saignes ou c\'est le sien ? Réponds vite, la réponse change ma soirée.'], ['guylain', 'Appuie dessus ! Pas trop fort ! Plus fort ! Bwarhh !'], ['jonah', 'Il a goûté et il n\'a pas fini. Ne le prends pas mal, ça peut être l\'assaisonnement.'], ['damien', 'Mets du marc dessus. Ça soigne pas, mais tu sentiras bon.'], ['lucas', '... Ça pique ?'], ['paulin', 'J\'ai entendu crier. C\'était toi ou lui ? On a parié.'], ['paulin', 'Ce n\'est qu\'une égratignure. Ne regarde pas. Surtout ne regarde pas.']],
  mourant: [['vauquelin', 'Tenez bon ! Il vous reste onze ans à cotiser !'], ['adrien', 'Mourez avant midi, sinon je dois compter la journée entière.'], ['adrien', 'J\'ai ouvert le registre à la page des absents. Faites-moi mentir.'], ['jonah', 'À ce stade, je te conseille les bandages ou la religion.'], ['guylain', 'Meurs pas, j\'ai pas de pelle dans le Kurwa !'], ['jonah', 'Si tu ne reviens pas, je peux avoir tes bottes ? C\'est pour les cacher.'], ['lucas', 'Bandage. Maintenant.'], ['damien', 'Je t\'ai forgé une croix. D\'avance. Elle est jolie, mais prends ton temps.']],
  charge: [['guylain', 'Il fonce sans écouter personne ! C\'est un ministre !'], ['guylain', 'Quand il gratte, il ne cherche pas des vers.'], ['guylain', 'Il gratte ! Il gratte ! C\'est passionnant ! SAUTE !'], ['paulin', 'J\'ai un très mauvais pressentiment, et il pèse six tonnes.'], ['jonah', 'De côté, de côté ! Pas vers moi !'], ['lucas', 'Côté.'], ['damien', 'Il vient ! J\'en bave ! Pour une fois, c\'est la peur !']],
  repas: [['guylain', 'Il commence par les plus faibles. C\'est pas un dinosaure, c\'est une réforme.'], ['jonah', 'Il le mange cru. Quel gâchis. Une heure à feu doux, avec un peu de thym...'], ['jonah', 'La nature est bien faite. Pas pour tout le monde.'], ['guylain', 'Regarde-le ouvrir par le ventre ! C\'est dans tous les livres ! Bwarhh, c\'est horrible.'], ['paulin', 'Je ne mange pas ce soir. Je boirai, mais je ne mange pas.'], ['lucas', '... On devrait partir pendant qu\'il est occupé.'], ['damien', 'Lui aussi, il en met partout.']],
  eau: [['paulin', 'Damien, viens voir, quelqu\'un prend un bain. Ça se fait, regarde.'], ['damien', 'De l\'eau froide, grise, avec des bêtes dedans. Ça me rappelle les vacances.'], ['damien', 'Sors de là, tu vas rouiller.'], ['guylain', 'Les prédateurs attendent souvent près de l\'eau. Je dis ça, tu fais comme tu veux.'], ['adrien', 'Les bottes viennent du stock. Elles y retourneront sèches.'], ['jonah', 'Tu mijotes. Ajoute une carotte.']],
  immobile: [['adrien', 'Payé à ne rien faire, debout, en regardant le vide. Vous étiez dans quelle administration ?'], ['jonah', 'Trois personnes te regardent ne rien faire. C\'est officiel, on est un chantier.'], ['paulin', 'Ça fait un moment que tu bouges plus. Tu es à l\'affût ou tu es mort ? Tousse une fois pour mort.'], ['lucas', '... On est bien, là.'], ['guylain', 'Tu dors ? Bwarhh. Moi aussi je dormais.'], ['damien', 'On attend quoi ? Moi je peux attendre longtemps, je m\'écoule.'], ['paulin', 'C\'est le plan ? Rester ici jusqu\'au générique ?'], ['jonah', 'J\'ai posé quelque chose sur ton chapeau il y a une minute. Ne te retourne pas.']],
  souffle: [['guylain', 'Moi aussi j\'ai couru, une fois. Le bar fermait.'], ['jonah', 'Ce bruit, c\'est toi ou une fuite de gaz ?'], ['guylain', 'Le Kurwa aussi fait ce bruit. Juste avant de s\'arrêter.'], ['jonah', 'Un gallimimus ferait ça toute la journée. Et il n\'a pas mangé mes beignets.'], ['lucas', 'Marche.']],
  nuit: [['guylain', 'Noir complet. Comme une promesse électorale vue de l\'intérieur.'], ['paulin', 'Je peux allumer mon sabre. Ça éclaire surtout mes dents.'], ['paulin', 'La nuit, je les entends tous. Il y en a un qui respire près de ta radio. Ah non, c\'est toi.'], ['guylain', 'La nuit, le premier qui allume se fait manger en couleur.'], ['guylain', 'Lampe Trocmalin ! Trois piles ! Deux sont neuves. Une est neuve.']],
  oeuf: [['jonah', 'Une omelette pour douze, ou des parents pour deux. Cours.'], ['lucas', 'Remets-le. ... Tu ne le remettras pas. Cours.'], ['guylain', 'C\'est du vol d\'enfant, bwarhh. Donne, je conduis.']],
  piege: [['damien', 'Mes mâchoires ! Vous avez entendu ce claquement ? Du velours. Slurp.'], ['adrien', 'Un piège de fermé. J\'espère que ce n\'est pas Paulin, cette fois.'], ['paulin', 'Le bruit est affreux. Je le reconnais. Ma cheville aussi.']],
};
const CHUTES = { // le compagnon vient d'être renversé
  guylain: ['Bwarhh ! Touché par un vrai ! Prends une photo ! PRENDS UNE PHOTO !', 'Les bouteilles ! Est-ce que les bouteilles vont bien ?', 'Je suis tombé sur le gigot. Il m\'a sauvé la vie. Je le mangerai avec respect.'],
  damien: ['Rien de cassé. Ça glisse sur moi. C\'est le marc.', 'Il m\'a léché. Il a fait la grimace. Je suis vexé.', 'Slurp. C\'est du sang ? Ah non. Slurp.'],
  jonah: ['Il a mangé ma toque de réserve. Il va le regretter vers minuit.', 'Je suis par terre, mais je l\'ai fait exprès. Non. Je ne l\'ai pas fait exprès.', 'Deux mètres de haut, et il me prend par les chevilles. Quel manque de tact.'],
  paulin: ['Ma cape ! Il a marché sur ma cape ! Avec moi dedans !', 'Dites à Guylain que... je veux bien un verre.', 'Ce n\'est qu\'une blessure de film. Je me relève au prochain plan.'],
  lucas: ['... Aïe.', 'La guitare va bien. Moi, on verra.', '... Quelqu\'un a vu ?'],
};
const VUE = { // première rencontre d'une espèce, quand Guylain t'accompagne : des faits vrais
  gallimimus: 'Gallimimus ! Pas une dent dans la bouche, et sûrement plus rapide que le Kurwa.', parasaurolophus: 'Parasaurolophus ! Sa crête est creuse, c\'est un trombone d\'un mètre.', iguanodon: 'Iguanodon ! L\'éperon, c\'est son pouce. Au dix-neuvième siècle, on le lui avait vissé sur le nez.', oviraptor: 'Oviraptor ! « Voleur d\'œufs ». Le fossile couvait sans doute les siens. Erreur judiciaire.', compy: 'Compsognathus ! On en a trouvé un avec un lézard entier dans le ventre. Goinfre.',
  triceratops: 'Tricératops ! Mon préféré. Un crâne de deux mètres et aucun humour.', stegosaurus: 'Stégosaure ! Cinq tonnes, et un cerveau de quatre-vingts grammes. Il pourrait se présenter à la mairie.', ankylosaurus: 'Ankylosaure ! Sa massue casse un tibia. Ne compte pas sur moi pour vérifier.', pachycephalosaurus: 'Pachycéphalosaure ! Vingt centimètres d\'os sur le crâne. J\'en connais au conseil.', brachiosaurus: 'Brachiosaure ! Plus haut que le phare. Éteint aussi, de temps en temps.',
  raptor: 'Des raptors ! Ils avaient des plumes, c\'est prouvé. Des dindes avec un projet.', deinonychus: 'Deinonychus ! C\'est lui qui a convaincu tout le monde que les dinosaures n\'étaient pas des lézards mous.', dilophosaurus: 'Dilophosaure ! Le venin, c\'est une invention de film. Celui de l\'île l\'a vu, le film.', allosaurus: 'Allosaure ! Il frappait avec la mâchoire du haut, comme une hache. C\'est une hypothèse. On va éviter l\'expérience.', trex: 'TYRANNOSAURE. Trois tonnes et demie de force sur une seule dent. Je pleure un peu. C\'est de joie.', spinosaurus: 'Spinosaure ! Une queue de triton, un museau de crocodile, et il aime le poisson. Fais comme si tu n\'étais pas un poisson.',
};
const BESTIAIRE = { // colonne de gauche exacte, note de Guylain à droite
  gallimimus: ['Environ 6 m et 400 kg. Bec sans dents, longues pattes de coureur.', 'Court à cinquante à l\'heure dès qu\'on parle de travail. On a eu un ministre comme ça.'], parasaurolophus: ['Environ 9 m. Crête creuse reliée aux narines, qui servait sans doute à émettre des sons graves.', 'Un mètre de tuyau sur la tête pour faire « pouet ». Mon beau-frère a fait pareil avec le pot de sa 206.'], iguanodon: ['Jusqu\'à 10 m. Pouce en éperon, que les premiers savants avaient placé sur le nez.', 'Pendant des années, des gens très diplômés lui ont mis le pouce dans le nez. Et c\'est moi qu\'on traite d\'amateur.'], oviraptor: ['Environ 1,6 m. Accusé à tort de voler des œufs, avant qu\'on trouve ses cousins couchés sur leurs propres nids.', 'Accusé à tort pendant soixante-dix ans. Chez nous, il aurait fini par être élu.'], compy: ['Environ 1 m, à peu près 3 kg. Un fossile contient encore son dernier repas, un lézard.', 'Seul, c\'est un poulet. À trente, c\'est un pot de départ : tout disparaît, et personne n\'a rien vu.'],
  triceratops: ['8 à 9 m, 6 à 9 tonnes. Des collerettes fossiles portent des traces de coups de corne.', 'Grosse tête, mauvais caractère, bloque la route dès qu\'il est contrarié. C\'est le plus français des dinosaures.'], stegosaurus: ['Jusqu\'à 9 m pour un cerveau d\'environ 80 g. Les pointes de sa queue se nomment thagomizer, un mot tiré d\'un dessin humoristique.', 'Quatre-vingts grammes de cerveau et cinq tonnes d\'assurance. Il passe à la télé quand il veut.'], ankylosaurus: ['6 à 8 m, couvert de plaques osseuses. Sa massue caudale pouvait briser des os.', 'Blindé, large, impossible à doubler. Ma belle-mère au rayon promotions.'], pachycephalosaurus: ['Environ 4,5 m. Dôme crânien épais de plus de 20 cm. Son usage exact reste débattu.', 'Vingt centimètres d\'os et presque rien derrière. Il a défoncé le Kurwa, puis il a demandé un constat.'], brachiosaurus: ['Plus de 20 m. Pattes avant plus longues que les pattes arrière.', 'Mange toute la journée, ne bouge pas, et tout le monde lève la tête pour lui parler. Un sénateur.'],
  raptor: ['Prédateurs à plumes, griffe en faucille à chaque pied. Le vrai vélociraptor avait la taille d\'une dinde ; ceux de l\'île sont bien plus grands.', 'Une dinde géante, intelligente et rancunière. À Noël, c\'est elle qui te farcit.'], deinonychus: ['Environ 3,4 m. Sa description, en 1969, a relancé l\'idée de dinosaures actifs et rapides.', 'Son nom veut dire « terrible griffe ». Le mien veut dire que je paie ma tournée. Chacun ses armes.'], dilophosaurus: ['Environ 7 m, deux crêtes sur le crâne. Aucun indice fossile de venin ni de collerette.', 'Il crache sur tout le monde sans argument. J\'ai cru qu\'il commentait sur Internet.'], allosaurus: ['Environ 8,5 m. Morsure assez faible pour sa taille, compensée par un crâne très résistant.', 'Il fonce la bouche ouverte et il réfléchit après. J\'ai voté pour lui deux fois.'], trex: ['Environ 12 m, plus de 8 tonnes. Morsure parmi les plus puissantes connues chez un animal terrestre, odorat remarquable.', 'Énorme mâchoire, tout petits bras : parfait pour promettre, nul pour faire. Votez bien.'], spinosaurus: ['Environ 14 m. Museau de crocodile, voile dorsale, queue en forme de rame décrite en 2020.', 'On change sa reconstitution tous les cinq ans. Comme la Constitution, mais avec une plus belle voile.'],
};
const EPITAPHES = {
  trex: [['adrien', 'Cause du décès : deux bouchées. J\'ai laissé la case « restes » vide.'], ['guylain', 'Mangé par un T-Rex. Il y en a qui paieraient. Bwarhh. Tu vas me manquer.']], raptor: [['guylain', 'Tu regardais celui de devant.'], ['jonah', 'Ils ont partagé équitablement. C\'est plus que ce qu\'on fait ici.']], triceratops: [['jonah', 'Trois perforations, très régulières. J\'en ferais une affiche pédagogique.'], ['damien', 'Il t\'a cloué. Bon travail, je dois dire. Slurp.']], stegosaurus: [['guylain', 'Vaincu par un animal au cerveau de quatre-vingts grammes. On dira que c\'était un T-Rex.'], ['adrien', 'Tué par une queue. J\'écris « au combat », ce sera mieux pour la famille.']], compy: [['vauquelin', 'Dans mon rapport, ils étaient quatre cents.'], ['jonah', 'Mort par grignotage. Je n\'ai pas de mots. Enfin si, mais je ris.']],
  dilophosaurus: [['jonah', 'La salive a fait le gros du travail. Damien demande la recette.']], allosaurus: [['guylain', 'Il t\'avait senti depuis longtemps. Il attendait que tu aies fini de marcher vers lui.']], pachycephalosaurus: [['guylain', 'Coup de tête. Dix-huit points de suture au Kurwa, et toi, bah, pareil. Sans les points.']],
};
const EPITAPHE_DE_BASE = [['vauquelin', 'Une minute de silence. Trente secondes, on est en sous-effectif.'], ['adrien', 'L\'administration refuse son décès : il manque le formulaire signé par l\'intéressé.'], ['jonah', 'Rapatrier le corps coûte une fortune. Je sais de quoi je parle, c\'est déjà le prix d\'un aller simple vivant.'], ['damien', 'En Bretagne, un enterrement réussi, c\'est quand il en manque deux de plus au retour.'], ['guylain', 'Il est parti comme il votait : au hasard et sans regarder.'], ['adrien', 'Un nom de plus à la page des absents. J\'ai soigné l\'écriture.'], ['damien', 'Je lui ai forgé une belle croix. Elle est un peu humide.'], ['paulin', 'Il ne fait plus qu\'un avec la forêt. Et avec deux ou trois animaux.'], ['lucas', '... J\'ai joué quelque chose. C\'était bien. Dommage.'], ['jonah', 'Je retire le laxatif de sa soupe. Par respect.'], ['guylain', 'On mettra une assiette pour lui ce soir. Et un verre. Paulin s\'en occupera.']];
const LACHE = [['damien', 'Tu fais demi-tour ? T\'es pas breton, toi. Nous, on coule sur place.'], ['vauquelin', 'La fuite est interdite. Sauf aux officiers, où elle s\'appelle un déplacement.'], ['adrien', 'Abandon. J\'écris « repli stratégique ». Vauquelin a le tampon.'], ['jonah', 'Tu rentres les mains vides ? Tant mieux, j\'avais cuisiné des racines. Beaucoup de racines.'], ['lucas', '... T\'as bien fait.'], ['guylain', 'Pas grave ! Le dinosaure aussi est content ! Bwarhh.']];
const SAYNETES = [
  [['vauquelin', 'Vous venez de Guyane, donc. Et c\'est grand, comme île ?'], ['jonah', 'Ce n\'est pas une île, commandant.'], ['vauquelin', 'Mais c\'est loin de la France ?'], ['jonah', 'C\'est la France. C\'est votre géographie qui est loin.']],
  [['damien', 'Moi, je suis pas français, je suis breton.'], ['jonah', 'Et tu touches quoi, comme aides ?'], ['damien', 'Françaises.']],
  [['jonah', 'Chez moi, on lance des fusées dans l\'espace.'], ['damien', 'Et vous avez l\'eau courante partout ?'], ['jonah', 'Non. Mais la fusée est très belle.']],
  [['paulin', 'Un Breton, un Guyanais et un blond entrent dans un bar.'], ['damien', 'Et alors ?'], ['paulin', 'Et le blond ressort trois jours après. C\'était moi. Bonne soirée.']],
  [['jonah', 'Combien de verres par semaine, Damien ?'], ['damien', 'Je suis breton.'], ['jonah', 'Ce n\'est pas un chiffre.'], ['damien', 'Pour l\'assurance maladie, si.']],
  [['jonah', 'Guylain. Pour deux foins, je te fais tout ce que tu veux.'], ['guylain', 'Tout ? Même la vaisselle ? Bwarhh.'], ['jonah', 'La vaisselle, c\'est trois.']],
  [['pib', 'Jonah, zouk ?'], ['jonah', 'J\'ai les mains dans la pâte.'], ['pib', 'Je ne danse pas avec les mains.']],
  [['adrien', '♪ À la tienne, Étienne ♪'], ['paulin', 'Il n\'y a aucun Étienne au camp.'], ['adrien', 'Alors à la sienne, au monsieur qui manque.']],
  [['guylain', 'PIB, Adrien, le Kurwa peut prendre quatre caisses.'], ['adrien', 'Et les passagers ?'], ['guylain', 'Quels passagers ? Bwarhh.']],
  [['guylain', 'Je fais pas de politique, moi.'], ['adrien', 'Très bien.'], ['guylain', 'Mais ils sont tous pourris, sauf celui qui baissera le prix du gazole. Et de la merguez.'], ['adrien', 'C\'est un programme complet.']],
  [['vauquelin', 'Il faut baisser les charges, supprimer les aides, et que chacun se débrouille !'], ['adrien', 'Vous êtes logé, nourri et blanchi par la commune depuis douze ans.'], ['vauquelin', 'Moi, c\'est différent, je suis indispensable.']],
  [['lucas', 'Je suis de gauche.'], ['guylain', 'Toi ? T\'as une moto à quinze mille balles !'], ['lucas', '... Je la gare à gauche.']],
  [['guylain', 'Un vrai barbecue, c\'est l\'homme qui le fait !'], ['jonah', 'Qui a acheté la viande, fait la salade, mis la table et prévu la vaisselle ?'], ['guylain', '... Oui, mais qui a retourné la saucisse ?']],
  [['damien', 'Le beurre doux, c\'est pour les gens qui ont abandonné.'], ['jonah', 'Tu mets du beurre salé dans ton café.'], ['damien', 'Et du café sur ma peau. Tout se tient.']],
  [['guylain', 'Paulin, comment on occupe un blond toute une journée ?'], ['paulin', 'Je ne sais pas.'], ['guylain', 'Je te le dis demain. Bwarhh.'], ['lucas', '... Il attend encore.']],
  [['vauquelin', 'Ces bêtes arrivent sans papiers, mangent notre herbe et font du bruit la nuit !'], ['jonah', 'Elles sont là depuis cent millions d\'années. Vous, depuis douze ans.'], ['vauquelin', 'Justement. Il est temps qu\'elles s\'intègrent.']],
  [['guylain', 'J\'ai rien contre les Parisiens.'], ['damien', 'Moi non plus.'], ['guylain', 'J\'ai rien pour non plus.'], ['damien', 'Voilà. On est tolérants.']],
  [['guylain', 'Le mécano polonais m\'a vendu le Kurwa huit cents euros. Il a pleuré en me voyant partir.'], ['lucas', 'De tristesse ?'], ['guylain', 'De rire. J\'ai compris au premier virage.']],
  [['jonah', 'Un touriste m\'a demandé si j\'avais grandi dans une case.'], ['damien', 'Tu as répondu quoi ?'], ['jonah', 'Que oui, la case « réfugié fiscal ». Il m\'a rendu mon sourire et j\'ai gardé son portefeuille.'], ['adrien', 'Jonah.']],
  [['adrien', 'La retraite passe à soixante-douze ans.'], ['guylain', 'Personne n\'a jamais atteint soixante ans, ici.'], ['adrien', 'C\'est pour ça que le système est à l\'équilibre.']],
  [['guylain', 'La paléontologie, c\'est comme les réunions de famille : de vieux os, et tout le monde se dispute pour savoir qui descend de qui.'], ['vauquelin', 'Et à la fin, on enterre tout.']],
  [['damien', 'J\'ai fini ton épitaphe, Jonah.'], ['jonah', 'Je ne suis pas mort.'], ['damien', 'J\'ai de l\'avance. Le commandant a déjà payé la sienne.']],
  [['damien', 'Qui a mis un œil de verre dans mon café ?'], ['jonah', 'Il n\'est pas en verre.'], ['damien', '... Je le garde.']],
  [['paulin', 'Tu crois qu\'ils nous voient comme des proies ?'], ['guylain', 'Non.'], ['paulin', 'Ah.'], ['guylain', 'Comme des en-cas.']],
  [['adrien', 'Il manque trois cercueils à l\'inventaire.'], ['damien', 'J\'ai fait des étagères.'], ['adrien', 'Et si quelqu\'un meurt ?'], ['damien', 'On pousse les livres.']],
  [['guylain', 'Tu savais que les oiseaux sont des dinosaures ?'], ['jonah', 'Donc hier, on a mangé du dinosaure rôti.'], ['guylain', 'Oui.'], ['jonah', 'Donc le chien d\'Adrien est un mammouth.'], ['guylain', 'Non. ... Attends. Non.']],
  [['lucas', '...'], ['vauquelin', '...'], ['lucas', '...'], ['vauquelin', 'Bonne discussion.']],
  [['jonah', 'Damien, je dois te peser, pour la marinade.'], ['damien', 'Avec ou sans le marc ?'], ['jonah', 'Quelle différence ?'], ['damien', 'Quatre kilos.']],
  [['paulin', 'Je ne bois pas, je me désinfecte de l\'intérieur.'], ['lucas', '... Jonah ?'], ['jonah', 'Non. Ça ne marche pas comme ça.'], ['paulin', 'On ne peut pas savoir sans essayer longtemps.']],
  [['guylain', 'Le Kurwa a une fuite.'], ['damien', 'D\'huile ?'], ['guylain', 'De Bordeaux.']],
  [['jonah', 'J\'ai mis un squelette dans la tente du commandant.'], ['paulin', 'Un faux ?'], ['jonah', 'Il fallait un faux ?']],
  [['guylain', 'J\'ai rêvé que le roi me rapportait ma portière.'], ['jonah', 'C\'est plutôt un beau rêve.'], ['guylain', 'Il l\'avait mâchée.']],
  [['adrien', 'Accidents du mois : quatre. Dont trois par dinosaure.'], ['guylain', 'Et le quatrième ?'], ['adrien', 'La soupe.'], ['jonah', 'On n\'a jamais rien prouvé.']],
  [['damien', 'Une tique s\'est posée sur mon bras ce matin.'], ['jonah', 'Elle t\'a piqué ?'], ['damien', 'Elle a goûté. Elle est repartie. Elle avait l\'air triste.']],
  [['paulin', 'Si je meurs, je veux un bûcher, la nuit, avec une musique grave.'], ['jonah', 'Et un peu de romarin.'], ['paulin', 'Pourquoi du romarin ?'], ['jonah', 'Pour rien.']],
  [['guylain', 'J\'ai trouvé une crotte de quarante centimètres !'], ['jonah', 'Pourquoi est-elle sur ma table ?'], ['guylain', 'La lumière est meilleure ici. Bwarhh, regarde, un os !']],
  [['lucas', 'J\'ai écrit une chanson sur nous.'], ['pib', 'Elle s\'appelle comment ?'], ['lucas', '« Inventaire des survivants ».'], ['adrien', 'Elle fait combien de couplets ?'], ['lucas', 'Un de moins chaque hiver.']],
];

// ---- Visites : un animal vient au camp. Son comportement est plausible, la réaction beaucoup moins. ----
const objetVole = { // ce que le voleur emporte dans la gueule
  gigot: put => { put(Sph(0.26), 0x8e2c25, 0, 0, 0).scale.set(1.2, 0.9, 1); put(Box(0.55, 0.09, 0.09), 0xfbf3d9, 0.45, 0, 0); },
  sabre: put => { put(Box(0.28, 0.1, 0.1), 0xc8c8cc, -0.1, 0, 0); put(Box(1.5, 0.11, 0.11), 0x7ad0ff, 0.8, 0, 0); },
  marmite: put => { put(new THREE.CylinderGeometry(0.34, 0.28, 0.4, 8), 0x5c5c66, 0, 0, 0); put(new THREE.TorusGeometry(0.34, 0.04, 4, 8), 0x23262f, 0, 0.2, 0).rotation.x = 1.57; put(Box(0.9, 0.06, 0.06), 0x23262f, 0, 0.1, 0); },
};
const VISITES = [
  { type: 'compy', objet: 'gigot', qui: 'guylain', cri: [['guylain', 'MON GIGOT ! Bwarhh ! Arrête-le ! Il est plus petit que son repas !'], ['jonah', 'Trois kilos, et il en vole cinq. Je l\'embauche.']], rendu: ['guylain', 'Le gigot ! Il a mordu dedans. Tu crois que ça compte comme attendri ?'], perdu: ['guylain', 'Adieu, gigot. Bwarhh. On mangera les bouteilles.'] },
  { type: 'oviraptor', objet: 'sabre', qui: 'paulin', cri: [['paulin', 'IL A PRIS MON SABRE ! Un voleur d\'œufs passé au Néant !'], ['jonah', 'Il croit que ça brille comme un poisson. Il n\'est pas bête. Il est juste mal informé.'], ['lucas', '... On le voit de loin, au moins.']], rendu: ['paulin', 'Mon sabre ! Il est couvert de bave. ... DAMIEN ?'], perdu: ['paulin', 'Quelque part dans cette forêt, un oviraptor est l\'élu.'] },
  { type: 'gallimimus', objet: 'marmite', qui: 'jonah', cri: [['jonah', 'Ma marmite ! Elle était PLEINE !'], ['adrien', 'De la soupe d\'hier ?'], ['jonah', 'De la soupe pour Vauquelin.'], ['damien', 'Pauvre bête.']], rendu: ['jonah', 'Ma marmite. Vide. Il a tout bu. Éloignez-vous de lui, à mon avis on a dix minutes.'], perdu: ['jonah', 'Une marmite qui court à cinquante à l\'heure. Je suis presque fier.'] },
  { type: 'raptor', renifle: true, qui: 'damien', cri: [['guylain', 'Damien. Bouge pas. Y a un raptor. Derrière toi.'], ['damien', 'Je sais. Il me respire dans le cou. Slurp.']], apres: [['damien', 'Il a éternué. Sur moi. Je vais pas me laver tout de suite, c\'est un souvenir.'], ['jonah', 'Tu ne te laves jamais.'], ['damien', 'Justement. Je vais pas commencer aujourd\'hui.']] },
  { type: 'pachycephalosaurus', belier: true, qui: 'guylain', cri: [['guylain', 'Non. Non non non. Pas le Kurwa. PAS LE KURWA !'], ['lucas', 'Il a vu son reflet dans la portière.']], apres: [['guylain', 'L\'aile, le phare, la dignité. Bwarhh. Il a gagné. Il peut avoir le territoire.'], ['paulin', 'Il est reparti en boitant. Match nul.'], ['adrien', 'Ce véhicule n\'est pas assuré contre les dinosaures. J\'ai vérifié. Personne ne l\'est.']] },
];
SND.tole = (t, v) => { noise(t, 0.12, v * 0.6, 'bandpass', 900, 300); tone(t, 0.35, v * 0.3, 'square', 210, 120); tone(t + 0.1, 0.5, v * 0.12, 'sawtooth', 440, 430); };
SND.atchoum = (t, v) => { noise(t, 0.1, v * 0.2, 'highpass', 900); noise(t + 0.18, 0.2, v * 0.6, 'bandpass', 1400, 500); };
function scene2(L, t0 = 0) { L.forEach(([k, txt], i) => later(t0 + i * 3.1, () => { if (CH && CH.h.alive && !CH.pause) { DIT_SCENE = true; try { dit(k, txt, 3.4); } finally { DIT_SCENE = false; } } })); CH.parleT = time + t0 + L.length * 3.1 + 3; }
function lanceVisite(i) {
  const R = recit(), V = VISITES[i === undefined ? R.vis % VISITES.length : i], g = CH.gens.find(g => g.k === V.qui); if (!g || V.qui === REG.ami && CH.ami && CH.ami.parti) return false; const but = V.belier || V.objet === 'gigot' ? CH.auto && !CH.auto.loin && CH.auto : g; if (!but) return false;
  const p = placeLibre(i => { const a = rnd(6.28), d = 24 + rnd(6); return [but.x + Math.cos(a) * d, but.z + Math.sin(a) * d]; }, 0.8, 200); if (!p) return false; if (i === undefined) R.vis++;
  const u = ajouteBete(V.type, p[0], p[1], 'visite'); Object.assign(u.b, { sensT: 1e9, t: 1e9, faim: 1e9, al: 0, vite: time + 90, st: 'calme', gx: but.x, gz: but.z }); CH.vis = { V, u, but, e: 0, t: 25, n: 0, m: null }; return true;
}
function finVisite(u) { if (u.alive && !u.capt && u.b.sensT > 1e6) { u.b.sensT = 0.5; u.b.vite = 0; u.b.faim = rnd(30, 60); } }
function stepVisite(dt) {
  const v = CH.vis, h = CH.h; if (!v) return; const { u, V, but } = v, b = u.b; v.t -= dt;
  if (!u.alive || u.capt) { if (v.e === 1 && V.objet) { CH.bonus += 150; dit(...V.rendu, 4); floats.push({ x: u.x, y: u.y + 2, z: u.z, text: '+150', color: '#ffe08a', t: 1.5 }); } CH.vis = null; return; }
  if (v.e === 0) { // il approche ; un coup de feu ou un joueur trop près le fait renoncer
    const d = Math.hypot(u.x - but.x, u.z - but.z), port = u.def.radius + (but === CH.auto ? 2.1 : 1.1); if (b.st !== 'calme') { finVisite(u); CH.vis = null; return; } b.gx = but.x; b.gz = but.z; b.t = 1e9; if (d > port + 0.6 && v.t > 0) return; if (v.t <= 0) { finVisite(u); CH.vis = null; return; }
    if (V.objet) { v.e = 1; v.t = 60; const L = [], put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); L.push(m); return m; }; objetVole[V.objet](put); const m = v.m = new THREE.Mesh(mergeMeshes(L), flatMat); const s = 1 / (u.mesh.scale.x || 1); m.scale.setScalar(s); m.position.set(0, -0.05 * s, 0.55); u.ud.head.add(m); crier(u, 0.7); b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 14); scene2(V.cri); }
    else if (V.renifle) { v.e = 2; v.t = 5.5; b.gx = u.x; b.gz = u.z; scene2(V.cri); }
    else { v.e = 3; v.t = 1.6; b.gx = u.x; b.gz = u.z; scene2(V.cri); }
  } else if (v.e === 1) { if (hyp(u, CH.h) > 95 || v.t <= 0) { dit(...V.perdu, 4); if (v.m) u.ud.head.remove(v.m); finVisite(u); CH.vis = null; } }
  else if (v.e === 2) { b.st = 'calme'; b.t = 1e9; b.gx = u.x; b.gz = u.z; u.rot += angle(Math.atan2(but.x - u.x, but.z - u.z) - u.rot) * Math.min(1, dt * 4); if (v.t <= 0) { snd('atchoum', u.x, u.z, 1); floatText(u, 'PFFFT !', '#fbf3d9'); b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 9); finVisite(u); scene2(V.apres, 1.6); CH.vis = null; } }
  else if (v.e === 3) { b.st = 'calme'; b.t = 1e9; b.gx = u.x; b.gz = u.z; u.rot += angle(Math.atan2(but.x - u.x, but.z - u.z) - u.rot) * Math.min(1, dt * 6); if (v.t <= 0) { v.n++; v.t = 2; u.anim = 0.3; u.animK = 1; snd('tole', but.x, but.z, 1); dust(but.x, but.z, 5); shake = Math.max(shake, 0.15); CH.auto.choc = 0.6; floats.push({ x: but.x, y: but.m.position.y + 3, z: but.z, text: ['BONG', 'BONG', 'CRAC'][v.n - 1], color: '#ffe08a', t: 0.9 }); if (v.n >= 3) { b.men = { x: but.x, z: but.z, alive: true }; b.gT = 0; etat(u, 'fuite', 9); finVisite(u); scene2(V.apres, 1.4); CH.vis = null; } } }
}

// ---- Le compagnon ----
function chute() { const A = CH.ami; A.sol = 9; A.chutes = (A.chutes || 0) + 1; dust(A.g.x, A.g.z, 4); snd('morsure', A.g.x, A.g.z, 0.7); dit(A.g.k, CHUTES[A.g.k][(A.chutes - 1) % CHUTES[A.g.k].length], 4); CH.parleT = time + 7; }
function stepAmi(dt) {
  const A = CH.ami; if (!A) return; const h = CH.h, g = A.g, m = g.m; A.t = (A.t || 0) - dt;
  if (!A.parti) { if (Math.hypot(h.x - CH.camp.x, h.z - CH.camp.z) < 9) return; A.parti = true; }
  if (Math.hypot(g.x - h.x, g.z - h.z) > 38) { const p = placeLibre(i => { const a = CH.yaw + Math.PI + rnd(-0.7, 0.7) * (1 + i * 0.03), d = 5 + i * 0.05; return [h.x + Math.sin(a) * d, h.z + Math.cos(a) * d]; }, 0.4, 100); if (p) { g.x = p[0]; g.z = p[1]; } }
  let v = 0; if (A.sol > 0) A.sol -= dt; else {
    // Il marche derrière ton épaule et ne reste jamais dans ta ligne de vue quand tu avances ou que tu vises. Arrêté, tu peux te tourner vers lui.
    const mx = h.x - (A.hx ?? h.x), mz = h.z - (A.hz ?? h.z), bouge = Math.hypot(mx, mz) / Math.max(dt, 1e-3) > 0.4, dos = CH.vue === 3, recul = dos ? 4.6 : 0; A.hx = h.x; A.hz = h.z; A.arret = bouge ? 0 : (A.arret || 0) + dt;
    const fx = Math.sin(CH.yaw), fz = Math.cos(CH.yaw), rx = g.x - h.x, rz = g.z - h.z, dh = Math.hypot(rx, rz), av = rx * fx + rz * fz, cote = rz * fx - rx * fz; if (Math.abs(cote) > 0.8 || !A.cote) A.cote = cote < 0 ? -1 : 1;
    const ecart = Math.abs(Math.atan2(cote, av)); A.coin = !bouge && av > 0 && dh < 12 && ecart > 0.35 ? (A.coin || 0) + dt : 0; // dans un coin de l'écran sans que tu le regardes : il repasse derrière
    const gene = A.coin > 1.5 || (bouge || CH.vise) && av + recul > 0 && av < 16 && Math.abs(cote) < (av + recul) * 0.8 + 0.9 || (bouge || CH.vise) && av > -1 && dh < 5, der = dos ? 6.2 : 3, lat = dos ? 1.7 : 0.5, tx = h.x - fx * der - fz * lat * A.cote, tz = h.z - fz * der + fx * lat * A.cote, d = Math.hypot(tx - g.x, tz - g.z);
    A.va = gene || dh > der + 4.5 || A.arret < 1 && d > (A.va ? 0.35 : 1.2);
    if (A.va) {
      v = clamp((d + (bouge ? 1.6 : 0)) * 1.6, gene ? 4.5 : 1.5, 7.5); let nx, nz;
      if (gene) { const a = Math.atan2(cote, av) + A.cote * v * dt / Math.max(dh, 1.6), q = Math.max(1.6, dh + clamp(3.2 - dh, -1, 1) * dt * 4); nx = h.x + q * (Math.cos(a) * fx - Math.sin(a) * fz); nz = h.z + q * (Math.cos(a) * fz + Math.sin(a) * fx); } // il s'écarte en arc de cercle, sans te couper la route
      else { const q = Math.min(1, v * dt / Math.max(d, 0.01)); nx = g.x + (tx - g.x) * q; nz = g.z + (tz - g.z) * q; const ex = nx - h.x, ez = nz - h.z, e = Math.hypot(ex, ez); if (e < 2.6 && e > 0.01) { nx = h.x + ex / e * 2.6; nz = h.z + ez / e * 2.6; } }
      for (const t of trees) { const ex = nx - t.x, ez = nz - t.z, e = Math.hypot(ex, ez); if (e < 0.8 && e > 0.01) { nx = t.x + ex / e * 0.8; nz = t.z + ez / e * 0.8; } }
      if (Math.hypot(nx - g.x, nz - g.z) > 1e-4) m.rotation.y += angle(Math.atan2(nx - g.x, nz - g.z) - m.rotation.y) * Math.min(1, dt * 9); g.x = nx; g.z = nz;
    }
    else m.rotation.y += angle(Math.atan2(h.x - g.x, h.z - g.z) - m.rotation.y) * Math.min(1, dt * 4); // il te fait face
    for (const u of units) if (u.b && u.alive && !u.capt && (u.b.st === 'charge' || u.b.st === 'attaque' && u.b.cible === h) && Math.hypot(u.x - g.x, u.z - g.z) < u.def.radius + 1) { u.stunT = Math.max(u.stunT, 0.9); u.cool = Math.max(u.cool, 1.2); chute(); break; }
  }
  const au = A.sol > 0; m.rotation.x = lerp(m.rotation.x, au ? -1.45 : 0, Math.min(1, dt * 8)); m.position.set(g.x, Math.max(floorY(g.x, g.z), WATER_Y - 1.2) + (au ? 0.3 : 0), g.z); A.vit = animHumain(m.userData, A.an || (A.an = {}), dt, { x: g.x, z: g.z, rot: m.rotation.y, bas: CH.bas && !au }); if (A.vit > 0.3) m.rotation.z = 0; if (au) return;
  if (A.t > 0) return; A.t = 0.4; const proche = units.filter(u => u.b && u.alive && !u.capt && u.b.troupe !== 'visite' && hyp(u, h) < 48);
  if (g.k === 'guylain') guideGuylain(A, proche);
  if (g.k === 'damien') CH.marcAmi = Math.hypot(g.x - h.x, g.z - h.z) < 12;
  if (g.k === 'lucas' && time > (A.sif || 0)) { const u = proche.filter(u => u.b.al > 0.4 && u.b.al < 1).sort((a, b) => b.b.al - a.b.al)[0]; if (u) { A.sif = time + 14; const a = angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw); dit('lucas', '... ' + (Math.abs(a) < 0.6 ? 'Devant.' : Math.abs(a) > 2.4 ? 'Derrière.' : a > 0 ? 'À gauche.' : 'À droite.') + ' ' + u.def.label + '.', 2.6); } }
  const L = proche.filter(u => u.b.cible === h && u.b.st === 'attaque' && hyp(u, h) < 13);
  if (g.k === 'jonah' && !A.fait && L.length) { A.fait = true; const x = (g.x + L[0].x) / 2, z = (g.z + L[0].z) / 2; for (const u of L) { u.b.cible = null; u.b.al = 0.3; u.b.gx = x; u.b.gz = z; u.b.mord = 0; etat(u, 'mange', 10); u.b.sensT = 6; } const o = { k: 'appat', x, z, t: 9, vie: 12, m: objetMesh('appat') }; o.m.position.set(x, floorY(x, z), z); scene.add(o.m); campObj.push(o.m); CH.objets.push(o); dit('jonah', 'TIENS ! Mon déjeuner ! Ragoût de la veille, bon courage à vous !', 4); CH.parleT = time + 8; }
  if (g.k === 'paulin' && !A.fait && L.some(u => u.def.radius < 1.2)) { A.fait = true; for (const u of L) if (u.def.radius < 1.2) { u.b.men = h; u.b.cible = null; u.b.gT = 0; u.b.mord = 0; etat(u, 'fuite', 7); } dit('paulin', 'VROUM ! VROUM ! ... Ils partent. ILS PARTENT ! Vous avez vu ça ?', 4); CH.parleT = time + 8; }
}

// ---- Guylain au travail : il piste, chuchote, porte et couvre ----
const cibleDe = () => { const C = CH.C.cible, L = CH.rempli ? [] : units.filter(u => u.b && u.alive && !u.capt && !u.juv && u.b.troupe !== 'visite' && (!C || C[u.type] && (CH.fait[u.type] || 0) < C[u.type]) && (!CH.C.trophee || candidat(u))); return L.length ? L.reduce((a, u) => hyp(u, CH.h) < hyp(a, CH.h) ? u : a) : null; };
const cote4 = (x, z) => { const a = angle(Math.atan2(x - CH.h.x, z - CH.h.z) - CH.yaw); return Math.abs(a) < 0.6 ? 'devant toi' : Math.abs(a) > 2.4 ? 'derrière toi' : a > 0 ? 'à ta gauche' : 'à ta droite'; };
function conseilGuylain() { // où est la bête, à quelle distance, et d'où vient le vent ; la boussole garde l'endroit trente secondes
  const u = cibleDe(), h = CH.h; if (!u) { if (!CH.rempli) return ''; return 'On a ce qu\'il faut. Le camp est ' + cote4(CH.camp.x, CH.camp.z) + '.'; }
  const d = hyp(u, h), w = Math.hypot(wind.x, wind.z) * d || 1, k = (wind.x * (u.x - h.x) + wind.z * (u.z - h.z)) / w; CH.indice = { x: u.x, z: u.z, r: 6 }; CH.indT = 30;
  return u.def.label + ' ' + cote4(u.x, u.z) + ', ' + (d < 15 ? 'tout près' : 'à ' + Math.round(d / 10) * 10 + ' mètres') + '. ' + (k > 0.5 ? 'Ton odeur part droit sur lui, contourne.' : k < -0.5 ? 'Le vent est pour toi, vas-y.' : 'Vent de côté, reste bas.');
}
function guideGuylain(A, proche) {
  const h = CH.h, g = A.g, pres = Math.hypot(g.x - h.x, g.z - h.z) < 9, L = proche.filter(u => (u.b.st === 'attaque' && u.b.cible === h || u.b.st === 'charge') && hyp(u, h) < 14);
  if (L.length && pres && time > (A.tir || 0)) { // un coup en l'air : les petits détalent, les gros hésitent
    A.tir = time + 90; snd('lourd', g.x, g.z, 0.9); for (const u of L) if (u.def.radius < 1.2) { u.b.men = h; u.b.cible = null; u.b.gT = 0; u.b.mord = 0; etat(u, 'fuite', 6); } else { u.stunT = Math.max(u.stunT, 1.8); u.cool = Math.max(u.cool, 1.8); }
    dit('guylain', pick(['BWARHH ! Dégage, toi ! ... Recule, je te couvre !', 'J\'ai tiré en l\'air ! Bouge, je recharge !', 'Pas lui ! Il me doit une bouteille !']), 3); CH.parleT = time + 6; return;
  }
  if (CH.porte && !A.porte && pres) { A.porte = true; CH.porte = false; dit('guylain', 'Donne, je la porte. Garde les mains libres.', 3.4); CH.parleT = time + 5; return; }
  if (time < CH.parleT || CH.menace >= 2) return;
  const u = proche.find(u => !A.vus.has(u.type) && VUE[u.type] && Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.6 && voit(u, h));
  if (u) { const t = u.type; A.vus.add(t); dit('guylain', VUE[t], 4.6); CH.parleT = time + 13; if (POINT_FAIBLE[t]) later(5.2, () => { if (CH && CH.ami === A && h.alive && CH.menace < 2 && !CH.pause) dit('guylain', 'Où viser : ' + POINT_FAIBLE[t][0].toLowerCase() + POINT_FAIBLE[t].slice(1), 4.6); }); return; }
  if (time > (A.piste ?? (A.piste = time + 6)) && CH.menace < 0.5) { A.piste = time + 80; const c = cibleDe(); if (c && hyp(c, h) > 25) { dit('guylain', conseilGuylain(), 4.2); CH.parleT = time + 8; } }
}

// ---- Chef d'orchestre ----
function initHumour() {
  Object.assign(CH, { bulles: [], ami: null, vis: null, visT: rnd(14, 30), sayT: 6, parleT: 9, vu: {}, dejaR: {}, j0: 0, hp0: CH.h.hp, tir0: 0, tou0: 0, rates: 0, imm: 0, marcAmi: false }); if (SIM) return;
  const g = CH.gens.find(g => g.k === CH.reg.ami); if (g) CH.ami = { g, vus: new Set() }; for (const q of CH.gens) q.m.rotation.order = 'YXZ';
}
function reagis(e, pr) { // pr : passe devant le délai normal
  if (time < CH.parleT - (pr ? 6 : 0) || time < (CH.vu[e] || 0)) return; const a = CH.ami && CH.ami.parti && !(CH.ami.sol > 0) ? CH.ami.g.k : null, D = CH.dejaR[e] || (CH.dejaR[e] = []); let L = REAC[e].filter(r => !D.includes(r)); if (!L.length) { D.length = 0; L = REAC[e]; }
  const M = L.filter(r => r[0] === a), r = M.length && Math.random() < 0.75 ? pick(M) : pick(L.filter(r => r[0] !== a && (!QUETES[r[0]] || CH.gens.some(g => g.k === r[0]))) || L) || pick(L); D.push(r); CH.vu[e] = time + 45; CH.parleT = time + 11; later(0.7, () => { if (CH && CH.h.alive && !CH.pause) dit(...r); });
}
function stepHumour(dt) {
  if (SIM || !CH.bulles) return; const h = CH.h; for (let i = CH.bulles.length - 1; i >= 0; i--) if ((CH.bulles[i].t -= dt) <= 0) CH.bulles.splice(i, 1);
  if (CH.auto && CH.auto.choc > 0) { CH.auto.choc -= dt; CH.auto.m.rotation.z = CH.auto.choc > 0 ? Math.sin(CH.auto.choc * 30) * 0.07 * CH.auto.choc : 0; } if (!h.alive) return; stepAmi(dt); stepVisite(dt);
  const dc = Math.hypot(h.x - CH.camp.x, h.z - CH.camp.z);
  if (!CH.vis && dc < 38 && CH.menace < 1 && MAP > 60 && !CH.visF && (CH.visT -= dt) <= 0) { if (lanceVisite()) CH.visF = true; else { CH.visT = 6; recit().vis++; } }
  if (dc < 15 && !CH.vis && CH.menace < 1 && time > CH.parleT && (CH.sayT -= dt) <= 0) { CH.sayT = 75; const R = recit(); for (let i = 0; i < SAYNETES.length; i++) { const S = SAYNETES[R.say++ % SAYNETES.length]; if (S.every(([k]) => CH.gens.some(g => g.k === k && Math.hypot(g.x - CH.camp.x, g.z - CH.camp.z) < 20))) { scene2(S); break; } } }
  // ce qui vient de se passer
  if (CH.tirs !== CH.tir0) { CH.tir0 = CH.tirs; CH.rates = CH.touches !== CH.tou0 ? 0 : CH.rates + 1; CH.tou0 = CH.touches; CH.imm = 0; if (CH.rates >= 3) { CH.rates = 0; reagis('rate'); } }
  if (CH.journal.length !== CH.j0) { CH.j0 = CH.journal.length; const j = CH.journal[CH.j0 - 1]; if (j) reagis(j.capt ? 'dort' : j.type === 'compy' ? 'compy' : j.tete ? 'tete' : j.dist > 55 ? 'loin' : 'prise', true); }
  if (h.hp < CH.hp0 - 0.5) reagis(h.hp < h.maxHp * 0.35 ? 'mourant' : 'blesse', true); CH.hp0 = h.hp;
  CH.imm = CH.v > 0.3 || dc < 9 || CH.menace > 0.3 ? 0 : CH.imm + dt; if (CH.imm > 28) { CH.imm = 0; reagis('immobile'); }
  if ((CH.humT = (CH.humT || 0) - dt) > 0) return; CH.humT = 0.5;
  if (CH.essouffle) reagis('souffle'); if (inWaterAt(h.x, h.z)) reagis('eau'); if (CH.nuit > 0.7 && !CH.nuitD) { CH.nuitD = true; CH.vu.nuit = 0; later(7, () => CH && reagis('nuit')); } if (CH.lieux.some(l => l.k === 'nid' && l.fait) && !CH.oeufD) { CH.oeufD = true; reagis('oeuf', true); }
  for (const u of units) if (u.b && u.alive && !u.capt) { const d = hyp(u, h); if (u.b.st === 'elan' && u.b.cible === h && d < 30) reagis('charge', true); else if (u.b.st === 'mange' && d < 40 && units.some(o => o.b && !o.alive && hyp(o, u) < 5) && voit(u, h)) reagis('repas'); else if (u.stunT > 3.5 && u.stunT < 100 && d < 60) reagis('piege'); }
}
function epitaphe(r) {
  if (r.ok) return ''; const [k, t] = CH.h.alive ? pick(LACHE) : pick(Math.random() < 0.7 && r.tueur && EPITAPHES[r.tueur.type] || EPITAPHE_DE_BASE); return (CH.h.alive ? '' : '<h3>Éloge funèbre</h3>') + dialogue([[k, t]]);
}
const blocAmi = n => `${n ? `<h3>${n}Le compagnon</h3>` : ''}${cartesAmi()}<p class="dim">${AMIS[REG.ami].desc}</p>`;
const blocBestiaire = S => { const V = new Set([...Object.keys(S.troph), ...recit().vus]), L = Object.keys(BESTIAIRE); return `<h3>Bestiaire annoté : ${L.filter(t => V.has(t)).length} sur ${L.length}</h3><p class="dim">Une fiche s'ouvre quand tu rapportes l'espèce ou que tu l'observes pour Guylain.</p>` + L.filter(t => V.has(t)).map(t => `<div class="replique">${img(t)}<div><b class="or">${DEFS[t].label}</b><p>${BESTIAIRE[t][0]}</p><p class="dim">${ic('mire')} ${POINT_FAIBLE[t]}</p>${DIMO[t] ? `<p class="dim">Mâle et femelle : ${DIMO[t].t}</p>` : ''}<p class="note">${BESTIAIRE[t][1]}</p></div></div>`).join(''); };
