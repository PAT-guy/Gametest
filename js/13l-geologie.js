// ================= Géologie et flore : un terrain par carte, des affleurements à lire, un sol qui compte =================
// Le relief des batailles n'est pas touché : tout ici ne sert qu'à la chasse à pied.
// Une coupe est une fonction roche(u, v). La même sert au modèle 3D et au dessin du carnet : ce qu'on voit est ce qu'on lit.
const GEO = {
  vallee: {
    roche: 'Alternance marno-calcaire', milieu: 'mer ouverte, sous la limite des vagues', col: ['#d8cfae', '#8f9688', '#cdbf97'], repere: '#7a4a32', nomRepere: 'le lit de cendres', bloc: 0xb9ae8c, faille: true, garde: 1, pas: null,
    terrain: 'Des bancs clairs et durs, séparés par des lits gris et tendres. Une goutte d\'acide : ça mousse franchement.', faux: ['Un granite altéré', 'Un grès dunaire'],
    fauxMil: ['un désert de dunes', 'une plaine d\'inondation'], indice: 'Les ammonites et la régularité des bancs indiquent une mer ouverte. L\'alternance suit souvent les cycles du climat.', fossile: 'Ammonite', desc: 'Le sol marneux garde les empreintes normalement.',
  },
  meandres: {
    roche: 'Alluvions : galets, sables et limons', milieu: 'rivière à méandres', col: ['#8a7a5a', '#c9b078', '#a08a5c'], repere: '#3b2a22', nomRepere: 'le lit de bois flotté', bloc: 0x8f8a80, garde: 1.2, pas: 'galets',
    terrain: 'Des galets à la base, du sable au-dessus, des limons au sommet. Rien n\'est cimenté, le marteau s\'enfonce.', faux: ['Une moraine', 'Un granite très, très altéré'],
    fauxMil: ['un récif', 'un glacier'], indice: 'Le grain diminue vers le haut : le chenal s\'est écarté et le courant a faibli. C\'est la signature d\'une barre de méandre.', fossile: 'Bois silicifié', desc: 'Les limons gardent bien les empreintes. Au bord de l\'eau, les galets n\'en gardent aucune et sonnent sous tes bottes.',
  },
  marais: {
    roche: 'Argile et tourbe', milieu: 'marécage pauvre en oxygène', col: ['#2f2a26', '#6b6f62', '#3b332a'], repere: '#c9b078', nomRepere: 'le lit de sable de crue', bloc: 0x5a5648, garde: 1.3, pas: 'tourbe',
    terrain: 'Du noir, du gris, encore du noir. Ça tache, ça sent l\'œuf, et on y trouve des feuilles entières.', faux: ['Un basalte', 'Un granite noir'],
    fauxMil: ['une plage battue par les vagues', 'un désert de dunes'], indice: 'Sans oxygène, les végétaux ne se décomposent pas. Ils s\'accumulent, et deviennent du charbon si on leur laisse le temps.', fossile: 'Ambre', desc: 'La tourbe étouffe tes pas. Les empreintes y restent longtemps.',
  },
  badlands: {
    roche: 'Argiles bariolées à gypse', milieu: 'plaine d\'inondation sous climat sec', col: ['#a5493a', '#c98a5a', '#8f9a86'], repere: '#f4e8d0', nomRepere: 'le banc de gypse', bloc: 0xa8623a, faille: true, garde: 1.5, pas: null,
    terrain: 'Du rouge, du vert, du rouge. Un banc blanc se raye à l\'ongle.', faux: ['Un granite rose', 'Une craie'],
    fauxMil: ['une mer profonde', 'un lac gelé'], indice: 'Le rouge vient du fer oxydé à l\'air, le vert du fer réduit dans l\'eau stagnante. Le gypse demande une évaporation forte.', fossile: 'Coprolithe', desc: 'L\'argile garde les empreintes très longtemps. C\'est le meilleur terrain pour pister.',
  },
  canyon: {
    roche: 'Grès à stratifications entrecroisées', milieu: 'désert de dunes', col: ['#d99a5e', '#c17a45', '#e6b27a'], repere: '#8a4a30', nomRepere: 'la surface d\'érosion', bloc: 0xc17a45, garde: 0.6, pas: 'dalle', courant: 'vent',
    terrain: 'Des grains ronds, mats, tous de la même taille. Les lamines penchent, puis sont coupées net par les suivantes.', faux: ['Un granite lité', 'Un calcaire récifal'],
    fauxMil: ['un fond marin calme', 'un marécage'], indice: 'Des grains triés et dépolis par le vent, de grandes lamines obliques : des dunes qui avançaient.', fossile: 'Piste fossile', desc: 'La dalle de grès ne garde rien et résonne. Les empreintes du sable s\'effacent vite.',
  },
};
GEO.meandres.courant = 'eau';
const geoDe = () => GEO[CH && CH.reg.carte] || GEO.vallee;
const carnetGeo = () => { const S = SAVE.chasse; S.geo = S.geo || {}; for (const k in GEO) S.geo[k] = Object.assign({ n: 0, ok: 0, fos: 0 }, S.geo[k]); return S.geo; };

// ---- Une coupe : W x T mètres, cases de 0,3 m ----
const COUPE = { W: 10.2, T: 3.9, c: 0.3 };
function nouvelleCoupe(carte) {
  const G = GEO[carte], s = () => Math.random() < 0.5 ? -1 : 1;
  return { carte, pend: carte === 'marais' || G.courant ? 0 : s() * rnd(0.06, 0.13), faille: G.faille ? (Math.random() < 0.5 ? 'normale' : 'inverse') : null, vers: s(), rejet: 0.9, cour: s(), ph: rnd(6) };
}
// Rend { c: couleur (0 à 2, 3 = repère, 4 = plan de faille), d: dureté }. Un banc dur ressort, un lit tendre se creuse.
function roche(K, u, v) {
  const { W, T } = COUPE, m = u - W / 2; let w = v - m * K.pend;
  if (K.faille) { // le plan plonge vers K.vers ; le bloc posé dessus est le toit
    const plan = K.vers * (T / 2 - v) * (K.faille === 'normale' ? 0.6 : 1.1), e = (m - plan) * K.vers; if (Math.abs(e) < 0.16) return { c: 4, d: 0 };
    if (e > 0) w += K.faille === 'normale' ? K.rejet : -K.rejet; w += K.faille === 'normale' ? -K.rejet / 2 : K.rejet / 2;
  }
  const oblique = (pas, dec = 0) => Math.floor((v + K.cour * u * 0.5) / pas + 100 + dec) % 2; // lamines qui descendent vers l'aval
  if (K.carte === 'canyon') { const z = w / 1.3, f = z - Math.floor(z); return f < 0.2 ? { c: 3, d: 0.1 } : { c: oblique(0.34, Math.floor(z) * 0.55) ? 0 : Math.floor(z) % 2 ? 1 : 2, d: 0.8 }; }
  if (K.carte === 'meandres') return w < 1.05 ? { c: 0, d: Math.sin(u * 9.1 + K.ph) * Math.cos(v * 11) * 0.5 + 0.5 } : w < 1.35 ? { c: 3, d: 0.3 } : w < 2.7 ? { c: oblique(0.4) ? 1 : 2, d: 0.6 } : { c: 2, d: 0.25 };
  const r = w - T / 2; if (Math.abs(r) < 0.2) return { c: 3, d: K.carte === 'badlands' ? 1 : 0.3 };
  const n = Math.floor((w + 9) / (K.carte === 'badlands' ? 0.62 : 0.42)); if (K.carte === 'badlands') return { c: ((n % 3) + 3) % 3, d: 0.35 };
  return n % 2 ? { c: 0, d: K.carte === 'marais' ? 0.2 : 1 } : { c: 1, d: K.carte === 'marais' ? 0.5 : 0.15 };
}
const teinteRoche = (K, r) => r.c === 4 ? '#2a2026' : r.c === 3 ? GEO[K.carte].repere : GEO[K.carte].col[r.c];
const sommetCoupe = (K, u) => COUPE.T - Math.max(0, Math.abs(u - COUPE.W / 2) - 3.3) * 1.1 - (Math.sin(u * 1.3 + K.ph) + 1) * 0.25;
function dessineCoupe(cv, K) {
  const { W, T, c } = COUPE, nx = Math.round(W / c), ny = Math.round(T / c), p = 8; cv.width = nx * p; cv.height = ny * p; const x = cv.getContext('2d'); x.fillStyle = '#2a4a6b'; x.fillRect(0, 0, cv.width, cv.height);
  // Le carnet est plus fin que la roche : quatre points par case.
  for (let i = 0; i < nx * 4; i++) for (let j = 0; j < ny * 4; j++) { const u = (i + 0.5) * c / 4, v = (j + 0.5) * c / 4; if (v > sommetCoupe(K, u)) continue; x.fillStyle = teinteRoche(K, roche(K, u, v)); x.fillRect(i * 2, cv.height - (j + 1) * 2, 2, 2); }
}
function formeCoupe(put, l) {
  const { W, T, c } = COUPE, K = l.K, g = {};
  // Rangées de 15 cm : les cases voisines de même roche ne font qu'un bloc, ce qui reste fin sans coûter cher.
  const p = c / 2, bloc = (a, b, v, r) => { const e = 1.5 + Math.round(r.d * 4) * 0.11, k = (b - a) + '_' + e; put(g[k] = g[k] || new THREE.BoxGeometry((b - a) * p, p, e), new THREE.Color(teinteRoche(K, r)).getHex(), (a + b) / 2 * p - W / 2, v, 0); };
  for (let j = -7; j < T / p; j++) {
    const v = (j + 0.5) * p; let a = 0, r0 = null; for (let i = 0; i <= Math.round(W / p); i++) { const u = (i + 0.5) * p, r = i * p < W - 0.01 && v <= sommetCoupe(K, u) ? roche(K, u, Math.max(0.05, v)) : null; if (r0 && (!r || r.c !== r0.c || Math.round(r.d * 4) !== Math.round(r0.d * 4))) { bloc(a, i, v, r0); r0 = null; } if (r && !r0) { a = i; r0 = r; } }
  }
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, q = put(new THREE.DodecahedronGeometry(rnd(0.14, 0.36), 0), GEO[K.carte].bloc, rnd(-4, 4), 0.1, s * rnd(1.3, 2.3)); q.rotation.set(rnd(3), rnd(3), 0); } // éboulis
}
function placeCoupes() { // deux affleurements par grand territoire
  if (MAP < 60) return; const B = MAP - 16, C = CH.camp;
  for (let n = 0; n < 2; n++) {
    let rot = 0; const p = placeLibre(i => {
      const x = rnd(-B, B), z = rnd(-B, B), y = groundY(x, z); rot = 1.03 + rnd(-0.75, 0.75); /* une face au soleil */ const a = Math.cos(rot), b = -Math.sin(rot);
      return Math.hypot(x - C.x, z - C.z) > (n ? 45 : 24) && y > WATER_Y + 0.5 && [-5, -2.5, 2.5, 5].every(d => Math.abs(groundY(x + a * d, z + b * d) - y) < 0.7) && CH.lieux.every(l => Math.hypot(l.x - x, l.z - z) > 22 - i * 0.01) && units.every(u => Math.hypot(u.x - x, u.z - z) > 8) ? [x, z] : [999, 0];
    }, 4.2, 1600);
    if (!p) continue; const l = { k: 'coupe', x: p[0], z: p[1], fait: false, rot, K: nouvelleCoupe(GEO[CH.reg.carte] ? CH.reg.carte : 'vallee') }; CH.lieux.push(l);
    for (const d of [-3.6, -1.8, 0, 1.8, 3.6]) rocks.push({ x: l.x + Math.cos(rot) * d, z: l.z - Math.sin(rot) * d, r: 1.35, m: null }); // on s'y cache, les balles s'y arrêtent
    if (!SIM) poseLieu(l);
  }
}
LIEUX.coupe = { nom: 'Affleurement', ic: '◆', c: '#e0b07a', r: 5.2, e: 'sortir le marteau', forme: formeCoupe, agir: l => leveCoupe(l) };

// ---- Lire la coupe ----
const QGEO = [ // questions de terrain, posées quand le reste est connu
  ['Une faille traverse les couches, et un filon traverse la faille. Quel est le plus jeune ?', ['Le filon', 'La faille', 'Les couches'], 'Ce qui recoupe est plus récent que ce qui est recoupé.'],
  ['Tu trouves des galets de calcaire dans un conglomérat. Le calcaire est...', ['plus ancien que le conglomérat', 'plus jeune', 'du même âge'], 'Il a fallu qu\'il existe, durcisse et s\'use avant d\'y être pris. C\'est le principe d\'inclusion.'],
  ['Des couches inclinées sont recouvertes par des couches horizontales. Tu regardes...', ['une discordance angulaire', 'un pli couché', 'une orogenèse en cours'], 'On a déposé, basculé, érodé, puis déposé de nouveau. Il manque du temps entre les deux.'],
  ['L\'acide ne mousse qu\'une fois la roche réduite en poudre. C\'est probablement...', ['une dolomie', 'un calcaire', 'du sel'], 'La dolomite réagit mal à froid. En poudre, elle offre assez de surface pour mousser.'],
  ['Quel fossile date le mieux une couche ?', ['Une espèce brève et répandue partout', 'Une espèce très ancienne', 'Une espèce rare et locale'], 'C\'est la définition d\'un bon fossile stratigraphique. Les ammonites font ça très bien.'],
  ['La boussole donne une couche orientée nord-sud. Vers où peut-elle plonger ?', ['L\'est ou l\'ouest', 'Le nord ou le sud', 'N\'importe où'], 'Le pendage est toujours perpendiculaire à la direction.'],
  ['Des fentes de dessiccation dans une argile fossile indiquent...', ['une mise à l\'air', 'un séisme', 'un fond marin profond'], 'La boue a séché au soleil. Les fentes sont plus larges vers le haut, ce qui donne aussi le sens de la série.'],
  ['Entre une argile et un granite, lequel est une roche sédimentaire ?', ['L\'argile', 'Le granite', 'Aucun des deux'], 'Question ajoutée au carnet à la demande d\'Adrien, pour Damien.'],
];
const DISPUTES = [
  [['damien', 'C\'est du granite.'], ['paulin', 'Damien, il y a un coquillage dedans.'], ['damien', 'Un coquillage breton, alors.']],
  [['guylain', 'Bwarhh ! Une coupe ! Poussez-vous, je sors la loupe !'], ['jonah', 'C\'est une loupe pour enfants. Il y a une coccinelle sur le manche.'], ['guylain', 'Deux euros chez Trocmalin ! Et la coccinelle est à l\'échelle !']],
  [['damien', 'Granite.'], ['lucas', '... Non.'], ['damien', 'Il parle une fois par semaine, et c\'est pour ça.']],
  [['paulin', 'Je la date au whisky près.'], ['adrien', 'Ce qui veut dire ?'], ['paulin', 'Douze ans d\'âge, minimum.']],
  [['jonah', 'Les géologues lèchent les cailloux. Et c\'est moi qu\'on surveille à table.'], ['guylain', 'C\'est pour reconnaître l\'argile ! Ça colle à la langue !'], ['jonah', 'La voisine aussi, et je n\'ai pas de diplôme.']],
  [['vauquelin', 'Elle penche, votre roche. C\'est du laisser-aller.'], ['paulin', 'C\'est un pendage.'], ['vauquelin', 'De mon temps, les couches se tenaient droites.']],
  [['damien', 'Chez nous, c\'est du granite.'], ['guylain', 'On est pas chez vous.'], ['damien', 'Ça viendra.']],
  [['adrien', 'Tout le port a fait géologie, et personne ne sait déboucher un évier.'], ['lucas', '... C\'est un karst.'], ['paulin', 'Il a raison, l\'eau finit toujours par ressortir chez le voisin.']],
];
function questionGeo(K) { // d'abord la roche, puis le milieu, puis ce que la coupe montre
  const G = GEO[K.carte], S = carnetGeo()[K.carte], bras = x => x > 0 ? 'La droite' : 'La gauche', L = [];
  if (!S.ok) return { q: 'Quelle roche as-tu devant toi ?', r: [G.roche].concat(G.faux), e: G.terrain };
  if (S.ok === 1) return { q: 'Dans quel milieu tout ça s\'est-il déposé ?', r: [G.milieu].concat(G.fauxMil).map(t => t[0].toUpperCase() + t.slice(1)), e: G.indice };
  if (K.faille) L.push({ q: `Suis ${G.nomRepere} de part et d'autre du plan sombre. Quelle faille est-ce ?`, r: K.faille === 'normale' ? ['Normale', 'Inverse', 'Aucune, c\'est un pli'] : ['Inverse', 'Normale', 'Aucune, c\'est un pli'], e: K.faille === 'normale' ? 'Le toit, le bloc posé sur le plan, est descendu. Le terrain a été étiré.' : 'Le toit, le bloc posé sur le plan, est monté. Le terrain a été raccourci.' });
  if (G.courant) L.push({ q: G.courant === 'vent' ? 'Sur ce dessin, vers où soufflait le vent qui a bâti ces dunes ?' : 'Sur ce dessin, vers où coulait la rivière dans la partie sableuse ?', r: [bras(K.cour), bras(-K.cour), 'Impossible à dire'], e: 'Les lamines obliques se déposent sur la face abritée. Elles descendent vers l\'aval du courant.' });
  if (!L.length || Math.random() < 0.35) { const n = (S.qg = (S.qg === undefined ? Math.floor(rnd(QGEO.length)) : S.qg + 1)) % QGEO.length, q = QGEO[n]; return { q: q[0], r: q[1], e: q[2] }; }
  return pick(L);
}
function noteGeo(K, bon) { // points et carnet ; rend le fossile s'il est nouveau
  const S = carnetGeo()[K.carte]; S.n++; CH.bonus += bon ? 150 : 50; let f = null; if (bon) { S.ok++; if (!S.fos) { S.fos = 1; f = GEO[K.carte].fossile; } if (CH.kayoux) gagneMineral(tireMineral(K.carte), tireQualite(true)); } checkAch({}); save(); return f;
}
function leveCoupe(l) {
  if (SIM) { CH.bonus += 50; return; }
  metsPause(true); snd('marteau'); const Q = questionGeo(l.K), ordre = Q.r.map((t, i) => [Math.random(), t, i]).sort((a, b) => a[0] - b[0]);
  show('coupe', `<h2>Affleurement</h2><canvas id="geoCv" class="coupe" role="img" aria-label="Dessin de la coupe : ${geoDe().terrain}"></canvas><p class="dim">${GEO[l.K.carte].terrain}</p><p><b>${Q.q}</b></p><div class="reponses">${ordre.map(([, t, i]) => `<button class="pxb" id="geoR${i}">${t}</button>`).join('')}</div>`, true); dessineCoupe($('geoCv'), l.K);
  ordre.forEach(([, , i]) => on('geoR' + i, () => {
    const bon = i === 0, fos = noteGeo(l.K, bon), S = carnetGeo(), D = DISPUTES[(S.disp = (S.disp || 0) + 1) % DISPUTES.length]; snd(bon ? 'renfort' : 'clic');
    show('coupe', `<h2>${bon ? 'Bien lu' : 'Pas tout à fait'}</h2><canvas id="geoCv" class="coupe" role="img" aria-label="Dessin de la coupe"></canvas>${bon ? '' : `<p><b class="or">Réponse.</b> ${Q.r[0]}.</p>`}<p>${Q.e}</p><p class="bon">${bon ? 150 : 50} points de découverte.${fos ? ` Tu trouves un échantillon : ${fos.toLowerCase()}.` : ''}</p>${dialogue(D)}<div class="pied"><button class="pxb go" id="geoFin">Reprendre la chasse</button></div>`, true); dessineCoupe($('geoCv'), l.K); on('geoFin', () => metsPause(false));
  }));
}
Object.assign(SND, { marteau: (t, v) => { for (const d of [0, 0.32]) { tone(t + d, 0.09, v * 0.4, 'square', 1900, 1250); noise(t + d, 0.06, v * 0.5, 'highpass', 2400); } } });
function blocGeologie() {
  const S = carnetGeo(), K = Object.keys(GEO), n = K.filter(k => S[k].ok).length;
  return pli(`Carnet de géologie : ${n} terrain(s) sur ${K.length}`, K.map(k => S[k].ok ? `<p><b class="or">${MAPS[k].name}.</b> ${GEO[k].roche}${S[k].ok > 1 ? ', ' + GEO[k].milieu : ''}. ${GEO[k].desc} <span class="dim">${S[k].ok} coupe(s) bien lue(s) sur ${S[k].n}. Échantillon : ${GEO[k].fossile.toLowerCase()}.</span></p>` : `<p class="dim"><b>${MAPS[k].name}.</b> Pas encore lu. Cherche un affleurement (◆) sur un territoire vaste.</p>`).join(''))
    + pli(`Herbier : ${Object.keys(FLORE).length} plantes`, Object.entries(FLORE).map(([k, f]) => `<p><b class="or">${f.nom}.</b> ${f.t} <span class="dim">${freinPlante(k)}</span></p>`).join('') + '<p class="dim">Pas de prairie : l\'herbe est apparue tard et ne couvrait pas encore les plaines. Tu te caches dans des fougères et des prêles.</p>');
}

// ---- Le sol : ce qu'il garde, ce qu'il répète ----
function solSous(x, z) { // null, ou la matière qui change quelque chose
  const p = geoDe().pas; if (!p) return null; const y = groundY(x, z);
  if (p === 'galets') return y < 0.1 && y > WATER_Y ? p : null;
  if (p === 'tourbe') return p;
  return Math.sin(x * 0.21) * Math.cos(z * 0.19) + 0.5 * Math.sin((x - z) * 0.11) > 0.35 ? p : null;
}
const SOLS = { galets: { nom: 'galets', bruit: 1.35, vide: true }, tourbe: { nom: 'tourbe', bruit: 0.7 }, dalle: { nom: 'dalle', bruit: 1.15, vide: true } };
const bruitSol = () => { const s = CH && solSous(CH.h.x, CH.h.z); return s ? SOLS[s].bruit : 1; };
const solMuet = (x, z) => { const s = solSous(x, z); return !!s && !!SOLS[s].vide; }; // aucune empreinte
function strateDe(id) { // couleurs des versants raides : on y voit les couches
  const G = GEO[id], C = G.col.concat(G.repere).map(c => new THREE.Color(c)); return (x, y, z) => { const n = Math.floor((y + 9 + (x + z * 0.4) * 0.02) / 1.3); return C[((n % 3) + 3) % 3]; };
}

// ---- Flore du Mésozoïque ----
const FLORE = {
  araucaria: { nom: 'Araucaria', t: 'Un parasol sur un tronc nu. Les sauropodes broutaient les siens, et il en pousse encore au Chili.' },
  ginkgo: { nom: 'Ginkgo', t: 'Feuilles en éventail. Il a survécu aux dinosaures, à la crise et aux trottoirs de Paris.' },
  cycas: { nom: 'Cycas', t: 'Un ananas qui se prend pour un palmier. Toxique. Jonah a vérifié deux fois.' },
  fougere: { nom: 'Fougère arborescente', t: 'Un tronc de racines, une couronne de frondes. Elle veut de l\'eau : si tu en vois, la rivière est proche.' },
  cypres: { nom: 'Cyprès chauve', t: 'Tronc évasé, pieds dans la vase. Il perd ses aiguilles en hiver, d\'où le nom. Vauquelin se sent visé.' },
  conifere: { nom: 'Conifère', t: 'Le fond de forêt de l\'époque. Damien l\'appelle « sapin », et c\'est faux, mais il est content.' },
  prele: { nom: 'Prêle', t: 'Des tiges creuses, à segments, au bord de l\'eau. Pleines de silice : elles servaient à récurer les casseroles.' },
};
const POUSSE = { vallee: ['ginkgo', 'conifere', 'araucaria', 'cycas'], meandres: ['ginkgo', 'conifere', 'fougere'], marais: ['cypres', 'cypres', 'fougere', 'conifere'], badlands: ['araucaria', 'cycas', 'cycas'], canyon: ['araucaria', 'conifere', 'cycas'] };
// De près, les houppiers cessent d'être des ballons : sommets bousculés, une teinte par facette.
function feuillu(m) {
  const g = m.geometry, p = g.attributes.position; if (!/Icosa|Dodeca|Cone/.test(g.type)) return; g.computeBoundingSphere(); const R = g.boundingSphere.radius; if (R < 0.45) return; const h = (x, y, z) => { const s = Math.sin(Math.round(x * 50) * 12.99 + Math.round(y * 50) * 78.23 + Math.round(z * 50) * 37.72) * 43758.5; return s - Math.floor(s) - 0.5; };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + h(x, y, z) * 0.34; p.setXYZ(i, x * k, y + h(y, z, x) * R * 0.14, z * k); }
}
function tachete(g) { const c = g.attributes.color; for (let i = 0; i < c.count; i += 3) { const k = 0.8 + grain(i, 7) * 0.42; for (let j = i; j < i + 3; j++) c.setXYZ(j, c.getX(j) * k, c.getY(j) * k, c.getZ(j) * k); } return g; }
const geoPlante = {}, geoPlanteFin = {}, FINESSES = [[geoPlante, 0], [geoPlanteFin, 2]];
for (const [geoPlante, fine] of FINESSES) { FIN = fine;
  const mk = f => { const L = []; f((g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); L.push(m); return m; }); if (!fine) return mergeMeshes(L); L.forEach(feuillu); return tachete(mergeMeshes(L)); };
  const cyl = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
  // une palme : trois segments qui montent puis retombent, posés en étoile
  const palmes = (put, n, y, R, c1, c2, larg, tombe) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (i % 2) * 0.2; let r = 0.1, h = y; [0.5, 0.05, -tombe].forEach((p, k) => { const l = R * 0.4; if (fine) { const w = larg * [0.8, 1, 0.6][k], P = []; for (let j = 0; j < 6; j++) for (const s of [-1, 1]) { const z = (j / 6 - 0.5) * l, x = s * w * (0.95 - Math.abs(j - 2.5) * 0.04), A = [0, 0.012, z], B = [0, 0.012, z + l * 0.13], C = [x, -0.05, z + l * 0.2]; P.push(...A, ...B, ...C, ...A, ...C, ...B); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const f = put(g, (i + k) % 2 ? c1 : c2, Math.sin(a) * (r + Math.cos(p) * l / 2), h + Math.sin(p) * l / 2, Math.cos(a) * (r + Math.cos(p) * l / 2)); f.rotation.order = 'YXZ'; f.rotation.set(-p, a, 0); } const q = put(new THREE.BoxGeometry(fine ? 0.035 : larg * [0.8, 1, 0.55][k], fine ? 0.03 : 0.05, l), (i + k) % 2 ? c1 : c2, Math.sin(a) * (r + Math.cos(p) * l / 2), h + Math.sin(p) * l / 2, Math.cos(a) * (r + Math.cos(p) * l / 2)); q.rotation.order = 'YXZ'; q.rotation.set(-p, a, 0); r += Math.cos(p) * l * 0.94; h += Math.sin(p) * l * 0.94; }); } };
  geoPlante.araucaria = mk(put => { put(cyl(0.2, 0.42, 9), 0x6b5140, 0, 4.5, 0); for (let i = 0; i < 6; i++) put(cyl(0.3, 0.3, 0.12), 0x4a3630, 0, 1 + i * 1.1, 0); [[8, 2.9, 7], [9, 2.4, 6], [9.8, 1.5, 5]].forEach(([y, R, n], k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k; put(cyl(0.05, 0.09, R, 4), 0x5d3b2a, Math.cos(a) * R / 2, y - 0.15, Math.sin(a) * R / 2, 0, -a, 1.35); put(new THREE.IcosahedronGeometry(0.76, 0), i % 2 ? 0x2f4a26 : 0x3e6b2f, Math.cos(a) * R, y + 0.2, Math.sin(a) * R).scale.y = 0.6; } put(new THREE.DodecahedronGeometry(R * 0.55, 0), 0x3e6b2f, 0, y + 0.35, 0).scale.y = 0.45; }); });
  geoPlante.ginkgo = mk(put => { put(cyl(0.22, 0.4, 4.6), 0x7a6a58, 0, 2.3, 0); [[0.9, 0.5], [2.7, -0.5], [4.6, 0.55]].forEach(([a, r]) => put(cyl(0.08, 0.16, 2.6, 5), 0x7a6a58, Math.cos(a) * 0.7, 4.4, Math.sin(a) * 0.7, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55)); [[0, 7.4, 0, 1.7], [1.5, 6, 0.6, 1.35], [-1.3, 6.2, 0.9, 1.3], [0.1, 5.8, -1.5, 1.35], [0.6, 8.6, 0.3, 1], [-0.7, 5.1, -0.4, 1.1]].forEach(([x, y, z, r], i) => put(new THREE.DodecahedronGeometry(r, 0), [0xa8b04a, 0xc4b84e, 0x8fa044][i % 3], x, y, z, i, i, 0)); });
  geoPlante.cycas = mk(put => { put(cyl(0.42, 0.55, 1.9, 7), 0x5d4636, 0, 0.95, 0); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + j * 0.5; put(new THREE.ConeGeometry(0.13, 0.26, 4), j % 2 ? 0x744630 : 0x8a5a3a, Math.cos(a) * 0.5, 0.35 + j * 0.42, Math.sin(a) * 0.5, 0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)); } palmes(put, 11, 1.85, 2.1, 0x3e6b2f, 0x5a8a3a, 0.34, 0.75); put(new THREE.ConeGeometry(0.24, 0.8, 6), 0xc98a3a, 0, 2.3, 0); });
  geoPlante.fougere = mk(put => { put(cyl(0.17, 0.34, 4.8, 6), 0x4a3630, 0, 2.4, 0, 0, 0, 0.03); for (let i = 0; i < 7; i++) put(new THREE.BoxGeometry(0.34, 0.08, 0.34), 0x6b4a38, 0, 0.7 + i * 0.6, 0, 0, i, 0); palmes(put, 12, 4.7, 3, 0x4f8a3a, 0x6fa648, 0.5, 0.85); palmes(put, 6, 4.9, 1.9, 0x7fae48, 0x5a8a3a, 0.36, 0.2); });
  geoPlante.cypres = mk(put => { put(cyl(0.3, 0.95, 1.8, 7), 0x6b5648, 0, 0.7, 0); put(cyl(0.16, 0.32, 7.4, 6), 0x7a6455, 0, 5, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; put(new THREE.ConeGeometry(0.15, 0.7 + (i % 3) * 0.25, 5), 0x5d4636, Math.cos(a) * (1.3 + (i % 2) * 0.4), 0.25, Math.sin(a) * (1.3 + (i % 2) * 0.4)); } [[4.6, 2.2], [6, 2], [7.3, 1.6], [8.6, 1]].forEach(([y, R], k) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + k * 0.6; put(new THREE.IcosahedronGeometry(R * 0.46, 0), (i + k) % 2 ? 0x6b7f3a : 0x4f6a33, Math.cos(a) * R * 0.72, y, Math.sin(a) * R * 0.72).scale.y = 0.55; if (i % 2) put(new THREE.BoxGeometry(0.1, 0.9, 0.1), 0x8a9a6a, Math.cos(a) * R * 0.9, y - 0.7, Math.sin(a) * R * 0.9); } }); });
  // touffes où l'on se cache : mêmes dimensions que l'ancienne herbe
  // touffes : semées par milliers, donc réduites à quelques faces ; une fronde = deux lames, vues des deux côtés
  const lame = (put, c, x, y, z, larg, l, a, p) => { const g = new THREE.BufferGeometry(), w = larg / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, 0, l, w, 0, 0, -w, 0, 0, 0, 0, l], 3)); const m = put(g, c, x, y, z); m.rotation.order = 'YXZ'; m.rotation.set(-p, a, 0); };
  const touffe = (put, n, R, c1, c2, larg) => { if (fine) { n = Math.round(n * 1.9); larg *= 0.78; } for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (i % 3) * 0.2, p = 0.75 + (i % 3) * 0.25, l = R * 0.62; lame(put, i % 2 ? c1 : c2, 0, 0, 0, larg * 0.8, l * 1.7, a, p); const r = Math.cos(p) * l, h = Math.sin(p) * l; lame(put, i % 2 ? c2 : c1, Math.sin(a) * r, h, Math.cos(a) * r, larg * 1.5, l * 1.15, a, p - 0.75); } };
  geoPlante.tFougere = mk(put => touffe(put, 11, 1.35, 0x7fae48, 0xa8cc62, 0.36));
  const tiges = (put, n, h, R) => { if (fine) n = Math.round(n * 1.9); for (let i = 0; i < n; i++) { const a = i * 2.4, r = R * Math.sqrt(i / n), H1 = h * (0.7 + (i % 3) * 0.15); for (let k = 0; k < 3; k++) { put(new THREE.CylinderGeometry(0.035, 0.055, H1 / 3 - 0.02, 3, 1, true), k % 2 ? 0x7fae48 : 0x5a8a3a, Math.cos(a) * r, H1 / 3 * (k + 0.5), Math.sin(a) * r); if (k) put(new THREE.ConeGeometry(0.17, 0.14, 4, 1, true), 0x3e6b2f, Math.cos(a) * r, H1 / 3 * k, Math.sin(a) * r); } put(new THREE.ConeGeometry(0.07, 0.2, 3, 1, true), 0xc9b078, Math.cos(a) * r, H1 + 0.06, Math.sin(a) * r); } };
  geoPlante.tPrele = mk(put => tiges(put, 5, 1.5, 0.55));
  geoPlante.tSec = mk(put => touffe(put, 9, 1.25, 0xc9b078, 0x8fa044, 0.24));
  // décor bas, qui ne cache rien
  geoPlante.nenuphar = mk(put => { [[0, 0, 0.5], [0.8, 0.4, 0.36], [-0.5, 0.7, 0.42]].forEach(([x, z, r], i) => put(cyl(r, r, 0.04, 7), i ? 0x5a8a3a : 0x3e6b2f, x, 0, z)); put(new THREE.ConeGeometry(0.14, 0.2, 6), 0xf4e8d0, 0.1, 0.12, 0, Math.PI); });
  geoPlante.dalle = mk(put => { const m = put(new THREE.BoxGeometry(1.75, 0.6, 1.5), 0xffffff, 0, -0.1, 0); m.rotation.y = 0.2; put(new THREE.BoxGeometry(1.45, 0.4, 1.3), 0xdddddd, 0.1, 0.38, 0.05, 0, 0.5, 0); put(new THREE.BoxGeometry(1, 0.3, 1), 0xffffff, -0.1, 0.7, 0, 0, 0.1, 0); });
}
FIN = 0;
const TOUFFE = { vallee: 'tFougere', meandres: 'tPrele', marais: 'tPrele', badlands: 'tSec', canyon: 'tSec' }, rocheTeinte = {};
function rocheDe(id) { // blocs du pays : dalles pour les roches litées, galets ailleurs
  if (rocheTeinte[id]) return rocheTeinte[id]; const g = (id === 'meandres' || id === 'marais' ? rockGeo : geoPlante.dalle).clone(), a = g.attributes.color, c = new THREE.Color(GEO[id].bloc), base = id === 'meandres' || id === 'marais' ? new THREE.Color(0x6e6e78).r : 1;
  for (let i = 0; i < a.count; i++) { const k = a.getX(i) / base; a.setXYZ(i, c.r * k, c.g * k, c.b * k); } return rocheTeinte[id] = g;
}
function habilleFlore(id) { // appelé après la pose du décor, avant le regroupement
  const P = POUSSE[id]; if (!P) return;
  for (const t of trees) { const humide = groundY(t.x, t.z) < 0.25 && id !== 'badlands' && id !== 'canyon', e = humide && Math.random() < 0.6 ? 'fougere' : pick(P); t.esp = e; t.m.geometry = e === 'conifere' ? grandArbre[t.k % 2] : geoPlante[e]; t.m.scale.setScalar(rnd(0.85, 1.12)); }
  for (const g of grass) if (g.m) g.m.geometry = geoPlante[TOUFFE[id]];
  for (const r of rocks) if (r.m) { r.m.geometry = rocheDe(id); if (id !== 'meandres' && id !== 'marais') r.m.rotation.set(rnd(-0.12, 0.12), rnd(6), rnd(-0.12, 0.12)); }
  const seme = (geo, n, ok, y) => { // une série par quart de carte, pour n'afficher que ce qui est devant
    const L = [[], [], [], []], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(); for (let i = 0, k = 0; i < n * 30 && k < n; i++) { const x = rnd(-MAP + 4, MAP - 4), z = rnd(-MAP + 4, MAP - 4), h = groundY(x, z); if (!ok(h) || bridgeAt(x, z)) continue; k++; L[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)].push(M.compose(V.set(x, y === undefined ? h : y, z), Q.setFromAxisAngle(HAUT, rnd(6)), S.setScalar(rnd(0.7, 1.2))).clone()); }
    for (const l of L) if (l.length) { const im = new THREE.InstancedMesh(geo, flatMat, l.length); l.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); scenery.push(im); }
  };
  const k = MAP > 60 ? 1 : 0.3; if (id !== 'canyon' && id !== 'cote' && id !== 'volcan') seme(geoPlante.tPrele, Math.round((id === 'marais' ? 190 : 130) * k), h => h > WATER_Y - 0.3 && h < WATER_Y + 0.15);
  if (id === 'marais' || id === 'vallee' || id === 'meandres') seme(geoPlante.nenuphar, Math.round((id === 'marais' ? 170 : 45) * k), h => h < WATER_Y - 0.35, WATER_Y + 0.04);
}
SAYNETES.push(
  [['guylain', 'Bwarhh ! On a tous fait géologie, ici, et on vit au milieu des fossiles vivants !'], ['jonah', 'C\'est la première fois que le diplôme sert.'], ['adrien', 'Et la dernière, au rythme où vous l\'arrosez.']],
  [['damien', 'Le granite, ça, c\'est une roche. Le reste, c\'est de la boue avec de l\'ambition.'], ['jonah', 'Tu viens de décrire Vauquelin.']],
  [['paulin', 'Un compsognathus et un tyrannosaure sur la même île. Il y a quatre-vingts millions d\'années entre les deux.'], ['guylain', 'Et Damien et le savon ?'], ['paulin', 'Pareil. Ils ne se sont jamais croisés.']],
  [['lucas', '... Belle discordance.'], ['jonah', 'La roche ?'], ['lucas', 'Non. Damien et Paulin qui chantent.']],
);
