// ================= Minéraux et stand de Géode : trouver, dégager, revendre =================
// Géode est l'association de Paulin et Jonah : ils vendent des kayoux. Trois minéraux par terrain,
// choisis parce qu'ils existent vraiment dans ce genre de roche. On ne garde le sac que si l'on rentre vivant.
const MINERAUX = {
  calcite: { nom: 'Calcite', c: 'vallee', f: 'CaCO₃', s: 'trigonal', d: '3', prix: 35, rar: 6, col: 0xf4e8c1, col2: 0xe0cfa0, forme: 'dent', t: "In veins through limestone beds. Fizzes in acid, cleaves into rhombs." },
  pyrite: { nom: 'Pyrite', c: 'vallee', f: 'FeS₂', s: "cubic", d: "6 to 6.5", prix: 55, rar: 3, col: 0xe0b04a, col2: 0xb8863a, forme: 'cube', t: "Grows in marl beds without oxygen. Striated cubes, and generations of disappointed gold diggers." },
  celestine: { nom: "Celestine", c: 'vallee', f: 'SrSO₄', s: "orthorhombic", d: "3 to 3.5", prix: 110, rar: 1, col: 0x8cc5d6, col2: 0x5a9ab8, forme: 'lame', t: "Lines cavities in limestone. Sky blue, and surprisingly heavy in the hand." },
  agate: { nom: 'Agate', c: 'meandres', f: 'SiO₂', s: "trigonal, fibrous", d: "6.5 to 7", prix: 40, rar: 6, col: 0xb8622b, col2: 0xf4e8c1, forme: 'nodule', t: "Born in a lava bubble far upstream, then rolled all the way here. The bands show once it's wet." },
  grenat: { nom: "Almandine garnet", c: 'meandres', f: 'Fe₃Al₂(SiO₄)₃', s: "cubic", d: "7 to 7.5", prix: 60, rar: 3, col: 0x8e2c25, col2: 0xc4452e, forme: 'dode', t: "Torn from mica schists, too hard to wear down. It gathers with heavy sands." },
  or: { nom: "Gold flakes", c: 'meandres', f: 'Au', s: "cubic", d: "2.5 to 3", prix: 140, rar: 1, col: 0xf2c14e, col2: 0xffe08a, forme: 'paille', t: "Very dense, it stays at the base of the channel, behind the pebbles. It bends, pyrite breaks." },
  siderite: { nom: "Siderite", c: 'marais', f: 'FeCO₃', s: 'trigonal', d: "3.5 to 4.5", prix: 35, rar: 6, col: 0x8a5a3a, col2: 0xb8814e, forme: 'nodule', t: "Brown nodules in clay, where iron lacks oxygen. Sometimes holds a fossil leaf." },
  marcasite: { nom: 'Marcasite', c: 'marais', f: 'FeS₂', s: "orthorhombic", d: "6 to 6.5", prix: 55, rar: 3, col: 0xd8c48e, col2: 0x9a8a5a, forme: 'crete', t: "Same formula as pyrite, different architecture. It decays into white powder and eats its own label." },
  vivianite: { nom: 'Vivianite', c: 'marais', f: 'Fe₃(PO₄)₂·8H₂O', s: "monoclinic", d: "1.5 to 2", prix: 120, rar: 1, col: 0x2a5a8a, col2: 0x3e8a7a, forme: 'lame', t: "Iron, plus phosphorus from bones and shells. Colourless out of the peat, blue in the light." },
  gypse: { nom: "Gypsum", c: 'badlands', f: 'CaSO₄·2H₂O', s: "monoclinic", d: '2', prix: 30, rar: 6, col: 0xfbf3d9, col2: 0xd8cfae, forme: 'fer', t: "Left behind when salt water evaporates. A fingernail scratches it, and it forms arrowhead twins." },
  barytine: { nom: "Barite rose", c: 'badlands', f: 'BaSO₄', s: "orthorhombic", d: "3 to 3.5", prix: 60, rar: 3, col: 0xc98a5a, col2: 0xa5623a, forme: 'rose', t: "Blades in a rosette, reddened by sand. Far too heavy for a flower." },
  opale: { nom: "Opal", c: 'badlands', f: 'SiO₂·nH₂O', s: "amorphous", d: "5.5 to 6.5", prix: 135, rar: 1, col: 0xcfe4e0, col2: 0xe8743b, forme: 'opale', t: "Tiny stacked silica spheres diffract light. No crystal lattice: it's a mineraloid." },
  goethite: { nom: "Goethite concretion", c: 'canyon', f: 'FeO(OH)', s: "orthorhombic", d: "5 to 5.5", prix: 35, rar: 6, col: 0x3b2a22, col2: 0x5d3b2a, forme: 'bille', t: "Balls of sandstone cemented by iron. They come out of the rock by themselves as the sandstone wears away." },
  azurite: { nom: 'Azurite', c: 'canyon', f: 'Cu₃(CO₃)₂(OH)₂', s: "monoclinic", d: "3.5 to 4", prix: 65, rar: 3, col: 0x2a4a9b, col2: 0x3e8a5a, forme: 'crete', t: "A sign of copper-rich water passing through sandstone. Turns to green malachite over time." },
  carnotite: { nom: 'Carnotite', c: 'canyon', f: 'K₂(UO₂)₂(VO₄)₂·3H₂O', s: "monoclinic", d: '2', prix: 130, rar: 1, col: 0xf2e24e, col2: 0xc8b02a, forme: 'poudre', t: "A uranium ore, canary yellow, around fossil wood. Radioactive: don't keep it in your trouser pocket." },
};
const QUALITES = [["Chip", 0.5], ["Fine sample", 1], ["Collector's piece", 1.7]], SAC_MAX = 6;
const qNom = q => QUALITES[q][0], coteMin = c => Math.round(MINERAUX[c.m].prix * QUALITES[c.q][1]);
const mineraux = () => Object.entries(MINERAUX), ceuxDe = carte => mineraux().filter(([, m]) => m.c === carte);
const geode = () => { const S = SAVE.chasse, G = S.geode || (S.geode = {}); G.sac = G.sac || []; G.coll = G.coll || {}; G.vendu = G.vendu || 0; G.humeur = G.humeur || {}; if (!MINERAUX[G.cmd] || !cmdPossible(G.cmd)) G.cmd = choisitCmd(); return G; };
function cmdPossible(k) { return typeof carteAMoi !== 'function' || carteAMoi(MINERAUX[k].c); }
function choisitCmd(av) { const T = Object.keys(MINERAUX).filter(k => MINERAUX[k].rar > 1 && k !== av), L = T.filter(cmdPossible); return pick(L.length ? L : T); }
function tireMineral(carte) { const L = ceuxDe(carte); let r = Math.random() * L.reduce((a, [, m]) => a + m.rar, 0); for (const [k, m] of L) if ((r -= m.rar) < 0) return k; return L[0][0]; }
const tireQualite = soin => { const r = Math.random(); return soin ? r < 0.12 ? 0 : r < 0.7 ? 1 : 2 : r < 0.62 ? 0 : r < 0.95 ? 1 : 2; };

// ---- Forme des cristaux : la même en 3D sur la roche et en dessin au stand ----
function cristaux(put, m, ox = 0, oy = 0.5, oz = 0, k = 1) {
  const C = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = put(g, c, ox + x * k, oy + y * k, oz + z * k); q.rotation.set(rx, ry, rz); q.scale.multiplyScalar(k); return q; }, c = i => i % 3 ? m.col : m.col2, n = { dent: 9, cube: 7, lame: 9, nodule: 3, dode: 8, paille: 14, crete: 11, fer: 7, rose: 12, opale: 3, bille: 9, poudre: 16 }[m.forme];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = 0.07 + 0.3 * Math.sqrt(i / n), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.16 + 0.16 * grain(i, 5), inc = 0.75;
    if (m.forme === 'dent') { C(new THREE.ConeGeometry(0.055, h * 1.5, 6), c(i), x, h * 0.6, z, z * inc * 2, 0, -x * inc * 2); }
    else if (m.forme === 'cube') { const s = 0.1 + 0.13 * grain(i, 6), q = C(new THREE.BoxGeometry(s, s, s), c(i), x * 0.8, s * 0.35, z * 0.8, grain(i, 1), a, grain(i, 2)); for (let j = -1; j < 2; j++) { const l = C(new THREE.BoxGeometry(s * 1.01, s * 0.02, s * 1.01), ton(m.col, 0.75), x * 0.8, s * 0.35, z * 0.8); l.rotation.copy(q.rotation); l.position.add(new THREE.Vector3(0, j * s * 0.28 * k, 0).applyEuler(q.rotation)); } }
    else if (m.forme === 'lame') { C(new THREE.CylinderGeometry(0.02, 0.055, h * 1.6, 4), c(i), x, h * 0.6, z, z * 2, a, -x * 2).scale.z *= 0.45; }
    else if (m.forme === 'nodule') { const s = 0.17 - i * 0.03; C(new THREE.SphereGeometry(s, 9, 7), m.col, x * 1.3, s * 0.6, z * 1.3).scale.y *= 0.8; for (let j = 0; j < 4; j++) C(new THREE.CylinderGeometry(s * (0.86 - j * 0.2), s * (0.86 - j * 0.2), 0.006, 12), j % 2 ? m.col : m.col2, x * 1.3 + (s * 0.72 + j * 0.004) * 0.6, s * 0.62 + s * 0.5 + j * 0.004, z * 1.3, 0, 0, -0.75); }
    else if (m.forme === 'dode') C(new THREE.DodecahedronGeometry(0.055 + 0.05 * grain(i, 3), 0), c(i), x, 0.05, z, a, a, 0);
    else if (m.forme === 'paille') C(new THREE.DodecahedronGeometry(0.022 + 0.025 * grain(i, 3), 0), c(i), x, 0.015, z, a, 0, 0).scale.y *= 0.4;
    else if (m.forme === 'crete') C(new THREE.CylinderGeometry(0.1, 0.1, 0.024, 6), c(i), x * 0.9, 0.08, z * 0.9, 1.57 + z, 0, a);
    else if (m.forme === 'fer') { for (const s of [-1, 1]) C(new THREE.CylinderGeometry(0.008, 0.055, h * 1.5, 4), s > 0 ? m.col : m.col2, x + s * 0.028, h * 0.6, z, z * 1.6, a, -x * 1.6 - s * 0.22).scale.z *= 0.5; }
    else if (m.forme === 'rose') C(new THREE.SphereGeometry(0.13, 8, 4), c(i), Math.cos(a) * 0.07, 0.12 + (i % 4) * 0.02, Math.sin(a) * 0.07, Math.sin(a) * 1.1, a, Math.cos(a) * 1.1).scale.y *= 0.16;
    else if (m.forme === 'opale') { const s = 0.15 - i * 0.02; C(new THREE.DodecahedronGeometry(s, 1), m.col, x * 1.2, s * 0.5, z * 1.2); [0xe8743b, 0x7fae48, 0x5a9ab8, 0xf2c14e, 0xc4452e].forEach((q, j) => C(new THREE.CircleGeometry(s * 0.3, 5), q, x * 1.2 + Math.cos(j * 1.3) * s * 0.55, s * 1.38, z * 1.2 + Math.sin(j * 1.3) * s * 0.55, -1.57)); }
    else if (m.forme === 'bille') C(new THREE.SphereGeometry(0.05 + 0.05 * grain(i, 3), 8, 6), c(i), x, 0.05, z);
    else C(new THREE.DodecahedronGeometry(0.035 + 0.04 * grain(i, 3), 0), c(i), x, 0.01, z, a, 0, 0).scale.y *= 0.35;
  }
}
const icMin = {};
function imgMineral(k) { // vignette rendue depuis le vrai modèle
  if (icMin[k]) return icMin[k]; const m = MINERAUX[k], L = [], put = (g, c, x, y, z) => { const q = new THREE.Mesh(g, lambert(c)); q.position.set(x, y, z); L.push(q); return q; };
  put(new THREE.DodecahedronGeometry(0.42, 1), GEO[m.c].bloc, 0, -0.28, 0).scale.y = 0.75; cristaux(put, m, 0, 0.0, 0, 1);
  const W = 96, sc = new THREE.Scene(), o = new THREE.Mesh(mergeMeshes(L), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); sc.add(o, new THREE.HemisphereLight(0xffffff, 0x8a8a7a, 1.9)); const l = new THREE.DirectionalLight(0xfff0d0, 2.6); l.position.set(3, 5, 3); sc.add(l);
  const cam = new THREE.OrthographicCamera(-0.52, 0.52, 0.52, -0.52, 0.1, 10); cam.position.set(1.4, 2.4, 3); cam.lookAt(0, 0.03, 0); const rt = new THREE.WebGLRenderTarget(W, W, { samples: 4 }), old = renderer.getClearAlpha(), oc = renderer.getClearColor(new THREE.Color()); renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); const px = new Uint8Array(W * W * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, W, px); renderer.setRenderTarget(null); renderer.setClearColor(oc, old); rt.dispose(); o.geometry.dispose();
  const cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d'), im = x.createImageData(W, W); for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) { const a = ((W - 1 - i) * W + j) * 4, p = (i * W + j) * 4, q = px[a + 3]; for (let n = 0; n < 3; n++) im.data[p + n] = q ? Math.pow(Math.min(1, px[a + n] / q), 1 / 2.2) * 255 : 0; im.data[p + 3] = q; } x.putImageData(im, 0, 0); return icMin[k] = `<img class="mineral" src="${cv.toDataURL()}" alt="">`;
}

// ---- En chasse : des poches à dégager ----
function formePoche(put, l) {
  const G = GEO[l.carte], r = (g, c, x, y, z, s = 1) => { const q = put(g, c, x, y, z); q.scale.y = s; q.rotation.y = x * 7 + z; return q; };
  r(new THREE.DodecahedronGeometry(0.75, 1), G.bloc, 0, 0.2, 0, 0.8); r(new THREE.DodecahedronGeometry(0.42, 0), ton(G.bloc, 0.85), 0.75, 0.12, 0.3, 0.8); r(new THREE.DodecahedronGeometry(0.34, 0), ton(G.bloc, 1.1), -0.62, 0.1, 0.45, 0.7); for (let i = 0; i < 7; i++) r(new THREE.DodecahedronGeometry(0.09 + (i % 3) * 0.03, 0), i % 2 ? G.bloc : ton(G.bloc, 0.8), Math.cos(i * 0.9) * 1.05, 0.06, Math.sin(i * 0.9) * 1.05);
  cristaux(put, MINERAUX[l.min], 0, 0.76, 0, 1.25); // trois fois la taille naturelle : il faut les voir de loin
}
function placePoches() {
  CH.kayoux = []; CH.burin = null; if (MAP < 60 || CH.C.guide) return; const carte = GEO[CH.reg.carte] ? CH.reg.carte : 'vallee', B = MAP - 14, C = CH.camp;
  for (let n = 0; n < 5; n++) { const p = placeLibre(i => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - C.x, z - C.z) > 18 && groundY(x, z) > WATER_Y + 0.3 && CH.lieux.every(l => Math.hypot(l.x - x, l.z - z) > 20 - i * 0.02) ? [x, z] : [999, 0]; }, 1.2, 900); if (!p) continue; const l = { k: 'poche', x: p[0], z: p[1], fait: false, carte, min: tireMineral(carte) }; CH.lieux.push(l); if (!SIM) poseLieu(l); }
}
LIEUX.poche = { nom: "Minerals", ic: '✦', c: '#8cc5d6', r: 2.6, e: "extract the mineral", forme: formePoche, agir: l => ouvrePoche(l) };
function ouvrePoche(l) {
  l.fait = false; if (CH.burin) return; const m = MINERAUX[l.min]; if (CH.kayoux.length >= SAC_MAX) { say("The bag is full: " + SAC_MAX + " rox. Time to go back.", 4); return; }
  if (SIM) { prendsMineral(l, false); return; } metsPause(true);
  show('poche', `<h2>${m.nom}</h2><div class="fiche">${imgMineral(l.min)}<p><b class="or">${m.f}</b>, ${m.s}, hardness ${m.d}. ${m.t}</p></div><p>How do you get it out?</p><div class="reponses"><button class="pxb" id="poB"><b>With a chisel.</b> Ten seconds without moving, little noise, crystals often intact.</button><button class="pxb" id="poM"><b>With a sledgehammer.</b> Right away, but it can be heard from afar and mostly leaves chips.</button></div><p class="dim">Bag: ${CH.kayoux.length} of ${SAC_MAX}. You lose everything if you don't make it home.</p><div class="pied"><button class="pxb" id="poN">Leave it</button></div>`, true);
  on('poB', () => { metsPause(false); CH.burin = { l, t: 0, x: CH.h.x, z: CH.h.z, c: 0 }; say("You're clearing the matrix. Don't move.", 3); }); on('poM', () => { metsPause(false); snd('marteau'); bruit(CH.h.x, CH.h.z, 48 * WX.hear); prendsMineral(l, false); }); on('poN', () => metsPause(false));
}
function stepPoches(dt) { // le burin avance tant que l'on reste sur place
  const b = CH.burin, h = CH.h; if (!b) return; if (!h.alive || Math.hypot(h.x - b.x, h.z - b.z) > 1.2 || CH.menace >= 3) { CH.burin = null; if (h.alive) say("You drop the chisel. The crystal will wait.", 3); return; }
  b.t += dt; if ((b.c -= dt) <= 0) { b.c = 1.25; snd('burin', h.x, h.z, 0.7); bruit(h.x, h.z, 9 * WX.hear); if (!SIM) puff(b.l.x, groundY(b.l.x, b.l.z) + 0.9, b.l.z, GEO[b.l.carte].bloc, 3); } if (b.t >= 10) { CH.burin = null; prendsMineral(b.l, true); }
}
function prendsMineral(l, soin) { l.fait = true; CH.pres = null; if (l.m) { scene.remove(l.m); l.m = null; } gagneMineral(l.min, tireQualite(soin)); }
function gagneMineral(k, q) { if (CH.kayoux.length >= SAC_MAX) return false; CH.kayoux.push({ m: k, q }); if (!SIM) { snd(q === 2 ? 'renfort' : 'clic'); say(`${MINERAUX[k].nom}, ${qNom(q).toLowerCase()}: about ${coteMin({ m: k, q })} points at Géode.`, 4); } return true; }
SND.burin = (t, v) => { tone(t, 0.05, v * 0.3, 'square', 2400, 1700); noise(t, 0.04, v * 0.3, 'highpass', 3200); };
function rangeKayoux(ok) { // fin de chasse : le sac rentre, ou reste dans la nature
  const L = CH.kayoux || []; if (!ok || !L.length) return L.length; const G = geode(); for (const c of L) { G.sac.push(c); G.coll[c.m] = Math.max(G.coll[c.m] || 0, c.q + 1); } G.humeur = {}; return L.length;
}
const bilanKayoux = r => !r.kayoux ? '' : r.ok ? `<p>${r.kayoux} ${r.kayoux > 1 ? "rox brought back" : "rock brought back"}, about <b class="or">${r.coteK} points</b> at Géode. <button class="pxb mini" id="chGeode">Go to the stall</button></p>` : `<p class="mal">${r.kayoux} ${r.kayoux > 1 ? "rox left behind" : "rock left behind"} out there, with the bag.</p>`;

// ---- Le stand ----
const VENDEURS = {
  paulin: { nom: 'Paulin', regle: "Pays 40% more for collector's pieces, half price for chips.", cote: c => coteMin(c) * [0.5, 1, 1.4][c.q], oui: ["Look at those faces. Like a star-sword crystal. I'll take it.", "This one goes in the display case. Jonah, don't touch it.", "Good. The Void watches over your wallet."], non: ["Do you take me for a space slug? The price drops.", "I have a bad feeling about this price."], vide: "Nothing to sell? Come back with crystals. Nice ones. With faces." },
  jonah: { nom: 'Jonah', regle: "Takes everything at the same price, and adds 8% per rock in the lot, up to 40%.", cote: (c, n) => coteMin(c) * (1 + Math.min(5, n - 1) * 0.08), oui: ["Sold. I bag the chips and write \"rare\" on them.", "I'll take the lot. Even the one that looks like a turd. Oh, it is one.", "Deal. Check your change anyway."], non: ["At that price, I'd rather sell you the recipe for stone soup.", "No. And I've already hidden your flask, for your trouble."], vide: "Your bag is empty. I can sell you some rocks, if you want to resell them." },
};
const STAND = [
  [['jonah', "Rox are like cooking: it's all in the presentation."], ['paulin', "You put parsley on my celestine."], ['jonah', "And it sold."]],
  [['guylain', "Bwarhh! How much for the big one there?"], ['paulin', "Guylain, that's the paperweight."], ['guylain', "And how much is it?"]],
  [['damien', "Got any granite?"], ['jonah', "At the back, with the unsold stock."], ['damien', "The best is always at the back. Slurp."]],
  [['adrien', "Géode is a non-profit organisation."], ['jonah', "And we're very good at it."]],
  [['lucas', "... You're selling carnotite. Next to the buffet."], ['paulin', "It's in a box."], ['lucas', "That's the sugar box, Paulin."]],
  [['vauquelin', "Does this crystal cure rheumatism?"], ['paulin', "No, commander. It's calcium sulphate."], ['jonah', "The forty-point one does."]],
  [['lucas', "... That one's nice."], ['paulin', "He said a whole sentence. I'm giving him ten per cent."]],
];
let acheteur = 'paulin', dernierMot = null;
function prixLot(v, L) { const G = geode(), h = G.humeur[v] || 1; return Math.round(L.reduce((a, c) => a + VENDEURS[v].cote(c, L.length) * (c.m === G.cmd ? 2 : 1), 0) * h); }
function vendsLot(v, i) { // i : un seul kayou, ou tout le sac
  const G = geode(), L = i === undefined ? G.sac : [G.sac[i]]; if (!L.length || !L[0]) return 0; const p = prixLot(v, L), cmd = L.some(c => c.m === G.cmd); armu().pts += p; G.vendu += p; dernierMot = [[v, pick(VENDEURS[v].oui)]]; if (i === undefined) G.sac = []; else G.sac.splice(i, 1);
  if (cmd) { G.cmd = choisitCmd(G.cmd); } checkAch({}); save(); if (!SIM) snd('renfort'); return p;
}
function marchande(v) { const G = geode(); if (G.humeur[v]) return false; const ok = Math.random() < 0.55; G.humeur[v] = ok ? 1.25 : 0.85; dernierMot = [['toi', "Come on, make an effort."], [v, ok ? "Fine. A quarter more, and you tell no one." : pick(VENDEURS[v].non)]]; save(); return ok; }
function ongletGeode() {
  const G = geode(), V = VENDEURS[acheteur], S = SAVE.chasse, n = Object.keys(G.coll).length, h = G.humeur[acheteur], cm = MINERAUX[G.cmd]; if (!dernierMot) { S.stand = (S.stand || 0) + 1; dernierMot = STAND[S.stand % STAND.length]; }
  return `<p class="solde">Géode, rox for sale. <b class="or">${armu().pts} points</b> in your pocket.</p><p><b class="or">Current order.</b> ${cm.nom}, at twice the rate. Region: ${MAPS[cm.c].name}.</p>
    <h3>Who you're selling to</h3>${cartes('vendeur', Object.entries(VENDEURS).map(([k, v]) => [k, v.nom, k === 'paulin' ? "Fine pieces" : "In bulk", portrait(k)]), acheteur)}<p>${V.regle}</p>${dialogue(dernierMot)}
    ${G.sac.length ? `<div class="kayoux">${G.sac.map((c, i) => `<div class="kayou">${imgMineral(c.m)}<div><b>${MINERAUX[c.m].nom}</b><small class="${c.q === 2 ? 'or' : 'dim'}">${qNom(c.q)}${c.m === G.cmd ? ", wanted" : ''}</small></div><button class="pxb mini" id="kv_${i}" aria-label="Sell ${MINERAUX[c.m].nom}">${prixLot(acheteur, [c])}</button></div>`).join('')}</div>
      <div class="achat"><button class="pxb go" id="kTout">Sell everything to ${V.nom}, ${prixLot(acheteur, G.sac)} points</button> ${h ? `<span class="${h > 1 ? 'bon' : 'mal'}">Negotiated price: ${h > 1 ? '+ 25' : '− 15'}%</span>` : "<button class=\"pxb\" id=\"kMarch\">Haggle</button>"}</div>${h ? '' : "<p class=\"dim\">One try per seller per outing: a quarter more, or 15% less if they take offence.</p>"}`
    : `<p class="dim">${esc(V.vide)} In a free hunt or in the story, in a vast region, look for mineral pockets (✦ on the map).</p>`}
    ${pli(`Display case: ${n} minerals of ${mineraux().length}`, Object.keys(GEO).map(g => `<h3>${MAPS[g].name}</h3>` + ceuxDe(g).map(([k, m]) => G.coll[k] ? `<div class="fiche">${imgMineral(k)}<p><b class="or">${m.nom}</b>, ${m.f}, ${m.s}, hardness ${m.d}. ${m.t} <span class="dim">Best: ${qNom(G.coll[k] - 1).toLowerCase()}.</span></p></div>` : `<p class="dim">${['', "A rare mineral", '', "An uncommon mineral", '', '', "A common mineral"][m.rar]}, not found yet.</p>`).join('')).join(''))}`;
}
function lieGeode() {
  const g = document.querySelector('[data-g="vendeur"]'); if (g) g.querySelectorAll('button').forEach(b => b.onclick = () => { acheteur = b.dataset.v; dernierMot = null; snd('clic'); showChasse(); });
  geode().sac.forEach((c, i) => on('kv_' + i, () => { vendsLot(acheteur, i); showChasse(); })); on('kTout', () => { vendsLot(acheteur); showChasse(); }); on('kMarch', () => { marchande(acheteur); snd('clic'); showChasse(); });
}
SAYNETES.push(
  [['damien', "An AK, you dip it in mud, you take it out, it shoots."], ['jonah', "That's also what you do with your bread."], ['damien', "And bread doesn't shoot. So, AK."]],
  [['jonah', "I sold a rock I picked up behind the tent."], ['paulin', "To whom?"], ['jonah', "To you, on Tuesday."]],
  [['paulin', "Géode is a serious organisation."], ['guylain', "At the last meeting, we voted for drinks unanimously."], ['paulin', "Seriously."]],
  [['adrien', "A club that sells rocks. You sell what the sea throws out."], ['jonah', "The sea doesn't put labels on them."]],
);
