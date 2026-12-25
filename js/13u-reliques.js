// ================= Reliques : l'histoire de l'île, à ramasser sur place =================
// Des cassettes, des tombes, des objets. Chacun se lit devant, et quelqu'un le commente.
const RELIQUES = [
  { id: 'k7a', f: 'cassette', nom: 'Cassette « Un »', qui: 'paulin', mot: 'Douze ans, et la bande tient. Mon enceinte a rendu l\'âme en juin.',
    txt: 'La voix d\'Elly Clutch : « Nous sommes cinq, nous avons trois mois de vivres et Jules a emporté un accordéon. Si cette cassette vous parvient, brûlez l\'accordéon. »' },
  { id: 'borne', f: 'borne', nom: 'Borne de sondage', qui: 'adrien', mot: 'Forage numéro trois. On aimerait savoir ce qu\'ils ont trouvé au un et au deux.',
    txt: 'Du béton et une plaque de laiton : « Compagnie des Gaz du Large. Forage n° 3, 1961. Ne pas fumer. »' },
  { id: 'gourde', f: 'gourde', nom: 'Gourde de la garnison', qui: 'vauquelin', mot: 'Morel. Il me devait deux paquets de tabac. Je les lui laisse.',
    txt: 'Gravé à la pointe du couteau : « Soldat Morel. Si le commandant dit que c\'est une odeur, c\'est une odeur. »' },
  { id: 'lettre', f: 'lettre', nom: 'Lettre jamais postée', qui: 'jonah', mot: 'Des « lézards ». Chéri, un lézard, ça se met sur le gril. Ceux-là, c\'est eux qui t\'y mettent.',
    txt: '« Maman, on a percé une poche sous le volcan et le contremaître dit que ce n\'est rien. Les lézards d\'ici sont très gros. Je t\'en enverrais un, mais il ne rentre pas dans le colis. »' },
  { id: 'casque', f: 'casque', nom: 'Casque de forage fendu', qui: 'pib', mot: 'Commercialement, un puits qui pétille m\'intéresse. Je ne vais pas m\'approcher pour autant.',
    txt: '« Mme Pellerin, ingénieure. » À l\'intérieur, au crayon gras : « Le puits 3 respire. On ne rebouche pas ce qui respire. »' },
  { id: 'affiche', f: 'affiche', nom: 'Affiche délavée', qui: 'guylain', mot: '« Votez bien », elle aurait pu écrire. Tant pis pour elle, c\'est pris.',
    txt: 'Un visage sévère sous un casque blanc : « Votez Pellerin. Pour un puits fermé. » Quelqu\'un lui a dessiné des moustaches.' },
  { id: 'tombe', f: 'tombe', nom: 'Tombe au bord du sentier', qui: 'guylain', mot: 'Il avait à peine trente ans. Bwar... Non. Pas ici.',
    txt: 'Une planche et des galets : « Jules Amand, géologue. Rattrapé au jour 31. Pas au jour 58. »' },
  { id: 'photo', f: 'lettre', nom: 'Photo gondolée', qui: 'vauquelin', mot: 'J\'aurais dû poser.',
    txt: 'Cinq personnes hilares devant une jeep chargée de caisses. Au dos, d\'une écriture ronde : « Le départ. Le commandant a refusé d\'être sur la photo. »' },
  { id: 'registre', f: 'lettre', nom: 'Registre de la garnison', qui: 'adrien', mot: 'Le registre s\'arrête là. Je connais ce genre de page. Je préfère ne pas la tourner deux fois.',
    txt: '« Gorge Noire. Premier soir : onze hommes, onze rations, bon moral. Feu difficile à allumer. Il s\'éteint tout seul. »' },
  { id: 'k7b', f: 'cassette', nom: 'Cassette « Deux »', qui: 'lucas', mot: '... Il a l\'oreille, ce tyrannosaure.',
    txt: 'Un accordéon, faux. Un grondement très grave. Plus d\'accordéon. La voix de Jules, tout bas : « Il n\'a pas aimé. »' },
  { id: 'geode', f: 'caisse', nom: 'Caisse marquée Géode', qui: 'paulin', mot: 'C\'était une commande légale. Enfin, une commande. Jonah, tu as gardé les papiers ?',
    txt: 'De la paille, et une facture : « Douze crânes décoratifs, expédition par cargo. Association à but non lucratif. »' },
  { id: 'k7c', f: 'cassette', nom: 'Cassette « Trois »', qui: 'damien', mot: 'Brave bête. Slurp. Non, là, c\'est les yeux.',
    txt: 'Elly, à voix basse : « Quand le grand mâle gronde, ne tirez pas. Il compte ses petits et il ne les retrouvera pas. Laissez-lui le temps de compter. »' },
];
const relTrouvees = () => SAVE.chasse.reliques || (SAVE.chasse.reliques = {});
const RELIQUE_FORMES = {
  cassette(put) { put(Box(0.7, 0.14, 0.45), 0x23262f, 0, 0.42, 0); put(Box(0.5, 0.02, 0.2), 0xf4e8c1, 0, 0.5, 0); put(Box(0.9, 0.35, 0.7), 0x744630, 0, 0.18, 0); },
  borne(put) { put(Box(0.6, 1.1, 0.6), 0x84848e, 0, 0.55, 0); put(Box(0.45, 0.35, 0.04), 0xf2c14e, 0, 0.8, 0.31); },
  gourde(put) { put(new THREE.CylinderGeometry(0.22, 0.26, 0.5, 8), 0x4c7a35, 0, 0.3, 0).rotation.z = 0.5; put(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 6), 0x1a1c2c, -0.15, 0.58, 0); },
  lettre(put) { put(Box(0.7, 0.3, 0.6), 0x6e6e78, 0, 0.15, 0); put(Box(0.5, 0.04, 0.36), 0xf4e8c1, 0, 0.33, 0).rotation.y = 0.4; put(Box(0.2, 0.14, 0.2), 0x5d3b2a, 0.15, 0.4, -0.05); },
  casque(put) { put(new THREE.SphereGeometry(0.36, 8, 5, 0, 6.3, 0, 1.6), 0xf4e8c1, 0, 0.18, 0); put(Box(0.9, 0.08, 0.9), 0xf4e8c1, 0, 0.18, 0); put(Box(0.05, 0.3, 0.4), 0x1a1c2c, 0.1, 0.4, 0.15); },
  affiche(put) { [-0.5, 0.5].forEach(x => put(Box(0.1, 1.5, 0.1), 0x5d3b2a, x, 0.75, 0)); put(Box(1.2, 0.85, 0.06), 0xead09a, 0, 1.25, 0.04); put(Box(0.5, 0.45, 0.02), 0x8a5a3a, 0, 1.3, 0.09); },
  tombe(put) { put(Box(0.12, 1.2, 0.12), 0x744630, 0, 0.6, 0); put(Box(0.7, 0.14, 0.12), 0x744630, 0, 0.9, 0); [[-0.3, 0.4], [0.25, 0.55], [0, 0.8]].forEach(([x, z]) => put(new THREE.DodecahedronGeometry(0.2, 0), 0x9a9aa2, x, 0.12, z)); },
  caisse(put) { put(Box(0.9, 0.55, 0.7), 0x8a5a3a, 0, 0.28, 0); put(Box(0.94, 0.08, 0.74), 0x3b6d8f, 0, 0.4, 0); put(Box(0.4, 0.2, 0.3), 0xead09a, 0.05, 0.6, 0); },
};
LIEUX.relique = { nom: 'Relique', ic: '✦', c: '#ffd35c', r: 2.6, e: 'examiner',
  forme(put, l) { RELIQUE_FORMES[RELIQUES.find(r => r.id === l.id).f](put); [1.6, 1.9].forEach((y, i) => put(Box(0.14 - i * 0.04, 0.14 - i * 0.04, 0.14 - i * 0.04), 0xffe08a, 0.55, y, 0)); },
  agir(l) { l.fait = true; if (l.m) scene.remove(l.m); relTrouvees()[l.id] = 1; save(); snd('clic'); ouvreRelique(l.id); } };
const texteRelique = R => `<p class="page">${R.txt}</p>${dialogue([[R.qui, R.mot]])}`;
function ouvreRelique(id) {
  if (SIM) return; const R = RELIQUES.find(r => r.id === id), n = Object.keys(relTrouvees()).length; metsPause(true);
  show('relique', `<h2>${R.nom}</h2>${texteRelique(R)}<p class="dim">${n} relique(s) sur ${RELIQUES.length}. Elles se relisent au port, onglet Récit.</p><div class="pied"><button class="pxb go" id="relOk">Continuer</button></div>`, true);
  on('relOk', () => metsPause(false));
}
const blocReliques = () => { const L = RELIQUES.filter(r => relTrouvees()[r.id]); return pli(`Reliques de l'île : ${L.length} sur ${RELIQUES.length}`, L.length ? L.map(r => `<h3>${r.nom}</h3>${texteRelique(r)}`).join('') : '<p class="dim">Cassettes, tombes et objets abandonnés attendent sur les territoires vastes. Commence par le pied des grands repères.</p>'); };

// Trois par sortie au plus : une au pied du repère, les autres perdues dans le territoire.
function initReliques() {
  CH.rel = []; if (SIM || MAP < 60 || CH.reg.contrat === 'apprendre') return;
  const reste = RELIQUES.filter(r => !relTrouvees()[r.id]).sort(() => Math.random() - 0.5), B = MAP - 14, C = CH.camp, L = CH.repere;
  for (const r of reste.slice(0, 3)) {
    let p = null;
    if (L && !CH.rel.length) p = placeLibre(i => { const a = L.face + rnd(-0.5, 0.5) + (i > 60 ? rnd(6.28) : 0), d = 13 + i * 0.05; return [L.x + Math.sin(a) * d, L.z + Math.cos(a) * d]; }, 0.6, 200);
    if (!p) p = placeLibre(() => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - C.x, z - C.z) > 30 && CH.rel.every(o => Math.hypot(o.x - x, o.z - z) > 40) ? [x, z] : [999, 0]; }, 0.7);
    if (!p) continue; const l = { k: 'relique', id: r.id, x: p[0], z: p[1], fait: false }; poseLieu(l); CH.rel.push(l);
  }
}
function stepReliques() {
  const h = CH.h; if (h.alive && !CH.pres) CH.pres = (CH.rel || []).find(l => !l.fait && Math.hypot(l.x - h.x, l.z - h.z) < LIEUX.relique.r) || null;
}
