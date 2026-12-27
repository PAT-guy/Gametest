// ================= Sauvegarde =================
const SAVE_KEY = 'bataille-dinos-1';
const SAVE0 = () => ({ v: 1, opt: {}, stats: { games: 0, wins: 0, kills: 0, lost: 0, time: 0, by: {}, modes: {}, maps: {} }, ach: {}, armies: {}, maps: [null, null, null], hist: { hunters: [], dinos: [] }, camp: null, daily: {}, tuto: false, guide: false, chasse: { look: null, reg: null, rec: {}, troph: {}, n: 0, recit: null } });
let SAVE = SAVE0(), saveOk = true;
function mergeSave(o) { const s = SAVE0(); for (const k in s) if (o && o[k] !== undefined && o[k] !== null) s[k] = typeof s[k] === 'object' && s[k] && !Array.isArray(s[k]) ? Object.assign(s[k], o[k]) : o[k]; return s; }
try { SAVE = mergeSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')); } catch (e) { saveOk = false; }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); saveOk = true; } catch (e) { saveOk = false; } }
const OPT = Object.assign({ autoAbil: true, numbers: false, reinf: true, bars: true, fps: false, qual: 'auto', aff: -1, infos: -1, repliques: true, mots: true, fx: 0.7, mus: 0.4, pix: 2, net: true, cran: 0, amb: SAVE.opt && SAVE.opt.fx !== undefined ? SAVE.opt.fx : 0.7, voix: SAVE.opt && SAVE.opt.fx !== undefined ? SAVE.opt.fx : 0.7, silen: false, gen: 1, gauche: false, conseils: true, sensD: SAVE.opt && SAVE.opt.sens || 1 }, SAVE.opt);
SAVE.opt = OPT; VOL.fx = OPT.fx; VOL.mus = OPT.mus; VOL.amb = OPT.amb; VOL.voix = OPT.voix; VOL.gen = OPT.gen; setPixel(OPT.pix);

// ================= Succès =================
const ACH = {
  premiere: ['Premier sang', 'Gagner une bataille.', r => r.won],
  dix: ['Vétéran', 'Gagner 10 batailles.', () => SAVE.stats.wins >= 10],
  cinquante: ['Maréchal', 'Gagner 50 batailles.', () => SAVE.stats.wins >= 50],
  deuxcamps: ['Les deux faces', 'Gagner avec chaque camp.', () => (SAVE.stats.by.hunters || 0) > 0 && (SAVE.stats.by.dinos || 0) > 0],
  modes: ['Touche à tout', 'Gagner dans les sept modes.', () => Object.keys(MODES).every(m => SAVE.stats.modes[m])],
  cartes: ['Géographe', 'Gagner sur les cinq cartes écrites.', () => Object.keys(MAPS).every(m => MAPS[m].chasse || SAVE.stats.maps[m])],
  fantome: ['Fantôme', 'Gagner une embuscade avec moins de 20 % de pertes.', r => r.won && r.mode === 'ambush' && r.lost <= r.total * 0.2],
  pisteur: ['Pisteur', 'Remplir un contrat de chasse à pied.', () => Object.keys(SAVE.chasse.rec).length > 0],
  roiapied: ['Face au roi', 'Abattre ou endormir le roi à pied.', () => SAVE.chasse.rec.roi > 0],
  conteur: ['Le dernier mot', 'Terminer le récit de la chasse.', () => SAVE.chasse.recit && !!SAVE.chasse.recit.fin],
  aide: ['Bon voisin', 'Accomplir toutes les quêtes du port.', () => SAVE.chasse.recit && Object.values(SAVE.chasse.recit.q || {}).filter(v => v === 2).length >= Object.keys(QUETES).length],
  retrouvee: ['Bonjour, Elly', 'Terminer le livre deux.', () => SAVE.chasse.recit && SAVE.chasse.recit.chap >= 10],
  veillees: ['Toujours là', 'Assister aux douze veillées.', () => SAVE.chasse.recit && SAVE.chasse.recit.veil >= 12],
  deuxfins: ['Deux vérités', 'Voir les deux fins du récit.', () => SAVE.chasse.recit && Object.keys(SAVE.chasse.recit.fins).length === 2],
  kayoux: ['Trésorier de Géode', 'Trouver dix minéraux différents.', () => SAVE.chasse.geode && Object.keys(SAVE.chasse.geode.coll || {}).length >= 10],
  granite: ['Ce n\'est pas du granite', 'Bien lire un affleurement sur chacun des cinq terrains.', () => SAVE.chasse.geo && Object.keys(MAPS).every(m => MAPS[m].chasse || SAVE.chasse.geo[m] && SAVE.chasse.geo[m].ok)],
  carnet: ['Relire Elly', 'Retrouver les douze pages du carnet.', () => SAVE.chasse.recit && SAVE.chasse.recit.pages.length >= 12],
  silence: ['Pas un bruit', 'Éliminer ou neutraliser trois gardes en silence et gagner l\'embuscade.', r => r.won && r.silent >= 3],
  intact: ['Sans une égratignure', 'Gagner sans perdre une unité.', r => r.won && r.lost === 0 && r.total >= 3],
  eclair: ['Guerre éclair', 'Gagner en moins de 30 s.', r => r.won && r.time < 30],
  geant: ['Tueur de géants', 'Abattre un boss.', r => r.won && r.mode === 'boss'],
  expert: ['Sans filet', 'Gagner en difficulté Expert.', r => r.won && r.diff === 'expert'],
  minuscule: ['La loi du nombre', 'Gagner avec une armée composée uniquement d\'unités à 9 points ou moins.', r => r.won && r.total >= 6 && r.types.every(t => DEFS[t].cost <= 9)],
  solo: ['Seul contre tous', 'Gagner avec trois unités ou moins.', r => r.won && r.total <= 3 && !r.camp],
  heros: ['Légende', 'Une de tes unités fait 8 victimes en une bataille.', r => r.best && r.best.kills >= 8 && r.best.owner === 'player'],
  conquete: ['Conquérant', 'Terminer une campagne.', () => SAVE.camp && SAVE.camp.over === 'gagne'],
  veteran: ['Vieux briscard', 'Mener une unité au niveau 3 en campagne.', () => SAVE.camp && SAVE.camp.army.some(v => v.lvl >= 3)],
  nemesis: ['Affaire classée', 'Abattre un ennemi juré en campagne.', () => SAVE.camp && SAVE.camp.slain > 0],
  defi: ['Ponctuel', 'Réussir un défi du jour.', r => r.won && r.daily],
  carto: ['Cartographe', 'Gagner sur une carte dessinée par toi.', r => r.won && r.map === 'perso'],
};
function checkAch(r) { const got = []; for (const k in ACH) if (!SAVE.ach[k]) { let ok = false; try { ok = ACH[k][2](r); } catch (e) { } if (ok) { SAVE.ach[k] = Date.now(); got.push(ACH[k][0]); } } return got; }

// ================= Campagne =================
// Douze régions. On prend une région voisine, l'ennemi contre-attaque, les morts sont définitives.
const REGIONS = [
  { id: 0, n: 'Port-Refuge', x: 70, y: 210, map: 'vallee', mode: 'elim', g: 9, l: [1, 2] },
  { id: 1, n: 'Les Roselières', x: 150, y: 130, map: 'marais', mode: 'point', g: 8, l: [0, 3, 4] },
  { id: 2, n: 'Plaine du Fer', x: 165, y: 270, map: 'vallee', mode: 'camp', g: 9, l: [0, 4, 5] },
  { id: 3, n: 'Bois Muet', x: 240, y: 65, seed: 1204, mode: 'ambush', g: 8, l: [1, 6] },
  { id: 4, n: 'Les Méandres', x: 265, y: 185, map: 'meandres', mode: 'escort', g: 10, l: [1, 2, 6, 7] },
  { id: 5, n: 'Dents Rouges', x: 270, y: 305, map: 'badlands', mode: 'elim', g: 9, l: [2, 7, 8] },
  { id: 6, n: 'Col du Vent', x: 355, y: 105, map: 'canyon', mode: 'point', g: 10, l: [3, 4, 9] },
  { id: 7, n: 'Le Carrefour', x: 375, y: 220, seed: 5177, mode: 'point', g: 12, l: [4, 5, 9, 10] },
  { id: 8, n: 'Salines', x: 385, y: 330, seed: 9031, mode: 'camp', g: 9, l: [5, 10] },
  { id: 9, n: 'Gorge Noire', x: 470, y: 130, map: 'canyon', mode: 'ambush', g: 11, l: [6, 7, 11] },
  { id: 10, n: 'Vieux Cratère', x: 485, y: 280, map: 'badlands', mode: 'waves', g: 11, l: [7, 8, 11] },
  { id: 11, n: 'Le Trône', x: 575, y: 205, seed: 77, mode: 'boss', g: 15, l: [9, 10] },
];
const NAMES = {
  hunters: 'Berthe,Lucien,Odile,Marcel,Yvonne,Gaston,Solange,Achille,Colette,Raoul,Simone,Firmin,Jeanne,Octave,Lison,Eugène,Suzon,Baptiste,Margot,Anselme,Rose,Honoré,Blanche,Justin,Adèle,Célestin,Irène,Hector,Louise,Félix'.split(','),
  dinos: 'Croc,Balafre,Tonnerre,Griffue,Ombre,Rocaille,Mâchefer,Écaille,Tempête,Sable,Grondeur,Ronce,Fureur,Silex,Braise,Vipère,Granit,Orage,Cendre,Torrent,Épine,Basalte,Foudre,Bourrasque,Lave,Obsidienne,Racine,Givre,Goliath,Tornade'.split(','),
};
const XP = [0, 4, 10, 20];
let vetId = Date.now() % 1e9;
const freeName = team => { const C = SAVE.camp, used = new Set(C ? [...C.army, ...(C.foes || []), ...C.dead.slice(0, 20)].map(v => v.name) : []), L = NAMES[team].filter(n => !used.has(n)); if (L.length) return pick(L); const n = pick(NAMES[team]); for (const s of [' le Jeune', ' le Gris', ' le Balafré', ' le Second']) if (!used.has(n + s)) return n + s; return n; };
const newVet = type => ({ id: ++vetId, type, name: freeName(DEFS[type].team), traits: [], scars: [], lvl: 0, xp: 0, kills: 0, n: 0, out: 0 });
const otherTeam = t => t === 'hunters' ? 'dinos' : 'hunters';
function newCampaign(side, diff) {
  const C = { side, diff, turn: 1, money: 45, own: REGIONS.map(r => r.id < 3 ? 1 : 0), army: [], foes: [], slain: 0, dead: [], log: [], over: null, next: null, pend: null };
  SAVE.camp = C;
  (side === 'hunters' ? ['fusilier', 'fusilier', 'fusilier', 'pompe', 'pompe', 'elite', 'mitrailleur', 'medecin', 'lanceflammes'] : ['raptor', 'raptor', 'raptor', 'triceratops', 'dilophosaurus', 'dilophosaurus', 'iguanodon', 'oviraptor', 'oviraptor']).forEach((t, i) => { const v = newVet(t); if (i % 3 === 0) giveTrait(v); C.army.push(v); });
  C.log.push('La campagne commence. Trois régions sont à toi.');
  SAVE.camp = C; save();
}
const canAttack = (C, i) => !C.own[i] && REGIONS[i].l.some(j => C.own[j]);
// La force ennemie monte jusqu'au tour 14, puis se stabilise. Chaque assaut raté use la garnison visée.
const CAMP_TURNS = 30, campHeat = C => Math.min(C.turn, 14), wearOf = (C, i) => (C.wear && C.wear[i]) || 0;
const regionBudget = (C, i) => Math.round((66 + REGIONS[i].id * 4 + campHeat(C) * 2.4) * (1 - wearOf(C, i)));
const campCap = C => 90 + C.own.reduce((a, b) => a + b, 0) * 3;
function campCfg(i, defend) {
  const C = SAVE.camp, r = REGIONS[i], rg = makeRng(i * 97 + C.turn * 13), w = rg();
  return { camp: { region: i, defend }, map: r.map || null, seed: r.seed, mode: defend ? (i % 2 ? 'waves' : 'elim') : r.mode, weather: w < 0.5 ? 'clair' : w < 0.67 ? 'nuit' : w < 0.84 ? 'pluie' : 'brouillard', player: C.side, enemy: otherTeam(C.side), diff: C.diff, enemyBudget: defend ? Math.round(56 + campHeat(C) * 2.4) : regionBudget(C, i), budget: campCap(C), events: true };
}
// Après une bataille : pertes, expérience, territoire, revenus, riposte.
function campResult(res) {
  const C = SAVE.camp, i = B.camp.region, d = B.camp.defend, out = [], L = units.filter(u => u.vet && u.owner === 'player');
  C.army.forEach(v => { if (v.out > 0) v.out--; });
  for (const u of L) {
    const v = u.vet; v.n++; v.kills += u.kills;
    const lost = !u.alive && !u.fled;
    if (lost && (u.def.trap || u.def.wall)) { C.army = C.army.filter(o => o !== v); continue; }
    if (lost && Math.random() > (res.won ? 0.45 : 0.25)) { u.lostForGood = true; C.army = C.army.filter(o => o !== v); C.dead.unshift({ by: u.killer ? (u.killer.vet ? u.killer.vet.name : u.killer.def.label) : '', name: v.name, type: v.type, lvl: v.lvl, kills: v.kills, turn: C.turn, at: REGIONS[i].n }); if (v.lvl) out.push(v.name + ' (' + u.def.label + ', niveau ' + v.lvl + ') est mort'); continue; }
    if (lost) { v.out = 1; const s = Math.random() < 0.6 && giveScar(v); out.push(v.name + ' est grièvement blessé : absent une bataille' + (s ? ', et gardera une séquelle (' + s + ')' : '')); }
    v.xp += 1 + u.kills + Math.floor(u.dealt / 7) + Math.floor(u.healed / 6);
    while (v.lvl < 3 && v.xp >= XP[v.lvl + 1]) { v.lvl++; const tr = v.lvl !== 2 && giveTrait(v); out.push(v.name + ' (' + u.def.label + ') passe niveau ' + v.lvl + (tr ? ' : ' + tr : '')); }
  }
  out.push(...foesAfter(C, REGIONS[i].n), ...bondsAfter(C, L, res.won));
  C.dead.length = Math.min(C.dead.length, 40);
  if (res.won) { if (!d) { C.own[i] = 1; if (C.wear) C.wear[i] = 0; C.log.unshift('Tour ' + C.turn + ' : ' + 'région prise, ' + REGIONS[i].n + '.'); C.money += 35; out.push('Butin : 35'); } else { C.money += 15; C.log.unshift('Tour ' + C.turn + ' : ' + 'défense réussie, ' + REGIONS[i].n + '.'); } }
  else if (d) { C.own[i] = 0; C.log.unshift('Tour ' + C.turn + ' : ' + 'région perdue, ' + REGIONS[i].n + '.'); } else { C.money += 10; C.wear = C.wear || {}; C.wear[i] = Math.min(0.3, wearOf(C, i) + 0.1); C.log.unshift('Tour ' + C.turn + ' : échec devant ' + REGIONS[i].n + ', garnison affaiblie de ' + Math.round(C.wear[i] * 100) + ' %.'); }
  C.pend = null; if (!d) endTurn(); else C.turn++;
  campOver(); save(); return out;
}
function campOver() { const C = SAVE.camp; if (C.own.every(o => o)) C.over = 'gagne'; else if (!C.own.some(o => o) || (!C.army.length && C.money < 6)) C.over = 'perdu'; else if (C.turn > CAMP_TURNS) { C.over = 'perdu'; C.late = 1; } }
function endTurn() {
  const C = SAVE.camp, inc = REGIONS.reduce((s, r) => s + (C.own[r.id] ? r.g : 0), 0); C.money += inc; C.turn++;
  C.log.unshift('Revenus : ' + inc + '.');
  const k = Math.random();
  if (k < 0.12) { C.money += 18; C.log.unshift('Un convoi de marchands rejoint ta cause : 18 de plus.'); }
  else if (k < 0.22 && C.army.length) { const t = C.side === 'hunters' ? pick(['fusilier', 'pompe', 'tranq']) : pick(['raptor', 'pachycephalosaurus', 'microraptor']), v = newVet(t); v.lvl = 1; v.xp = XP[1]; giveTrait(v); C.army.push(v); C.log.unshift(v.name + ' (' + DEFS[t].label + '), déjà aguerri, rejoint ton armée.'); }
  else if (k < 0.3) { const l = Math.min(C.money, 12); C.money -= l; C.log.unshift('Une épidémie coûte ' + l + ' en soins.'); }
  const front = REGIONS.filter(r => C.own[r.id] && r.l.some(j => !C.own[j]));
  if (front.length && C.turn > 2 && Math.random() < 0.3 + 0.1 * { facile: 0, normal: 1, difficile: 2, expert: 3 }[C.diff]) { C.pend = pick(front).id; C.log.unshift('Alerte : l\'ennemi attaque, ' + REGIONS[C.pend].n + '.'); }
  C.log.length = Math.min(C.log.length, 30);
}

// ================= Défi du jour =================
function dailyCfg() {
  const d = new Date(), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const r = makeRng(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()), P = a => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 5; i++) r();
  const player = P(['hunters', 'dinos']), enemy = r() < 0.75 ? otherTeam(player) : player, mode = P(Object.keys(MODES)), all = ROSTER[player].filter(t => !DEFS[t].waterOnly && !DEFS[t].trap && !DEFS[t].support && !DEFS[t].wall), allow = [];
  while (allow.length < 5) { const t = P(all); if (!allow.includes(t)) allow.push(t); }
  if (!allow.some(t => DEFS[t].cost <= 13)) allow[0] = player === 'hunters' ? 'fusilier' : 'raptor';
  return { daily: key, player, enemy, mode, seed: 1000 + Math.floor(r() * 9e4), weather: P(Object.keys(WEATHER)), diff: 'normal', perso: P(Object.keys(PERSO)), budget: 90 + Math.floor(r() * 4) * 10, allow, events: r() < 0.5 };
}
