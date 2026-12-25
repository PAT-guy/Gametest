// ================= Bêtes plus vivantes : nage, duels de mâles, nuits de sommeil, nids gardés, herbe couchée, mémoire des coups de feu, affût =================
// ---- Nager : dans l'eau profonde le corps flotte, les pattes battent, seule l'échine dépasse ----
const _animNage = animDino; animDino = function (u, dt, m, sol) {
  const b = u.b; if (!b || u.def.fly || u.def.waterOnly || !u.alive || u.capt) return _animNage(u, dt, m, sol);
  const lh = (u.ud.lh || 1) * (m.scale.y || 1), prof = bridgeAt(u.x, u.z) ? 0 : WATER_Y - groundY(u.x, u.z), n = b.nage = clamp((b.nage || 0) + (prof > lh * 0.8 ? dt : -dt) * 2.5, 0, 1);
  if (n > 0 && prof > 0) { const s = Math.max(sol === undefined ? u.y : sol, WATER_Y - lh * 0.8 + Math.sin(time * 2.2 + u.id) * 0.05); u.y = s; sol = s; } _animNage(u, dt, m, sol); if (n <= 0) return;
  const ud = u.ud, v = 0.6 + Math.min(1, u.speedNow / 3); ud.legs.forEach((l, i) => { l.rotation.x = lerp(l.rotation.x, 0.35 + Math.sin(time * 5 * v + i * 2.4) * 0.6, n); if (ud.knees[i]) ud.knees[i].rotation.x = lerp(ud.knees[i].rotation.x, 0.7 + Math.cos(time * 5 * v + i * 2.4) * 0.45, n); });
  m.rotation.x -= 0.1 * n; ud.cou.rotation.x -= 0.22 * n; ud.qs.forEach((q, i) => { q.rotation.y += Math.sin(time * 3 - i * 0.7) * 0.16 * n; }); if (!SIM && Math.random() < dt * 3 && hyp(u, CH.h) < 45) puff(u.x, WATER_Y + 0.1, u.z, 0xd8f0f8, 1);
};

// ---- Duels de mâles : ils se cognent pour de bon, et ne surveillent plus grand-chose ----
duel = function (a, b) {
  if (hyp(a, b) > 30) return; for (const [u, o] of [[a, b], [b, a]]) { etat(u, 'calme', 30); u.b.duel = { o, t: 0, choc: rnd(1.2, 1.8), n: 0, fin: time + 32 }; } later(0.6, () => a.alive && crier(a, 1.2, 'menace')); later(1.4, () => b.alive && crier(b, 1.2, 'menace'));
  if (CH.h && hyp(a, CH.h) < 70 && voit(a, CH.h)) { say('Deux mâles se battent. Ils ne regardent plus qu\'eux.', 5, 'a'); if (CH.ami && CH.ami.parti) later(4, () => CH && dit(CH.ami.g.k, pick(['C\'est pour une femelle. Elle est partie avec le troisième.', 'On dirait un repas de famille. Il manque juste le notaire.', 'Le gagnant se reproduit. Le perdant paie la pension.']), 4)); }
};
function stepDuel(u, dt) { // vrai tant que le duel dure
  const b = u.b, D = b.duel, o = D.o; if (!o.alive || o.capt || !o.b.duel || b.st !== 'calme' || time > D.fin) { b.duel = null; return false; }
  u.cool -= dt; u.stunT -= dt; u.slowT -= dt; if ((b.sensT -= dt) <= 0) { b.sensT = 0.16; const g = sentir(u) * 0.35; b.al = clamp(b.al + (g || -0.09) * 0.16, 0, 1.4); if (b.al >= 1 && g) { b.duel = null; o.b.duel = null; reagir(u, CH.h); return true; } }
  const d = hyp(u, o), port = (u.def.radius + o.def.radius) * 1.12, a = Math.atan2(o.x - u.x, o.z - u.z); if (!D.nez && d > port * 0.8) { marcher(u, o.x, o.z, d > 9 ? 2.6 : 1.5, null, true, dt); if (!(d > (D.dm ?? 99) - 0.25)) { D.dm = d; D.bute = 0; } else D.bute = (D.bute || 0) + dt; if (D.bute > 1 && d < port * 2.6) D.nez = o.b.duel.nez = true; return true; } if (d > port * 3) D.nez = false;
  D.t += dt; if (D.t > D.choc) { D.t = 0; D.choc = rnd(1.3, 2.2); D.n++; u.gst = { n: 'tete', t: 0.35, arme: 0.5, d: 1, c: D.n % 2 ? 1 : -1 }; if (u.id < o.id && !SIM) { snd('sourd', (u.x + o.x) / 2, (u.z + o.z) / 2, 1.1); dust((u.x + o.x) / 2, (u.z + o.z) / 2, 5); } }
  const rec = Math.sin(D.t * 3) * 0.5; marcher(u, u.x + Math.sin(a) * rec, u.z + Math.cos(a) * rec, Math.abs(rec) > 0.3 ? 0.5 : 0, o, true, dt);
  if (D.n >= 5 && o.b.duel && o.b.duel.n >= 4) { const perd = (u.taille || 1) * u.hp / u.maxHp < (o.taille || 1) * o.hp / o.maxHp ? u : o, g = perd === u ? o : u; u.b.duel = o.b.duel = null; perd.b.men = g; perd.b.gT = 0; etat(perd, 'fuite', 6); perd.hp = Math.max(1, perd.hp - perd.maxHp * 0.08); crier(g, 1.3); }
  return true;
}
// ---- Les petits passent derrière les adultes quand ceux-ci font face ----
const _stepBeteVie = stepBete; stepBete = function (u, dt) {
  const b = u.b; if (b.duel && !SIM && stepDuel(u, dt)) return;
  if (u.juv && !u.capt && (b.abriT = (b.abriT || 0) - dt) <= 0) { b.abriT = 0.4; const g = groupeDe(u), A = g && g.L.filter(o => !o.juv && o.alive && (o.b.st === 'menace' || o.b.st === 'elan') && (o.b.cible || CH.h) === CH.h); if (A && A.length && b.st !== 'fuite') { const x = A.reduce((s, o) => s + o.x, 0) / A.length, z = A.reduce((s, o) => s + o.z, 0) / A.length, d = Math.hypot(x - CH.h.x, z - CH.h.z) || 1, r = 4 + A[0].def.radius; b.gx = clamp(x + (x - CH.h.x) / d * r, -MAP + 5, MAP - 5); b.gz = clamp(z + (z - CH.h.z) / d * r, -MAP + 5, MAP - 5); b.vite = time + 1; if (b.st !== 'calme') etat(u, 'calme', 2); b.t = 2; } }
  _stepBeteVie(u, dt);
};
const _cercleVie = placeCercle; placeCercle = function (u, t) { // si la place est prise par un rocher, on se met simplement entre les deux
  const q = _cercleVie(u, t); if (q) return q; const g = groupeDe(u); if (!g || !g.petits || u.juv || t !== CH.h) return null; const j = g.L.find(o => o.juv); if (!j) return null; const d = hyp(j, t) || 1; for (const r of [3.5, 5, 2]) { const x = j.x + (t.x - j.x) / d * (r + u.def.radius), z = j.z + (t.z - j.z) / d * (r + u.def.radius); if (!nBlock[nav(x, z)] && Math.abs(x) < MAP - 5 && Math.abs(z) < MAP - 5) return { x, z }; } return null;
};

// ---- La nuit, les herbivores dorment sauf la sentinelle. Un dormeur entend et sent, mais ne voit rien ----
const _vieNuit = stepVie; stepVie = function (dt) {
  _vieNuit(dt); if ((CH.dodoT = (CH.dodoT || 0) - dt) > 0) return; CH.dodoT = 3; if (!(CH.nuit > 0.6)) return;
  for (const u of units) if (u.b && u.alive && !u.capt && !u.b.duel && u.b.tmp !== 'chasse' && u.b.st === 'calme' && u.b.al < 0.15 && !u.def.fly && !u.def.waterOnly && !enMarche(u) && !estSent(u) && u.b.troupe !== 'visite' && !(u.b.suite) && time > (u.b.reveil || 0) && Math.random() < 0.35 && !inWaterAt(u.x, u.z)) { u.b.arr = 0; u.b.gx = u.x; u.b.gz = u.z; u.b.look = null; etat(u, 'repos', rnd(50, 110)); u.b.dodo = true; }
};
const dormeur = u => !!u.b.dodo && u.b.st === 'repos';
const _sentirNuit = sentir; sentir = function (u) {
  let g = _sentirNuit(u); const b = u.b, h = CH.h; if (b.dodo && b.st !== 'repos') { b.dodo = false; b.reveil = time + 60; } if (g && dormeur(u)) { g *= CH.v > 3 ? 0.7 : 0.22; if (!CH.vuDodo && hyp(u, h) < 30) { CH.vuDodo = 1; say('Elle dort. Marche accroupi, contre le vent.', 4, 'a'); } }
  if (g && CH.affut && CH.bas && Math.hypot(h.x - CH.affut.x, h.z - CH.affut.z) < 1.9) g *= CH.v < 0.2 ? 0.18 : 0.5; return g;
};

// ---- Un nid approché réveille les parents avant même le vol ----
function stepNids(dt) {
  if ((CH.nidT = (CH.nidT || 0) - dt) > 0) return; CH.nidT = 0.5; const h = CH.h, n = CH.lieux && CH.lieux.find(l => l.k === 'nid' && !l.fait); if (!n) return; const d = Math.hypot(n.x - h.x, n.z - h.z);
  for (const u of units) if (u.b && u.alive && !u.capt && u.b.troupe === 'nid' && paisible(u.b)) { if (d < 11 && hyp(u, h) < 26 && voit(u, h)) { u.b.look = { x: h.x, z: h.z }; u.b.al = Math.min(1.2, u.b.al + (CH.bas ? 0.08 : 0.2)); if (u.b.st !== 'guet') { etat(u, 'guet', 3); voix(u, 'menace', 0.8); ditUneFois('nid', 'Un parent te montre les dents. Recule du nid, ou assume.'); } if (u.b.al >= 1) reagir(u, h); } else if (Math.hypot(u.x - n.x, u.z - n.z) > 10 && u.b.st === 'calme') { u.b.gx = n.x + rnd(-3, 3); u.b.gz = n.z + rnd(-3, 3); u.b.sx = n.x; u.b.sz = n.z; } }
}

// ---- L'herbe se couche sous les grands corps : une piste qui se voit de loin ----
const _mH = new THREE.Matrix4(), _pH = new THREE.Vector3(), _qH = new THREE.Quaternion(), _sH = new THREE.Vector3(), _qC = new THREE.Quaternion(), _axH = new THREE.Vector3();
function coucheHerbe(u) {
  const r = u.def.radius * 0.95; for (const g of grass) { if (!g.m || !g.m.isInstancedMesh || Math.hypot(g.x - u.x, g.z - u.z) > g.r + r) continue; const im = g.m; g.plat = g.plat || new Uint8Array(im.count); let n = 0;
    for (let i = 0; i < im.count; i++) { if (g.plat[i]) continue; const E = im.instanceMatrix.array, x = E[i * 16 + 12] , z = E[i * 16 + 14]; if (Math.hypot(x - u.x, z - u.z) > r) continue; g.plat[i] = 1; n++; im.getMatrixAt(i, _mH); _mH.decompose(_pH, _qH, _sH); _axH.set(Math.cos(u.rot), 0, -Math.sin(u.rot)); _qC.setFromAxisAngle(_axH, 1.25); _qH.premultiply(_qC); _pH.y += 0.12; _mH.compose(_pH, _qH, _sH); im.setMatrixAt(i, _mH); }
    if (n) { im.instanceMatrix.needsUpdate = true; if (n > 2 && hyp(u, CH.h) < 25) ditUneFois('herbe', 'L\'herbe reste couchée derrière les grandes bêtes. C\'est une piste.'); } }
}
function stepHerbe(dt) { if (OPT.qual === 'bas' || (CH.herbT = (CH.herbT || 0) - dt) > 0) return; CH.herbT = 0.25; for (const u of units) if (u.b && u.alive && !u.def.fly && !u.def.waterOnly && u.def.radius >= 1.1 && u.speedNow > 0.4 && hyp(u, CH.h) < 90) coucheHerbe(u); }

// ---- Les bêtes retiennent d'où venaient les coups de feu ----
const _feuPeur = tirer; tirer = function (...a) { const r = _feuPeur(...a); if (r && CH && !SIM) { const h = CH.h, P = CH.peurs = CH.peurs || [], p = P.find(p => Math.hypot(p.x - h.x, p.z - h.z) < 12); if (p) p.t = time + 240; else { P.push({ x: h.x, z: h.z, t: time + 240 }); if (P.length > 6) P.shift(); } } return r; };
const _butPeur = butCalme; butCalme = function (u) { const P = CH.peurs; let q = _butPeur(u); if (!P || !P.length || !q) return q; const mal = q => P.some(p => p.t > time && Math.hypot(p.x - q[0], p.z - q[1]) < 24); for (let i = 0; i < 5 && q && mal(q); i++) { const g = groupeDe(u); if (g) g.butT = 0; q = _butPeur(u); } return q; };

// ---- L'affût : deux branches, un peu de honte ----
function monteAffut() {
  const h = CH.h; if (CH.affutN >= 2) { say('Plus de branches, plus de ficelle. Il te reste la prière.', 3); return false; } if (inWaterAt(h.x, h.z) || CH.menace >= 2) { say(CH.menace >= 2 ? 'Pas le moment de bricoler.' : 'Pas les pieds dans l\'eau.', 2.5); return false; }
  CH.affutN = (CH.affutN || 0) + 1; if (CH.affut && CH.affut.m) scene.remove(CH.affut.m); const n0 = campObj.length; if (!SIM) { const P = atelier(); for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375, x = Math.sin(a) * 1.5, z = Math.cos(a) * 1.5; P(cyl(0.04, 1.25, 5), BOIS2, x, 0.6, z, 0.1 * Math.cos(a), 0, -0.1 * Math.sin(a)); for (let k = 0; k < 3; k++) P(new THREE.ConeGeometry(0.32, 0.6, 5), k % 2 ? 0x3e6b2f : 0x5d8a3a, x * 1.02, 0.3 + k * 0.3, z * 1.02, 0.3 * Math.cos(a) + k * 0.2, a, 0.2 - k * 0.15); } P.fini(h.x, h.z, CH.yaw); snd('herbe' in SND ? 'herbe' : 'recharge'); }
  CH.affut = { x: h.x, z: h.z, m: campObj.length > n0 ? campObj[campObj.length - 1] : null }; say('Affût monté. Accroupi dedans et immobile, tu n\'existes plus.', 4); return true;
}
const _radioAffut = ouvreRadio; ouvreRadio = function () { _radioAffut(); const R = $('rad_ravito'); if (!R) return; const b = document.createElement('button'); b.className = 'pxb'; b.id = 'rad_affut'; b.disabled = CH.affutN >= 2; b.innerHTML = `<b>Monter un affût ici</b> <span class="dim">reste ${2 - (CH.affutN || 0)}</span>`; R.after(b); on('rad_affut', () => { metsPause(false); monteAffut(); }); };
const _pasVivant = stepChasse; stepChasse = function (dt, I) { const r = _pasVivant(dt, I); if (CH && CH.h && !SIM && !r) { stepNids(dt); stepHerbe(dt); } return r; };
