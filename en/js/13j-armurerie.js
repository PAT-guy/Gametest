// ================= Armurerie : calibres, munitions, optique, canon, crosse, apparence =================
// Chaque option multiplie (x), ajoute (a) ou fixe (s) des valeurs de l'arme de base (ARMES).
// Les calibres sont libres. Le reste s'achète chez Damien, avec les points gagnés à la chasse.
const PISTOLETS = ['pistolet', 'p45', 'magnum'], TOUTES = ['pistolet', 'p45', 'magnum', 'howdah', 'fusil', 'lunette', 'pompe', 'aiguille', 'levier', 'revolver', 'arbalete', 'ar', 'ak', 'express'], BALLES = ['pistolet', 'p45', 'magnum', 'howdah', 'fusil', 'lunette', 'levier', 'revolver', 'ar', 'ak', 'express'], CANONS = TOUTES.filter(k => k !== 'arbalete');
const ARMURERIE = {
  cal: { nom: 'Calibre', L: {
    c243: { nom: '.243', pour: ['fusil'], d: "6.2 mm, about 2,700 joules. A deer cartridge: hardly any recoil, plenty of rounds. Against a big bone, it stops.", x: { dmg: 0.78, pen: 0.8, recul: 0.55, bruit: 0.85, res: 1.45, cd: 0.85 } },
    c308: { nom: '.308', pour: ['fusil'], d: "7.8 mm, about 3,500 joules. The do-it-all calibre, your starting one." },
    c375: { nom: '.375 H&H Magnum', pour: ['fusil'], d: "9.5 mm, about 5,800 joules. Born in 1912 for African big game. Reaches a triceratops's heart from the side.", x: { dmg: 1.35, pen: 1.35, recul: 1.6, bruit: 1.15, res: 0.65, cd: 1.15 }, s: { mag: 4 } },
    c458: { nom: '.458 Magnum', pour: ['fusil'], d: "11.6 mm, about 6,500 joules. Made to stop an elephant up close. Two misses and your shoulder files for asylum.", x: { dmg: 1.7, pen: 1.55, recul: 2.3, bruit: 1.25, res: 0.64, cd: 1.35, vise: 2 }, s: { mag: 3 } },
    c300: { nom: '.300 Magnum', pour: ['lunette'], d: "7.8 mm, about 4,800 joules. Fast and flat, bearable recoil, more rounds.", x: { dmg: 0.75, pen: 0.8, recul: 0.7, bruit: 0.92, res: 1.45, cd: 0.85 }, s: { mag: 4 } },
    c338: { nom: '.338 Lapua Magnum', pour: ['lunette'], d: "8.6 mm, about 6,500 joules. Designed for long-distance shooting. Your starting one." },
    c460: { nom: '.460 Weatherby Magnum', pour: ['lunette'], d: "11.6 mm, about 10,500 joules. One of the most powerful commercial hunting cartridges.", x: { dmg: 1.35, pen: 1.2, recul: 1.6, bruit: 1.15, res: 0.7, cd: 1.25 }, s: { mag: 2 } },
    c50: { nom: '.50 BMG', pour: ['lunette'], d: "12.7 mm, about 17,000 joules. An anti-materiel round. One shot, the whole valley hears it, and the gun weighs as much as an oviraptor.", x: { dmg: 1.7, pen: 1.5, recul: 2.1, bruit: 1.45, res: 0.5, cd: 1.3, rec: 1.25, poids: 0.85 }, s: { mag: 1 } },
    c20: { nom: "20 gauge", pour: ['pompe'], d: "15.6 mm. With shotguns, the smaller the number, the bigger the barrel. Light and fast.", x: { dmg: 0.82, recul: 0.65, bruit: 0.88, res: 1.35, cd: 0.8, poids: 1.05 }, s: { mag: 7 } },
    c12: { nom: "12 gauge", pour: ['pompe'], d: "18.5 mm. The world standard, your starting one." },
    c10: { nom: "10 gauge Magnum", pour: ['pompe'], d: "19.7 mm. A portable barn door.", x: { dmg: 1.3, pen: 1.2, recul: 1.7, bruit: 1.15, res: 0.6, cd: 1.25, poids: 0.95 }, s: { mag: 4 } },
    c3030: { nom: '.30-30', pour: ['levier'], d: "7.8 mm, about 2,600 joules. The lever-action cartridge since 1895. Gentle, and found everywhere.", x: { dmg: 0.8, pen: 0.85, recul: 0.65, bruit: 0.9, res: 1.4, cd: 0.88 } },
    c4570: { nom: '.45-70 Government', pour: ['levier'], d: "11.6 mm, about 3,000 to 4,000 joules depending on the load. A big slow bullet, born in 1873. Your starting one." },
    c450m: { nom: '.450 Marlin', pour: ['levier'], d: "11.6 mm, about 4,700 joules. The same idea, in more of a hurry.", x: { dmg: 1.25, pen: 1.25, recul: 1.6, bruit: 1.12, res: 0.7, cd: 1.18 }, s: { mag: 5 } },
    c9: { nom: '9 × 19 mm', pour: ['pistolet'], d: "9 mm, about 500 joules. The most common pistol cartridge in the world." },
    c45: { nom: '.45 ACP', pour: ['p45'], d: "11.5 mm, about 500 to 600 joules. Big, slow, no fuss." },
    c50ae: { nom: '.50 AE', pour: ['magnum'], d: "12.7 mm, about 2,000 joules. A short rifle cartridge that found itself a grip." },
    h577: { nom: '.577 Howdah', pour: ['howdah'], d: "14.9 mm, black powder. Slow and very heavy: made to stop things at point-blank range." },
    c357: { nom: '.357 Magnum', pour: ['revolver'], d: "9.1 mm, about 800 joules. Against a raptor, fine. Against a T. rex, it's a way of calling it over.", x: { dmg: 0.72, pen: 0.75, recul: 0.5, bruit: 0.88, res: 1.4, cd: 0.8 }, s: { mag: 7 } },
    c44: { nom: '.44 Magnum', pour: ['revolver'], d: "10.9 mm, about 1,500 joules. Your starting one." },
    c500: { nom: '.500 S&W Magnum', pour: ['revolver'], d: "12.7 mm, about 3,500 joules. Your wrist chips in.", x: { dmg: 1.6, pen: 1.55, recul: 2.1, bruit: 1.25, res: 0.55, cd: 1.5, poids: 0.96 }, s: { mag: 5 } },
    a60: { nom: "60 kg bow", pour: ['arbalete'], d: "Cocks quickly and without wincing. The bolt leaves with less force.", x: { dmg: 0.8, pen: 0.8, rec: 0.72, vise: 1.15, portee: 0.85, res: 1.2 } },
    a80: { nom: "80 kg bow", pour: ['arbalete'], d: "A bolt at a hundred metres per second, about 130 joules. That's little: a blade kills by cutting, not by hitting. Your starting one." },
    a100: { nom: "100 kg bow", pour: ['arbalete'], d: "Takes both feet and a swear word to cock.", x: { dmg: 1.25, pen: 1.3, rec: 1.4, vise: 0.85, portee: 1.15, bruit: 1.3, res: 0.85 } },
    c556: { nom: "5.56 × 45 mm", pour: ['ar'], d: "5.7 mm, about 1,800 joules. A light, very fast bullet. Your starting one." },
    c300b: { nom: '.300 Blackout', pour: ['ar'], d: "7.8 mm, about 1,800 joules. Made for short barrels and suppressors.", x: { dmg: 1.1, bruit: 0.75, vise: 1.4, res: 0.85 } },
    c308a: { nom: '.308', pour: ['ar'], d: "7.8 mm, about 3,500 joules. Same design, bigger: fewer rounds, and your shoulder is aware of it.", x: { dmg: 1.75, pen: 1.7, recul: 2.4, bruit: 1.15, res: 0.6, cd: 1.7, poids: 0.95 }, s: { mag: 10 } },
    c545: { nom: "5.45 × 39 mm", pour: ['ak'], d: "5.6 mm, about 1,400 joules. The calibre of the 1974 version: bursts stay tight.", x: { dmg: 0.85, pen: 0.85, recul: 0.6, vise: 0.7, disp: 0.85, res: 1.15 } },
    c762: { nom: "7.62 × 39 mm", pour: ['ak'], d: "7.9 mm, about 2,100 joules. The original calibre, your starting one." },
    n470: { nom: '.470 Nitro Express', pour: ['express'], d: "12 mm, about 7,000 joules. A classic of African doubles since 1907. Your starting one." },
    n577: { nom: '.577 Nitro Express', pour: ['express'], d: "14.9 mm, about 9,500 joules. For those who find elephants too lively.", x: { dmg: 1.25, pen: 1.15, recul: 1.4, bruit: 1.1, res: 0.75, cd: 1.3 } },
    n600: { nom: '.600 Nitro Express', pour: ['express'], d: "15.7 mm, about 10,000 joules, a 58-gram bullet. The gun kills at the front and punishes at the back.", x: { dmg: 1.5, pen: 1.25, recul: 1.8, bruit: 1.2, res: 0.5, cd: 1.6, poids: 0.88 } },
    c11: { nom: '11 mm', pour: ['aiguille'], d: "Small syringe: less sedative, but faster shooting and a full pouch.", x: { dose: 0.75, res: 1.4, cd: 0.75, bruit: 0.8 } },
    c13: { nom: '13 mm', pour: ['aiguille'], d: "The standard veterinary syringe, your starting one." },
  } },
  mun: { nom: "Ammo", L: {
    demi: { nom: "Soft point", pour: BALLES, d: "A compromise between damage and penetration." },
    expa: { nom: "Expanding", pour: BALLES, prix: 400, d: "Opens like a mushroom: heavy bleeding, but it flattens on bone and doesn't go deep.", x: { dmg: 1.2, pen: 0.6, sang: 1.35 }, s: { perce: false, os: 0.5 } },
    blin: { nom: "Full metal jacket", pour: BALLES, prix: 500, d: "Doesn't deform: goes through armour, dome and frill. It also comes out the other side, so the animal bleeds less.", x: { dmg: 0.85, pen: 1.7, sang: 0.7 }, s: { perce: true } },
    chev: { nom: "Buckshot", pour: ['pompe'], d: "Eight big pellets. Queen at ten paces." },
    petit: { nom: "Birdshot", pour: ['pompe'], prix: 300, d: "Sixteen pellets, tight as a downpour. Perfect on compys and raptors, ridiculous on a triceratops.", x: { dmg: 0.6, pen: 0.5, disp: 1.25, vise: 1.25, portee: 0.85 }, s: { plombs: 16 } },
    slug: { nom: "Slug", pour: ['pompe'], prix: 500, d: "One big lump of lead. Reaches fifty metres and looks for the heart.", x: { dmg: 5.4, pen: 2.4, disp: 0.6, vise: 0.12, portee: 1.9 }, s: { plombs: 1 } },
    lames: { nom: "Fixed blades", pour: ['arbalete'], d: "Three wide blades: the wound won't close." },
    perce: { nom: "Bodkin point", pour: ['arbalete'], prix: 400, d: "A solid point, as used against armour. Goes through plating, but causes little bleeding.", x: { pen: 1.8, sang: 0.55, dmg: 0.9 }, s: { perce: true } },
    seda: { nom: "Normal dose", pour: ['aiguille'], d: "Jonah's mix, no surprises." },
    fort: { nom: "Strong dose", pour: ['aiguille'], prix: 500, d: "Half as much sedative again, half as many darts.", x: { dose: 1.5, res: 0.5 } },
  } },
  opt: { nom: "Sights", L: {
    mire: { nom: "Iron sights", pour: ['fusil', 'pompe', 'aiguille', 'levier', 'revolver', 'arbalete', 'ar', 'ak', 'express', ...PISTOLETS, 'howdah'], d: "A notch, a post, your eyes." },
    x2: { nom: "2.5x scope", pour: ['fusil', 'aiguille', 'levier', 'arbalete', 'ar', 'ak'], prix: 500, d: "Magnifies two and a half times. You keep a good field of view, and shoot badly without aiming.", x: { disp: 1.3, vise: 0.6 }, s: { zoom: 28, lunette: true } },
    x4: { nom: "4x scope", pour: ['fusil', 'aiguille', 'ar'], prix: 800, d: "The classic hunting scope. A charging animal no longer fits in it.", x: { disp: 1.6, vise: 0.35 }, s: { zoom: 18, lunette: true } },
    point: { nom: "Red dot", pour: ['pompe', 'levier', 'revolver', 'ar', 'ak', 'express', ...PISTOLETS], prix: 400, d: "A glowing dot, no magnification. More accurate aiming, both eyes open.", x: { vise: 0.8, disp: 0.85 } },
    x6: { nom: "6x scope", pour: ['lunette'], d: "Your starting one." },
    x4l: { nom: "4x scope", pour: ['lunette'], prix: 300, d: "Wider field, easier to follow a fleeing animal.", x: { disp: 0.85 }, s: { zoom: 18 } },
    x10: { nom: "10x scope", pour: ['lunette'], prix: 800, d: "You can count its scales. You can't see anything else, including what's coming from behind.", x: { disp: 1.2 }, s: { zoom: 8 } },
  } },
  can: { nom: "Barrel", L: {
    std: { nom: 'Standard', pour: TOUTES, d: "Factory length." },
    court: { nom: "Short", pour: CANONS, prix: 400, d: "Handy, good without aiming, louder and slightly less powerful.", x: { len: 0.8, disp: 0.7, vise: 1.4, dmg: 0.93, bruit: 1.1, poids: 1.06, portee: 0.85 }, a: { vise: 0.0015 } },
    long: { nom: 'Long', pour: CANONS, prix: 400, d: "Accurate and a little more powerful, but bulky and unreliable without aiming.", x: { len: 1.18, disp: 1.3, vise: 0.5, dmg: 1.06, poids: 0.95, portee: 1.2 } },
  } },
  sil: { nom: "Muzzle", L: {
    nu: { nom: "None", pour: TOUTES, d: "Bare barrel." },
    sil: { nom: "Suppressor", pour: ['pistolet', 'p45', 'fusil', 'lunette', 'pompe', 'levier', 'ar', 'ak'], prix: 900, d: "Heard from half as far. Not mute, though: a supersonic bullet still cracks.", x: { bruit: 0.5, dmg: 0.9, len: 1.14 }, s: { sil: true } },
    frein: { nom: "Muzzle brake", pour: ['fusil', 'lunette', 'pompe', 'levier', 'revolver', 'ar', 'ak', 'magnum'], prix: 500, d: "Sends the gas sideways: recoil almost halved, noise much worse.", x: { recul: 0.55, bruit: 1.25, len: 1.04 }, s: { frein: true } },
  } },
  cro: { nom: "Stock", L: {
    bois: { nom: "Wood", pour: TOUTES, d: "Solid, neutral, a bit damp if Damien touched it." },
    amorti: { nom: "Padded", pour: TOUTES.filter(k => !ARMES[k].poing), prix: 400, d: "Rubber butt. A third less recoil, slightly heavier.", x: { recul: 0.66, poids: 0.96 } },
    legere: { nom: "Skeleton", pour: TOUTES.filter(k => !ARMES[k].poing), prix: 400, d: "Hollowed out: you walk and reload faster, but it kicks.", x: { recul: 1.3, poids: 1.06, rec: 0.85 } },
  } },
};
const APPARENCE = {
  bois: ["Wood", { noyer: ["Walnut", 0x8a5a3a], chene: ["Oak", 0xb8814e], ebene: ["Ebony", 0x3b2a22], acajou: ["Mahogany", 0x8e3a25], olive: ["Olive paint", 0x3e6b2f], sable: ["Sand paint", 0xe0b07a], bleu: ["Navy blue", 0x3b6d8f] }],
  metal: ["Metal", { acier: ["Steel", 0x6e6e78], bronze: ["Bronzed", 0x23262f], chrome: ["Chrome", 0xc8c8cc], laiton: ["Brass", 0xc89a3a] }],
  grav: ["Engraving", { rien: ["None", 0], or: ["Gold inlay", 0xf2c14e, 300], argent: ["Silver inlay", 0xf4e8c1, 200] }],
  brel: ["Charm", { rien: ["None", 0], dent: ["Raptor tooth", 0xfbf3d9, 150], bouchon: ["Guylain's cork", 0xb8814e, 150], plume: ["Blue feather", 0x3b6d8f, 150] }],
};
const DIT_DAMIEN = { cal: "The bigger it is, the harder it hits. Both ways. Slurp.", mun: "The ones at the bottom are dry. The ones on top, that was me.", opt: "I cleaned the lens with my tongue. You can almost see.", can: "I cut straight. Well, I cut.", sil: "A suppressor. For people with neighbours.", cro: "Shaped on a knee. Mine. It's recovering.", app: "Pretty doesn't kill any better. But you'll die better dressed." };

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
  ["Power", A => A.dose ? A.dose / 1.5 : A.dmg * (A.plombs || 1) / 17, A => A.dose || A.dmg * (A.plombs || 1), true], ["Penetration", A => A.pen / 5, A => A.pen, true],
  ["Accuracy when aiming", A => 1 - Math.log(Math.max(A.vise, 0.0004) / 0.0004) / Math.log(110), A => 1 / Math.max(A.vise, 0.0004), true], ["Rounds", A => (A.res + A.mag) / 48, A => A.res + A.mag, true],
  ["Recoil", A => A.recul / 0.14, A => A.recul, false], ["Noise", A => A.bruit / 95, A => A.bruit, false], ["Walking speed", A => (A.poids - 0.7) / 0.5, A => A.poids, true],
];
function jauges(id, A) {
  const B = armeDe(id, {}); return '<div class="jauges">' + JAUGES.map(([n, f, v, plus]) => { const r = v(A) / v(B), e = r > 1.02 || r < 0.98, bien = r > 1 === plus, m = n.startsWith("Acc") ? r > 1 ? 'better' : "worse" : (r > 1 ? '+' : '−') + Math.abs(Math.round((r - 1) * 100)) + ' %';
    return `<div><span>${n}</span><i><u class="${e ? bien ? 'bon' : 'mal' : ''}" style="width:${Math.round(clamp(f(A), 0.03, 1) * 100)}%"></u></i><small class="${e ? bien ? 'bon' : 'mal' : 'dim'}">${e ? m : "base"}</small></div>`; }).join('') + '</div>';
}
const pastille = c => `<svg class="cairn" viewBox="0 0 16 16" aria-hidden="true"><path fill="#${(c || 0x59608a).toString(16).padStart(6, '0')}" d="${c ? 'M2 2h12v12H2z' : 'M2 7h12v2H2z'}"/></svg>`;
const etiquette = (cat, k, prix) => possede(cat, k) ? ['', ''] : [prix + ' points', 'or'];
function trieArmes(id) { // trois tas : les tiennes, celles que tu peux acheter, celles que ton rang interdit
  const T = Object.keys(ARMES).map(k => [k, armeAMoi(k) ? 0 : verrouArme(k) ? 2 : 1]), c = n => cartes('arme', T.filter(t => t[1] === n).map(([k]) => { const a = ARMES[k]; return [k, a.nom, n === 0 ? a.role : n === 1 ? a.prix + ' points' : "Rank " + RANGS[rangArme(k)][0].toLowerCase(), imgArme(k), n ? 'or' : '']; }), id), N = n => T.filter(t => t[1] === n).length;
  return `<h3>Your guns</h3>${c(0)}${N(1) ? pli("To buy: " + N(1), c(1), true) : ''}${N(2) ? pli("Rank too low: " + N(2), c(2), T.find(t => t[0] === id)[1] === 2) : ''}`;
}
function ongletArmes() {
  const id = vitrine(), c = cfgVue(id), A = armeDe(id, c), S = armu(), e = essaiArme && !possede(essaiArme.cat, essaiArme.k) ? essaiArme : null;
  const vis = Object.keys(ARMURERIE).filter(k => optsDe(id, k).length > 1).concat('app'); if (!vis.includes(volet)) volet = 'cal';
  const prix = e && (ARMURERIE[e.cat] ? ARMURERIE[e.cat].L[e.k].prix : APPARENCE[e.cat][1][e.k][2]), nom = e && (ARMURERIE[e.cat] ? ARMURERIE[e.cat].L[e.k].nom : APPARENCE[e.cat][1][e.k][0]);
  const corps = volet === 'app' ? Object.entries(APPARENCE).map(([k, [n, L]]) => `<h3>${n}</h3>` + cartes(k, Object.entries(L).map(([q, o]) => [q, o[0], ...(([a, b]) => [a, pastille(o[1]), b])(etiquette(k, q, o[2]))]), c[k] || Object.keys(L)[0])).join('')
    : cartes(volet, optsDe(id, volet).map(([k, o]) => { const [t, cl] = etiquette(volet, k, o.prix); return [k, o.nom, t, '', cl]; }), choix(id, volet, c)) + `<p>${ARMURERIE[volet].L[choix(id, volet, c)].d}</p>`;
  return `<p class="solde"><b class="or">${S.pts} points</b> to spend at Damien's. Every hunt earns some.</p>${trieArmes(id)}
    <p>${A.desc}</p><p class="dim">${A.meca}. ${A.calNom}. ${A.mag} ${A.dose ? "dart" : A.gun === 'arbalete' ? 'bolt' : 'round'}${A.mag !== 1 ? 's' : ''}, ${A.res} in reserve.</p>${armeAMoi(id) ? '' : `<div class="achat">Trial only. ${verrouArme(id) ? `<span class="mal">Damien keeps it for rank ${RANGS[rangArme(id)][0].toLowerCase()}. Price: ${A.prix} points.</span>` : S.pts >= A.prix ? `<button class="pxb go" id="arArme">Buy the gun, ${A.prix} points</button>` : `<span class="mal">You're ${A.prix - S.pts} points short.</span>`}</div>`}
    ${ouvertAu('accessoires') ? `<div class="rang onglets2">${vis.map(k => `<button class="pxb${k === volet ? ' on' : ''}" id="arv_${k}">${k === 'app' ? "Looks" : ARMURERIE[k].nom}</button>`).join('')}</div>${corps}` : ''}
    ${e && armeAMoi(id) ? `<div class="achat"><b>${nom}</b> is on trial. ${S.pts >= prix ? `<button class="pxb go" id="arAchat">Buy, ${prix} points</button>` : `<span class="mal">You're ${prix - S.pts} points short.</span>`}</div>` : ''}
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
