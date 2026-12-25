// ================= Pistage et ambiance : empreintes, appeau, appâts, pièges, jour et nuit =================
Object.assign(SND, {
  appeau: (t, v) => { tone(t, 0.35, v * 0.3, 'sawtooth', 240, 330); tone(t + 0.4, 0.5, v * 0.3, 'sawtooth', 330, 190); },
  machoire: (t, v) => { noise(t, 0.08, v * 0.6, 'highpass', 1800); tone(t + 0.03, 0.12, v * 0.3, 'square', 620, 180); },
  grillon: (t, v) => { for (let i = 0; i < 4; i++) tone(t + i * 0.07, 0.03, v * 0.05, 'square', 4200, 4100); },
  oiseau: (t, v) => { tone(t, 0.09, v * 0.08, 'sine', 2300, 3100); tone(t + 0.13, 0.12, v * 0.08, 'sine', 2900, 2100); },
});
const NPAS = 2400, HEURE = 30, POINTS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest']; // HEURE : secondes réelles par heure de jeu
const versOu = a => 'vers ' + (p => (/^[eo]/.test(p) ? 'l\'' : 'le ') + p)(POINTS[(Math.round(Math.atan2(Math.sin(a), -Math.cos(a)) / (Math.PI / 4)) + 8) % 8]);
const pasGeo = (() => { // trois doigts et un talon, à plat, tournés vers +z
  const L = [[0, 0.2, 0.62, 0], [-0.2, 0.12, 0.5, -0.45], [0.2, 0.12, 0.5, 0.45], [0, -0.16, 0.26, 0]].map(([x, z, l, r], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(i === 3 ? 0.3 : 0.17, l), lambert(0xffffff)); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(x, 0, z); return m; }); return mergeMeshes(L);
})();
const _epc = new THREE.Color(), _epn = new THREE.Vector3(), _epq = new THREE.Quaternion(), _epr = new THREE.Quaternion(), _epv = new THREE.Vector3(), _eps = new THREE.Vector3(), HAUT = new THREE.Vector3(0, 1, 0);
const agePas = p => time - p.t, teintePas = p => agePas(p) < 60 ? 0x1a1c2c : agePas(p) < 200 ? 0x3b2a22 : 0x5d3b2a, nomAge = a => a < 60 ? 'fraîches' : a < 200 ? 'récentes' : 'anciennes';

function empreinte(x, z, rot, type, troupe, t = time) {
  if (inWaterAt(x, z) || bridgeAt(x, z) || solMuet(x, z)) return; const i = CH.pasI++ % NPAS, p = CH.pas[i] = { x, z, rot, type, troupe, t }, im = CH.pasM; if (!im) return;
  _epn.set(groundY(x - 0.5, z) - groundY(x + 0.5, z), 1, groundY(x, z - 0.5) - groundY(x, z + 0.5)).normalize(); _epq.setFromUnitVectors(HAUT, _epn).multiply(_epr.setFromAxisAngle(HAUT, rot));
  im.setMatrixAt(i, _m4.compose(_epv.set(x, groundY(x, z), z).addScaledVector(_epn, 0.05), _epq, _eps.setScalar(clamp(0.55 + DEFS[type].radius * 0.55, 0.75, 2.1)))); im.setColorAt(i, _epc.setHex(teintePas(p)));
  im.count = Math.min(NPAS, CH.pasI); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
}
function laissePas(u, dt) { // appelé quand un animal avance
  const b = u.b; b.pasE = (b.pasE || 0) + u.speedNow * dt; const L = 1.1 + u.def.radius; if (b.pasE < L) return; b.pasE = 0; b.pied = -(b.pied || 1);
  const e = u.def.radius * 0.35 * b.pied; if (b.boite && b.pied > 0) b.pasE = L * 0.45; empreinte(u.x + Math.cos(u.rot) * e, u.z - Math.sin(u.rot) * e, u.rot + (b.boite && b.pied > 0 ? 0.5 : 0), u.type, b.troupe); if (b.boite || b.perte > 0) CH.pas[(CH.pasI - 1) % NPAS].mal = b.boite ? 'elle boite' : 'elle saigne';
}
function initPistage() {
  Object.assign(CH, { pas: [], pasI: 0, pasM: null, pasT: 0, coulT: 0, lu: null, luT: 0, pieges: nPieges(), appats: nAppats(), objets: [], appelT: 0, lampe: false, nuit: WX.id === 'nuit' ? 1 : 0, feuL: null, torche: null, ambT: 4 });
  CH.cycle = CH.reg.meteo === 'cycle'; if (CH.cycle) { WX = Object.assign({}, WEATHER.clair); CH.h0 = 15; }
  if (!SIM) {
    const im = CH.pasM = new THREE.InstancedMesh(pasGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), NPAS); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; scene.add(im); campObj.push(im);
    if (CH.cycle || CH.nuit) { // lampe frontale et feu de camp : ajoutés dès le départ pour ne pas recompiler les matériaux en pleine chasse
      const s = CH.torche = new THREE.SpotLight(0xffe08a, 0, 34, 0.42, 0.5, 1.2), f = CH.feuL = new THREE.PointLight(0xe8743b, 0, 16, 1.4); f.position.set(CH.camp.x - 2.4, floorY(CH.camp.x - 2.4, CH.camp.z - 2.2) + 1.3, CH.camp.z - 2.2); for (const o of [s, s.target, f]) { scene.add(o); campObj.push(o); }
    }
  }
  const vu = new Set(); // chaque troupe est arrivée de quelque part : on trace son chemin à rebours
  for (const u of units) {
    if (!u.b || vu.has(u.b.troupe)) continue; vu.add(u.b.troupe); let x = u.x, z = u.z, a = rnd(6.28); const pas = 1.5 + u.def.radius, N = Math.round((MAP > 60 ? 75 : 30) / pas), L = [];
    for (let i = 0; i < N; i++) { let ok = false; for (let k = 0; k < 8 && !ok; k++) { const b = a + rnd(-0.25, 0.25) + k * 0.6 * (k % 2 ? 1 : -1), nx = x + Math.sin(b) * pas, nz = z + Math.cos(b) * pas; if (Math.abs(nx) < MAP - 5 && Math.abs(nz) < MAP - 5 && !nBlock[nav(nx, nz)] && !inWaterAt(nx, nz)) { x = nx; z = nz; a = b; ok = true; } } if (!ok) break; L.push([x, z, a + Math.PI, i]); }
    for (const [px, pz, r, i] of L.reverse()) { const e = u.def.radius * 0.35 * (i % 2 ? 1 : -1); empreinte(px + Math.cos(r) * e, pz - Math.sin(r) * e, r, u.type, u.b.troupe, time - 10 - i * pas / 0.45); }
  }
}
function lisPas() { // la piste la plus utile à tes pieds
  const h = CH.h, C = CH.C.cible; let best = null, bs = -1e9; CH.lu = null; if (CH.v > 5) return;
  for (const p of CH.pas) { const d = Math.hypot(p.x - h.x, p.z - h.z); if (d > 2.8 || agePas(p) > 420 * geoDe().garde) continue; const s = (C && C[p.type] ? 1000 : 0) - agePas(p) - d * 5; if (s > bs) { bs = s; best = p; } }
  if (!best) return; CH.lu = { type: best.type, rot: best.rot, age: agePas(best), mal: best.mal };
  if (CH.rempli || C && !C[best.type]) return; let q = null, m = 1e9; for (const u of units) if (u.b && u.alive && !u.capt && u.b.troupe === best.troupe && hyp(u, h) < m) { m = hyp(u, h); q = u; }
  if (q) { const r = 5 + m * (best.t > time - 60 ? 0.05 : 0.11); if (!CH.indice || CH.indice.r > r + 1 || CH.indT < 4) CH.indice = { r, x: q.x + rnd(-0.6, 0.6) * r, z: q.z + rnd(-0.6, 0.6) * r }; CH.indT = Math.max(CH.indT, 14); }
}

// ---- Appeau, appâts, pièges ----
function appeler() {
  const h = CH.h; if (time < CH.appelT) { say('Attends un peu avant de rappeler.', 1.5); return false; } CH.appelT = time + 18; snd('appeau', h.x, h.z, 1); let n = 0;
  for (const u of units) { if (!u.b || !u.alive || u.capt || hyp(u, h) > 55 || (u.b.st !== 'calme' && u.b.st !== 'guet')) continue; const b = u.b;
    if (b.tmp === 'chasse') { b.gx = h.x + rnd(-6, 6); b.gz = h.z + rnd(-6, 6); etat(u, 'cherche', 16); n++; } else if (b.tmp === 'fuit' && b.al < 0.5 && Math.random() < 0.75) { const d = hyp(u, h) || 1, k = Math.min(1, rnd(8, 14) / d); b.al = 0; b.gx = h.x + (u.x - h.x) * k; b.gz = h.z + (u.z - h.z) * k; b.sx = b.gx; b.sz = b.gz; etat(u, 'calme', rnd(18, 28)); b.vite = time + 25; n++; } }
  say(n ? 'Quelque chose répond à ton appel. Les prédateurs aussi l\'entendent.' : 'Aucune réponse.', 2.5); return true;
}
function objetMesh(k) {
  const L = [], put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); L.push(m); return m; };
  if (k === 'piege') { put(new THREE.TorusGeometry(0.6, 0.07, 4, 10), 0x8a8a92, 0, 0.12, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) put(new THREE.ConeGeometry(0.07, 0.3, 4), 0xc8c8cc, Math.cos(i * 0.628) * 0.6, 0.28, Math.sin(i * 0.628) * 0.6); put(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 6), 0xc4452e, 0, 0.12, 0); }
  else { put(new THREE.DodecahedronGeometry(0.42, 0), 0x8e2c25, 0, 0.32, 0).scale.set(1.3, 0.8, 1); put(new THREE.BoxGeometry(0.9, 0.12, 0.12), 0xf4e8c1, 0.4, 0.42, 0).rotation.z = 0.3; put(new THREE.DodecahedronGeometry(0.22, 0), 0xc4452e, -0.4, 0.2, 0.3); }
  return shadowed(new THREE.Mesh(mergeMeshes(L), flatMat));
}
function pose2(k) { // 'piege' ou 'appat', posé devant soi
  const h = CH.h, n = k === 'piege' ? 'pieges' : 'appats', x = h.x + Math.sin(CH.yaw) * 1.6, z = h.z + Math.cos(CH.yaw) * 1.6; if (!CH[n]) { say('Plus de ' + (k === 'piege' ? 'pièges' : 'viande') + '. Le camp en a.'); return false; }
  if (inWaterAt(x, z) || nBlock[nav(x, z)]) { say('Pas ici.', 1.2); return false; } CH[n]--; const o = { k, x, z, t: 0, vie: k === 'piege' ? 1e9 : quete('jonah') ? 45 : 25, m: null }; CH.objets.push(o); if (!SIM) { o.m = objetMesh(k); o.m.position.set(x, floorY(x, z), z); scene.add(o.m); campObj.push(o.m); } snd('clic');
  say(k === 'piege' ? 'Piège armé. Il retient la première bête qui passe.' : 'Appât posé. Les prédateurs du coin vont le sentir.', 2.5); return true;
}
function stepObjets(dt) {
  for (let i = CH.objets.length - 1; i >= 0; i--) {
    const o = CH.objets[i]; let fini = false; o.t -= dt;
    if (o.k === 'piege') { for (const u of units) if (u.b && u.alive && !u.capt && !u.def.fly && !(u.tunnel > 0) && Math.hypot(u.x - o.x, u.z - o.z) < 0.7 + u.def.radius * 0.5) { fini = true; u.stunT = (isBig(u) ? 4 : 7) * (quete('damien') ? 1.7 : 1); u.slowT = u.stunT + 8; u.b.mord = 0; if (u.b.st === 'charge') etat(u, 'menace', 3); snd('machoire', o.x, o.z, 1); floatText(u, 'PRIS', '#ffe08a'); dust(o.x, o.z, 4); u.b.surpris = u.b.tete = false; u.b.dist = hyp(u, CH.h); hurt(u, 2, CH.h); if (!u.alive) compter(u, false); else { u.b.al = 1; if (hyp(u, CH.h) < 30) reagir(u, CH.h, true); } break; } }
    else {
      let mangeurs = 0; for (const u of units) { const b = u.b; if (!b || !u.alive || u.capt || b.tmp !== 'chasse') continue; const d = Math.hypot(u.x - o.x, u.z - o.z);
        if (b.st === 'mange' && d < u.def.radius + 3) mangeurs++; else if ((b.st === 'calme' || b.st === 'cherche' || b.st === 'guet' && b.al < 0.6) && d < u.def.radius + 2.2) { b.gx = o.x; b.gz = o.z; b.al = Math.min(b.al, 0.5); etat(u, 'mange', o.vie); } else if (o.t <= 0 && b.st === 'calme' && d < 60 * WX.smell + 12) { b.gx = o.x; b.gz = o.z; etat(u, 'cherche', d / Math.max(1, u.def.speed * 0.5) + 6); } }
      if (o.t <= 0) o.t = 3; o.vie -= dt * mangeurs; fini = o.vie < 0.3;
    }
    if (fini) { if (o.m) scene.remove(o.m); CH.objets.splice(i, 1); }
  }
}

// ---- Jour et nuit ----
const heure = () => (CH.h0 + time / HEURE) % 24, texteHeure = () => { const h = heure(); return Math.floor(h) + ' h ' + String(Math.floor(h % 1 * 6) * 10).padStart(2, '0'); };
const _ecj = new THREE.Color(), _ecn = new THREE.Color(), mele = (a, b, k, out = new THREE.Color()) => out.setHex(a).lerp(_ecn.setHex(b), k);
function stepCiel() {
  const h = heure(), n = h < 12 ? 1 - smooth(4.8, 6.8, h) : smooth(19, 21.2, h), or = Math.max(0, 1 - Math.abs(h - (h < 12 ? 6.2 : 19.4)) / 1.7); CH.nuit = n; WX.stealth = lerp(1, 0.6, n); WX.hear = lerp(1, 1.1, n); if (SIM) return;
  const J = CIEL.clair, N = CIEL.nuit, haut = mele(J.haut, N.haut, n), bas = mele(J.bas, N.bas, n).lerp(_ecj.setHex(0xe8743b), or * 0.75), brume = mele(J.brume, N.brume, n).lerp(_ecj.setHex(0xb8814e), or * 0.6);
  sun.intensity = lerp(2.4, 1.7, n); mele(0xfff0d0, 0x8fb0ff, n, sun.color).lerp(_ecj.setHex(0xe8743b), or * 0.45); hemi.intensity = lerp(1.1, 1.75, n); mele(0xcfe4ff, 0x7f9fe8, n, hemi.color); postMat.uniforms.gain.value = lerp(1.12, 1.9, n);
  if (scene.fog) { scene.fog.color.copy(brume); scene.fog.near = lerp(J.n, N.n, n); scene.fog.far = lerp(J.f, N.f, n); } scene.background.copy(brume);
  for (const o of decorLoin) { if (o.userData.dome) { const p = o.geometry.attributes.position, c = o.geometry.attributes.color; for (let i = 0; i < p.count; i++) { _ecj.copy(bas).lerp(haut, smooth(0.02, 0.55, p.getY(i) / 280)); c.setXYZ(i, _ecj.r, _ecj.g, _ecj.b); } c.needsUpdate = true; } if (o.userData.astre === 'nuit') o.visible = n > 0.55; if (o.userData.astre === 'jour') { o.visible = n < 0.8; mele(0xffffff, 0x4a5a78, n, o.material.color).lerp(_ecj.setHex(0xe0a042), or * 0.5); } }
}
function basculeLampe() { if (!CH.torche) { say('Il fait assez clair.', 1.2); return; } CH.lampe = !CH.lampe; snd('clic'); if (CH.lampe && CH.nuit > 0.4) say('Lampe allumée : tu vois mieux, et les animaux te voient mieux aussi.', 2.5); }
function stepLumieres() { // suit la caméra, donc appelé à chaque image
  const s = CH.torche; if (!s) return; const on = CH.lampe && CH.h.alive, d = regard(); s.intensity = on ? 150 * (0.35 + 0.65 * CH.nuit) : 0; s.position.set(CH.h.x, CH.h.y + 2.2, CH.h.z).addScaledVector(d, 1.3); s.target.position.copy(s.position).addScaledVector(d, 10); s.target.updateMatrixWorld();
  CH.feuL.intensity = CH.nuit * (22 + Math.sin(performance.now() * 0.011) * 3 + Math.sin(performance.now() * 0.027) * 2);
}
function stepPistage(dt) {
  if (CH.cycle && (CH.cielT = (CH.cielT || 0) - dt) <= 0) { CH.cielT = 0.3; const n0 = CH.nuit; stepCiel(); if (n0 < 0.6 && CH.nuit >= 0.6) say('La nuit tombe. On te voit moins bien, et les prédateurs ont faim. L allume ta lampe.', 4, 'a'); if (n0 > 0.4 && CH.nuit <= 0.4) say('Le jour se lève.', 2.5, 'a'); }
  stepObjets(dt); if ((CH.luT -= dt) <= 0) { CH.luT = 0.3; if (CH.h.alive) lisPas(); }
  if ((CH.coulT -= dt) <= 0 && CH.pasM) { CH.coulT = 4; CH.pas.forEach((p, i) => { if (agePas(p) > 420 * geoDe().garde) CH.pasM.setMatrixAt(i, _m4.makeScale(0, 0, 0)); else CH.pasM.setColorAt(i, _epc.setHex(teintePas(p))); }); if (CH.pas.length) { CH.pasM.instanceMatrix.needsUpdate = CH.pasM.instanceColor.needsUpdate = true; } }
  if ((CH.ambT -= dt) <= 0) { CH.ambT = rnd(1.5, 6); if (!CH.silence && (WX.id === 'clair' || WX.id === 'nuit')) snd(CH.nuit > 0.5 ? 'grillon' : 'oiseau', CH.h.x + rnd(-14, 14), CH.h.z + rnd(-14, 14), 1); }
}
const texteLu = () => { const l = CH.lu; return l ? `Empreintes ${nomAge(l.age)} : <b>${DEFS[l.type].label}</b>, ${versOu(l.rot)}${l.mal ? `, <b class="mal">${l.mal}</b>` : ''}` : ''; };
