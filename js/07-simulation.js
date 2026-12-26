// ================= Simulation =================
const HP_MULT = 1; let SPEED_MULT = 0.4, CD_MULT = 3;
let units = [], timers = [], time = 0, phase = 'menu', uid = 0;
let gameMode = 'point';
const later = (t, fn) => timers.push({ t, fn });
const hyp = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);
const hostile = (a, b) => a.owner !== b.owner && a.owner !== 'neutral' && b.owner !== 'neutral';
// Combattant : unité dont la présence maintient son camp en vie.
const fighter = u => u.alive && !u.def.passive && !u.def.trap && !u.def.support;
const fighters = o => units.filter(u => u.owner === o && fighter(u));
const maxHp = u => u.maxHp;
const isBig = u => u.def.grand === undefined ? u.def.radius >= 1.9 : u.def.grand;
const kindOf = u => u.def.waterOnly ? 'eau' : u.def.swimmer ? 'nage' : u.def.radius <= 1.0 && !u.def.building ? 'petit' : 'sol';

function addUnit(type, x, z, owner, vet) {
  const def = DEFS[type], proto = protos[type] || makeProto(type);
  let mesh = null;
  if (!SIM) { mesh = makeMesh(type); if (def.scale) mesh.scale.setScalar(def.scale); mesh.userData.mat.userData.tag.value = def.trap && owner === 'ai' ? 1 : TAG[owner] || 1; scene.add(mesh); }
  const lvl = vet ? vet.lvl || 0 : 0, hp = def.hp * HP_MULT * (1 + lvl * 0.12);
  const u = {
    id: ++uid, type, def, team: def.team, owner, mesh, ud: mesh ? mesh.userData : proto, vet: vet || null, lvl,
    x, y: floorY(x, z), z, rot: owner === 'player' ? Math.PI : 0, hp, maxHp: hp, alive: true, dead: 0,
    cool: Math.random() * def.cooldown, target: null, retarget: Math.random() * 0.3, phase: Math.random() * 6, flash: 0, speedNow: 0,
    fallSide: Math.random() < 0.5 ? -1 : 1, slowT: 0, stunT: 0, strikeT: 0, mor: 100, flee: false, ord: { k: 'attack' }, path: null, pT: 0,
    abT: def.abil ? rnd(2, 6) : 0, kills: 0, dealt: 0, taken: 0, healed: 0, stuck: 0, lx: x, lz: z, lT: 0, awareState: null, alertLvl: 0, stepD: 0, fuelT: 40, landed: 0,
  };
  if (def.fly) u.y += def.hover ? 0 : def.fly;
  if (def.waterOnly) u.y = WATER_Y + 0.2;
  if (mesh) { mesh.position.set(x, u.y, z); mesh.rotation.y = u.rot; }
  if (vet) applyVet(u);
  units.push(u); return u;
}
function removeUnit(u) { if (u.mesh) scene.remove(u.mesh); const i = units.indexOf(u); if (i >= 0) units.splice(i, 1); }

// ---- Dégâts, moral, mort ----
const moraleRes = u => u.def.boss || u.def.passive ? 1 : u.team === 'dinos' ? Math.min(0.7, 0.12 + u.def.radius * 0.27) : 0.25 + u.lvl * 0.12;
function scare(u, n) { if (u.alive && !u.def.passive && !u.def.trap) u.mor = clamp(u.mor - n * (1 - moraleRes(u)) * (u.k ? u.k.mor : 1), 0, 100); }
function hurt(u, dmg, src, o = {}) {
  if (!u.alive || u.inside || u.tunnel > 0) return;
  if (src && src.lvl) dmg *= 1 + src.lvl * 0.1;
  if (src && src.k) dmg *= vetDamage(src, u);
  if (src && src.owner !== 'neutral' && PREDATORS.has(src.type) && PREY.has(u.type)) dmg *= 1.2;
  if (src && src.leaderNear) dmg *= 1.15;
  if (src && src.strikeT > 0) dmg *= 1.8;
  if (u.awareState && u.awareState !== 'engaged') { dmg *= 2.5; floatText(u, 'SURPRIS !', '#ffe08a'); wake(u, 2); scare(u, 25); }
  if (o.ranged && u.def.armor && !o.pierce) dmg *= 1 - u.def.armor;
  if (u.shellT > 0) dmg *= 0.2;
  if (u.def.hover && u.landed <= 0 && !o.ranged && !o.blast) dmg *= 0.5;
  u.hp -= dmg; u.taken += dmg; u.flash = 0.12; u.lastHit = time;
  if (src) { src.dealt += Math.min(dmg, dmg + u.hp); u.lastSrc = src; }
  scare(u, 34 * dmg / u.maxHp + 2);
  if (!SIM) { blood(u.x, u.y + u.ud.chest, u.z, Math.min(3, dmg)); if (OPT.numbers && dmg >= 0.5) floatText(u, String(Math.round(dmg * 10) / 10).replace('.', ','), u.owner === 'player' ? '#e8743b' : '#f4e8c1'); }
  if (u.hp <= 0) die(u, src);
}
function die(u, src) {
  u.alive = false; u.dead = 0; u.hp = 0; u.killer = src || null; if (u.mesh) u.mesh.userData.mat.userData.tag.value = u.b ? 0.85 : 1; if (u.bro) broFell(u);
  if (src) { src.kills++; }
  if (!SIM) {
    if (u.def.team === 'dinos') voixDe(u, 'mort', 0.9); else snd(u.team === 'hunters' ? (u.def.radius > 1 ? 'explosion' : 'cri') : u.def.radius > 1.5 ? 'roar' : u.def.radius > 0.9 ? 'moyencri' : 'petitcri', u.x, u.z, 0.8);
    if (u.def.team === 'hunters' && u.def.radius >= 1.2 && !u.def.wall) boom(u.x, u.z, 2.4, u.y);
    if (u.owner === 'player' && u.vet && u.lvl > 0) say(u.vet.name + ' est tombé au combat.');
  }
  if (u.cargo) unload(u, true);
  if (u.def.trap || u.def.passive) return;
  for (const o of units) {
    if (!o.alive || o === u) continue; const d = hyp(o, u);
    if (o.owner === u.owner) {
      if (d < 10) scare(o, 7 + Math.min(14, u.def.cost * 0.35));
      if (u.leader && o.type === u.type) { scare(o, 40); }
    } else if (d < 12 && src && o.owner === src.owner) o.mor = Math.min(100, o.mor + 6);
  }
  if (u.leader && !SIM) say((u.owner === 'player' ? 'Ton chef de meute' : 'Le chef de meute ennemi') + ' est mort (' + u.def.label + ').');
}
function blast(x, z, r, dmg, src, o = {}) {
  boom(x, z, r);
  for (const u of units) if (u.alive && hostile(u, src) && !u.def.trap && Math.hypot(u.x - x, u.z - z) < r + u.def.radius * 0.5) { hurt(u, dmg, src, { ranged: true, blast: true, pierce: o.pierce }); if (o.stun) u.stunT = Math.max(u.stunT, o.stun); scare(u, 10); }
  if (Math.random() < 0.3) ignite(x, z);
  noiseAt(x, z, 24);
}

// ---- Embuscade : vue, bruit, odeur, alerte transmise ----
const AMBUSH_CAMP = { x: 0, z: -16 }, AMBUSH_NOPLACE = 22;
let ambushAlerted = false;
const unawareU = u => u.awareState && u.awareState !== 'engaged';
function wake(u, delay = 0) {
  if (!unawareU(u)) return;
  u.awareState = 'engaged'; u.cool = Math.max(u.cool, 0) + delay; u.alertLvl = 1; u.retarget = delay; if (u.drug) { u.drug = false; u.stunT = Math.max(u.stunT, 9); }
  if (!ambushAlerted) { ambushAlerted = true; if (!SIM) { say('Repéré ! Le camp donne l\'alerte.'); snd('alerte'); } }
  // le cri d'alerte met une à deux secondes à se propager aux voisins
  later(rnd(1.5, 3), () => { if (u.alive) for (const o of units) if (o.owner === u.owner && unawareU(o) && hyp(o, u) < 8) wake(o, 1); });
}
function noiseAt(x, z, r) {
  if (gameMode !== 'ambush') return;
  for (const u of units) if (unawareU(u) && !u.drug) { const d = Math.hypot(u.x - x, u.z - z), R = r * WX.hear * (u.awareState === 'dort' ? 0.6 : 1); if (d < R) { u.alertLvl += d < R * 0.4 ? 1 : 0.3; if (u.awareState === 'dort' && u.alertLvl > 0.4) u.awareState = 'idle'; u.lookAt = { x, z }; } }
}
function perceive(u, dt) { // une sentinelle ou un dormeur cherche-t-il l'attaquant ?
  if (u.drug) return;
  let gain = seeBody(u); const busy = u.lure && u.lure.eat && u.lure.on ? 0.5 : 1;
  for (const o of units) {
    if (!o.alive || !hostile(o, u) || o.inside || o.tunnel > 0 || o.def.trap) continue;
    const dx = o.x - u.x, dz = o.z - u.z, d = Math.hypot(dx, dz); if (d > 30) continue;
    const front = (dx * Math.sin(u.rot) + dz * Math.cos(u.rot)) / (d || 1);
    let s = 14 * (front > 0.45 ? 1 : front > -0.35 ? 0.62 : 0.25) * WX.stealth;
    s *= o.speedNow < 0.05 ? (o.ord.k === 'sneak' ? 0.4 : 0.55) : o.ord.k === 'sneak' ? 0.6 : 1.9;
    if (inGrass(o.x, o.z) && !isBig(o)) s *= o.ord.k === 'sneak' || o.speedNow < 0.05 ? 0.5 : 0.8;
    s *= o.def.radius > 1.5 ? 1.2 : o.def.radius < 0.6 ? 0.9 : 1;
    if (o.k) s *= o.k.stealth; s *= busy; if (u.sentry) s *= 1.25; if (u.awareState === 'dort') s *= 0.2;
    if (d < s) { gain = Math.max(gain, 0.22 + 1.7 * (1 - d / s)); u.lookAt = o; }
    // odeur : seuls les dinosaures sentent, et seulement sous le vent de la proie
    if (!o.ord.kill && u.team === 'dinos' && o.team === 'hunters' && d < 17 * WX.smell && (-dx * wind.x - dz * wind.z) / (d || 1) > 0.55) { gain = Math.max(gain, u.awareState === 'dort' ? 0.08 : 0.2); if (!u.lookAt) u.lookAt = o; }
    if (isBig(o) && o.speedNow > 0.3 && o.ord.k !== 'sneak' && d < 13) gain = Math.max(gain, 0.35);
  }
  if (gain) u.alertLvl += gain * dt; else u.alertLvl = Math.max(0, u.alertLvl - dt * 0.12);
  if (u.awareState === 'dort' && u.alertLvl > 0.5) u.awareState = 'idle';
  if (u.alertLvl < 0.15) u.lookAt = null;
  if (u.alertLvl >= 1) wake(u, 0.8);
}

// ---- Choix de cible ----
function canHit(u, o) {
  if (o.def.hover && o.landed <= 0 && !u.def.ranged && !u.def.fly && u.ud.chest < 2.4) return false;
  if (u.def.waterOnly) return nDist[nav(o.x, o.z)] * 2 <= u.def.range + o.def.radius;
  return true;
}
function pickTarget(u) {
  let best = null, bd = Infinity;
  const smart = u.owner === 'ai' ? brain.smart : 1, vis = u.def.ranged ? Math.max(9, WX.sight) + 6 : 99;
  for (const o of units) {
    if (!o.alive || !hostile(u, o) || o.def.trap || o.inside || o.tunnel > 0 || o.type === 'caisse' || !canHit(u, o)) continue;
    const d = hyp(u, o); let s = d;
    if (o.def.wall) s += 14;
    if (o.def.building) s += u.def.ranged ? 7 : 3;
    if (d > vis) s += 20;
    if (smart) s += Math.min(5, o.hp * 0.12 * smart); // tir concentré : on achève les blessés
    if (smart > 1 && u.team === 'dinos' && (o.type === 'elite' || o.type === 'roquettes' || o.type === 'medecin')) s -= 4;
    if (u.owner === 'wild') s += rnd(4);
    if (o === u.target) s -= 1.5;
    if (s < bd) { bd = s; best = o; }
  }
  if (gameMode === 'escort' && convoy && convoy.alive && hostile(u, convoy) && best !== convoy && canHit(u, convoy) && hyp(u, convoy) < bd * 1.3 + 4) best = convoy;
  return best;
}

// ---- Déplacement ----
const mv = { x: 0, z: 0 };
const add = (x, z, k = 1) => { mv.x += x * k; mv.z += z * k; };
function toward(u, x, z, k = 1) { const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz) || 1; add(dx / d, dz / d, k); return d; }
function steer(u, gx, gz) {
  if (u.def.fly) { toward(u, gx, gz); return; }
  const kind = kindOf(u);
  if (u.path && (time > u.pT || Math.hypot(u.pgx - gx, u.pgz - gz) > 3.5)) u.path = null;
  if (!u.path) {
    if (time < (u.clearT || 0) || lineClear(u.x, u.z, gx, gz, kind)) { if (time >= (u.clearT || 0)) u.clearT = time + 0.25; toward(u, gx, gz); return; }
    u.path = findPath(u.x, u.z, gx, gz, kind); u.pgx = gx; u.pgz = gz; u.pT = time + rnd(1.8, 3.2);
  }
  const p = u.path;
  while (p.length && !p[0].cave && Math.hypot(p[0].x - u.x, p[0].z - u.z) < 1.3) p.shift();
  if (!p.length) { if (kind !== 'eau') toward(u, gx, gz, 0.6); return; }
  if (p[0].cave) { const c = p.shift(); u.tunnel = 2.4; u.tx = c.x; u.tz = c.z; return; }
  toward(u, p[0].x, p[0].z);
}
function covered(x, z) { for (const t of trees) if ((t.x - x) ** 2 + (t.z - z) ** 2 < 5.3) return true; for (const o of units) if (o.alive && o.def.wall && (o.x - x) ** 2 + (o.z - z) ** 2 < 5) return true; return false; }
function backZ(u) { return u.owner === 'player' ? 1 : -1; }

// ---- Transport ----
function load(u, auto) { // en automatique, on ne prend pas un soldat du joueur qui a reçu un ordre de marche
  u.cargo = units.filter(o => o.alive && o.owner === u.owner && ARMORLESS_FOOT(o) && !o.inside && !(auto && o.owner === 'player' && o.ord.pts && o.ord.pts.length) && hyp(o, u) < 7).sort((a, b) => hyp(a, u) - hyp(b, u)).slice(0, u.def.transport);
  u.cargo.forEach(o => { o.inside = u; if (o.mesh) o.mesh.visible = false; selection.delete(o); });
  if (!u.cargo.length) u.cargo = null; return !!u.cargo;
}
function unload(u, wreck) {
  (u.cargo || []).forEach((o, i) => { o.inside = null; const a = i * 1.25; o.x = u.x + Math.cos(a) * 2.4; o.z = u.z + Math.sin(a) * 2.4; o.y = floorY(o.x, o.z); if (o.mesh) o.mesh.visible = true; if (wreck) hurt(o, o.maxHp * 0.4, null); });
  u.cargo = null;
}

// ---- Capacités ----
function castAbility(u, x, z) {
  const id = u.def.abil, A = ABIL[id];
  if (!A || !u.alive || u.abT > 0 || u.stunT > 0 || u.inside || unawareU(u)) return false;
  if (A.kind === 'zone') { const d = Math.hypot(x - u.x, z - u.z); if (d > A.range + 0.5) return false; }
  const foe = (r, cx = x, cz = z) => { let b = null, m = r; for (const o of units) if (o.alive && hostile(u, o) && !o.def.trap && !o.inside) { const d = Math.hypot(o.x - cx, o.z - cz) - o.def.radius; if (d < m) { m = d; b = o; } } return b; };
  const lob = (r, dmg, dt, from) => {
    if (!SIM) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), glow(0x1a1c2c)), x0 = u.x, z0 = u.z, y0 = u.y + from, y1 = floorY(x, z); addFx(g, dt, { tick: e => { const k = 1 - e.life / e.max; g.position.set(lerp(x0, x, k), lerp(y0, y1, k) + Math.sin(k * 3.14) * (from > 3 ? 0 : 3.5), lerp(z0, z, k)); } }); }
    later(dt, () => blast(x, z, r, dmg, u, { pierce: true }));
  };
  if (id === 'grenade') lob(2.8, 2, 0.8, 1.4);
  else if (id === 'largage') lob(3.2, 5, 0.7, 4);
  else if (id === 'precision') { const o = foe(2.5); if (!o) return false; shoot(u, o, { sure: true, mul: 2 }); }
  else if (id === 'suppression') { for (const o of units) if (o.alive && hostile(u, o) && Math.hypot(o.x - x, o.z - z) < A.r + o.def.radius) { o.slowT = Math.max(o.slowT, 4); scare(o, 28); hurt(o, 0.5, u, { ranged: true }); } if (!SIM) for (let i = 0; i < 8; i++) later(i * 0.09, () => { const a = new THREE.Vector3(u.x, u.y + 1.3, u.z), b = new THREE.Vector3(x + rnd(-3, 3), floorY(x, z) + 0.2, z + rnd(-3, 3)); tracer(a, b, 0xffe08a); dust(b.x, b.z, 1); snd('mitraille', u.x, u.z); }); noiseAt(u.x, u.z, 20); }
  else if (id === 'murfeu') { const dx = z - u.z, dz = -(x - u.x), d = Math.hypot(dx, dz) || 1; for (let i = -2; i <= 2; i++) ignite(x + dx / d * i * 2, z + dz / d * i * 2); snd('flamme', u.x, u.z); }
  else if (id === 'trousse') { for (const o of units) if (o.alive && o.owner === u.owner && o.team === u.team && !o.def.passive && !o.def.trap && hyp(o, u) < A.r) { const h = Math.min(2, o.maxHp - o.hp); if (h > 0) { o.hp += h; u.healed += h; floatText(o, '+' + Math.round(h), '#a8cc62'); } } }
  else if (id === 'transport') { if (u.cargo) unload(u); else if (!load(u)) return false; }
  else if (id === 'charge') { const d = Math.hypot(x - u.x, z - u.z) || 1; u.dash = { dx: (x - u.x) / d, dz: (z - u.z) / d, t: Math.min(A.range, d + 3) / 11, v: 11, dmg: u.def.damage * 1.6, hit: new Set(), stun: 1.6 }; snd(isBig(u) ? 'roar' : 'moyencri', u.x, u.z); }
  else if (id === 'bond') { const o = foe(3); if (!o) return false; const d = hyp(u, o) || 1; u.dash = { dx: (o.x - u.x) / d, dz: (o.z - u.z) / d, t: Math.max(0.15, (d - o.def.radius) / 13), v: 13, dmg: u.def.damage * 2.5, hit: new Set(), stun: 0.5, jump: true }; u.dash.t0 = u.dash.t; snd('petitcri', u.x, u.z); }
  else if (id === 'rugissement') { for (const o of units) if (o.alive && hostile(u, o) && hyp(o, u) < A.r) { scare(o, 52); } snd('roar', u.x, u.z, 1.3); if (!SIM) shake = Math.max(shake, 0.5); noiseAt(u.x, u.z, 40); }
  else if (id === 'ralliement') { for (const o of units) if (o.alive && o.owner === u.owner && hyp(o, u) < A.r) { o.mor = Math.min(100, o.mor + 50); o.flee = o.flee && o.mor < 50; o.hasteT = 5; } snd('moyencri', u.x, u.z, 1.2); }
  else if (id === 'carapace') u.shellT = 5;
  else if (id === 'pietinement') { for (const o of units) if (o.alive && hostile(u, o) && !o.def.fly && !o.def.trap && hyp(o, u) < A.r + o.def.radius) { hurt(o, 3, u); o.stunT = Math.max(o.stunT, 1.5); scare(o, 15); } if (!SIM) { shake = 0.9; for (let a = 0; a < 6.28; a += 0.5) dust(u.x + Math.cos(a) * 4, u.z + Math.sin(a) * 4, 2); snd('explosion', u.x, u.z, 0.7); } noiseAt(u.x, u.z, 30); }
  if (!SIM && A.r > 1 && A.kind === 'soi' && id !== 'transport') ringFx(u.x, u.z, A.r, id === 'trousse' || id === 'ralliement' ? 0xa8cc62 : 0xe8743b);
  u.abT = A.cd; return true;
}
function ringFx(x, z, r, c) { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 28).rotateX(-Math.PI / 2), glow(c)); m.position.set(x, floorY(x, z) + 0.6, z); addFx(m, 0.6, { tick: e => m.scale.setScalar(0.1 + (1 - e.life / e.max) * r) }); }
// Déclenchement automatique, pour l'IA et pour le joueur s'il a laissé l'option active.
function autoAbility(u) {
  const id = u.def.abil; if (!id || u.abT > 0 || (u.owner === 'player' && !OPT.autoAbil && !SIM)) return;
  const A = ABIL[id], t = u.target, d = t ? hyp(u, t) : 99;
  const count = (x, z, r) => { let n = 0; for (const o of units) if (o.alive && hostile(u, o) && !o.def.trap && Math.hypot(o.x - x, o.z - z) < r) n += o.def.radius > 1.2 ? 2 : 1; return n; };
  if (id === 'transport') {
    if (u.cargo) { let n = 99; for (const o of units) if (o.alive && hostile(u, o) && !o.def.trap) n = Math.min(n, hyp(u, o)); if (n < 14 || u.hp < u.maxHp * 0.35) castAbility(u); } else if (time < 3 && u.stunT <= 0 && !u.inside && !unawareU(u) && load(u, true)) u.abT = ABIL.transport.cd;
    return;
  }
  if (id === 'trousse') { if (units.filter(o => o.alive && o.owner === u.owner && hyp(o, u) < A.r && o.hp < o.maxHp - 1.5 && !o.def.passive).length >= 2) castAbility(u); return; }
  if (id === 'ralliement') { if (units.filter(o => o.alive && o.owner === u.owner && hyp(o, u) < A.r && o.mor < 45).length >= 2) castAbility(u); return; }
  if (!t || !t.alive || u.ord.k === 'sneak') return;
  if (id === 'carapace') { if (d < 12 && u.hp < u.maxHp * 0.8) castAbility(u); return; }
  if (id === 'pietinement') { if (count(u.x, u.z, 6.5) >= 2) castAbility(u); return; }
  if (id === 'rugissement') { if (count(u.x, u.z, 11) >= 3) castAbility(u); return; }
  if (d > A.range) return;
  if (id === 'grenade' || id === 'largage' || id === 'suppression') { if (count(t.x, t.z, 3.2) >= 2) castAbility(u, t.x, t.z); return; }
  if (id === 'murfeu') { if (d > 3.5 && count(t.x, t.z, 4) >= 2) castAbility(u, t.x, t.z); return; }
  if (id === 'precision') { if (t.hp >= 3) castAbility(u, t.x, t.z); return; }
  if (id === 'charge') { if (d > 5 && d < 14 && lineClear(u.x, u.z, t.x, t.z, 'sol')) castAbility(u, t.x, t.z); return; }
  if (id === 'bond' && d > 3) castAbility(u, t.x, t.z);
}

// ---- Tir et corps à corps ----
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const SHOT = { fusilier: 'tir', elite: 'lourd', pompe: 'pompe', mitrailleur: 'mitraille', jeep: 'mitraille', helico: 'mitraille', tourelle: 'mitraille', lanceflammes: 'flamme', roquettes: 'lourd', tranq: 'flechette', dilophosaurus: 'crachat', char: 'lourd' };
const effRange = u => Math.min(u.def.range, u.def.ranged ? WX.sight : 99);
function shoot(u, t, o = {}) {
  const def = u.def, d = hyp(u, t), c = Math.cos(u.rot), s = Math.sin(u.rot), m = u.ud.muzzle;
  let p = def.accuracy + (u.k ? u.k.acc : 0) + u.lvl * 0.04 + WX.acc + clamp((u.y - t.y) * 0.04, -0.1, 0.12) - d / def.range * 0.2;
  if (covered(t.x, t.z)) p -= 0.25; if (t.def.fly) p -= 0.15; if (u.mor < 40) p -= 0.1; if (u.ord.k === 'move') p -= 0.15; if (unawareU(t)) p += 0.25;
  const hit = o.sure || Math.random() < p;
  if (!SIM) {
    _a.set(u.x + m.x * c + m.z * s, u.y + m.y, u.z - m.x * s + m.z * c); _b.set(t.x, t.y + t.ud.chest, t.z);
    if (!hit) { _b.x += rnd(-1.5, 1.5); _b.y = floorY(_b.x, _b.z) + 0.1; _b.z += rnd(-1.5, 1.5); dust(_b.x, _b.z, 1); }
    if (def.key === 'lanceflammes') { for (let i = 0; i < 7; i++) part1(_a.x, _a.y, _a.z, (_b.x - _a.x) * 2 + rnd(-1, 1), (_b.y - _a.y) * 2 + rnd(1), (_b.z - _a.z) * 2 + rnd(-1, 1), 0.45, 0.3, pick([0xffe08a, 0xe8743b, 0xc4452e]), 1, 0.7); }
    else tracer(_a, _b, def.shotColor || 0xffe08a);
    snd(SHOT[u.type] || 'tir', u.x, u.z); u.anim = 0.18; u.animK = -1;
  }
  noiseAt(u.x, u.z, def.stun ? 5 : def.key === 'lanceflammes' ? 9 : u.team === 'dinos' ? 5 : 19);
  if (!hit) return;
  const dmg = (def.falloff && d > def.range * 0.5 ? Math.ceil(def.damage / 2) : def.damage) * (o.mul || 1);
  hurt(t, dmg, u, { ranged: true, pierce: def.pierce });
  if (def.stun) { t.cool = Math.max(t.cool, 0) + def.stun; t.slowT = def.stun; }
  if (def.splash) { if (def.splash > 2.5) boom(t.x, t.z, def.splash); for (const e of units) if (e.alive && e !== t && hostile(e, u) && !e.def.trap && hyp(e, t) < def.splash) hurt(e, Math.ceil(dmg * 0.6), u, { ranged: true, pierce: def.pierce }); }
  if (def.key === 'lanceflammes' && Math.random() < 0.05) ignite(t.x, t.z);
}
function bite(u, t) {
  let dmg = u.def.damage;
  if (u.def.pack) { let n = 0; for (const o of units) if (o !== u && o.alive && o.owner === u.owner && o.type === u.type && hyp(u, o) < 8) n++; dmg *= 1 + u.def.pack * Math.min(4, n); }
  hurt(t, dmg, u); noiseAt(u.x, u.z, 7);
  if (u.def.stun) t.cool = Math.max(t.cool, 0) + u.def.stun;
  if (u.def.cleave) for (const o of units) if (o.alive && o !== t && hostile(o, u) && !o.def.trap && hyp(o, t) < u.def.cleave) hurt(o, dmg * 0.6, u);
  if (!SIM) { u.anim = 0.3; u.animK = 1; snd('morsure', u.x, u.z, 0.5 + u.def.radius * 0.3); if (isBig(u)) { shake = Math.max(shake, 0.15); dust(t.x, t.z, 4); } }
}

// ---- Un pas de simulation ----
function step(dt) {
  time += dt;
  for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); }
  if (fireCount) stepFire(dt); else flames.count = 0;
  for (let i = 0; i < units.length; i++) { const u = units[i]; if (u.alive) stepUnit(u, dt); else if (!SIM) stepCorpse(u, dt); }
}
function stepCorpse(u, dt) {
  u.dead += dt; const m = u.mesh; if (!m) return;
  if (u.def.trap) { m.visible = false; return; }
  if (u.ud.cou) {
    const k = Math.min(1, u.dead / dureeMort(u)), g = u.def.waterOnly ? WATER_Y + 0.1 : floorY(u.x, u.z);
    if (!(u.capt && u.an && u.an.couche > 0.99) && !u.acheve) animMort(u, k, g);
    if (k >= 0.95 && !u.thud) { u.thud = true; dust(u.x, u.z, isBig(u) ? 14 : 4); if (isBig(u)) { shake = Math.max(shake, 0.5); snd('pas', u.x, u.z, 1.5); } }
    if (u.dead > 25 && !(typeof CH !== 'undefined' && CH && phase === 'chasse' && u.b)) { m.position.y -= (u.dead - 25) * 0.3; if (u.dead > 32) m.visible = false; } // en chasse, la carcasse reste
    m.userData.mat.emissive.setHex(0); return;
  }
  const k = Math.min(1, u.dead * (isBig(u) ? 1.3 : 2.5)), e = k * k;
  if (u.def.building || u.def.wall) m.scale.y = Math.max(0.15, 1 - e);
  else if (u.def.team === 'hunters' && u.def.radius > 0.9) { m.rotation.z = e * 0.35 * u.fallSide; m.userData.mat.color.setHex(0x55555a); if (u.dead < 6 && Math.random() < dt * 6) puff(m.position.x, m.position.y + 1, m.position.z, 0x4a4a52, 1); }
  else m.rotation.z = e * Math.PI / 2 * u.fallSide;
  const g = u.def.waterOnly ? WATER_Y + 0.1 : floorY(u.x, u.z);
  if (m.position.y > g + 0.05) m.position.y = Math.max(g, m.position.y - 14 * dt); else m.position.y = g + (u.def.team === 'dinos' ? e * Math.min(0.9, u.def.radius * 0.35) : e * 0.15);
  if (k >= 1 && !u.thud) { u.thud = true; dust(u.x, u.z, isBig(u) ? 12 : 3); if (isBig(u)) { shake = Math.max(shake, 0.5); snd('pas', u.x, u.z, 1.5); } }
  if (u.dead > 25 && !(typeof CH !== 'undefined' && CH && phase === 'chasse' && u.b)) { m.position.y -= (u.dead - 25) * 0.3; if (u.dead > 32) m.visible = false; }
  m.userData.mat.emissive.setHex(0);
}
function stepUnit(u, dt) {
  const def = u.def;
  if (u.inside) { u.x = u.inside.x; u.z = u.inside.z; u.y = u.inside.y; return; }
  if (u.tunnel > 0) { u.tunnel -= dt; if (u.mesh) u.mesh.visible = false; if (u.tunnel <= 0) { u.x = u.tx; u.z = u.tz; u.y = floorY(u.x, u.z); u.path = u.path && u.path.length ? u.path : null; if (u.mesh) u.mesh.visible = true; dust(u.x, u.z, 3); } return; }
  u.cool -= dt; u.retarget -= dt; u.abT -= dt; u.slowT -= dt; u.stunT -= dt; u.shellT -= dt; u.hasteT -= dt;
  if (def.trap) {
    for (const o of units) if (o.alive && hostile(o, u) && !o.def.fly && !o.def.waterOnly && !o.def.fixed && !o.inside && !(o.tunnel > 0) && hyp(o, u) < def.trap.r + o.def.radius * 0.5) {
      if (def.trap.blast) blast(u.x, u.z, def.trap.blast, def.trap.damage, u, { pierce: true });
      else { hurt(o, def.trap.damage, u); o.stunT = def.trap.stun; snd('morsure', u.x, u.z, 1.2); }
      u.alive = false; u.dead = 0; break;
    }
    return;
  }
  if (def.heal) for (const o of units) if (o.alive && o !== u && o.owner === u.owner && o.team === u.team && !o.def.passive && o.hp < o.maxHp && hyp(o, u) < def.heal.radius) { const h = Math.min(o.maxHp - o.hp, def.heal.rate * dt); o.hp += h; u.healed += h; }
  const burning = !def.fly && !def.waterOnly && fire[nav(u.x, u.z)] > 0;
  if (burning) { u.burnT = (u.burnT || 0) - dt; if (u.burnT <= 0) { u.burnT = 0.6; hurt(u, 0.7, null); scare(u, 9); if (!u.alive) return; } }
  // moral
  if (!def.passive && !def.boss) {
    u.mor = Math.min(100, u.mor + dt * (u.leaderNear ? 5 : 2.6));
    if (!u.flee && u.mor < 14 && !unawareU(u) && !def.fixed) { u.flee = true; u.fleeT = time; floatText(u, 'FUITE', '#f4e8c1'); }
    if (u.flee && (u.mor > 48 || time - u.fleeT > 9)) { u.flee = false; u.mor = Math.max(u.mor, 45); }
  }
  const unaware = unawareU(u);
  if (unaware) perceive(u, dt);
  const ord = u.ord;
  // effet de surprise : l'assaut est lancé par le joueur avant que le camp ait donné l'alerte
  u.strikeT -= dt; if (ord.k === 'sneak') u.wasSneak = true; else if (u.wasSneak) { u.wasSneak = false; u.strikeT = 8; u.cool = Math.min(u.cool, 0.3); }
  if (u.retarget <= 0 || (u.target && !u.target.alive)) {
    u.retarget = 0.4 + Math.random() * 0.2;
    if (def.passive || def.support || unaware || u.owner === 'neutral') u.target = null;
    else if (ord.tgt && ord.tgt.alive && canHit(u, ord.tgt)) u.target = ord.tgt;
    else {
      if (ord.tgt) ord.tgt = null;
      u.target = pickTarget(u);
      if (u.target) { // selon le mode, ignorer ce qui est trop loin de l'objectif
        const t = u.target, d = hyp(u, t), near = d < def.range + 5;
        if (gameMode === 'point' && !near && Math.hypot(t.x - POINT.x, t.z - POINT.z) > POINT.r + 8) u.target = null;
        if (gameMode === 'escort' && convoy && convoy.alive && convoy.owner === u.owner && !near && hyp(t, convoy) > 12) u.target = null;
        if (u.zone && !near && hyp(t, u.zone) > u.zone.r) u.target = null;
        if (gameMode === 'waves' && u.owner === 'player' && !near && base && hyp(t, base) > (wave >= WAVES ? 99 : 30)) u.target = null;
      }
    }
    if (!unaware && !def.support || def.support) autoAbility(u);
    u.leaderNear = false; u.aura = 1;
    for (const o of units) if (o.alive && o !== u && o.owner === u.owner) { if (o.leader && o.type === u.type && hyp(o, u) < 9) u.leaderNear = true; if (o.k && o.k.lead && hyp(o, u) < 8) u.mor = Math.min(100, u.mor + 2); if (o.def.aura && hyp(o, u) < o.def.aura.radius) u.aura = Math.max(u.aura, o.def.aura.speed); }
    if (PREY.has(u.type)) for (const o of units) if (o.alive && hostile(o, u) && PREDATORS.has(o.type) && o.def.radius > 1.5 && hyp(o, u) < 9) scare(u, 3);
  }
  if (u.stunT > 0) { u.speedNow = 0; pose(u, dt); return; }
  if (u.dash) { stepDash(u, dt); pose(u, dt); return; }
  const inWater = !def.fly && !def.waterOnly && inWaterAt(u.x, u.z);
  mv.x = mv.z = 0; let mul = u.aura || 1, face = null;
  const t = u.target;
  if (def.hover) { // autonomie de l'hélicoptère
    if (u.landed > 0) { u.landed -= dt; if (u.landed <= 0) u.fuelT = 40; }
    else if ((u.fuelT -= dt) <= 0 && !inWaterAt(u.x, u.z)) u.landed = 10;
  }
  const grounded = def.hover && u.landed > 0;
  if (def.fearsTrex) for (const o of units) if (o.alive && o.type === 'trex' && hyp(u, o) < 7) toward(u, o.x, o.z, -1.2);

  if (def.fixed || grounded) { if (t && def.ranged && !grounded) { face = t; tryShoot(u, t); } }
  else if (burning) { let b = null, m = 9; for (let a = 0; a < 6.28; a += 0.785) for (const r of [2.5, 4.5]) { const x = u.x + Math.cos(a) * r, z = u.z + Math.sin(a) * r, c = nav(x, z); if (!nBlock[c] && !(fire[c] > 0) && r < m) { m = r; b = { x, z }; } } if (b) toward(u, b.x, b.z, 1.3); }
  else if (u.flee) {
    const s = u.lastSrc && u.lastSrc.alive && hyp(u, u.lastSrc) < 12 ? u.lastSrc : null;
    if (s) toward(u, s.x, s.z, -0.7); steer(u, clamp(u.x, -30, 30), backZ(u) * 41); mul *= 1.15;
    if (Math.abs(u.z) > 39 && u.owner !== 'wild') { u.alive = false; u.fled = true; u.dead = 40; if (u.mesh) u.mesh.visible = false; return; }
  }
  else if (unaware) wander(u, dt);
  else if (u.owner === 'neutral') { add(u.runX, u.runZ); for (const o of units) if (o.alive && o.owner !== 'neutral' && !o.def.fly && !o.def.building && hyp(o, u) < 1 + o.def.radius * 0.8 && !(u.trod && u.trod.has(o.id))) { (u.trod = u.trod || new Set()).add(o.id); hurt(o, 1, null); o.stunT = Math.max(o.stunT, 0.6); } if (Math.abs(u.x) > 43) { u.alive = false; u.fled = true; u.dead = 40; if (u.mesh) u.mesh.visible = false; return; } }
  else if (def.convoy) { if (ord.k !== 'hold') steer(u, u.x, ord.k === 'retreat' ? -escortGoalZ() : escortGoalZ() * 1.1); }
  else if (def.support) supportMove(u, ord);
  else mul *= combatMove(u, t, ord, dt, inWater);

  // écartement entre voisins
  for (const o of units) {
    if (o === u || !o.alive || o.inside || o.def.trap) continue;
    if (!!def.fly !== !!o.def.fly && !(o.def.hover && o.landed > 0)) continue;
    const dx = u.x - o.x, dz = u.z - o.z, m = def.radius + o.def.radius; if (Math.abs(dx) > m || Math.abs(dz) > m) continue;
    const d = Math.hypot(dx, dz); if (d > 0.001 && d < m) { const k = (m - d) * (o.def.fixed ? 5 : 2); add(dx / d, dz / d, def.fixed ? 0 : k); }
  }
  if (u.slowT > 0) mul *= 0.4; if (u.hasteT > 0) mul *= 1.25;
  if (inWater) mul *= def.swimmer ? 1.1 : 0.4;
  const L = Math.hypot(mv.x, mv.z);
  if (L > 0.01 && !def.fixed && !grounded) {
    const sp = def.speed * (u.k ? u.k.speed : 1) * SPEED_MULT * mul * Math.min(1, L), dx = mv.x / L, dz = mv.z / L;
    let nx = clamp(u.x + dx * sp * dt, -MAP + 3, MAP - 3), nz = clamp(u.z + dz * sp * dt, -MAP + 3, MAP - 3);
    if (!def.fly) {
      const bad = def.waterOnly ? c => nDist[c] !== 0 : c => nBlock[c], c0 = nav(u.x, u.z);
      if (!bad(c0) && bad(nav(nx, nz))) { if (!bad(nav(nx, u.z))) nz = u.z; else if (!bad(nav(u.x, nz))) nx = u.x; else { nx = u.x; nz = u.z; } }
    }
    u.x = nx; u.z = nz; u.speedNow = sp;
    const want = face || (def.ranged && t && !u.flee ? t : null);
    turn(u, want ? want.x - u.x : dx, want ? want.z - u.z : dz, dt);
    // blocage : on détecte l'absence de progression
    if (time - u.lT > 1.2) { const adv = Math.hypot(u.x - u.lx, u.z - u.lz); u.stuck = adv < sp * 0.3 ? u.stuck + 1 : 0; u.lx = u.x; u.lz = u.z; u.lT = time; if (u.stuck > 1) { u.path = null; const w = units.find(o => o.alive && o.def.wall && hostile(o, u) && hyp(o, u) < def.radius + o.def.radius + 1.2); if (w && !def.ranged) { u.target = w; u.retarget = 4; } u.sideT = time + 0.8; u.side = Math.random() < 0.5 ? 1 : -1; } }
    if (u.sideT > time && !def.waterOnly) { const x = u.x - dz * u.side * sp * dt * 0.8, z = u.z + dx * u.side * sp * dt * 0.8; if (!nBlock[nav(x, z)] || def.fly) { u.x = clamp(x, -43, 43); u.z = clamp(z, -43, 43); } }
  } else { u.speedNow = 0; if (face || t) { const f = face || t; turn(u, f.x - u.x, f.z - u.z, dt); } }
  if (!def.fly && !def.waterOnly && !def.fixed) for (const tr of trees) {
    const dx = u.x - tr.x, dz = u.z - tr.z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue;
    const d = Math.hypot(dx, dz), m = tr.r + def.radius * 0.6;
    if (d < m) { if (isBig(u) && u.speedNow > 0) { fellTree(tr, -dx, -dz); snd('arbre', tr.x, tr.z); noiseAt(tr.x, tr.z, 16); break; } if (d > 0.001) { u.x = tr.x + dx / d * m; u.z = tr.z + dz / d * m; } }
  }
  pose(u, dt);
}
function turn(u, dx, dz, dt) { let a = Math.atan2(dx, dz) - u.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); u.rot += a * Math.min(1, dt * (isBig(u) ? 5 : 11)); }
function tryShoot(u, t) {
  if (u.cool > 0 || hyp(u, t) > effRange(u) + t.def.radius || (!u.def.fly && inWaterAt(u.x, u.z))) return;
  u.cool = u.def.cooldown * CD_MULT * rnd(0.85, 1.15); shoot(u, t);
}
function stepDash(u, dt) {
  const k = u.dash; k.t -= dt; const nx = u.x + k.dx * k.v * dt, nz = u.z + k.dz * k.v * dt; u.rot = Math.atan2(k.dx, k.dz); u.speedNow = 4;
  if ((nBlock[nav(nx, nz)] && !nBlock[nav(u.x, u.z)] && !k.jump) || Math.abs(nx) > 43 || Math.abs(nz) > 43) k.t = 0; else { u.x = nx; u.z = nz; }
  if (!SIM && Math.random() < 0.5) dust(u.x, u.z, 1);
  for (const o of units) if (o.alive && hostile(o, u) && !k.hit.has(o.id) && !o.inside && !(o.def.fly && !k.jump) && hyp(o, u) < u.def.radius + o.def.radius + 0.5) { k.hit.add(o.id); if (o.def.trap) continue; hurt(o, k.dmg, u); o.stunT = Math.max(o.stunT, k.stun); scare(o, 12); if (o.def.radius < u.def.radius && !o.def.fixed) { const x = o.x + k.dx * 1.5, z = o.z + k.dz * 1.5; if (!nBlock[nav(x, z)]) { o.x = clamp(x, -43, 43); o.z = clamp(z, -43, 43); } } if (!SIM) { shake = Math.max(shake, 0.3); snd('morsure', u.x, u.z, 1); } if (k.jump) k.t = 0; }
  if (isBig(u)) for (const tr of trees) if (Math.hypot(tr.x - u.x, tr.z - u.z) < u.def.radius + 0.8) { fellTree(tr, k.dx, k.dz); snd('arbre', tr.x, tr.z); break; }
  if (k.t <= 0) { u.dash = null; u.path = null; }
}
function wander(u, dt) {
  if (u.awareState === 'dort') return;
  if (u.lookAt && u.alertLvl > 0.25) { turn(u, u.lookAt.x - u.x, u.lookAt.z - u.z, dt); return; } // il s'arrête et regarde
  if (followLure(u, dt)) return;
  u.wT = (u.wT || 0) - dt;
  if (!u.wP || u.wT <= 0) {
    if (u.sentry) { u.sA = (u.sA || rnd(6.28)) + 0.8; u.wP = { x: AMBUSH_CAMP.x + Math.cos(u.sA) * 9, z: AMBUSH_CAMP.z + Math.sin(u.sA) * 8 }; u.wT = 7; }
    else { const a = rnd(6.28), r = rnd(4); u.wP = { x: u.home.x + Math.cos(a) * r, z: u.home.z + Math.sin(a) * r }; u.wT = rnd(3, 7); }
  }
  if (Math.hypot(u.wP.x - u.x, u.wP.z - u.z) > 0.7) { const n = nav(u.wP.x, u.wP.z); if (nBlock[n] || nWater[n]) { u.wT = 0; return; } toward(u, u.wP.x, u.wP.z, 0.35); }
}
function supportMove(u, ord) {
  for (const o of units) if (o.alive && hostile(o, u) && !o.def.trap && hyp(u, o) < 6) toward(u, o.x, o.z, -0.9);
  if (ord.k === 'retreat') { if (Math.abs(u.z) < 36) steer(u, u.x, backZ(u) * 37); return; }
  if ((ord.k === 'move' || ord.k === 'amove') && ord.pts.length) { const p = ord.pts[0]; if (Math.hypot(p.x - u.x, p.z - u.z) < 1.2) { ord.pts.shift(); if (!ord.pts.length) { u.ord = { k: 'hold' }; } } else steer(u, p.x, p.z); return; }
  if (ord.k === 'hold') return;
  if (u.cargo) { const f = nearestFoe(u); if (f) steer(u, f.x, f.z); return; }
  let near = null, nd = 1e9; for (const o of units) if (fighter(o) && o !== u && o.owner === u.owner && !o.inside) { const d = hyp(u, o) + (o.hp < o.maxHp * 0.6 ? -4 : 0); if (d < nd) { nd = d; near = o; } }
  if (near && hyp(u, near) > 3.5) steer(u, near.x, near.z);
}
function nearestFoe(u) { let b = null, m = 1e9; for (const o of units) if (o.alive && hostile(u, o) && !o.def.trap && !o.def.wall && o.type !== 'caisse') { const d = hyp(u, o); if (d < m) { m = d; b = o; } } return b; }
function combatMove(u, t, ord, dt, inWater) { // renvoie un multiplicateur de vitesse
  const def = u.def, rng = effRange(u);
  let mul = 1;
  if (ord.k === 'retreat') { if (Math.abs(u.z) < 34 || Math.sign(u.z) !== backZ(u)) steer(u, clamp(u.x, -30, 30), backZ(u) * 35); if (t && def.ranged) tryShoot(u, t); return 1; }
  if ((ord.k === 'move' || ord.k === 'amove' || ord.k === 'sneak') && ord.pts && ord.pts.length) {
    const p = ord.pts[0], engage = ord.k === 'amove' && t && hyp(u, t) < (def.ranged ? rng : def.range + 6);
    if (Math.hypot(p.x - u.x, p.z - u.z) < Math.max(1.2, def.radius * 0.8) || (u.stuck > 3 && Math.hypot(p.x - u.x, p.z - u.z) < 5)) { ord.pts.shift(); if (!ord.pts.length && ord.k !== 'sneak') { u.ord = { k: ord.then || 'hold' }; return 1; } }
    else if (!engage) { steer(u, p.x, p.z); if (ord.k !== 'sneak' && t) { if (def.ranged) tryShoot(u, t); else meleeTry(u, t); } return ord.k === 'sneak' ? 0.5 : ord.pace ? Math.min(1, ord.pace / def.speed) : 1; }
  }
  if (ord.k === 'sneak') { // approche discrète : on se place sans attaquer tant que l'alerte n'est pas donnée
    if (ambushAlerted || gameMode !== 'ambush') { u.wasSneak = false; u.ord = { k: 'attack', tgt: ord.tgt }; return 1; }
    if (ord.kill) return knifeMove(u, ord);
    if (t && !ord.stay) { const d = hyp(u, t), stop = def.ranged ? rng * 0.92 : 5; if (d > stop) steer(u, t.x, t.z); } return 0.5;
  }
  if (!t) {
    if (ord.k === 'hold') return 1;
    if (gameMode === 'point') { if (Math.hypot(POINT.x - u.x, POINT.z - u.z) > POINT.r * 0.75) steer(u, POINT.x, POINT.z); }
    else if (gameMode === 'escort' && convoy && convoy.alive && convoy.owner === u.owner) { if (hyp(u, convoy) > 5) steer(u, convoy.x, convoy.z); }
    else if (u.zone) { if (hyp(u, u.zone) > u.zone.r * 0.6) steer(u, u.zone.x, u.zone.z); }
    else if (gameMode === 'waves' && u.owner === 'player' && base) { if (hyp(u, base) > 14) steer(u, base.x, base.z); }
    return 1;
  }
  const d = hyp(u, t), reach = def.range + t.def.radius;
  if (!def.ranged) {
    if (d <= reach) { meleeTry(u, t); if (d > reach * 0.8 && !t.def.fixed) toward(u, t.x, t.z, 0.4); }
    else if (ord.k === 'attack' || ord.k === 'amove' || d < reach + 6) steer(u, t.x, t.z);
    return 1;
  }
  if (d < def.keepAway && !t.def.fixed) { toward(u, t.x, t.z, -1); mul = 0.8; if (nBlock[nav(u.x + mv.x * 2, u.z + mv.z * 2)] && !def.fly) mv.x = -mv.x; }
  else if (ord.k !== 'hold') {
    if (gameMode === 'point' && !ord.tgt) { if (Math.hypot(POINT.x - u.x, POINT.z - u.z) > POINT.r * 0.9) steer(u, POINT.x, POINT.z); else if (d > rng) steer(u, t.x, t.z); }
    else if (gameMode === 'escort' && convoy && convoy.alive && convoy.owner === u.owner && hyp(u, convoy) > 8) steer(u, convoy.x, convoy.z);
    else if (d > rng * 0.97 || inWater) steer(u, t.x, t.z);
    else if (t.def.ranged && !covered(u.x, u.z) && ARMORLESS_FOOT(u)) { // face à des tireurs, on se met à couvert
      if (!u.cov || time > u.cov.t) { u.cov = { t: time + 3 }; let m = 7; for (const tr of trees) { const q = Math.hypot(tr.x - u.x, tr.z - u.z); if (q < m && Math.hypot(tr.x - t.x, tr.z - t.z) < rng - 1) { m = q; u.cov.p = tr; } } }
      if (u.cov.p && Math.hypot(u.cov.p.x - u.x, u.cov.p.z - u.z) > 1.7) steer(u, u.cov.p.x, u.cov.p.z);
    }
  }
  tryShoot(u, t);
  return mul;
}
function meleeTry(u, t) { if (u.cool <= 0 && hyp(u, t) <= u.def.range + t.def.radius && canHit(u, t)) { u.cool = u.def.cooldown * CD_MULT; bite(u, t); } }

// ---- Pose et animation ----
function pose(u, dt) {
  const def = u.def, t = u.b ? (u.b.st === 'attaque' || u.b.st === 'charge' ? u.b.cible : null) : u.target; u.dtPose = dt;
  if (def.fly) {
    const dive = !def.hover && t && t.alive && hyp(u, t) < def.range + t.def.radius + 4;
    const want = floorY(u.x, u.z) + (def.hover ? (u.landed > 0 ? 0 : def.fly) : dive ? 1.3 : def.fly);
    u.y += (want - u.y) * Math.min(1, dt * 2.5);
  } else u.y = def.waterOnly ? WATER_Y + 0.2 : floorY(u.x, u.z);
  if (SIM || !u.mesh) return;
  const m = u.mesh, ud = u.ud; let y = u.y, rx = 0;
  if (u.dash && u.dash.jump) y += Math.sin(clamp(1 - u.dash.t / u.dash.t0, 0, 1) * 3.14) * 2;
  if (u.anim > 0) { u.anim -= dt; rx = u.animK > 0 ? Math.sin(clamp(u.anim / 0.3, 0, 1) * 3.14) * 0.38 : -0.1; }
  if (def.hover && u.speedNow > 0) rx += 0.12;
  if (u.awareState === 'dort') y -= Math.min(0.5, u.ud.chest * 0.3);
  if (u.stunT > 0) m.rotation.z = Math.sin(time * 14) * 0.08; else m.rotation.z = 0;
  m.position.set(u.x, y, u.z); m.rotation.y = u.rot; m.rotation.x = rx;
  u.phase += dt * (2 + u.speedNow * 2.2);
  if (ud.cou) { animDino(u, dt, m, u.y + (u.dash && u.dash.jump ? Math.sin(clamp(1 - u.dash.t / u.dash.t0, 0, 1) * 3.14) * 2 : 0)); suitePose(u); return; }
  if (ud.tronc) { animSoldat(u, dt, m); suitePose(u); return; }
  if (ud.wings.length) { animVolant(u, dt, m); suitePose(u); return; }
  if (ud.segs.length) { animNageur(u, dt, m); suitePose(u); return; }
  const amp = Math.min(0.7, u.speedNow * 0.24);
  for (let i = 0; i < ud.legs.length; i++) ud.legs[i].rotation.x = Math.sin(u.phase) * amp * ((ud.quad ? i === 0 || i === 3 : i === 0) ? 1 : -1);
  const run = Math.min(1, u.speedNow * 0.4), idle = time * 0.7 + u.phase * 0.02 + u.x;
  for (let i = 0; i < ud.knees.length; i++) ud.knees[i].rotation.x = Math.max(0, -Math.cos(u.phase) * (i === 0 ? 1 : -1)) * amp * 1.3;
  if (ud.tail) ud.tail.rotation.y = Math.sin(u.phase * 0.9) * (0.08 + run * 0.14) + Math.sin(idle * 1.3) * 0.08;
  if (ud.head) { ud.head.rotation.y = (1 - run) * Math.sin(idle) * (t ? 0.08 : 0.35); ud.head.rotation.x = Math.sin(u.phase * 2) * 0.07 * run + (u.awareState === 'dort' ? 0.5 : 0); }
  if (ud.jaw) ud.jaw.rotation.x = u.anim > 0 ? 0.75 : 0.1 + Math.max(0, Math.sin(idle * 1.7)) * 0.08;
  for (const w of ud.wings) w.g.rotation.z = w.side * Math.sin(u.phase * 2.2) * 0.7;
  ud.segs.forEach((s, i) => { s.position.x = Math.sin(u.phase * 1.2 - i * 0.7) * 0.35 * (i / 4 + 0.3); });
  if (ud.rotor) ud.rotor.rotation.y += dt * (u.landed > 0 ? 4 : 26);
  suitePose(u);
}
function suitePose(u) { // pas lourds, poussière et éclat des coups
  const def = u.def, ud = u.ud, dt = u.dtPose || 0.016;
  if (u.speedNow > 0.2 && !def.fly && !def.waterOnly) { u.stepD += u.speedNow * dt; if (u.stepD > 1.1 + def.radius * 0.7) { u.stepD = 0; if (isBig(u)) { snd('pas', u.x, u.z, 0.35 + def.radius * 0.18); dust(u.x, u.z, 3); if (def.boss) shake = Math.max(shake, 0.25); } else if (u.speedNow > 1.6 || inWaterAt(u.x, u.z)) dust(u.x, u.z, 1); } }
  u.flash -= dt; ud.mat.emissive.setHex(u.flash > 0 ? 0x884444 : u.shellT > 0 ? 0x223344 : 0);
}
