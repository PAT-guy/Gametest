// ================= Envie de rejouer : trophées notés, bêtes nommées, contraintes, pression, chasse du jour =================
const LONGUEUR = { gallimimus: 6, parasaurolophus: 9.5, iguanodon: 10, oviraptor: 2, compy: 0.9, triceratops: 9, stegosaurus: 9, ankylosaurus: 7, pachycephalosaurus: 4.5, brachiosaurus: 22, raptor: 2, deinonychus: 3.4, dilophosaurus: 6.5, allosaurus: 8.5, trex: 12, spinosaurus: 14, pteranodon: 6, quetzalcoatlus: 10, microraptor: 0.8, mosasaurus: 14 };
const MEDAILLES = [[820, 'diamant', '#8cc5d6'], [650, 'or', '#f2c14e'], [450, 'argent', '#d8d8de'], [0, 'bronze', '#c98a4b']];
const medaille = n => MEDAILLES.find(m => n >= m[0]);
const metres = (t, k) => (Math.round((LONGUEUR[t] || 3) * k * 10) / 10).toString().replace('.', ',') + ' m';
const NOMS_BETES = ['Le Borgne', 'La Balafre', 'Vieux Marcel', 'La Patronne', 'Gros Bernard', 'La Boiteuse', 'Sans-Queue', 'L\'Ancien', 'Moustache', 'Le Percepteur', 'Tante Ursule', 'Le Sous-Préfet'];
const DEFIS = {
  aucun: { nom: 'Sans contrainte', txt: '' },
  precis: { nom: 'Pas un tir perdu', txt: 'Chaque coup doit toucher.', ok: () => CH.tirs > 0 && CH.touches >= CH.tirs },
  fantome: { nom: 'Fantôme', txt: 'Aucune bête ne doit t\'attaquer.', ok: () => !CH.agresse },
  poing: { nom: 'Arme de poing', txt: 'L\'arme d\'épaule reste au camp.', ok: () => CH.tirs > 0 && !CH.epaule },
  indemne: { nom: 'Indemne', txt: 'Rentrer sans une égratignure.', ok: () => !CH.blessure },
};
const stats = () => { const S = SAVE.chasse; return S.stats || (S.stats = { temps: 0, tirs: 0, touches: 0, prises: 0, morts: 0, loin: 0 }); };
function grandit(u, k) { u.taille = k; echelle(u, k); }

// Note sur 1000 : la bête (500), le tir (300), la distance (100), la surprise (100).
function noteTrophee(u, b, capt) {
  const t = clamp(((u.taille || 1) / tailleMax(u.type) - 0.86) / 0.36, 0, 1) * 420 + 80;
  const tir = capt ? 300 : b.crane ? 30 : /coeur|cerveau/.test(b.zone || '') ? (b.tard ? 240 : 300) : b.zone === 'poumon' ? 220 : b.zone === 'cou' ? 180 : 90;
  return Math.round(t + tir + Math.min(100, (b.dist || 0) * 2) + (b.surpris ? 100 : 0));
}

// ---- Accroches au reste de la chasse ----
const _compter = compter;
compter = function (u, capt) {
  const n0 = CH.journal.length; _compter(u, capt); if (CH.journal.length === n0) return;
  const j = CH.journal[n0]; j.taille = u.taille || 1; j.note = noteTrophee(u, u.b, capt); j.med = medaille(j.note)[1];
  if (u.nomme) { const prime = 200 + 100 * u.nomme.n; j.nom = u.nomme.nom; CH.bonus += prime; SAVE.chasse.betes = (SAVE.chasse.betes || []).filter(b => b.nom !== u.nomme.nom); say(u.nomme.nom + ' ne reviendra plus. Prime de ' + prime + ' points.', 6); }
};

const _tirer = tirer;
tirer = function (...a) { const poing = CH.A.poing, ok = _tirer(...a); if (ok && !poing) CH.epaule = true; return ok; };

// Pression de chasse : par territoire et par espèce. Trop tuer vide le secteur et rend les survivants méfiants.
const pression = c => { const S = SAVE.chasse; S.pression = S.pression || {}; return S.pression[c] || (S.pression[c] = {}); };
const fatigue = c => Object.entries(pression(c)).filter(([, v]) => v >= 4).map(([t]) => DEFS[t].label.toLowerCase());
const horsRecit = reg => !reg.jour && reg.recit === undefined && reg.contrat !== 'apprendre';

const _lance = lanceChasse;
lanceChasse = function (reg) {
  _lance(reg); if (SIM || !horsRecit(CH.reg)) return;
  const P = pression(CH.reg.carte), cible = CH.C.cible || {};
  for (const [t, v] of Object.entries(P)) {
    const L = units.filter(u => u.b && u.type === t && !u.juv);
    let retire = cible[t] ? 0 : Math.min(L.length - 1, Math.floor(v / 4));
    for (const u of L) { if (retire > 0 && hyp(u, CH.h) > 40) { retire--; removeUnit(u); } else if (v >= 4) u.b.mefiant = 1; }
  }
  const B = SAVE.chasse.betes || [];
  if (B.length && Math.random() < 0.7) {
    const r = pick(B), u = units.find(u => u.b && u.type === r.type && !u.juv && !u.def.fly) || (() => { ajouteTroupe(r.type, 1); return units.filter(u => u.b && u.type === r.type).pop(); })();
    if (u) { u.nomme = r; grandit(u, Math.min(1.35 * tailleMax(r.type), r.taille + 0.04 * r.n)); u.hp = u.maxHp = u.maxHp * (1 + 0.15 * r.n); u.b.mefiant = 1; if (r.boite) { u.b.boite = true; u.b.pat = 1; } later(5, () => say(r.nom + ', ' + DEFS[r.type].label.toLowerCase() + ', rôde dans le secteur' + (r.boite ? '. Elle boite encore, et elle' : '. Elle') + ' se souvient de toi.', 6, 'a')); }
  }
};

const _sentir = sentir;
sentir = function (u) { const g = _sentir(u); return u.b.mefiant ? g * 1.3 : g; };

const _pas = stepChasse;
stepChasse = function (dt, I) {
  const res = _pas(dt, I); if (!CH || !CH.h) return res;
  const h = CH.h; if (h.hp < h.maxHp) CH.blessure = true;
  if (!CH.agresse) CH.agresse = units.some(u => u.b && u.alive && u.b.cible === h && (u.b.st === 'attaque' || u.b.st === 'charge' || u.b.st === 'menace'));
  if (CH.reg.jour && !CH.fini && time >= 600) { say('Dix minutes. On rentre.'); montreFin(finChasse(true)); }
  return res;
};

const _dessine = drawChasse;
drawChasse = function (dt) {
  _dessine(dt); if (!CH || !CH.h || CH.pause) return;
  for (const u of units) if (u.nomme && u.alive && u.mesh && u.mesh.visible && hyp(u, CH.h) < 45 && voit(u, CH.h)) { const p = toScreen(u.x, u.y + u.ud.chest * u.taille + 1.6, u.z); if (p.z < 1) texte(u.nomme.nom, p.x, p.y, '#f2c14e'); }
  if (CH.reg.jour) { const r = Math.max(0, 600 - time); texte('Chasse du jour  ' + clock(r), ox.canvas.width / 2 - 60, 64, r < 60 ? '#ff8a70' : '#fff'); }
};

const _fin = finChasse;
finChasse = function (ok) {
  CH.fini = true;
  const S = SAVE.chasse, d = DEFIS[CH.reg.defi] || DEFIS.aucun; let prime = 0, tenu = false;
  if (ok && d.ok && d.ok() && (CH.journal.length || CH.photos)) { tenu = true; prime = Math.round(pointsChasse() * 0.5); CH.bonus += prime; }
  const lost = !SIM && horsRecit(CH.reg) ? perdues() : [], malus = Math.min(Math.max(0, pointsChasse()), lost.reduce((s, u) => s + Math.round(Math.max(20, u.def.cost * 10) * (condamnee(u) ? 0.5 : 0.3)), 0)); CH.bonus -= malus;
  const r = _fin(ok); if (SIM) return r;
  const st = stats(); st.temps += time; st.tirs += CH.tirs; st.touches += CH.touches; st.prises += CH.journal.length; if (!CH.h.alive) st.morts++;
  for (const j of CH.journal) st.loin = Math.max(st.loin, Math.round(j.dist));
  r.prime = prime - malus; let h = '';
  if (lost.length) { const n = lost.filter(condamnee).length; h += `<p class="mal">${lost.length > 1 ? lost.length + ' bêtes blessées abandonnées' : 'Une bête blessée abandonnée'} : -${malus} points.${n ? ' ' + (n > 1 ? n + ' mourront' : 'Elle mourra') + ' pour rien, au fond d\'un fourré.' : ''}</p>`; }
  if (d.ok) h += tenu ? `<p class="bon">Contrainte « ${d.nom} » tenue : +${prime} points.</p>` : `<p class="dim">Contrainte « ${d.nom} » non tenue.</p>`;
  if (ok) { S.best = S.best || {}; for (const j of CH.journal) if (!S.best[j.type] || j.note > S.best[j.type].note) { if (S.best[j.type]) h += `<p class="bon">Nouveau record de ${DEFS[j.type].label.toLowerCase()} : ${metres(j.type, j.taille)}, ${j.med}.</p>`; S.best[j.type] = { note: j.note, taille: j.taille, med: j.med }; } }
  if (horsRecit(CH.reg)) {
    const P = pression(CH.reg.carte); for (const [c, L] of Object.entries(S.pression)) for (const t in L) if (--L[t] <= 0 || (c !== CH.reg.carte && --L[t] <= 0)) delete L[t];
    for (const j of CH.journal) P[j.type] = (P[j.type] || 0) + 2;
    const B = S.betes = S.betes || [];
    for (const u of units) {
      if (!u.b || !u.alive || u.capt || u.juv || u.hp > u.maxHp * 0.85 || condamnee(u)) continue;
      if (u.nomme) { const b = B.find(b => b.nom === u.nomme.nom); if (b) b.n = Math.min(3, b.n + 1); h += `<p>${u.nomme.nom} s'en est encore tiré. Il sera plus gros la prochaine fois.</p>`; }
      else if (B.length < 4 && u.def.radius >= 0.8) { const libres = NOMS_BETES.filter(n => !B.some(b => b.nom === n)); const nom = pick(libres); B.push({ type: u.type, nom, taille: u.taille || 1, n: 1, boite: !!u.b.boite }); h += `<p>Un ${DEFS[u.type].label.toLowerCase()} blessé s'est échappé. Au camp, on l'appelle déjà <b class="or">${nom}</b>.</p>`; }
    }
  }
  if (CH.reg.jour) {
    const J = S.jour && S.jour.date === CH.reg.jour ? S.jour : (S.jour = { date: CH.reg.jour, best: 0, essais: 0 }); J.essais++; J.best = Math.max(J.best, r.pts);
    h += `<p><b class="or">Chasse du jour : ${r.pts} points</b>, meilleur essai ${J.best}.</p><button class="pxb" id="chScore">Copier mon score</button>`;
    r.partage = `Bataille de dinosaures, chasse du ${CH.reg.jour} : ${r.pts} points, ${CH.journal.length} prise(s). Qui fait mieux ?`;
  }
  r.bilan = h; save(); return r;
};

// ---- Chasse du jour : même terrain, mêmes bêtes, même arme pour tout le monde ----
const dateDuJour = () => new Date().toISOString().slice(0, 10);
function reglageDuJour(date) {
  const n = +date.replace(/-/g, ''), R = makeRng(n), au = L => L[Math.floor(R() * L.length)];
  return { n, reg: { contrat: 'safari', carte: au(['vallee', 'marais', 'canyon']), meteo: au(['clair', 'brume', 'pluie'].filter(k => WEATHER[k])), arme: au(['fusil', 'lunette', 'pompe']), poing: 'pistolet', diff: 'normal', taille: 'vaste', defi: 'aucun', ami: 'aucun', jour: date } };
}
let jourAmorce = '';
function demarreJour() {
  const date = dateDuJour(), J = reglageDuJour(date), avant = Object.assign({}, REG), hasard = Math.random;
  const monte = () => { Object.assign(REG, J.reg); Math.random = makeRng(J.n); try { demarreChasse(); } finally { Math.random = hasard; for (const k in REG) delete REG[k]; Object.assign(REG, avant); } };
  if (jourAmorce !== date) { jourAmorce = date; monte(); quitteChasse(); } // à blanc : les modèles mis en cache ne décalent plus le tirage
  monte();
}

// ---- Écrans ----
function blocDefis() {
  if (!ouvertAu('defis')) return '';
  const J = SAVE.chasse.jour, dj = reglageDuJour(dateDuJour()).reg, f = fatigue(REG.carte), B = SAVE.chasse.betes || [];
  return `<h3>Chasse du jour</h3><p class="dim">Dix minutes, ${MAPS[dj.carte].name}, ${ARMES[dj.arme].nom.toLowerCase()}. La même pour tout le monde.${J && J.date === dj.jour ? ' Ton meilleur : <b class="or">' + J.best + '</b>.' : ''}</p><button class="pxb" id="chJour">Jouer la chasse du jour</button>
    <h3>Contrainte (points +50 %)</h3><div class="rang">${Object.entries(DEFIS).map(([k, d]) => `<button class="pxb mini${(REG.defi || 'aucun') === k ? ' on' : ''}" id="defi_${k}">${d.nom}</button>`).join('')}</div>${DEFIS[REG.defi] && DEFIS[REG.defi].txt ? `<p class="dim">${DEFIS[REG.defi].txt}</p>` : ''}
    ${f.length ? `<p class="dim">Secteur fatigué : ${f.join(', ')} se font rares et méfiants. Change de territoire quelques sorties.</p>` : ''}${B.length ? `<p class="dim">Toujours en vie : ${B.map(b => `<b>${b.nom}</b> (${DEFS[b.type].label.toLowerCase()})`).join(', ')}.</p>` : ''}`;
}
function lieDefis() { on('chJour', demarreJour); for (const k in DEFIS) on('defi_' + k, () => { REG.defi = k; save(); showChasse(); }); }
function blocRecords() {
  const s = stats(), B = SAVE.chasse.best || {}, L = Object.entries(B).sort((a, b) => b[1].note - a[1].note);
  return `${L.length ? '<h3>Records mesurés</h3><table>' + L.map(([t, r]) => `<tr><td>${DEFS[t].label}</td><td>${metres(t, r.taille)}</td><td style="color:${medaille(r.note)[2]}">${r.med}</td><td class="dim">${r.note}</td></tr>`).join('') + '</table><p class="dim">Tes plus belles prises sont exposées au camp.</p>' : '<p class="dim"><b>Records mesurés.</b> Rentre au camp avec une prise pour la faire mesurer.</p>'}
    ${s.temps < 60 ? '' : `<h3>Statistiques</h3><p>${Math.round(s.temps / 60)} min de chasse, ${s.prises} prise(s), ${s.morts} mort(s). Précision ${s.tirs ? Math.round(100 * Math.min(1, s.touches / s.tirs)) : 0} %, plus long tir ${s.loin} m.</p>`}`;
}

// ---- Salle des trophées en plein air : les quatre plus belles prises sur des socles, au camp ----
function exposeTrophees(cx, cz, liste) {
  Object.entries(SAVE.chasse.best || {}).sort((a, b) => b[1].note - a[1].note).slice(0, 4).forEach(([t, r], i) => {
    const [x, z] = lieuCamp(-0.2 + i * 2.7, 8.6), y = groundY(x, z), g = new THREE.Group(), m = makeMesh(t);
    const socle = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 1.7), lambert(0x6e6e78)), or = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.06), lambert(new THREE.Color(medaille(r.note)[2]).getHex()));
    socle.position.y = 0.35; or.position.set(0, 0.45, -0.88); g.add(socle, or);
    const k = Math.min(0.5, 2.4 / (DEFS[t].radius * 2 + 1)) * r.taille; m.scale.setScalar(k); m.position.y = 0.72; m.rotation.y = Math.PI; g.add(m); g.position.set(x, y, z); g.rotation.y = angleCamp(0); if (CH.solides) CH.solides.push({ x, z, r: 1.3 }); scene.add(g); liste.push(g);
  });
}
const _camp = poseCamp;
poseCamp = function () { _camp(); if (CH && horsRecit(CH.reg)) exposeTrophees(CH.camp.x, CH.camp.z, campObj); };
