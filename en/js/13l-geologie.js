// ================= Géologie et flore : un terrain par carte, des affleurements à lire, un sol qui compte =================
// Le relief des batailles n'est pas touché : tout ici ne sert qu'à la chasse à pied.
// Une coupe est une fonction roche(u, v). La même sert au modèle 3D et au dessin du carnet : ce qu'on voit est ce qu'on lit.
const GEO = {
  vallee: {
    roche: "Alternating marl and limestone", milieu: "open sea, below wave base", col: ['#d8cfae', '#8f9688', '#cdbf97'], repere: '#7a4a32', nomRepere: "the ash bed", bloc: 0xb9ae8c, faille: true, garde: 1, pas: null,
    terrain: "Hard pale beds separated by soft grey ones. A drop of acid: it fizzes hard.", faux: ["A weathered granite", "A dune sandstone"],
    fauxMil: ["a dune desert", "a floodplain"], indice: "Ammonites and regular beds point to an open sea. The alternation often follows climate cycles.", fossile: 'Ammonite', desc: "Marly ground keeps footprints normally.",
  },
  meandres: {
    roche: "Alluvium: gravel, sand and silt", milieu: "meandering river", col: ['#8a7a5a', '#c9b078', '#a08a5c'], repere: '#3b2a22', nomRepere: "the driftwood bed", bloc: 0x8f8a80, garde: 1.2, pas: 'galets',
    terrain: "Gravel at the base, sand above, silt at the top. Nothing is cemented, the hammer sinks in.", faux: ["A moraine", "A very, very weathered granite"],
    fauxMil: ["a reef", "a glacier"], indice: "Grain size decreases upwards: the channel moved away and the current weakened. That's the signature of a point bar.", fossile: "Silicified wood", desc: "Silt keeps footprints well. At the water's edge, gravel keeps none and rings under your boots.",
  },
  marais: {
    roche: "Clay and peat", milieu: "oxygen-poor swamp", col: ['#2f2a26', '#6b6f62', '#3b332a'], repere: '#c9b078', nomRepere: "the flood sand bed", bloc: 0x5a5648, garde: 1.3, pas: 'tourbe',
    terrain: "Black, grey, black again. It stains, it smells of eggs, and you find whole leaves in it.", faux: ["A basalt", "A black granite"],
    fauxMil: ["a wave-beaten beach", "a dune desert"], indice: "Without oxygen, plants don't decay. They pile up, and become coal if given enough time.", fossile: "Amber", desc: "Peat muffles your steps. Footprints last a long time in it.",
  },
  badlands: {
    roche: "Variegated clays with gypsum", milieu: "floodplain in a dry climate", col: ['#a5493a', '#c98a5a', '#8f9a86'], repere: '#f4e8d0', nomRepere: "the gypsum bed", bloc: 0xa8623a, faille: true, garde: 1.5, pas: null,
    terrain: "Red, green, red. A white bed scratches with a fingernail.", faux: ["A pink granite", "A chalk"],
    fauxMil: ["a deep sea", "a frozen lake"], indice: "Red comes from iron oxidised in air, green from iron reduced in stagnant water. Gypsum needs strong evaporation.", fossile: "Coprolite", desc: "Clay keeps footprints for a very long time. It's the best ground for tracking.",
  },
  canyon: {
    roche: "Cross-bedded sandstone", milieu: "dune desert", col: ['#d99a5e', '#c17a45', '#e6b27a'], repere: '#8a4a30', nomRepere: "the erosion surface", bloc: 0xc17a45, garde: 0.6, pas: 'dalle', courant: 'vent',
    terrain: "Round, frosted grains, all the same size. The laminae slope, then are cut clean by the next ones.", faux: ["A layered granite", "A reef limestone"],
    fauxMil: ["a calm seabed", "a swamp"], indice: "Grains sorted and frosted by the wind, large slanted laminae: dunes on the move.", fossile: "Fossil trackway", desc: "The sandstone slab keeps nothing and echoes. Footprints in sand fade fast.",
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
LIEUX.coupe = { nom: "Outcrop", ic: '◆', c: '#e0b07a', r: 5.2, e: "take out the hammer", forme: formeCoupe, agir: l => leveCoupe(l) };

// ---- Lire la coupe ----
const QGEO = [ // questions de terrain, posées quand le reste est connu
  ["A fault cuts through the beds, and a vein cuts through the fault. Which is the youngest?", ["The vein", "The fault", "The beds"], "What cuts is younger than what is cut."],
  ["You find limestone pebbles in a conglomerate. The limestone is...", ["older than the conglomerate", "younger", "the same age"], "It had to exist, harden and wear down before being caught in it. That's the principle of inclusions."],
  ["Tilted beds are covered by horizontal ones. You're looking at...", ["an angular unconformity", "a recumbent fold", "a mountain range in progress"], "Deposited, tilted, eroded, then deposited again. Time is missing between the two."],
  ["Acid only fizzes once the rock is ground to powder. It's probably...", ["a dolostone", "a limestone", "salt"], "Dolomite reacts poorly when cold. As powder, it offers enough surface to fizz."],
  ["Which fossil dates a bed best?", ["A short-lived species found everywhere", "A very ancient species", "A rare, local species"], "That's the definition of a good index fossil. Ammonites are very good at it."],
  ["The compass gives a bed striking north-south. Which way can it dip?", ["East or west", "North or south", "Any way at all"], "Dip is always perpendicular to strike."],
  ["Desiccation cracks in a fossil clay show...", ["exposure to air", "an earthquake", "a deep seabed"], "The mud dried in the sun. The cracks are wider at the top, which also tells you which way is up."],
  ["Between a clay and a granite, which is a sedimentary rock?", ["The clay", "The granite", "Neither"], "Question added to the notebook at Adrien's request, for Damien."],
];
const DISPUTES = [
  [['damien', "It's granite."], ['paulin', "Damien, there's a seashell in it."], ['damien', "A Breton seashell, then."]],
  [['guylain', "Bwarhh! A section! Out of the way, I'm getting the magnifying glass!"], ['jonah', "That's a children's magnifying glass. There's a ladybird on the handle."], ['guylain', "Two euros at Trocmalin! And the ladybird gives the scale!"]],
  [['damien', 'Granite.'], ['lucas', "... No."], ['damien', "He speaks once a week, and that's what for."]],
  [['paulin', "I can date it to within one whisky."], ['adrien', "Meaning?"], ['paulin', "Aged twelve years, minimum."]],
  [['jonah', "Geologists lick rocks. And I'm the one they watch at the table."], ['guylain', "It's to identify clay! It sticks to your tongue!"], ['jonah', "So does the neighbour, and I don't have a degree."]],
  [['vauquelin', "Your rock is tilting. That's slovenly."], ['paulin', "It's a dip."], ['vauquelin', "In my day, beds stood up straight."]],
  [['damien', "Back home, it's granite."], ['guylain', "We're not back home."], ['damien', "It'll come."]],
  [['adrien', "The whole port studied geology, and nobody can unblock a sink."], ['lucas', "... It's a karst."], ['paulin', "He's right, water always comes out at the neighbour's in the end."]],
];
function questionGeo(K) { // d'abord la roche, puis le milieu, puis ce que la coupe montre
  const G = GEO[K.carte], S = carnetGeo()[K.carte], bras = x => x > 0 ? "The right" : "The left", L = [];
  if (!S.ok) return { q: "What rock is in front of you?", r: [G.roche].concat(G.faux), e: G.terrain };
  if (S.ok === 1) return { q: "In what environment was all this deposited?", r: [G.milieu].concat(G.fauxMil).map(t => t[0].toUpperCase() + t.slice(1)), e: G.indice };
  if (K.faille) L.push({ q: `Follow ${G.nomRepere} on either side of the dark plane. What kind of fault is it?`, r: K.faille === 'normale' ? ["Normal", "Reverse", "None, it's a fold"] : ["Reverse", "Normal", "None, it's a fold"], e: K.faille === 'normale' ? "The hanging wall, the block resting on the plane, went down. The ground was stretched." : "The hanging wall, the block resting on the plane, went up. The ground was shortened." });
  if (G.courant) L.push({ q: G.courant === 'vent' ? "In this drawing, which way was the wind that built these dunes blowing?" : "In this drawing, which way did the river flow in the sandy part?", r: [bras(K.cour), bras(-K.cour), "Impossible to tell"], e: "Slanted laminae settle on the sheltered side. They slope down-current." });
  if (!L.length || Math.random() < 0.35) { const n = (S.qg = (S.qg === undefined ? Math.floor(rnd(QGEO.length)) : S.qg + 1)) % QGEO.length, q = QGEO[n]; return { q: q[0], r: q[1], e: q[2] }; }
  return pick(L);
}
function noteGeo(K, bon) { // points et carnet ; rend le fossile s'il est nouveau
  const S = carnetGeo()[K.carte]; S.n++; CH.bonus += bon ? 150 : 50; let f = null; if (bon) { S.ok++; if (!S.fos) { S.fos = 1; f = GEO[K.carte].fossile; } if (CH.kayoux) gagneMineral(tireMineral(K.carte), tireQualite(true)); } checkAch({}); save(); return f;
}
function leveCoupe(l) {
  if (SIM) { CH.bonus += 50; return; }
  metsPause(true); snd('marteau'); const Q = questionGeo(l.K), ordre = Q.r.map((t, i) => [Math.random(), t, i]).sort((a, b) => a[0] - b[0]);
  show('coupe', `<h2>Outcrop</h2><canvas id="geoCv" class="coupe" role="img" aria-label="Drawing of the section: ${geoDe().terrain}"></canvas><p class="dim">${GEO[l.K.carte].terrain}</p><p><b>${Q.q}</b></p><div class="reponses">${ordre.map(([, t, i]) => `<button class="pxb" id="geoR${i}">${t}</button>`).join('')}</div>`, true); dessineCoupe($('geoCv'), l.K);
  ordre.forEach(([, , i]) => on('geoR' + i, () => {
    const bon = i === 0, fos = noteGeo(l.K, bon), S = carnetGeo(), D = DISPUTES[(S.disp = (S.disp || 0) + 1) % DISPUTES.length]; snd(bon ? 'renfort' : 'clic');
    show('coupe', `<h2>${bon ? "Well read" : "Not quite"}</h2><canvas id="geoCv" class="coupe" role="img" aria-label="Drawing of the section"></canvas>${bon ? '' : `<p><b class="or">Answer.</b> ${Q.r[0]}.</p>`}<p>${Q.e}</p><p class="bon">${bon ? 150 : 50} discovery points.${fos ? ` You find a sample: ${fos.toLowerCase()}.` : ''}</p>${dialogue(D)}<div class="pied"><button class="pxb go" id="geoFin">Back to the hunt</button></div>`, true); dessineCoupe($('geoCv'), l.K); on('geoFin', () => metsPause(false));
  }));
}
Object.assign(SND, { marteau: (t, v) => { for (const d of [0, 0.32]) { tone(t + d, 0.09, v * 0.4, 'square', 1900, 1250); noise(t + d, 0.06, v * 0.5, 'highpass', 2400); } } });
function blocGeologie() {
  const S = carnetGeo(), K = Object.keys(GEO), n = K.filter(k => S[k].ok).length;
  return pli(`Geology notebook: ${n} region(s) of ${K.length}`, K.map(k => S[k].ok ? `<p><b class="or">${MAPS[k].name}.</b> ${GEO[k].roche}${S[k].ok > 1 ? ', ' + GEO[k].milieu : ''}. ${GEO[k].desc} <span class="dim">${S[k].ok} section(s) read correctly out of ${S[k].n}. Sample: ${GEO[k].fossile.toLowerCase()}.</span></p>` : `<p class="dim"><b>${MAPS[k].name}.</b> Not read yet. Look for an outcrop (◆) in a vast region.</p>`).join(''))
    + pli(`Herbarium: ${Object.keys(FLORE).length} plants`, Object.entries(FLORE).map(([k, f]) => `<p><b class="or">${f.nom}.</b> ${f.t} <span class="dim">${freinPlante(k)}</span></p>`).join('') + "<p class=\"dim\">No meadows: grass appeared late and didn't cover the plains yet. You hide in ferns and horsetails.</p>");
}

// ---- Le sol : ce qu'il garde, ce qu'il répète ----
function solSous(x, z) { // null, ou la matière qui change quelque chose
  const p = geoDe().pas; if (!p) return null; const y = groundY(x, z);
  if (p === 'galets') return y < 0.1 && y > WATER_Y ? p : null;
  if (p === 'tourbe') return p;
  return Math.sin(x * 0.21) * Math.cos(z * 0.19) + 0.5 * Math.sin((x - z) * 0.11) > 0.35 ? p : null;
}
const SOLS = { galets: { nom: 'gravel', bruit: 1.35, vide: true }, tourbe: { nom: 'peat', bruit: 0.7 }, dalle: { nom: 'bare slab', bruit: 1.15, vide: true } };
const bruitSol = () => { const s = CH && solSous(CH.h.x, CH.h.z); return s ? SOLS[s].bruit : 1; };
const solMuet = (x, z) => { const s = solSous(x, z); return !!s && !!SOLS[s].vide; }; // aucune empreinte
function strateDe(id) { // couleurs des versants raides : on y voit les couches
  const G = GEO[id], C = G.col.concat(G.repere).map(c => new THREE.Color(c)); return (x, y, z) => { const n = Math.floor((y + 9 + (x + z * 0.4) * 0.02) / 1.3); return C[((n % 3) + 3) % 3]; };
}

// ---- Flore du Mésozoïque ----
const FLORE = {
  araucaria: { nom: "Monkey puzzle", t: "A parasol on a bare trunk. Sauropods browsed its cousins, and they still grow in Chile." },
  ginkgo: { nom: 'Ginkgo', t: "Fan-shaped leaves. It survived the dinosaurs, the recession and the pavements of Paris." },
  cycas: { nom: "Cycad", t: "A pineapple that thinks it's a palm tree. Toxic. Jonah checked twice." },
  fougere: { nom: "Tree fern", t: "A trunk of roots, a crown of fronds. It wants water: if you see one, the river is near." },
  cypres: { nom: "Bald cypress", t: "Flared trunk, feet in the mud. It loses its needles in winter, hence the name. Vauquelin feels targeted." },
  conifere: { nom: "Conifer", t: "The basic forest of the time. Damien calls it \"Christmas tree\", which is wrong, but he's happy." },
  prele: { nom: "Horsetail", t: "Hollow, jointed stems at the water's edge. Full of silica: people used them to scour saucepans." },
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
  [['guylain', "Bwarhh! We all studied geology here, and we live among living fossils!"], ['jonah', "It's the first time that degree has been useful."], ['adrien', "And the last, at the rate you're watering it."]],
  [['damien', "Granite, now that's a rock. Everything else is mud with ambition."], ['jonah', "You've just described Vauquelin."]],
  [['paulin', "A compsognathus and a tyrannosaurus on the same island. There are eighty million years between them."], ['guylain', "What about Damien and soap?"], ['paulin', "Same. They never met."]],
  [['lucas', "... Nice unconformity."], ['jonah', "The rock?"], ['lucas', "No. Damien and Paulin singing."]],
);
