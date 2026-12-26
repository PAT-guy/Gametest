// ================= Le corps : sauter, grimper, dépecer à la main, blessures visibles, boue, armes qui s'encrassent, ratés commentés =================

// ---- Sauter et grimper. En courant tout droit, Espace saute ; sinon, c'est l'esquive. Contre une paroi basse, on grimpe en avançant. ----
const GRAV = 14;
const _esquiveCorps = esquive; esquive = function (I) {
  if (CH && CH.saut || CH && CH.grimpe) return false; if (!CH || !CH.court || !(I.y > 0.3) || Math.abs(I.x) > 0.45) return _esquiveCorps(I); if (CH.souffle < 14 || !CH.h.alive || CH.terre > 0) return false;
  CH.saut = { v: 5, h: 0 }; CH.souffle -= 12; if (!SIM) snd('souffle'); return true;
};
function rebord() { // un rebord à portée de mains, devant : assez haut pour bloquer, assez bas pour s'y hisser
  const h = CH.h, fx = Math.sin(CH.yaw), fz = Math.cos(CH.yaw); for (let d = 0.8; d <= 3; d += 0.2) { const x = h.x + fx * d, z = h.z + fz * d; if (Math.abs(x) > MAP - 4 || Math.abs(z) > MAP - 4) return null; const y = floorY(x, z), m = y - h.y; if (m > 0.75 && m < 3.6 && !pente(x, z, x + fx * 0.5, z + fz * 0.5) && !inWaterAt(x, z) && !trees.some(t => Math.hypot(t.x - x, t.z - z) < 0.9)) return { x, z, y, m }; } return null;
}
const _pasCorps = stepHero; stepHero = function (dt, I) {
  const h = CH.h; h.y -= CH.sautY || 0; CH.sautY = 0; const G = CH.grimpe;
  if (G) { G.t += dt; const k = clamp(G.t / G.d, 0, 1), a = smooth(0, 0.75, k), b = smooth(0.55, 1, k); h.x = lerp(G.x0, G.x, b); h.z = lerp(G.z0, G.z, b); _pasCorps(dt, { x: 0, y: 0 }); h.y = lerp(G.y0, G.y, a); if (h.mesh) h.mesh.position.y = h.y; if ((G.c = (G.c || 0) - dt) <= 0 && !SIM) { G.c = 0.35; snd('eboulis', h.x, h.z, 0.35); } if (k >= 1 || !h.alive) CH.grimpe = null; return; }
  _pasCorps(dt, I); const S = CH.saut;
  if (S) { S.v -= GRAV * dt; S.h += S.v * dt; if (S.h <= 0) { CH.saut = null; if (!SIM) { snd('sourd', h.x, h.z, 0.3); dust(h.x, h.z, 3); } bruit(h.x, h.z, 14 * WX.hear); } else { CH.sautY = S.h; h.y += S.h; if (h.mesh) h.mesh.position.y = h.y; } return; }
  if (I.y > 0.5 && Math.abs(I.x) < 0.5 && h.alive && pente(h.x, h.z, h.x + Math.sin(CH.yaw) * 0.5, h.z + Math.cos(CH.yaw) * 0.5) && !(CH.esq > 0) && !CH.depece && CH.souffle > 24 && !(CH.terre > 0)) { if ((CH.pousse = (CH.pousse || 0) + dt) > 0.28) { CH.pousse = 0; const q = rebord(); if (q) { CH.grimpe = { t: 0, d: 0.55 + q.m * 0.32, x0: h.x, z0: h.z, y0: h.y, x: q.x, z: q.z, y: q.y }; CH.souffle -= 20; CH.vise = false; } } } else CH.pousse = 0;
};
const _frappeSaut = frappeEspece; frappeEspece = function (u, t, a) { if (t === CH.h && CH.saut && CH.saut.h > 0.3 && (a.n === 'queue' || a.n === 'pietine')) { say(a.n === 'queue' ? 'Tu sautes par-dessus la queue ! Personne n\'a filmé.' : 'En l\'air au bon moment. Le sol, lui, a tout pris.', 2.5); return; } _frappeSaut(u, t, a); };

// ---- Les mains sans l'arme : elles s'agrippent à la roche, ou tiennent le couteau ----
const _mainV = new THREE.Vector3(); let mainsVue = null, mainsCle = '';
function faitMains() {
  const cle = LOOK.skin + '_' + LOOK.shirt; if (mainsVue && cle === mainsCle) return; if (mainsVue) scene.remove(mainsVue); mainsCle = cle; mainsVue = new THREE.Group(); const mat = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, fog: false, shininess: 20, specular: 0x2a2a2c });
  for (const s of [-1, 1]) { const L = [], put = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(g, lambert(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); L.push(m); return m; }, peau = LOOK.skin;
    put(new THREE.CylinderGeometry(0.026, 0.038, 0.26, 10), peau, 0, 0, 0.15, 1.57); put(new THREE.CylinderGeometry(0.046, 0.056, 0.2, 10), LOOK.shirt, 0, 0, 0.36, 1.57); put(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 10), nuance(LOOK.shirt, 0.8), 0, 0, 0.265, 1.57); put(new THREE.SphereGeometry(0.044, 10, 8), peau, 0, 0, 0).scale.set(1, 0.55, 1.15);
    for (let i = 0; i < 4; i++) { put(new THREE.CylinderGeometry(0.0115, 0.013, 0.056, 7), peau, -0.03 + i * 0.02, 0.006, -0.06, 1.57); put(new THREE.CylinderGeometry(0.0095, 0.0115, 0.05, 7), nuance(peau, 0.94), -0.03 + i * 0.02, -0.018, -0.088, 0.6); } put(new THREE.CylinderGeometry(0.011, 0.013, 0.055, 6), peau, -s * 0.05, -0.006, -0.025, 1.2, 0, s * 0.5);
    const g = new THREE.Group(); g.add(new THREE.Mesh(mergeMeshes(L), mat)); if (s > 0) { const C = [], pc = (q, c, x, y, z) => { const m = new THREE.Mesh(q, lambert(c)); m.position.set(x, y, z); C.push(m); }; pc(new THREE.BoxGeometry(0.026, 0.03, 0.12), 0x4a3020, 0, -0.024, -0.05); pc(new THREE.BoxGeometry(0.05, 0.036, 0.012), 0x8a8a92, 0, -0.024, -0.115); pc(new THREE.BoxGeometry(0.006, 0.034, 0.17), 0xc8ccd4, 0, -0.022, -0.2); pc(new THREE.BoxGeometry(0.0065, 0.016, 0.05), 0xc8ccd4, 0, -0.014, -0.3); const k = new THREE.Mesh(mergeMeshes(C), mat); g.add(k); g.userData.lame = k; } mainsVue.add(g); }
  mainsVue.visible = false; scene.add(mainsVue);
}
function poseMains() { // appelé à chaque image, après la caméra
  const G = CH && CH.h && CH.h.alive && CH.vue === 1 ? CH.grimpe : null, D = CH && CH.h && CH.h.alive && CH.vue === 1 ? CH.depece : null; if (!G && !D) { if (mainsVue) mainsVue.visible = false; return; } faitMains(); mainsVue.visible = true; if (bras) bras.visible = false; mainsVue.position.copy(CP.position); mainsVue.quaternion.copy(CP.quaternion); const [g, d] = mainsVue.children, T = performance.now() / 1000; d.userData.lame.visible = !!D;
  if (G) { const k = G.t / G.d, a = Math.sin(k * 9), y = lerp(0.12, -0.34, smooth(0.25, 1, k)); g.position.set(-0.17, y + a * 0.06, -0.5); d.position.set(0.17, y - a * 0.06, -0.5); g.rotation.set(1.05, -0.1, 0.12); d.rotation.set(1.05, 0.1, -0.12); }
  else { const va = Math.sin(T * 7.5), im = Math.sin(T * 1.3); g.position.set(-0.13, -0.15 + im * 0.012, -0.46); g.rotation.set(0.5, -0.45, 0.15); d.position.set(0.08 + im * 0.03, -0.12 - Math.abs(im) * 0.02, -0.42 + va * 0.055); d.rotation.set(0.35, 0.4 + im * 0.12, -0.2); }
}

const _placeCorps = placeChasse; placeChasse = function (dt) { _placeCorps(dt); poseMains(); };

// ---- Les blessures restent sur la bête ----
const rayPlaie = new THREE.Raycaster(), matPlaie = new THREE.MeshLambertMaterial({ color: 0xc01c1c, emissive: 0x5a0808 }), matCoule = new THREE.MeshLambertMaterial({ color: 0x9a1414, emissive: 0x3a0505 }), geoPlaie = new THREE.SphereGeometry(1, 7, 5), geoCoule = new THREE.BoxGeometry(1, 1, 1);
const _impactPlaie = montreImpact; montreImpact = function (u, q) {
  _impactPlaie(u, q); if (SIM || q.zone === 'ricochet' || !q.pt || !u.mesh || OPT.qual === 'bas') return; const P = u.plaies = u.plaies || []; if (P.length >= 18) return;
  const h = CH.h, O = new THREE.Vector3(h.x, h.y + 1.9, h.z), D = new THREE.Vector3(q.pt.x, q.pt.y, q.pt.z).sub(O).normalize(); rayPlaie.set(O, D); rayPlaie.far = 160; u.mesh.updateWorldMatrix(true, true); // la vraie peau, là où elle est dessinée à cet instant
  const T = rayPlaie.intersectObject(u.mesh, true).find(t => { if (P.includes(t.object)) return false; for (let o = t.object; o; o = o.parent) if (!o.visible) return false; return true; }); if (!T) return;
  const r = clamp(0.075 + (CH.A.dmg || 3) * 0.009, 0.075, 0.16) * (CH.A.plombs ? 0.55 : 1), s = T.object.getWorldScale(new THREE.Vector3()).x || 1, pose = (g, mat, dy, a, b, c) => { const m = new THREE.Mesh(g, mat); m.position.copy(T.point); m.position.y += dy; T.object.worldToLocal(m.position); m.scale.set(a / s, b / s, c / s); T.object.add(m); P.push(m); };
  pose(geoPlaie, matPlaie, 0, r, r, r); pose(geoCoule, matCoule, -r * 1.6, r * 0.55, r * 3.2, r * 0.55);
};

// ---- La boue : accroupi dans la vase ou l'eau basse, on s'en couvre. Elle masque l'odeur, et se voit sur les bras ----
const _sentirBoue = sentir; sentir = function (u) { const b = u.b, f0 = b.flaire, k = CH.boue || 0; if (k < 0.35) return _sentirBoue(u); const s = WX.smell; WX.smell = s * (1 - 0.55 * k); try { return _sentirBoue(u); } finally { WX.smell = s; } };
const _blancBoue = new THREE.Color(0xffffff), _brunBoue = new THREE.Color(0x5a4028);
function stepBoue(dt) {
  const h = CH.h, prof = WATER_Y - groundY(h.x, h.z), vase = prof > 0.05 && prof < 0.9 || solSous(h.x, h.z) === 'tourbe'; if (MAPCFG.lave) return; let k = CH.boue || 0;
  if (CH.bas && vase) k += dt * 0.16; else if (prof > 0.5) k -= dt * 0.2; else k -= dt * (WX.id === 'pluie' ? 0.02 : 0.0045); k = clamp(k, 0, 1);
  if (k > 0.5 && !CH.boueDit) { CH.boueDit = 1; say('Couvert de boue. Tu sens la vase plutôt que l\'homme. Pour Damien, c\'est un parfum.', 4.5); } if (k < 0.1) CH.boueDit = 0;
  CH.boue = k; const c = CH.boueC = CH.boueC || new THREE.Color(); c.copy(_blancBoue).lerp(_brunBoue, k * 0.85); for (const R of [bras, mainsVue]) if (R) R.traverse(m => { if (m.material && m.material.color && m.material.vertexColors) m.material.color.copy(c); });
}
const _odeurBoue = etatOdeur; etatOdeur = function () { const r = _odeurBoue(); return (CH.boue || 0) > 0.35 ? [r[0] === 'mal' ? 'or' : 'bon', 'Boueux : odeur masquée'] : r; };

// ---- L'arme s'encrasse : au-delà de 90 coups sans entretien, elle s'enraye parfois. Damien nettoie ----
const usure = () => SAVE.chasse.usure || (SAVE.chasse.usure = {}), SALE = 90, ENTRETIEN = 80;
const _tirerUsure = tirer; tirer = function (...a) {
  if (SIM || !CH || CH.reg.contrat === 'apprendre' || CH.reg.jour) return _tirerUsure(...a); const id = CH.armes[CH.slot].id, n = usure()[id] || 0;
  if (n > SALE && CH.mag && CH.cd <= 0 && CH.rec <= 0 && CH.esq <= 0 && CH.h.alive && Math.random() < Math.min(0.09, (n - SALE) * 0.0008)) { CH.cd = 1.3; snd('vide'); say(pick(['Enrayée. Elle attendait ce moment.', 'Clic. Le bruit le plus fort du monde.', 'Enrayée. Damien t\'avait prévenu, entre deux filets de bave.']), 2); return false; }
  const r = _tirerUsure(...a); if (r !== false) usure()[id] = n + 1; return r;
};
const _offresUsure = offres; offres = function (k) { const L = _offresUsure(k); if (k !== 'damien') return L; const V = Object.entries(usure()).filter(([, n]) => n > SALE * 0.6); if (V.length) L.push(offre('usure', 'Nettoyer tes armes', pts(ENTRETIEN), V.map(([id, n]) => `${armeDe(id).nom} : ${n} coups${n > SALE ? ', elle s\'enraye' : ''}`).join('. ') + '.', () => { armu().pts -= ENTRETIEN; SAVE.chasse.usure = {}; save(); snd('marteau'); COMPTOIR.mot = 'J\'ai sorti un nid, deux dents et une alliance. Slurp. L\'alliance, je la garde.'; }, armu().pts >= ENTRETIEN)); return L; };

// ---- Quand ça rate, on te le dit ----
const RATES = [['guylain', 'Bwarhh ! T\'as tué l\'arbre. Il était célibataire, au moins ?'], ['lucas', '... Le bruit était bien.'], ['jonah', 'À ce rythme-là, ce soir, on tire au sort qui on mange.'], ['adrien', 'Quatre balles dans le décor. J\'inscris « paysage » au tableau de chasse.'], ['paulin', 'Même les soldats en armure blanche visent mieux que ça.'], ['damien', 'C\'est pas l\'arme. Slurp. J\'ai vérifié. C\'est pas l\'arme.'], ['pib', 'On ouvre une bouteille quand tu touches. Je meurs de soif.']];
function stepRates() {
  const t = CH.tirs, o = CH.touches; if (CH.rtT === undefined || o !== CH.rtO) { CH.rtT = t; CH.rtO = o; return; } if (t - CH.rtT < 4 || CH.menace >= 2) return; CH.rtT = t; if (time < (CH.rtN || 0)) return; CH.rtN = time + 90; const [k, m] = pick(RATES); parle(k, m, 4.5);
}
const _pasRates = stepChasse; stepChasse = function (dt, I) { const r = _pasRates(dt, I); if (CH && CH.h && !SIM && !r) { stepBoue(dt); stepRates(); } return r; };
const _quitteCorps = quitteChasse; quitteChasse = function () { if (mainsVue) mainsVue.visible = false; _quitteCorps(); };
