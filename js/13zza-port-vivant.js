// ================= L'enclos (captures et batailles), le siège du camp, les objectifs, les appeaux, les visages qui parlent =================

// ---- L'enclos : une bête endormie puis ramenée peut se battre pour toi dans « Commander » ----
const ENCLOS_MAX = 10, enclos = () => SAVE.chasse.enclos || (SAVE.chasse.enclos = []);
const nomme = t => DEFS[t].label.toLowerCase(), listeEnclos = L => Object.entries(L.reduce((o, t) => (o[t] = (o[t] || 0) + 1, o), {})).map(([t, n]) => (n > 1 ? n + ' × ' : '') + nomme(t)).join(', ');
const _finEnclos = finChasse; finChasse = function (ok) {
  const r = _finEnclos(ok); if (SIM) return r; let h = '';
  if (ok) { const E = enclos(), P = CH.journal.filter(j => j.capt && !j.libre && !DEFS[j.type].waterOnly), mis = []; for (const j of P) if (E.length < ENCLOS_MAX) { E.push(j.type); mis.push(j.type); } if (mis.length) h += `<p>À l'enclos : <b>${listeEnclos(mis)}</b>. ${pick(['Elle se battra pour toi dans « Commander ». Elle n\'a rien signé.', 'Tu pourras l\'envoyer au front dans « Commander ». Adrien a prévu une médaille et un trou, dans cet ordre.', 'Prête à mourir pour une cause qu\'on ne lui a pas expliquée. Un vrai soldat.'])}</p>`; else if (P.length) h += '<p class="dim">L\'enclos est plein. Le reste a été relâché, ou mangé. Jonah reste vague.</p>'; }
  h += bilanObjectifs(r, ok); r.bilan = (r.bilan || '') + h; save(); return r;
};
const enclosPermis = () => B && !B.camp && !B.daily && !(lastCfg && lastCfg.tuto) && SK.enclos === 'oui' && gameMode !== 'chasse';
function poseEnclos() { if (!enclosPermis() || phase !== 'deploy') return; for (const t of enclos().slice(0, 4)) { autoArmy(playerTeam, 'player', 0, { forced: [t] }); for (const u of autoArmy.last || []) u.enclos = true; } }
const _prepareEnclos = prepare; prepare = function (c) { _prepareEnclos(c); if (enclosPermis() && enclos().length) { poseEnclos(); buildCards(); say('Tes captures se battent avec toi. Celles qui tombent ne reviennent pas à l\'enclos. Les autres non plus ne comprennent pas.', 6); } };
const _videEnclos = clearPlayer; clearPlayer = function () { _videEnclos(); poseEnclos(); };
const _resEnclos = showResult; showResult = function () { const E = units.filter(u => u.enclos); let pertes = []; if (E.length) { for (const u of E) { if (!u.alive) { const i = enclos().indexOf(u.type); if (i >= 0) { enclos().splice(i, 1); pertes.push(u.type); } } u.enclos = false; } save(); } _resEnclos(); if (E.length) { const p = document.createElement('p'); p.className = 'dim'; p.textContent = pertes.length ? `Tombés pour toi, venus de l'enclos : ${listeEnclos(pertes)}. Jonah demande si c'est encore tiède.` : 'Tes captures sont toutes rentrées à l\'enclos. Elles te regardent autrement.'; $('page').querySelector('.pied').before(p); } };
const _libreEnclos = showSkirmish; showSkirmish = function () { _libreEnclos(); const n = enclos().length; if (!n) return; const p = document.createElement('div'); p.innerHTML = `<h3>Tes captures (${n})</h3><p class="dim">${listeEnclos(enclos())}. Quatre au plus par bataille, gratuites.</p><button class="pxb${SK.enclos === 'oui' ? ' on' : ''}" id="lEnclos">${SK.enclos === 'oui' ? 'Elles viennent se battre' : 'Elles restent à l\'enclos'}</button>`; $('page').querySelector('.pied').before(p); on('lEnclos', () => { SK.enclos = SK.enclos === 'oui' ? 'non' : 'oui'; showSkirmish(); }); };

// ---- Siège du camp : trois vagues, et les copains comptent sur toi ----
CONTRATS.siege = { nom: 'Le siège du camp', risque: 'Dangereux', desc: 'Trois vagues de prédateurs marchent sur le camp. L\'odeur du barbecue de Jonah porte loin. Protège les étals, et si possible les gens.', cible: null, siege: true, faune: { gallimimus: 2, parasaurolophus: 1 } };
const VAGUES = [{ raptor: 4 }, { dilophosaurus: 3, raptor: 3 }, { allosaurus: 1, raptor: 3 }];
const CRIS = [['adrien', 'Ils arrivent. J\'ai préparé les cercueils à l\'avance, ça évite la queue.'], ['damien', 'Slurp ! Personne ne touche à mon enclume. Les clients, à la rigueur.'], ['jonah', 'Tuez-les proprement. C\'est le service de ce soir.']];
const CASSE = [[75, 'pib', 'Ils sont dans les caisses ! Pas le millésime ! Prenez Vauquelin !'], [50, 'paulin', 'Mon étal ! Ma vitrine ! Mon âme ! Dans cet ordre !'], [25, 'adrien', 'Il reste un quart du camp. Je recalcule les héritages.']];
function stepSiege(dt) {
  if (!CH.C.siege || !CH.h.alive) return; const Z = CH.siege = CH.siege || { v: 0, t: 14, L: [], pv: 100, c: 0 }, C = CH.camp; if (Z.fini) return;
  if (!Z.dit) { Z.dit = 1; say('Le camp sera attaqué trois fois. Reste entre les bêtes et les étals.', 5); }
  Z.L = Z.L.filter(u => u.alive && !u.capt && units.includes(u));
  if (!Z.L.length && (Z.t -= dt) <= 0) {
    if (Z.v >= VAGUES.length) { Z.fini = true; CH.rempli = true; const p = Math.round(9 * Z.pv); CH.bonus += p; snd('renfort'); say(`Le camp a tenu. État des étals : ${Math.round(Z.pv)} %. Prime : ${p} points.`, 6); if (Z.pv > 90) dit('damien', 'Rien de cassé ! Slurp. J\'avais pourtant gonflé la déclaration d\'assurance.', 5); return; }
    const A = rnd(6.28); for (const [t, n] of Object.entries(VAGUES[Z.v])) for (let i = 0; i < n; i++) { const q = placeLibre(k => { const a = A + rnd(-0.5, 0.5) * (1 + k * 0.02), d = 48 + rnd(12) - k * 0.03; const x = C.x + Math.sin(a) * d, z = C.z + Math.cos(a) * d; return Math.abs(x) < MAP - 5 && Math.abs(z) < MAP - 5 ? [x, z] : [999, 0]; }, DEFS[t].radius, 600); if (q) { const u = ajouteBete(t, q[0], q[1], 'siege' + Z.v); u.b.siege = true; u.b.tmp = 'chasse'; Z.L.push(u); } }
    dit(CRIS[Z.v][0], CRIS[Z.v][1], 5); say(`Vague ${Z.v + 1} sur ${VAGUES.length}.`, 3, 'a'); snd('alerte'); Z.v++; Z.t = 16; Z.long = time + 150;
  }
  for (const u of Z.L) { const d = Math.hypot(u.x - C.x, u.z - C.z), st = u.b.st;
    if (st === 'calme' || st === 'guet' || st === 'mange' || st === 'repos' || st === 'cherche' && u.b.t < 2 || st === 'fuite' && u.b.t < 0.5) { const a = u.id * 2.4; u.b.gx = C.x + Math.sin(a) * 6; u.b.gz = C.z + Math.cos(a) * 6; etat(u, 'cherche', 14); u.b.vite = time + 14; }
    if (time > Z.long && d > 20) { u.x = clamp(u.x + (C.x - u.x) / d * dt * 6, -MAP + 4, MAP - 4); u.z = clamp(u.z + (C.z - u.z) / d * dt * 6, -MAP + 4, MAP - 4); } // une bête perdue finit par trouver l'odeur
    if (d < 13 && (st === 'cherche' || st === 'calme')) { Z.pv = Math.max(0, Z.pv - dt * (0.35 + 0.4 * u.def.radius)); if ((Z.c -= dt) <= 0) { Z.c = 1.6; snd('arbre', u.x, u.z, 0.7); dust(u.x, u.z, 4); } } }
  for (const [n, k, t] of CASSE) if (Z.pv <= n && !(Z['d' + n])) { Z['d' + n] = 1; dit(k, t, 5); break; }
  if (Z.pv <= 0) { Z.fini = true; Z.perdu = true; CH.rempli = true; CH.bonus -= 200; say('Le camp est en miettes. Rentre quand même, il faut bien quelqu\'un pour balayer. 200 points retenus.', 6); dit('jonah', 'Bon. Buffet froid.', 5); }
}
const ligneSiege = () => { const Z = CH.siege || { v: 0, pv: 100, L: [] }; return `<div>Vague <b>${Math.max(1, Z.v)} / ${VAGUES.length}</b></div><div class="${Z.pv > 50 ? 'bon' : 'mal'}">Étals <b>${Math.round(Z.pv)} %</b></div>`; };

// ---- Objectifs : trois par jour, un par semaine ----
const PRED = new Set(['raptor', 'deinonychus', 'dilophosaurus', 'allosaurus', 'trex', 'spinosaurus', 'titan']);
const OBJECTIFS = [
  ['Rentrer avec trois prises', r => r.journal.length >= 3], ['Abattre une bête à plus de 60 mètres', r => r.journal.some(j => !j.capt && j.dist > 60)], ['Endormir une bête sans la tuer', r => r.journal.some(j => j.capt)],
  ['Une prise avec cinq balles ou moins', r => r.journal.length && CH.tirs > 0 && CH.tirs <= 5], ['Tuer un prédateur', r => r.journal.some(j => !j.capt && PRED.has(j.type))], ['Rapporter un minéral', () => (CH.kayoux || []).length > 0 || CH.kayN > 0],
  ['Visiter deux lieux', () => CH.lieux.filter(l => l.fait).length >= 2], ['Rentrer sans une égratignure, avec une prise', r => r.journal.length && CH.h.hp >= CH.h.maxHp], ['Surprendre deux bêtes', r => r.journal.filter(j => j.surpris).length >= 2],
  ['Finir une sortie de risque Dangereux ou Mortel', () => CH.rempli && /Dangereux|Mortel/.test(CH.C.risque)],
];
const SEMAINE = [['Ramener quinze prises', 15, r => r.journal.length], ['Rapporter six prédateurs', 6, r => r.journal.filter(j => PRED.has(j.type)).length], ['Réussir huit contrats', 8, () => CH.rempli ? 1 : 0], ['Endormir cinq bêtes', 5, r => r.journal.filter(j => j.capt).length]];
const numSemaine = () => Math.floor((Date.parse(dateDuJour()) / 864e5 + 3) / 7);
function objectifs() {
  const S = SAVE.chasse, d = dateDuJour(), w = numSemaine(); if (!S.obj || S.obj.d !== d) { const R = makeRng(+d.replace(/-/g, '') + 5), L = OBJECTIFS.map((_, i) => i), t = []; while (t.length < 3) t.push(L.splice(Math.floor(R() * L.length), 1)[0]); S.obj = { d, t, f: [0, 0, 0] }; }
  if (!S.objS || S.objS.w !== w) S.objS = { w, i: w % SEMAINE.length, n: 0, f: 0 }; return S;
}
function bilanObjectifs(r, ok) {
  if (!ok || CH.reg.contrat === 'apprendre') return ''; const S = objectifs(), O = S.obj, W = S.objS, A = armu(); let h = '';
  O.t.forEach((i, k) => { if (!O.f[k] && OBJECTIFS[i][1](r)) { O.f[k] = 1; A.pts += 120; h += `<p>Objectif du jour : <b>${OBJECTIFS[i][0].toLowerCase()}</b>, 120 points.</p>`; if (O.f.every(Boolean)) { A.pts += 300; h += '<p class="bon">Les trois objectifs du jour, 300 points de plus. Va dormir, maintenant.</p>'; } } });
  if (!W.f) { W.n += SEMAINE[W.i][2](r); if (W.n >= SEMAINE[W.i][1]) { W.f = 1; A.pts += 1200; h += `<p class="bon">Objectif de la semaine : <b>${SEMAINE[W.i][0].toLowerCase()}</b>, 1 200 points.</p>`; } }
  if (h) r.solde = A.pts; return h;
}
const _blocObj = blocDefis; blocDefis = function () { if (!ouvertAu('defis')) return _blocObj(); const S = objectifs(), O = S.obj, W = S.objS, w = SEMAINE[W.i]; return pli(`Objectifs du jour : ${O.f.filter(Boolean).length} sur 3`, O.t.map((i, k) => `<p class="${O.f[k] ? 'bon' : ''}">${O.f[k] ? 'Fait. ' : ''}${OBJECTIFS[i][0]}${O.f[k] ? '' : ' <span class="dim">120 points</span>'}</p>`).join('') + `<p class="${W.f ? 'bon' : ''}"><b>Cette semaine.</b> ${w[0]} : ${Math.min(W.n, w[1])} sur ${w[1]}${W.f ? ', fait' : ' <span class="dim">1 200 points</span>'}</p>`) + _blocObj(); };

// ---- Appeaux : un cri pour chaque gibier ----
const APPEAUX = { rut: { nom: 'Appeau de rut', prix: 350, d: 'Attire les gros herbivores mâles jusqu\'à 85 m. Ils viennent pour l\'amour, ou pour se battre.', t: 'Tu imites une femelle en chaleur. Ta mère serait fière.' }, detresse: { nom: 'Appeau de détresse', prix: 450, d: 'Le cri d\'un petit blessé. Tous les prédateurs à 100 m accourent.', t: 'Tu imites un bébé qui souffre. Tu es doué. C\'est inquiétant.' }, meute: { nom: 'Appeau de meute', prix: 400, d: 'Le cri du grand prédateur : raptors et petits carnivores décampent.', t: 'Tu imites quelque chose de très gros. Tout ce qui est petit révise ses priorités.' } };
const appeaux = () => SAVE.chasse.appeaux || (SAVE.chasse.appeaux = []);
const _appelerSimple = appeler; appeler = function () {
  const k = CH.appeau, A = APPEAUX[k]; if (SIM || !A || !appeaux().includes(k)) return _appelerSimple(); const h = CH.h; if (time < CH.appelT) { say('Attends un peu avant de rappeler.', 1.5); return false; } CH.appelT = time + 25; snd('appeau', h.x, h.z, 1); let n = 0;
  for (const u of units) { if (!u.b || !u.alive || u.capt || u.juv || u.def.waterOnly || u.def.fly) continue; const d = hyp(u, h), b = u.b, doux = b.st === 'calme' || b.st === 'guet' || b.st === 'mange' || b.st === 'cherche'; if (!doux) continue; const pred = b.tmp === 'chasse';
    if (k === 'rut' && !pred && d < 85 && u.def.radius >= 0.8 && u.sexe !== 'f') { const r = Math.min(1, rnd(10, 16) / d); b.al = 0; b.gx = b.sx = h.x + (u.x - h.x) * r; b.gz = b.sz = h.z + (u.z - h.z) * r; etat(u, 'calme', rnd(20, 30)); b.vite = time + 25; n++; }
    else if (k === 'detresse' && pred && d < 100) { b.gx = h.x + rnd(-5, 5); b.gz = h.z + rnd(-5, 5); etat(u, 'cherche', 24); b.vite = time + 20; n++; }
    else if (k === 'meute' && pred && d < 70 && u.def.radius < 1.3) { b.men = { x: h.x, z: h.z, alive: true, def: DEFS.trex }; b.gT = 0; etat(u, 'fuite', 9); n++; } }
  say(A.t + (n ? '' : ' Personne ne répond.'), 4); return true;
};
const _offresAppeau = offres; offres = function (k) { const L = _offresAppeau(k); if (k === 'lucas') for (const [q, A] of Object.entries(APPEAUX)) if (!appeaux().includes(q)) L.push(offre('ap_' + q, A.nom, pts(A.prix), A.d + ' Choix à la radio.', () => { armu().pts -= A.prix; appeaux().push(q); CH.appeau = q; save(); snd('renfort'); COMPTOIR.mot = '... Taillé dans un os. Ne demande pas l\'os de qui.'; }, armu().pts >= A.prix)); return L; };
const _radioAppeau = ouvreRadio; ouvreRadio = function () { _radioAppeau(); const R = $('rad_ravito'), L = ['', ...appeaux()]; if (!R || L.length < 2) return; const b = document.createElement('button'); b.className = 'pxb'; b.id = 'rad_appeau'; const nom = () => { b.innerHTML = `<b>Appeau (G)</b> <span class="dim">${CH.appeau ? APPEAUX[CH.appeau].nom : 'simple'}</span>`; }; nom(); R.after(b); on('rad_appeau', () => { CH.appeau = L[(L.indexOf(CH.appeau || '') + 1) % L.length]; nom(); }); };

// ---- Visages : la bouche s'ouvre quand on parle, les paupières battent ----
const matVisage = {};
function animeVisages() {
  if (!CH.gens) return; const T = performance.now() / 1000; for (const g of CH.gens) {
    const h = g.m && g.m.userData.head; if (!h || !h.userData.face) continue; const loin = hyp(g, CH.h) > 9; let V = h.userData.vis;
    if (loin) { if (V) V.forEach(m => { m.visible = false; }); continue; }
    if (!V) { const F = h.userData.face, mat = c => matVisage[c] || (matVisage[c] = Object.assign(g.m.userData.mat && g.m.userData.mat.clone ? new THREE.MeshLambertMaterial({ color: c }) : lambert(c), {})), put = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.visible = false; h.add(m); return m; }; V = h.userData.vis = [put(new THREE.SphereGeometry(1, 8, 6), 0x4a1a1c, 0, F.y, F.z), ...[-1, 1].map(s => put(new THREE.SphereGeometry(0.0158, 9, 7), F.peau, s * F.xe, F.ye, F.ze - 0.004))]; V[0].userData.w = F.w; }
    const parle = CH.bulles && CH.bulles.some(b => b.g === g && b.t > 0.35), o = parle ? Math.max(0, Math.sin(T * 13 + g.x) * 0.6 + Math.sin(T * 21) * 0.4) : 0; V[0].visible = o > 0.08; V[0].scale.set(V[0].userData.w * 0.62, 0.0008 + 0.0062 * o, 0.0035);
    const c = (T * 0.27 + (g.k.charCodeAt(0) * 0.37)) % 1, ferme = c < 0.035; V[1].visible = V[2].visible = ferme;
  }
}
const _pasPort = stepChasse; stepChasse = function (dt, I) { const r = _pasPort(dt, I); if (CH && CH.h && !SIM && !r) { stepSiege(dt); animeVisages(); } return r; };
