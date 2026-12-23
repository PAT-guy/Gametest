// ================= Modes de jeu =================
const MODES = {
  point: { name: 'Tenir le point', desc: 'Garde plus d\'unités que l\'ennemi dans le cercle pendant 35 s cumulées.' },
  escort: { name: 'Escorter', desc: 'Un convoi doit atteindre la ligne verte sur l\'autre rive en 150 s.' },
  ambush: { name: 'Embuscade', desc: 'Le camp adverse, plus fort que toi, t\'ignore. Attire les gardes, élimine-les sans bruit, cache les corps dans les hautes herbes, puis charge avant l\'alerte : dégâts presque doublés pendant 8 s.' },
  elim: { name: 'Élimination', desc: 'Plus aucun ennemi debout. À 240 s, l\'armée la plus solide l\'emporte.' },
  camp: { name: 'Détruire le camp', desc: 'Rase les trois bâtiments adverses en 200 s. Une garnison les défend.' },
  waves: { name: 'Tenir les vagues', desc: 'Six vagues de plus en plus fortes. Ton bâtiment doit rester debout.' },
  boss: { name: 'Chasse au géant', desc: 'Un seul adversaire énorme et son escorte. Abats-le en 240 s.' },
};
const POINT = { x: 0, z: 0, r: 6.5 }, HOLD_GOAL = 35, TIME_LIMIT = 170, ESCORT_LIMIT = 150, ELIM_LIMIT = 240, CAMP_LIMIT = 200, WAVES = 6;
let hold = { player: 0, ai: 0 }, holder = null, convoy = null, base = null, wave = 0, waveT = 0, aqua = { player: 0, ai: 0 };
// B : réglages de la bataille en cours
let B = { player: 'hunters', enemy: 'dinos', budget: BUDGET };
const setPoint = () => { POINT.x = 0; POINT.z = MAPCFG.river ? riverZ(0) : 0; };
const campZone = () => ({ x: 0, z: -17, r: 20 });
function pointCount() { const c = { player: 0, ai: 0, wild: 0, neutral: 0 }; for (const u of units) if (u.alive && !u.def.trap && !u.def.wall && !u.inside && Math.hypot(u.x - POINT.x, u.z - POINT.z) < POINT.r + u.def.radius * 0.5) c[u.owner]++; return c; }
function stepPoint(dt) { const c = pointCount(); holder = c.player > c.ai ? 'player' : c.ai > c.player ? 'ai' : null; if (holder) hold[holder] += dt; if (!SIM) paintPoint(); }
const escortGoalZ = () => convoy && convoy.owner === 'player' ? -21 : 21;

function clearAll() {
  resetRuses();
  convoy = base = null; ambushAlerted = false; selection.clear(); timers.length = 0; clearFx();
  units.forEach(u => u.mesh && scene.remove(u.mesh)); units = [];
  zoneLines.forEach(l => scene.remove(l)); zoneLines = [];
  hold = { player: 0, ai: 0 }; holder = null; wave = 0; waveT = 0; time = 0; aqua = { player: 0, ai: 0 }; event1 = null;
}
// Place les adversaires et les objectifs. Commun au jeu et aux simulations.
function setupBattle(cfg) {
  clearAll(); B = cfg; gameMode = cfg.mode; setPoint(); initRf(); newWind();
  initBrain(cfg.diff || 'normal', cfg.perso);
  const D = DIFF[brain.diff], foesIn = campFoes(cfg), money = Math.round((cfg.enemyBudget || BUDGET) * D.mult) - foesIn.reduce((s, f) => s + DEFS[f.type].cost, 0), adapt = { foes: cfg.foes || null, smart: D.adapt };
  if (gameMode === 'ambush') {
    autoArmy(cfg.enemy, 'ai', Math.round(money * AMBUSH_MULT[cfg.enemy]), Object.assign({ cluster: { x: AMBUSH_CAMP.x, z: AMBUSH_CAMP.z, r: 6 } }, adapt));
    autoArmy(cfg.enemy, 'ai', 0, { forced: foesIn, cluster: { x: AMBUSH_CAMP.x, z: AMBUSH_CAMP.z, r: 6 } });
    const L = units.filter(u => !u.def.passive && !u.def.trap && !u.def.fixed), sleep = WX.id === 'nuit' ? 0.6 : 0.3;
    L.forEach((u, i) => { u.awareState = i < 2 && L.length > 3 ? 'idle' : Math.random() < sleep ? 'dort' : 'idle'; u.sentry = i < 2 && L.length > 3 && !u.def.fly; u.home = { x: u.x, z: u.z }; u.rot = rnd(6.28); });
    units.forEach(u => { if (u.def.fixed && !u.def.trap && !u.def.wall) { u.awareState = 'idle'; u.home = { x: u.x, z: u.z }; } });
  } else if (gameMode === 'camp') {
    const b = cfg.enemy === 'hunters' ? 'tente' : 'nid';
    [[-9, -20], [0, -23], [9, -20]].forEach(([x, z]) => { for (let k = 0; k < 60; k++) { const px = x + rnd(-1, 1) * k * 0.15, pz = z + rnd(-1, 1) * k * 0.12; if (!canPlace(b, px, pz, { x0: -30, x1: 30, z0: -34, z1: -10 })) { addUnit(b, px, pz, 'ai'); break; } } });
    autoArmy(cfg.enemy, 'ai', Math.round(money * CAMP_MULT[cfg.enemy]), adapt); autoArmy(cfg.enemy, 'ai', 0, { forced: foesIn }); units.forEach(u => { if (u.owner === 'ai' && !u.def.building) u.zone = campZone(); });
  } else if (gameMode === 'waves') {
    const b = cfg.player === 'hunters' ? 'tente' : 'nid'; for (let k = 0; k < 80 && !base; k++) { const x = rnd(-1, 1) * k * 0.15, z = 19 + rnd(-1, 1) * k * 0.12; if (!canPlace(b, x, z, playerZone())) { base = addUnit(b, x, z, 'player'); base.hp = base.maxHp = 45; } }
    rf.rate = 0.55; rf.cap = 150; waveT = 6;
  } else if (gameMode === 'boss') {
    const t = cfg.enemy === 'hunters' ? 'char' : 'titan', p = { x: 0, z: -18 };
    for (let k = 0; k < 80; k++) { const x = rnd(-1, 1) * k * 0.2, z = -18 + rnd(-1, 1) * k * 0.1; if (!canPlace(t, x, z, ZONES.ai)) { p.x = x; p.z = z; break; } }
    const u = addUnit(t, p.x, p.z, 'ai'); const f = D.mult * (cfg.enemyBudget || 100) / 100; u.hp = u.maxHp = Math.round(u.maxHp * f); autoArmy(cfg.enemy, 'ai', Math.round(16 * f), adapt);
  } else { autoArmy(cfg.enemy, 'ai', money, cfg.enemyArmy ? { forced: cfg.enemyArmy } : adapt); autoArmy(cfg.enemy, 'ai', 0, { forced: foesIn }); }
  if (gameMode === 'escort') { const o = cfg.player === 'hunters' || cfg.enemy !== 'hunters' ? 'player' : 'ai'; convoy = addUnit((o === 'player' ? cfg.player : cfg.enemy) === 'hunters' ? 'convoi' : 'matriarche', 0, o === 'player' ? 22 : -22, o); for (let x = 0; nBlock[nav(convoy.x, convoy.z)] && x < 20; x++) convoy.x = x; }
}
// Correctifs mesurés par tests/equilibrage.js, selon la faction adverse.
const AMBUSH_MULT = { hunters: 1.1, dinos: 1.2 }, CAMP_MULT = { hunters: 0.75, dinos: 1.2 }, WAVE_MULT = { hunters: 0.8, dinos: 1.5 };
function startBattle() { // chefs de meute, dernier réglage avant le combat
  phase = 'battle'; time = 0; brain.t = 0;
  for (const o of ['player', 'ai']) for (const t of PACKERS) { const L = units.filter(u => u.owner === o && u.type === t); if (L.length >= 3) { const u = L[0]; u.leader = true; u.maxHp *= 1.3; u.hp = u.maxHp; if (u.mesh) u.mesh.scale.multiplyScalar(1.15); } }
  linkVets(); launchBrain();
  if (B.events) planEvent();
}
const strength = o => units.filter(u => u.owner === o && fighter(u)).reduce((s, u) => s + u.def.cost * u.hp / u.maxHp, 0);
// Renvoie null, 'player', 'ai' ou 'draw'
function outcome() {
  const p = fighters('player').length + (rf ? rf.player.q : 0), a = fighters('ai').length + (rf ? rf.ai.q : 0);
  if (gameMode === 'point') { if (hold.player >= HOLD_GOAL) return 'player'; if (hold.ai >= HOLD_GOAL) return 'ai'; if (time >= TIME_LIMIT) return Math.abs(hold.player - hold.ai) < 0.5 ? 'draw' : hold.player > hold.ai ? 'player' : 'ai'; }
  if (gameMode === 'escort') { const co = convoy.owner, ot = co === 'player' ? 'ai' : 'player'; if (!convoy.alive) return ot; if (co === 'player' ? convoy.z <= -21 : convoy.z >= 21) return co; if (time >= ESCORT_LIMIT) return ot; return (ot === 'ai' ? a : p) ? null : co; }
  if (gameMode === 'camp') { if (!units.some(u => u.alive && u.owner === 'ai' && u.def.building)) return 'player'; return !p || time >= CAMP_LIMIT ? 'ai' : null; }
  if (gameMode === 'waves') { if (!base || !base.alive || !p) return 'ai'; return wave >= WAVES && !a ? 'player' : null; }
  if (gameMode === 'boss') { if (!units.some(u => u.alive && u.def.boss && u.owner === 'ai')) return 'player'; return !p || time >= ELIM_LIMIT ? 'ai' : null; }
  if (!a) return p ? 'player' : 'draw'; if (!p) return 'ai';
  for (const o of ['player', 'ai']) if (aqua[o] > 20) return o === 'player' ? 'ai' : 'player';
  if (time >= ELIM_LIMIT) { const s = strength('player'), t = strength('ai'); return Math.abs(s - t) < 2 ? 'draw' : s > t ? 'player' : 'ai'; }
  return null;
}
function stepBattle(dt) {
  step(dt); stepRf(dt); stepBrain(dt);
  if (gameMode === 'point') stepPoint(dt);
  if (gameMode === 'waves') stepWaves(dt);
  if (event1) stepEvent(dt);
  if (gameMode === 'ambush') stepRuses(dt);
  // un camp réduit à des nageurs hors de portée a perdu le terrain
  for (const o of ['player', 'ai']) { const L = fighters(o); aqua[o] = L.length && L.every(u => u.def.waterOnly && !u.target) ? aqua[o] + dt : 0; }
}
function stepWaves(dt) {
  if (wave >= WAVES) return;
  if (wave && !fighters('ai').length) waveT = Math.min(waveT, 5);
  waveT -= dt; if (waveT > 0) return;
  wave++; waveT = 38; const n = units.length;
  autoArmy(B.enemy, 'ai', Math.round((15 + wave * 8.5) * WAVE_MULT[B.enemy] * DIFF[brain.diff].mult * ((B.enemyBudget || 100) / 100)), { foes: typesAlive('player'), smart: DIFF[brain.diff].adapt, zone: { x0: -26, x1: 26, z0: -36, z1: -26 } });
  for (let i = n; i < units.length; i++) if (units[i].def.fixed) units[i].hp = 0, units[i].alive = false;
  if (!SIM) { say('Vague ' + wave + ' sur ' + WAVES); snd('alerte'); }
}

// ================= Événements de bataille =================
let event1 = null;
const EVENTS = {
  troupeau: { warn: 'Le sol tremble : un troupeau affolé arrive !', go() { const s = Math.random() < 0.5 ? -1 : 1, z = rnd(-9, 9); for (let i = 0; i < 9; i++) { const u = addUnit(i % 4 === 3 ? 'iguanodon' : 'gallimimus', -s * rnd(36, 42), z + rnd(-5, 5), 'neutral'); u.runX = s; u.runZ = rnd(-0.12, 0.12); u.hasteT = 60; } } },
  sauvage: { warn: 'Un T-Rex sauvage approche. Il attaque tout ce qui bouge.', go() { const s = Math.random() < 0.5 ? -1 : 1; const u = addUnit('trex', s * 38, rnd(-6, 6), 'wild'); u.hp = u.maxHp = 24; snd('roar', u.x, u.z, 1.5); } },
  orage: { warn: 'L\'orage éclate : la foudre va tomber.', go() { for (let i = 0; i < 6; i++) later(i * 2.2, () => { const x = rnd(-20, 20), z = rnd(-20, 20); if (!SIM) { postMat.uniforms.flash.value = 0.8; snd('tonnerre'); const y = floorY(x, z); for (let k = 0; k < 7; k++) { _a.set(x + (k ? rnd(-1, 1) : 0), y + k * 3, z); _b.set(x + rnd(-1, 1), y + k * 3 + 3, z); tracer(_a, _b, 0xffffff); } } ignite(x, z, true); for (const u of units) if (u.alive && !u.def.trap && Math.hypot(u.x - x, u.z - z) < 2.5) { hurt(u, 4, null); u.stunT = 1.5; } }); } },
  caisse: { warn: 'Une caisse de ravitaillement tombe au centre : premier arrivé, premier servi.', go() { let x = rnd(-9, 9), z = rnd(-4, 4); for (let k = 0; k < 40 && (inWaterAt(x, z) || nBlock[nav(x, z)]); k++) { x = rnd(-14, 14); z = rnd(-7, 7); } const u = addUnit('caisse', x, z, 'neutral'); u.y += 14; event1.crate = u; dust(x, z, 5); } },
};
function planEvent(force) { event1 = null; if (force || Math.random() < 0.7) event1 = { id: force || pick(Object.keys(EVENTS).filter(k => !(gameMode === 'ambush' && k !== 'orage'))), t: rnd(18, 50), warned: false }; }
function stepEvent(dt) {
  const e = event1; e.t -= dt;
  if (!e.warned && e.t < 4) { e.warned = true; if (!SIM) { say(EVENTS[e.id].warn, 4); snd('alerte'); } }
  if (!e.done && e.t <= 0) { e.done = true; EVENTS[e.id].go(); }
  if (e.crate && e.crate.alive) for (const u of units) if (u.alive && (u.owner === 'player' || u.owner === 'ai') && !u.def.fixed && !u.inside && hyp(u, e.crate) < u.def.radius + 1.6) { e.crate.alive = false; e.crate.dead = 30; if (e.crate.mesh) e.crate.mesh.visible = false; if (rf) { rf[u.owner].pts += 15; rf[u.owner].spent -= 15; } for (const o of units) if (o.alive && o.owner === u.owner && hyp(o, u) < 9) o.hp = Math.min(o.maxHp, o.hp + 2); if (!SIM) { say((u.owner === 'player' ? 'Caisse récupérée' : 'L\'ennemi prend la caisse') + ' : 15 points de renfort et des soins.'); snd('renfort'); } break; }
}

// ================= Tracés au sol =================
let zoneLines = [], pointRing = null, escortLine = null;
function groundLine(pts, color) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color })); scene.add(l); return l; }
const gp = (x, z, h = 0.25) => new THREE.Vector3(x, Math.max(floorY(x, z), WATER_Y) + h, z);
function zoneOutline(q, color) {
  const pts = [], edge = (xa, za, xb, zb) => { const n = Math.ceil(Math.hypot(xb - xa, zb - za)); for (let i = 0; i <= n; i++) pts.push(gp(xa + (xb - xa) * i / n, za + (zb - za) * i / n, 0.15)); };
  edge(q.x0, q.z0, q.x1, q.z0); edge(q.x1, q.z0, q.x1, q.z1); edge(q.x1, q.z1, q.x0, q.z1); edge(q.x0, q.z1, q.x0, q.z0); zoneLines.push(groundLine(pts, color));
}
function circleLine(x, z, r, color) { const p = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 2; p.push(gp(x + Math.cos(a) * r, z + Math.sin(a) * r)); } return groundLine(p, color); }
function setPointVisible(v) { if (pointRing) { pointRing.forEach(l => scene.remove(l)); pointRing = null; } if (v) { pointRing = [circleLine(POINT.x, POINT.z, POINT.r, 0xffe08a), circleLine(POINT.x, POINT.z, POINT.r - 0.5, 0xffe08a)]; } }
function paintPoint() { if (pointRing) { const c = holder === 'player' ? 0x6fb7e8 : holder === 'ai' ? 0xe8743b : 0xffe08a; pointRing.forEach(l => l.material.color.setHex(c)); } }
function setEscortLine(v) { if (escortLine) { scene.remove(escortLine); escortLine = null; } if (!v || !convoy) return; const p = []; for (let x = -22; x <= 22; x++) p.push(gp(x, escortGoalZ())); escortLine = groundLine(p, 0x8fe06a); }

// ================= Batailles simulées (équilibrage, tests) =================
function simulate(n, player, enemy, mode, o = {}) {
  const r = { player: 0, ai: 0, draw: 0, timeout: 0, time: 0 }; SIM = true;
  try {
    for (let i = 0; i < n; i++) {
      if (o.map === 'alea') buildMap(randomMap(1 + Math.floor(rnd(99999)))); else if (trees.length < 4 || fireDirty()) buildMap(MAPS[o.map || currentMap] || MAPCFG);
      setupBattle({ player, enemy, mode, diff: o.diff || 'normal', perso: o.perso, events: o.events, enemyBudget: o.enemyBudget, enemyArmy: o.enemyArmy });
      autoArmy(player, 'player', o.budget || BUDGET, o.army ? { forced: o.army } : { foes: o.smart ? typesOf('ai') : null, smart: o.smart || 0 });
      if (o.sneak) units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'sneak' }; });
      startBattle(); let w = null;
      if (o.onStart) o.onStart();
      while (!(w = outcome()) && time < 420) { if (o.tick) o.tick(); if (o.sneak && o.sneak !== true && time > o.sneak && !o._d) { units.forEach(u => { if (u.owner === 'player' && u.ord.k === 'sneak') u.ord = { k: 'attack' }; }); } stepBattle(0.05); }
      if (w) r[w]++; else r.timeout++; r.time += time;
    }
  } finally { SIM = false; }
  r.time = Math.round(r.time / n); return r;
}
const fireDirty = () => { for (let c = 0; c < NC; c++) if (burnt[c]) return true; return false; };
