// ================= Déploiement et composition des armées =================
const BUDGET = 100;
const ZONES = { player: { x0: -22, x1: 22, z0: 8, z1: 24, isPlayer: true }, ai: { x0: -22, x1: 22, z0: -24, z1: -8 } };
function playerZone() {
  if (gameMode === 'ambush') return { x0: -40, x1: 40, z0: -40, z1: 34, isPlayer: true };
  if (gameMode === 'waves') return { x0: -22, x1: 22, z0: 6, z1: 32, isPlayer: true };
  return ZONES.player;
}
const inZone = (x, z, q) => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1;
function canPlace(type, x, z, zone) {
  const def = DEFS[type];
  if (def.waterOnly) {
    if (groundY(x, z) > WATER_Y - 0.3 || nDist[nav(x, z)] !== 0) return 'Cette unité ne se déploie que dans l\'eau profonde.';
    if ((zone.isPlayer ? z < riverZ(x) - 1 : z > riverZ(x) + 1) || Math.abs(x) > 26) return 'Déploie-la dans l\'eau, de ton côté.';
  } else {
    if (!inZone(x, z, zone)) return 'Hors de ta zone de déploiement.';
    if (inWaterAt(x, z) && !def.fly) return 'Impossible de déployer dans l\'eau.';
    if (nBlock[nav(x, z)] && !def.fly) return 'Terrain trop escarpé.';
    if (gameMode === 'ambush' && zone.isPlayer && Math.hypot(x - AMBUSH_CAMP.x, z - AMBUSH_CAMP.z) < AMBUSH_NOPLACE) return 'Trop près du camp ennemi : tu serais repéré.';
  }
  if (!def.fly) for (const t of trees) if (Math.hypot(t.x - x, t.z - z) < def.radius + t.r) return 'Un arbre bloque l\'emplacement.';
  for (const o of units) if (o.alive && !o.inside && Math.hypot(o.x - x, o.z - z) < def.radius + o.def.radius + 0.2) return 'Trop près d\'une autre unité.';
  return null;
}
const hasWater = () => deepCells > 25;
function roster(team) { return ROSTER[team].filter(t => !(DEFS[t].waterOnly && (!hasWater() || gameMode === 'ambush' || gameMode === 'waves' || gameMode === 'camp'))); }

// Intérêt d'un type d'unité face à une armée connue. 1 = neutre.
function counterScore(type, foes) {
  const d = DEFS[type]; let s = 1, W = 0;
  const share = f => { let a = 0, b = 0; for (const o of foes) { const k = DEFS[o].cost; b += k; if (f(DEFS[o])) a += k; } return b ? a / b : 0; };
  const fly = share(o => o.fly), big = share(o => o.hp >= 20), swarm = share(o => o.hp <= 8), armor = share(o => o.armor), shooters = share(o => o.ranged), sniper = share(o => o.range > 20), veh = share(o => o.team === 'hunters' && o.radius > 1.1), closeR = share(o => o.ranged && o.range <= 8);
  if (d.team === 'hunters') {
    if (d.splash) s += swarm * 1.4; if (d.damage >= 3) s += big * 1.3; if (d.stun) s += big * 1.2; if (d.pierce) s += armor * 2; if (d.ranged && d.range > 12) s += fly * 0.8; if (d.trap || d.wall) s *= 1 - fly * 0.9;
  } else {
    if (d.fly) s += sniper * 1.6; if (d.speed >= 6.5) s += sniper + shooters * 0.3; if (d.armor) s += shooters * 0.8 - closeR; if (d.hp >= 20) s += closeR * 1.4 + veh; if (d.hp <= 4) s -= closeR * 0.5; if (d.ranged) s += closeR * 1.2;
  }
  return Math.max(0.15, s);
}
function chooseType(team, money, foes, smart) {
  const list = roster(team).filter(t => DEFS[t].cost <= money); if (!list.length) return null;
  const w = list.map(t => (team === 'dinos' ? 2.2 / Math.sqrt(DEFS[t].cost / 5) : HUNTER_WEIGHT[t]) * (foes && foes.length && smart ? Math.pow(counterScore(t, foes), smart) : 1));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
  return list[0];
}
// Remplit une armée. o.forced : liste imposée. o.cluster : camp regroupé. o.foes/o.smart : composition adaptée.
function autoArmy(team, owner, money, o = {}) {
  const zone = o.zone || (gameMode === 'ambush' && owner === 'player' ? playerZone() : owner === 'player' ? playerZone() : ZONES[owner]);
  const picks = o.forced ? o.forced.slice() : [];
  if (!o.forced) for (let g = 0; g < 80; g++) { const t = chooseType(team, money, o.foes, o.smart); if (!t) break; if (g > 30 && money < 9) break; picks.push(t); money -= DEFS[t].cost; }
  const side = Math.atan2(wind.z, wind.x) + (gameMode === 'ambush' ? rnd(-0.5, 0.5) : 0); // sous le vent du camp
  const near = owner === 'player' ? zone.z0 : zone.z1, far = owner === 'player' ? zone.z1 : zone.z0, out = [];
  for (const p of picks) {
    const t = typeof p === 'string' ? p : p.type, vet = typeof p === 'string' ? null : p, d = DEFS[t], back = (d.ranged && t !== 'pompe') || d.support;
    for (let k = 0; k < 90; k++) {
      let x, z;
      if (d.waterOnly) { x = rnd(-20, 20); z = riverZ(x) + (owner === 'player' ? 1 : -1) * rnd(2.5); }
      else if (o.cluster) { const r = o.cluster.r + k * 0.06; x = o.cluster.x + rnd(-r, r); z = o.cluster.z + rnd(-r, r); }
      else if (gameMode === 'ambush' && owner === 'player') { const a = side + rnd(-0.7, 0.7) * (1 + k * 0.05), q = AMBUSH_NOPLACE + (back ? rnd(6, 16) : rnd(1, 8)); x = clamp(AMBUSH_CAMP.x + Math.cos(a) * q, -39, 39); z = clamp(AMBUSH_CAMP.z + Math.sin(a) * q, -39, 33); }
      else { x = rnd(zone.x0 + 2, zone.x1 - 2); z = lerp(near, far, d.wall || d.trap ? rnd(0.02, 0.2) : back ? rnd(0.5, 0.95) : rnd(0.05, 0.5)); }
      if (!canPlace(t, x, z, zone)) { out.push(addUnit(t, x, z, owner, vet)); break; }
    }
  }
  autoArmy.last = out; return money;
}
const typesOf = owner => units.filter(u => u.owner === owner && !u.def.passive).map(u => u.type);

// ================= Général adverse =================
const DIFF = {
  facile: { name: 'Facile', mult: 0.8, smart: 0, adapt: 0 },
  normal: { name: 'Normal', mult: 1, smart: 1, adapt: 0.4 },
  difficile: { name: 'Difficile', mult: 1.07, smart: 2, adapt: 0.8 },
  expert: { name: 'Expert', mult: 1.17, smart: 2, adapt: 1.8 },
};
const PERSO = {
  assaut: { name: 'Fonceur', desc: 'attaque tout droit, sans réserve', flank: 0, wait: 0 },
  fourbe: { name: 'Renard', desc: 'contourne et frappe les tireurs dans le dos', flank: 0.45, wait: 0 },
  prudent: { name: 'Mur', desc: 'attend, protège ses blessés, achète des renforts', flank: 0.15, wait: 14 },
  meute: { name: 'Meneur', desc: 'avance groupé au rythme du plus lent', flank: 0, wait: 0, group: true },
};
let brain = { smart: 1, perso: 'assaut', diff: 'normal', t: 0 };
function initBrain(diff, perso) { brain = { smart: DIFF[diff].smart, diff, perso: perso || pick(Object.keys(PERSO)), t: 0, waitT: 0 }; }
function launchBrain() {
  const P = PERSO[brain.perso], mine = units.filter(u => u.owner === 'ai' && !u.def.passive && !u.def.fixed && !u.def.waterOnly);
  if (['ambush', 'camp', 'boss', 'waves'].includes(gameMode)) return;
  if (P.flank && brain.smart) mine.forEach(u => {
    if (Math.random() < P.flank && !u.def.support && u.def.speed >= 4) { const s = u.x < 0 ? -1 : 1; u.ord = { k: 'amove', then: 'attack', pts: [{ x: s * 30, z: -6 }, { x: s * 28, z: 14 }] }; }
  });
  if (P.wait && gameMode === 'elim') { brain.waitT = P.wait; mine.forEach(u => { if (u.ord.k === 'attack') u.ord = { k: 'hold' }; }); }
}
function stepBrain(dt) {
  brain.t -= dt; if (brain.t > 0) return; brain.t = 0.8;
  const mine = units.filter(u => u.owner === 'ai' && u.alive && !u.def.passive && !u.def.trap);
  if (brain.waitT > 0) { brain.waitT -= 0.8; if (brain.waitT <= 0 || mine.some(u => u.hp < u.maxHp)) { brain.waitT = 0; mine.forEach(u => { if (u.ord.k === 'hold') u.ord = { k: 'attack' }; }); } }
  if (brain.smart && gameMode !== 'ambush') for (const u of mine) { // les blessés décrochent quelques secondes
    if (!u.backed && u.hp < u.maxHp * 0.3 && !u.def.fixed && !u.def.boss && !u.def.support && (brain.perso === 'prudent' || brain.smart > 1) && mine.length > 3 && u.mor < 70) {
      u.backed = true; const o = u.ord; u.ord = { k: 'retreat' }; later(7, () => { if (u.alive) u.ord = o.k === 'retreat' ? { k: 'attack' } : o; });
    }
  }
  if (PERSO[brain.perso].group && brain.smart && gameMode === 'elim') { // les rapides attendent le gros de la troupe
    const g = mine.filter(u => !u.def.fly && !u.def.fixed && !u.def.waterOnly && !u.def.support && u.ord.k !== 'retreat'); if (g.length > 2) { const m = g.reduce((s, u) => s + u.z, 0) / g.length, hot = g.some(u => u.hp < u.maxHp || (u.target && hyp(u, u.target) < 9)); g.forEach(u => { u.ord = { k: !hot && u.z > m + 5 ? 'hold' : 'attack' }; }); }
  }
}

// ================= Renforts =================
// Chaque camp gagne des points pendant la bataille et peut en dépenser 40 au plus (sauf modes spéciaux).
let rf = null;
function initRf() { rf = { player: { pts: 0, spent: 0, q: 0 }, ai: { pts: 0, spent: 0, q: 0, want: null }, cap: 40, rate: 0.4 }; }
const rfOn = () => rf && OPT.reinf !== false && gameMode !== 'ambush' && !(B.camp && B.noRf);
function buyRf(owner, type) {
  const r = rf[owner], d = DEFS[type]; if (!rfOn() || d.cost > r.pts || r.spent + d.cost > rf.cap) return false;
  r.pts -= d.cost; r.spent += d.cost; r.q++;
  if (owner === 'player' && !SIM) snd('renfort');
  later(3, () => {
    r.q--; if (phase !== 'battle') return;
    const s = backZ({ owner }), z0 = gameMode === 'waves' && owner === 'player' ? 34 : 30;
    for (let k = 0; k < 60; k++) {
      const x = rnd(-16, 16), z = d.waterOnly ? riverZ(x) + s * rnd(2.5) : s * (z0 + rnd(5));
      if (d.waterOnly ? nDist[nav(x, z)] === 0 : !nBlock[nav(x, z)] && !nWater[nav(x, z)] && !trees.some(t => Math.hypot(t.x - x, t.z - z) < d.radius + 1)) { const u = addUnit(type, x, z, owner); u.reinf = true; u.ord = { k: owner === 'player' && !SIM && armyOrder === 'hold' ? 'hold' : 'attack' }; dust(x, z, 6); if (gameMode === 'camp' && owner === 'ai') u.zone = campZone(); break; }
    }
  });
  return true;
}
function stepRf(dt) {
  if (!rfOn()) return;
  for (const o of ['player', 'ai']) { const r = rf[o]; r.pts = Math.min(60, r.pts + dt * rf.rate * (o === 'ai' ? DIFF[brain.diff].mult : 1)); }
  for (const o of SIM ? ['player', 'ai'] : ['ai']) {
    const r = rf[o], left = rf.cap - r.spent; if (left < 5 || (gameMode === 'waves' || gameMode === 'boss') && o === 'ai') continue;
    const team = o === 'ai' ? B.enemy : B.player;
    if (!r.want) { r.want = chooseType(team, left, typesAlive(o === 'ai' ? 'player' : 'ai'), o === 'ai' ? brain.smart : 0); if (r.want && DEFS[r.want].fixed) r.want = null; }
    if (r.want && r.pts >= DEFS[r.want].cost) { buyRf(o, r.want); r.want = null; }
  }
}
const typesAlive = owner => units.filter(u => u.owner === owner && fighter(u)).map(u => u.type);
