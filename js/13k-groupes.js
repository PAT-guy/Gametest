// ================= Meutes, troupeaux, intimidation, charognards, cris =================
// Un groupe = les bêtes nées ensemble (b.troupe). Son bilan est refait deux fois par seconde.
const PETITS = new Set(['triceratops', 'parasaurolophus', 'stegosaurus', 'iguanodon', 'gallimimus']);
const ditUneFois = (k, t) => { CH.ditsG = CH.ditsG || {}; if (SIM || CH.ditsG[k]) return; CH.ditsG[k] = 1; say(t, 4.5); };

// ---- Cris : alarme (bref, aigu, répété), appel (long, modulé), menace (grave, roulé) ----
const HAUTEUR = u => clamp(1.9 / (u.def.radius + 0.35), 0.5, 2.6); // plus la bête est grosse, plus la voix est grave
Object.assign(SND, {
  alarmeP: (t, v) => { for (let i = 0; i < 4; i++) tone(t + i * 0.11, 0.08, v * 0.28, 'square', 1300, 1700); }, alarmeG: (t, v) => { for (let i = 0; i < 3; i++) tone(t + i * 0.2, 0.15, v * 0.35, 'sawtooth', 420, 560); },
  appelP: (t, v) => { tone(t, 0.3, v * 0.24, 'triangle', 700, 1100); tone(t + 0.36, 0.45, v * 0.24, 'triangle', 1100, 620); }, appelG: (t, v) => { tone(t, 0.7, v * 0.35, 'triangle', 170, 230); tone(t + 0.75, 0.9, v * 0.3, 'triangle', 230, 130); },
  menaceP: (t, v) => { for (let i = 0; i < 6; i++) tone(t + i * 0.07, 0.06, v * 0.25, 'sawtooth', 260 + (i % 2) * 40, 190); }, menaceG: (t, v) => { for (let i = 0; i < 8; i++) tone(t + i * 0.11, 0.12, v * 0.42, 'sawtooth', 75 + (i % 2) * 14, 48); noise(t, 0.9, v * 0.3, 'lowpass', 300, 90); },
  corne: (t, v) => { tone(t, 1.4, v * 0.4, 'triangle', 92, 118); tone(t + 0.05, 1.3, v * 0.2, 'sine', 184, 236); }, // la crête du parasaurolophus est une caisse de résonance
  piaule: (t, v) => { tone(t, 0.12, v * 0.25, 'triangle', 1900, 2500); tone(t + 0.18, 0.14, v * 0.25, 'triangle', 2100, 1500); },
});
Object.assign(BRUITS, { alarmeP: 'Alarme', alarmeG: 'Alarme', appelP: 'Appel', appelG: 'Appel', menaceP: 'Menace', menaceG: 'Menace', corne: 'Trompe de parasaurolophus', piaule: 'Petit qui appelle' });
function voix(u, k, v = 1) { // k : alarme, appel, menace
  snd(u.juv ? 'piaule' : u.type === 'parasaurolophus' && k !== 'menace' ? 'corne' : k + (u.def.radius > 1.1 ? 'G' : 'P'), u.x, u.z, v); if (!SIM) { u.anim = 0.5; u.animK = 1; }
}

// ---- Les petits ----
function ajoutePetit(mere) {
  const u = ajouteBete(mere.type, mere.x + rnd(-2, 2), mere.z + rnd(-2, 2), mere.b.troupe), k = 0.5; u.juv = true; u.def = Object.assign(Object.create(DEFS[u.type]), { radius: DEFS[u.type].radius * k, damage: 0.4, label: 'Petit ' + DEFS[u.type].label.toLowerCase() });
  u.ud = Object.assign({}, u.ud, { chest: u.ud.chest * k }); if (u.mesh) u.mesh.scale.setScalar(k); u.hp = u.maxHp = Math.max(3, u.maxHp * 0.3); u.b.tmp = 'fuit'; return u;
}
const enMarche = u => u.b.vite > time; // le récit ou une fuite lui a donné un but
function peuplePetits(L) { if (CH.C === CONTRATS.apprendre || L.length < 2 || !PETITS.has(L[0].type) || Math.random() < 0.3) return; for (let i = 0; i < (L.length > 3 ? 2 : 1); i++) ajoutePetit(L[i]); }

// ---- Bilan des groupes ----
const groupeDe = u => CH.groupes && u.b && CH.groupes[u.b.troupe];
const paisible = b => b.st === 'calme' || b.st === 'guet' || b.st === 'mange' || b.st === 'repos';
function stepGroupes(dt) {
  if ((CH.grT = (CH.grT || 0) - dt) > 0) return; CH.grT = 0.5; const G = CH.groupes = CH.groupes || {}; for (const k in G) G[k].L = [];
  for (const u of units) if (u.b && u.alive && !u.capt && u.b.troupe) (G[u.b.troupe] || (G[u.b.troupe] = { L: [], tot: 0, petits: 0 })).L.push(u);
  for (const k in G) {
    const g = G[k], L = g.L, A = L.filter(u => !u.juv); g.n = A.length; g.tot = Math.max(g.tot, g.n); g.petits = L.length - g.n; if (!L.length) continue; const tmp = (A[0] || L[0]).b.tmp;
    g.x = L.reduce((s, u) => s + u.x, 0) / L.length; g.z = L.reduce((s, u) => s + u.z, 0) / L.length; g.vu = Math.max(...L.map(u => u.b.vu)); g.calme = L.every(u => paisible(u.b));
    if (tmp !== 'chasse' && g.n >= 2) sentinelle(g, A); else g.sent = null;
    if (!g.rompu && tmp === 'chasse' && g.tot >= 3 && g.n <= g.tot / 3 && A[0].def.radius < 1.2) { g.rompu = true; for (const u of A) { u.b.cible = null; u.b.men = CH.h; u.b.gT = 0; u.b.vu = -99; etat(u, 'fuite', 10); } voix(A[0], 'appel', 0.8); ditUneFois('rompu', 'La meute est brisée. Les survivants s\'enfuient.'); }
  }
  stepCharognes(0.5);
}
// Sentinelle : une bête surveille, tête haute, pendant que les autres mangent. Elles se relaient.
function sentinelle(g, A) {
  if (!g.calme || A.some(enMarche)) { g.sent = null; return; } if (g.sent && g.sent.alive && !g.sent.capt && time < g.sentT) return;
  const L = A.filter(u => u !== g.sent && u.b.st !== 'repos'); g.sent = L.length ? pick(L) : null; g.sentT = time + rnd(14, 24); if (!g.sent) return;
  const u = g.sent, d = Math.hypot(u.x - g.x, u.z - g.z) || 1, r = 4 + u.def.radius; u.b.gx = clamp(g.x + (u.x - g.x) / d * r, -MAP + 6, MAP - 6); u.b.gz = clamp(g.z + (u.z - g.z) / d * r, -MAP + 6, MAP - 6); u.b.t = 26;
}
const estSent = u => { const g = groupeDe(u); return !!g && g.sent === u; };
function vigilance(u, front) { const g = groupeDe(u); if (!g || !g.sent || !paisible(u.b)) return front; return g.sent === u ? Math.max(front, 0.5) : front - 0.25; } // la sentinelle voit tout autour, les autres broutent
function donneAlarme(u) { // une sentinelle prévient aussi les voisins d'autres espèces
  const g = groupeDe(u); if (!g || !g.sent || time < (g.alT || 0)) return; g.alT = time + 8; voix(u, 'alarme', 1); ditUneFois('alarme', 'Alarme ! La sentinelle a prévenu tout le troupeau.');
  for (const o of units) if (o.b && o.alive && !o.capt && o.b.troupe !== u.b.troupe && o.b.st === 'calme' && o.b.tmp !== 'chasse' && hyp(o, u) < 28) { o.b.al = Math.min(0.9, o.b.al + 0.4); o.b.look = { x: CH.h.x, z: CH.h.z }; etat(o, 'guet', 4); }
}
function butCalme(u) { // le troupeau broute ensemble, les petits au centre
  const g = groupeDe(u), b = u.b; if (!g || g.n < 2 || b.tmp === 'chasse' || enMarche(u)) return null; const r = u.juv ? 2.5 : 5 + u.def.radius * 1.5;
  if (!g.but || time > g.butT) { const q = placeLibre(() => [clamp(g.x + rnd(-14, 14), -MAP + 9, MAP - 9), clamp(g.z + rnd(-14, 14), -MAP + 9, MAP - 9)], 1.5, 12); g.but = q || [g.x, g.z]; g.butT = time + rnd(25, 45); }
  return placeLibre(() => [clamp(g.but[0] + rnd(-r, r), -MAP + 6, MAP - 6), clamp(g.but[1] + rnd(-r, r), -MAP + 6, MAP - 6)], 0.6, 8);
}
function fuiteGroupe(u, m) { // tous vers le même point, chacun à sa place
  const g = groupeDe(u); if (!g || g.L.length < 2 || u.b.boite || Math.hypot(u.x - g.x, u.z - g.z) > 26) return null;
  if (!g.fui || time > g.fui.t || g.fui.m !== m) g.fui = Object.assign(pointFuite({ x: g.x, z: g.z }, m), { t: time + 1.6, m });
  const k = u.juv ? 0.25 : 0.7, q = { x: clamp(g.fui.x + (u.x - g.x) * k, -MAP + 5, MAP - 5), z: clamp(g.fui.z + (u.z - g.z) * k, -MAP + 5, MAP - 5) }; return nBlock[nav(q.x, q.z)] ? null : q;
}
function placeCercle(u, t) { // tricératops, stégosaures : les adultes se mettent entre la menace et les petits
  const g = groupeDe(u); if (!g || !g.petits || u.juv || t !== CH.h) return null; const P = g.L.filter(o => o.juv), x = P.reduce((s, o) => s + o.x, 0) / P.length, z = P.reduce((s, o) => s + o.z, 0) / P.length, A = g.L.filter(o => !o.juv), i = A.indexOf(u);
  const a = Math.atan2(t.x - x, t.z - z) + (i - (A.length - 1) / 2) * 0.95, r = 3.2 + u.def.radius, q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; if (nBlock[nav(q.x, q.z)] || Math.abs(q.x) > MAP - 5 || Math.abs(q.z) > MAP - 5) return null; ditUneFois('cercle', 'Les adultes font rempart devant leurs petits.'); return q;
}

// ---- La meute : un rabatteur se montre, les autres prennent les flancs, puis tous attaquent ----
function encercle(u, t, d) {
  const g = groupeDe(u); if (t !== CH.h || !g || g.n < 3 || g.rompu || u.def.radius > 1.2 || u.def.ranged) return null; const A = g.L.filter(o => o.b.st === 'attaque' && o.b.cible === t); if (A.length < 3) return null;
  let e = g.enc; if (!e || time - e.vu > 6 || e.ph === 'assaut' && time - e.t > 11 && A.every(o => hyp(o, t) > 6)) {
    const lead = A.reduce((a, o) => hyp(o, t) < hyp(a, t) ? o : a); e = g.enc = { ph: 'place', t: time, base: Math.atan2(lead.x - t.x, lead.z - t.z), pv: A.reduce((s, o) => s + o.hp, 0), rang: new Map() }; e.rang.set(lead.id, 0);
    A.filter(o => o !== lead).sort((a, o) => hyp(a, t) - hyp(o, t)).forEach((o, i) => e.rang.set(o.id, i + 1)); voix(lead, 'appel', 1); ditUneFois('meute', 'Ils s\'appellent. Un seul se montre : surveille tes flancs.');
  }
  e.vu = time; if (e.ph === 'assaut') return null; if (time - g.vu < 2) u.b.vu = Math.max(u.b.vu, g.vu);
  const place = o => { const r = e.rang.get(o.id) || 0, s = r ? (r % 2 ? 1 : -1) * Math.min(2.7, 1.35 + (r >> 1) * 0.55) : 0, R = r ? 12 : 10; return { x: clamp(t.x + Math.sin(e.base + s) * R, -MAP + 5, MAP - 5), z: clamp(t.z + Math.cos(e.base + s) * R, -MAP + 5, MAP - 5) }; };
  const pret = A.filter(o => { const q = place(o); return Math.hypot(q.x - o.x, q.z - o.z) < 3.5; }).length;
  if (d < 5 || time - e.t > 8 || pret >= A.length - (A.length > 4 ? 1 : 0) || A.reduce((s, o) => s + o.hp, 0) < e.pv - 1) { e.ph = 'assaut'; e.t = time; voix(u, 'menace', 1); return null; }
  const q = place(u); return nBlock[nav(q.x, q.z)] ? null : q;
}

// ---- Intimidation : le grand prédateur teste avant d'attaquer ----
function veutBluffer(u, src, blesse) { const g = groupeDe(u); return src === CH.h && !blesse && isBig(u) && u.b.tmp === 'chasse' && (!g || g.n < 2) && u.hp > u.maxHp * 0.8 && hyp(u, src) > 9; }
function stepBluff(u, dt, D) { // rend ce que la bête regarde
  const b = u.b, h = CH.h, d = hyp(u, h), B = b.bluff; B.t += dt; b.vu = time;
  const regard = Math.abs(angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw)) < 0.9; if (!regard) B.dos += dt; if (CH.court) B.dos += dt * 3; const attaque = () => { b.cible = h; b.vu = time; etat(u, 'attaque', 0); crier(u, 1.2); };
  if (d < 6.5 || B.dos > 1.6 || !h.alive) { if (h.alive) ditUneFois('bluff2', CH.court ? 'Tu as couru. Il attaque.' : d < 6.5 ? 'Trop près. Il attaque.' : 'Tu lui as tourné le dos. Il attaque.'); attaque(); return h; }
  if (B.t > B.cri) { B.cri += 2.6; voix(u, 'menace', 1.2); shake = Math.max(shake, 0.12); }
  if (B.t > B.fin) { if (Math.random() < B.p) { attaque(); return h; } b.cible = null; b.al = 0.2; b.renonce = time + 40; const q = pointFuite(u, h); b.sx = b.gx = q.x; b.sz = b.gz = q.z; b.vite = time + 8; etat(u, 'calme', 12); CH.renonces = (CH.renonces || 0) + 1; say(u.def.label + ' renonce et s\'éloigne. Tu as tenu bon.', 3.5); return null; }
  if (d > 11) D({ x: h.x, z: h.z }, 2.2); return h;
}
function lanceBluff(u) { const b = u.b; b.cible = CH.h; b.bluff = { t: 0, dos: 0, cri: 0.1, fin: rnd(6, 8.5), p: u.type === 'trex' ? 0.45 : 0.3 }; etat(u, 'bluff', 0); ditUneFois('bluff', 'Il te teste. Fais-lui face, ne cours pas, recule doucement.'); }

// ---- Charognards ----
function stepCharognes(dt) {
  for (const c of units) {
    if (!c.b || c.alive || c.juv || c.def.radius < 0.6 || c.b.fini) continue; const b = c.b; b.mort = (b.mort || 0) + dt; const va = (o, t) => { o.b.gx = c.x; o.b.gz = c.z; o.b.cible = null; o.b.vite = time + 60; etat(o, 'mange', t); }, libre = o => o.b && o.alive && !o.capt && !o.juv && (o.b.st === 'calme' || o.b.st === 'guet') && o.b.troupe !== 'visite';
    if (b.mort > 22 && !b.compy) {
      let L = units.filter(o => o.type === 'compy' && libre(o) && hyp(o, c) < 70).slice(0, 4);
      if (!L.length && (CH.charo || 0) < 3) { const q = placeLibre(() => { const a = rnd(6.28); return [clamp(c.x + Math.cos(a) * 34, -MAP + 7, MAP - 7), clamp(c.z + Math.sin(a) * 34, -MAP + 7, MAP - 7)]; }, 0.8, 60); if (q) CH.charo = (CH.charo || 0) + 1; if (q) for (let i = 0; i < 3; i++) L.push(ajouteBete('compy', q[0] + rnd(-1, 1), q[1] + rnd(-1, 1), 'charo' + CH.charo)); }
      if (L.length || b.mort > 50) b.compy = true; L.forEach(o => { va(o, 50); o.b.gave = time + 25; }); if (L.length && hyp(c, CH.h) < 45) { voix(L[0], 'appel', 0.7); ditUneFois('compy', 'Des compsognathus viennent à la carcasse. D\'autres suivront.'); }
    }
    else if (b.compy && b.mort < 130) for (const o of units) if (o.type === 'compy' && o.b && o.b.st === 'calme' && libre(o) && hyp(o, c) < 60 && !((o.b.gave || 0) > time)) { va(o, 40); o.b.gave = time + 60; } // dérangés, ils reviennent
    if (b.mort > 60) { b.fini = true; let m = null, dm = 95; for (const o of units) if (o !== c && libre(o) && o.b.tmp === 'chasse' && o.def.radius > 0.7 && hyp(o, c) < dm) { dm = hyp(o, c); m = o; } if (m) { va(m, 60); if (hyp(c, CH.h) < 60) ditUneFois('gros', 'Le sang attire un prédateur vers la carcasse.'); } }
  }
}
