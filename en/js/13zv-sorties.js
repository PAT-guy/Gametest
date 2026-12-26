// ================= Sorties : continuer ou rentrer, le prix de la mort, le cimetière, les ordres au compagnon, l'humour noir =================
// ---- Le fusil à lunette ne se donne plus. Qui l'avait déjà le garde. ----
ARMES.lunette.prix = 2400; RANG_ARME.lunette = 1;
if (SAVE.chasse.n > 0 && !SAVE.chasse.lunetteVue) armu().a.arme_lunette = 1; SAVE.chasse.lunetteVue = 1;
if (!armeAMoi(REG.arme)) REG.arme = 'fusil';

// ---- Contrat rempli : rentrer, ou tenter la suite. Chaque étape paie plus que la précédente, et mourir coûte tout. ----
const PRIME_SUITE = [0, 150, 300, 600];
const SUITES = {
  odeur: { dit: ['adrien', "The contract is good. But something big has smelled your game. It's queuing. Serve it."], but: "Kill the predator following your scent", L: r => [[r > 1 ? 'spinosaurus' : 'allosaurus', 1]], loin: 62, suit: true },
  meute: { dit: ['vauquelin', "A gang has settled between you and the camp. It ate the postman. We weren't expecting anything, but it's the principle."], but: "Eliminate the gang blocking the road to camp", L: r => [[r ? 'deinonychus' : 'dilophosaurus', r + 2]], loin: 0 },
  commande: { dit: ['jonah', "While you're out there, I'm one animal short for tomorrow's funeral. Or one guest. Your choice."], but: "Bring back one more animal of the requested species", L: () => [], loin: 0 },
  borgne: { dit: ['guylain', "Bwarhh! There's an old one-eyed triceratops hanging around. It has already buried three hunters. Well, hammered them in."], but: "Kill the old one-eye", L: () => [['triceratops', 1]], loin: 55, borgne: true },
};
const suitePossible = () => !SIM && CH && !chapitre() && !CH.reg.jour && CH.reg.recit === undefined && CH.reg.contrat !== 'apprendre' && !CH.C.trophee;
function lanceSuite(k) {
  const n = CH.etape || 0; if (n >= 3 || CH.suite || !CH.h.alive) return false; const dispo = Object.keys(SUITES).filter(q => !(CH.suitesF || []).includes(q)); k = k || pick(dispo); const T = SUITES[k], h = CH.h, S = { k, n: n + 1, L: [], but: T.but, t: 0 };
  if (k === 'commande') { const c = units.filter(u => u.b && u.alive && !u.capt && !u.juv && !u.def.fly && !u.def.waterOnly && u.b.troupe !== 'visite' && hyp(u, h) > 25); if (!c.length) return false; S.type = pick(c).type; S.j0 = CH.journal.length; S.but = "Kill one more animal: " + DEFS[S.type].label.toLowerCase(); }
  else for (const [t, nb] of T.L(n)) {
    const mx = (h.x + CH.camp.x) / 2, mz = (h.z + CH.camp.z) / 2, p = placeLibre(i => { if (T.loin) { const a = rnd(6.28), d = T.loin + rnd(-8, 8) - i * 0.1; return [h.x + Math.sin(a) * d, h.z + Math.cos(a) * d]; } const r = 6 + i * 0.12, a = rnd(6.28); return [mx + Math.sin(a) * r, mz + Math.cos(a) * r]; }, DEFS[t].radius, 400); if (!p) return false;
    for (let i = 0; i < nb; i++) { const q = placeLibre(j => [p[0] + rnd(-4, 4), p[1] + rnd(-4, 4)], DEFS[t].radius, 60) || p; const u = ajouteBete(t, q[0], q[1], 'suite' + n); u.b.suite = true; S.L.push(u); if (T.borgne) { u.sexe = 'm'; u.vieux = true; u.hp = u.maxHp *= 1.3; } }
  }
  if (T.borgne) S.but += ": approach it from the left, it can't see a thing there"; CH.suite = S; dit(T.dit[0], T.dit[1], 6); CH.parleT = time + 9; later(5, () => { if (CH && CH.suite === S) say(`${S.but}. Bounty: ${PRIME_SUITE[S.n]}. Or come home, you're the one bleeding.`, 7); }); return true;
}
function stepSuite(dt) {
  if (!suitePossible() || !CH.h.alive) return;
  if (CH.rempli && CH.C.cible && CH.vuRempli === undefined) CH.vuRempli = time; const S = CH.suite;
  if (!S) { if (CH.vuRempli !== undefined && (CH.etape || 0) < 3 && time > CH.vuRempli + 9 && CH.menace < 2 && !CH.auCamp && !CH.depece && time > (CH.suiteT || 0) && !lanceSuite()) CH.suiteT = time + 10; return; }
  if ((S.t -= dt) <= 0) { S.t = 6; const v = S.L.filter(u => u.alive && !u.capt); if (S.type) { const c = units.filter(u => u.b && u.type === S.type && u.alive && !u.capt && !u.juv).sort((a, b) => hyp(a, CH.h) - hyp(b, CH.h))[0]; if (c) S.ou = c; } else S.ou = v[0]; if (S.ou && !CH.auCamp) { CH.indice = { x: S.ou.x, z: S.ou.z, r: 10 }; CH.indT = 8; } if (SUITES[S.k].suit) for (const u of v) if (u.b.st === 'calme' || u.b.st === 'cherche') { u.b.gx = CH.h.x + rnd(-6, 6); u.b.gz = CH.h.z + rnd(-6, 6); etat(u, 'cherche', 9); } }
  const ok = S.type ? CH.journal.slice(S.j0).some(j => j.type === S.type) : S.L.length && S.L.every(u => !u.alive || u.capt); if (!ok) return;
  CH.bonus += PRIME_SUITE[S.n]; CH.primeSuite = (CH.primeSuite || 0) + PRIME_SUITE[S.n]; CH.etape = S.n; (CH.suitesF = CH.suitesF || []).push(S.k); CH.suite = null; CH.vuRempli = time + 6; snd('renfort'); say(`Bounty of ${PRIME_SUITE[S.n]} earned.${S.n < 3 ? " Go back and collect it, or wait for what's next." : " Come home. Even Jonah thinks you're greedy."}`, 5);
}
const _sentirSuite = sentir; sentir = function (u) { const g = _sentirSuite(u); if (g && CH.suite && CH.suite.k === 'borgne' && u.b.suite) { const h = CH.h, c = angle(Math.atan2(h.x - u.x, h.z - u.z) - u.rot); if (c > 0.25 && c < 2.6) return g * 0.12; } return g; };

// ---- Le cimetière ----
const FACTURE = [["Second-hand coffin", "used twice, once with someone alive"], ["Hole", "dug too short, we folded you"], ["Mass", "the priest was paid by weight"], ["Mourners", "Damien, he was already dripping"], ["Jonah's cold buffet", "nobody knows where the meat comes from"], ["Cleaning", "with a hose, then with a shovel"], ["Flowers", "taken from the grave next door"], ["Death tax", "plus a penalty, you died without notice"], ["Search for the pieces", "stopped at sixty per cent, that's average"], ["Stamp", "to inform your mother, second class"]];
const HERITAGE = [
  [['jonah', "I'll take the boots."], ['paulin', "He's still in them."], ['jonah', "I'll take the lot. I have a big pot."]],
  [['adrien', "The replacement arrives tomorrow."], ['pib', "Already? The body's still warm."], ['adrien', "I ordered him on Monday."]],
  [['guylain', "He was my best friend. What was his name?"], ['damien', "Hunter."], ['guylain', "Like the one before! Bwarhh. Saves on engraving."]],
  [['pib', "We open a bottle for every death."], ['adrien', "We're out of bottles."], ['pib', "Then fewer of them should die, or we should drink less. Let's vote."]],
  [['jonah', "There's a leg missing."], ['vauquelin', "Eaten?"], ['jonah', "... By the dinosaur. Yes. Obviously. Have some more stew."]],
  [['damien', "I made the coffin to your size. Well, to the size of what's left. It's a shoebox. Slurp."]],
  [['paulin', "He told me a secret before he went."], ['lucas', "... What?"], ['paulin', "\"Aaaaaah\". I think it was Latin."]],
  [['vauquelin', "He died for the port."], ['adrien', "He died for four gallimimus."], ['vauquelin', "It's the price per kilo that's heroic."]],
  [['gaspard', "We're burying him in that jacket? With those trousers?"], ['damien', "He's dead."], ['gaspard', "That's no excuse. In his place, I'd be ashamed twice."]],
  [['elly', "We should tell his family."], ['adrien', "Done. They're asking if there's a refund."]],
];
const TOMBES = ["Here lies most of him.", "He was a good shot. Not then.", "Died standing. Found everywhere.", "He ran. Not enough.", "Gone to feed the local wildlife.", "Missed until dessert.", "We did tell him \"sideways\".", "He wanted to see a dinosaur up close.", "A plot for life. So to speak.", "Digested on Tuesday.", "Do not water.", "He owed PIB twelve euros."];
const morts = () => SAVE.chasse.morts || (SAVE.chasse.morts = []), numero = () => (SAVE.chasse.nMorts || 0) + 1;
function enterre(r) { // la facture, la tombe, le remplaçant
  const S = SAVE.chasse, facile = CH.reg.diff === 'facile', frais = facile ? 0 : Math.min(300, Math.round(armu().pts * 0.1)), F = FACTURE.slice().sort(() => Math.random() - 0.5).slice(0, 3), n = numero(), ep = TOMBES[(n - 1) % TOMBES.length], par = r.tueur ? r.tueur.def.label.toLowerCase() : "nobody but yourself"; armu().pts -= frais; r.solde = armu().pts;
  S.nMorts = n; morts().push({ n, nom: LOOK.nom || "Hunter", par, ep }); while (morts().length > 12) morts().shift(); const a = Math.round(frais * 0.5), b = Math.round(frais * 0.3), P = [a, b, frais - a - b];
  return `<h3>Funeral bill</h3><table>${F.map(([t, d], i) => `<tr><td>${t}</td><td class="dim">${d}</td><td>${facile ? 'free' : P[i]}</td></tr>`).join('')}</table>${dialogue(HERITAGE[(n - 1) % HERITAGE.length])}<p class="dim">Grave no. ${n}: "${ep}" You are now hunter no. ${n + 1}. Same name, same debts.</p>`;
}
const _finSortie = finChasse; finChasse = function (ok) {
  const mort = !SIM && !ok && !CH.h.alive, G = !SIM && suitePossible() ? recit() : null, offert = !!(G && G.ballesG > 0), fr = G && !offert ? Math.min(120, CH.tirs * 3) : 0, r = _finSortie(ok); if (G) { if (G.ballesG > 0) G.ballesG--; if (G.motoG > 0) G.motoG--; save(); } if (SIM) return r;
  if (CH.primeSuite) r.bilan = (r.bilan || '') + `<p>Extra stages: <b>${CH.primeSuite}</b></p>`;
  if (fr && ok) { armu().pts = Math.max(0, armu().pts - fr); r.solde = armu().pts; r.bilan = (r.bilan || '') + `<p>Cartridges burned: <b>${fr} points</b> <span class="dim">Adrien counted them. He also counts the ones you missed.</span></p>`; }
  if (offert && ok && CH.tirs) r.bilan = (r.bilan || '') + `<p class="dim">Cartridges courtesy of Adrien. ${G.ballesG} more scouting outing(s), then the abacus comes back out.</p>`;
  if (mort && CH.reg.contrat !== 'apprendre') r.bilan = (r.bilan || '') + enterre(r); save(); return r;
};
const _poseTombes = poseCamp; poseCamp = function () {
  const q = _poseTombes(); if (!CH || !CH.solides || SIM) return q;
  morts().forEach((T, i) => { let x, z, libre = false; for (let k = 0; k < 24 && !libre; k++) { [x, z] = lieuCamp(-6.2 + (i % 6) * 2.3 + Math.sin(k * 2.4) * k * 0.35, -17 - Math.floor(i / 6) * 2.8 - Math.abs(Math.cos(k * 2.4)) * k * 0.35); libre = !inWaterAt(x, z) && !nBlock[nav(x, z)] && Math.abs(x) < MAP - 3 && Math.abs(z) < MAP - 3; } if (!libre) return; // un arbre gêne : on creuse à côté
    const P = atelier(), p = ((T.n * 37) % 11 - 5) * 0.025; P(new THREE.SphereGeometry(0.62, 8, 5), 0x6a4a32, 0, 0, 0.55).scale.set(0.75, 0.32, 1.35); if (T.n % 3) { P(Box(0.12, 1.15, 0.1), BOIS2, 0, 0.55, -0.35, 0, 0, p); P(Box(0.66, 0.12, 0.1), BOIS, 0, 0.82, -0.34, 0, 0, p + 0.05); } else { P(Box(0.72, 0.85, 0.16), 0x84848e, 0, 0.42, -0.35, -0.05, 0, p); P(cyl(0.36, 0.16, 12), 0x84848e, 0, 0.85, -0.35, 1.57); } if (T.n % 4 === 1) P(new THREE.SphereGeometry(0.2, 8, 5), 0xb8814e, 0.05, 1.2, -0.35).scale.y = 0.5; P.fini(x, z, angleCamp(0)); (CH.tombes = CH.tombes || []).push({ x, z, T }); });
  return q;
};
const blocTombes = () => { const L = morts(); return L.length ? pli(`Cemetery: ${SAVE.chasse.nMorts} hunter${SAVE.chasse.nMorts !== 1 ? 's' : ''} before you`, `<table>${L.slice().reverse().map(T => `<tr><td>N° ${T.n}, ${esc(T.nom)}</td><td class="dim">killed by: ${T.par}</td><td>« ${T.ep} »</td></tr>`).join('')}</table>${dialogue([['adrien', "There's room left. I thought big."]])}`) : ''; };
const _campTombes = ongletCamp; ongletCamp = function () { return _campTombes() + blocTombes(); };

// ---- Ordres au compagnon, donnés à la radio ----
const ORDRES = { suis: ["Follow me", "behind you, as usual"], attends: ["Wait here", "stops moving and no longer spoils your approach"], rabats: ["Drive the game", "circles the nearest animal and pushes it towards you"], couvre: ["Cover me", "shoots whatever attacks you, eight shots per outing"] };
const OUI = {
  guylain: { suis: "Coming! I kept your seat and your flask.", attends: "I'm not moving. If something eats me, I'll scream your name.", rabats: "I'll go and scare them. I only have to take my shirt off. Bwarhh!", couvre: "I shoot at everything that isn't you. Raise your hand, so we're sure.", non: "Drive THAT? I have a life. Not a great one, but I'm using it.", rate: "Missed! It moved! So did you, actually!" },
  damien: { suis: "I'm sticking with you. Literally.", attends: "I'll drip right here.", rabats: "I'll go and splash them. Slurp.", couvre: "I have the hammer. And saliva. Mostly saliva.", non: "That one has more teeth than my whole family put together.", rate: "The hammer's gone. The handle stayed." },
  jonah: { suis: "I'll walk behind. It's the best angle for judging the cuts.", attends: "I'll wait for you. Don't die too far off, I'm bad at carrying.", rabats: "I'll read them the menu, they'll run.", couvre: "I'm protecting you. We don't let meat go to waste.", non: "No. In that recipe, I'm the ingredient.", rate: "I missed. I nearly got you, actually. We'd have said it was the raptor." },
  paulin: { suis: "I'm following you. To the bar too, if you go.", attends: "Staying alone. Here. In the dark. With my thoughts. Great.", rabats: "I'll do the sabre and the noise. If I scream, it's not for the part.", couvre: "I shoot like in the films. Beside it.", non: "I only have third-party cover. You're the third party.", rate: "I closed my eyes. Both." },
  lucas: { suis: '...', attends: "Good.", rabats: "I'll handle it.", couvre: "... Get down.", non: "No. I buried the last one who said yes.", rate: "... Nobody saw." },
};
function ordonne(o) {
  const A = CH.ami; if (!A || !OUI[A.g.k]) return false; const mot = OUI[A.g.k]; if (!A.parti) A.parti = true;
  if (o === 'rabats') { const u = cibleRabat(A); if (time < (A.rabT || 0)) { dit(A.g.k, "Again? Let me find my lungs first.", 3); return false; } if (!u) { dit(A.g.k, mot.non, 4); return false; } A.rab = { u, t: 70 }; }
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
  const peur = { x: g.x, z: g.z, alive: true, def: DEFS.chasseur }; for (const o of units) if (o.b && o.alive && !o.capt && o.b.tmp === 'fuit' && hyp(o, u) < 24) { o.b.men = peur; o.b.gT = 0; etat(o, 'fuite', 9); } snd('lourd', g.x, g.z, 0.8); dit(g.k, pick(["COME ON! OUT! WE'RE CLOSING!", "RUN! YOUR MOTHER'S ALREADY IN THE OVEN!", "LAST ONE OUT ENDS UP A SAUSAGE!"]), 3); say("The game is running towards you.", 3); A.rab = null; A.ordre = 'suis'; A.rabT = time + 90;
}
function couvreHeros(A) {
  const h = CH.h, g = A.g; if (A.balles === undefined) A.balles = 8; if (A.balles <= 0 || time < (A.cvT || 0)) return; const u = units.filter(u => u.b && u.alive && !u.capt && u.b.cible === h && (u.b.st === 'attaque' || u.b.st === 'charge') && Math.hypot(u.x - g.x, u.z - g.z) < 26).sort((a, b) => hyp(a, h) - hyp(b, h))[0]; if (!u) return;
  A.cvT = time + 3.6; A.balles--; g.m.rotation.y = Math.atan2(u.x - g.x, u.z - g.z); _a.set(g.x, g.m.position.y + 1.5, g.z); const ok = Math.random() < (g.k === 'lucas' ? 0.85 : g.k === 'paulin' ? 0.4 : 0.6); _b.set(u.x + (ok ? 0 : rnd(-2, 2)), u.y + u.ud.chest + (ok ? 0 : 1), u.z + (ok ? 0 : rnd(-2, 2))); tracer(_a, _b, 0xffe08a); snd('lourd', g.x, g.z, 0.8);
  if (ok) { hurt(u, 2, h, { ranged: true }); u.cool = Math.max(u.cool, 0.6); if (!u.alive) compter(u, false); } else if (time > (A.ratT || 0)) { A.ratT = time + 20; dit(g.k, OUI[g.k].rate, 3.4); } if (!A.balles) later(1.5, () => CH && CH.ami === A && say(PERSOS[g.k].nom + " is out of bullets. You're now two baits.", 4));
}
const _stepAmiOrdres = stepAmi; stepAmi = function (dt) {
  const A = CH.ami; if (!A || !A.parti || !A.ordre || A.sol > 0) return _stepAmiOrdres(dt);
  if (A.ordre === 'attends') { CH.marcAmi = false; poseAmi(A, dt); return; } if (A.ordre === 'rabats' && A.rab) { CH.marcAmi = false; stepRabat(A, dt); return; }
  _stepAmiOrdres(dt); if (A.ordre === 'couvre' && !(A.sol > 0)) couvreHeros(A);
};
const _radioOrdres = ouvreRadio; ouvreRadio = function () {
  _radioOrdres(); const p = $('radNon'), A = CH && CH.ami; if (!p || !A || !OUI[A.g.k]) return; const c = document.createElement('div'); c.innerHTML = `<h3>Orders for ${PERSOS[A.g.k].nom}</h3><div class="reponses">${Object.entries(ORDRES).map(([k, [t, d]]) => `<button class="pxb${(A.ordre || 'suis') === k ? ' on' : ''}" id="ord_${k}"><b>${t}</b> <span class="dim">${d}</span></button>`).join('')}</div>`; const h2 = $('page').querySelector('h2'); h2.after(c); for (const k in ORDRES) on('ord_' + k, () => { metsPause(false); ordonne(k); });
};

// ---- Humour noir : personne n'est épargné ----
{ const plus = (k, L) => REAC[k] && REAC[k].push(...L);
  plus('rate', [['adrien', "Keep going. At this rate it'll die of old age and we'll say it was you."], ['pib', "The last time I saw someone aim like that, it was my surgeon."], ['gaspard', "You shoot the way you dress. At random and without remorse."]]);
  plus('tete', [['damien', "Open casket's out. Slurp."], ['pib', "He didn't feel a thing. His wife, on the other hand, saw it all."], ['lucas', "... He was thinking of his little ones."]]);
  plus('prise', [['jonah', "He had a family. We'll reunite them. I have a big griddle."], ['pib', "My condolences to the herd. I'll need a red."], ['adrien', "Orphans: three. I'm filing them under \"upcoming meat\"."], ['guylain', "He looked you in the eye right to the end! You'll dream about it! Bwarhh!"], ['damien', "He's still moving. Oh no, that's the worms. They're quick around here."]]);
  plus('blesse', [['adrien', "Bleed on the grass, not on the jacket. The jacket will be reused."], ['pib', "If you see a light, ask them if they have a cellar."], ['jonah', "Pre-tenderised. How thoughtful of you."]]);
  plus('mourant', [['jonah', "Do you prefer sauce or grill? Asking for a friend. The friend is me."], ['pib', "I put your share on ice. I drank it. Die in peace."], ['gaspard', "Die on your left side, the right one doesn't suit you."], ['adrien', "The replacement is on the stairs. Shall I ask him to wait?"], ['damien', "I took your measurements this morning. Just a hunch. Slurp."]]);
  plus('charge', [['adrien', "I'm starting a stopwatch and getting a shovel ready."], ['pib', "Six tons running towards you. Nobody has ever wanted you so much."]]);
  plus('repas', [['jonah', "It starts with the liver. A connoisseur. I'd hire it."], ['adrien', "It finishes its plate, at least. Take note."]]);
  plus('dort', [['pib', "He'll wake up with a headache, naked, in a field. I call that a Tuesday."]]);
  plus('nuit', [['adrien', "If you can hear chewing, it isn't you. Enjoy it."], ['jonah', "In the dark, everyone tastes the same."]]);
  plus('immobile', [['pib', "Are you dead or thinking? Either way, it's new."], ['adrien', "I've already started engraving. Move, or choose a font."]]);
  plus('oeuf', [['jonah', "Stealing children to eat them. There are fairy tales about that. I always rooted for the witch."]]);
  SAYNETES.push(
    [['jonah', "The stew is served."], ['paulin', "What's the meat?"], ['jonah', "Did the replacement have a first name?"], ['paulin', "... Why \"did\"?"]],
    [['adrien', "We lost a man this month."], ['guylain', "Dead?"], ['adrien', "No, lost. He's in the inventory, but I can't find the shelf."]],
    [['damien', "My grandmother died doing what she loved."], ['pib', "Which was?"], ['damien', "Driving. The others on the coach loved it less."]],
    [['pib', "My doctor gave me six months."], ['adrien', "And?"], ['pib', "I didn't pay him. He gave me six more."]],
    [['guylain', "The cemetery is full."], ['adrien', "We bury them standing up now."], ['damien', "Practical. Good for the dandelions too. Slurp."]],
    [['paulin', "I'm afraid of dying alone."], ['jonah', "I'll be there."], ['paulin', "That's kind."], ['jonah', "With a knife and some bay leaves."]],
    [['adrien', "Your will is empty, Guylain."], ['guylain', "I leave my body to science!"], ['jonah', "Science sent the letter back. I, however, have room in the freezer."]],
    [['lucas', "... I wrote a song for the dead."], ['pib', "Did they like it?"], ['lucas', "Nobody left before the end."]]);
}
const _pasSuite = stepChasse; stepChasse = function (dt, I) {
  const q = _pasSuite(dt, I); if (!CH || !CH.h || SIM || q) return q; stepSuite(dt);
  if (CH.tombes && (CH.tombeT = (CH.tombeT || 0) - dt) <= 0) { CH.tombeT = 1; const T = CH.tombes.find(T => Math.hypot(T.x - CH.h.x, T.z - CH.h.z) < 1.8); if (T && T !== CH.tombeVue) { CH.tombeVue = T; say(`Hunter no. ${T.T.n}. "${T.T.ep}"`, 4); } } return q;
};
