// ================= Vie sauvage : sang, camouflage, horaires, sexes et âges, rivaux, petite faune, boutons déplaçables =================
// ---- Le sang parle : sa couleur dit l'organe touché ----
const SANG = {
  poumon: [0xe8909a, 'Sang rose et mousseux : le poumon. Attends un peu, elle n\'ira pas loin.'], coeur: [0xd83a2a, 'Sang rouge vif, en jets : le cœur ou une artère. Elle est déjà couchée.'],
  corps: [0x5d3b2a, 'Sang sombre et odeur de tripes : le ventre. Piste longue, attends avant de suivre.'], patte: [0x8e2c25, 'Quelques gouttes et une trace de patte qui traîne : elle boite, elle est dangereuse.'],
};
const cleSang = u => { const z = u.b && u.b.zone || ''; return u.b && u.b.ventre ? 'corps' : z === 'poumon' ? 'poumon' : z === 'coeur' || z === 'cou' ? 'coeur' : z === 'patte' ? 'patte' : ''; };
function goutteSang(u, x, z, r) { const k = cleSang(u); decal(x, z, r, k ? SANG[k][0] : 0x8e2c25); if (CH && k) { CH.gouttes = CH.gouttes || []; CH.gouttes.push({ x, z, k, id: u.id }); if (CH.gouttes.length > 160) CH.gouttes.shift(); } }

// ---- Sexes et âges ----
function distingue(u) {
  if (u.juv || !u.b) return; const D = DIMO[u.type] || { m: 1, f: 1, v: 0.1 }, a = Math.random(), T = CH.C && CH.C.trophee && CH.C.cible[u.type] && !units.some(o => o !== u && o.b && o.alive && candidat(o)); // une chasse au trophée a toujours sa bête
  u.sexe = T && CH.C.sexe || (Math.random() < 0.5 ? 'm' : 'f'); const vieux = u.vieux = T || a < 0.12; u.jeune = !T && a > 0.84;
  grandit(u, D[u.sexe] * (1 + (rnd() + rnd() - 1) * D.v) * (vieux ? Math.random() < 0.3 ? 1.18 : 1.07 : u.jeune ? 0.8 : 1)); u.hp = u.maxHp = u.maxHp * u.taille; if (u.sexe === 'f' && u.mesh) feminise(u.mesh, u.type);
  if (u.mesh) { const c = u.mesh.userData.mat.color, k = rnd(0.93, 1.07); if (vieux) c.setRGB(0.95, 0.95, 1.02); else c.setRGB(k, k, k); }
}
const nomSexe = u => u.jeune ? (u.sexe === 'm' ? 'jeune mâle' : 'jeune femelle') : u.vieux ? (u.sexe === 'm' ? 'vieux mâle' : 'vieille femelle') : u.sexe === 'm' ? 'mâle adulte' : 'femelle adulte';
const _ajoute5 = ajouteBete;
ajouteBete = function (...a) { const u = _ajoute5(...a); if (!SIM) distingue(u); return u; };
const _compter5 = compter;
compter = function (u, capt) { const n = CH.journal.length; _compter5(u, capt); const j = CH.journal[n]; if (j && u.sexe) { j.sexe = nomSexe(u); if (!j.nom) j.nom = j.sexe; } };

// ---- Camouflage : la capuche se fond dans le décor, surtout immobile ----
const _voir5 = sentir;
sentir = function (u) { return _voir5(u) * (LOOK.hatK === 'capuche' ? CH.v < 0.1 ? 0.7 : 0.85 : 1); };

// ---- Horaires et rivalités ----
const RIVAUX = ['triceratops', 'pachycephalosaurus', 'parasaurolophus', 'stegosaurus', 'ankylosaurus', 'iguanodon', 'allosaurus', 'trex'];
function stepVie(dt) {
  if ((CH.vieT = (CH.vieT === undefined ? 4 : CH.vieT) - dt) > 0) return; CH.vieT = 5; const h = CH.cycle ? heure() : 15, L = units.filter(u => u.b && u.alive && !u.capt && !u.nomme && u.b.st === 'calme' && !u.def.fly && !u.def.waterOnly);
  const soif = (h > 5.5 && h < 8.5) || (h > 18 && h < 21), midi = h > 11.5 && h < 14.5;
  for (const u of L) {
    if (soif && u.b.tmp !== 'chasse' && MAPCFG.mares && Math.random() < 0.12 && vaBoire(u)) u.b.t = rnd(14, 24);
    else if (midi && Math.random() < 0.06) { u.b.arr = 0; u.b.gx = u.x; u.b.gz = u.z; etat(u, 'repos', rnd(12, 25)); }
    else if (CH.nuit > 0.5 && u.b.tmp === 'chasse') u.b.faim = Math.min(u.b.faim, 10);
  }
  if ((CH.rivalT = (CH.rivalT === undefined ? 40 : CH.rivalT) - 5) > 0) return;
  const M = L.filter(u => u.sexe === 'm' && !u.juv && RIVAUX.includes(u.type));
  for (const a of M) for (const b of M) if (a !== b && a.type === b.type && hyp(a, b) < 26) { CH.rivalT = 90; duel(a, b); return; }
}
function duel(a, b) { // parade, cris, et le plus petit s'en va
  const perd = (a.taille || 1) < (b.taille || 1) ? a : b, gagne = perd === a ? b : a;
  for (const [u, o] of [[a, b], [b, a]]) { etat(u, 'guet', 7); u.b.look = { x: o.x, z: o.z }; later(rnd(0.5, 1.5), () => u.alive && crier(u, 1)); later(3.5, () => u.alive && crier(u, 1.2, 'menace')); }
  later(6, () => { if (!CH || !perd.alive || !gagne.alive || perd.b.st !== 'guet') return; perd.b.men = gagne; etat(perd, 'fuite', 5); });
  if (CH.h && hyp(a, CH.h) < 60 && voit(a, CH.h)) say('Deux mâles se défient. Belle photo, si tu ne bouges pas.', 5, 'a');
}

// ---- Petite faune : libellules près de l'eau, poissons qui sautent ----
const PF = { pts: null, S: [], sautT: 5 };
function stepPetite(dt) {
  if (OPT.calme || OPT.qual === 'bas') { if (PF.pts && PF.pts.parent) scene.remove(PF.pts); return; }
  if (!PF.pts) { const n = 24, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i < n; i++) PF.S.push([rnd(6.28), rnd(0.6, 1.6), rnd(6.28), rnd(0.4, 1.2)]); PF.pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x5ad0e0, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false })); PF.pts.frustumCulled = false; }
  if (!PF.pts.parent) scene.add(PF.pts); const h = CH.h; if ((PF.cT = (PF.cT || 0) - dt) <= 0) { PF.cT = 2; PF.eau = null; for (let i = 0; i < 40; i++) { const x = h.x + rnd(-22, 22), z = h.z + rnd(-22, 22); if (Math.abs(x) < MAP - 4 && Math.abs(z) < MAP - 4 && inWaterAt(x, z)) { PF.eau = { x, z }; break; } } }
  PF.pts.visible = !!PF.eau && (CH.nuit || 0) < 0.4; if (!PF.eau) return;
  const p = PF.pts.geometry.attributes.position, t = performance.now() / 1000;
  PF.S.forEach((s, i) => { const x = PF.eau.x + Math.cos(s[0] + t * s[3]) * 4 + Math.sin(t * 3 + i) * 0.6, z = PF.eau.z + Math.sin(s[2] + t * s[3] * 0.8) * 4; p.setXYZ(i, x, Math.max(groundY(x, z), WATER_Y) + s[1] + Math.sin(t * 7 + i) * 0.08, z); }); p.needsUpdate = true;
  if ((PF.sautT -= dt) <= 0) { PF.sautT = rnd(6, 14); if (hyp(PF.eau, h) < 25) { puff(PF.eau.x, WATER_Y + 0.4, PF.eau.z, 0xd8f0f8, 3); snd('plouf', PF.eau.x, PF.eau.z, 0.7); } }
}
const _pas5 = stepChasse;
stepChasse = function (dt, I) {
  const r = _pas5(dt, I); if (!CH || !CH.h || SIM) return r; stepVie(dt); stepPetite(dt);
  if (CH.gouttes && (CH.sangT = (CH.sangT || 0) - dt) <= 0) { CH.sangT = 0.4; CH.sangVu = CH.sangVu || new Set(); const g = CH.gouttes.find(g => !CH.sangVu.has(g.id) && Math.hypot(g.x - CH.h.x, g.z - CH.h.z) < 2); if (g) { CH.sangVu.add(g.id); say(SANG[g.k][1], 5); } }
  return r;
};
const _quitte5 = quitteChasse;
quitteChasse = function () { if (PF.pts) scene.remove(PF.pts); _quitte5(); };

// ---- Boutons tactiles déplaçables ----
OPT.pos = OPT.pos || {};
function placeBoutons() { document.querySelectorAll('#chDoigt > button').forEach(b => { const p = OPT.pos[b.dataset.c]; b.style.translate = p ? p[0] + 'vw ' + p[1] + 'vh' : ''; }); }
function deplaceBoutons() {
  hideScreen(); const D = $('chDoigt'), av = D.style.display; D.style.display = 'block'; $('chasse').style.display = 'block'; document.body.classList.add('bouge');
  const f = document.createElement('div'); f.id = 'bougeB'; f.innerHTML = '<p>Fais glisser chaque bouton.</p><button class="pxb" id="bgR">Remettre</button><button class="pxb go" id="bgF">Terminer</button>'; document.body.appendChild(f);
  let q = null; const bas = e => { const b = e.target.closest('#chDoigt > button'); if (!b) return; e.preventDefault(); e.stopPropagation(); const p = OPT.pos[b.dataset.c] || [0, 0]; q = { b, x: e.clientX, y: e.clientY, p }; };
  const va = e => { if (!q) return; e.stopPropagation(); OPT.pos[q.b.dataset.c] = [q.p[0] + (e.clientX - q.x) / innerWidth * (gaucher() ? -100 : 100), q.p[1] + (e.clientY - q.y) / innerHeight * 100].map(v => Math.round(v * 10) / 10); placeBoutons(); }, haut = e => { if (q) e.stopPropagation(); q = null; };
  addEventListener('pointerdown', bas, true); addEventListener('pointermove', va, true); addEventListener('pointerup', haut, true);
  $('bgR').onclick = () => { OPT.pos = {}; placeBoutons(); };
  $('bgF').onclick = () => { removeEventListener('pointerdown', bas, true); removeEventListener('pointermove', va, true); removeEventListener('pointerup', haut, true); f.remove(); D.style.display = av; document.body.classList.remove('bouge'); save(); pauseChasse(true); };
}
placeBoutons();
const _pause = pauseChasse;
pauseChasse = function (v) {
  _pause(v); if (!v || !CH || !auDoigt()) return; const pied = document.querySelector('#page .pied'); if (!pied) return;
  const b = document.createElement('button'); b.className = 'pxb'; b.id = 'chBouge'; b.textContent = 'Déplacer les boutons'; b.onclick = deplaceBoutons; pied.prepend(b);
};
