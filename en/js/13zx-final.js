// ================= Le dernier chapitre : Mémé. Quatre fins. Et un port qui se souvient de ce que tu as fait =================
CONTRATS.meme = { nom: "Granny", recit: true, risque: "Deadly", desc: "A sixty-year-old tyrannosaurus, nearly blind. She ate everyone who had your number.", cible: { trex: 1 }, faune: { gallimimus: 3, parasaurolophus: 2, compy: 3 } };
const FINS_MEME = {
  tue: { titre: "The feast", p: "We ate Granny for nine days. In her stomach, Damien found twenty-three rings, a set of dentures and Vauquelin's watch. It was still ticking. The port is at peace. It's already bored.", t: [['jonah', "I'm opening the stomach. Stand back. No, come closer. There's a crowd."], ['adrien', "Ticking them off. Number four. Number seven. Number nine, half."], ['guylain', "Sixty years she's been eating us. Now it's our turn. She's tender. Bwarhh. Why am I crying?"], ['jonah', "Technically, we're eating number seven too."], ['pib', "Full-bodied."]] },
  dort: { titre: "The museum", p: "Granny lives in the old boat shed. Entry is three points, five with the meal. The meal is any visitor who steps over the yellow line. Adrien has moved the line twice.", t: [['vauquelin', "We can't keep a monster in the middle of children."], ['adrien', "We did the maths. She's cheaper than the school, and they're quieter."], ['paulin', "She ate the guide."], ['adrien', "Noted: self-guided tour."], ['guylain', "She's snoring! Come and see! Vote wisely!"]] },
  epargne: { titre: "Good manners", p: "You watched her sleep, then you left. Since then, once per outing, when a big predator is about to finish you, a cry comes down from the hill and everything with teeth runs. Nobody at the port believed you. Except Lucas.", t: [['vauquelin', "You were twelve paces away. And you didn't shoot."], ['lucas', "... She's old. She sleeps. Nobody else got killed over it."], ['adrien', "I'm left with a spare coffin."], ['damien', "Keep it. It'll get used. Slurp."], ['jonah', "I'd already made the sauce."]] },
  nourrie: { titre: "The offering", p: "You left her food and she let you go. Since then, every Sunday, the port leaves a carcass on the hill. In weeks when hunting is bad, we draw lots. Strangely, it's always Vauquelin who holds the hat.", t: [['guylain', "You fed her? Like a duck?"], ['pib', "It's a healthy relationship. She's fed, we're alive. My marriage had less."], ['vauquelin', "And the weeks with no game?"], ['adrien', "I've prepared a hat and some slips of paper."], ['paulin', "Why is my name on all of them?"]] },
};
CHAPITRES.push({ titre: "Granny", carte: 'canyon', contrat: 'meme', but: "Find Granny, asleep in the middle of the canyon. Kill her, put her to sleep, feed her with bait placed right beside her, or come crouching within ten paces, watch her, and let her live.",
  avant: [['adrien', "I cross-checked the records. All the numbered hunters died in the same place."], ['damien', "At the bar?"], ['adrien', "In the canyon. She's sixty, nearly blind, and sleeps twenty hours a day. They call her Granny."], ['jonah', "She eats them whole. What a waste, you have to take the boots off."], ['guylain', "Bwarhh. She's the last of her litter. After her, there won't be any that big. Ever."], ['vauquelin', "All the more reason not to miss her."], ['lucas', "... Or to miss her on purpose."]],
  debut() { const u = units.find(u => u.type === 'trex' && u.b); if (!u) return; const q = placeLibre(() => [rnd(-22, 22), rnd(-22, 22)], 3, 500); if (q) { u.x = q[0]; u.z = q[1]; } u.nomme = { n: 0, nom: "Granny" }; u.vieux = true; u.sexe = 'f'; u.jeune = false; grandit(u, 1.32); u.hp = u.maxHp *= 1.5; u.b.sx = u.b.gx = u.x; u.b.sz = u.b.gz = u.z; u.b.arr = 0; u.b.dodo = true; u.b.meme = true; etat(u, 'repos', 1e5); CH.meme = u; },
  radio: { debut: ['adrien', "The replacement is already dressed. He's your size. No pressure."], prise: ['paulin', "Is it over? There's a strange silence out there. Even the insects have shut up."], nuit: ['jonah', "If you hear snoring, that's her. If you stop hearing snoring, that's her too."], fini: ['guylain', "Come home. We've laid the table. We don't know what for yet."] },
  fin(r) { const j = r.journal.find(j => j.type === 'trex'), k = j ? j.capt ? 'dort' : 'tue' : CH.finMeme || 'epargne', R = recit(); R.meme = k; R.finsMeme = Object.assign(R.finsMeme || {}, { [k]: 1 }); return { titre: FINS_MEME[k].titre, t: FINS_MEME[k].t, p: FINS_MEME[k].p + " <span class=\"dim\">Granny endings seen: " + Object.keys(R.finsMeme).length + " of 4.</span>" }; }, apres: [] });
CHRONIQUES.push(["The one who sleeps", "At the port, children are told that Granny eats those who don't finish their plate. It's not true. She also eats those who do."]);
const RONFLE = { t: 0 };
function stepMeme(dt) {
  const u = CH.meme, h = CH.h; if (!u || !u.alive || u.capt || CH.rempli) return; const d = hyp(u, h), dort = dormeur(u);
  if (dort && (RONFLE.t -= dt) <= 0) { RONFLE.t = 5.5; voixDe(u, 'menace', 0.45); if (d < 40) floatText(u, 'Rrrrr', '#c8c8cc'); }
  const A = CH.objets && CH.objets.find(o => o.k === 'appat' && Math.hypot(o.x - u.x, o.z - u.z) < 11); if (A && dort && d > 18) { CH.finMeme = 'nourrie'; clotMeme("She opens one eye, eats, and goes back to sleep. She saw you. Leave quietly."); return; }
  if (dort && d < 11 + u.def.radius && CH.bas && CH.v < 0.15 && Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.35 && !CH.vise) { CH.regard = (CH.regard || 0) + dt; if (CH.regard > 2 && !CH.regardDit) { CH.regardDit = 1; say("Her flank is covered in old bullets. None of them recent. Stay a little longer, or aim.", 5); } if (CH.regard > 7) { CH.finMeme = 'epargne'; clotMeme("You look down first. She didn't wake up. Go back to camp."); } } else CH.regard = Math.max(0, (CH.regard || 0) - dt * 2);
}
function clotMeme(t) { CH.rempli = true; CH.bonus += 600; later(0.2, () => { say(t, 7); snd('renfort'); }); }
const _reagirMeme = reagir; reagir = function (u, src, blesse) { if (u.b && u.b.meme && u.b.st === 'repos' && !blesse && u.b.al < 1.2) return; if (u.b && u.b.meme && u.b.dodo) { u.b.dodo = false; crier(u, 1.6); shake = Math.max(shake, 0.5); say("Granny is awake. She's not a morning person.", 4); } return _reagirMeme(u, src, blesse); };
// La dette : une fois par sortie, elle te rend la politesse.
function detteMeme() {
  const h = CH.h; if (CH.detteF || recit().meme !== 'epargne' || !h.alive || h.hp > h.maxHp * 0.25) return; const L = units.filter(u => u.b && u.alive && !u.capt && u.b.cible === h && (u.b.st === 'attaque' || u.b.st === 'charge') && isBig(u) && hyp(u, h) < 16); if (!L.length) return; CH.detteF = true;
  snd('roar', h.x + 40, h.z, 2); shake = Math.max(shake, 0.6); for (const u of units) if (u.b && u.alive && !u.capt && u.b.tmp !== 'fuit' && hyp(u, h) < 40) { u.b.men = h; u.b.cible = null; u.b.mord = 0; u.b.gT = 0; u.b.vu = -99; u.b.renonce = time + 15; etat(u, 'fuite', 9); } say("A cry comes down from the hill. Everything with teeth runs. Granny is returning the favour.", 6);
}

// ---- Le port se souvient ----
const MEMOIRE = [ // [condition, qui, réplique]
  [S => (S.nMorts || 0) >= 1, 'adrien', S => `You're number ${S.nMorts + 1}. Don't get attached to the chair.`],
  [S => (S.nMorts || 0) >= 3, 'damien', S => `${S.nMorts} coffins. I'm getting the hang of it. Still the same height? Slurp.`],
  [S => (S.nMorts || 0) >= 5, 'pib', () => "I don't bother with your names any more. I call everyone \"the fresh one\"."],
  [S => (S.nMorts || 0) >= 2, 'gaspard', () => "The jacket has another hole. Same as before, a bit further left. It's become a signature."],
  [S => (S.nMorts || 0) >= 1, 'jonah', () => "The last one had a hint of fear. I mean, a look of fear."],
  [S => !S.nMorts && S.n >= 6, 'adrien', () => "Still alive? It's messing up the schedule."],
  [S => (S.troph.gallimimus || 0) >= 12, 'jonah', S => `${S.troph.gallimimus} gallimimus. At this rate, the species will last until Thursday.`],
  [S => (S.troph.trex || 0) >= 2, 'guylain', S => `${S.troph.trex} T-Rexes! In all the books, they're the ones who eat the gentleman!`],
  [S => (S.troph.raptor || 0) >= 10, 'paulin', () => "The raptors put a price on your head. I looked at the bounty. I hesitated."],
  [S => S.carriere >= 12000, 'pib', () => "With what you earn, you could leave this place. You could. There's no boat."],
  [S => travaux().infirmerie, 'pib', () => "The infirmary is open. We lost the first patient. He'd come to use the toilet."],
  [S => travaux().froid, 'adrien', () => "The cold room is full. Don't look at the bottom shelf. It's family."],
  [() => recit().meme === 'tue', 'guylain', () => "I kept one of Granny's teeth. It's still warm, which is odd. Bwarhh."],
  [() => recit().meme === 'dort', 'paulin', () => "I do the Granny tour on Tuesdays. Twelve of us set out. We come back."],
  [() => recit().meme === 'epargne', 'lucas', () => "... She cried out last night. I think it was hello."],
  [() => recit().meme === 'nourrie', 'vauquelin', () => "It's Sunday. Have you got your slip of paper?"],
  [S => Object.keys(cours()).some(t => coursDe(t) <= 0.6), 'jonah', () => "We've been eating the same animal for days. Yesterday I looked at Paulin differently."],
];
const _ouvreMemoire = ouvreComptoir; ouvreComptoir = function (k) {
  _ouvreMemoire(k); if (COMPTOIR.neuf || COMPTOIR.scene) return; const S = SAVE.chasse, V = CH.memVu = CH.memVu || {}, L = MEMOIRE.filter(([c, q], i) => q === k && !V[i] && c(S)); if (!L.length) return; const m = pick(L); V[MEMOIRE.indexOf(m)] = 1; COMPTOIR.ligne = [k, m[2](S)]; dessineComptoir();
};

// ---- Quêtes qui se croisent : rendre service à l'un coûte à l'autre ----
const DILEMMES = [
  { a: 'jonah', b: 'adrien', mot: "Adrien is looking for a leg missing from the funeral. If you tell him I haven't seen it, I'll give you 250 points. If you tell him the truth, he'll give you a thank you.", oui: ["Cover for Jonah", 250, "Good. Staying for dinner? ... Shame."], non: ["Report him to Adrien", 0, "All right. I'll remember that the day you're hungry."], effetNon: "Adrien lowers the price of your cartridges: free for three outings." },
  { a: 'pib', b: 'adrien', mot: "I cut Adrien's wine with Damien's bathwater. It won a medal. Keep it to yourself, 200 points?", oui: ["Keep quiet", 200, "The taste of coffee grounds, they called it \"minerality\"."], non: ["Tell all", 0, "Traitor. Your next bottle will have been opened. By my mouth."], effetNon: "Adrien owes you a hush bottle: free cartridges for three outings." },
  { a: 'vauquelin', b: 'lucas', mot: "Tell Lucas his song made the port cry. In truth, we cried because it kept going. Three hundred points for your tact.", oui: ["Lie to Lucas", 300, "Lying is the good manners of survivors."], non: ["Tell him the truth", 0, "He wrote a sequel. Eleven minutes. That's on you."], effetNon: "Lucas appreciates it: his motorbike collects your game for free for three outings." },
];
function dilemme(k) { const R = recit(), D = DILEMMES.findIndex((d, i) => d.a === k && !(R.dil || {})[i]); return SAVE.chasse.n >= 3 && D >= 0 ? D : -1; }
const _offresCroise = offres; offres = function (k) {
  const L = _offresCroise(k), i = dilemme(k); if (i < 0) return L; const D = DILEMMES[i], R = recit(), fin = (q, mot, scene) => { (R.dil = R.dil || {})[i] = q; save(); COMPTOIR.mot = mot; };
  if (!COMPTOIR.dil) L.unshift(offre('dil', "He wants a word in private", '', "A favour, and someone who won't like it.", () => { COMPTOIR.dil = 1; COMPTOIR.mot = D.mot; }));
  else L.unshift(offre('dilO', D.oui[0], '+' + D.oui[1] + ' points', '', () => { armu().pts += D.oui[1]; snd('renfort'); fin(1, D.oui[2]); COMPTOIR.dil = 0; }, true, 'go'), offre('dilN', D.non[0], '', D.effetNon, () => { if (D.b === 'lucas') R.motoG = 3; else R.ballesG = 3; fin(2, D.non[2]); COMPTOIR.dil = 0; })); return L;
};
const _fermeDil = fermeComptoir; fermeComptoir = function () { COMPTOIR.dil = 0; _fermeDil(); };

// ---- La nuit, tout le monde quitte son étal et se serre autour du feu ----
const PLACE_NUIT = ['damien', 'jonah', 'paulin', 'lucas', 'pib', 'adrien', 'gaspard', 'guylain'];
const feuCamp = () => [CH.camp.x, CH.camp.z];
function stepSoir(dt) {
  if (!CH.gens || !CH.solides || !CH.cycle) return; const h = heure(), nuit = h > 20.5 || h < 5.5; const [fx, fz] = feuCamp();
  for (const g of CH.gens) { if (!g.place || g.absent || CH.ami && CH.ami.g === g && CH.ami.parti) continue; if (!g.jour) g.jour = { x: g.x, z: g.z, b: g.base }; if (!nuit && !g.soir) continue; if (Math.hypot(CH.h.x - g.x, CH.h.z - g.z) < 2.6) continue;
    const i = PLACE_NUIT.indexOf(g.k), a = i / 8 * 6.283, but = nuit ? { x: fx + Math.sin(a) * 3.4, z: fz + Math.cos(a) * 3.4 } : g.jour; const S = g.soir = g.soir || { g, an: {} }, d = Math.hypot(but.x - g.x, but.z - g.z);
    if (d > 0.5) { if (hyp(g, CH.h) > 60) { g.x = but.x; g.z = but.z; } marcheAmi(S, but.x, but.z, 1.4, dt); g.base = g.m.rotation.y; } else if (nuit) { g.base = Math.atan2(fx - g.x, fz - g.z); g.m.rotation.z = (g.k === 'pib' || g.k === 'adrien') ? Math.sin(time * 0.9 + i) * 0.05 : 0; } else { g.x = g.jour.x; g.z = g.jour.z; g.base = g.jour.b; g.m.position.set(g.x, floorY(g.x, g.z), g.z); g.m.rotation.z = 0; g.soir = null; } }
}
const _pasFinal = stepChasse; stepChasse = function (dt, I) { const r = _pasFinal(dt, I); if (CH && CH.h && !SIM && !r) { stepMeme(dt); detteMeme(); stepSoir(dt); } return r; };
