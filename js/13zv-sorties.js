// ================= Sorties : continuer ou rentrer, le prix de la mort, le cimetière, les ordres au compagnon, l'humour noir =================
// ---- Le fusil à lunette ne se donne plus. Qui l'avait déjà le garde. ----
ARMES.lunette.prix = 2400; RANG_ARME.lunette = 1;
if (SAVE.chasse.n > 0 && !SAVE.chasse.lunetteVue) armu().a.arme_lunette = 1; SAVE.chasse.lunetteVue = 1;
if (!armeAMoi(REG.arme)) REG.arme = 'fusil';

// ---- Contrat rempli : rentrer, ou tenter la suite. Chaque étape paie plus que la précédente, et mourir coûte tout. ----
const PRIME_SUITE = [0, 150, 300, 600];
const SUITES = {
  odeur: { dit: ['adrien', 'Le contrat est bon. Mais quelque chose de gros a senti ton gibier. Il fait la queue. Sers-le.'], but: 'Abattre le prédateur qui suit ton odeur', L: r => [[r > 1 ? 'spinosaurus' : 'allosaurus', 1]], loin: 62, suit: true },
  meute: { dit: ['vauquelin', 'Une bande s\'est installée entre toi et le camp. Elle a mangé le facteur. On n\'attendait rien, mais c\'est le principe.'], but: 'Éliminer la bande qui coupe la route du camp', L: r => [[r ? 'deinonychus' : 'dilophosaurus', r + 2]], loin: 0 },
  commande: { dit: ['jonah', 'Tant que tu es dehors, il me manque une bête pour l\'enterrement de demain. Ou un invité. Au choix.'], but: 'Rapporter une bête de plus, de l\'espèce demandée', L: () => [], loin: 0 },
  borgne: { dit: ['guylain', 'Bwarhh ! Un vieux tricératops borgne traîne par là. Il a déjà enterré trois chasseurs. Enfin, enfoncé.'], but: 'Abattre le vieux borgne', L: () => [['triceratops', 1]], loin: 55, borgne: true },
};
const suitePossible = () => !SIM && CH && !chapitre() && !CH.reg.jour && CH.reg.recit === undefined && CH.reg.contrat !== 'apprendre' && !CH.C.trophee;
function lanceSuite(k) {
  const n = CH.etape || 0; if (n >= 3 || CH.suite || !CH.h.alive) return false; const dispo = Object.keys(SUITES).filter(q => !(CH.suitesF || []).includes(q)); k = k || pick(dispo); const T = SUITES[k], h = CH.h, S = { k, n: n + 1, L: [], but: T.but, t: 0 };
  if (k === 'commande') { const c = units.filter(u => u.b && u.alive && !u.capt && !u.juv && !u.def.fly && !u.def.waterOnly && u.b.troupe !== 'visite' && hyp(u, h) > 25); if (!c.length) return false; S.type = pick(c).type; S.j0 = CH.journal.length; S.but = 'Abattre une bête de plus : ' + DEFS[S.type].label.toLowerCase(); }
  else for (const [t, nb] of T.L(n)) {
    const mx = (h.x + CH.camp.x) / 2, mz = (h.z + CH.camp.z) / 2, p = placeLibre(i => { if (T.loin) { const a = rnd(6.28), d = T.loin + rnd(-8, 8) - i * 0.1; return [h.x + Math.sin(a) * d, h.z + Math.cos(a) * d]; } const r = 6 + i * 0.12, a = rnd(6.28); return [mx + Math.sin(a) * r, mz + Math.cos(a) * r]; }, DEFS[t].radius, 400); if (!p) return false;
    for (let i = 0; i < nb; i++) { const q = placeLibre(j => [p[0] + rnd(-4, 4), p[1] + rnd(-4, 4)], DEFS[t].radius, 60) || p; const u = ajouteBete(t, q[0], q[1], 'suite' + n); u.b.suite = true; S.L.push(u); if (T.borgne) { u.sexe = 'm'; u.vieux = true; u.hp = u.maxHp *= 1.3; } }
  }
  if (T.borgne) S.but += ' : approche-le par la gauche, il n\'y voit rien'; CH.suite = S; dit(T.dit[0], T.dit[1], 6); CH.parleT = time + 9; later(5, () => { if (CH && CH.suite === S) say(`${S.but}. Prime : ${PRIME_SUITE[S.n]}. Ou rentre, c'est toi qui saignes.`, 7); }); return true;
}
function stepSuite(dt) {
  if (!suitePossible() || !CH.h.alive) return;
  if (CH.rempli && CH.C.cible && CH.vuRempli === undefined) CH.vuRempli = time; const S = CH.suite;
  if (!S) { if (CH.vuRempli !== undefined && (CH.etape || 0) < 3 && time > CH.vuRempli + 9 && CH.menace < 2 && !CH.auCamp && !CH.depece && time > (CH.suiteT || 0) && !lanceSuite()) CH.suiteT = time + 10; return; }
  if ((S.t -= dt) <= 0) { S.t = 6; const v = S.L.filter(u => u.alive && !u.capt); if (S.type) { const c = units.filter(u => u.b && u.type === S.type && u.alive && !u.capt && !u.juv).sort((a, b) => hyp(a, CH.h) - hyp(b, CH.h))[0]; if (c) S.ou = c; } else S.ou = v[0]; if (S.ou && !CH.auCamp) { CH.indice = { x: S.ou.x, z: S.ou.z, r: 10 }; CH.indT = 8; } if (SUITES[S.k].suit) for (const u of v) if (u.b.st === 'calme' || u.b.st === 'cherche') { u.b.gx = CH.h.x + rnd(-6, 6); u.b.gz = CH.h.z + rnd(-6, 6); etat(u, 'cherche', 9); } }
  const ok = S.type ? CH.journal.slice(S.j0).some(j => j.type === S.type) : S.L.length && S.L.every(u => !u.alive || u.capt); if (!ok) return;
  CH.bonus += PRIME_SUITE[S.n]; CH.primeSuite = (CH.primeSuite || 0) + PRIME_SUITE[S.n]; CH.etape = S.n; (CH.suitesF = CH.suitesF || []).push(S.k); CH.suite = null; CH.vuRempli = time + 6; snd('renfort'); say(`Prime de ${PRIME_SUITE[S.n]} gagnée.${S.n < 3 ? ' Rentre la toucher, ou attends la suite.' : ' Rentre. Même Jonah te trouve gourmand.'}`, 5);
}
const _sentirSuite = sentir; sentir = function (u) { const g = _sentirSuite(u); if (g && CH.suite && CH.suite.k === 'borgne' && u.b.suite) { const h = CH.h, c = angle(Math.atan2(h.x - u.x, h.z - u.z) - u.rot); if (c > 0.25 && c < 2.6) return g * 0.12; } return g; };

// ---- Le cimetière ----
const FACTURE = [['Cercueil d\'occasion', 'a servi deux fois, dont une vivant'], ['Trou', 'creusé trop court, on t\'a plié'], ['Messe', 'le curé a été payé au poids'], ['Pleureuses', 'Damien, il bavait déjà'], ['Buffet froid de Jonah', 'personne ne sait d\'où vient la viande'], ['Nettoyage', 'au tuyau, puis à la pelle'], ['Fleurs', 'reprises sur la tombe d\'à côté'], ['Taxe de décès', 'plus une pénalité, tu es mort sans préavis'], ['Recherche des morceaux', 'arrêtée à soixante pour cent, c\'est la moyenne'], ['Timbre', 'pour prévenir ta mère, tarif lent']];
const HERITAGE = [
  [['jonah', 'Je prends les bottes.'], ['paulin', 'Il est encore dedans.'], ['jonah', 'Je prends le tout. J\'ai une grande marmite.']],
  [['adrien', 'Le remplaçant arrive demain.'], ['pib', 'Déjà ? Le corps est encore tiède.'], ['adrien', 'Je l\'avais commandé lundi.']],
  [['guylain', 'C\'était mon meilleur ami. Comment il s\'appelait ?'], ['damien', 'Chasseur.'], ['guylain', 'Comme celui d\'avant ! Bwarhh. Ça fait des économies de gravure.']],
  [['pib', 'On ouvre une bouteille à chaque mort.'], ['adrien', 'On n\'a plus de bouteilles.'], ['pib', 'Alors qu\'il en meure moins, ou qu\'on boive moins. Votons.']],
  [['jonah', 'Il manque une jambe.'], ['vauquelin', 'Mangée ?'], ['jonah', '... Par le dinosaure. Oui. Évidemment. Reprenez du ragoût.']],
  [['damien', 'J\'ai fait le cercueil à ta taille. Enfin, à la taille de ce qui reste. C\'est une boîte à chaussures. Slurp.']],
  [['paulin', 'Il m\'a dit un secret avant de partir.'], ['lucas', '... Quoi ?'], ['paulin', '« Aaaaaah ». Je crois que c\'était du latin.']],
  [['vauquelin', 'Il est mort pour le port.'], ['adrien', 'Il est mort pour quatre gallimimus.'], ['vauquelin', 'C\'est le prix du kilo qui est héroïque.']],
  [['gaspard', 'On l\'enterre dans cette veste ? Avec ce pantalon ?'], ['damien', 'Il est mort.'], ['gaspard', 'C\'est pas une excuse. Moi, à sa place, j\'aurais honte deux fois.']],
  [['elly', 'On devrait prévenir sa famille.'], ['adrien', 'C\'est fait. Ils demandent si on rembourse.']],
];
const TOMBES = ['Ici repose l\'essentiel.', 'Il visait bien. Pas là.', 'Mort debout. Retrouvé partout.', 'Il a couru. Pas assez.', 'Parti nourrir la faune locale.', 'Regretté jusqu\'au dessert.', 'On lui avait dit « de côté ».', 'Il voulait voir un dinosaure de près.', 'Concession à vie. Enfin.', 'Digéré mardi.', 'Ne pas arroser.', 'Il devait douze euros à PIB.'];
const morts = () => SAVE.chasse.morts || (SAVE.chasse.morts = []), numero = () => (SAVE.chasse.nMorts || 0) + 1;
function enterre(r) { // la facture, la tombe, le remplaçant
  const S = SAVE.chasse, facile = CH.reg.diff === 'facile', frais = facile ? 0 : Math.min(300, Math.round(armu().pts * 0.1)), F = FACTURE.slice().sort(() => Math.random() - 0.5).slice(0, 3), n = numero(), ep = TOMBES[(n - 1) % TOMBES.length], par = r.tueur ? r.tueur.def.label.toLowerCase() : 'personne d\'autre que toi'; armu().pts -= frais; r.solde = armu().pts;
  S.nMorts = n; morts().push({ n, nom: LOOK.nom || 'Chasseur', par, ep }); while (morts().length > 12) morts().shift(); const a = Math.round(frais * 0.5), b = Math.round(frais * 0.3), P = [a, b, frais - a - b];
  return `<h3>Facture d'obsèques</h3><table>${F.map(([t, d], i) => `<tr><td>${t}</td><td class="dim">${d}</td><td>${facile ? 'offert' : P[i]}</td></tr>`).join('')}</table>${dialogue(HERITAGE[(n - 1) % HERITAGE.length])}<p class="dim">Tombe n° ${n} : « ${ep} » Tu es désormais le chasseur n° ${n + 1}. Même nom, mêmes dettes.</p>`;
}
const _finSortie = finChasse; finChasse = function (ok) {
  const mort = !SIM && !ok && !CH.h.alive, G = !SIM && suitePossible() ? recit() : null, offert = !!(G && G.ballesG > 0), fr = G && !offert ? Math.min(120, CH.tirs * 3) : 0, r = _finSortie(ok); if (G) { if (G.ballesG > 0) G.ballesG--; if (G.motoG > 0) G.motoG--; save(); } if (SIM) return r;
  if (CH.primeSuite) r.bilan = (r.bilan || '') + `<p>Étapes supplémentaires : <b>${CH.primeSuite}</b></p>`;
  if (fr && ok) { armu().pts = Math.max(0, armu().pts - fr); r.solde = armu().pts; r.bilan = (r.bilan || '') + `<p>Cartouches brûlées : <b>${fr} points</b> <span class="dim">Adrien les a comptées. Il compte aussi celles que tu as ratées.</span></p>`; }
  if (offert && ok && CH.tirs) r.bilan = (r.bilan || '') + `<p class="dim">Cartouches offertes par Adrien. Encore ${G.ballesG} sortie(s) de reconnaissance, après il reprend son boulier.</p>`;
  if (mort && CH.reg.contrat !== 'apprendre') r.bilan = (r.bilan || '') + enterre(r); save(); return r;
};
const _poseTombes = poseCamp; poseCamp = function () {
  const q = _poseTombes(); if (!CH || !CH.solides || SIM) return q;
  morts().forEach((T, i) => { let x, z, libre = false; for (let k = 0; k < 24 && !libre; k++) { [x, z] = lieuCamp(-6.2 + (i % 6) * 2.3 + Math.sin(k * 2.4) * k * 0.35, -17 - Math.floor(i / 6) * 2.8 - Math.abs(Math.cos(k * 2.4)) * k * 0.35); libre = !inWaterAt(x, z) && !nBlock[nav(x, z)] && Math.abs(x) < MAP - 3 && Math.abs(z) < MAP - 3; } if (!libre) return; // un arbre gêne : on creuse à côté
    const P = atelier(), p = ((T.n * 37) % 11 - 5) * 0.025; P(new THREE.SphereGeometry(0.62, 8, 5), 0x6a4a32, 0, 0, 0.55).scale.set(0.75, 0.32, 1.35); if (T.n % 3) { P(Box(0.12, 1.15, 0.1), BOIS2, 0, 0.55, -0.35, 0, 0, p); P(Box(0.66, 0.12, 0.1), BOIS, 0, 0.82, -0.34, 0, 0, p + 0.05); } else { P(Box(0.72, 0.85, 0.16), 0x84848e, 0, 0.42, -0.35, -0.05, 0, p); P(cyl(0.36, 0.16, 12), 0x84848e, 0, 0.85, -0.35, 1.57); } if (T.n % 4 === 1) P(new THREE.SphereGeometry(0.2, 8, 5), 0xb8814e, 0.05, 1.2, -0.35).scale.y = 0.5; P.fini(x, z, angleCamp(0)); (CH.tombes = CH.tombes || []).push({ x, z, T }); });
  return q;
};
const blocTombes = () => { const L = morts(); return L.length ? pli(`Cimetière : ${SAVE.chasse.nMorts} chasseur${SAVE.chasse.nMorts > 1 ? 's' : ''} avant toi`, `<table>${L.slice().reverse().map(T => `<tr><td>N° ${T.n}, ${esc(T.nom)}</td><td class="dim">tué par : ${T.par}</td><td>« ${T.ep} »</td></tr>`).join('')}</table>${dialogue([['adrien', 'Il reste de la place. J\'ai vu grand.']])}`) : ''; };
const _campTombes = ongletCamp; ongletCamp = function () { return _campTombes() + blocTombes(); };

// ---- Ordres au compagnon, donnés à la radio ----
const ORDRES = { suis: ['Suis-moi', 'derrière toi, comme d\'habitude'], attends: ['Attends ici', 'il ne bouge plus et ne gêne plus ton approche'], rabats: ['Rabats le gibier', 'il contourne la bête la plus proche et la pousse vers toi'], couvre: ['Couvre-moi', 'il tire sur ce qui t\'attaque, huit coups par sortie'] };
const OUI = {
  guylain: { suis: 'J\'arrive ! J\'ai gardé ta place et ta flasque.', attends: 'Je bouge pas. Si on me mange, je crie ton nom.', rabats: 'Je vais leur faire peur. J\'ai qu\'à enlever le haut. Bwarhh !', couvre: 'Je tire sur tout ce qui n\'est pas toi. Lève la main, qu\'on soit sûrs.', non: 'Rabattre ÇA ? J\'ai une vie. Pas terrible, mais je m\'en sers.', rate: 'Raté ! Il a bougé ! Toi aussi, d\'ailleurs !' },
  damien: { suis: 'Je colle. Au sens propre.', attends: 'Je m\'écoule sur place.', rabats: 'Je vais les éclabousser. Slurp.', couvre: 'J\'ai le marteau. Et de la salive. Surtout de la salive.', non: 'Celui-là, il a plus de dents que toute ma famille réunie.', rate: 'Le marteau est parti. Le manche est resté.' },
  jonah: { suis: 'Je marche derrière. C\'est le meilleur angle pour évaluer les morceaux.', attends: 'Je t\'attends. Meurs pas trop loin, je porte mal.', rabats: 'Je leur annonce le menu, elles vont courir.', couvre: 'Je te protège. On ne laisse pas la viande s\'abîmer.', non: 'Non. Dans cette recette, c\'est moi l\'ingrédient.', rate: 'J\'ai raté. J\'ai failli t\'avoir, toi. On aurait dit que c\'était le raptor.' },
  paulin: { suis: 'Je te suis. Au bar aussi, si tu y vas.', attends: 'Rester seul. Ici. Dans le noir. Avec mes pensées. Super.', rabats: 'Je fais le sabre et le bruit. Si je crie, c\'est pas pour le rôle.', couvre: 'Je tire comme dans les films. À côté.', non: 'Je suis assuré au tiers. Le tiers, c\'est toi.', rate: 'J\'ai fermé les yeux. Les deux.' },
  lucas: { suis: '...', attends: 'Bien.', rabats: 'Je m\'en occupe.', couvre: '... Baisse-toi.', non: 'Non. J\'ai enterré le dernier qui a dit oui.', rate: '... Personne n\'a vu.' },
};
function ordonne(o) {
  const A = CH.ami; if (!A || !OUI[A.g.k]) return false; const mot = OUI[A.g.k]; if (!A.parti) A.parti = true;
  if (o === 'rabats') { const u = cibleRabat(A); if (time < (A.rabT || 0)) { dit(A.g.k, 'Encore ? Laisse-moi retrouver mes poumons.', 3); return false; } if (!u) { dit(A.g.k, mot.non, 4); return false; } A.rab = { u, t: 70 }; }
  else A.rab = null; A.ordre = o; A.sol = 0; dit(A.g.k, mot[o], 3.6); CH.parleT = time + 5; return true;
}
const cibleRabat = A => { const C = !CH.rempli && CH.C.cible, L = units.filter(u => u.b && u.alive && !u.capt && !u.juv && !u.def.fly && !u.def.waterOnly && u.b.troupe !== 'visite' && u.b.tmp === 'fuit' && hyp(u, CH.h) < 90); return L.sort((a, b) => hyp(a, CH.h) - (C && C[a.type] ? 40 : 0) - hyp(b, CH.h) + (C && C[b.type] ? 40 : 0))[0]; };
function marcheAmi(A, x, z, v, dt) { // va à un point en évitant les troncs ; vrai une fois arrivé
  const g = A.g, m = g.m, d = Math.hypot(x - g.x, z - g.z); if (d > 0.5) { const q = Math.min(1, v * dt / d); let nx = g.x + (x - g.x) * q, nz = g.z + (z - g.z) * q; for (const t of trees) { const ex = nx - t.x, ez = nz - t.z, e = Math.hypot(ex, ez); if (e < 0.9 && e > 0.01) { nx = t.x + ex / e * 0.9 - ez / e * v * dt; nz = t.z + ez / e * 0.9 + ex / e * v * dt; } } m.rotation.y += angle(Math.atan2(x - g.x, z - g.z) - m.rotation.y) * Math.min(1, dt * 8); g.x = clamp(nx, -MAP + 3, MAP - 3); g.z = clamp(nz, -MAP + 3, MAP - 3); }
  poseAmi(A, dt); return d <= 0.8;
}
function poseAmi(A, dt) { const g = A.g, m = g.m; m.rotation.x = lerp(m.rotation.x, 0, Math.min(1, dt * 8)); m.position.set(g.x, Math.max(floorY(g.x, g.z), WATER_Y - 1.2), g.z); A.vit = animHumain(m.userData, A.an || (A.an = {}), dt, { x: g.x, z: g.z, rot: m.rotation.y, bas: A.ordre === 'attends' && CH.bas }); }
function stepRabat(A, dt) {
  const R = A.rab, u = R.u, h = CH.h, g = A.g; R.t -= dt; if (!u.alive || u.capt || R.t <= 0) { A.rab = null; A.ordre = 'suis'; A.rabT = time + 60; return; }
  const but = Math.atan2(u.x - h.x, u.z - h.z), a = Math.atan2(g.x - u.x, g.z - u.z), e = angle(but - a), d = Math.hypot(g.x - u.x, g.z - u.z);
  if (Math.abs(e) > 0.4) { const n = a + clamp(e, -0.35, 0.35), r = Math.max(18, Math.min(d, 26)); marcheAmi(A, u.x + Math.sin(n) * r, u.z + Math.cos(n) * r, 7, dt); return; }
  if (d > 13) { marcheAmi(A, u.x + Math.sin(but) * 10, u.z + Math.cos(but) * 10, 6, dt); return; }
  const peur = { x: g.x, z: g.z, alive: true, def: DEFS.chasseur }; for (const o of units) if (o.b && o.alive && !o.capt && o.b.tmp === 'fuit' && hyp(o, u) < 24) { o.b.men = peur; o.b.gT = 0; etat(o, 'fuite', 9); } snd('lourd', g.x, g.z, 0.8); dit(g.k, pick(['ALLEZ ! DEHORS ! ON FERME !', 'COUREZ ! VOTRE MÈRE EST DÉJÀ AU FOUR !', 'LE DERNIER FINIT EN SAUCISSE !']), 3); say('Le gibier court vers toi.', 3); A.rab = null; A.ordre = 'suis'; A.rabT = time + 90;
}
function couvreHeros(A) {
  const h = CH.h, g = A.g; if (A.balles === undefined) A.balles = 8; if (A.balles <= 0 || time < (A.cvT || 0)) return; const u = units.filter(u => u.b && u.alive && !u.capt && u.b.cible === h && (u.b.st === 'attaque' || u.b.st === 'charge') && Math.hypot(u.x - g.x, u.z - g.z) < 26).sort((a, b) => hyp(a, h) - hyp(b, h))[0]; if (!u) return;
  A.cvT = time + 3.6; A.balles--; g.m.rotation.y = Math.atan2(u.x - g.x, u.z - g.z); _a.set(g.x, g.m.position.y + 1.5, g.z); const ok = Math.random() < (g.k === 'lucas' ? 0.85 : g.k === 'paulin' ? 0.4 : 0.6); _b.set(u.x + (ok ? 0 : rnd(-2, 2)), u.y + u.ud.chest + (ok ? 0 : 1), u.z + (ok ? 0 : rnd(-2, 2))); tracer(_a, _b, 0xffe08a); snd('lourd', g.x, g.z, 0.8);
  if (ok) { hurt(u, 2, h, { ranged: true }); u.cool = Math.max(u.cool, 0.6); if (!u.alive) compter(u, false); } else if (time > (A.ratT || 0)) { A.ratT = time + 20; dit(g.k, OUI[g.k].rate, 3.4); } if (!A.balles) later(1.5, () => CH && CH.ami === A && say(PERSOS[g.k].nom + ' n\'a plus de balles. Vous êtes deux appâts.', 4));
}
const _stepAmiOrdres = stepAmi; stepAmi = function (dt) {
  const A = CH.ami; if (!A || !A.parti || !A.ordre || A.sol > 0) return _stepAmiOrdres(dt);
  if (A.ordre === 'attends') { CH.marcAmi = false; poseAmi(A, dt); return; } if (A.ordre === 'rabats' && A.rab) { CH.marcAmi = false; stepRabat(A, dt); return; }
  _stepAmiOrdres(dt); if (A.ordre === 'couvre' && !(A.sol > 0)) couvreHeros(A);
};
const _radioOrdres = ouvreRadio; ouvreRadio = function () {
  _radioOrdres(); const p = $('radNon'), A = CH && CH.ami; if (!p || !A || !OUI[A.g.k]) return; const c = document.createElement('div'); c.innerHTML = `<h3>Ordres à ${PERSOS[A.g.k].nom}</h3><div class="reponses">${Object.entries(ORDRES).map(([k, [t, d]]) => `<button class="pxb${(A.ordre || 'suis') === k ? ' on' : ''}" id="ord_${k}"><b>${t}</b> <span class="dim">${d}</span></button>`).join('')}</div>`; const h2 = $('page').querySelector('h2'); h2.after(c); for (const k in ORDRES) on('ord_' + k, () => { metsPause(false); ordonne(k); });
};

// ---- Humour noir : personne n'est épargné ----
{ const plus = (k, L) => REAC[k] && REAC[k].push(...L);
  plus('rate', [['adrien', 'Continue. À ce rythme, il mourra de vieillesse et on dira que c\'est toi.'], ['pib', 'La dernière fois que j\'ai vu quelqu\'un viser comme ça, c\'était mon chirurgien.'], ['gaspard', 'Tu tires comme tu t\'habilles. Au hasard et sans remords.']]);
  plus('tete', [['damien', 'Cercueil ouvert exclu. Slurp.'], ['pib', 'Il n\'a rien senti. Sa femme, par contre, a tout vu.'], ['lucas', '... Il pensait à ses petits.']]);
  plus('prise', [['jonah', 'Il avait une famille. On va la réunir. J\'ai une grande plaque.'], ['pib', 'Condoléances au troupeau. Il me faut un rouge.'], ['adrien', 'Orphelins : trois. Je les note en « viande à venir ».'], ['guylain', 'Il t\'a regardé dans les yeux jusqu\'au bout ! Tu vas en rêver ! Bwarhh !'], ['damien', 'Il bouge encore. Ah non, c\'est les vers. Ils sont rapides, chez nous.']]);
  plus('blesse', [['adrien', 'Saigne sur l\'herbe, pas sur la veste. La veste resservira.'], ['pib', 'Si tu vois une lumière, demande-leur s\'ils ont une cave.'], ['jonah', 'Attendri à l\'avance. Tu es prévenant.']]);
  plus('mourant', [['jonah', 'Tu préfères la sauce ou le grill ? Je demande pour un ami. L\'ami, c\'est moi.'], ['pib', 'J\'ai mis ta part au frais. Je l\'ai bue. Meurs tranquille.'], ['gaspard', 'Meurs sur le côté gauche, le droit te va mal.'], ['adrien', 'Le remplaçant est dans l\'escalier. Je le fais patienter ?'], ['damien', 'J\'ai pris tes mesures ce matin. Une intuition. Slurp.']]);
  plus('charge', [['adrien', 'Je lance un chronomètre et je prépare une pelle.'], ['pib', 'Six tonnes qui courent vers toi. Personne ne t\'a jamais autant désiré.']]);
  plus('repas', [['jonah', 'Il commence par le foie. Un connaisseur. Je l\'embaucherais.'], ['adrien', 'Il finit son assiette, lui. Prends-en de la graine.']]);
  plus('dort', [['pib', 'Il va se réveiller avec un mal de crâne, nu, dans un champ. J\'appelle ça un mardi.']]);
  plus('nuit', [['adrien', 'Si tu entends mâcher, c\'est que ce n\'est pas toi. Profite.'], ['jonah', 'Dans le noir, tout le monde a le même goût.']]);
  plus('immobile', [['pib', 'Tu es mort ou tu réfléchis ? Dans les deux cas, c\'est nouveau.'], ['adrien', 'J\'ai déjà commencé la gravure. Bouge, ou choisis une police.']]);
  plus('oeuf', [['jonah', 'Voler des enfants pour les manger. Il y a des contes là-dessus. J\'étais toujours pour la sorcière.']]);
  SAYNETES.push(
    [['jonah', 'Le ragoût est servi.'], ['paulin', 'C\'est quoi, la viande ?'], ['jonah', 'Le remplaçant avait un prénom ?'], ['paulin', '... Pourquoi « avait » ?']],
    [['adrien', 'On a perdu un homme ce mois-ci.'], ['guylain', 'Mort ?'], ['adrien', 'Non, perdu. Il est à l\'inventaire, mais je ne trouve pas l\'étagère.']],
    [['damien', 'Ma grand-mère est morte en faisant ce qu\'elle aimait.'], ['pib', 'Quoi donc ?'], ['damien', 'Conduire. Les autres dans le car aimaient moins.']],
    [['pib', 'Mon médecin m\'a donné six mois.'], ['adrien', 'Et alors ?'], ['pib', 'Je ne l\'ai pas payé. Il m\'en a donné six de plus.']],
    [['guylain', 'Le cimetière est plein.'], ['adrien', 'On les enterre debout, maintenant.'], ['damien', 'C\'est pratique. Pour les dents-de-lion aussi. Slurp.']],
    [['paulin', 'J\'ai peur de mourir seul.'], ['jonah', 'Je serai là.'], ['paulin', 'C\'est gentil.'], ['jonah', 'Avec un couteau et du laurier.']],
    [['adrien', 'Ton testament est vide, Guylain.'], ['guylain', 'Je lègue mon corps à la science !'], ['jonah', 'La science a renvoyé la lettre. Moi, j\'ai de la place au congélateur.']],
    [['lucas', '... J\'ai écrit une chanson pour les morts.'], ['pib', 'Elle leur a plu ?'], ['lucas', 'Personne n\'est parti avant la fin.']]);
}
const _pasSuite = stepChasse; stepChasse = function (dt, I) {
  const q = _pasSuite(dt, I); if (!CH || !CH.h || SIM || q) return q; stepSuite(dt);
  if (CH.tombes && (CH.tombeT = (CH.tombeT || 0) - dt) <= 0) { CH.tombeT = 1; const T = CH.tombes.find(T => Math.hypot(T.x - CH.h.x, T.z - CH.h.z) < 1.8); if (T && T !== CH.tombeVue) { CH.tombeVue = T; say(`Chasseur n° ${T.T.n}. « ${T.T.ep} »`, 4); } } return q;
};
