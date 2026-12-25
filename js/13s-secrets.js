// ================= Rencontres cachées : Elly Clutch, tatie Mireille et Larry =================
// Aucun repère sur la boussole : on tombe dessus en explorant un territoire vaste, pas à chaque sortie.
const SECRETS = {
  elly: { nom: 'Elly Clutch', o: { skin: 0xf4d3b0, hair: 0xc4452e, long: true, hatK: 'aucun', hat: 0x1a1c2c, big: 0.94, femme: true, coiffure: 'longue', jupe: 0xf2c14e, vest: 0xf2c14e, shirt: 0xf4d3b0, pants: 0x23262f, gun: 'rien', plus(part, M, b, h) { // robe d'été, capeline et lunettes de soleil
      const paille = M(0xead09a), N = M(0x23262f), r = M(0xc4452e);
      part(new THREE.CylinderGeometry(0.44, 0.46, 0.035, 12), paille, 0, 0.43, -0.03, h).rotation.x = -0.12; part(new THREE.CylinderGeometry(0.19, 0.22, 0.16, 10), paille, 0, 0.5, -0.04, h); part(new THREE.CylinderGeometry(0.225, 0.228, 0.045, 10), r, 0, 0.455, -0.04, h);
      [-0.09, 0.09].forEach(x => part(Box(0.11, 0.085, 0.02), N, x, 0.24, 0.215, h)); part(Box(0.07, 0.022, 0.02), N, 0, 0.26, 0.215, h);
      [[-0.22, 0.7, 0.3], [0.16, 0.62, 0.34], [0.02, 0.84, 0.27], [-0.1, 0.54, 0.35]].forEach(([x, y, z]) => part(Box(0.055, 0.055, 0.03), M(0xfbf3d9), x, y, z, b)); } }, voix: [262, 0.09, 1, 'triangle'],
    mots: ['Enfin un homme. Enfin, un chasseur. On fera avec.', 'Tu as un très joli fusil. Le reste n\'est pas mal non plus.', 'Je les aime costauds, drôles et lavés. Tu en coches un.', 'Damien est passé. Je lui ai dit : essuie-toi d\'abord.', 'J\'ai mangé trois cœurs cette semaine. Le tien, je le garde pour dimanche.', 'Ne pars pas déjà. Bon, pars. Je regarde.'] },
  mireille: { nom: 'Tatie Mireille', o: { skin: 0xe0b07a, hair: 0xd8c9a3, hatK: 'aucun', hat: 0x1a1c2c, face: 'lunettes', big: 1.04, femme: true, coiffure: 'chignon', jupe: 0xc4452e, levres: 0xa8324a, vest: 0xc4452e, shirt: 0xf4e8c1, pants: 0x4a3a5a, gun: 'tarte', plus(part, M, b, h) { // tenue de Noël : bonnet, col et bas de robe en fourrure, ceinture noire
      const blanc = M(0xfbf3d9), rouge = M(0xc4452e), v = M(0x3e6b2f);
      part(new THREE.CylinderGeometry(0.235, 0.24, 0.09, 10), blanc, 0, 0.45, -0.01, h); part(new THREE.ConeGeometry(0.21, 0.4, 8), rouge, 0.05, 0.68, -0.04, h).rotation.z = -0.45; part(Sph(0.07), blanc, 0.2, 0.83, -0.04, h);
      part(new THREE.CylinderGeometry(0.2, 0.27, 0.11, 10), blanc, 0, 1.58, 0, b).scale.z = 0.75; part(new THREE.CylinderGeometry(0.475, 0.485, 0.1, 10), blanc, 0, 0.5, 0, b).scale.z = 0.8;
      part(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 8), M(0x23262f), 0, 1.15, 0, b).scale.z = 0.78; part(Box(0.09, 0.08, 0.02), M(0xf2c14e), 0, 1.15, 0.155, b);
      part(Box(0.06, 0.05, 0.02), v, -0.12, 1.45, 0.2, b); part(Sph(0.028), rouge, -0.085, 1.45, 0.215, b); } }, voix: [215, 0.1, 1.1, 'sawtooth'],
    mots: ['Joyeux Noël, mon chou ! Viens là que tatie te regarde. Tourne un peu.', 'Tu es tout maigre, mon chou. Il y a de quoi faire, mais il faut nourrir.', 'Cinquante ans, mon chou, et toutes mes dents. Demande à Vauquelin, il a la marque.', 'Le petit Lucas est passé. Il n\'a pas dit un mot. J\'aime les défis.', 'Mon chou, ta chemise est sale. Donne, tatie la lave. Comment ça, non ?', 'Jonah m\'a piqué ma recette. Et mon facteur.'] },
  larry: { nom: 'Larry', voix: null,
    mots: ['Bêêê. (Larry boite en rond. Il dit qu\'avec du foin et de la pierre, il peut servir au développement. Reviens lui parler.)', 'Bêê... (Il regarde derrière toi. Aucun brun à moto en vue. Il respire.)', 'BÊÊÊ ! (Quelqu\'un a dit « guitare ».)', 'Bêê. (Il gratte le sol. Avec du foin et de la pierre, il peut servir au développement.)', 'Bêê. (Quarante fois le même accord, toute une nuit. Larry n\'a jamais demandé de rappel.)', 'Bêêê. (Il te confie que Lucas n\'a même pas klaxonné.)'] },
};
for (const k of ['elly', 'mireille']) DEFS['p_' + k] = { key: 'p_' + k, team: 'hunters', label: SECRETS[k].nom, cost: 0, desc: '', build: () => buildHunter(Object.assign({ gunLen: 1, gunW: 0.09, sleeve: true, vivant: true }, SECRETS[k].o)), hp: 1, speed: 0, range: 0, damage: 0, cooldown: 99, radius: 0.45, passive: true };
for (const k in SECRETS) if (SECRETS[k].voix) TIMBRES[k] = SECRETS[k].voix;
SND.bele = (t, v) => { for (let i = 0; i < 5; i++) tone(t + i * 0.07, 0.09, v * 0.2, 'sawtooth', i % 2 ? 430 : 370, i % 2 ? 390 : 340); };

function parleSecret(k) {
  if (k === 'larry' && CH.secret.larry) { ouvreChantiers(); return; }
  const P = SECRETS[k], n = CH.secret[k] = (CH.secret[k] || 0) + 1, txt = n === 1 ? P.mots[0] : pick(P.mots.slice(1));
  if (k === 'larry') { snd('bele'); say('Larry, le mouton qui boite : ' + txt, 6); } else { say(P.nom + ' : ' + txt, 6); parole(k, txt); }
  if (n > 1 || SIM) return;
  const R = SAVE.chasse.secrets || (SAVE.chasse.secrets = {}); R[k] = 1;
  const combien = 'Rencontre secrète, ' + Object.keys(R).length + ' sur 3. ';
  if (k === 'mireille') { CH.h.hp = CH.h.maxHp; later(6, () => CH && say(combien + 'Part de tarte : vie au maximum.', 4)); }
  if (k === 'elly') { CH.souffle = 100; CH.bonus += 60; later(6, () => CH && say(combien + 'Un baiser soufflé : 60 points et le souffle revenu.', 4)); }
  if (k === 'larry') { CH.bonus += 60; later(6, () => CH && say(combien + 'Une touffe de laine : 60 points.', 4)); }
  save();
}
const lieuSecret = (nom, k, e, forme) => ({ nom, ic: '♥', c: '#ff8a70', r: 3.2, e, forme, agir(l) { l.fait = false; parleSecret(k); } });
Object.assign(LIEUX, {
  elly: lieuSecret('Elly Clutch', 'elly', 'aborder la belle rousse', put => { put(Box(2.2, 0.06, 1.6), 0x8e2c25, 0, 0.03, -0.3); put(Box(0.5, 0.35, 0.4), 0xb8814e, 0.8, 0.22, -0.4); put(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 6), 0x23331f, -0.7, 0.28, -0.2); }),
  mireille: lieuSecret('Tatie Mireille', 'mireille', 'saluer la dame', put => { put(Box(1.1, 0.08, 0.8), 0xf4e8c1, -1.1, 0.75, 0); [[-1.55, -0.3], [-0.65, -0.3], [-1.55, 0.3], [-0.65, 0.3]].forEach(([x, z]) => put(Box(0.08, 0.75, 0.08), 0x744630, x, 0.37, z)); put(new THREE.CylinderGeometry(0.25, 0.22, 0.14, 8), 0xe0a042, -1.1, 0.87, 0); put(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 8), 0xc4452e, -1.1, 0.96, 0); }),
  larry: lieuSecret('Larry', 'larry', 'approcher le mouton', put => { const laine = 0xf4f0e2, peau = 0x3b2a22; put(new THREE.DodecahedronGeometry(0.55, 0), laine, 0, 0.82, 0).scale.set(1, 0.85, 1.35); [[0.22, 1.12, 0.2], [-0.25, 1.08, -0.3], [0, 1.0, -0.68]].forEach(([x, y, z]) => put(new THREE.DodecahedronGeometry(0.26, 0), laine, x, y, z));
    put(Box(0.34, 0.36, 0.38), peau, 0, 1.08, 0.82); put(Box(0.36, 0.16, 0.26), laine, 0, 1.3, 0.76); [-0.22, 0.22].forEach(x => { put(Box(0.18, 0.07, 0.1), peau, x, 1.14, 0.76); put(Box(0.07, 0.07, 0.03), 0xfbf3d9, x * 0.4, 1.13, 1.02); });
    [[-0.26, 0.42], [0.26, 0.42], [0.26, -0.42]].forEach(([x, z]) => put(Box(0.13, 0.55, 0.13), peau, x, 0.28, z)); put(Box(0.13, 0.4, 0.13), peau, -0.26, 0.4, -0.42).rotation.x = 0.5; put(Box(0.18, 0.13, 0.18), 0xc4452e, -0.26, 0.42, -0.43); }),
});
// ---- Foin, pierre et chantiers de Larry ----
const CHANTIERS = {
  grenier: { nom: 'Grenier à foin', foin: 4, pierre: 2, effet: 'Un appât de plus à chaque sortie.' },
  forge: { nom: 'Établi de pierre', foin: 2, pierre: 4, effet: 'Un piège de plus à chaque sortie.' },
  dortoir: { nom: 'Dortoir en paille', foin: 6, pierre: 3, effet: 'Trois points de vie en plus : on dort enfin.' },
  enclos: { nom: 'Enclos interdit à Lucas', foin: 5, pierre: 5, effet: 'Larry ne s\'enfuit plus devant Lucas. Il respire.' },
};
const stock = () => SAVE.chasse.stock || (SAVE.chasse.stock = { foin: 0, pierre: 0 });
function bati(k) { return (SAVE.chasse.chantiers || {})[k] ? 1 : 0; }
function construit(k) {
  const C = CHANTIERS[k], S = stock(); if (bati(k) || S.foin < C.foin || S.pierre < C.pierre) return false;
  S.foin -= C.foin; S.pierre -= C.pierre; (SAVE.chasse.chantiers || (SAVE.chasse.chantiers = {}))[k] = 1; save(); snd('renfort'); return true; // vaut à partir de la prochaine sortie
}
function ouvreChantiers() {
  if (SIM) return; const S = stock(); metsPause(true); snd('bele');
  show('larry', `<h2>Les chantiers de Larry</h2><p class="solde"><b class="or">${S.foin} foin</b>, <b class="or">${S.pierre} pierre</b> en réserve.</p><p class="dim">Ramasse les meules et les tas de pierres sur les territoires vastes. Un chantier sert dès la sortie suivante.</p>
    <div class="reponses">${Object.entries(CHANTIERS).map(([k, C]) => `<button class="pxb${bati(k) ? ' on' : ''}" id="cha_${k}"${bati(k) || S.foin < C.foin || S.pierre < C.pierre ? ' disabled' : ''}><b>${C.nom}</b> <span class="${bati(k) ? 'bon' : 'or'}">${bati(k) ? 'bâti' : C.foin + ' foin, ' + C.pierre + ' pierre'}</span><br><span class="dim">${C.effet}</span></button>`).join('')}</div>
    <div class="pied"><button class="pxb go" id="chaNon">Laisser Larry</button></div>`, true);
  for (const k in CHANTIERS) on('cha_' + k, () => { construit(k); ouvreChantiers(); }); on('chaNon', () => metsPause(false));
}
const tas = (nom, ic, c, e, k, forme) => ({ nom, ic, c, r: 2.4, e, forme, agir(l) {
  const S = stock(); S[k]++; save(); snd('clic'); if (l.m) scene.remove(l.m); say(nom + ' : ' + S[k] + ' en réserve.' + (S[k] === 1 ? ' Larry saurait quoi en faire.' : ''), 3); } });
Object.assign(LIEUX, {
  foin: tas('Foin', '≡', '#ffe08a', 'ramasser le foin', 'foin', put => { put(new THREE.CylinderGeometry(0.55, 0.75, 0.7, 9), 0xe0a042, 0, 0.35, 0); put(new THREE.ConeGeometry(0.62, 0.55, 9), 0xf2c14e, 0, 0.95, 0); put(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 9), 0x8a5a3a, 0, 0.55, 0); }),
  pierre: tas('Pierre', '▲', '#c8c8cc', 'ramasser la pierre', 'pierre', put => { [[0, 0.3, 0, 0.42], [0.45, 0.2, 0.15, 0.28], [-0.35, 0.22, 0.2, 0.3], [0.08, 0.68, 0.05, 0.24]].forEach(([x, y, z, r], i) => put(new THREE.DodecahedronGeometry(r, 0), i % 2 ? 0x8a8a92 : 0x6e6e78, x, y, z)); }),
});
function placeSecret(k, dmin) { // hors de CH.lieux : ni repère, ni effet sur les objectifs
  const B = MAP - 14, p = placeLibre(() => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - CH.camp.x, z - CH.camp.z) > dmin && CH.lieux.concat(CH.tas, CH.secrets.map(s => s.l)).every(l => Math.hypot(l.x - x, l.z - z) > 10) ? [x, z] : [999, 0]; }, 1.1, 400);
  if (!p) return null; const l = { k, x: p[0], z: p[1], fait: false }; poseLieu(l); return l;
}
function initSecrets() {
  CH.secret = {}; CH.secrets = []; CH.tas = []; if (SIM || CH.reg.contrat === 'apprendre') return;
  const h = CH.h; if (bati('dortoir')) { h.maxHp += 3; h.hp = h.maxHp; }
  if (MAP < 60) return;
  for (let i = 0; i < 8; i++) { const l = placeSecret(i < 4 ? 'foin' : 'pierre', 14); if (l) CH.tas.push(l); }
  for (const k in SECRETS) { if (k !== 'larry' && !(CH.reg.secrets || Math.random() < 0.6)) continue; const l = placeSecret(k, 30); if (!l) continue; const S = { k, l, x0: l.x, z0: l.z, t: 0, cri: 0 }; CH.secrets.push(S);
    if (k !== 'larry') { const m = makeMesh('p_' + k); m.userData.mat.userData.tag.value = 1; m.position.set(l.x, floorY(l.x, l.z), l.z); scene.add(m); campObj.push(m); S.m = m; } }
}
function peurDeLucas(x, z) { // Lucas qui passe, à moto ou à pied : Larry détale
  const K = CH.equipe && CH.equipe.course; if (K && K.k === 'lucas' && Math.hypot(K.x - x, K.z - z) < 22) return K;
  const a = CH.ami; return a && a.g.k === 'lucas' && Math.hypot(a.g.x - x, a.g.z - z) < 12 ? a.g : null;
}
function stepSecrets(dt) {
  const moi = CH.h; if (moi.alive && !CH.pres) CH.pres = (CH.tas || []).concat((CH.secrets || []).map(s => s.l)).find(l => !l.fait && Math.hypot(l.x - moi.x, l.z - moi.z) < LIEUX[l.k].r) || null;
  for (const S of CH.secrets || []) {
    const h = CH.h, l = S.l;
    if (S.m) { if (Math.hypot(h.x - l.x, h.z - l.z) < 14) S.m.rotation.y += angle(Math.atan2(h.x - l.x, h.z - l.z) - S.m.rotation.y) * Math.min(1, dt * 3); continue; }
    const P = !bati('enclos') && peurDeLucas(l.x, l.z); let tx, tz, v = 0.5;
    if (P) { tx = l.x + (l.x - P.x); tz = l.z + (l.z - P.z); v = 2.6; if (time > S.cri) { S.cri = time + 7; snd('bele'); say('Larry a reconnu Lucas. BÊÊÊÊ !', 3); } }
    else { S.t += dt * 0.25; tx = S.x0 + Math.sin(S.t) * 3; tz = S.z0 + Math.cos(S.t * 0.7) * 3; if (Math.hypot(h.x - l.x, h.z - l.z) < 3.2) v = 0; }
    const d = Math.hypot(tx - l.x, tz - l.z); if (d > 0.1 && v) { const pas = Math.min(d, v * dt), nx = l.x + (tx - l.x) / d * pas, nz = l.z + (tz - l.z) / d * pas; if (terrainLibre(nx, nz, 0.5)) { l.x = nx; l.z = nz; if (l.m) l.m.rotation.y = Math.atan2(tx - l.x, tz - l.z); } }
    if (l.m) { const boite = v && d > 0.1 ? Math.max(0, Math.sin(time * (v > 1 ? 14 : 6))) : 0; l.m.position.set(l.x, floorY(l.x, l.z) - boite * 0.12, l.z); l.m.rotation.z = -boite * 0.16; }
  }
}
