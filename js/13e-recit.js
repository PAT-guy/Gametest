// ================= Récit : personnages, chapitres, carnet perdu =================
// L'histoire se joue avec les règles de la chasse à pied. Un chapitre est un contrat réglé
// d'avance, avec des dialogues avant et après et des messages radio pendant la sortie.
const PERSOS = {
  mathilde: { nom: 'Mathilde Garance', role: 'Intendante de Port-Refuge', c: '#ffd35c', bio: 'Elle compte tout : les sacs de farine, les cartouches, les absents. Quarante et un ans que sa mère a débarqué ici avec quatre cents naufragés. Elle en tient encore la liste.', o: { skin: 0xf4d3b0, hair: 0xc8c8cc, long: true, hatK: 'aucun', hat: 0x5d3b2a, face: 'lunettes', vest: 0x8e2c25, shirt: 0xf4e8c1, pants: 0x4a4a52, gun: 'carnet' } },
  barnabe: { nom: 'Barnabé Roc', role: 'Pisteur', c: '#a8dc62', bio: 'Trente ans de forêt, une oreille en moins. Il parle peu des bêtes qu\'il a tuées, et beaucoup de celle qui l\'a laissé partir.', o: { skin: 0xb8814e, hair: 0xc8c8cc, hatK: 'stetson', hat: 0x5d3b2a, face: 'barbe', big: 1.18, vest: 0x3e6b2f, shirt: 0xb8814e, pants: 0x5d3b2a, pack: 'sac', packC: 0x6b5a3e, gunLen: 1.6, gunW: 0.08, gun: 'lunette' } },
  ines: { nom: 'Inès Kessler', role: 'Vétérinaire', c: '#8cc5d6', bio: 'Elle soigne les bœufs du port et, la nuit, ouvre des dinosaures sur la table de la cantine. Elle préfère qu\'on les lui rapporte vivants.', o: { skin: 0x8a5a3a, hair: 0x1a1c2c, long: true, hatK: 'croix', hat: 0xf4e8c1, vest: 0xf4e8c1, shirt: 0x3b6d8f, pants: 0x3b6d8f, big: 0.92, pack: 'soin', gun: 'croix' } },
  lou: { nom: 'Lou', role: 'Radio du camp', c: '#e8743b', bio: 'Quinze ans, une antenne bricolée avec un parapluie. Lou écoute la forêt toute la nuit et jure qu\'elle répond.', o: { skin: 0xe0b07a, hair: 0xc4452e, hatK: 'casque', hat: 0x3b6d8f, vest: 0xe8743b, shirt: 0xf4e8c1, pants: 0x4a4a52, big: 0.84, gun: 'carnet' } },
  vauquelin: { nom: 'Commandant Vauquelin', role: 'Chef de la garnison', c: '#ff6a55', bio: 'Il a perdu onze hommes à la Gorge Noire et n\'a jamais dit pourquoi il les y avait envoyés. Il veut une tête à clouer sur la porte du port.', o: { skin: 0xf4d3b0, hair: 0x744630, hatK: 'colonial', hat: 0xf4e8c1, face: 'moustache', big: 1.08, vest: 0x4a3a5a, shirt: 0xf2c14e, pants: 0x1a1c2c, gunLen: 1.15, gunW: 0.09, gun: 'fusil' } },
  helene: { nom: 'Hélène Varenne', role: 'Géologue, disparue il y a douze ans', c: '#e0b07a', bio: 'Partie étudier le Vieux Cratère avec cinq personnes et trois mois de vivres. On n\'a retrouvé que des pages, une par une.', o: { skin: 0xe0b07a, hair: 0x744630, long: true, hatK: 'stetson', hat: 0xe0b07a, vest: 0xb8814e, shirt: 0xf4e8c1, pants: 0x6b5a3e, big: 0.95, pack: 'sac', packC: 0x3b6d8f, gun: 'carnet' } },
};
for (const k in PERSOS) DEFS['p_' + k] = { key: 'p_' + k, team: 'hunters', label: PERSOS[k].nom, cost: 0, desc: '', build: () => buildHunter(Object.assign({ gunLen: 1, gunW: 0.09, sleeve: true }, PERSOS[k].o)), hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.45, passive: true };
const portrait = k => `<img class="portrait" src="${k === 'toi' ? (delete icons.chasseur, delete protos.chasseur, icon('chasseur', true)) : icon('p_' + k, true)}" alt="">`;

// Contrat sans gibier imposé : on cherche des lieux.
CONTRATS.expedition = { nom: 'Expédition', risque: 'Exploration', desc: 'Pas de gibier demandé. Atteins les deux promontoires et les ossements de géant, puis rentre. Territoire vaste obligatoire.', cible: null, lieux: { cairn: 2, os: 1 }, faune: { gallimimus: 2, parasaurolophus: 2, triceratops: 1, raptor: 3, dilophosaurus: 1 } };

const PAGES = [
  ['Jour 3', 'Débarqués à l\'ouest des Roselières. Le basalte est jeune, à peine altéré. Quelqu\'un a planté des pieux ici avant nous, très anciens. Personne au port ne veut en parler.'],
  ['Jour 8', 'Les parasaurolophus chantent au crépuscule. Nous avons noté trois appels : un pour l\'eau, un pour le danger. Le troisième, ils ne le poussent que tournés vers le cratère.'],
  ['Jour 15', 'Mesuré la mare du sud : 31 degrés. Hier, 29. Le sol chauffe par en dessous. Rien d\'alarmant sur une île volcanique. Je le note quand même.'],
  ['Jour 22', 'Trouvé un nid enfoui dans du sable tiède, au bord d\'une fumerolle. La mère ne couve pas, la terre le fait pour elle. Voilà pourquoi ils tiennent tant à ces pentes.'],
  ['Jour 27', 'Bois Muet mérite son nom. Pas un oiseau. Dans les creux, la flamme de ma lampe s\'éteint à hauteur du genou. Du gaz carbonique, plus lourd que l\'air. Nous dormons désormais sur les hauteurs.'],
  ['Jour 31', 'Un troupeau entier couché dans la cuvette, sans une blessure. Trente bêtes. Jules a voulu descendre voir. Nous l\'avons remonté à temps.'],
  ['Jour 40', 'Les mares de l\'est sont à 44 degrés. Les herbivores descendent vers la côte. Ils n\'attaquent personne, ils cherchent de l\'air et de l\'eau fraîche. Le port est simplement sur leur route.'],
  ['Jour 46', 'Le grand mâle nous suit depuis cinq jours. Il ne charge pas. Il se place entre nous et la cuvette, et il gronde quand nous avançons.'],
  ['Jour 47', 'J\'ai compris ce matin. Il a perdu une portée dans le gaz. Il chasse tout ce qui respire hors de ce vallon, nous compris. Le roi ne garde pas un territoire, il garde une tombe.'],
  ['Jour 52', 'Le commandant est venu avec onze hommes. Je lui ai montré la lampe qui s\'éteint. Il a répondu qu\'on ne recule pas devant une odeur. Ils campent dans la Gorge Noire ce soir.'],
  ['Jour 53', 'Aucun coup de feu cette nuit. Ils sont tous couchés près de leur feu éteint. Lui seul dormait sur la crête. Il m\'a demandé de ne rien écrire.'],
  ['Jour 60', 'Le col est ouvert, l\'air y est bon et la vallée du nord est vide. S\'ils passaient par là, plus une bête n\'approcherait du port. Il suffirait de ne pas tuer celui qui connaît le chemin.'],
];

const CHAPITRES = [
  { titre: 'Le garde-manger', carte: 'vallee', contrat: 'repas', but: 'Rapporter quatre gallimimus.',
    avant: [['mathilde', 'Tu es la nouvelle recrue ? Bien. J\'ai six cents bouches et onze jours de farine.'], ['mathilde', 'Quatre gallimimus. Pas trois et une bonne histoire.'], ['barnabe', 'Marche contre le vent. Regarde le sol plus souvent que l\'horizon, c\'est lui qui parle.'], ['lou', 'Et garde ta radio allumée ! Je m\'appelle Lou. Je serai la voix dans ton oreille.']],
    radio: { debut: ['lou', 'Ici le camp. Tu me reçois ? Dis oui. Bon, tu ne peux pas répondre, j\'ai oublié.'], prise: ['barnabe', 'Un de fait. Les autres t\'ont entendu, laisse-leur le temps d\'oublier.'], fini: ['mathilde', 'Le compte est bon. Rentre avant que ça ne tourne.'] },
    apres: [['mathilde', 'Quatre. Tu sais compter, c\'est déjà rare.'], ['barnabe', 'Drôle d\'endroit pour des gallimimus. D\'habitude, on les trouve à trois jours de marche, vers l\'est.']] },
  { titre: 'Le chant du marais', carte: 'marais', contrat: 'cretes', but: 'Rapporter deux parasaurolophus.',
    avant: [['ines', 'Des parasaurolophus sont arrivés dans les Roselières. Ils n\'ont rien à y faire en cette saison.'], ['ines', 'Mathilde veut la viande. Moi, je veux voir leurs poumons.'], ['lou', 'Cette nuit, je les ai entendus sur ma fréquence. Trois notes, toujours les mêmes. On aurait dit un appel.']],
    radio: { debut: ['ines', 'Si tu lis leurs traces, regarde le sens. Je parie qu\'elles viennent toutes de l\'est.'], nuit: ['lou', 'Ils recommencent. Tu les entends ? Trois notes.'], fini: ['ines', 'Ça me suffit. Ramène-les, je prépare la table.'] },
    apres: [['ines', 'Les poumons sont irrités, et les pattes brûlées sous la corne. Pas par un feu. Par le sol.'], ['mathilde', 'Le sol ne brûle pas, docteur.'], ['ines', 'Celui-ci, si.']] },
  { titre: 'Les affamés', carte: 'meandres', contrat: 'meute', but: 'Éliminer six raptors.',
    avant: [['vauquelin', 'Six raptors rôdent autour des Méandres. Deux bûcherons ne sont pas rentrés.'], ['vauquelin', 'Je ne demande pas d\'étude. Je demande six cadavres.'], ['barnabe', 'Des raptors si près des maisons, c\'est qu\'ils suivent leur gibier. Pose un appât et attends. La patience tue mieux que le plomb.']],
    radio: { debut: ['vauquelin', 'Pas de quartier. Tu me fais un rapport au retour.'], prise: ['barnabe', 'Il y en a toujours un que tu ne vois pas. C\'est celui-là qu\'il faut chercher.'], fini: ['lou', 'C\'est fini ? Dis-moi que c\'est fini. Rentre, il y a de la soupe.'] },
    apres: [['barnabe', 'Tous maigres. J\'ai vu ça une seule fois, il y a douze ans. L\'année où Hélène Varenne est partie au cratère.'], ['vauquelin', 'Cette femme est morte d\'imprudence. Le sujet est clos.'], ['lou', 'Pourquoi il devient tout rouge quand on parle d\'elle ?']] },
  { titre: 'Un patient de six tonnes', carte: 'badlands', contrat: 'cornes', arme: 'aiguille', vivant: true, but: 'Endormir un tricératops. Il doit rester vivant : prends le fusil hypodermique.',
    avant: [['ines', 'J\'ai besoin d\'un tricératops vivant. Je veux son sang avant que l\'air du port ne le nettoie.'], ['ines', 'Prends le fusil hypodermique. Tête et flancs, plusieurs fléchettes. S\'il meurt, il faudra en trouver un autre.'], ['barnabe', 'Quand il gratte le sol, tu as moins d\'une seconde. Saute de côté, jamais en arrière.']],
    radio: { debut: ['ines', 'Vivant, j\'insiste. Mort, il ne m\'apprend rien.'], fini: ['ines', 'Il dort ? Parfait. Il se réveillera dans une heure, furieux et en bonne santé. Rentre.'] },
    apres: [['ines', 'Du gaz carbonique plein le sang. Ces animaux ont respiré quelque chose qui sort de terre.'], ['ines', 'Ils ne nous envahissent pas. Ils fuient.'], ['mathilde', 'Ils fuient quoi ?'], ['barnabe', 'Hélène l\'avait écrit. Il faut retrouver son camp.']] },
  { titre: 'Sur les pas de Varenne', carte: 'canyon', contrat: 'expedition', but: 'Atteindre les deux promontoires et les ossements de géant.',
    avant: [['barnabe', 'Hélène montait toujours sur les hauteurs. Trouve les cairns, ils sont d\'elle. Et cherche les grands os, elle campait à côté.'], ['vauquelin', 'La Gorge Noire est interdite. Sur mon ordre.'], ['mathilde', 'Et les vivres sont sous le mien, commandant. L\'expédition part.']],
    radio: { debut: ['lou', 'La réception est mauvaise ici. Si je ne parle plus, ce n\'est pas que je boude.'], lieu: ['barnabe', 'Un de ses cairns. Elle les montait toujours face à l\'air propre. Continue.'], nuit: ['lou', 'Il y a une vieille balise sur ma fréquence. Elle émet encore. Douze ans après.'], fini: ['barnabe', 'C\'est bien son camp. Rentre, et ne traîne pas dans les creux.'] },
    apres: [['lou', 'Onze gourdes. Onze, avec les noms de la garnison gravés dessus.'], ['vauquelin', 'Ils campaient trop bas. Je dormais sur la crête. Elle m\'avait prévenu.'], ['vauquelin', 'J\'ai dit que c\'était le roi. Il fallait bien que ce soit quelqu\'un.'], ['mathilde', 'Douze ans que les veuves maudissent une bête.']] },
  { titre: 'Le gardien', carte: 'badlands', contrat: 'roi', but: 'Affronter le roi. L\'abattre ou l\'endormir : c\'est toi qui choisis.',
    avant: [['vauquelin', 'Il descend vers le port avec ce qui reste du troupeau. Coupable ou non, il tuera. Abats-le.'], ['ines', 'Endors-le. Barnabé dit qu\'il connaît le passage vers la vallée du nord. S\'il remonte, les autres suivront.'], ['barnabe', 'Il y a trente ans, il m\'a pris une oreille et m\'a laissé vivre. J\'étais au bord d\'une cuvette. J\'ai mis tout ce temps à comprendre.'], ['mathilde', 'Je ne te donne pas d\'ordre. Choisis ton arme, on saura ce que tu as décidé.']],
    radio: { debut: ['lou', 'Tout le port est sur la fréquence. Personne ne parle.'], nuit: ['barnabe', 'Il te sent de très loin. Mais si tu ne bouges plus, il te perd. C\'est comme ça que j\'ai survécu.'], fini: ['lou', 'On n\'entend plus rien. C\'est terminé ? Rentre.'] },
    apres: [] },
];
const FINS = {
  tue: { titre: 'La tête sur la porte', t: [['vauquelin', 'La voilà, ma porte. Je croyais que ça me ferait quelque chose.'], ['barnabe', 'Les troupeaux tournent en rond dans la plaine. Ils attendent quelqu\'un pour les mener.'], ['ines', 'Le port tiendra l\'hiver, avec beaucoup de cartouches. Après, je ne sais pas.'], ['lou', 'Les trois notes, je les entends encore, la nuit. Plus personne n\'y répond.']], p: 'Port-Refuge est sauf pour cette saison. Le passage du nord reste vide.' },
  dort: { titre: 'Le passage du nord', t: [['ines', 'Il s\'est levé à l\'aube. Il a regardé le port un long moment, puis il a pris vers le col.'], ['barnabe', 'Ils le suivent. Tous. Je n\'avais jamais vu des raptors et des gallimimus sur la même piste.'], ['vauquelin', 'J\'ai rayé son nom du monument. J\'y ai fait graver le mien, à la place qui convient.'], ['lou', 'Trois notes, ce matin. Et cette fois, une réponse, très loin au nord.']], p: 'Les mares du port refroidissent. Sur la carte, Mathilde a écrit un nouveau nom au nord : vallée Varenne.' },
};
const REPLIQUES = { // au camp : une phrase par personnage selon le chapitre en cours
  mathilde: ['Rapporte-moi de quoi remplir la chambre froide.', 'Les pêcheurs disent que l\'eau du bassin est tiède. En cette saison.', 'Vauquelin veut doubler les rondes. Avec quels hommes ?', 'Inès réclame un tricératops vivant. J\'ai dû relire la demande deux fois.', 'Ma mère disait que cette île nous avait laissés entrer. Elle n\'a jamais dit pour combien de temps.', 'Quoi que tu décides, je tiendrai le registre. Quelqu\'un doit le faire.', 'On compte autrement, maintenant. On compte ceux qui restent.'],
  barnabe: ['Accroupi dans les herbes, on te voit à sept mètres. Debout au soleil, à trente.', 'Les empreintes noires sont fraîches. Les brunes ont refroidi.', 'Un raptor blessé fuit. Un raptor en bande revient.', 'Mets un tronc entre lui et toi. Deux, c\'est mieux.', 'Hélène chantait faux. C\'est ce qui me manque le plus.', 'S\'il vient, ne bouge pas. Pas un cil. Il ne voit que ce qui court.', 'Je crois que je vais enfin dormir.'],
  ines: ['Si tu en trouves un malade, ne le mange pas. Apporte-le-moi.', 'Leurs traces viennent toutes de l\'est. Toutes.', 'Ces raptors ont le ventre vide depuis des semaines.', 'Vise le flanc, attends, recommence. Il ne faut pas se presser.', 'Le gaz carbonique n\'a pas d\'odeur. On s\'assied, on a sommeil, et c\'est fini.', 'Le fusil hypodermique est graissé. Je dis ça, je ne dis rien.', 'J\'ai une carte de la vallée du nord, dessinée par Hélène. Elle est exacte au mètre près.'],
};
const recit = () => SAVE.chasse.recit || (SAVE.chasse.recit = { chap: 0, fin: null, fins: {}, pages: [] });
const chapitre = () => CH && CH.reg.recit !== undefined ? CHAPITRES[CH.reg.recit] : null;

// ---- Pendant la sortie ----
function radio(k) { const c = chapitre(), r = c && c.radio[k]; if (!r || CH.dits[k]) return; CH.dits[k] = 1; later(k === 'debut' ? 5.5 : 2.6, () => { if (CH && CH.h.alive) parle(r[0], r[1], 6.5); }); }
function parle(qui, txt, t = 5) { say(PERSOS[qui].nom + ' : ' + txt, t); snd('radio'); }
SND.radio = (t, v) => { noise(t, 0.05, v * 0.12, 'highpass', 2600); tone(t + 0.06, 0.04, v * 0.08, 'square', 900, 1200); };
function initRecit() {
  const R = recit(); CH.dits = {}; CH.gens = []; CH.pagesVues = [];
  if (!SIM) { let i = 0; for (const [k, dx, dz] of [['mathilde', 3.9, -3], ['barnabe', -4.1, -1.2], ['ines', 4.4, 0.6]]) { const x = CH.camp.x + dx, z = CH.camp.z + dz; if (inWaterAt(x, z)) continue; const m = makeMesh('p_' + k); m.userData.mat.userData.tag.value = 1; m.position.set(x, floorY(x, z), z); m.rotation.y = Math.PI + i++ * 0.5; scene.add(m); campObj.push(m); CH.gens.push({ k, x, z, m, base: m.rotation.y }); } }
  if (MAP > 60 && R.pages.length < PAGES.length) { // une à deux pages du carnet par grand territoire
    for (let n = 0; n < Math.min(2, PAGES.length - R.pages.length); n++) { const p = placeLibre(i => { const x = rnd(-MAP + 14, MAP - 14), z = rnd(-MAP + 14, MAP - 14); return Math.hypot(x - CH.camp.x, z - CH.camp.z) > 28 && CH.lieux.every(l => Math.hypot(l.x - x, l.z - z) > 24 - i * 0.03) ? [x, z] : [999, 0]; }, 0.9, 600); if (p) { const l = { k: 'page', x: p[0], z: p[1], fait: false }; CH.lieux.push(l); if (!SIM) poseLieu(l); } }
  }
  radio('debut');
}
LIEUX.page = { nom: 'Page du carnet', ic: '§', c: '#f4e8c1', r: 2.4, e: 'ramasser la page' };
function prendsPage() { const R = recit(), n = PAGES.findIndex((_, i) => !R.pages.includes(i)); if (n < 0) return; R.pages.push(n); CH.pagesVues.push(n); if (!SIM) save(); snd('clic'); say('Carnet de Varenne, ' + PAGES[n][0].toLowerCase() + '. ' + PAGES[n][1], 14); }
function stepRecit(dt) {
  const h = CH.h; CH.voisin = null; if (!h.alive) return;
  for (const g of CH.gens) { const d = Math.hypot(g.x - h.x, g.z - h.z); if (d < 2.4 && (!CH.voisin || d < CH.voisin.d)) { CH.voisin = g; g.d = d; } const a = d < 9 ? Math.atan2(h.x - g.x, h.z - g.z) : g.base; g.m.rotation.y += angle(a - g.m.rotation.y) * Math.min(1, dt * 4); g.m.userData.head.rotation.y = Math.sin(time * 0.7 + g.x) * 0.2; }
  if (CH.journal.length) radio('prise'); if (CH.rempli) radio('fini'); if (CH.nuit > 0.6) radio('nuit'); if (CH.lieux.some(l => l.fait && l.k === 'cairn')) radio('lieu');
  const L = CH.C.lieux; if (L && !CH.rempli && Object.keys(L).every(k => faitLieux(k) >= L[k])) { CH.rempli = true; later(chapitre() ? 9 : 3, () => say('Expédition accomplie. Rentre au camp.', 4)); }
}
const faitLieux = k => CH.lieux.filter(l => l.k === k && l.fait).length;
function parleVoisin() { const g = CH.voisin; g.n = (g.n || 0) + 1; const R = recit(), L = REPLIQUES[g.k], c = chapitre(), i = c ? CHAPITRES.indexOf(c) : Math.min(R.chap, L.length - 1); parle(g.k, L[g.n % 2 ? i : (i + g.n) % (i + 1)], 5.5); }

// ---- Écrans ----
const dialogue = L => '<div class="dialogue">' + L.map(([k, t]) => `<div class="replique">${portrait(k)}<div><b style="color:${PERSOS[k].c}">${PERSOS[k].nom}</b><p>${t}</p></div></div>`).join('') + '</div>';
function ongletRecit() {
  const R = recit(), fini = R.chap >= CHAPITRES.length, c = CHAPITRES[Math.min(R.chap, CHAPITRES.length - 1)], F = R.fin && FINS[R.fin];
  return `${R.chap === 0 ? '<p>Port-Refuge, sur une île que les cartes ignorent. Six cents habitants, une palissade, et des bêtes qui se rapprochent. On vient de t\'engager pour la chasse.</p>' : ''}
    ${fini ? `<h3>Récit terminé : ${F ? F.titre : ''}</h3><p>${F ? F.p : ''}</p><p class="dim">Fins vues : ${Object.keys(R.fins).length} sur 2.</p><div class="rang"><button class="pxb" id="recDernier">Rejouer le dernier chapitre</button><button class="pxb" id="recZero">Recommencer l'histoire</button></div>`
    : `<h3>Chapitre ${R.chap + 1} sur ${CHAPITRES.length} : ${c.titre}</h3>${dialogue(c.avant)}<p><b class="or">But.</b> ${c.but}</p><p class="dim">Terrain : ${MAPS[c.carte].name}. ${c.vivant ? '' : 'Arme : ' + ARMES[REG.arme].nom + ' (à changer dans l\'onglet La chasse). '}Difficulté : ${CH_DIFF[REG.diff].nom}.</p><div class="rang"><button class="pxb go" id="recGo">Jouer ce chapitre</button></div>`}
    <h3>Carnet de Varenne : ${R.pages.length} page(s) sur ${PAGES.length}</h3>${R.pages.length ? R.pages.slice().sort((a, b) => a - b).map(i => `<p class="page"><b>${PAGES[i][0]}.</b> ${PAGES[i][1]}</p>`).join('') : '<p class="dim">Des pages sont dispersées sur les territoires vastes. Elles ont le signe § sur la boussole.</p>'}
    <h3>Personnages</h3>${Object.keys(PERSOS).map(k => `<div class="replique">${portrait(k)}<div><b style="color:${PERSOS[k].c}">${PERSOS[k].nom}</b> <span class="dim">${PERSOS[k].role}</span><p>${PERSOS[k].bio}</p></div></div>`).join('')}`;
}
let regLibre = null; // réglages de chasse libre, mis de côté pendant un chapitre
function lanceChapitre(i) { const c = CHAPITRES[i]; regLibre = regLibre || Object.assign({}, REG); Object.assign(REG, { recit: i, contrat: c.contrat, carte: c.carte, meteo: 'cycle', taille: 'vaste' }); if (c.arme) REG.arme = c.arme; demarreChasse(); }
function rendReglages() { if (!regLibre) return; const vue = REG.vue; for (const k in REG) delete REG[k]; Object.assign(REG, regLibre, { vue }); regLibre = null; }
function lieRecit() {
  on('recGo', () => lanceChapitre(recit().chap)); on('recDernier', () => { recit().chap = CHAPITRES.length - 1; save(); showChasse('recit'); }); on('recZero', () => { const R = recit(); R.chap = 0; R.fin = null; save(); showChasse('recit'); });
}
function clotChapitre(r) { // appelé au bilan : fait avancer l'histoire et renvoie la scène de fin
  const c = chapitre(); if (!c) return ''; const i = CHAPITRES.indexOf(c), R = recit(); if (!r.ok) return '<p class="dim">Le chapitre n\'est pas terminé. Tu peux le recommencer.</p>';
  let h = dialogue(c.apres); if (i === CHAPITRES.length - 1) { const k = r.journal.some(j => j.type === 'trex' && j.capt) ? 'dort' : 'tue', F = FINS[k]; R.fin = k; R.fins[k] = 1; h = `<h2>${F.titre}</h2>${dialogue(F.t)}<p>${F.p}</p>`; }
  R.chap = Math.max(R.chap, i + 1); r.succes = (r.succes || []).concat(checkAch({})); save(); return h;
}
