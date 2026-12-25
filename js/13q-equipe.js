// ================= Équipe : les plats de Jonah, les morceaux de Lucas, le courrier à moto =================

// ---- L'airfryer de Jonah : un plat à la fois, mangé au départ de la sortie suivante ----
const PLATS = {
  nuggets: { nom: 'Nuggets de compy', prix: 60, effet: 'Le souffle revient 30 % plus vite.', b: { souffle: 0.3 }, mot: 'Douze compys, douze nuggets. Ne les compte pas, ils étaient petits.' },
  frites: { nom: 'Frites de manioc', prix: 50, effet: 'Tu marches et cours 6 % plus vite.', b: { vitesse: 0.06 }, mot: 'Croustillantes dehors, fondantes dedans. Comme Paulin après le troisième verre.' },
  accras: { nom: 'Accras de morue', prix: 60, effet: 'Rechargement 15 % plus rapide.', b: { recharge: 0.15 }, mot: 'La morue vient de loin. Ne me demande pas de quand.' },
  cuisse: { nom: 'Cuisse de raptor croustillante', prix: 90, effet: 'Quatre points de vie en plus.', b: { vie: 4 }, mot: 'Vingt minutes à 200 degrés. Elle courait mieux que toi.' },
  boucane: { nom: 'Poulet boucané', prix: 80, effet: 'Le recul baisse de 20 %.', b: { recul: 0.2 }, mot: 'À l\'airfryer, sans fumée. Ma mère n\'a pas à le savoir.' },
};
// ---- Les deux caves : une bouteille à la fois, avec un bon et parfois un mauvais côté ----
const VINS = {
  brut: { de: 'pib', nom: 'Brut de Port-Refuge', prix: 80, effet: 'Rechargement 15 % plus rapide.', b: { recharge: 0.15 } },
  rose: { de: 'pib', nom: 'Rosé qui zouke', prix: 90, effet: 'Déplacement +10 %, mais recul +20 %.', b: { vitesse: 0.1, recul: -0.2 } },
  magnum: { de: 'pib', nom: 'Magnum de la Saint-Jonah', prix: 160, effet: 'Quatre points de vie, souffle 20 % plus rapide.', b: { vie: 4, souffle: 0.2 } },
  rouge: { de: 'adrien', nom: 'Rouge qui tache', prix: 60, effet: 'Quatre points de vie, mais rechargement 10 % plus lent.', b: { vie: 4, recharge: -0.1 } },
  blanc: { de: 'adrien', nom: 'Blanc de tricératops', prix: 70, effet: 'Souffle 35 % plus rapide, mais déplacement -4 %.', b: { souffle: 0.35, vitesse: -0.04 } },
  cuvee: { de: 'adrien', nom: 'Cuvée du tire-bouchon', prix: 120, effet: 'Recul -30 %, mais déplacement -5 %.', b: { recul: 0.3, vitesse: -0.05 } },
};
const vinPret = () => VINS[SAVE.chasse.vin] ? SAVE.chasse.vin : '';
const prixVin = k => Math.round(VINS[k].prix * (quete(VINS[k].de) ? 0.7 : 1));
function acheteVin(k) { const S = armu(); if (vinPret() === k || S.pts < prixVin(k)) return false; S.pts -= prixVin(k); SAVE.chasse.vin = k; save(); snd('recharge'); return true; }
const platPret = () => PLATS[SAVE.chasse.plat] ? SAVE.chasse.plat : '';
function achetePlat(k) {
  const P = PLATS[k], S = armu(); if (platPret() === k || S.pts < P.prix) return false;
  S.pts -= P.prix; SAVE.chasse.plat = k; save(); snd('recharge'); return true; // un plat déjà au chaud est remplacé, pas remboursé
}
function applyPlat() {
  CH.effets = {}; const k = platPret(), v = vinPret(); if (!(k || v) || SIM || CH.reg.contrat === 'apprendre') return;
  const E = CH.effets; if (k) E.plat = k; if (v) E.vin = v;
  for (const b of [k && PLATS[k].b, v && VINS[v].b]) for (const n in b || {}) E[n] = (E[n] || 0) + b[n]; // le plat et la bouteille s'additionnent
  SAVE.chasse.plat = ''; SAVE.chasse.vin = ''; save();
}

// ---- Les morceaux de Lucas : des boucles composées pour le jeu, jouées par le synthétiseur ----
// Une case = une double croche. Nombres en demi-tons au-dessus du la (220 Hz) ; « . » = silence.
const PISTES = {
  blues: { nom: 'Blues de la forge', genre: 'Blues', prix: 120, bpm: 82, onde: 'triangle', swing: 0.16,
    bass: ['-24 . . -20 . . -17 . -15 . . -17 . . -20 .', '-19 . . -15 . . -12 . -10 . . -12 . . -15 .', '-24 . . -20 . . -17 . -15 . . -17 . . -20 .', '-17 . . -13 . . -10 . -19 . . -20 . . -22 .'],
    mel: ['. . 12 . 15 . 17 18 17 . 15 . 12 . . .', '. . 17 . 20 . 22 . 20 17 . . . . . .', '. . 12 . 15 . 17 18 19 . 17 . 15 . 12 .', '14 . . . 12 . 10 . 12 . . . . . . .'], bat: ['x.....x.x.......', '....o.......o...', 'h..h..h..h..h..h'] },
  rock: { nom: 'Le col à fond', genre: 'Rock', prix: 150, bpm: 126, onde: 'sawtooth',
    bass: ['-24 . -24 . -24 . -24 . -24 . -24 . -21 . -19 .', '-19 . -19 . -19 . -19 . -19 . -19 . -17 . -16 .', '-17 . -17 . -17 . -17 . -17 . -17 . -19 . -21 .', '-24 . -24 . -21 . -19 . -17 . -19 . -21 . -23 .'],
    mel: ['0 . . 3 . . 5 . . . 3 . 0 . . .', '5 . . 8 . . 10 . . . 8 . 5 . . .', '7 . . 10 . . 12 . 14 . 12 . 10 . 7 .', '12 . . . . . 10 . 7 . . . 3 . 0 .'], bat: ['x.....x.x.....x.', '....o.......o...', 'h.h.h.h.h.h.h.h.'] },
  reggae: { nom: 'Mangrove tranquille', genre: 'Reggae', prix: 120, bpm: 76, onde: 'square',
    bass: ['-24 . . . . . -17 . -21 . . . . . . .', '-19 . . . . . -12 . -16 . . . . . . .', '-24 . . . . . -17 . -21 . . -19 . . . .', '-17 . . . -17 . -19 . -22 . . . . . . .'],
    mel: ['. . 3 . . . 3 . . . 3 . . . 3 .', '. . 8 . . . 8 . . . 8 . . . 8 .', '. . 3 . . . 3 . 12 . 10 . 7 . . .', '. . 5 . . . 5 . . . 2 . . . 2 .'], bat: ['........x.......', '........o.......', 'h.h.h.h.h.h.h.hh'] },
  musette: { nom: 'Valse de Port-Refuge', genre: 'Musette', prix: 150, bpm: 104, onde: 'sawtooth', trois: true,
    bass: ['-24 . . . -12 . . . -12 . . .', '-19 . . . -12 . . . -12 . . .', '-17 . . . -10 . . . -10 . . .', '-24 . . . -12 . . . -20 . . .'],
    mel: ['12 . 11 . 12 . 15 . . . 12 .', '17 . 16 . 17 . 20 . . . 17 .', '19 . 17 . 15 . 14 . . . 11 .', '12 . . . . . . . 7 . 8 .'], bat: ['x...........', '....o...o...', '............'] },
  electro: { nom: 'Phare rebranché', genre: 'Électro', prix: 180, bpm: 122, onde: 'square',
    bass: ['-24 . -12 . -24 . -12 . -24 . -12 . -24 . -12 .', '-28 . -16 . -28 . -16 . -28 . -16 . -28 . -16 .', '-21 . -9 . -21 . -9 . -21 . -9 . -21 . -9 .', '-26 . -14 . -26 . -14 . -22 . -10 . -22 . -10 .'],
    mel: ['0 . 7 . 12 . 7 . 3 . 7 . 12 . 7 .', '-4 . 3 . 8 . 3 . 0 . 3 . 8 . 3 .', '3 . 10 . 15 . 10 . 7 . 10 . 15 . 10 .', '-2 . 5 . 10 . 5 . 2 . 5 . 14 . 10 .'], bat: ['x...x...x...x...', '....o.......o...', '..h...h...h...h.'] },
  metal: { nom: 'Gorge Noire', genre: 'Métal', prix: 180, bpm: 152, onde: 'sawtooth',
    bass: ['-29 -29 . -29 -29 . -29 -29 . -29 -29 . -28 . -26 .', '-29 -29 . -29 -29 . -29 -29 . -29 -29 . -23 . -24 .', '-29 -29 . -29 -29 . -29 -29 . -29 -29 . -28 . -26 .', '-24 . . . -26 . . . -28 . . . -29 -29 -29 -29'],
    mel: ['7 . . . . . . . 8 . . . 7 . 5 .', '7 . . . . . . . 13 . . . 12 . . .', '7 . . . . . . . 8 . . . 10 . 12 .', '12 . . . 10 . . . 8 . . . 7 . . .'], bat: ['x.x...x.x.x...x.', '....o.......o...', 'h...h...h...h...'] },
  gavotte: { nom: 'Gavotte du Breton mouillé', genre: 'Fest-noz', prix: 130, bpm: 112, onde: 'square',
    bass: ['-24 . . . -24 . . . -24 . . . -24 . . .', '-26 . . . -26 . . . -24 . . . -24 . . .', '-24 . . . -24 . . . -19 . . . -19 . . .', '-26 . . . -26 . . . -24 . . . -24 . . .'],
    mel: ['12 . 12 14 15 . 14 . 12 . 10 . 12 . . .', '14 . 14 15 17 . 15 . 14 . 12 . 10 . . .', '12 . 12 14 15 . 17 . 19 . 17 . 15 . . .', '17 . 15 . 14 . 10 . 12 . . . 12 . . .'], bat: ['x...x...x...x...', '......o.......o.', 'h.h.h.h.h.h.h.h.'] },
};
for (const P of Object.values(PISTES)) { const lit = L => L.join(' ').split(' ').map(n => n === '.' ? 0 : 220 * Math.pow(2, n / 12)); P.B = lit(P.bass); P.M = lit(P.mel); }
const mesMorceaux = () => SAVE.chasse.musiques || (SAVE.chasse.musiques = {});
const pisteChoisie = () => PISTES[SAVE.chasse.piste] && mesMorceaux()[SAVE.chasse.piste] ? PISTES[SAVE.chasse.piste] : null;
function choisitPiste(k) { // achète au besoin, puis met sur la platine ; k vide : silence de la forêt
  if (k && !mesMorceaux()[k]) { const S = armu(); if (S.pts < PISTES[k].prix) return false; S.pts -= PISTES[k].prix; mesMorceaux()[k] = 1; }
  SAVE.chasse.piste = k; musStep = 0; save(); return true;
}
function jouePiste(P) {
  const pas = 60 / P.bpm / 4, n = P.trois ? 12 : 16; if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.15) {
    const i = musStep % P.M.length, s = musStep % n, t = musNext + (P.swing && musStep % 2 ? pas * P.swing : 0), doux = P.onde === 'triangle' ? 1 : 0.55;
    if (P.B[i]) tone(t, pas * 2.6, 0.45, 'triangle', P.B[i], 0, busMus);
    if (P.M[i]) tone(t, pas * 2.2, 0.22 * doux, P.onde, P.M[i], 0, busMus);
    if (P.bat[0][s] === 'x') tone(t, 0.18, 0.7, 'sine', 100, 40, busMus);
    if (P.bat[1][s] === 'o') noise(t, 0.12, 0.35, 'bandpass', 1500, 800, busMus);
    if (P.bat[2][s] === 'h') noise(t, 0.04, 0.16, 'highpass', 6000, 0, busMus);
    musStep++; musNext += pas;
  }
}

// ---- L'onglet du camp ----
function ongletCamp() {
  const S = armu(), plat = platPret(), M = mesMorceaux(), joue = SAVE.chasse.piste || '';
  return `<p class="solde"><b class="or">${S.pts} points</b> en poche.</p><h3>L'airfryer de Jonah</h3><p class="dim">Un seul plat d'avance. Il est mangé au départ de la prochaine sortie, et son effet dure jusqu'au retour.</p>
    <div class="reponses">${Object.entries(PLATS).map(([k, P]) => `<button class="pxb${plat === k ? ' on' : ''}" id="plat_${k}"${plat !== k && S.pts < P.prix ? ' disabled' : ''}><b>${P.nom}</b> <span class="${plat === k ? 'bon' : 'or'}">${plat === k ? 'au chaud' : P.prix + ' points'}</span><br><span class="dim">${P.effet}</span></button>`).join('')}</div>
    ${plat ? dialogue([['jonah', PLATS[plat].mot]]) : ''}
    ${['pib', 'adrien'].map(qui => `<h3>La cave ${qui === 'pib' ? 'de PIB' : 'd\'Adrien'}</h3><div class="reponses">${Object.entries(VINS).filter(([, V]) => V.de === qui).map(([k, V]) => `<button class="pxb${vinPret() === k ? ' on' : ''}" id="vin_${k}"${vinPret() !== k && S.pts < prixVin(k) ? ' disabled' : ''}><b>${V.nom}</b> <span class="${vinPret() === k ? 'bon' : 'or'}">${vinPret() === k ? 'au frais' : prixVin(k) + ' points'}</span><br><span class="dim">${V.effet}</span></button>`).join('')}</div>`).join('')}
    <p class="dim">Une seule bouteille d'avance, qui s'ajoute au plat. Elle est bue au départ.</p>
    <h3>Les morceaux de Lucas</h3><p class="dim">Joués quand la forêt est calme. Le danger reprend la main.</p>
    <div class="reponses"><button class="pxb${joue ? '' : ' on'}" id="mus_">Rien, juste la forêt</button>${Object.entries(PISTES).map(([k, P]) => `<button class="pxb${joue === k ? ' on' : ''}" id="mus_${k}"${!M[k] && S.pts < P.prix ? ' disabled' : ''}><b>${P.nom}</b> <span class="dim">${P.genre}</span> <span class="${M[k] ? 'bon' : 'or'}">${joue === k ? 'en écoute' : M[k] ? 'à toi' : P.prix + ' points'}</span></button>`).join('')}</div>
    ${VOL.mus <= 0 ? '<p class="mal">La musique est coupée dans les réglages du son.</p>' : ''}${dialogue([['lucas', joue ? '... Je l\'ai écrite pour la route.' : '... Choisis. Ou pas.']])}`;
}
function lieCamp() {
  for (const k in VINS) on('vin_' + k, () => { acheteVin(k); showChasse(); });
  for (const k in PLATS) on('plat_' + k, () => { achetePlat(k); showChasse(); });
  for (const k of [''].concat(Object.keys(PISTES))) on('mus_' + k, () => { initAudio(); choisitPiste(k); showChasse(); });
}

// ---- Le courrier : quelqu'un vient à moto chercher une bête, ton sac, ou t'apporte des balles ----
const PART_COURRIER = 0.75, PART_SAC = 0.9, PRIX_RAVITO = 60, VMOTO = 11;
const coursier = () => CH.ami && CH.ami.g.k === 'lucas' ? 'guylain' : 'lucas';
const aPrendre = u => examinable(u) && ['viande', 'peau', 'trophee'].some(p => !carcasse(u).pris[p]);
const carcassesLibres = () => units.filter(aPrendre).sort((a, b) => hyp(a, CH.h) - hyp(b, CH.h)).slice(0, 4);
function meshCourrier(k) {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), pose = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, L(c)); m.position.set(x, y, z); g.add(m); return m; };
  for (const z of [-0.75, 0.75]) pose(new THREE.TorusGeometry(0.34, 0.1, 5, 10), 0x23262f, 0, 0.42, z).rotation.y = Math.PI / 2;
  pose(Box(0.3, 0.32, 0.9), 0x8e2c25, 0, 0.78, 0); pose(Box(0.32, 0.12, 0.6), 0x23262f, 0, 0.98, -0.35); pose(Box(0.8, 0.06, 0.06), 0xc8c8cc, 0, 1.25, 0.55); pose(Box(0.18, 0.18, 0.1), 0xffe08a, 0, 1.05, 0.82); pose(Box(0.55, 0.4, 0.45), 0x6b5a3e, 0, 1.15, -0.85);
  const h = makeMesh('p_' + k); h.scale.multiplyScalar(0.9); h.position.set(0, 0.42, -0.2); h.userData.mat.userData.tag.value = 1; g.add(h); return g;
}
function envoie(quoi, u) { // quoi : 'bete' (u), 'sac' ou 'ravito'
  if (!CH || CH.equipe.course || !CH.h.alive) return false;
  if (quoi === 'bete' && !(u && aPrendre(u))) return false;
  if (quoi === 'sac' && !CH.gibier.length) return false;
  if (quoi === 'ravito') { const S = armu(); if (CH.equipe.ravito || S.pts < PRIX_RAVITO) return false; S.pts -= PRIX_RAVITO; CH.equipe.ravito = 1; save(); }
  const k = coursier(), g = CH.gens.find(g => g.k === k), C = CH.camp, K = CH.equipe.course = { k, quoi, u, x: C.x + 3, z: C.z + 3, etat: 'aller', t: 0, attente: 0, charge: [], m: null, g };
  if (g) { g.absent = true; if (g.m) g.m.visible = false; }
  if (!SIM) { K.m = meshCourrier(k); scene.add(K.m); campObj.push(K.m); placeCourrier(K, 0, 0); }
  parle(k, k === 'guylain' ? 'Bwarhh, j\'arrive. Ne bouge pas trop.' : pick(['... J\'arrive.', '... Deux minutes. Garde-moi la place.']), 3.5); snd('moteur'); return true;
}
function placeCourrier(K, dx, dz) { if (!K.m) return; K.m.position.set(K.x, floorY(K.x, K.z), K.z); if (dx || dz) K.m.rotation.y = Math.atan2(dx, dz); }
function roule(K, x, z, dt) { // va droit, en glissant autour des troncs et des rochers ; rend la distance restante
  const d = Math.hypot(x - K.x, z - K.z); if (d < 0.01) return 0; const pas = Math.min(d, VMOTO * dt); let nx = K.x + (x - K.x) / d * pas, nz = K.z + (z - K.z) / d * pas;
  for (const o of trees.concat(rocks)) { const ex = nx - o.x, ez = nz - o.z, e = Math.hypot(ex, ez), r = Math.min(o.r, 1.2) + 0.2; if (e < r && e > 0.001 && d > 2) { nx = o.x + ex / e * r - ez / e * 0.12; nz = o.z + ez / e * r + ex / e * 0.12; } }
  K.x = nx; K.z = nz; placeCourrier(K, x - nx, z - nz); return Math.hypot(x - nx, z - nz);
}
const danger = (x, z) => units.some(o => o.b && o.alive && !o.capt && o.b.tmp !== 'fuit' && Math.hypot(o.x - x, o.z - z) < 7 + o.def.radius);
function auRetour(K) { K.etat = 'retour'; K.t = 0; }
function charge(K) {
  const h = CH.h, k = K.k;
  if (K.quoi === 'sac') {
    const n = CH.gibier.length; K.charge = CH.gibier.splice(0).map(g => Object.assign(g, { com: PART_SAC })); CH.porte = false;
    parle(k, n ? 'C\'est chargé. Je ramène ça au frais.' : 'Sac vide. Je suis venu pour le paysage, donc.', 4);
  } else if (K.quoi === 'ravito') { remplitArmes(); CH.soins = 2; h.hp = Math.min(h.maxHp, h.hp + 6); parle(k, 'Balles, bandages. Adrien a compté chaque cartouche.', 4); snd('recharge'); }
  else {
    const u = K.u, E = etatCarcasse(u); for (const p of ['viande', 'peau', 'trophee']) if (!E.c.pris[p]) { E.c.pris[p] = 1; K.charge.push({ type: u.type, part: p, q: E[p], com: PART_COURRIER }); }
    u.vide = true; if (u.mesh) u.mesh.visible = false; if (CH.depece && CH.depece.u === u) CH.depece = null;
    parle(k, k === 'guylain' ? 'Dépecée. Proprement, moi.' : '... C\'est dans la caisse. Il y en a sur la selle.', 4);
  }
  auRetour(K);
}
function livre(K) { // tout ce qu'il a chargé est au frais, quoi qu'il t'arrive ensuite
  CH.depot.push(...K.charge); K.charge = [];
}
function finCourse(K) {
  livre(K); if (K.m) { scene.remove(K.m); const i = campObj.indexOf(K.m); if (i >= 0) campObj.splice(i, 1); }
  if (K.g) { K.g.absent = false; if (K.g.m) K.g.m.visible = true; } CH.equipe.course = null;
}
function stepEquipe(dt) {
  const h = CH.h, B = CH.effets; if (B.vie && !B.mis) { B.mis = 1; h.maxHp += B.vie; h.hp = h.maxHp; }
  if ((B.plat || B.vin) && !B.dit && !SIM) { B.dit = 1; say('Dans le ventre : ' + [B.plat && PLATS[B.plat], B.vin && VINS[B.vin]].filter(Boolean).map(P => P.nom + '. ' + P.effet).join(' '), 6); }
  const K = CH.equipe.course; if (!K) return;
  if (K.etat === 'aller') {
    if (K.quoi === 'bete' && !aPrendre(K.u)) { parle(K.k, 'Plus rien à prendre. Je rentre.', 3); auRetour(K); return; }
    const c = K.quoi === 'bete' ? K.u : h, d = Math.hypot(c.x - K.x, c.z - K.z);
    if (d < 15 && danger(c.x, c.z)) { // il attend à distance que ça se calme
      if (!K.attente) parle(K.k, 'Je ne descends pas tant que ça mord.', 3.5); K.attente += dt; if (K.attente > 45) { parle(K.k, 'Trop de dents. Je rentre.', 3); auRetour(K); }
      return;
    }
    if (roule(K, c.x, c.z, dt) <= (K.quoi === 'bete' ? K.u.def.radius + 1.3 : 2.2)) { K.etat = 'charge'; K.t = K.quoi === 'bete' ? 7 : 2.5; bruit(K.x, K.z, 14); }
  } else if (K.etat === 'charge') { if ((K.t -= dt) <= 0) { if (K.quoi !== 'bete' && Math.hypot(h.x - K.x, h.z - K.z) > 4) K.etat = 'aller'; else charge(K); } }
  else if (roule(K, CH.camp.x + 3, CH.camp.z + 3, dt) <= 0.3) { if (K.charge.length) say(PERSOS[K.k].nom + ' est rentré : ' + K.charge.length + ' pièce' + (K.charge.length > 1 ? 's' : '') + ' au frais.', 4); finCourse(K); }
}
function ouvreRadio() {
  if (!CH || !CH.h.alive || SIM) return; const K = CH.equipe.course, k = coursier(), nom = PERSOS[k].nom, L = K ? [] : carcassesLibres(), S = armu();
  const b = (id, titre, note, non) => `<button class="pxb" id="${id}"${non ? ' disabled' : ''}><b>${titre}</b> <span class="dim">${note}</span></button>`;
  metsPause(true);
  show('radio', `<h2>Radio du camp</h2>${K ? `<p>${PERSOS[K.k].nom} est déjà sur la route. Attends son retour.</p>` : `<p class="dim">${nom} vient à moto. Ce qui est chargé est à l'abri, même si tu ne rentres pas.</p>
    <div class="reponses">${L.map((u, i) => b('rad_' + i, 'Chercher ' + u.def.label.toLowerCase(), 'à ' + Math.round(hyp(u, CH.h)) + ' m, sa part : un quart')).join('')}${b('rad_sac', 'Vider ton sac', CH.gibier.length + ' pièce(s), sa part : un dixième', !CH.gibier.length)}${b('rad_ravito', 'Balles et bandages', CH.equipe.ravito ? 'déjà livré' : PRIX_RAVITO + ' points', CH.equipe.ravito || S.pts < PRIX_RAVITO)}</div>${L.length ? '' : '<p class="dim">Aucune carcasse à ramasser pour l\'instant.</p>'}`}
    <div class="pied"><button class="pxb go" id="radNon">Raccrocher</button></div>`, true);
  L.forEach((u, i) => on('rad_' + i, () => { metsPause(false); envoie('bete', u); }));
  on('rad_sac', () => { metsPause(false); envoie('sac'); }); on('rad_ravito', () => { metsPause(false); envoie('ravito'); }); on('radNon', () => metsPause(false));
}
