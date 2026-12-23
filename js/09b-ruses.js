// ================= Ruses d'embuscade : faux cri, appât, élimination silencieuse, corps, traces =================
// Elles ne servent qu'avant l'alerte. Portée comptée depuis l'unité choisie la plus proche.
const RUSES = {
  cri: { label: 'Faux cri', key: 'G', n: 3, range: 18, r: 15, desc: 'Attire le garde éveillé le plus proche. Un garde déjà trompé se méfie.' },
  appat: { label: 'Appât', key: 'J', n: 2, range: 8, r: 13, desc: 'Attire jusqu\'à trois gardes et les distrait 20 s : ils voient deux fois moins loin.' },
  lame: { label: 'Éliminer', key: 'K', n: 3, range: 30, r: 0, desc: 'Une petite unité guette, puis tue sans bruit un petit garde endormi ou de dos. Un gros garde est blessé et neutralisé. Dans les hautes herbes, personne ne voit les corps.' },
};
let ruse = null;
function resetRuses() { ruse = { left: { cri: RUSES.cri.n, appat: RUSES.appat.n, lame: RUSES.lame.n }, bodies: [], tracks: [], t: 0, kills: 0, told: {} }; }
resetRuses();
const rusesOn = () => gameMode === 'ambush' && phase === 'battle' && !ambushAlerted;
const canKnife = u => u.alive && !u.inside && !u.def.fly && !u.def.fixed && !u.def.support && !u.def.waterOnly && u.def.radius <= 1;
const canBeKnifed = t => unawareU(t) && !t.drug && !t.def.fly && !t.def.waterOnly && !t.def.boss;
const bigGuard = t => t.def.fixed || t.def.radius > 1.1; // trop gros pour mourir d'un coup : neutralisé
const lurable = u => unawareU(u) && u.awareState !== 'dort' && !u.def.fixed && !u.def.fly && !u.def.waterOnly;
function hint(k, t) { if (!SIM && !ruse.told[k]) { ruse.told[k] = 1; say(t, 4); } }

// Renvoie '' si la ruse part, sinon la raison du refus.
function castRuse(id, p, L) {
  const R = RUSES[id]; if (!rusesOn()) return 'L\'alerte est donnée : trop tard pour ruser.'; if (ruse.left[id] <= 0) return 'Plus de réserve.';
  if (id === 'lame') {
    const t = p.awareState !== undefined && p.def ? p : null; if (!t) return 'Désigne un garde.';
    if (!canBeKnifed(t)) return t.def.label + ' : hors d\'atteinte ou déjà neutralisé.';
    const k = L.filter(canKnife).filter(u => !(u.ord.kill && u.ord.kill.alive)).sort((a, b) => hyp(a, t) - hyp(b, t))[0]; if (!k) return 'Il faut une petite unité à pied.';
    k.ord = { k: 'sneak', kill: t, tgt: t, stay: true }; k.path = null; ruse.left.lame--; return '';
  }
  if (!L.some(u => Math.hypot(u.x - p.x, u.z - p.z) <= R.range + 0.5)) return 'Trop loin : portée ' + R.range + ' m.';
  if (nBlock[nav(p.x, p.z)] || inWaterAt(p.x, p.z)) return 'Pas à cet endroit.';
  const D = o => Math.hypot(o.x - p.x, o.z - p.z), G = units.filter(o => o.owner === 'ai' && lurable(o) && D(o) < R.r).sort((a, b) => D(a) - D(b)).slice(0, id === 'cri' ? 1 : 3);
  if (id === 'cri') { snd(B.enemy === 'dinos' ? 'petitcri' : 'cri', p.x, p.z, 1.2); if (!SIM) ringFx(p.x, p.z, 4, 0xffe08a); }
  else if (!SIM) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.6), glow(B.enemy === 'dinos' ? 0xc4452e : 0xf2c14e)); m.position.set(p.x, floorY(p.x, p.z) + 0.25, p.z); addFx(m, 18); }
  for (const o of G) { o.alertLvl = Math.min(0.9, o.alertLvl + (id === 'cri' ? (o.fooled ? 0.35 : 0.1) : 0)); if (id === 'cri') o.fooled = true; o.lure = { x: p.x + rnd(-1, 1), z: p.z + rnd(-1, 1), t: id === 'cri' ? 14 : 20, eat: id === 'appat' }; o.path = null; }
  ruse.left[id]--; if (!G.length && !SIM) say('Aucun garde éveillé à portée.'); return '';
}

// Déplacement d'un garde attiré. Renvoie vrai si le garde est occupé.
function followLure(u, dt) {
  const l = u.lure; if (!l) return false;
  if (Math.hypot(l.x - u.x, l.z - u.z) > 1.6 && (l.go = (l.go || 0) + dt) < 16) { steer(u, l.x, l.z); mv.x *= 0.5; mv.z *= 0.5; return true; }
  if (l.follow) { u.lure = null; u.wP = null; return true; }
  l.on = true; l.t -= dt; if (!l.eat) turn(u, Math.sin(time * 0.45 + u.id), Math.cos(time * 0.45 + u.id), dt);
  if (l.t <= 0) { u.lure = null; u.wP = null; } return true;
}

// Approche puis coup : la petite unité vise le dos de sa proie.
function knifeMove(u, ord) {
  const t = ord.kill;
  if (!t.alive || !unawareU(t)) { u.ord = { k: 'sneak', stay: true }; return 0.5; }
  const d = hyp(u, t);
  if (d < u.def.radius + t.def.radius + 0.7) {
    if (bigGuard(t)) { // il s'effondre sans bruit et manquera le début du combat
      const h = t.hp * 0.33; t.hp -= h; u.dealt += h; t.drug = true; t.awareState = 'dort'; t.alertLvl = 0; t.lure = t.lookAt = null; ruse.kills++; floatText(t, t.team === 'hunters' ? 'SABOTÉ' : 'ENDORMI', '#8cc5d6'); u.ord = { k: 'sneak', stay: true }; return 0.5;
    }
    u.dealt += t.hp; t.silent = true; die(t, u); ruse.kills++; noiseAt(t.x, t.z, 4); floatText(t, 'SILENCE', '#8cc5d6');
    const hid = inGrass(t.x, t.z); ruse.bodies.push({ x: t.x, z: t.z, hid }); if (!hid) hint('corps', 'Corps à découvert : un garde qui le voit donnera l\'alerte.');
    u.ord = { k: 'sneak', stay: true }; return 0.5;
  }
  // il se fige quand un garde le remarque, et repart quand le doute retombe
  let eye = 0; for (const g of units) if (g.lookAt === u && unawareU(g) && !(g === t && d < 3.5)) eye = Math.max(eye, g.alertLvl);
  // il attend aussi, immobile, que sa proie lui tourne le dos
  const seen = t.awareState !== 'dort' && d > 2.4 && d < 11 * WX.stealth && ((u.x - t.x) * Math.sin(t.rot) + (u.z - t.z) * Math.cos(t.rot)) / d > -0.25;
  if (seen || (u.frozen ? eye > 0.12 : eye > 0.3)) { if (!u.frozen) floatText(u, '...', '#8cc5d6'); u.frozen = true; mv.x = mv.z = 0; return 0; } u.frozen = false;
  if (d > 3.2 && t.awareState !== 'dort') steer(u, t.x - Math.sin(t.rot) * 2, t.z - Math.cos(t.rot) * 2); else steer(u, t.x, t.z);
  return 0.95;
}
// Un corps visible inquiète un garde éveillé.
function seeBody(u) { if (u.awareState === 'dort') return 0; for (const b of ruse.bodies) if (!b.hid) { const dx = b.x - u.x, dz = b.z - u.z, d = Math.hypot(dx, dz); if (d < 9 * WX.stealth && (dx * Math.sin(u.rot) + dz * Math.cos(u.rot)) / (d || 1) > 0.3) { u.lookAt = b; return 0.4; } } return 0; }

function stepRuses(dt) {
  if (!rusesOn() || (ruse.t -= dt) > 0) return; ruse.t = 0.4;
  const T = ruse.tracks;
  if (WX.id !== 'pluie') for (const u of units) if (u.alive && u.owner === 'player' && !u.def.fly && !u.def.fixed && !u.inside && Math.hypot(u.x - (u.tkx ?? 99), u.z - (u.tkz ?? 99)) > 2.2) {
    u.tkx = u.x; u.tkz = u.z; if (inGrass(u.x, u.z) || inWaterAt(u.x, u.z)) continue;
    T.push({ id: u.id, x: u.x, z: u.z, t: time }); decal(u.x, u.z, 0.16 + u.def.radius * 0.14, 0x5a3a26);
  }
  while (T.length && time - T[0].t > 40) T.shift();
  for (const g of units) if (g.sentry && lurable(g) && !g.lure && !(g.trackT > time)) {
    const k = T.find(q => Math.hypot(q.x - g.x, q.z - g.z) < 2.2 && time - q.t < 30); if (!k) continue;
    const N = T.filter(q => q.id === k.id && q.t > k.t); if (!N.length) continue;
    const n = N[Math.min(3, N.length - 1)]; g.lure = { x: n.x, z: n.z, t: 0, follow: true }; g.alertLvl += 0.06; if (N.length < 3) g.trackT = time + 12; hint('traces', 'Une sentinelle suit les traces de ton armée.');
  }
}

// ---- Affichage : champs de vision contre une unité en approche discrète, barre des ruses ----
function drawVision() { // une seule nappe pour les gardes calmes, une orange par garde qui se doute de quelque chose
  if (!rusesOn()) return;
  const cone = u => { const s0 = 14 * 0.6 * WX.stealth * (u.sentry ? 1.25 : 1) * (u.lure && u.lure.eat && u.lure.on ? 0.5 : 1);
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, c = Math.cos(a), s = s0 * (c > 0.45 ? 1 : c > -0.35 ? 0.62 : 0.25), p = toScreen(u.x + Math.sin(u.rot + a) * s, floorY(u.x, u.z) + 0.2, u.z + Math.cos(u.rot + a) * s); i ? ox.lineTo(p.x, p.y) : ox.moveTo(p.x, p.y); } ox.closePath(); };
  const G = units.filter(u => u.alive && u.owner === 'ai' && unawareU(u) && u.awareState !== 'dort');
  ox.beginPath(); G.filter(u => u.alertLvl <= 0.4).forEach(cone); ox.fillStyle = 'rgba(255,224,138,.2)'; ox.fill();
  ox.lineWidth = 2; for (const u of G) if (u.alertLvl > 0.4) { ox.beginPath(); cone(u); ox.fillStyle = 'rgba(255,90,50,.28)'; ox.fill(); ox.strokeStyle = '#ff5a32'; ox.stroke(); }
  ox.lineWidth = 1.5;
}
let ruseKey = '';
function updateRuses() {
  const on = rusesOn(), box = $('ruses'), key = on ? JSON.stringify([ruse.left, aim]) : ''; if (key === ruseKey) return; ruseKey = key;
  box.style.display = on ? 'flex' : 'none'; if (RUSES[aim] && !on) aim = null; if (!on) return;
  box.innerHTML = Object.entries(RUSES).map(([k, R]) => `<button class="pxb mini${aim === k ? ' on' : ''}" data-r="${k}" title="${esc(R.desc)}" ${ruse.left[k] ? '' : 'disabled'}>${R.key} ${R.label} ×${ruse.left[k]}</button>`).join('');
  box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => useRuse(b.dataset.r));
}
function useRuse(id) { if (!rusesOn() || ruse.left[id] <= 0) return; aim = aim === id ? null : id; if (aim) say(RUSES[id].label + '. ' + RUSES[id].desc, 4); updateRuses(); }
