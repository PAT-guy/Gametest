// ================= Lire le terrain, photographier, gaz du sol, sac perdu =================
// Affleurements : une question de géologie, et la bonne réponse sert à chasser.
const ROCHES = {
  rides: { nom: 'Grès à rides', vu: 'Des rides dissymétriques, figées dans le grès : une pente longue, une pente raide.', q: 'Le flanc raide regarde vers...', rep: ['L\'aval du courant', 'L\'amont du courant', 'Le fond, sans courant'], don: 'troupeaux', gain: 'Tu remontes l\'ancienne rivière du doigt : les troupeaux la suivent encore. Ils sont sur ta carte.' },
  fentes: { nom: 'Argile craquelée', vu: 'Des polygones dans une argile durcie, les fentes remplies de sable.', q: 'Quel milieu a fait ça ?', rep: ['Une boue qui sèche à l\'air libre', 'Un fond marin profond', 'Une coulée de lave'], don: 'piste', gain: 'Une vasière qui sèche, donc des empreintes fraîches. Le cercle sur ta carte montre la piste.' },
  karst: { nom: 'Calcaire à lapiés', vu: 'Un calcaire ciselé de rigoles, et un trou qui souffle de l\'air frais.', q: 'Où va l\'eau de pluie ?', rep: ['Sous terre, puis ressort plus loin', 'Elle ruisselle sans entrer', 'Le calcaire la boit et la garde'], don: 'eau', gain: 'Karst. Tu trouves la résurgence : tu bois, tu laves tes plaies, tu repars frais.' },
  schiste: { nom: 'Schiste noir', vu: 'Une roche feuilletée, noire, qui sent l\'hydrocarbure quand on la casse.', q: 'Qu\'annonce-t-elle ?', rep: ['Une roche mère : du gaz monte', 'Une nappe d\'eau douce', 'Un filon d\'or'], don: 'gaz', gain: 'Roche mère. Les évents sont sur ta carte. Une balle dans un évent, et tout brûle autour.' },
  sel: { nom: 'Croûte de sel et gypse', vu: 'Une croûte blanche, des cristaux de gypse en fer de lance.', q: 'De quoi ça témoigne ?', rep: ['Une forte évaporation', 'Un glacier disparu', 'Un volcan sous-marin'], don: 'sel', gain: 'Des évaporites. Les herbivores viennent lécher le sel : ils arrivent. Cache-toi.' },
  dunes: { nom: 'Grès à grandes stratifications obliques', vu: 'De longs feuillets inclinés, hauts comme un homme, au grain très bien trié.', q: 'Quel agent a déposé ce sable ?', rep: ['Le vent : d\'anciennes dunes', 'Un torrent de montagne', 'Un glacier'], don: 'vent', gain: 'Des dunes fossiles. Tu lis le vent comme personne : pendant deux minutes, ton odeur ne porte presque plus.' },
  discordance: { nom: 'Discordance angulaire', vu: 'Des couches dressées, rabotées net, puis recouvertes à plat.', q: 'Que s\'est-il passé entre les deux ?', rep: ['Déformation puis érosion, très longtemps', 'Un dépôt continu et calme', 'Un éboulement d\'une nuit'], don: 'prime', gain: 'Des millions d\'années manquent ici. Elly l\'a noté au crayon sur la roche. 200 points de découverte.' },
};
const RATE = ['Paulin : « Moi j\'aurais dit la même chose, et j\'aurais eu tort pareil. »', 'Guylain : « Bwarhh. Et ça a un diplôme. »', 'Jonah : « Chéri, c\'est faux. Mais tu l\'as dit avec beaucoup d\'assurance. »', 'Damien : « J\'ai léché la roche. Je ne sais pas non plus. »'];
const carnetRoches = () => SAVE.chasse.roches || (SAVE.chasse.roches = {});

function formeAffleurement(put, l) {
  const teintes = { rides: [0xb8814e, 0xe0b07a], fentes: [0x8a5a3a, 0xb8814e], karst: [0xc8c8cc, 0x9a9aa2], schiste: [0x23262f, 0x3a3f4a], sel: [0xf4f4f4, 0xd8d8de], dunes: [0xc98a4b, 0xe0a042], discordance: [0x8e2c25, 0xe0b07a] }[l.roche];
  for (let i = 0; i < 5; i++) { const m = put(new THREE.BoxGeometry(2.6 - i * 0.25, 0.26, 1.5 - i * 0.12), teintes[i % 2], i * 0.06, 0.13 + i * 0.26, 0); if (l.roche !== 'discordance' || i < 3) m.rotation.z = l.roche === 'discordance' ? 0.42 : l.roche === 'dunes' ? 0.22 : 0.05; else m.position.y += 0.35; }
}
LIEUX.roche = { nom: 'Affleurement', ic: '◆', c: '#e0a042', r: 3.2, e: 'lire la roche', forme: formeAffleurement, agir: l => lisRoche(l) };

function lisRoche(l) {
  const R = ROCHES[l.roche], ordre = [0, 1, 2].sort(() => Math.random() - 0.5); metsPause(true);
  show('roche', `<h2>${R.nom}</h2><p>${R.vu}</p><p><b>${R.q}</b></p><div class="colonne">${ordre.map(i => `<button class="pxb" id="ro${i}">${R.rep[i]}</button>`).join('')}</div>`);
  for (let i = 0; i < 3; i++) on('ro' + i, () => { metsPause(false); i ? say(pick(RATE), 7) : donneRoche(l.roche); });
}
function donneRoche(k) {
  const R = ROCHES[k], h = CH.h; carnetRoches()[k] = true; CH.bonus += k === 'discordance' ? 200 : 80; save(); snd('renfort'); say(R.gain, 8);
  if (R.don === 'troupeaux') CH.reperT = 75;
  if (R.don === 'piste') { const t = units.filter(u => u.b && u.alive && (!CH.C.cible || CH.C.cible[u.type])).sort((a, b) => hyp(a, h) - hyp(b, h))[0]; if (t) CH.indice = { x: t.x, z: t.z, r: 14 }; }
  if (R.don === 'eau') { h.hp = h.maxHp; CH.souffle = 100; }
  if (R.don === 'gaz') CH.gazVu = true;
  if (R.don === 'sel') for (const u of units.filter(u => u.b && u.alive && u.b.tmp === 'fuit' && !u.def.fly && !u.def.waterOnly).sort((a, b) => hyp(a, h) - hyp(b, h)).slice(0, 4)) { u.b.gx = h.x + rnd(-10, 10); u.b.gz = h.z + rnd(-10, 10); u.b.st = 'calme'; u.b.t = 40; }
  if (R.don === 'vent') CH.marc = 120;
}

// ---- Les évents de gaz ----
function placeEvents() {
  CH.events = []; if (MAP < 60) return; const C = CH.camp, B = MAP - 14;
  for (let n = 0; n < 3; n++) {
    const p = placeLibre(() => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - C.x, z - C.z) > 35 && CH.events.every(e => Math.hypot(e.x - x, e.z - z) > 30) ? [x, z] : [999, 0]; }, 1.5, 500); if (!p) continue;
    const e = { x: p[0], z: p[1], y: groundY(p[0], p[1]), t: rnd(1) }; CH.events.push(e);
    if (!SIM) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), lambert(i % 2 ? 0x23262f : 0x8f8a3a)); m.position.set(Math.cos(i) * 0.7, 0.15, Math.sin(i) * 0.7); g.add(m); } g.position.set(e.x, e.y, e.z); scene.add(g); campObj.push(g); e.m = g; }
  }
}
function allumeEvent(e) {
  e.mort = true; if (e.m) scene.remove(e.m); const R = 9;
  if (!SIM) { snd('explosion', e.x, e.z, 1.6); shake = Math.max(shake, 1); for (let i = 0; i < 40; i++) puff(e.x + rnd(-3, 3), e.y + rnd(0.3, 5), e.z + rnd(-3, 3), i % 2 ? 0xe8743b : 0xffe08a, 2); }
  for (let dx = -4; dx <= 4; dx += 2) for (let dz = -4; dz <= 4; dz += 2) ignite(e.x + dx, e.z + dz, true);
  for (const u of units.slice()) {
    if (!u.alive) continue; const d = Math.hypot(u.x - e.x, u.z - e.z); if (d > R) continue;
    const deg = Math.round(30 * (1 - d / (R + 2)));
    if (u === CH.h) { hurt(u, Math.round(deg / 2), null); continue; }
    if (!u.b) continue; u.b.zone = ''; u.b.dist = hyp(u, CH.h); u.b.surpris = false; u.b.tete = false; hurt(u, deg, CH.h); if (!u.alive) compter(u, false); else reagir(u, CH.h, true);
  }
  say('L\'évent s\'embrase. Guylain, au loin : « C\'est ça, la transition énergétique ? »', 6);
}
function viseEvent(o, d) {
  for (const e of CH.events || []) {
    if (e.mort) continue; const vx = e.x - o.x, vy = e.y + 0.5 - o.y, vz = e.z - o.z, t = vx * d.x + vy * d.y + vz * d.z; if (t < 2 || t > 90) continue;
    if (Math.hypot(vx - d.x * t, vy - d.y * t, vz - d.z * t) < 1.1) { const touche = rayon(o, d, 0.4, t + 1); if (!(touche.sol && touche.t < t - 1.5)) later(0.05, () => { if (CH && !e.mort) allumeEvent(e); }); }
  }
}

// ---- Photographier : la voie sans tuer ----
function photographie() {
  if (!CH || !CH.h.alive || CH.photoT > time) return false; CH.photoT = time + 1.2; snd('clic');
  if (!SIM) { let f = $('flash'); if (!f) { f = document.createElement('div'); f.id = 'flash'; document.body.appendChild(f); } f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  const h = CH.h, W = ov.width, T = ov.height; let best = null, bs = 1e9;
  for (const u of units) {
    if (!u.b || !u.alive || u.juv || (u.mesh && !u.mesh.visible) || hyp(u, h) > 45 || !voit(u, h)) continue;
    const p = toScreen(u.x, u.y + u.ud.chest, u.z); if (p.z >= 1) continue; const e = Math.hypot((p.x - W / 2) / (W / 2), (p.y - T / 2) / (T / 2)); if (e < 0.75 && e < bs) { bs = e; best = u; }
  }
  if (!best) { say('Très belle photo de fougères.', 2.5); return false; }
  const u = best, n = (CH.vus[u.type] = (CH.vus[u.type] || 0) + 1), st = u.b.st;
  if (n > 2) { say('Tu as déjà assez de photos de ' + DEFS[u.type].label.toLowerCase() + '.', 3); return false; }
  const geste = st === 'charge' || st === 'menace' || st === 'attaque' ? [1.9, 'en pleine menace'] : st === 'mange' ? [1.5, 'en train de manger'] : st === 'repos' ? [1.3, 'au repos'] : [1, ''];
  const pts = Math.round(Math.max(20, u.def.cost * 10) * 0.8 * (1.25 - bs * 0.5) * clamp(1.5 - hyp(u, h) / 60, 0.8, 1.4) * geste[0] * (n === 1 ? 1 : 0.3));
  CH.photos++; CH.bonus += pts; say(DEFS[u.type].label + (geste[1] ? ' ' + geste[1] : '') + ', photographié : ' + pts + ' points.', 3.5);
  if (!SIM) garde(u.type, pts);
  return true;
}
function garde(type, pts) {
  renderScene(); const c = document.createElement('canvas'); c.width = 192; c.height = 108; const x = c.getContext('2d'), s = renderer.domElement, k = Math.min(s.width / 192, s.height / 108);
  x.drawImage(s, (s.width - 192 * k) / 2, (s.height - 108 * k) / 2, 192 * k, 108 * k, 0, 0, 192, 108);
  const A = SAVE.chasse.album || (SAVE.chasse.album = []), i = A.findIndex(p => p.type === type), p = { type, pts, img: c.toDataURL('image/jpeg', 0.7) };
  if (i < 0) A.unshift(p); else if (pts > A[i].pts) A[i] = p; A.length = Math.min(A.length, 12);
}
function blocAlbum() {
  const A = SAVE.chasse.album || [], R = carnetRoches();
  return `${A.length ? '<h3>Album</h3><div class="album">' + A.map(p => `<figure><img src="${p.img}" alt=""><figcaption>${DEFS[p.type].label}, ${p.pts}</figcaption></figure>`).join('') + '</div>' : '<p class="dim"><b>Album.</b> Le bouton « Photo » (ou la touche ' + esc(nomT('photo')) + ') rapporte presque autant qu\'un fusil.</p>'}
    ${Object.keys(R).length ? '<h3>Carnet de géologie (' + Object.keys(R).length + '/' + Object.keys(ROCHES).length + ')</h3><ul>' + Object.keys(R).map(k => `<li><b>${ROCHES[k].nom}.</b> ${ROCHES[k].rep[0]}.</li>`).join('') + '</ul>' : '<p class="dim"><b>Carnet de géologie.</b> Lis les affleurements (◆ sur la carte).</p>'}`;
}
DEFIS.pacifiste = { nom: 'Sans un coup de feu', txt: 'Uniquement des photos.', ok: () => !CH.tirs && CH.photos > 0 };

// ---- Accroches ----
LIEUX.sac = { nom: 'Ton sac perdu', ic: '✖', c: '#ff6a55', r: 2.6, e: 'reprendre ton sac', forme: put => { put(new THREE.BoxGeometry(0.8, 0.7, 0.5), 0x8e2c25, 0, 0.35, 0); put(new THREE.BoxGeometry(0.08, 1.8, 0.08), 0x5d3b2a, 0.5, 0.9, 0); put(new THREE.BoxGeometry(0.5, 0.3, 0.05), 0xff6a55, 0.75, 1.65, 0); },
  agir: l => { const p = SAVE.chasse.sacperdu; if (!p) return; CH.bonus += p.pts; SAVE.chasse.sacperdu = null; save(); if (l.m) scene.remove(l.m); snd('renfort'); say('Ton sac. ' + p.pts + ' points récupérés, et un sandwich qu\'il vaut mieux oublier.', 6); } };

const _lance2 = lanceChasse;
lanceChasse = function (reg) {
  _lance2(reg); CH.photos = 0; CH.vus = {};
  if (MAP < 60 || CH.reg.contrat === 'apprendre') { CH.events = []; return; }
  const C = CH.camp, B = MAP - 14, au = d => placeLibre(() => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - C.x, z - C.z) > d && CH.lieux.every(q => Math.hypot(q.x - x, q.z - z) > 22) ? [x, z] : [999, 0]; }, 2, 600);
  const pose = (k, p, sup) => { if (!p) return; const l = Object.assign({ k, x: p[0], z: p[1] }, sup); CH.lieux.push(l); if (!SIM) poseLieu(l); };
  for (const roche of Object.keys(ROCHES).sort(() => Math.random() - 0.5).slice(0, 4)) pose('roche', au(28), { roche });
  placeEvents();
  const s = SAVE.chasse.sacperdu; if (s && s.carte === CH.reg.carte && horsRecit(CH.reg)) pose('sac', au(60));
};
const _tirer2 = tirer;
tirer = function (o, d, ...r) { const ok = _tirer2(o, d, ...r); if (ok) viseEvent(o, d); return ok; };
const _pas2 = stepChasse;
stepChasse = function (dt, I) {
  const res = _pas2(dt, I);
  if (CH && !SIM) for (const e of CH.events || []) if (!e.mort && (e.t -= dt) <= 0) { e.t = rnd(0.25, 0.5); if (Math.hypot(e.x - CH.h.x, e.z - CH.h.z) < 60) puff(e.x + rnd(-0.4, 0.4), e.y + 0.5, e.z + rnd(-0.4, 0.4), 0xc8c26a, 1); }
  return res;
};
const _carte = drawCarte;
drawCarte = function () {
  _carte(); if (!CH.gazVu) return; const W = ov.width, T = ov.height, haut = T > W, S = haut ? Math.min(W * 0.78, T * 0.38) : T * 0.8, x0 = (W - S) / 2, y0 = haut ? 68 : (T - S) / 2 + 8, k = S / (MAP * 2);
  for (const e of CH.events) if (!e.mort) texte('▲', x0 + (e.x + MAP) * k, y0 + (e.z + MAP) * k + 4, '#e8e06a', 'bold 11px monospace');
};
const _cmd = commande;
commande = function (c) { if (c === 'photo') { if (enJeu()) photographie(); return; } return _cmd(c); };
const _fin2 = finChasse;
finChasse = function (ok) {
  const r = _fin2(ok); if (SIM) return r;
  if (CH.photos && !CH.journal.length) r.bilan += '<p>Aucune bête abattue. Guylain regarde tes photos en silence, longtemps, puis demande si ça se mange.</p>';
  if (!CH.h.alive && horsRecit(CH.reg) && r.brut >= 100) { SAVE.chasse.sacperdu = { carte: CH.reg.carte, pts: Math.round(r.brut * 0.5) }; r.bilan += `<p>Ton sac est resté là-bas, avec <b class="or">${SAVE.chasse.sacperdu.pts} points</b>. Retourne sur ce territoire pour le reprendre.</p>`; }
  save(); return r;
};
