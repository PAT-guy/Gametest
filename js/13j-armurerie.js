// ================= Armurerie : calibres, munitions, optique, canon, crosse, apparence =================
// Chaque option multiplie (x), ajoute (a) ou fixe (s) des valeurs de l'arme de base (ARMES).
// Les calibres sont libres. Le reste s'achète chez Damien, avec les points gagnés à la chasse.
const PISTOLETS = ['pistolet', 'p45', 'magnum'], TOUTES = ['pistolet', 'p45', 'magnum', 'howdah', 'fusil', 'lunette', 'pompe', 'aiguille', 'levier', 'revolver', 'arbalete', 'ar', 'ak', 'express'], BALLES = ['pistolet', 'p45', 'magnum', 'howdah', 'fusil', 'lunette', 'levier', 'revolver', 'ar', 'ak', 'express'], CANONS = TOUTES.filter(k => k !== 'arbalete');
const ARMURERIE = {
  cal: { nom: 'Calibre', L: {
    c243: { nom: '.243', pour: ['fusil'], d: '6,2 mm, environ 2 700 joules. Une cartouche à chevreuil : presque pas de recul, beaucoup de munitions. Contre un grand os, elle s\'arrête.', x: { dmg: 0.78, pen: 0.8, recul: 0.55, bruit: 0.85, res: 1.45, cd: 0.85 } },
    c308: { nom: '.308', pour: ['fusil'], d: '7,8 mm, environ 3 500 joules. Le calibre à tout faire, celui de départ.' },
    c375: { nom: '.375 H&H Magnum', pour: ['fusil'], d: '9,5 mm, environ 5 800 joules. Né en 1912 pour le gros gibier d\'Afrique. Atteint le cœur d\'un tricératops de côté.', x: { dmg: 1.35, pen: 1.35, recul: 1.6, bruit: 1.15, res: 0.65, cd: 1.15 }, s: { mag: 4 } },
    c458: { nom: '.458 Magnum', pour: ['fusil'], d: '11,6 mm, environ 6 500 joules. Fait pour arrêter un éléphant de près. Deux coups manqués et ton épaule demande l\'asile.', x: { dmg: 1.7, pen: 1.55, recul: 2.3, bruit: 1.25, res: 0.64, cd: 1.35, vise: 2 }, s: { mag: 3 } },
    c300: { nom: '.300 Magnum', pour: ['lunette'], d: '7,8 mm, environ 4 800 joules. Rapide et tendu, recul supportable, plus de cartouches.', x: { dmg: 0.75, pen: 0.8, recul: 0.7, bruit: 0.92, res: 1.45, cd: 0.85 }, s: { mag: 4 } },
    c338: { nom: '.338 Lapua Magnum', pour: ['lunette'], d: '8,6 mm, environ 6 500 joules. Conçu pour le tir à longue distance. Celui de départ.' },
    c460: { nom: '.460 Weatherby Magnum', pour: ['lunette'], d: '11,6 mm, environ 10 500 joules. L\'une des plus puissantes cartouches de chasse du commerce.', x: { dmg: 1.35, pen: 1.2, recul: 1.6, bruit: 1.15, res: 0.7, cd: 1.25 }, s: { mag: 2 } },
    c50: { nom: '.50 BMG', pour: ['lunette'], d: '12,7 mm, environ 17 000 joules. Une cartouche antimatériel. Un seul coup, toute la vallée l\'entend, et l\'arme pèse le poids d\'un oviraptor.', x: { dmg: 1.7, pen: 1.5, recul: 2.1, bruit: 1.45, res: 0.5, cd: 1.3, rec: 1.25, poids: 0.85 }, s: { mag: 1 } },
    c20: { nom: 'Calibre 20', pour: ['pompe'], d: '15,6 mm. En fusil lisse, plus le numéro est petit, plus le canon est gros. Léger et rapide.', x: { dmg: 0.82, recul: 0.65, bruit: 0.88, res: 1.35, cd: 0.8, poids: 1.05 }, s: { mag: 7 } },
    c12: { nom: 'Calibre 12', pour: ['pompe'], d: '18,5 mm. Le standard mondial, celui de départ.' },
    c10: { nom: 'Calibre 10 Magnum', pour: ['pompe'], d: '19,7 mm. Une porte de grange portative.', x: { dmg: 1.3, pen: 1.2, recul: 1.7, bruit: 1.15, res: 0.6, cd: 1.25, poids: 0.95 }, s: { mag: 4 } },
    c3030: { nom: '.30-30', pour: ['levier'], d: '7,8 mm, environ 2 600 joules. La cartouche des carabines à levier depuis 1895. Douce, et il y en a partout.', x: { dmg: 0.8, pen: 0.85, recul: 0.65, bruit: 0.9, res: 1.4, cd: 0.88 } },
    c4570: { nom: '.45-70 Government', pour: ['levier'], d: '11,6 mm, environ 3 000 à 4 000 joules selon la charge. Une grosse balle lente, née en 1873. Celle de départ.' },
    c450m: { nom: '.450 Marlin', pour: ['levier'], d: '11,6 mm, environ 4 700 joules. La même idée, en plus pressée.', x: { dmg: 1.25, pen: 1.25, recul: 1.6, bruit: 1.12, res: 0.7, cd: 1.18 }, s: { mag: 5 } },
    c9: { nom: '9 × 19 mm', pour: ['pistolet'], d: '9 mm, environ 500 joules. La cartouche de pistolet la plus répandue au monde.' },
    c45: { nom: '.45 ACP', pour: ['p45'], d: '11,5 mm, environ 500 à 600 joules. Grosse, lente, sans façons.' },
    c50ae: { nom: '.50 AE', pour: ['magnum'], d: '12,7 mm, environ 2 000 joules. Une cartouche de carabine courte qui a trouvé une poignée.' },
    h577: { nom: '.577 Howdah', pour: ['howdah'], d: '14,9 mm, poudre noire. Lente et très lourde : faite pour arrêter à bout portant.' },
    c357: { nom: '.357 Magnum', pour: ['revolver'], d: '9,1 mm, environ 800 joules. Contre un raptor, passe encore. Contre un T. rex, c\'est une façon de l\'appeler.', x: { dmg: 0.72, pen: 0.75, recul: 0.5, bruit: 0.88, res: 1.4, cd: 0.8 }, s: { mag: 7 } },
    c44: { nom: '.44 Magnum', pour: ['revolver'], d: '10,9 mm, environ 1 500 joules. Celui de départ.' },
    c500: { nom: '.500 S&W Magnum', pour: ['revolver'], d: '12,7 mm, environ 3 500 joules. Le poignet y va de sa participation.', x: { dmg: 1.6, pen: 1.55, recul: 2.1, bruit: 1.25, res: 0.55, cd: 1.5, poids: 0.96 }, s: { mag: 5 } },
    a60: { nom: 'Arc de 60 kg', pour: ['arbalete'], d: 'Se tend vite et sans grimacer. Le carreau part moins fort.', x: { dmg: 0.8, pen: 0.8, rec: 0.72, vise: 1.15, portee: 0.85, res: 1.2 } },
    a80: { nom: 'Arc de 80 kg', pour: ['arbalete'], d: 'Un carreau à cent mètres par seconde, environ 130 joules. C\'est peu : une lame tue en coupant, pas en cognant. Celui de départ.' },
    a100: { nom: 'Arc de 100 kg', pour: ['arbalete'], d: 'Il faut les deux pieds et un gros mot pour l\'armer.', x: { dmg: 1.25, pen: 1.3, rec: 1.4, vise: 0.85, portee: 1.15, bruit: 1.3, res: 0.85 } },
    c556: { nom: '5,56 × 45 mm', pour: ['ar'], d: '5,7 mm, environ 1 800 joules. Une balle légère et très rapide. Celui de départ.' },
    c300b: { nom: '.300 Blackout', pour: ['ar'], d: '7,8 mm, environ 1 800 joules. Faite pour les canons courts et les silencieux.', x: { dmg: 1.1, bruit: 0.75, vise: 1.4, res: 0.85 } },
    c308a: { nom: '.308', pour: ['ar'], d: '7,8 mm, environ 3 500 joules. Le même dessin en plus gros : moins de coups, et l\'épaule est au courant.', x: { dmg: 1.75, pen: 1.7, recul: 2.4, bruit: 1.15, res: 0.6, cd: 1.7, poids: 0.95 }, s: { mag: 10 } },
    c545: { nom: '5,45 × 39 mm', pour: ['ak'], d: '5,6 mm, environ 1 400 joules. Le calibre de la version de 1974 : la rafale reste groupée.', x: { dmg: 0.85, pen: 0.85, recul: 0.6, vise: 0.7, disp: 0.85, res: 1.15 } },
    c762: { nom: '7,62 × 39 mm', pour: ['ak'], d: '7,9 mm, environ 2 100 joules. Le calibre d\'origine, celui de départ.' },
    n470: { nom: '.470 Nitro Express', pour: ['express'], d: '12 mm, environ 7 000 joules. Un classique des doubles africains depuis 1907. Celui de départ.' },
    n577: { nom: '.577 Nitro Express', pour: ['express'], d: '14,9 mm, environ 9 500 joules. Pour ceux qui trouvent l\'éléphant trop vif.', x: { dmg: 1.25, pen: 1.15, recul: 1.4, bruit: 1.1, res: 0.75, cd: 1.3 } },
    n600: { nom: '.600 Nitro Express', pour: ['express'], d: '15,7 mm, environ 10 000 joules, une balle de 58 grammes. L\'arme tue devant, et corrige derrière.', x: { dmg: 1.5, pen: 1.25, recul: 1.8, bruit: 1.2, res: 0.5, cd: 1.6, poids: 0.88 } },
    c11: { nom: '11 mm', pour: ['aiguille'], d: 'Petite seringue : moins de sédatif, mais tir plus rapide et sacoche pleine.', x: { dose: 0.75, res: 1.4, cd: 0.75, bruit: 0.8 } },
    c13: { nom: '13 mm', pour: ['aiguille'], d: 'La seringue vétérinaire courante, celle de départ.' },
  } },
  mun: { nom: 'Munition', L: {
    demi: { nom: 'Demi-blindée', pour: BALLES, d: 'Compromis entre dégâts et pénétration.' },
    expa: { nom: 'Expansive', pour: BALLES, prix: 400, d: 'S\'ouvre en champignon : grosse hémorragie, mais elle s\'écrase sur l\'os et pénètre peu.', x: { dmg: 1.2, pen: 0.6, sang: 1.35 }, s: { perce: false, os: 0.5 } },
    blin: { nom: 'Blindée', pour: BALLES, prix: 500, d: 'Ne se déforme pas : traverse cuirasse, dôme et collerette. Elle ressort aussi de l\'animal, donc il saigne moins.', x: { dmg: 0.85, pen: 1.7, sang: 0.7 }, s: { perce: true } },
    chev: { nom: 'Chevrotine', pour: ['pompe'], d: 'Huit gros plombs. Reine à dix pas.' },
    petit: { nom: 'Petit plomb', pour: ['pompe'], prix: 300, d: 'Seize plombs serrés comme une averse. Parfait sur compys et raptors, ridicule sur un tricératops.', x: { dmg: 0.6, pen: 0.5, disp: 1.25, vise: 1.25, portee: 0.85 }, s: { plombs: 16 } },
    slug: { nom: 'Balle unique', pour: ['pompe'], prix: 500, d: 'Un seul gros lingot de plomb. Porte à cinquante mètres et cherche le cœur.', x: { dmg: 5.4, pen: 2.4, disp: 0.6, vise: 0.12, portee: 1.9 }, s: { plombs: 1 } },
    lames: { nom: 'Lames fixes', pour: ['arbalete'], d: 'Trois lames larges : la plaie ne se referme pas.' },
    perce: { nom: 'Pointe de bodkin', pour: ['arbalete'], prix: 400, d: 'Une pointe pleine, comme contre les armures. Elle traverse la cuirasse, mais fait peu saigner.', x: { pen: 1.8, sang: 0.55, dmg: 0.9 }, s: { perce: true } },
    seda: { nom: 'Dose normale', pour: ['aiguille'], d: 'Le mélange de Jonah, sans surprise.' },
    fort: { nom: 'Dose forte', pour: ['aiguille'], prix: 500, d: 'Moitié plus de sédatif, moitié moins de fléchettes.', x: { dose: 1.5, res: 0.5 } },
  } },
  opt: { nom: 'Optique', L: {
    mire: { nom: 'Mire simple', pour: ['fusil', 'pompe', 'aiguille', 'levier', 'revolver', 'arbalete', 'ar', 'ak', 'express', ...PISTOLETS, 'howdah'], d: 'Deux crans, un guidon, tes yeux.' },
    x2: { nom: 'Lunette × 2,5', pour: ['fusil', 'aiguille', 'levier', 'arbalete', 'ar', 'ak'], prix: 500, d: 'Grossit deux fois et demie. On garde un bon champ de vision, on tire mal sans viser.', x: { disp: 1.3, vise: 0.6 }, s: { zoom: 28, lunette: true } },
    x4: { nom: 'Lunette × 4', pour: ['fusil', 'aiguille', 'ar'], prix: 800, d: 'La lunette de chasse classique. Une bête qui charge n\'y rentre plus.', x: { disp: 1.6, vise: 0.35 }, s: { zoom: 18, lunette: true } },
    point: { nom: 'Point rouge', pour: ['pompe', 'levier', 'revolver', 'ar', 'ak', 'express', ...PISTOLETS], prix: 400, d: 'Un point lumineux, sans grossissement. On vise plus juste, les deux yeux ouverts.', x: { vise: 0.8, disp: 0.85 } },
    x6: { nom: 'Lunette × 6', pour: ['lunette'], d: 'Celle de départ.' },
    x4l: { nom: 'Lunette × 4', pour: ['lunette'], prix: 300, d: 'Champ plus large, plus facile de suivre une bête qui fuit.', x: { disp: 0.85 }, s: { zoom: 18 } },
    x10: { nom: 'Lunette × 10', pour: ['lunette'], prix: 800, d: 'Tu comptes ses écailles. Tu ne vois rien d\'autre, y compris ce qui arrive derrière.', x: { disp: 1.2 }, s: { zoom: 8 } },
  } },
  can: { nom: 'Canon', L: {
    std: { nom: 'Standard', pour: TOUTES, d: 'La longueur d\'usine.' },
    court: { nom: 'Court', pour: CANONS, prix: 400, d: 'Maniable, bon sans viser, plus bruyant et un peu moins puissant.', x: { len: 0.8, disp: 0.7, vise: 1.4, dmg: 0.93, bruit: 1.1, poids: 1.06, portee: 0.85 }, a: { vise: 0.0015 } },
    long: { nom: 'Long', pour: CANONS, prix: 400, d: 'Précis et un peu plus puissant, mais encombrant et peu sûr sans viser.', x: { len: 1.18, disp: 1.3, vise: 0.5, dmg: 1.06, poids: 0.95, portee: 1.2 } },
  } },
  sil: { nom: 'Bouche', L: {
    nu: { nom: 'Rien', pour: TOUTES, d: 'Le canon nu.' },
    sil: { nom: 'Silencieux', pour: ['pistolet', 'p45', 'fusil', 'lunette', 'pompe', 'levier', 'ar', 'ak'], prix: 900, d: 'Porte moitié moins loin. Pas muet pour autant : la balle supersonique claque toujours.', x: { bruit: 0.5, dmg: 0.9, len: 1.14 }, s: { sil: true } },
    frein: { nom: 'Frein de bouche', pour: ['fusil', 'lunette', 'pompe', 'levier', 'revolver', 'ar', 'ak', 'magnum'], prix: 500, d: 'Renvoie les gaz sur les côtés : recul presque divisé par deux, bruit bien pire.', x: { recul: 0.55, bruit: 1.25, len: 1.04 }, s: { frein: true } },
  } },
  cro: { nom: 'Crosse', L: {
    bois: { nom: 'Bois', pour: TOUTES, d: 'Solide, neutre, un peu humide si Damien l\'a touchée.' },
    amorti: { nom: 'Amortie', pour: TOUTES.filter(k => !ARMES[k].poing), prix: 400, d: 'Talon en caoutchouc. Un tiers de recul en moins, un peu plus lourde.', x: { recul: 0.66, poids: 0.96 } },
    legere: { nom: 'Squelette', pour: TOUTES.filter(k => !ARMES[k].poing), prix: 400, d: 'Évidée : on marche et recharge plus vite, mais elle cogne.', x: { recul: 1.3, poids: 1.06, rec: 0.85 } },
  } },
};
const APPARENCE = {
  bois: ['Bois', { noyer: ['Noyer', 0x8a5a3a], chene: ['Chêne', 0xb8814e], ebene: ['Ébène', 0x3b2a22], acajou: ['Acajou', 0x8e3a25], olive: ['Peint olive', 0x3e6b2f], sable: ['Peint sable', 0xe0b07a], bleu: ['Bleu marin', 0x3b6d8f] }],
  metal: ['Métal', { acier: ['Acier', 0x6e6e78], bronze: ['Bronzé', 0x23262f], chrome: ['Chromé', 0xc8c8cc], laiton: ['Laiton', 0xc89a3a] }],
  grav: ['Gravure', { rien: ['Aucune', 0], or: ['Filets d\'or', 0xf2c14e, 300], argent: ['Filets d\'argent', 0xf4e8c1, 200] }],
  brel: ['Breloque', { rien: ['Aucune', 0], dent: ['Dent de raptor', 0xfbf3d9, 150], bouchon: ['Bouchon de Guylain', 0xb8814e, 150], plume: ['Plume bleue', 0x3b6d8f, 150] }],
};
const DIT_DAMIEN = { cal: 'Plus c\'est gros, plus ça tape. Dans les deux sens. Slurp.', mun: 'Celles du fond sont sèches. Celles du dessus, c\'est moi.', opt: 'J\'ai nettoyé la lentille avec la langue. On y voit presque.', can: 'Je coupe droit. Enfin, je coupe.', sil: 'Un silencieux. Pour les gens qui ont des voisins.', cro: 'Taillée au genou. Le mien, il s\'en remet.', app: 'Joli, ça tue pas plus. Mais tu meurs mieux habillé.' };

const armu = () => { const S = SAVE.chasse; if (!S.armu) S.armu = { pts: Object.values(S.rec).reduce((a, b) => a + b, 0), a: {}, cfg: {} }; return S.armu; }; // les records déjà faits donnent un premier solde
const optsDe = (id, cat) => Object.entries(ARMURERIE[cat].L).filter(([, o]) => o.pour.includes(id));
const parDefaut = (id, cat) => (optsDe(id, cat).find(([, o]) => !o.x && !o.s) || optsDe(id, cat)[0])[0];
const cfgDe = id => { const A = armu(); return A.cfg[id] || (A.cfg[id] = {}); };
const possede = (cat, k) => { const o = ARMURERIE[cat] ? ARMURERIE[cat].L[k].prix : APPARENCE[cat][1][k][2]; return !o || !!armu().a[cat + '_' + k]; };
const choix = (id, cat, c) => ARMURERIE[cat].L[c[cat]] && ARMURERIE[cat].L[c[cat]].pour.includes(id) ? c[cat] : parDefaut(id, cat);
let essaiArme = null; // { cat, k } : option regardée mais pas encore achetée
function armeDe(id, cfg) {
  const c = cfg || cfgDe(id), A = Object.assign({ poids: 1, sang: 1, os: 1 }, ARMES[id]), ad = [];
  for (const cat in ARMURERIE) { const o = ARMURERIE[cat].L[choix(id, cat, c)]; for (const k in o.x || {}) if (A[k] !== undefined) A[k] *= o.x[k]; if (o.a) ad.push(o.a); Object.assign(A, o.s || {}); }
  for (const a of ad) for (const k in a) A[k] += a[k];
  A.res = Math.max(A.mag, Math.round(A.res)); A.calNom = ARMURERIE.cal.L[choix(id, 'cal', c)].nom;
  const ap = k => (APPARENCE[k][1][c[k]] || Object.values(APPARENCE[k][1])[0])[1]; A.look = { bois: ap('bois'), metal: ap('metal'), grav: ap('grav'), brel: ap('brel'), brelK: c.brel || 'rien', creux: choix(id, 'cro', c) === 'legere', talon: choix(id, 'cro', c) === 'amorti', point: choix(id, 'opt', c) === 'point' }; return A;
}
const vitrine = () => ARMES[REG.vitrine] ? REG.vitrine : REG.arme;
function equipeArme(k) { if (!armeAMoi(k)) return; if (ARMES[k].poing) REG.poing = k; else REG.arme = k; }
const cfgVue = id => { const c = Object.assign({}, cfgDe(id)); if (essaiArme) c[essaiArme.cat] = essaiArme.k; return c; };

// ---- L'écran ----
let volet = 'cal';
const JAUGES = [ // nom, valeur entre 0 et 1, valeur comparée, vrai si plus haut est mieux
  ['Puissance', A => A.dose ? A.dose / 1.5 : A.dmg * (A.plombs || 1) / 17, A => A.dose || A.dmg * (A.plombs || 1), true], ['Pénétration', A => A.pen / 5, A => A.pen, true],
  ['Précision en visant', A => 1 - Math.log(Math.max(A.vise, 0.0004) / 0.0004) / Math.log(110), A => 1 / Math.max(A.vise, 0.0004), true], ['Cartouches', A => (A.res + A.mag) / 48, A => A.res + A.mag, true],
  ['Recul', A => A.recul / 0.14, A => A.recul, false], ['Bruit', A => A.bruit / 95, A => A.bruit, false], ['Vitesse de marche', A => (A.poids - 0.7) / 0.5, A => A.poids, true],
];
function jauges(id, A) {
  const B = armeDe(id, {}); return '<div class="jauges">' + JAUGES.map(([n, f, v, plus]) => { const r = v(A) / v(B), e = r > 1.02 || r < 0.98, bien = r > 1 === plus, m = n.startsWith('Préc') ? r > 1 ? 'meilleure' : 'moins bonne' : (r > 1 ? '+' : '−') + Math.abs(Math.round((r - 1) * 100)) + ' %';
    return `<div><span>${n}</span><i><u class="${e ? bien ? 'bon' : 'mal' : ''}" style="width:${Math.round(clamp(f(A), 0.03, 1) * 100)}%"></u></i><small class="${e ? bien ? 'bon' : 'mal' : 'dim'}">${e ? m : 'de base'}</small></div>`; }).join('') + '</div>';
}
const pastille = c => `<svg class="cairn" viewBox="0 0 16 16" aria-hidden="true"><path fill="#${(c || 0x59608a).toString(16).padStart(6, '0')}" d="${c ? 'M2 2h12v12H2z' : 'M2 7h12v2H2z'}"/></svg>`;
const etiquette = (cat, k, prix) => possede(cat, k) ? ['', ''] : [prix + ' points', 'or'];
function trieArmes(id) { // trois tas : les tiennes, celles que tu peux acheter, celles que ton rang interdit
  const T = Object.keys(ARMES).map(k => [k, armeAMoi(k) ? 0 : verrouArme(k) ? 2 : 1]), c = n => cartes('arme', T.filter(t => t[1] === n).map(([k]) => { const a = ARMES[k]; return [k, a.nom, n === 0 ? a.role : n === 1 ? a.prix + ' points' : 'Rang ' + RANGS[rangArme(k)][0].toLowerCase(), imgArme(k), n ? 'or' : '']; }), id), N = n => T.filter(t => t[1] === n).length;
  return `<h3>Tes armes</h3>${c(0)}${N(1) ? pli('À acheter : ' + N(1), c(1), true) : ''}${N(2) ? pli('Rang trop bas : ' + N(2), c(2), T.find(t => t[0] === id)[1] === 2) : ''}`;
}
function ongletArmes() {
  const id = vitrine(), c = cfgVue(id), A = armeDe(id, c), S = armu(), e = essaiArme && !possede(essaiArme.cat, essaiArme.k) ? essaiArme : null;
  const vis = Object.keys(ARMURERIE).filter(k => optsDe(id, k).length > 1).concat('app'); if (!vis.includes(volet)) volet = 'cal';
  const prix = e && (ARMURERIE[e.cat] ? ARMURERIE[e.cat].L[e.k].prix : APPARENCE[e.cat][1][e.k][2]), nom = e && (ARMURERIE[e.cat] ? ARMURERIE[e.cat].L[e.k].nom : APPARENCE[e.cat][1][e.k][0]);
  const corps = volet === 'app' ? Object.entries(APPARENCE).map(([k, [n, L]]) => `<h3>${n}</h3>` + cartes(k, Object.entries(L).map(([q, o]) => [q, o[0], ...(([a, b]) => [a, pastille(o[1]), b])(etiquette(k, q, o[2]))]), c[k] || Object.keys(L)[0])).join('')
    : cartes(volet, optsDe(id, volet).map(([k, o]) => { const [t, cl] = etiquette(volet, k, o.prix); return [k, o.nom, t, '', cl]; }), choix(id, volet, c)) + `<p>${ARMURERIE[volet].L[choix(id, volet, c)].d}</p>`;
  return `<p class="solde"><b class="or">${S.pts} points</b> à dépenser chez Damien. Chaque chasse en rapporte.</p>${trieArmes(id)}
    <p>${A.desc}</p><p class="dim">${A.meca}. ${A.calNom}. ${A.mag} ${A.dose ? 'fléchette' : A.gun === 'arbalete' ? 'carreau' : 'coup'}${A.mag > 1 ? (A.gun === 'arbalete' ? 'x' : 's') : ''}, ${A.res} en réserve.</p>${armeAMoi(id) ? '' : `<div class="achat">À l'essai seulement. ${verrouArme(id) ? `<span class="mal">Damien la réserve au rang de ${RANGS[rangArme(id)][0].toLowerCase()}. Prix : ${A.prix} points.</span>` : S.pts >= A.prix ? `<button class="pxb go" id="arArme">Acheter l'arme, ${A.prix} points</button>` : `<span class="mal">Il te manque ${A.prix - S.pts} points.</span>`}</div>`}
    ${ouvertAu('accessoires') ? `<div class="rang onglets2">${vis.map(k => `<button class="pxb${k === volet ? ' on' : ''}" id="arv_${k}">${k === 'app' ? 'Apparence' : ARMURERIE[k].nom}</button>`).join('')}</div>${corps}` : ''}
    ${e && armeAMoi(id) ? `<div class="achat"><b>${nom}</b> est à l'essai. ${S.pts >= prix ? `<button class="pxb go" id="arAchat">Acheter, ${prix} points</button>` : `<span class="mal">Il te manque ${prix - S.pts} points.</span>`}</div>` : ''}
    ${volet === 'app' ? '' : jauges(id, A)}${ouvertAu('accessoires') ? dialogue([['damien', DIT_DAMIEN[volet]]]) : ''}`;
}
function lieArmes() {
  document.querySelectorAll('#page [data-g]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
    const cat = g.dataset.g, k = b.dataset.v; snd('clic'); if (cat === 'arme') { REG.vitrine = k; equipeArme(k); essaiArme = null; } else if (possede(cat, k) && armeAMoi(vitrine())) { cfgDe(vitrine())[cat] = k; essaiArme = null; } else essaiArme = { cat, k }; showChasse(); }));
  for (const k of Object.keys(ARMURERIE).concat('app')) on('arv_' + k, () => { volet = k; essaiArme = null; showChasse(); });
  on('arArme', () => { if (acheteArme(vitrine())) equipeArme(vitrine()); showChasse(); }); on('arAchat', () => { acheteOption(essaiArme.cat, essaiArme.k); showChasse(); });
}
function acheteOption(cat, k) {
  const S = armu(), p = ARMURERIE[cat] ? ARMURERIE[cat].L[k].prix : APPARENCE[cat][1][k][2]; if (possede(cat, k) || S.pts < p) return false;
  S.pts -= p; S.a[cat + '_' + k] = 1; cfgDe(vitrine())[cat] = k; essaiArme = null; save(); snd('recharge'); return true;
}

// ---- Le modèle posé à l'armurerie (piecesArme est dans 13m-armes.js) ----
function maquetteArme(A) {
  const { M, part } = kit(), g = new THREE.Group(); const { L } = aFinesse(2, () => piecesArme(A, g, part, M)), m = new THREE.Mesh(mergeMeshes(g.children), new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 38, specular: 0x3a3a40 })), G = new THREE.Group(); m.position.z = -(L - 0.3) / 2; G.add(m); G.scale.setScalar(2.6); G.userData = { maquette: true }; return G;
}
SND.sourd = (t, v) => { noise(t, 0.12, v * 0.35, 'lowpass', 900, 200); tone(t, 0.08, v * 0.2, 'sine', 120, 50); };
SND.rafale = (t, v) => { noise(t, 0.11, v * 0.6, 'lowpass', 3400, 400); tone(t, 0.07, v * 0.35, 'square', 210, 55); };
