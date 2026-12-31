// ================= Livre trois : la succession, le réveillon, le corbillard, la cuvée =================
Object.assign(CONTRATS, {
  succession: { nom: 'La succession', recit: true, risque: 'Dangereux', desc: 'Trois effets personnels à reprendre dans trois repaires.', cible: null, lieux: { effet: 3 }, faune: { gallimimus: 2, iguanodon: 2 } },
  reveillon: { nom: 'Le menu', recit: true, risque: 'Tendu', desc: 'Le réveillon de Jonah. Aucune balle dans la tête : il la sert entière.', sansTete: true, cible: { gallimimus: 2, parasaurolophus: 1, pachycephalosaurus: 1 }, faune: { gallimimus: 2, parasaurolophus: 2, pachycephalosaurus: 1, oviraptor: 3, dilophosaurus: 1 } },
  corbillard: { nom: 'Le cortège', recit: true, risque: 'Dangereux', desc: 'Escorter le corbillard jusqu\'au col.', escorte: true, cible: null, faune: { gallimimus: 2, iguanodon: 2 } },
  cuvee: { nom: 'La cuvée', recit: true, risque: 'Mortel', desc: 'Endormir le spinosaure de la cave. Quatorze fléchettes, pas une de plus.', vivant: true, cible: { spinosaurus: 1 }, faune: { gallimimus: 2, parasaurolophus: 1, compy: 2 } },
});

// ---- Les effets du défunt ----
const EFFETS = ['Le monocle de Vauquelin. Le verre est intact, le propriétaire moins.', 'Son dentier. Il sourit encore, c\'est le seul du dossier.', 'Son testament : « Je lègue tout à la personne qui prouvera que je suis mort. » Adrien commence à transpirer.'];
LIEUX.effet = { nom: 'Effet personnel', ic: '✝', c: '#f4e8c1', r: 3, e: 'récupérer l\'effet',
  forme(put) { put(Box(0.9, 0.5, 0.6), 0x3b2a22, 0, 0.25, 0); put(Box(0.94, 0.08, 0.64), 0xf2c14e, 0, 0.52, 0); put(Box(0.07, 1.5, 0.07), 0x5d3b2a, -0.6, 0.75, 0); put(Box(0.6, 0.35, 0.04), 0xf4e8c1, -0.6, 1.5, 0); },
  agir(l) { if (l.m) scene.remove(l.m); const n = faitLieux('effet'); snd('clic'); say(EFFETS[Math.min(2, Math.max(0, n - 1))], 7); if (n === 1) later(7.5, () => { if (CH) parle('guylain', 'Tu savais qu\'un raptor peut te regarder dix minutes avant d\'attaquer ? Voilà. Bonne journée.', 7); }); } };
function debutSuccession() {
  for (const [i, L] of [['raptor', 'raptor', 'raptor'], ['dilophosaurus', 'dilophosaurus'], ['allosaurus']].entries()) {
    const l = ajouteLieu('effet', 45, 42); if (!l) continue; l.vu = true;
    for (const t of L) { const p = placeLibre(k => { const a = rnd(6.28), d = 7 + rnd(5) + k * 0.02; return [l.x + Math.cos(a) * d, l.z + Math.sin(a) * d]; }, DEFS[t].radius, 300); if (p) { const u = ajouteBete(t, p[0], p[1], 'succ' + i); u.b.sx = u.b.gx = l.x; u.b.sz = u.b.gz = l.z; } }
  }
}

// ---- Le menu qui change ----
compter = (de => function (u, capt) {
  const menu = CH.C.sansTete, plein = CH.rempli; de(u, capt); if (SIM || u.juv) return;
  if (menu && !plein) {
    if (!capt && u.b.tete && CH.C.cible[u.type]) say('Jonah : « Une balle dans la tête. Je ne sers pas de puzzle. » Elle ne compte pas.', 6);
    const F = CH.fait, n = Object.entries(CH.C.cible).reduce((s, [t, q]) => s + Math.min(q, F[t] || 0), 0);
    if (!CH.gouteur && n >= 2 && !F.pachycephalosaurus && !CH.rempli) { CH.gouteur = true; CH.C = Object.assign({}, CH.C, { cible: { gallimimus: 2, parasaurolophus: 1, oviraptor: 2 } }); later(3, () => { if (CH) parle('jonah', 'J\'ai goûté le premier. Changement de carte, plus de tête dure, deux oviraptors. Discute pas.', 9); }); }
    if (CH.rempli && CH.nuit < 0.6) { CH.bonus += 400; later(4, () => { if (CH) say('Servi avant la nuit : 400 points de pourboire.', 5); }); }
  }
  if (CH.C === CONTRATS.cuvee && capt && u.type === 'spinosaurus') posEtiquettes(u);
})(compter);

// ---- Le corbillard ----
const CORBILLARD = { v: 2.3, loin: 16, gene: 13 };
function debutCorbillard() {
  const A = CH.auto; if (!A) return; const C = CH.camp; let but = null, chemin = null;
  for (let e = 0; e < 12 && !chemin; e++) {
    const p = placeLibre(k => { const a = rnd(6.28), d = 95 - e * 4 - k * 0.05; return [C.x + Math.sin(a) * d, C.z + Math.cos(a) * d]; }, 2, 600); if (!p) continue;
    const P = findPath(A.x, A.z, p[0], p[1], 'sol'); const d = P.length ? P[P.length - 1] : null; if (d && Math.hypot(d.x - p[0], d.z - p[1]) < 3) { but = p; chemin = P.filter(q => !q.cave); }
  }
  if (!chemin) return;
  let total = 0, x = A.x, z = A.z; for (const q of chemin) { total += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; }
  CH.cortege = { p: chemin, i: 0, fait: 0, total: Math.max(1, total), pv: 100, vague: 0, L: [] }; A.loin = true; CH.lieux.push({ k: 'col', x: but[0], z: but[1], fait: false }); if (!SIM) poseLieu(CH.lieux[CH.lieux.length - 1]);
}
LIEUX.col = { nom: 'Le col des adieux', ic: '✝', c: '#ffe08a', r: 0.5, forme(put) { put(Box(0.25, 2.6, 0.25), 0x8a5a3a, 0, 1.3, 0); put(Box(1.4, 0.22, 0.22), 0x8a5a3a, 0, 1.9, 0); put(Box(1.1, 0.3, 0.8), 0x84848e, 0, 0.15, 0.8); } };
function stepCortege(dt) {
  const K = CH.cortege, A = CH.auto, h = CH.h; if (!K || !A || CH.rempli || !h.alive) return;
  K.L = K.L.filter(u => u.alive && !u.capt && units.includes(u));
  const gene = units.some(u => u.b && u.alive && !u.capt && u.b.tmp === 'chasse' && Math.hypot(u.x - A.x, u.z - A.z) < CORBILLARD.gene);
  const roule = !gene && Math.hypot(h.x - A.x, h.z - A.z) < CORBILLARD.loin;
  if (roule) {
    let pas = CORBILLARD.v * dt, x = A.x, z = A.z, dx = 0, dz = 0;
    while (pas > 0 && K.i < K.p.length) { const q = K.p[K.i], d = Math.hypot(q.x - x, q.z - z); if (d <= pas) { x = q.x; z = q.z; pas -= d; K.fait += d; K.i++; } else { dx = (q.x - x) / d; dz = (q.z - z) / d; x += dx * pas; z += dz * pas; K.fait += pas; pas = 0; } }
    gare(x, z); if (dx || dz) A.m.rotation.y = Math.atan2(dx, dz);
  } else if (!gene && time > (K.attendT || 0)) { K.attendT = time + 18; parle('guylain', 'Reste près ! Un mort, ça se laisse pas tout seul, ça s\'ennuie !', 5); }
  const k = K.fait / K.total;
  if (K.vague < [0.22, 0.62].length && k > [0.22, 0.62][K.vague]) {
    const a0 = rnd(6.28), n = K.vague ? 4 : 3; K.vague++;
    for (let i = 0; i < n; i++) { const q = placeLibre(t => { const a = a0 + rnd(-0.4, 0.4) * (1 + t * 0.02), d = 30 + rnd(8) - t * 0.02; return [A.x + Math.sin(a) * d, A.z + Math.cos(a) * d]; }, 0.8, 400); if (q) { const u = ajouteBete('raptor', q[0], q[1], 'deuil' + K.vague); K.L.push(u); } }
    parle(K.vague === 1 ? 'lucas' : 'paulin', K.vague === 1 ? '... Des raptors. Ils n\'ont pas été invités.' : 'Encore eux ! Ils ont pas payé leur billet !', 5); snd('alerte');
  }
  for (const u of K.L) { const d = Math.hypot(u.x - A.x, u.z - A.z), st = u.b.st;
    if (st === 'calme' || st === 'guet' || st === 'mange' || st === 'repos') { u.b.gx = A.x; u.b.gz = A.z; etat(u, 'cherche', 10); u.b.vite = time + 10; }
    if (d < 6) { K.pv = Math.max(0, K.pv - dt * 3); if (time > (K.tapeT || 0)) { K.tapeT = time + 1.4; snd('tole', A.x, A.z, 0.8); A.choc = 0.4; } } }
  if (K.pv <= 0 && !K.casse) { K.casse = true; CH.bonus -= 200; parle('guylain', 'Ils ont éventré le Kurwa ! Les bouteilles ! Pas la moto, les BOUTEILLES ! 200 points de ma poche, enfin, de la tienne.', 8); }
  if (K.i >= K.p.length) { CH.rempli = true; const p = Math.round(4 * K.pv); CH.bonus += p; snd('renfort'); say(`Le convoi est au col. Corbillard à ${Math.round(K.pv)} %, prime de ${p} points. Rentre au camp.`, 7); later(3, () => { if (CH) parle('paulin', '« Une grande perturbation dans la Force. » Voilà. Je l\'ai placé quand même.', 8); }); }
}
rouler = (de => function () { if (CH.cortege && !CH.rempli) { parle('guylain', 'Pas maintenant. On roule au pas, c\'est un enterrement.', 4); return; } return de(); })(rouler);
drawChasse = (de => function (dt) {
  de(dt); const K = CH.cortege; if (!K || CH.carte || !CH.h.alive) return;
  texte(`Cortège ${Math.min(100, Math.round(K.fait / K.total * 100))} %   Corbillard ${Math.round(K.pv)} %`, ov.width / 2, ov.height * 0.19, K.pv > 50 ? '#ffe08a' : '#ff8a70', 'bold 11px monospace');
})(drawChasse);
stepChasse = (de => function (dt, I) { const r = de(dt, I); if (CH && CH.h && !r) stepCortege(dt); return r; })(stepChasse);

// ---- La cuvée ----
function debutCuvee() {
  if (!CH.A.dose) return; CH.res = Math.max(0, 14 - CH.mag); if (CH.armes && CH.armes[CH.slot]) { CH.armes[CH.slot].mag = CH.mag; CH.armes[CH.slot].res = CH.res; }
}
const etiqCuvee = (qui, c) => ({ nom: 'Étiquette de ' + qui, ic: '♣', c, r: 1.6, e: 'coller l\'étiquette de ' + qui,
  forme(put) { put(new THREE.CylinderGeometry(0.22, 0.24, 1, 8), 0x3e6b2f, 0, 0.5, 0); put(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 7), 0x3e6b2f, 0, 1.2, 0); put(Box(0.4, 0.35, 0.05), qui === 'PIB' ? 0xf2c14e : 0x8e2c25, 0, 0.55, 0.23); },
  agir(l) { CH.cuvee = l.k; for (const o of CH.lieux) if (o.k === 'etiqPib' || o.k === 'etiqAdrien') { o.fait = true; if (o.m) scene.remove(o.m); } snd('clic'); say('Étiquette posée. Il n\'y aura pas de recours.', 4); } });
LIEUX.etiqPib = etiqCuvee('PIB', '#f2c14e'); LIEUX.etiqAdrien = etiqCuvee('Adrien', '#ff8a70');
function posEtiquettes(u) {
  if (CH.etiq) return; CH.etiq = true;
  ['etiqPib', 'etiqAdrien'].forEach((k, i) => { const p = placeLibre(t => { const a = i * 3.14 + rnd(-0.6, 0.6), d = u.def.radius + 2.6 + t * 0.03; return [u.x + Math.sin(a) * d, u.z + Math.cos(a) * d]; }, 0.6, 300); if (!p) return; const l = { k, x: p[0], z: p[1], fait: false, vu: true }; CH.lieux.push(l); if (!SIM) poseLieu(l); });
  later(3.5, () => { if (CH) parle('adrien', 'Elle dort. Avant de rentrer, colle une étiquette sur la cuvée. La mienne est rouge, je dis ça au hasard.', 8); });
}
const FINS_CUVEE = {
  etiqPib: { titre: 'Le champagne du millénaire', p: 'PIB a baptisé la cuvée « Spino brut ». Elle a un nez de vase et une finale de poisson. Il en est très fier.', t: [['pib', 'Champagne.'], ['adrien', 'Y\'a pas de bulles.'], ['pib', 'Y\'en a une. Elle vient de lui.'], ['adrien', 'Je te parle plus.'], ['pib', 'Je te sers ?'], ['adrien', '... Oui.']] },
  etiqAdrien: { titre: 'La réserve d\'Adrien', p: 'Adrien a reçu une médaille. Il l\'a fabriquée lui-même avec un bouchon.', t: [['adrien', 'Douze ans de cave, trois semaines de gueule. Ça l\'a arrondi.'], ['jonah', 'Ça sent le vieux spino.'], ['adrien', 'Ça s\'appelle des notes animales.'], ['jonah', 'J\'aime pas du tout les notes animales. Ressers.'], ['pib', 'Traître.']] },
  personne: { titre: 'Sans étiquette', p: 'Guylain a réglé la question avant la fin du débat. Il ne reste que le verre, et encore.', t: [['guylain', 'Pas d\'étiquette ? Alors elle est à personne ! Et ce qui est à personne...'], ['lucas', 'Guylain. Non.'], ['guylain', 'Trop tard. Elle était bonne. Enfin, elle était là.'], ['adrien', 'Douze ans.'], ['guylain', 'Onze secondes. Votez bien.']] },
};

CHAPITRES.push(
  { titre: 'La succession Vauquelin', carte: 'badlands', contrat: 'succession', but: 'Reprendre les effets de Vauquelin dans trois repaires de prédateurs.',
    avant: [['adrien', 'Alors. Point un, la montre de Vauquelin était dans Mémé. Point deux, pas de corps, pas de papier.'], ['damien', 'Moi je prends sans sucre.'], ['adrien', 'Point trois, sans papier il est pas mort, et la cave reste à lui.'], ['paulin', 'Attends, la cave ? L\'asso peut pas la récupérer ? On fait une soirée, billet à dix points.'], ['pib', 'Avec bal. Jonah, je te réserve le premier zouk.'], ['jonah', 'Oh non. Quelle horreur. Vers quelle heure ?'], ['lucas', '... Sinon, on boit pas la cave.'], ['guylain', 'Lucas. On est en deuil.'], ['adrien', 'Trois coins à bestioles. Tu ramasses ses affaires, je tamponne.'], ['guylain', 'Prends la frontale Action ! Trois points les deux. Y\'en a une qui marche.']],
    debut: debutSuccession, radio: { debut: ['adrien', 'Monocle, dentier, testament. J\'ai fait une liste, coche au fur et à mesure.'], nuit: ['lucas', 'Pour Batman, il me faudrait juste une nuit comme ça. Et quelqu\'un à taper.'], fini: ['adrien', 'C\'est complet. Rentre, j\'ai sorti le tampon.'] },
    apres: [['adrien', 'C\'est officiel. Il lègue tout à celui qui prouve qu\'il est mort.'], ['paulin', 'Celui qui a tamponné ? Ça fait combien, en billetterie ?'], ['jonah', 'Et c\'est qui qui tient le tampon ? Moi je dis rien. Moi, les gros tampons, ça m\'intéresse pas du tout.'], ['damien', 'La Bretagne, l\'été, c\'est pas mal.'], ['gaspard', '... Elle te va bien, la frontale.'], ['guylain', '... Bwarhh. Votez bien.'], ['paulin', 'Le testament, je le mets avec mes Lego. Entre le Faucon et les factures.']] },
  { titre: 'Le menu du réveillon', carte: 'vallee', contrat: 'reveillon', but: 'Rapporter les bêtes du menu, sans aucune balle dans la tête. Avant la nuit, Jonah paie un pourboire.',
    avant: [['jonah', 'Ce soir, je fais comme mamie.'], ['paulin', 'Elle est devenue quoi, ta mamie ?'], ['jonah', 'Un plat.'], ['adrien', 'On note. Réveillon, neuf couverts, dix points par tête, et moi je fais les vins.'], ['paulin', 'Dix points ? L\'asso prend combien ?'], ['jonah', 'Je veux les têtes entières. Moi, les grosses têtes bien fermes, c\'est pas du tout mon truc.'], ['pib', 'Et après le dessert, on zouke.'], ['jonah', 'Ah non. Pas collé. ... Collé comment ?'], ['damien', 'J\'ai un parapluie.'], ['guylain', 'Moi je prends le gigot ! Et la table pliante Action, elle tient quatre kilos !']],
    radio: { debut: ['jonah', 'Pas dans la tête, hein. Je vais pas servir un puzzle à mamie.'], fini: ['adrien', 'C\'est complet. Rentrez, j\'ai ouvert. J\'ai goûté. J\'ai rouvert.'] },
    apres: [['jonah', 'À table. Celui qui critique fait la vaisselle.'], ['paulin', 'C\'est super bon. C\'est quoi, le petit goût ?'], ['jonah', 'La nostalgie.'], ['damien', 'J\'ai une alliance dans mon assiette.'], ['jonah', 'T\'as la fève ! T\'es le roi. Ou le veuf.'], ['lucas', '... Il reste des pâtes ?']] },
  { titre: 'L\'enterrement de la moto', carte: 'meandres', contrat: 'corbillard', but: 'Escorter le Kurwa, qui fait corbillard, jusqu\'au col. Reste près de lui : il n\'avance pas sans toi.',
    avant: [['lucas', 'La moto est morte.'], ['guylain', 'Morte morte ? La dernière fois elle toussait.'], ['lucas', 'Morte. Je veux la mettre au col.'], ['guylain', 'Dans le Kurwa ! Entre les caisses, elle sera comme à la maison !'], ['adrien', 'J\'organise. Départ, discours, verre. Dans cet ordre.'], ['paulin', 'J\'ai écrit un truc. Ça commence par « Il y a bien longtemps ».'], ['lucas', 'Non.'], ['gaspard', 'Guylain. Tu conduis avec les manches retroussées ? ... Pour savoir.'], ['guylain', '... Bwarhh. On y va.']],
    debut: debutCorbillard, radio: { debut: ['guylain', 'Je roule au pas ! Fais une tête triste ! Plus triste ! Voilà, pas autant.'], nuit: ['lucas', 'Sur la route de nuit, elle faisait un bruit... Batman aurait aimé.'], fini: ['lucas', 'Merci. Vraiment.'] },
    apres: [['lucas', 'Voilà. Elle voit le port d\'ici.'], ['damien', 'J\'ai forgé une croix. En forme de poisson.'], ['adrien', 'On trinque.'], ['lucas', 'Vous pourriez une fois à l\'eau.'], ['guylain', 'Lucas. Un enterrement à l\'eau, c\'est un naufrage.'], ['lucas', '... Je prends ma guitare.']] },
  { titre: 'La cuvée du millénaire', carte: 'marais', contrat: 'cuvee', arme: 'aiguille', vivant: true, but: 'Endormir le spinosaure installé dans la cave avec quatorze fléchettes au plus, puis choisir l\'étiquette de la cuvée.',
    avant: [['pib', 'Il y a un spinosaure couché dans ma cave.'], ['adrien', 'Ma cave.'], ['pib', 'Sur douze ans de travail.'], ['adrien', 'Sur douze ans de MON travail. J\'ai le registre.'], ['paulin', 'Si on fait visiter, trois points l\'entrée, on est riches avant qu\'il se réveille.'], ['adrien', 'Quatorze fléchettes. Pas une de plus, chaque raté finit dans une bouteille.'], ['jonah', 'Et s\'il meurt, je fais quoi d\'une aussi grosse bête ? ... Non, je demande, c\'est tout.'], ['guylain', 'Un spino ! Tu sais qu\'il pêchait ? Il PÊCHAIT ! Ah je suis content.']],
    debut: debutCuvee, radio: { debut: ['pib', 'Doucement. Il a la tête sur la bonne année.'], nuit: ['damien', 'Il y a des crêpes ?'], fini: ['paulin', 'Il dort ! On dirait le père Vador qui respire.'] },
    fin() { return FINS_CUVEE[CH.cuvee] || FINS_CUVEE.personne; }, apres: [] },
);
CHRONIQUES.push(
  ['Le formulaire', 'Au port, on ne meurt pas avant d\'avoir été tamponné. Trois personnes dévorées l\'an dernier touchent encore leur ration de pain. Adrien la garde pour eux, au frais, à côté de la cave.'],
  ['La grand-mère', 'Jonah jure que sa grand-mère est morte de vieillesse. Il jure aussi qu\'il n\'a rien gâché.'],
  ['La moto', 'Elle est déjà morte deux fois. La troisième, Lucas ne veut pas en parler. Damien garde le pot d\'échappement de rechange.'],
  ['La cave', 'On ne sait pas à qui elle appartient. PIB a une clé, Adrien a une clé, Guylain a un pied-de-biche.'],
);
