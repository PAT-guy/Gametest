// ================= Le dernier chapitre : Mémé. Quatre fins. Et un port qui se souvient de ce que tu as fait =================
CONTRATS.meme = { nom: 'Mémé', recit: true, risque: 'Mortel', desc: 'Un tyrannosaure de soixante ans, presque aveugle. Il a mangé tous ceux qui portaient ton numéro.', cible: { trex: 1 }, faune: { gallimimus: 3, parasaurolophus: 2, compy: 3 } };
const FINS_MEME = {
  tue: { titre: 'Le banquet', p: 'On a mangé Mémé pendant neuf jours. Dans l\'estomac, Damien a trouvé vingt-trois bagues, un dentier et la montre de Vauquelin. Elle marchait encore. Le port est tranquille. Il s\'ennuie déjà.', t: [['jonah', 'J\'ouvre l\'estomac. Reculez. Non, approchez. Il y a du monde.'], ['adrien', 'Je coche. Numéro quatre. Numéro sept. Numéro neuf, la moitié.'], ['guylain', 'Soixante ans qu\'elle nous mangeait. Et là, c\'est notre tour. Elle est tendre. Bwarhh. Pourquoi je pleure ?'], ['jonah', 'Techniquement, on mange aussi le numéro sept.'], ['pib', 'Il a du corps.']] },
  dort: { titre: 'Le musée', p: 'Mémé vit dans l\'ancien hangar à bateaux. L\'entrée coûte trois points, cinq avec le repas. Le repas, c\'est les visiteurs qui dépassent la ligne jaune. Adrien a déplacé la ligne deux fois.', t: [['vauquelin', 'On ne peut pas garder un monstre au milieu des enfants.'], ['adrien', 'On a compté. Elle coûte moins cher que l\'école, et ils sont plus calmes.'], ['paulin', 'Elle a mangé le guide.'], ['adrien', 'Je note : visite libre.'], ['guylain', 'Elle ronfle ! Venez voir ! Votez bien !']] },
  epargne: { titre: 'La politesse', p: 'Tu l\'as regardée dormir, puis tu es parti. Depuis, une fois par sortie, quand un grand prédateur est sur le point de t\'achever, un cri descend de la colline et tout ce qui a des dents s\'enfuit. Personne au port ne t\'a cru. Sauf Lucas.', t: [['vauquelin', 'Tu étais à douze pas. Et tu n\'as pas tiré.'], ['lucas', '... Elle est vieille. Elle dort. On n\'a tué personne d\'autre pour ça.'], ['adrien', 'Je me retrouve avec un cercueil de trop.'], ['damien', 'On le garde. Il servira. Slurp.'], ['jonah', 'J\'avais déjà fait la sauce.']] },
  nourrie: { titre: 'L\'offrande', p: 'Tu lui as laissé à manger et elle t\'a laissé partir. Depuis, chaque dimanche, le port dépose une carcasse sur la colline. Les semaines où la chasse est mauvaise, on tire au sort. Étrangement, c\'est toujours Vauquelin qui tient le chapeau.', t: [['guylain', 'Tu lui as donné à manger ? Comme à un canard ?'], ['pib', 'C\'est une relation saine. Elle est nourrie, on est vivants. Mon mariage avait moins.'], ['vauquelin', 'Et les semaines sans gibier ?'], ['adrien', 'J\'ai préparé un chapeau et des petits papiers.'], ['paulin', 'Pourquoi il y a mon nom sur tous ?']] },
};
CHAPITRES.push({ titre: 'Mémé', carte: 'canyon', contrat: 'meme', but: 'Trouver Mémé, qui dort au milieu du canyon. L\'abattre, l\'endormir, la nourrir avec un appât posé tout près, ou venir accroupi à dix pas, la regarder, et la laisser vivre.',
  avant: [['adrien', 'J\'ai recoupé les registres. Tous les chasseurs numérotés sont morts au même endroit.'], ['damien', 'Au bar ?'], ['adrien', 'Au canyon. Elle a soixante ans, elle est presque aveugle et elle dort vingt heures par jour. On l\'appelle Mémé.'], ['jonah', 'Elle les mange entiers. C\'est du gâchis, il faut retirer les bottes.'], ['guylain', 'Bwarhh. C\'est la dernière de sa portée. Après elle, y en a plus d\'aussi grands. Jamais.'], ['vauquelin', 'Raison de plus pour ne pas la rater.'], ['lucas', '... Ou pour la rater exprès.']],
  debut() { const u = units.find(u => u.type === 'trex' && u.b); if (!u) return; const q = placeLibre(() => [rnd(-22, 22), rnd(-22, 22)], 3, 500); if (q) { u.x = q[0]; u.z = q[1]; } u.nomme = { n: 0, nom: 'Mémé' }; u.vieux = true; u.sexe = 'f'; u.jeune = false; grandit(u, 1.32); u.hp = u.maxHp *= 1.5; u.b.sx = u.b.gx = u.x; u.b.sz = u.b.gz = u.z; u.b.arr = 0; u.b.dodo = true; u.b.meme = true; etat(u, 'repos', 1e5); CH.meme = u; },
  radio: { debut: ['adrien', 'Le remplaçant est déjà habillé. Il a ta taille. Sans pression.'], prise: ['paulin', 'C\'est fini ? Il y a un silence bizarre, dehors. Même les insectes se taisent.'], nuit: ['jonah', 'Si tu entends ronfler, c\'est elle. Si tu n\'entends plus ronfler, c\'est elle aussi.'], fini: ['guylain', 'Rentre. On a mis la table. On ne sait pas encore pour quoi.'] },
  fin(r) { const j = r.journal.find(j => j.type === 'trex'), k = j ? j.capt ? 'dort' : 'tue' : CH.finMeme || 'epargne', R = recit(); R.meme = k; R.finsMeme = Object.assign(R.finsMeme || {}, { [k]: 1 }); return { titre: FINS_MEME[k].titre, t: FINS_MEME[k].t, p: FINS_MEME[k].p + ' <span class="dim">Fins de Mémé vues : ' + Object.keys(R.finsMeme).length + ' sur 4.</span>' }; }, apres: [] });
CHRONIQUES.push(['Celle qui dort', 'Au port, on dit aux enfants que Mémé mange ceux qui ne finissent pas leur assiette. C\'est faux. Elle mange aussi ceux qui la finissent.']);
const RONFLE = { t: 0 };
function stepMeme(dt) {
  const u = CH.meme, h = CH.h; if (!u || !u.alive || u.capt || CH.rempli) return; const d = hyp(u, h), dort = dormeur(u);
  if (dort && (RONFLE.t -= dt) <= 0) { RONFLE.t = 5.5; voixDe(u, 'menace', 0.45); if (d < 40) floatText(u, 'Rrrrr', '#c8c8cc'); }
  const A = CH.objets && CH.objets.find(o => o.k === 'appat' && Math.hypot(o.x - u.x, o.z - u.z) < 11); if (A && dort && d > 18) { CH.finMeme = 'nourrie'; clotMeme('Elle ouvre un œil, mange, et se rendort. Elle t\'a vu. Pars doucement.'); return; }
  if (dort && d < 11 + u.def.radius && CH.bas && CH.v < 0.15 && Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.35 && !CH.vise) { CH.regard = (CH.regard || 0) + dt; if (CH.regard > 2 && !CH.regardDit) { CH.regardDit = 1; say('Son flanc est couvert de vieilles balles. Aucune n\'est récente. Reste encore, ou vise.', 5); } if (CH.regard > 7) { CH.finMeme = 'epargne'; clotMeme('Tu baisses les yeux le premier. Elle ne s\'est pas réveillée. Rentre au camp.'); } } else CH.regard = Math.max(0, (CH.regard || 0) - dt * 2);
}
function clotMeme(t) { CH.rempli = true; CH.bonus += 600; later(0.2, () => { say(t, 7); snd('renfort'); }); }
const _reagirMeme = reagir; reagir = function (u, src, blesse) { if (u.b && u.b.meme && u.b.st === 'repos' && !blesse && u.b.al < 1.2) return; if (u.b && u.b.meme && u.b.dodo) { u.b.dodo = false; crier(u, 1.6); shake = Math.max(shake, 0.5); say('Mémé est réveillée. Elle n\'est pas du matin.', 4); } return _reagirMeme(u, src, blesse); };
// La dette : une fois par sortie, elle te rend la politesse.
function detteMeme() {
  const h = CH.h; if (CH.detteF || recit().meme !== 'epargne' || !h.alive || h.hp > h.maxHp * 0.25) return; const L = units.filter(u => u.b && u.alive && !u.capt && u.b.cible === h && (u.b.st === 'attaque' || u.b.st === 'charge') && isBig(u) && hyp(u, h) < 16); if (!L.length) return; CH.detteF = true;
  snd('roar', h.x + 40, h.z, 2); shake = Math.max(shake, 0.6); for (const u of units) if (u.b && u.alive && !u.capt && u.b.tmp !== 'fuit' && hyp(u, h) < 40) { u.b.men = h; u.b.cible = null; u.b.mord = 0; u.b.gT = 0; u.b.vu = -99; u.b.renonce = time + 15; etat(u, 'fuite', 9); } say('Un cri descend de la colline. Tout ce qui a des dents s\'enfuit. Mémé te rend la politesse.', 6);
}

// ---- Le port se souvient ----
const MEMOIRE = [ // [condition, qui, réplique]
  [S => (S.nMorts || 0) >= 1, 'adrien', S => `Vous êtes le numéro ${S.nMorts + 1}. Ne vous attachez pas à la chaise.`],
  [S => (S.nMorts || 0) >= 3, 'damien', S => `${S.nMorts} cercueils. Je commence à avoir le coup de main. Tu mesures toujours pareil ? Slurp.`],
  [S => (S.nMorts || 0) >= 5, 'pib', () => 'Je ne retiens plus vos prénoms. J\'appelle tout le monde « le frais ».'],
  [S => (S.nMorts || 0) >= 2, 'gaspard', () => 'La veste a encore un trou. Le même qu\'avant, un peu plus à gauche. C\'est devenu une signature.'],
  [S => (S.nMorts || 0) >= 1, 'jonah', () => 'Le dernier avait un petit goût de peur. Je veux dire, un petit air de peur.'],
  [S => !S.nMorts && S.n >= 6, 'adrien', () => 'Toujours vivant ? Ça désorganise le planning.'],
  [S => (S.troph.gallimimus || 0) >= 12, 'jonah', S => `${S.troph.gallimimus} gallimimus. À ce rythme, l'espèce tient jusqu'à jeudi.`],
  [S => (S.troph.trex || 0) >= 2, 'guylain', S => `${S.troph.trex} T-Rex ! Dans tous les livres, c'est eux qui mangent le monsieur !`],
  [S => (S.troph.raptor || 0) >= 10, 'paulin', () => 'Les raptors ont mis ta tête à prix. J\'ai regardé la prime. J\'ai hésité.'],
  [S => S.carriere >= 12000, 'pib', () => 'Avec ce que tu gagnes, tu pourrais partir d\'ici. Tu pourrais. Il n\'y a pas de bateau.'],
  [S => travaux().infirmerie, 'pib', () => 'L\'infirmerie est ouverte. On a perdu le premier patient. Il était venu pour les toilettes.'],
  [S => travaux().froid, 'adrien', () => 'La chambre froide est pleine. Ne regardez pas l\'étagère du bas. C\'est de la famille.'],
  [() => recit().meme === 'tue', 'guylain', () => 'J\'ai gardé une dent de Mémé. Elle est encore chaude, c\'est bizarre. Bwarhh.'],
  [() => recit().meme === 'dort', 'paulin', () => 'Je fais la visite de Mémé le mardi. On part à douze. On revient.'],
  [() => recit().meme === 'epargne', 'lucas', () => '... Elle a crié, cette nuit. Je crois que c\'était bonjour.'],
  [() => recit().meme === 'nourrie', 'vauquelin', () => 'C\'est dimanche. Tu as ton petit papier ?'],
  [S => Object.keys(cours()).some(t => coursDe(t) <= 0.6), 'jonah', () => 'On mange la même bête depuis des jours. Hier, j\'ai regardé Paulin différemment.'],
];
const _ouvreMemoire = ouvreComptoir; ouvreComptoir = function (k) {
  _ouvreMemoire(k); if (COMPTOIR.neuf || COMPTOIR.scene) return; const S = SAVE.chasse, V = CH.memVu = CH.memVu || {}, L = MEMOIRE.filter(([c, q], i) => q === k && !V[i] && c(S)); if (!L.length) return; const m = pick(L); V[MEMOIRE.indexOf(m)] = 1; COMPTOIR.ligne = [k, m[2](S)]; dessineComptoir();
};

// ---- Quêtes qui se croisent : rendre service à l'un coûte à l'autre ----
const DILEMMES = [
  { a: 'jonah', b: 'adrien', mot: 'Adrien cherche une jambe qui manque à l\'enterrement. Si tu lui dis que je ne l\'ai pas vue, je te donne 250 points. Si tu lui dis la vérité, il te donnera un merci.', oui: ['Couvrir Jonah', 250, 'Bien. Tu restes dîner ? ... Dommage.'], non: ['Le dénoncer à Adrien', 0, 'D\'accord. Je m\'en souviendrai le jour où tu auras faim.'], effetNon: 'Adrien baisse le prix de tes cartouches : gratuites pendant trois sorties.' },
  { a: 'pib', b: 'adrien', mot: 'J\'ai coupé le vin d\'Adrien avec l\'eau du bain de Damien. Il a eu une médaille. Tu gardes ça pour toi, 200 points ?', oui: ['Se taire', 200, 'Le goût de marc, ils ont appelé ça « la minéralité ».'], non: ['Tout dire', 0, 'Traître. Ta prochaine bouteille aura été ouverte. Par ma bouche.'], effetNon: 'Adrien te doit une bouteille de silence : cartouches gratuites pendant trois sorties.' },
  { a: 'vauquelin', b: 'lucas', mot: 'Dis à Lucas que sa chanson a fait pleurer le port. En vrai, on a pleuré parce qu\'elle durait. Trois cents points pour ton tact.', oui: ['Mentir à Lucas', 300, 'Le mensonge est la politesse des survivants.'], non: ['Lui dire la vérité', 0, 'Il a écrit une suite. Onze minutes. C\'est ta faute.'], effetNon: 'Lucas apprécie : sa moto passe gratuitement prendre ton gibier pendant trois sorties.' },
];
function dilemme(k) { const R = recit(), D = DILEMMES.findIndex((d, i) => d.a === k && !(R.dil || {})[i]); return SAVE.chasse.n >= 3 && D >= 0 ? D : -1; }
const _offresCroise = offres; offres = function (k) {
  const L = _offresCroise(k), i = dilemme(k); if (i < 0) return L; const D = DILEMMES[i], R = recit(), fin = (q, mot, scene) => { (R.dil = R.dil || {})[i] = q; save(); COMPTOIR.mot = mot; };
  if (!COMPTOIR.dil) L.unshift(offre('dil', 'Il veut te parler en privé', '', 'Un service, et quelqu\'un à qui il ne plaira pas.', () => { COMPTOIR.dil = 1; COMPTOIR.mot = D.mot; }));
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
