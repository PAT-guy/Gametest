// ================= Équipe : les plats de Jonah, les morceaux de Lucas, le courrier à moto =================

// ---- L'airfryer de Jonah : un plat à la fois, mangé au départ de la sortie suivante ----
const PLATS = {
  nuggets: { nom: "Compy nuggets", prix: 60, effet: "Breath comes back 30% faster.", b: { souffle: 0.3 }, mot: "Twelve compys, twelve nuggets. Don't count them, they were small." },
  frites: { nom: "Cassava fries", prix: 50, effet: "You walk and run 6% faster.", b: { vitesse: 0.06 }, mot: "Crispy outside, soft inside. Like Paulin after the third glass." },
  accras: { nom: "Cod fritters", prix: 60, effet: "Reload 15% faster.", b: { recharge: 0.15 }, mot: "The cod comes from far away. Don't ask me when from." },
  cuisse: { nom: "Crispy raptor thigh", prix: 90, effet: "Four extra health points.", b: { vie: 4 }, mot: "Twenty minutes at 200 degrees. It ran better than you." },
  boucane: { nom: "Smoked chicken", prix: 80, effet: "Recoil reduced by 20%.", b: { recul: 0.2 }, mot: "In the air fryer, no smoke. My mother doesn't need to know." },
};
// ---- Les deux caves : une bouteille à la fois, avec un bon et parfois un mauvais côté ----
const VINS = {
  brut: { de: 'pib', nom: "Port Refuge Brut", prix: 80, effet: "Reload 15% faster.", b: { recharge: 0.15 } },
  rose: { de: 'pib', nom: "Zouk Rosé", prix: 90, effet: "Movement +10%, but recoil +20%.", b: { vitesse: 0.1, recul: -0.2 } },
  magnum: { de: 'pib', nom: "Saint-Jonah's Magnum", prix: 160, effet: "Four health points, breath 20% faster.", b: { vie: 4, souffle: 0.2 } },
  rouge: { de: 'adrien', nom: "Staining Red", prix: 60, effet: "Four health points, but reload 10% slower.", b: { vie: 4, recharge: -0.1 } },
  blanc: { de: 'adrien', nom: "Triceratops White", prix: 70, effet: "Breath 35% faster, but movement -4%.", b: { souffle: 0.35, vitesse: -0.04 } },
  cuvee: { de: 'adrien', nom: "Corkscrew Reserve", prix: 120, effet: "Recoil -30%, but movement -5%.", b: { recul: 0.3, vitesse: -0.05 } },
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

// ---- Les morceaux de Lucas : les partitions sont dans 13zn-partitions.js ----
const PISTES = {
  blues: { nom: "Forge Blues", genre: 'Blues', prix: 120 }, rock: { nom: "Full Throttle at the Pass", genre: 'Rock', prix: 150 }, reggae: { nom: "Quiet Mangrove", genre: 'Reggae', prix: 120 }, musette: { nom: "Port Refuge Waltz", genre: "Musette waltz", prix: 150 },
  electro: { nom: "Rewired Lighthouse", genre: "Electro", prix: 180 }, metal: { nom: "Black Gorge", genre: "Metal", prix: 180 }, gavotte: { nom: "Wet Breton's Gavotte", genre: "Breton dance", prix: 130 },
};
const mesMorceaux = () => SAVE.chasse.musiques || (SAVE.chasse.musiques = {});
const pisteChoisie = () => PISTES[SAVE.chasse.piste] && mesMorceaux()[SAVE.chasse.piste] ? PISTES[SAVE.chasse.piste] : null;
function choisitPiste(k) { // achète au besoin, puis met sur la platine ; k vide : silence de la forêt
  if (k && !mesMorceaux()[k]) { const S = armu(); if (S.pts < PISTES[k].prix) return false; S.pts -= PISTES[k].prix; mesMorceaux()[k] = 1; }
  SAVE.chasse.piste = k; relancePiste(); save(); return true;
}
// ---- L'onglet du camp ----
function ongletCamp() {
  const S = armu(), plat = platPret(), M = mesMorceaux(), joue = SAVE.chasse.piste || '';
  return `<p class="solde"><b class="or">${S.pts} points</b> in your pocket.</p><h3>Jonah's air fryer</h3><p class="dim">One dish in advance only. It's eaten at the start of the next outing, and its effect lasts until you return.</p>
    <div class="reponses">${Object.entries(PLATS).map(([k, P]) => `<button class="pxb${plat === k ? ' on' : ''}" id="plat_${k}"${plat !== k && S.pts < P.prix ? ' disabled' : ''}><b>${P.nom}</b> <span class="${plat === k ? 'bon' : 'or'}">${plat === k ? "warm" : P.prix + ' points'}</span><br><span class="dim">${P.effet}</span></button>`).join('')}</div>
    ${plat ? dialogue([['jonah', PLATS[plat].mot]]) : ''}
    ${['pib', 'adrien'].map(qui => `<h3>${qui === 'pib' ? 'PIB\'s' : 'Adrien\'s'} cellar</h3><div class="reponses">${Object.entries(VINS).filter(([, V]) => V.de === qui).map(([k, V]) => `<button class="pxb${vinPret() === k ? ' on' : ''}" id="vin_${k}"${vinPret() !== k && S.pts < prixVin(k) ? ' disabled' : ''}><b>${V.nom}</b> <span class="${vinPret() === k ? 'bon' : 'or'}">${vinPret() === k ? "chilled" : prixVin(k) + ' points'}</span><br><span class="dim">${V.effet}</span></button>`).join('')}</div>`).join('')}
    <p class="dim">One bottle in advance only, on top of the dish. It's drunk at the start.</p>
    <h3>Lucas's songs</h3><p class="dim">At camp, Lucas plays the chosen song live. In the forest, it follows you as long as nothing threatens you.</p>
    <div class="reponses"><button class="pxb${joue ? '' : ' on'}" id="mus_">Nothing, just the forest</button>${Object.entries(PISTES).map(([k, P]) => `<button class="pxb${joue === k ? ' on' : ''}" id="mus_${k}"${!M[k] && S.pts < P.prix ? ' disabled' : ''}><b>${P.nom}</b> <span class="dim">${P.genre}</span> <span class="${M[k] ? 'bon' : 'or'}">${joue === k ? "now playing" : M[k] ? "yours" : P.prix + ' points'}</span></button>`).join('')}</div>
    ${VOL.mus <= 0 ? "<p class=\"mal\">Music is turned off in the sound settings.</p>" : ''}${dialogue([['lucas', joue ? "... I wrote it for the road." : "... Choose. Or don't."]])}`;
}
function lieCamp() {
  for (const k in VINS) on('vin_' + k, () => { acheteVin(k); showChasse(); });
  for (const k in PLATS) on('plat_' + k, () => { achetePlat(k); showChasse(); });
  for (const k of [''].concat(Object.keys(PISTES))) on('mus_' + k, () => { initAudio(); choisitPiste(k); showChasse(); });
}

// ---- Le courrier : quelqu'un vient à moto chercher une bête, ton sac, ou t'apporte des balles ----
let PART_COURRIER = 0.75; const PART_SAC = 0.9, PRIX_RAVITO = 100, VMOTO = 11;
const coursier = () => CH.ami && CH.ami.g.k === 'lucas' ? 'guylain' : 'lucas';
const aPrendre = u => examinable(u) && ['viande', 'peau', 'trophee'].some(p => !carcasse(u).pris[p]);
const carcassesLibres = () => units.filter(aPrendre).sort((a, b) => hyp(a, CH.h) - hyp(b, CH.h)).slice(0, 4);
function meshCourrier(k) {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), pose = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, L(c)); m.position.set(x, y, z); g.add(m); return m; };
  for (const z of [-0.75, 0.75]) pose(new THREE.TorusGeometry(0.34, 0.1, 5, 10), 0x23262f, 0, 0.42, z).rotation.y = Math.PI / 2;
  pose(Box(0.3, 0.32, 0.9), 0x8e2c25, 0, 0.78, 0); pose(Box(0.32, 0.12, 0.6), 0x23262f, 0, 0.98, -0.35); pose(Box(0.8, 0.06, 0.06), 0xc8c8cc, 0, 1.25, 0.55); pose(Box(0.18, 0.18, 0.1), 0xffe08a, 0, 1.05, 0.82); pose(Box(0.55, 0.4, 0.45), 0x6b5a3e, 0, 1.15, -0.85);
  const h = makeMesh('p_' + k); h.scale.multiplyScalar(0.9); h.position.set(0, -0.08, -0.25); h.userData.legs.forEach((l, i) => { l.rotation.x = -1.2; l.rotation.z = i ? 0.22 : -0.22; }); h.userData.knees.forEach(l => { l.rotation.x = 1.25; }); if (h.userData.tronc) h.userData.tronc.rotation.x = 0.16; (h.userData.bras || []).forEach(b => { b.rotation.x = -0.75; }); h.userData.mat.userData.tag.value = 1; g.add(h); return g;
}
function envoie(quoi, u) { // quoi : 'bete' (u), 'sac' ou 'ravito'
  if (!CH || CH.equipe.course || !CH.h.alive) return false;
  if (quoi === 'bete' && !(u && aPrendre(u))) return false;
  if (quoi === 'sac' && !CH.gibier.length) return false;
  if (quoi === 'ravito') { const S = armu(); if (CH.equipe.ravito || S.pts < PRIX_RAVITO) return false; S.pts -= PRIX_RAVITO; CH.equipe.ravito = 1; save(); }
  const k = coursier(), g = CH.gens.find(g => g.k === k), C = CH.camp, K = CH.equipe.course = { k, quoi, u, x: C.x + 3, z: C.z + 3, etat: 'aller', t: 0, attente: 0, charge: [], m: null, g };
  if (g) { g.absent = true; if (g.m) g.m.visible = false; }
  if (!SIM) { K.m = meshCourrier(k); scene.add(K.m); campObj.push(K.m); placeCourrier(K, 0, 0); }
  parle(k, k === 'guylain' ? "Bwarhh, on my way. Don't move too much." : pick(["... On my way.", "... Two minutes. Save me the seat."]), 3.5); snd('moteur'); return true;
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
    parle(k, n ? "Loaded. I'm taking it to the cold room." : "Empty bag. So I came for the scenery.", 4);
  } else if (K.quoi === 'ravito') { remplitArmes(); CH.soins = nSoins(); h.hp = Math.min(h.maxHp, h.hp + 6); parle(k, "Bullets, bandages. Adrien counted every round.", 4); snd('recharge'); }
  else {
    const u = K.u, E = etatCarcasse(u); if (CH.C.trophee && !CH.rempli && !E.c.pris.trophee && candidat(u) && tetePropre(u)) valideTrophee(u); for (const p of ['viande', 'peau', 'trophee']) if (!E.c.pris[p]) { E.c.pris[p] = 1; K.charge.push({ type: u.type, part: p, q: E[p], com: PART_COURRIER }); }
    u.vide = true; if (u.mesh) u.mesh.visible = false; if (CH.depece && CH.depece.u === u) CH.depece = null;
    parle(k, k === 'guylain' ? "Butchered. Cleanly, in my case." : "... It's in the crate. There's some on the seat.", 4);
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
  if ((B.plat || B.vin) && !B.dit && !SIM) { B.dit = 1; say("Inside the belly: " + [B.plat && PLATS[B.plat], B.vin && VINS[B.vin]].filter(Boolean).map(P => P.nom + '. ' + P.effet).join(' '), 6); }
  const K = CH.equipe.course; if (!K) return;
  if (K.etat === 'aller') {
    if (K.quoi === 'bete' && !aPrendre(K.u)) { parle(K.k, "Nothing left to take. I'm heading back.", 3); auRetour(K); return; }
    const c = K.quoi === 'bete' ? K.u : h, d = Math.hypot(c.x - K.x, c.z - K.z);
    if (d < 15 && danger(c.x, c.z)) { // il attend à distance que ça se calme
      if (!K.attente) parle(K.k, "I'm not getting off while things are biting.", 3.5); K.attente += dt; if (K.attente > 45) { parle(K.k, "Too many teeth. I'm heading back.", 3); auRetour(K); }
      return;
    }
    if (roule(K, c.x, c.z, dt) <= (K.quoi === 'bete' ? K.u.def.radius + 1.3 : 2.2)) { K.etat = 'charge'; K.t = K.quoi === 'bete' ? 7 : 2.5; bruit(K.x, K.z, 14); }
  } else if (K.etat === 'charge') { if ((K.t -= dt) <= 0) { if (K.quoi !== 'bete' && Math.hypot(h.x - K.x, h.z - K.z) > 4) K.etat = 'aller'; else charge(K); } }
  else if (roule(K, CH.camp.x + 3, CH.camp.z + 3, dt) <= 0.3) { if (K.charge.length) say(PERSOS[K.k].nom + " is back: " + K.charge.length + " piece" + (K.charge.length !== 1 ? 's' : '') + " in the cold room.", 4); finCourse(K); }
}
function ouvreRadio() {
  if (!CH || !CH.h.alive || SIM) return; const K = CH.equipe.course, k = coursier(), nom = PERSOS[k].nom, L = K ? [] : carcassesLibres(), S = armu();
  const b = (id, titre, note, non) => `<button class="pxb" id="${id}"${non ? ' disabled' : ''}><b>${titre}</b> <span class="dim">${note}</span></button>`;
  metsPause(true);
  show('radio', `<h2>Camp radio</h2>${K ? `<p>${PERSOS[K.k].nom} is already on the road. Wait for their return.</p>` : `<p class="dim">${nom} comes by motorbike. Whatever is loaded is safe, even if you never make it home.</p>
    <div class="reponses">${L.map((u, i) => b('rad_' + i, "Collect " + u.def.label.toLowerCase(), "" + Math.round(hyp(u, CH.h)) + " m, their cut: " + (PART_COURRIER === 1 ? "on Lucas" : PART_COURRIER > 0.8 ? "a tenth" : "a quarter"))).join('')}${b('rad_sac', "Empty your bag", CH.gibier.length + " piece(s), their cut: a tenth", !CH.gibier.length)}${b('rad_ravito', "Bullets and bandages", CH.equipe.ravito ? "already delivered" : PRIX_RAVITO + ' points', CH.equipe.ravito || S.pts < PRIX_RAVITO)}</div>${L.length ? '' : "<p class=\"dim\">No carcass to collect right now.</p>"}`}
    <div class="pied"><button class="pxb go" id="radNon">Hang up</button></div>`, true);
  L.forEach((u, i) => on('rad_' + i, () => { metsPause(false); envoie('bete', u); }));
  on('rad_sac', () => { metsPause(false); envoie('sac'); }); on('rad_ravito', () => { metsPause(false); envoie('ravito'); }); on('radNon', () => metsPause(false));
}
