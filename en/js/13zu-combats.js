// ================= Combats : une attaque propre à chaque espèce, annoncée par un geste, et des corps qui réagissent là où on les touche =================
// arme : durée du geste qui prévient ; loin : allonge en plus de la portée ; arc : cosinus de l'angle couvert (-1 = tout autour) ; k : dégâts ; effet sur le chasseur
const ATTAQUES = {
  trex: [{ n: 'happe', arme: 0.8, loin: 0.8, arc: 0.45, k: 1.15 }, { n: 'tete', arme: 0.65, loin: 0.4, arc: -0.1, k: 0.6, effet: 'terre' }],
  spinosaurus: [{ n: 'griffe', arme: 0.7, loin: 1, arc: 0.1, k: 0.8, effet: 'sang' }, { n: 'happe', arme: 0.7, loin: 0.6, arc: 0.45, k: 1 }],
  allosaurus: [{ n: 'happe', arme: 0.5, loin: 0.5, arc: 0.4, k: 0.7, suite: true }, { n: 'griffe', arme: 0.55, loin: 0.3, arc: 0.1, k: 0.7, effet: 'sang' }],
  raptor: [{ n: 'bond', arme: 0.42, k: 1.1, effet: 'terre' }, { n: 'griffe', arme: 0.36, loin: 0, arc: 0.2, k: 0.9, effet: 'sang' }],
  deinonychus: [{ n: 'bond', arme: 0.38, k: 1.05, effet: 'terre' }, { n: 'griffe', arme: 0.34, loin: 0, arc: 0.2, k: 0.9, effet: 'sang' }],
  stegosaurus: [{ n: 'queue', arme: 0.75, loin: 1.6, arc: -1, k: 1.25, effet: 'sang' }], ankylosaurus: [{ n: 'queue', arme: 0.85, loin: 1.4, arc: -1, k: 1.35, effet: 'terre' }],
  brachiosaurus: [{ n: 'pietine', arme: 1, loin: 1.5, arc: -1, k: 1.3, effet: 'terre' }], iguanodon: [{ n: 'griffe', arme: 0.6, loin: 0.2, arc: 0.3, k: 1, effet: 'sang' }],
  pachycephalosaurus: [{ n: 'tete', arme: 0.55, loin: 0.3, arc: 0.3, k: 0.9, effet: 'terre' }], parasaurolophus: [{ n: 'queue', arme: 0.65, loin: 0.8, arc: -1, k: 0.9, effet: 'terre' }],
};
const PARADE = { happe: "The head pulls back: it's going to bite. Dodge sideways.", tete: "It swings its head: back away.", griffe: "It rears up: back away, the claws come from the side.", bond: "It crouches: it's going to leap. Dodge sideways.", queue: "It turns its back on you: the tail sweeps everything. Get away.", pietine: "It lifts its feet: move aside, the ground is going to shake." };
const DUREE_COUP = 0.55; // le geste qui frappe, une fois l'élan pris
const attaqueDe = (u, d, port) => { const L = ATTAQUES[u.type]; if (!L) return null; const M = L.filter(a => a.n !== 'bond'), dos = u.b.att; return M.length > 1 && dos && dos.n === M[0].n && !SIM && Math.random() < 0.6 ? M[1] : M.length > 1 && Math.random() < 0.35 ? M[1] : M[0]; };
const bondPossible = (u, t, d) => { const L = ATTAQUES[u.type], b = u.b; return !!L && L[0].n === 'bond' && u.cool <= 0 && d > 3.2 && d < 7 && !b.boite && time > (b.bondT || 0) && !masque(u, t) && Math.cos(Math.atan2(t.x - u.x, t.z - u.z) - u.rot) > 0.85; };
function prepareAttaque(u, t, d, port) {
  const b = u.b, a = b.att = bondPossible(u, t, d) && d > port ? ATTAQUES[u.type][0] : attaqueDe(u, d, port); b.mord = a ? a.arme : isBig(u) ? 0.62 : 0.34; if (a && a.n === 'bond') b.bondT = time + rnd(5, 9);
  if (SIM) return; if (a && a.n !== 'happe') { u.gst = { n: a.n, t: 0, arme: a.arme, d: a.arme + DUREE_COUP, c: Math.random() < 0.5 ? -1 : 1 }; } else { u.anim = b.mord; u.animK = 1; if (a) u.gst = { n: 'happe', t: 0, arme: a.arme, d: a.arme + 0.35, c: 1 }; }
  if (isBig(u) || a && a.n === 'bond') voixDe(u, 'menace', isBig(u) ? 1.1 : 0.7); if (a && t === CH.h && !SAVE.chasse.parades) SAVE.chasse.parades = {}; if (a && t === CH.h && !SAVE.chasse.parades[a.n]) { SAVE.chasse.parades[a.n] = 1; say(PARADE[a.n], 3); }
}
function lanceAttaque(u, t, d, port) { // l'élan est fini : le coup part là où la bête regardait
  const b = u.b, a = b.att, fr = ((t.x - u.x) * Math.sin(u.rot) + (t.z - u.z) * Math.cos(u.rot)) / (d || 1); u.cool = u.def.cooldown * 1.5 * rnd(0.9, 1.2);
  if (!a) { if (d < port * 1.12 && fr > 0.3) frapper(u, t); return; }
  if (a.n === 'bond') { b.saut = { t: 0.42, x: Math.sin(u.rot), z: Math.cos(u.rot), v: clamp((d + 0.8) / 0.42, 8, 17), a }; return; }
  if (a.n === 'pietine' && !SIM) { shake = Math.max(shake, 0.7); dust(u.x, u.z, 16); snd('pas', u.x, u.z, 1.8); } if ((a.n === 'queue' || a.n === 'griffe') && !SIM) snd('fouet', u.x, u.z, isBig(u) ? 1 : 0.6);
  if (d < port * 1.12 + a.loin && fr > a.arc) frappeEspece(u, t, a);
  if (a.suite && !b.enchaine && t.alive) { b.enchaine = true; u.cool = 0.25; } else b.enchaine = false; // l'allosaure mord deux fois
}
function frappeEspece(u, t, a) {
  const pv = t.hp; frapper(u, t, a.k); if (t !== CH.h || t.hp >= pv || !t.alive) return;
  if (a.effet === 'terre') { CH.terre = a.n === 'bond' ? 1.15 : 0.95; CH.terreC = Math.random() < 0.5 ? -1 : 1; CH.vise = false; CH.depece = null; const d = hyp(u, t) || 1; CH.jete = { x: (t.x - u.x) / d, z: (t.z - u.z) / d, v: 7 }; if (!SIM) snd('sourd', t.x, t.z, 1); }
  else if (a.effet === 'sang' && CH.D !== CH_DIFF.facile) { if (!CH.plaie && !SIM) say("You're bleeding. A bandage stops it.", 3.5); CH.plaie = 9; CH.plaieT = 3; }
}
function stepBond(u, dt) { // en l'air : la bête file droit, une esquive la fait passer à côté
  const b = u.b, s = b.saut, t = b.cible; s.t -= dt; const x = clamp(u.x + s.x * s.v * dt, -MAP + 4, MAP - 4), z = clamp(u.z + s.z * s.v * dt, -MAP + 4, MAP - 4);
  if (!nBlock[nav(x, z)] && !trees.some(q => Math.hypot(q.x - x, q.z - z) < q.r + u.def.radius * 0.5)) { u.x = x; u.z = z; } else s.t = 0;
  if (t && t.alive && !s.ok && hyp(u, t) < u.def.radius + t.def.radius + 0.45) { s.ok = true; frappeEspece(u, t, s.a); s.t = Math.min(s.t, 0.05); }
  if (s.t <= 0) { b.saut = null; if (!s.ok) { u.stunT = Math.max(u.stunT, 0.55); u.cool = Math.max(u.cool, 0.9); } if (!SIM) dust(u.x, u.z, 4); } u.speedNow = 6; poseBete(u, dt);
}
// ---- Le chasseur à terre, et celui qui saigne ----
const _heroCombat = stepHero; stepHero = function (dt, I) {
  const h = CH.h;
  if (CH.terre > 0) { CH.terre -= dt; CH.bas = true; CH.vise = false; CH.cd = Math.max(CH.cd, 0.25); I = { x: 0, y: 0, court: false }; if (CH.jete) { bouge(h, CH.jete.x * CH.jete.v * dt, CH.jete.z * CH.jete.v * dt); if ((CH.jete.v -= dt * 16) <= 0) CH.jete = null; } if (CH.terre <= 0) { CH.bas = false; CH.jete = null; } }
  if (CH.plaie > 0) { CH.plaie -= dt; if ((CH.plaieT -= dt) <= 0 && h.alive) { CH.plaieT = 3; h.hp -= 0.5; if (!SIM) goutteSang(h, h.x + rnd(-0.2, 0.2), h.z + rnd(-0.2, 0.2), 0.16); if (h.hp <= 0) { h.hp = 0.5; CH.plaie = 0; } } } // une plaie affaiblit, elle n'achève pas
  return _heroCombat(dt, I);
};
const _esqCombat = esquive; esquive = function (I) { return CH && CH.terre > 0 ? false : _esqCombat(I); };
const _soinCombat = soigner; soigner = function () { if (CH && CH.plaie > 0 && CH.h.alive && CH.soins > 0 && CH.h.hp >= CH.h.maxHp) CH.h.hp = CH.h.maxHp - 0.1; const r = _soinCombat(); if (r) CH.plaie = 0; return r; };

// ---- Là où la balle entre : la bête trébuche, tombe, casse sa charge ou s'essouffle ----
const _toucheCombat = toucher; toucher = function (u, q) {
  const v0 = u.speedNow || 0, pv = u.hp, charge = u.b && (u.b.st === 'charge' || u.b.st === 'elan'); const r = _toucheCombat(u, q), b = u.b; if (!b || !u.alive || u.capt || u.def.fly || u.def.waterOnly) return r; const perdu = pv - u.hp, part = perdu / u.maxHp;
  if (q.zone === 'patte' && v0 > 3.2 && time > (b.chuteT || 0) && part > (isBig(u) ? 0.09 : 0.12)) { b.chuteT = time + 9; b.terre = isBig(u) ? 2.3 : 1.6; b.terre0 = b.terre; b.mord = 0; b.saut = null; u.stunT = Math.max(u.stunT, b.terre); if (charge) etat(u, 'menace', 3); if (!SIM) { floatText(u, "IT FALLS", '#ffe08a'); dust(u.x, u.z, isBig(u) ? 12 : 5); if (isBig(u)) { shake = Math.max(shake, 0.4); snd('pas', u.x, u.z, 1.4); } } }
  else if (charge && part > 0.2) { b.mord = 0; etat(u, 'menace', 2.6); u.stunT = Math.max(u.stunT, 1); floatText(u, "CHARGE BROKEN", '#ffe08a'); }
  else if (q.zone === 'poumon' && !b.souffleC) { b.souffleC = true; floatText(u, "IT'S WINDED", '#ffb0a0'); }
  if (b.mord > 0 && part > 0.12 && !isBig(u)) { b.mord = 0; u.gst = null; u.cool = Math.max(u.cool, 0.7); } // un petit prédateur touché perd son élan
  return r;
};
const _marcheCombat = marcher; marcher = function (u, gx, gz, sp, face, direct, dt) { const b = u.b; if (b.terre > 0) { b.terre -= dt; sp = 0; face = null; } return _marcheCombat(u, gx, gz, b.souffleC ? sp * 0.8 : sp, face, direct, dt); };

// ---- Les gestes, ajoutés par-dessus la marche ----
const _animCombat = animDino; animDino = function (u, dt, m, sol) {
  _animCombat(u, dt, m, sol); const b = u.b, ud = u.ud, G = u.gst; if (!b) return; const lh = (ud.lh || 1) * (m.scale.y || 1), y0 = sol === undefined ? u.y : sol;
  if (G) {
    G.t += dt; if (G.t >= G.d || u.stunT > 0.3) u.gst = null; else {
      const e = smooth(0, 0.7, G.t / G.arme), f = clamp((G.t - G.arme) / (G.d - G.arme), 0, 1), p = G.t < G.arme ? 0 : 1, coup = p ? Math.sin(Math.min(1, f * 1.6) * Math.PI / 2) : 0, fin = 1 - smooth(0.55, 1, f), c = G.c;
      if (G.n === 'happe') { ud.cou.rotation.x -= 0.22 * e * (1 - p); if (p) { ud.cou.rotation.x += 0.3 * coup * fin; m.rotation.x += 0.1 * coup * fin; } }
      else if (G.n === 'tete') { ud.cou.rotation.y += c * lerp(0.95 * e, -1.05, coup) * fin; ud.cou.rotation.x += 0.18 * e * fin; m.rotation.y += c * lerp(0.22 * e, -0.3, coup) * fin; if (ud.head) ud.head.rotation.z += c * 0.35 * e * fin; }
      else if (G.n === 'queue') { m.rotation.y += c * lerp(0.75 * e, -2.0, coup) * fin; ud.qs.forEach((q, i) => { q.rotation.y += c * lerp(0.35 * e, -0.55, coup) * fin * (1 + i * 0.2); q.rotation.x -= 0.1 * e * fin; }); ud.cou.rotation.y += c * -0.4 * e * fin; m.position.y -= lh * 0.06 * e * fin; }
      else if (G.n === 'griffe') { m.rotation.x += lerp(-0.34 * e, 0.24, coup) * fin; m.rotation.z += c * lerp(0.1 * e, -0.22, coup) * fin; ud.cou.rotation.x += lerp(0.12 * e, -0.2, coup) * fin; m.position.y += lh * 0.1 * e * (1 - coup); if (ud.jaw) ud.jaw.rotation.x = Math.max(ud.jaw.rotation.x, 0.5 * e * fin); }
      else if (G.n === 'pietine') { m.rotation.x += lerp(-0.42 * e, 0.08, coup) * fin; m.position.y += lh * 0.34 * e * (1 - coup); for (let i = 0; i < 2 && i < ud.legs.length; i++) { ud.legs[i].rotation.x += -0.8 * e * (1 - coup); if (ud.knees[i]) ud.knees[i].rotation.x += 0.7 * e * (1 - coup); } }
      else if (G.n === 'bond') { m.position.y += -lh * 0.32 * e * (1 - p) + (p ? Math.sin(Math.min(1, f * 1.3) * Math.PI) * lh * 1.1 : 0); m.rotation.x += p ? -0.35 * (1 - f * 1.6) * fin : 0.12 * e; ud.cou.rotation.x += p ? -0.2 : 0.4 * e; if (p) { for (let i = 0; i < ud.legs.length; i++) { ud.legs[i].rotation.x = lerp(ud.legs[i].rotation.x, -1.15, coup * fin); if (ud.knees[i]) ud.knees[i].rotation.x = lerp(ud.knees[i].rotation.x, 0.5, coup * fin); } if (ud.jaw) ud.jaw.rotation.x = 0.7 * fin; } }
    }
  }
  if (b.terre > 0) { // couchée sur le flanc, elle bat des pattes puis se relève
    const T = b.terre0 - b.terre, k = smooth(0, 0.32, T) * smooth(0, 0.6, b.terre), c = u.fallSide || 1; m.rotation.z = lerp(m.rotation.z, 1.25 * c, k); m.rotation.x = lerp(m.rotation.x, 0.14, k); m.position.y = lerp(m.position.y, y0 - couchage(u, lh, m.scale.y || 1) * 0.35 - lh * 0.12, k);
    ud.legs.forEach((l, i) => { l.rotation.x = lerp(l.rotation.x, -0.5 + Math.sin(time * 9 + i * 1.7) * 0.55, k); if (ud.knees[i]) ud.knees[i].rotation.x = lerp(ud.knees[i].rotation.x, 0.9 + Math.sin(time * 9 + i) * 0.4, k); }); ud.cou.rotation.x = lerp(ud.cou.rotation.x, -0.35 + Math.sin(time * 5) * 0.12, k); if (ud.jaw) ud.jaw.rotation.x = Math.max(ud.jaw.rotation.x, 0.4 * k);
  }
};

// ---- La chute suit le terrain : le corps bascule vers le bas de la pente et s'y couche ----
const _dieCombat = die; die = function (u, src) {
  const r = _dieCombat(u, src); if (!u.alive && u.b && !u.def.fly && !u.def.waterOnly) { const s = Math.sin(u.rot), c = Math.cos(u.rot), L = Math.max(0.8, u.def.radius); const dv = floorY(u.x + c * L, u.z - s * L) - floorY(u.x - c * L, u.z + s * L); if (Math.abs(dv) > 0.12 * L) u.fallSide = dv > 0 ? 1 : -1; } return r;
};
const _corpsCombat = stepCorpse; stepCorpse = function (u, dt) {
  _corpsCombat(u, dt); const m = u.mesh; if (!m || !u.b || !u.ud.cou || u.def.fly || u.def.waterOnly || phase !== 'chasse') return; const k = smooth(0.35, 1, Math.min(1, u.dead / dureeMort(u))); if (k <= 0) return;
  if (!u.sol3 || u.sol3.x !== u.x || u.sol3.z !== u.z) { const s = Math.sin(u.rot), c = Math.cos(u.rot), L = Math.max(0.8, u.def.radius * 1.1), W = L * 0.7; u.sol3 = { x: u.x, z: u.z, p: clamp(-Math.atan2(floorY(u.x + s * L, u.z + c * L) - floorY(u.x - s * L, u.z - c * L), 2 * L), -0.6, 0.6), r: clamp(Math.atan2(floorY(u.x + c * W, u.z - s * W) - floorY(u.x - c * W, u.z + s * W), 2 * W), -0.5, 0.5) }; }
  m.rotation.x += u.sol3.p * k; m.rotation.z += u.sol3.r * k;
};
SND.fouet = (t, v) => { noise(t, 0.26, v * 0.5, 'bandpass', 380, 1500, null, 0, 1.4); noise(t + 0.12, 0.2, v * 0.35, 'lowpass', 900, 200); }; BRUITS.fouet = "Something cuts the air";
