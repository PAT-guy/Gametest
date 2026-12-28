// Ce que le dictionnaire ne sait pas faire : grammaire, mots isolés qui servent aussi de clés, formats de nombres.
// avant : remplacements dans la source française [cherché, remplacé] ; une règle qui ne trouve plus son texte arrête la fabrication.
// mots  : chaînes exactes, valables seulement dans le fichier nommé.
const P = 'js/', V = [".replace('.', ',')", ''];
exports.avant = {
  'js/07-simulation.js': [V],
  'js/10b-veterans.js': [["' qu\\'avant.'", "' than before.'"], ["'nerveux'", "'nervous'"], ["join(' et ')", "join(' and ')"], ["a.name + ' et '", "a.name + ' and '"]],
  'js/11-interface.js': [V, ['<b>1 à 5</b>', '<b>1 to 5</b>'], ['W X V B N', 'Z X V B N'], ["'fr-FR'", "'en-GB'"], ["(tour ' + SAVE", "(turn ' + SAVE"], ["'(ennemi)'", "'(enemy)'"], ["' (et ' + r.fled", "' (and ' + r.fled"], ["'debout'", "'standing'"], ["endormi${d > 1 ? 's' : ''}", 'asleep'], ['de garde · ', 'on guard · '], ['} en alerte`', '} on alert`']],
  'js/12-commandes.js': [['<b>renforts</b>', '<b>reinforcements</b>'], ["['W', 'X', 'V', 'B', 'N']", "['Z', 'X', 'V', 'B', 'N']"]],
  'js/13b-chasse.js': [["' endormi' : ' abattu'", "' put to sleep' : ' killed'"], ["'excellent' : v >= 1.1 ? 'bon' : v >= 0.85 ? 'moyen' : 'faible'", "'excellent' : v >= 1.1 ? 'good' : v >= 0.85 ? 'average' : 'poor'"], [".replace('excellent', 'excellente').replace(/bon$/, 'bonne').replace('moyen', 'moyenne')", '']],
  'js/13c-chasse-vue.js': [["Pouce ${gaucher() ? 'droit' : 'gauche'} : marcher, hors du cercle pour courir. « Tirer » : appuie pour viser, glisse pour suivre la bête, lève pour tirer. Pour renoncer, touche « Ne pas tirer » avec l’autre pouce. Pouce ${gaucher() ? 'gauche' : 'droit'} : regarder.", "${gaucher() ? 'Right' : 'Left'} thumb: walk, push out of the circle to run. “Fire”: press to aim, drag to follow the animal, lift to shoot. To hold your fire, tap “Hold fire” with your other thumb. ${gaucher() ? 'Left' : 'Right'} thumb: look."],
    ["['O', -Math.PI / 2]", "['W', -Math.PI / 2]"], ["REG.taille === 'vaste' ? 'vaste'", "REG.taille === 'vaste' ? 'vast'"], ["', en ' + clock", "', in ' + clock"], ["' (sur ' + r.brut", "' (out of ' + r.brut"], ["startsWith('parler')", "startsWith('talk')"],
    ["0xf4d3b0: 'claire'", "0xf4d3b0: 'fair'"], ["0xb8814e: 'sable', 0x8a5a3a: 'brune'", "0xb8814e: 'sand', 0x8a5a3a: 'brown'"], ["0x1a1c2c: 'noir'", "0x1a1c2c: 'black'"], ["0xc4452e: 'roux'", "0xc4452e: 'red-haired'"], ["0x6b5a3e: 'kaki'", "0x6b5a3e: 'khaki'"], ["0x5a8a3a: 'vert', 0x3b6d8f: 'bleu', 0x8e2c25: 'rouge'", "0x5a8a3a: 'green', 0x3b6d8f: 'blue', 0x8e2c25: 'red'"], ["0xf2c14e: 'jaune'", "0xf2c14e: 'yellow'"], ["0x4a4a52: 'gris'", "0x4a4a52: 'grey'"], ["|| 'couleur'", "|| 'colour'"], ["'VENT', vx", "'WIND', vx"], [": 'aucune')", ": 'none')"]],
  'js/13d-pistage.js': [["POINTS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest']", "POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']"], ["'vers ' + (p => (/^[eo]/.test(p) ? 'l\\'' : 'le ') + p)", "'heading ' + (p => p)"], ["'pièges' : 'viande'", "'traps' : 'meat'"], ["'anciennes'", "'old'"]],
  'js/13f-port.js': [["'tranquille', guet", "'calm', guet"], ["mange: 'mange'", "mange: 'eating'"], ["cherche: 'cherche'", "cherche: 'searching'"], ["fuite: 'fuit'", "fuite: 'fleeing'"], ["menace: 'menace'", "menace: 'threatening'"], ["charge: 'charge'", "charge: 'charging'"], ["attaque: 'attaque'", "attaque: 'attacking'"], ["'accomplie'", "'done'"]],
  'js/13h-confort.js': [["KeyW: 'Z', KeyZ: 'W', KeyA: 'Q', KeyQ: 'A', KeyM: ',', Semicolon: 'M'", "Semicolon: ';'"], ["['mal', 'excellent'] : v >= 1.1 ? ['or', 'bon'] : v >= 0.85 ? ['', 'moyen'] : ['bon', 'faible']", "['mal', 'excellent'] : v >= 1.1 ? ['or', 'good'] : v >= 0.85 ? ['', 'average'] : ['bon', 'poor']"], [".replace('excellent', 'excellente').replace(/bon$/, 'bonne').replace('moyen', 'moyenne')", '']],
  'js/13i-impacts.js': [["j.capt ? 'endormi'", "j.capt ? 'asleep'"]],
  'js/13j-armurerie.js': [["'meilleure'", "'better'"], ["'arbalete' ? 'carreau' : 'coup'}${A.mag > 1 ? (A.gun === 'arbalete' ? 'x' : 's') : ''}", "'arbalete' ? 'bolt' : 'round'}${A.mag > 1 ? 's' : ''}"], ["' points à dépenser", "' points à dépenser"]].slice(0, 2),
  'js/13l-geologie.js': [["{ nom: 'galets'", "{ nom: 'gravel'"], ["{ nom: 'tourbe'", "{ nom: 'peat'"], ["{ nom: 'dalle'", "{ nom: 'bare slab'"]],
  'js/13p-carcasses.js': [["? ' impacts' : ' impact'", "? ' hits' : ' hit'"], ["'intacte' : q >= 60 ? 'correcte'", "'intact' : q >= 60 ? 'decent'"], [" pièce${CH.livre > 1 ? 's' : ''} au frais", " pièce${CH.livre > 1 ? 's' : ''} au frais"]].slice(0, 2),
  'js/13q-equipe.js': [["<h3>La cave ${qui === 'pib' ? 'de PIB' : 'd\\'Adrien'}</h3>", "<h3>${qui === 'pib' ? 'PIB\\'s' : 'Adrien\\'s'} cellar</h3>"]],
  'js/13s-secrets.js': [["' foin, '", "' hay, '"], ["' pierre'", "' stone'"]],
  'js/13w-solidite.js': [["' tirs, '", "' shots, '"], ["' touches'", "' hits'"]],
  'js/13x-defis.js': [V, ["' mourront'", "' will die'"]],
  'js/13za-manette.js': [['/retour|reprendre|fermer/i', '/back|resume|close/i'], ["register('sw.js')", "register('../sw.js')"]],
  'js/13ze-infos.js': [['/^Contrat rempli/', '/^Contract done/']],
  'js/13zf-chasseur.js': [["'Trophée ' + (m === 'or' || m === 'argent' ? 'd\\'' : 'de ') + m", "({ diamant: 'Diamond', or: 'Gold', argent: 'Silver', bronze: 'Bronze' })[m] + ' trophy'"], ['!/loin/', '!/too far/'],
    ["calme: 'tranquille'", "calme: 'calm'"], ["mange: 'mange'", "mange: 'eating'"], ["cherche: 'cherche'", "cherche: 'searching'"], ["fuite: 'fuit'", "fuite: 'fleeing'"], ["menace: 'menace'", "menace: 'threatening'"], ["charge: 'charge'", "charge: 'charging'"], ["attaque: 'attaque'", "attaque: 'attacking'"]],
  'js/13zg-gaspard.js': [["' tenue' + (n > 1 ? 's' : '')", "' outfit' + (n > 1 ? 's' : '')"]],
  'js/13zj-camp.js': [["jonah: 'cuisine'", "jonah: 'cooking'"], ["adrien: 'vins'", "adrien: 'wines'"], ["damien: 'forge'", "damien: 'forge'"], ["gaspard: 'tenues'", "gaspard: 'outfits'"], ["lucas: 'musique'", "lucas: 'music'"]],
  'js/13zk-finitions.js': [V],
  'js/13zq-comptoirs.js': [["'donner ' + OBJETS[k]", "'give ' + OBJETS[k]"], ["'vendre ' + MARCHANDISE", "'sell ' + MARCHANDISE"], ["'l\\'ancre'", "'the anchor'"], ["moi ? 'prendre'", "moi ? 'take'"], ["? 'bu' :", "? 'drunk' :"], ["moi ? 'enfiler'", "moi ? 'put on'"], ["moi ? 'jouer'", "moi ? 'play'"], ["' pièce' +", "' piece' +"]],
  'js/13zt-progres.js': [["'construit'", "'built'"]],
  'js/13zv-sorties.js': [["'offert'", "'free'"]],
  'js/13zza-port-vivant.js': [['/Dangereux|Mortel/', '/Dangerous|Deadly/'], [": 'simple'}", ": 'basic'}"]],
  'js/13zzc-partage.js': [["'dinos-sauvegarde-'", "'dinos-save-'"]]
};
exports.mots = {
  'js/04-unites.js': { CHASSEURS: 'HUNTERS', DINOSAURES: 'DINOSAURS' },
  'js/07-simulation.js': { FUITE: 'FLEEING' },
  'js/09-modes.js': { ' sur ': ' of ' },
  'js/09b-ruses.js': { 'SABOTÉ': 'SABOTAGED', ENDORMI: 'ASLEEP' },
  'js/10-campagne.js': { 'Croc,Balafre,Tonnerre,Griffue,Ombre,Rocaille,Mâchefer,Écaille,Tempête,Sable,Grondeur,Ronce,Fureur,Silex,Braise,Vipère,Granit,Orage,Cendre,Torrent,Épine,Basalte,Foudre,Bourrasque,Lave,Obsidienne,Racine,Givre,Goliath,Tornade': 'Fang,Scar,Thunder,Claw,Shadow,Rubble,Clinker,Scale,Tempest,Sand,Growler,Bramble,Fury,Flint,Ember,Viper,Granite,Storm,Ash,Torrent,Thorn,Basalt,Lightning,Squall,Lava,Obsidian,Root,Frost,Goliath,Tornado' },
  'js/10b-veterans.js': { ' abattu, ': ' killed, ', ' victimes': ' kills' },
  'js/11-interface.js': { VICTOIRE: 'VICTORY', 'ÉGALITÉ': 'DRAW', 'DÉFAITE': 'DEFEAT' },
  'js/13b-chasse.js': { ENDORMI: 'ASLEEP', 'FREINÉE ': 'SLOWED ' },
  'js/13d-pistage.js': { PRIS: 'CAUGHT' },
  'js/13g-humour.js': { CRAC: 'CRACK' },
  'js/13i-impacts.js': { CERVEAU: 'BRAIN', 'CŒUR': 'HEART', POUMON: 'LUNG', COU: 'NECK', 'CRÂNE': 'SKULL', VENTRE: 'BELLY', PATTE: 'LEG', QUEUE: 'TAIL', COLLERETTE: 'FRILL', 'DÔME': 'DOME', CUIRASSE: 'ARMOUR', PLAQUE: 'PLATE', VOILE: 'SAIL', 'ACCULÉ': 'CORNERED' },
  'js/13n-mineraux.js': { cubique: 'cubic', orthorhombique: 'orthorhombic', monoclinique: 'monoclinic', amorphe: 'amorphous' },
  'js/13t-reperes.js': { "L'Épave": 'The Wreck' },
  'js/13u-reliques.js': { examiner: 'examine' },
  'js/13x-defis.js': { "L'Ancien": 'The Ancient' },
  'js/13zb-saison.js': { "L'albinos": 'The albino' },
  'js/13zd-matiere.js': { araucaria: 'monkey puzzle', cycas: 'cycad' },
  'js/13f-port.js': { aucune: 'none' },
  'js/13zq-comptoirs.js': { ' à ': ' to ' },
  'js/13zt-progres.js': { ' à ': ' at ' },
  'js/13zx-final.js': { "L'offrande": 'The offering' },
  'js/13zy-lieux.js': { orthorhombique: 'orthorhombic', monoclinique: 'monoclinic', cubique: 'cubic', cryptocristallin: 'cryptocrystalline', ramasser: 'pick up' }
};
exports.partout = { 'sur toi': 'equipped', 'Ton odeur va vers eux': 'Your scent reaches them', 'à ': '', ', à ': ', ', 'Le Kurwa': 'The Kurwa', 'Commandant Vauquelin': 'Commander Vauquelin', Calibre: 'Calibre', "L'eau": 'Water', "L'argile": 'The clay', 'Double express': 'Double rifle', "S'accroupir": 'Crouch', "S'orienter": 'Find your way', Bandage: 'Bandage', Moustache: 'Moustache', 'Brut de Port-Refuge': 'Port Refuge Brut', Musette: 'Musette waltz', 'Fest-noz': 'Breton dance' };
exports.pluriel = s => s.replace(/> 1 \? 's' : ''/g, "!== 1 ? 's' : ''"); // zéro est au pluriel en anglais
exports.nombre = t => /^\d[\d,]*( à [\d,]+)?$/.test(t) && /,\d| à /.test(t) ? t.replace(/,/g, '.').replace(' à ', ' to ') : /^\d,\d+ × \d+ mm$/.test(t) ? t.replace(',', '.') : null;
exports.page = [
  ['<html lang="fr">', '<html lang="en">'], ['<title>Bataille de dinosaures - prototype pixel art</title>', '<title>Dinosaur Battle</title>'],
  [/<meta name="claude:search"[^>]*>/, '<meta name="description" content="A 3D pixel-art hunting game with black humour, geologists and dinosaurs that were here first.">'],
  ['href="favicon.png"', 'href="../favicon.png"'], ['href="icone.png"', 'href="../icone.png"'], ['href="style.css"', 'href="../style.css"'], ['src="three.min.js"', 'src="../three.min.js"'],
  ['>Remplir au hasard<', '>Fill at random<'], ['>Tout retirer<', '>Remove all<'], [">Garder l'armée<", '>Save the army<'], ['>Rappeler<', '>Recall<'], ['>LANCER LA BATAILLE<', '>START THE BATTLE<'], ['id="btnQuit">Retour<', 'id="btnQuit">Back<'],
  ['>Tenir<', '>Hold<'], ['>Discret<', '>Sneak<'], ['>Repli<', '>Retreat<'], ['title="Formation des déplacements">Libre<', 'title="Movement formation">Free<'], ['>Tous<', '>All<'], ['>Cadre<', '>Box<'], ['data-k="Espace"', 'data-k="Space"'], ['>Aide<', '>Help<'], ['>Quitter<', '>Quit<']
];
exports.manifeste = m => Object.assign(m, { name: 'Dinosaur Battle', icons: m.icons.map(i => Object.assign(i, { src: '../' + i.src })) });
