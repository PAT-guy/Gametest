// ================= Livre trois : la succession, le réveillon, le corbillard, la cuvée =================
Object.assign(CONTRATS, {
  succession: { nom: "The estate", recit: true, risque: "Dangerous", desc: "Three personal effects to recover from three lairs.", cible: null, lieux: { effet: 3 }, faune: { gallimimus: 2, iguanodon: 2 } },
  reveillon: { nom: "The menu", recit: true, risque: "Tense", desc: "Jonah's Christmas Eve dinner. No bullet in the head: he serves it whole.", sansTete: true, cible: { gallimimus: 2, parasaurolophus: 1, pachycephalosaurus: 1 }, faune: { gallimimus: 2, parasaurolophus: 2, pachycephalosaurus: 1, oviraptor: 3, dilophosaurus: 1 } },
  corbillard: { nom: "The cortege", recit: true, risque: "Dangerous", desc: "Escort the hearse to the pass.", escorte: true, cible: null, faune: { gallimimus: 2, iguanodon: 2 } },
  cuvee: { nom: "The vintage", recit: true, risque: "Deadly", desc: "Put the cellar's spinosaurus to sleep. Fourteen darts, not one more.", vivant: true, cible: { spinosaurus: 1 }, faune: { gallimimus: 2, parasaurolophus: 1, compy: 2 } },
});

// ---- Les effets du défunt ----
const EFFETS = ["Vauquelin's monocle. The glass is intact, the owner less so.", "The dentures. Still smiling, the only one in the file.", "The will: \"I leave everything to whoever proves I'm dead.\" Adrien starts to sweat."];
LIEUX.effet = { nom: "Personal effect", ic: '✝', c: '#f4e8c1', r: 3, e: "pick up the effect",
  forme(put) { put(Box(0.9, 0.5, 0.6), 0x3b2a22, 0, 0.25, 0); put(Box(0.94, 0.08, 0.64), 0xf2c14e, 0, 0.52, 0); put(Box(0.07, 1.5, 0.07), 0x5d3b2a, -0.6, 0.75, 0); put(Box(0.6, 0.35, 0.04), 0xf4e8c1, -0.6, 1.5, 0); },
  agir(l) { if (l.m) scene.remove(l.m); const n = faitLieux('effet'); snd('clic'); say(EFFETS[Math.min(2, Math.max(0, n - 1))], 7); if (n === 1) later(7.5, () => { if (CH) parle('guylain', "Did you know a raptor can watch you for ten minutes before it attacks? There you go. Have a nice day.", 7); }); } };
function debutSuccession() {
  for (const [i, L] of [['raptor', 'raptor', 'raptor'], ['dilophosaurus', 'dilophosaurus'], ['allosaurus']].entries()) {
    const l = ajouteLieu('effet', 45, 42); if (!l) continue; l.vu = true;
    for (const t of L) { const p = placeLibre(k => { const a = rnd(6.28), d = 7 + rnd(5) + k * 0.02; return [l.x + Math.cos(a) * d, l.z + Math.sin(a) * d]; }, DEFS[t].radius, 300); if (p) { const u = ajouteBete(t, p[0], p[1], 'succ' + i); u.b.sx = u.b.gx = l.x; u.b.sz = u.b.gz = l.z; } }
  }
}

// ---- Le menu qui change ----
compter = (de => function (u, capt) {
  const menu = CH.C.sansTete, plein = CH.rempli; de(u, capt); if (SIM || u.juv) return;
  if (menu && !plein) {
    if (!capt && u.b.tete && CH.C.cible[u.type]) say("Jonah: \"A bullet in the head. I don't serve jigsaws.\" That one doesn't count.", 6);
    const F = CH.fait, n = Object.entries(CH.C.cible).reduce((s, [t, q]) => s + Math.min(q, F[t] || 0), 0);
    if (!CH.gouteur && n >= 2 && !F.pachycephalosaurus && !CH.rempli) { CH.gouteur = true; CH.C = Object.assign({}, CH.C, { cible: { gallimimus: 2, parasaurolophus: 1, oviraptor: 2 } }); later(3, () => { if (CH) parle('jonah', "I tasted the first one. Change of menu, no more thick skull, two oviraptors. Don't argue.", 9); }); }
    if (CH.rempli && CH.nuit < 0.6) { CH.bonus += 400; later(4, () => { if (CH) say("Served before nightfall: 400 points in tips.", 5); }); }
  }
  if (CH.C === CONTRATS.cuvee && capt && u.type === 'spinosaurus') posEtiquettes(u);
})(compter);

// ---- Le corbillard ----
const CORBILLARD = { v: 2.3, loin: 16, gene: 13 };
function debutCorbillard() {
  const A = CH.auto; if (!A) return; const C = CH.camp; let but = null, chemin = null;
  for (let e = 0; e < 12 && !chemin; e++) {
    const p = placeLibre(k => { const a = rnd(6.28), d = 95 - e * 4 - k * 0.05; return [C.x + Math.sin(a) * d, C.z + Math.cos(a) * d]; }, 2, 600); if (!p) continue;
    const P = findPath(A.x, A.z, p[0], p[1], 'sol'); const d = P.length ? P[P.length - 1] : null; if (d && Math.hypot(d.x - p[0], d.z - p[1]) < 3) { but = p; chemin = P.filter(q => !q.cave); }
  }
  if (!chemin) return;
  let total = 0, x = A.x, z = A.z; for (const q of chemin) { total += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; }
  CH.cortege = { p: chemin, i: 0, fait: 0, total: Math.max(1, total), pv: 100, vague: 0, L: [] }; A.loin = true; CH.lieux.push({ k: 'col', x: but[0], z: but[1], fait: false }); if (!SIM) poseLieu(CH.lieux[CH.lieux.length - 1]);
}
LIEUX.col = { nom: "The farewell pass", ic: '✝', c: '#ffe08a', r: 0.5, forme(put) { put(Box(0.25, 2.6, 0.25), 0x8a5a3a, 0, 1.3, 0); put(Box(1.4, 0.22, 0.22), 0x8a5a3a, 0, 1.9, 0); put(Box(1.1, 0.3, 0.8), 0x84848e, 0, 0.15, 0.8); } };
function stepCortege(dt) {
  const K = CH.cortege, A = CH.auto, h = CH.h; if (!K || !A || CH.rempli || !h.alive) return;
  K.L = K.L.filter(u => u.alive && !u.capt && units.includes(u));
  const gene = units.some(u => u.b && u.alive && !u.capt && u.b.tmp === 'chasse' && Math.hypot(u.x - A.x, u.z - A.z) < CORBILLARD.gene);
  const roule = !gene && Math.hypot(h.x - A.x, h.z - A.z) < CORBILLARD.loin;
  if (roule) {
    let pas = CORBILLARD.v * dt, x = A.x, z = A.z, dx = 0, dz = 0;
    while (pas > 0 && K.i < K.p.length) { const q = K.p[K.i], d = Math.hypot(q.x - x, q.z - z); if (d <= pas) { x = q.x; z = q.z; pas -= d; K.fait += d; K.i++; } else { dx = (q.x - x) / d; dz = (q.z - z) / d; x += dx * pas; z += dz * pas; K.fait += pas; pas = 0; } }
    gare(x, z); if (dx || dz) A.m.rotation.y = Math.atan2(dx, dz);
  } else if (!gene && time > (K.attendT || 0)) { K.attendT = time + 18; parle('guylain', "Stay close! You don't leave the dead alone, they get bored!", 5); }
  const k = K.fait / K.total;
  if (K.vague < [0.22, 0.62].length && k > [0.22, 0.62][K.vague]) {
    const a0 = rnd(6.28), n = K.vague ? 4 : 3; K.vague++;
    for (let i = 0; i < n; i++) { const q = placeLibre(t => { const a = a0 + rnd(-0.4, 0.4) * (1 + t * 0.02), d = 30 + rnd(8) - t * 0.02; return [A.x + Math.sin(a) * d, A.z + Math.cos(a) * d]; }, 0.8, 400); if (q) { const u = ajouteBete('raptor', q[0], q[1], 'deuil' + K.vague); K.L.push(u); } }
    parle(K.vague === 1 ? 'lucas' : 'paulin', K.vague === 1 ? "... Raptors. They weren't invited." : "Them again! They haven't bought a ticket!", 5); snd('alerte');
  }
  for (const u of K.L) { const d = Math.hypot(u.x - A.x, u.z - A.z), st = u.b.st;
    if (st === 'calme' || st === 'guet' || st === 'mange' || st === 'repos') { u.b.gx = A.x; u.b.gz = A.z; etat(u, 'cherche', 10); u.b.vite = time + 10; }
    if (d < 6) { K.pv = Math.max(0, K.pv - dt * 3); if (time > (K.tapeT || 0)) { K.tapeT = time + 1.4; snd('tole', A.x, A.z, 0.8); A.choc = 0.4; } } }
  if (K.pv <= 0 && !K.casse) { K.casse = true; CH.bonus -= 200; parle('guylain', "They've gutted the Kurwa! The bottles! Not the bike, the BOTTLES! 200 points out of my pocket, well, out of yours.", 8); }
  if (K.i >= K.p.length) { CH.rempli = true; const p = Math.round(4 * K.pv); CH.bonus += p; snd('renfort'); say(`The convoy is at the pass. Hearse at ${Math.round(K.pv)}%, bonus of ${p} points. Head back to camp.`, 7); later(3, () => { if (CH) parle('paulin', "\"A great disturbance in the Force.\" There. I got it in anyway.", 8); }); }
}
rouler = (de => function () { if (CH.cortege && !CH.rempli) { parle('guylain', "Not now. We're going at walking pace, it's a funeral.", 4); return; } return de(); })(rouler);
drawChasse = (de => function (dt) {
  de(dt); const K = CH.cortege; if (!K || CH.carte || !CH.h.alive) return;
  texte(`Cortege ${Math.min(100, Math.round(K.fait / K.total * 100))}%   Hearse ${Math.round(K.pv)}%`, ov.width / 2, ov.height * 0.19, K.pv > 50 ? '#ffe08a' : '#ff8a70', 'bold 11px monospace');
})(drawChasse);
stepChasse = (de => function (dt, I) { const r = de(dt, I); if (CH && CH.h && !r) stepCortege(dt); return r; })(stepChasse);

// ---- La cuvée ----
function debutCuvee() {
  if (!CH.A.dose) return; CH.res = Math.max(0, 14 - CH.mag); if (CH.armes && CH.armes[CH.slot]) { CH.armes[CH.slot].mag = CH.mag; CH.armes[CH.slot].res = CH.res; }
}
const etiqCuvee = (qui, c) => ({ nom: "The label of " + qui, ic: '♣', c, r: 1.6, e: "stick on the label of " + qui,
  forme(put) { put(new THREE.CylinderGeometry(0.22, 0.24, 1, 8), 0x3e6b2f, 0, 0.5, 0); put(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 7), 0x3e6b2f, 0, 1.2, 0); put(Box(0.4, 0.35, 0.05), qui === 'PIB' ? 0xf2c14e : 0x8e2c25, 0, 0.55, 0.23); },
  agir(l) { CH.cuvee = l.k; for (const o of CH.lieux) if (o.k === 'etiqPib' || o.k === 'etiqAdrien') { o.fait = true; if (o.m) scene.remove(o.m); } snd('clic'); say("Label on. No appeals.", 4); } });
LIEUX.etiqPib = etiqCuvee('PIB', '#f2c14e'); LIEUX.etiqAdrien = etiqCuvee('Adrien', '#ff8a70');
function posEtiquettes(u) {
  if (CH.etiq) return; CH.etiq = true;
  ['etiqPib', 'etiqAdrien'].forEach((k, i) => { const p = placeLibre(t => { const a = i * 3.14 + rnd(-0.6, 0.6), d = u.def.radius + 2.6 + t * 0.03; return [u.x + Math.sin(a) * d, u.z + Math.cos(a) * d]; }, 0.6, 300); if (!p) return; const l = { k, x: p[0], z: p[1], fait: false, vu: true }; CH.lieux.push(l); if (!SIM) poseLieu(l); });
  later(3.5, () => { if (CH) parle('adrien', "It's asleep. Before you head back, stick a label on the vintage. Mine is the red one, just saying.", 8); });
}
const FINS_CUVEE = {
  etiqPib: { titre: "The champagne of the millennium", p: "PIB named the vintage \"Spino Brut\". It has a nose of silt and a fishy finish. He is very proud.", t: [['pib', 'Champagne.'], ['adrien', "There are no bubbles."], ['pib', "There's one. It came from him."], ['adrien', "I'm not speaking to you."], ['pib', "Pour you one?"], ['adrien', "... Yes."]] },
  etiqAdrien: { titre: "Adrien's reserve", p: "Adrien got a medal. He made it himself out of a cork.", t: [['adrien', "Twelve years in the cellar, three weeks in a mouth. Rounded it off."], ['jonah', "Smells of old spino."], ['adrien', "It's called animal notes."], ['jonah', "I really don't care for animal notes. Top me up."], ['pib', "Traitor."]] },
  personne: { titre: "No label", p: "Guylain settled the matter before the debate was over. All that's left is the glass, barely.", t: [['guylain', "No label? Then it's nobody's! And what's nobody's..."], ['lucas', "Guylain. No."], ['guylain', "Too late. It was good. Well, it was there."], ['adrien', "Twelve years."], ['guylain', "Eleven seconds. Vote well."]] },
};

CHAPITRES.push(
  { titre: "The Vauquelin estate", carte: 'badlands', contrat: 'succession', but: "Recover Vauquelin's effects from three predator lairs.",
    avant: [['adrien', "Right. Item one, Vauquelin's watch was in Granny. Item two, no body, no paperwork."], ['damien', "No sugar for me."], ['adrien', "Item three, no paperwork means he's not dead, and the cellar's still his."], ['paulin', "Wait, the cellar? Can't the club have it? We throw a party, tickets ten points."], ['pib', "With a dance. Jonah, first zouk is yours."], ['jonah', "Oh no. How awful. Around what time?"], ['lucas', "... Or we don't drink the cellar."], ['guylain', "Lucas. We're in mourning."], ['adrien', "Three critter spots. You pick up his things, I stamp."], ['guylain', "Take the Action headtorch! Three points for two. One of them works."]],
    debut: debutSuccession, radio: { debut: ['adrien', "Monocle, dentures, will. I made a list, tick them off as you go."], nuit: ['lucas', "For Batman, all I need is a night like this. And someone to punch."], fini: ['adrien', "That's the lot. Head back, the stamp's out."] },
    apres: [['adrien', "It's official. He leaves everything to whoever proves he's dead."], ['paulin', "The one who stamped? How much is that in ticket sales?"], ['jonah', "And who's holding the stamp? I'm saying nothing. Big stamps don't interest me in the slightest."], ['damien', "Brittany's not bad in summer."], ['gaspard', "... The headtorch suits you."], ['guylain', "... Bwarhh. Vote well."], ['paulin', "I'll file the will with my Lego. Between the Falcon and the invoices."]] },
  { titre: "The Christmas Eve menu", carte: 'vallee', contrat: 'reveillon', but: "Bring back the beasts on the menu, with no bullet in any head. Before nightfall, Jonah pays a tip.",
    avant: [['jonah', "Tonight I'm cooking like granny."], ['paulin', "What happened to your granny?"], ['jonah', "A dish."], ['adrien', "Writing that down. Christmas Eve, nine places, ten points a head, and I do the wine."], ['paulin', "Ten points? What's the club's cut?"], ['jonah', "I want the heads whole. Big firm heads are really not my thing."], ['pib', "And after dessert, we dance zouk."], ['jonah', "Oh no. Not up close. ... How close?"], ['damien', "I've got an umbrella."], ['guylain', "I've got the leg of lamb! And the Action folding table, holds four kilos!"]],
    radio: { debut: ['jonah', "Not in the head, yeah? I'm not serving granny a jigsaw."], fini: ['adrien', "That's the lot. Come back, I've opened one. Tasted it. Opened another."] },
    apres: [['jonah', "Dinner's up. Anyone who complains does the dishes."], ['paulin', "This is lovely. What's that little taste?"], ['jonah', "Nostalgia."], ['damien', "There's a wedding ring on my plate."], ['jonah', "You got the lucky charm! You're the king. Or the widower."], ['lucas', "... Any pasta left?"]] },
  { titre: "The motorbike's funeral", carte: 'meandres', contrat: 'corbillard', but: "Escort the Kurwa, serving as hearse, to the pass. Stay close: it won't move without you.",
    avant: [['lucas', "The bike's dead."], ['guylain', "Dead dead? Last time she was only coughing."], ['lucas', "Dead. I want her up at the pass."], ['guylain', "In the Kurwa! Between the crates, she'll feel right at home!"], ['adrien', "I'll organise. Departure, speech, drink. In that order."], ['paulin', "I wrote something. It starts with \"A long time ago\"."], ['lucas', "No."], ['gaspard', "Guylain. Are you driving with your sleeves rolled up? ... Just asking."], ['guylain', "... Bwarhh. Let's go."]],
    debut: debutCorbillard, radio: { debut: ['guylain', "Crawling along! Look sad! Sadder! There, not that much."], nuit: ['lucas', "Riding at night she made this noise... Batman would have liked it."], fini: ['lucas', "Thanks. Really."] },
    apres: [['lucas', "There. She can see the harbour from here."], ['damien', "I forged a cross. Shaped like a fish."], ['adrien', "A toast."], ['lucas', "Could you try it with water, just once."], ['guylain', "Lucas. A funeral with water is a shipwreck."], ['lucas', "... I'll get my guitar."]] },
  { titre: "The vintage of the millennium", carte: 'marais', contrat: 'cuvee', arme: 'aiguille', vivant: true, but: "Put the spinosaurus in the cellar to sleep with fourteen darts at most, then choose the vintage's label.",
    avant: [['pib', "There's a spinosaurus lying in my cellar."], ['adrien', "My cellar."], ['pib', "On top of twelve years' work."], ['adrien', "Twelve years of MY work. I have the ledger."], ['paulin', "If we run tours, three points entry, we're rich before he wakes."], ['adrien', "Fourteen darts. Not one more, every miss ends up in a bottle."], ['jonah', "And if he dies, what do I do with something that big? ... No reason, just asking."], ['guylain', "A spino! Did you know it fished? It FISHED! Oh I'm so happy."]],
    debut: debutCuvee, radio: { debut: ['pib', "Gently. His head's on the good year."], nuit: ['damien', "Are there pancakes?"], fini: ['paulin', "He's asleep! Sounds like Darth Vader breathing."] },
    fin() { return FINS_CUVEE[CH.cuvee] || FINS_CUVEE.personne; }, apres: [] },
);
CHRONIQUES.push(
  ["The form", "At the harbour, you don't die until you've been stamped. Three people eaten last year still draw their bread ration. Adrien keeps it for them, somewhere cool, next to the cellar."],
  ["Grandma", "Jonah swears his grandma died of old age. He also swears nothing went to waste."],
  ["The bike", "She has already died twice. The third time, Lucas doesn't want to talk about it. Damien keeps the spare exhaust pipe."],
  ["The cellar", "Nobody knows whose it is. PIB has a key, Adrien has a key, Guylain has a crowbar."],
);
