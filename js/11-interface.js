// ================= Portraits =================
const IC = 96, icons = {}, iconScene = new THREE.Scene(), iconRT = new THREE.WebGLRenderTarget(IC, IC, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), iconCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
iconScene.add(new THREE.HemisphereLight(0xffffff, 0x6a6a5a, 1.6)); { const l = new THREE.DirectionalLight(0xfff0d0, 2.4); l.position.set(3, 5, 4); iconScene.add(l); }
const iconNet = new THREE.WebGLRenderTarget(192, 192, { samples: 4 });
const iconFace = new THREE.DirectionalLight(0xffe8d0, 0); iconFace.position.set(-1, 1, 6); iconScene.add(iconFace); // les portraits : un éclairage de face, sinon les visages se perdent dans l'ombre
function icon(type, buste) {
  const cle = buste ? type + '_buste' : type; if (icons[cle]) return icons[cle];
  const T = NET ? 192 : IC, RT = NET ? iconNet : iconRT, m = makeMesh(type); m.rotation.y = buste ? 0.42 : 0.75; iconScene.add(m); iconFace.intensity = buste ? 0.75 : 0; m.updateMatrixWorld(true);
  let b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = Math.max(s.x, s.y + s.z * 0.35) * 0.5;
  if (buste) { m.userData.head.getWorldPosition(c); c.y += 0.17; r = 0.44; }
  iconCam.left = iconCam.bottom = -r; iconCam.right = iconCam.top = r; iconCam.position.set(c.x, c.y + (buste ? 2.5 : 12), c.z + 30); iconCam.lookAt(c); iconCam.updateProjectionMatrix();
  const old = renderer.getClearAlpha(), oc = renderer.getClearColor(new THREE.Color()); renderer.setClearColor(0, 0); renderer.setRenderTarget(RT); renderer.clear(); renderer.render(iconScene, iconCam);
  const px = new Uint8Array(T * T * 4); renderer.readRenderTargetPixels(RT, 0, 0, T, T, px); renderer.setRenderTarget(null); renderer.setClearColor(oc, old); iconScene.remove(m);
  const cv = document.createElement('canvas'); cv.width = cv.height = T; const x = cv.getContext('2d'), im = x.createImageData(T, T), g = v => Math.min(255, Math.pow(v / 255, 1 / 2.2) * (buste ? 262 : 255));
  if (NET) for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { const a = ((T - 1 - i) * T + j) * 4, o = (i * T + j) * 4, q = px[a + 3]; if (!q) continue; for (let k = 0; k < 3; k++) im.data[o + k] = g(Math.min(255, px[a + k] * 255 / q)); im.data[o + 3] = q; }
  else for (let i = 0; i < IC; i++) for (let j = 0; j < IC; j++) { const a = ((IC - 1 - i) * IC + j) * 4, o = (i * IC + j) * 4; if (px[a + 3] < 128) continue; const R = g(px[a]), G = g(px[a + 1]), Bl = g(px[a + 2]); let best = 0, bd = 1e9; paletteRGB.forEach((p, k) => { const d = (p[0] - R) ** 2 + (p[1] - G) ** 2 + (p[2] - Bl) ** 2; if (d < bd) { bd = d; best = k; } }); im.data[o] = paletteRGB[best][0]; im.data[o + 1] = paletteRGB[best][1]; im.data[o + 2] = paletteRGB[best][2]; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return icons[cle] = cv.toDataURL();
}
const img = t => `<img src="${icon(t)}" alt="">`;

// ================= Messages et écrans =================
let msgTimer = 0;
function say(text, t = 2.8) { if (SIM) return; $('msg').textContent = text; msgTimer = t; }
let page = '';
{ const p = $('page'), c = () => p.querySelector(':scope > .corps'), d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop'); Object.defineProperty(p, 'scrollTop', { get: () => d.get.call(c() || p), set: v => d.set.call(c() || p, v) }); } // le contenu défile dans .corps, les boutons du pied restent visibles
function show(id, html, narrow) { const p = $('page'), y = page === id && /^(libre|camp|carcasse|defi)$/.test(id) ? p.scrollTop : 0; page = id; // un choix dans un écran ne le fait pas remonter
  p.className = 'panel' + (narrow ? ' etroit' : ''); p.innerHTML = html; const f = p.lastElementChild; if (f && f.classList.contains('pied')) { const c = document.createElement('div'); c.className = 'corps'; while (p.firstChild !== f) c.append(p.firstChild); p.prepend(c); } $('ecran').style.display = 'flex'; p.scrollTop = y; }
function hideScreen() { page = ''; $('ecran').style.display = 'none'; }
const on = (id, f) => { const e = $(id); if (e) e.onclick = ev => { snd('clic'); f(ev); }; };
const opts = (name, list, cur) => `<div class="rang" data-g="${name}">` + list.map(([v, l, t]) => `<button class="pxb${v === cur ? ' on' : ''}" data-v="${v}" id="${name}_${v}" aria-pressed="${v === cur}" title="${esc(t || '')}">${esc(l)}</button>`).join('') + '</div>';
function bindOpts(obj, after) { document.querySelectorAll('#page [data-g]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { obj[g.dataset.g] = b.dataset.v; snd('clic'); after(g.dataset.g); })); }

function showMenu() {
  phase = 'menu'; setPointVisible(false); setEscortLine(false); clearAll(); gameMode = 'elim'; setBars();
  if (!mapReady) { applyMap({ map: 'vallee' }); mapReady = true; }
  setWeather('clair'); autoArmy('hunters', 'player', 60); autoArmy('dinos', 'ai', 60);
  viewH = 36; camTarget.set(0, 0, 0); placeCamera();
  const w = Object.keys(SAVE.ach).length, neuf = !SAVE.guide && !SAVE.chasse.n, guide = `<button class="pxb${neuf ? ' neuf' : ''}" id="mGuide">Apprendre à chasser</button>`;
  const porte = (id, t, d, L) => `<button class="porte" id="${id}"><span class="scene">${L.map(img).join('')}</span><b>${t}</b><small>${d}</small></button>`;
  show('menu', `<h1 class="titre"><img src="logo.png" alt="Bataille de dinosaures"></h1><p class="accroche">Une île, six cents habitants, et des géologues qui auraient dû rester au bar. <span class="dim" id="mVersion">${VERSION}</span></p><div class="portes"><div>${porte('mChasse', 'Chasser', 'À pied, seul face aux dinosaures. Onze chapitres.', ['trex', 'p_guylain'])}</div>
    <div>${porte('mLibre', 'Commander', 'Mène la bataille vue d\'en haut : bataille libre, campagne, défi du jour.', ['p_vauquelin', 'triceratops'])}</div></div>
    <div class="principal">${neuf ? guide : ''}<button class="pxb" id="mOpt">Options</button><button class="pxb" id="mAutres" aria-expanded="false" aria-controls="autres">Autres</button></div>
    <div id="autres" hidden><h3>Bataille</h3><div class="rang"><button class="pxb" id="mCamp">Campagne${SAVE.camp && !SAVE.camp.over ? ' (tour ' + SAVE.camp.turn + ')' : ''}</button><button class="pxb" id="mDefi">Défi du jour</button><button class="pxb" id="mTuto">Apprendre à commander</button><button class="pxb" id="mEdit">Éditeur de carte</button></div>
    <h3>Consulter</h3><div class="rang">${neuf ? '' : guide}<button class="pxb" id="mFiches">Fiches des unités</button><button class="pxb" id="mPalm">Palmarès (${w}/${Object.keys(ACH).length})</button></div>
    <h3>Le jeu</h3><div class="rang"><button class="pxb" id="mSave">Sauvegarde</button><button class="pxb" id="mAvis">Donner mon avis</button><button class="pxb" id="mCred">Crédits</button></div></div>${saveOk ? '' : '<p class="mal">Ce navigateur refuse la sauvegarde : ta progression sera perdue à la fermeture.</p>'}`);
  on('mAutres', () => { const a = $('autres'); a.hidden = !a.hidden; $('mAutres').setAttribute('aria-expanded', !a.hidden); $('mAutres').classList.toggle('on', !a.hidden); if (!a.hidden) a.scrollIntoView({ block: 'nearest' }); }); on('mLibre', showSkirmish); on('mChasse', () => showChasse()); on('mGuide', lanceGuide); on('mCamp', showCampaign); on('mDefi', showDaily); on('mTuto', startTuto); on('mFiches', () => showCodex()); on('mEdit', openEditor); on('mPalm', showPalmares); on('mOpt', () => showOptions()); $('mAvis').onclick = () => ouvreAvis(); $('mCred').onclick = () => ouvreCredits(); on('mSave', showSave);
}
let mapReady = false;
function applyMap(c) {
  if (c.map === 'perso') { const m = SAVE.maps[c.slot || 0]; if (m) { buildMap(decodeMap(m)); currentMap = 'perso'; return; } c.map = 'vallee'; }
  if (c.map && MAPS[c.map]) { buildMap(MAPS[c.map]); currentMap = c.map; } else { buildMap(randomMap(c.seed || 1)); currentMap = 'alea'; }
  mapReady = true;
}

// ---- Bataille libre ----
const SK = { player: 'hunters', enemy: 'dinos', map: 'vallee', mode: 'point', weather: 'clair', diff: 'normal', events: 'oui', seed: 1 + Math.floor(rnd(9999)) };
function showSkirmish() {
  const maps = Object.entries(MAPS).filter(e => !e[1].chasse).map(([k, m]) => [k, m.name, m.desc]).concat([['alea', 'Générée', 'Une carte neuve à partir d\'un numéro']], SAVE.maps.map((m, i) => m ? ['perso' + i, m.n, 'Ta carte'] : null).filter(Boolean));
  const m = MAPS[SK.map];
  show('libre', `<h2>Commander</h2><div class="rang"><button class="pxb" id="lCamp">Campagne${SAVE.camp && !SAVE.camp.over ? ' (tour ' + SAVE.camp.turn + ')' : ''}</button><button class="pxb" id="lDefi">Défi du jour</button><button class="pxb${SAVE.tuto || SAVE.stats.games ? '' : ' neuf'}" id="lTuto">Apprendre</button></div><h2>Bataille libre</h2><div class="duo"><div>
    <h3>Ton camp</h3>${opts('player', [['hunters', 'Chasseurs'], ['dinos', 'Dinosaures']], SK.player)}
    <h3>Adversaire</h3>${opts('enemy', [['dinos', 'Dinosaures'], ['hunters', 'Chasseurs']], SK.enemy)}
    <h3>Carte</h3>${opts('map', maps, SK.map)}${SK.map === 'alea' ? `<div class="rang">Numéro <input id="seed" size="6" value="${SK.seed}" inputmode="numeric"><button class="pxb mini" id="reseed">Autre</button></div>` : ''}
    <h3>Mode</h3>${opts('mode', Object.entries(MODES).map(([k, v]) => [k, v.name]), SK.mode)}</div><div>
    <h3>Météo</h3>${opts('weather', Object.entries(WEATHER).map(([k, v]) => [k, v.name]).concat([['hasard', 'Au hasard']]), SK.weather)}
    <h3>Difficulté</h3>${opts('diff', Object.entries(DIFF).map(([k, v]) => [k, v.name]), SK.diff)}
    <h3>Événements imprévus</h3>${opts('events', [['oui', 'Oui'], ['non', 'Non']], SK.events)}
    <p style="margin-top:14px"><span class="or">${MODES[SK.mode].name}.</span> ${MODES[SK.mode].desc}</p>
    <p class="dim">${m ? m.desc : SK.map === 'alea' ? 'Relief, rivière, ponts et grottes sont tirés du numéro.' : 'Carte dessinée par toi.'}</p>
    <p class="dim">${SK.weather === 'hasard' ? 'La météo sera une surprise.' : WEATHER[SK.weather].desc}</p>
    <p class="dim">${{ facile: 'L\'ennemi a 20 % de budget en moins et joue naïvement.', normal: 'Budgets égaux. L\'ennemi s\'adapte un peu à tes dernières armées.', difficile: 'L\'ennemi a 7 % de budget en plus et contre tes habitudes.', expert: 'L\'ennemi a 17 % de budget en plus et se construit contre tes dernières armées.' }[SK.diff]}</p></div></div>
    <div class="pied"><button class="pxb" id="retour">Retour</button><button class="pxb go" id="go">Préparer la bataille</button></div>`);
  bindOpts(SK, showSkirmish); on('retour', showMenu); on('lCamp', showCampaign); on('lDefi', showDaily); on('lTuto', startTuto);
  on('reseed', () => { SK.seed = 1 + Math.floor(rnd(99999)); showSkirmish(); });
  const s = $('seed'); if (s) s.onchange = () => { SK.seed = clamp(parseInt(s.value) || 1, 1, 9999999); };
  on('go', () => { const c = { player: SK.player, enemy: SK.enemy, mode: SK.mode, diff: SK.diff, events: SK.events === 'oui', weather: SK.weather === 'hasard' ? pick(Object.keys(WEATHER)) : SK.weather, seed: SK.seed }; if (SK.map.startsWith('perso')) { c.map = 'perso'; c.slot = +SK.map[5]; } else c.map = SK.map === 'alea' ? null : SK.map; prepare(c); });
}

// ---- Déploiement ----
let budget = BUDGET, selectedType = null, playerTeam = null, lastCfg = null, armyOrder = 'attack';
function prepare(c) {
  lastCfg = Object.assign({}, c); if (!c.sameMap) applyMap(c); setWeather(c.weather || 'clair');
  c.foes = c.foes || SAVE.hist[c.player].slice(-3).flat(); setupBattle(c);
  playerTeam = c.player; budget = c.budget || BUDGET; phase = 'deploy'; hideScreen(); setBars();
  setPointVisible(gameMode === 'point'); if (gameMode === 'escort') setEscortLine(true);
  zoneOutline(playerZone(), 0xffe08a);
  if (gameMode === 'ambush') { zoneLines.push(circleLine(AMBUSH_CAMP.x, AMBUSH_CAMP.z, AMBUSH_NOPLACE, 0xc4452e)); } else if (gameMode !== 'waves') zoneOutline(ZONES.ai, 0xc4452e);
  selectedType = cardTypes()[0]; buildCards();
  viewH = gameMode === 'ambush' ? 56 : 42; camYaw = Math.PI / 4; camTarget.set(5, 0, gameMode === 'ambush' ? 0 : 11); placeCamera();
  say(MODES[gameMode].desc + (gameMode === 'ambush' ? '' : ' Place ton armée dans la zone jaune.'), 6);
}
const reserve = t => SAVE.camp.army.filter(v => v.type === t && !v.out && !units.some(u => u.vet === v)).sort((a, b) => b.lvl - a.lvl);
function cardTypes() { if (B.camp) return ROSTER[playerTeam].filter(t => SAVE.camp.army.some(v => v.type === t && !v.out) && roster(playerTeam).includes(t)); return roster(playerTeam).filter(t => !B.allow || B.allow.includes(t)); }
function buildCards() {
  const box = $('cards'); box.innerHTML = '';
  for (const t of cardTypes()) {
    const d = DEFS[t], n = units.filter(u => u.owner === 'player' && u.type === t && !u.def.building).length, c = document.createElement('div'), left = B.camp ? reserve(t).length : 0;
    c.className = 'card panel' + (t === selectedType ? ' sel' : '') + (d.cost > budget || (B.camp && !left) ? ' cher' : ''); c.dataset.t = t;
    c.innerHTML = `<b${d.label.length > 14 ? ' class="long"' : ''}>${d.label}</b>${img(t)}<span class="c"><i>${d.cost}</i><br>${B.camp ? n + '/' + (n + left) : '×' + n}</span>`;
    c.onclick = () => { selectedType = t; buildCards(); }; c.onpointerenter = () => fiche(t); box.appendChild(c);
  }
  $('btnLaunch').disabled = !units.some(u => u.owner === 'player' && fighter(u)); fiche(selectedType);
}
const gauge = (l, v, max, txt) => `<div class="jauge"><span>${l}</span><i style="--v:${Math.round(clamp(v / max, 0, 1) * 100)}%"></i><span>${txt || String(v).replace('.', ',')}</span></div>`;
function ficheHtml(t) { const d = DEFS[t], a = d.abil && ABIL[d.abil]; return `${img(t)}<b>${d.label}</b><br><span class="dim">${d.tag || (d.ranged ? 'Distance' : 'Mêlée')} · coût ${d.cost}</span><div style="clear:both">${gauge('Vie', d.hp, 45)}${gauge('Dégâts', d.damage, 6)}${gauge('Cadence', d.cooldown > 50 ? 0 : 1 / d.cooldown, 3.5, d.cooldown > 50 ? '0' : (1 / d.cooldown / CD_MULT).toFixed(1).replace('.', ',') + '/s')}${gauge('Portée', d.range, 32)}${gauge('Vitesse', d.speed, 10)}</div><p style="margin:6px 0 0">${d.desc}</p>${a ? `<p style="margin:4px 0 0" class="or">${a.label} : <span style="color:#f4e8c1">${a.desc}</span></p>` : ''}`; }
function fiche(t) { const f = $('fiche'); if (!t || phase !== 'deploy') { f.style.display = 'none'; return; } f.innerHTML = ficheHtml(t); f.style.display = 'block'; }
$('btnAuto').onclick = () => {
  if (B.camp) { for (const v of SAVE.camp.army.filter(v => !v.out && !units.some(u => u.vet === v)).sort((a, b) => b.lvl - a.lvl || DEFS[b.type].cost - DEFS[a.type].cost)) if (DEFS[v.type].cost <= budget && cardTypes().includes(v.type)) { autoArmy(playerTeam, 'player', 0, { forced: [v] }); if (autoArmy.last.length) budget -= DEFS[v.type].cost; } }
  else if (B.allow) { for (let i = 0; i < 40; i++) { const L = B.allow.filter(t => DEFS[t].cost <= budget); if (!L.length) break; const t = pick(L); autoArmy(playerTeam, 'player', 0, { forced: [t] }); if (autoArmy.last.length) budget -= DEFS[t].cost; } }
  else { const n = units.length, b = budget; autoArmy(playerTeam, 'player', budget); budget = b - units.slice(n).reduce((s, u) => s + (u.enclos ? 0 : u.def.cost), 0); }
  buildCards();
};
function clearPlayer() { units.filter(u => u.owner === 'player' && !u.def.convoy && !u.def.building).forEach(removeUnit); budget = B.budget || BUDGET; }
$('btnClear').onclick = () => { clearPlayer(); buildCards(); };
$('btnSaveArmy').onclick = () => { SAVE.armies[playerTeam] = units.filter(u => !u.enclos).filter(u => u.owner === 'player' && !u.def.passive || u.owner === 'player' && u.def.wall).map(u => [u.type, +u.x.toFixed(1), +u.z.toFixed(1)]); save(); say(saveOk ? 'Armée gardée : ' + SAVE.armies[playerTeam].length + ' unités.' : 'Sauvegarde refusée par le navigateur.'); };
$('btnLoadArmy').onclick = () => {
  const A = SAVE.armies[playerTeam]; if (!A || !A.length) { say('Aucune armée gardée pour ce camp.'); return; } if (B.camp) { say('En campagne, l\'armée vient de tes effectifs.'); return; }
  clearPlayer(); let miss = 0; for (const [t, x, z] of A) { if (!cardTypes().includes(t) || DEFS[t].cost > budget) { miss++; continue; } if (!canPlace(t, x, z, playerZone())) addUnit(t, x, z, 'player'); else { autoArmy(playerTeam, 'player', 0, { forced: [t] }); if (!autoArmy.last.length) { miss++; continue; } } budget -= DEFS[t].cost; }
  buildCards(); if (miss) say(miss + ' unité(s) n\'ont pas pu être placées ici.');
};
$('btnQuit').onclick = () => { if (B.camp) showCampaign(); else if (B.daily) showDaily(); else { showMenu(); showSkirmish(); } };
$('btnLaunch').onclick = launch;
function placeAt(p) {
  if (!p || !selectedType) return; const d = DEFS[selectedType];
  if (d.cost > budget) { say('Budget insuffisant.'); return; }
  let vet = null; if (B.camp) { vet = reserve(selectedType)[0]; if (!vet) { say('Plus de réserve pour cette unité.'); return; } }
  const err = canPlace(selectedType, p.x, p.z, playerZone()); if (err) { say(err); return; }
  const u = addUnit(selectedType, p.x, p.z, 'player', vet); budget -= d.cost; dust(p.x, p.z, 3); snd('clic'); buildCards();
}
function removeAt(p) { const u = p && unitNear(p, o => o.owner === 'player' && !o.def.convoy && !o.def.building, 1); if (!u) return; if (!u.enclos) budget += u.def.cost; removeUnit(u); buildCards(); }
function launch() {
  if (!units.some(u => u.owner === 'player' && fighter(u))) return;
  zoneLines.forEach(l => scene.remove(l)); zoneLines = [];
  if (!B.camp && !B.tuto) { const H = SAVE.hist[playerTeam]; H.push(typesOf('player')); while (H.length > 3) H.shift(); }
  startBattle(); armyOrder = 'attack'; paused = false; gameSpeed = 1; heat = 0.2;
  if (gameMode === 'ambush') { armyOrder = 'sneak'; units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'sneak', stay: false }; }); }
  viewH = 40; camTarget.set(0, 0, gameMode === 'waves' ? 8 : 0); placeCamera(); setBars(); buildRfBar(); syncBar();
  const intro = B.camp && foeIntro(); say(intro ? intro : gameMode === 'ambush' ? 'Les zones jaunes montrent ce que voient les gardes. Ruse en bas de l\'écran, puis passe en Charge pour frapper.' : ['camp', 'boss', 'waves'].includes(gameMode) ? MODES[gameMode].desc : 'Général adverse : ' + PERSO[brain.perso].name + ', ' + PERSO[brain.perso].desc + '.', 5);
}
function setBars() {
  const f = (id, v, d = 'flex') => { $(id).style.display = v ? d : 'none'; };
  f('deploy', phase === 'deploy'); f('battlebar', phase === 'battle'); f('renforts', phase === 'battle' && rfOn(), 'block'); f('editbar', phase === 'edit'); if (phase !== 'deploy') $('fiche').style.display = 'none'; if (phase !== 'battle') { $('selbox').style.display = $('ruses').style.display = 'none'; ruseKey = ''; }
  const touch = matchMedia('(pointer: coarse)').matches;
  $('help').innerHTML = phase === 'deploy' ? (touch ? 'Touche le sol pour placer, touche une unité pour la retirer' : '<b>Clic</b> placer · <b>Clic droit</b> retirer · <b>Glisser</b> caméra · <b>Molette</b> zoom · <b>A / E</b> tourner') : touch ? '<b>Toucher une unité</b> : la choisir<br><b>Toucher le sol</b> : y aller<br><b>Toucher un ennemi</b> : l\'attaquer<br><b>Cadre</b> : en choisir plusieurs<br><b>Deux doigts</b> : zoom et rotation' : '<b>Clic ou cadre</b> : choisir des unités<br><b>Clic droit</b> : aller ou attaquer<br><b>Maj + clic droit</b> : ajouter une étape<br><b>Alt + clic droit</b> : aller sans combattre<br><b>ZQSD, A / E</b> : bouger et tourner la caméra<br><b>Maj + 1 à 5</b> : créer un groupe<br><b>1 à 5</b> : rappeler un groupe<br><b>W X V B N</b> : capacités';
  $('help').className = 'panel' + (phase === 'deploy' ? ' bas' : ''); $('help').style.display = phase === 'deploy' || (phase === 'battle' && helpOpen) ? 'block' : 'none'; $('btnHelp').classList.toggle('on', helpOpen);
  if (phase === 'menu' || phase === 'over') $('hud').innerHTML = '';
}

// ---- Tableau de bord ----
const hudMax = { player: 1, ai: 1 }; let helpOpen = false;
const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function windArrow() { const a = Math.atan2(wind.x, wind.z) - camYaw; return ['↓', '↘', '→', '↗', '↑', '↖', '←', '↙'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; }
function updateHud() {
  if (phase !== 'battle' && phase !== 'deploy') return;
  const n = o => fighters(o).length, bt = phase === 'battle', chip = (o, l) => { const f = clamp(strength(o) / Math.max(1, hudMax[o]), 0, 1) * 100; return `<div class="camp ${o}"><span>${l}</span><b>${n(o)}</b><i style="--v:${Math.round(f)}%"></i></div>`; };
  for (const o of ['player', 'ai']) hudMax[o] = bt ? Math.max(hudMax[o], strength(o)) : strength(o);
  let t = '', s = '';
  if (phase === 'deploy') { t = `${budget} <small>/ ${B.budget || BUDGET}</small>`; s = B.camp ? 'points à déployer' : 'points à dépenser'; }
  else if (gameMode === 'point') { t = clock(TIME_LIMIT - time); s = `<span class="jeu">${Math.floor(hold.player)} s</span> contre <span class="adv">${Math.floor(hold.ai)} s</span> sur ${HOLD_GOAL}<br>${holder === 'player' ? 'Tu tiens le point' : holder === 'ai' ? 'L\'ennemi tient le point' : 'Point disputé'}`; }
  else if (gameMode === 'ambush') { const L = units.filter(u => u.alive && u.owner === 'ai' && u.awareState), d = L.filter(u => u.awareState === 'dort').length, i = L.filter(u => u.awareState === 'idle').length; t = ambushAlerted ? '<span class="adv">ALERTE</span>' : 'Non repéré'; s = `${d} endormi${d > 1 ? 's' : ''} · ${i} de garde · ${L.length - d - i} en alerte`; }
  else if (gameMode === 'escort' && convoy) { t = clock(ESCORT_LIMIT - time); s = `${convoy.owner === 'player' ? 'Ton convoi' : 'Convoi ennemi'} : ${Math.max(0, Math.ceil(convoy.hp))} PV, encore ${Math.max(0, Math.round(Math.abs(escortGoalZ() - convoy.z)))} m`; }
  else if (gameMode === 'camp') { const q = units.filter(u => u.alive && u.def.building && u.owner === 'ai').length; t = clock(CAMP_LIMIT - time); s = `${q} bâtiment${q > 1 ? 's' : ''} à détruire`; }
  else if (gameMode === 'waves') { t = `Vague ${wave} <small>/ ${WAVES}</small>`; s = `Base : ${base ? Math.ceil(Math.max(0, base.hp)) : 0} / 45 PV${wave < WAVES ? ' · suivante ' + clock(waveT) : ''}`; }
  else if (gameMode === 'boss') { const b = units.find(u => u.def.boss); t = clock(ELIM_LIMIT - time); s = b ? `${b.def.label} : ${Math.max(0, Math.ceil(b.hp))} / ${Math.round(b.maxHp)} PV` : ''; }
  else { t = clock(ELIM_LIMIT - time); s = 'Élimine l\'armée adverse'; }
  let h = chip('player', 'TOI · ' + FACTION[B.player]) + `<div class="but"><b>${t}</b><span>${s}</span></div>` + chip('ai', 'ENNEMI · ' + FACTION[B.enemy]) + (WX.id !== 'clair' || gameMode === 'ambush' || fireCount ? `<div class="meteo">${WX.name}${gameMode === 'ambush' || fireCount ? ' · vent ' + windArrow() : ''}</div>` : '');
  if (OPT.fps) h += `<div class="meteo">${Math.round(fps)} images/s · ${units.length} unités · ${renderer.info.render.calls} dessins</div>`;
  $('hud').innerHTML = h;
  if (phase === 'battle') { updateRf(); updateSel(); updateRuses(); }
}
function buildRfBar() { const box = $('renforts'); if (!rfOn()) return; const L = roster(playerTeam).filter(t => !DEFS[t].fixed && t !== 'camion' && (!B.allow || B.allow.includes(t))); box.innerHTML = '<div class="px" id="rfT"></div><div class="l">' + L.map(t => `<button class="rfb" data-t="${t}" title="${esc(DEFS[t].label)}">${img(t)}${DEFS[t].cost}</button>`).join('') + '</div>'; box.querySelectorAll('.rfb').forEach(b => b.onclick = () => { if (buyRf('player', b.dataset.t)) say(DEFS[b.dataset.t].label + ' en route.'); }); }
function updateRf() { if (!rfOn() || !$('rfT')) return; const r = rf.player; $('rfT').textContent = `RENFORTS ${Math.floor(r.pts)} pts · reste ${rf.cap - r.spent}`; document.querySelectorAll('.rfb').forEach(b => { const c = DEFS[b.dataset.t].cost; b.disabled = c > r.pts || r.spent + c > rf.cap; }); }

// ---- Fin de bataille ----
let overT = 0, overRes = null;
function endBattle(w) {
  const all = units.filter(u => (u.owner === 'player' || u.owner === 'ai') && !u.def.passive && !u.def.trap), mine = all.filter(u => u.owner === 'player'), best = all.slice().sort((a, b) => b.kills * 6 + b.dealt + b.healed - a.kills * 6 - a.dealt - a.healed)[0];
  const r = { w, won: w === 'player', mode: gameMode, map: currentMap, diff: brain.diff, time, total: mine.length, lost: mine.filter(u => !u.alive && !u.fled).length, fled: mine.filter(u => u.fled).length, killed: all.filter(u => u.owner === 'ai' && !u.alive).length, best, types: mine.map(u => u.type), daily: B.daily, camp: !!B.camp, silent: ruse.kills };
  phase = 'over'; overT = 2.2; overRes = r; setBars(); setPointVisible(false); setEscortLine(false); selection.clear(); aim = null;
  snd(r.won ? 'victoire' : 'defaite'); say(r.won ? 'VICTOIRE' : w === 'draw' ? 'ÉGALITÉ' : 'DÉFAITE', 2.2);
  const S = SAVE.stats; S.games++; S.kills += r.killed; S.lost += r.lost; S.time += Math.round(time);
  if (r.won) { S.wins++; S.by[playerTeam] = (S.by[playerTeam] || 0) + 1; S.modes[gameMode] = (S.modes[gameMode] || 0) + 1; S.maps[currentMap] = (S.maps[currentMap] || 0) + 1; }
  if (B.daily) { r.score = Math.max(0, Math.round((r.won ? 1000 : 0) + strength('player') * 6 + r.killed * 15 - time)); r.record = !SAVE.daily[B.daily] || r.score > SAVE.daily[B.daily]; if (r.record) SAVE.daily[B.daily] = r.score; }
  r.notes = B.camp ? campResult(r) : []; r.ach = checkAch(r); save();
}
function showResult() {
  const r = overRes, rows = o => units.filter(u => u.owner === o && !u.def.passive && !u.def.trap && (u.dealt || u.healed || u.kills)).sort((a, b) => b.dealt + b.healed - a.dealt - a.healed).slice(0, 6).map(u => `<tr><td>${u.vet ? esc(u.vet.name) + ', ' : ''}${u.def.label}</td><td>${Math.round(u.dealt)}</td><td>${u.kills}</td><td>${u.alive ? 'debout' : u.fled ? 'en fuite' : 'tombé'}</td></tr>`).join('');
  const T = '<tr><th>Unité</th><th>Dégâts</th><th>Victimes</th><th></th></tr>';
  show('fin', `<h1 class="${r.won ? 'bon' : 'mal'}">${r.won ? 'VICTOIRE' : r.w === 'draw' ? 'ÉGALITÉ' : 'DÉFAITE'}</h1>
    <p>${clock(r.time)} de combat · pertes ${r.lost} sur ${r.total}${r.fled ? ' (et ' + r.fled + ' en fuite)' : ''} · ennemis éliminés ${r.killed}${r.score !== undefined ? ` · <span class="or">score ${r.score}${r.record ? ', ton record du jour' : ''}</span>` : ''}</p>
    ${r.best ? `<div class="rang">${img(r.best.type).replace('<img', '<img style="width:72px;image-rendering:pixelated"')}<div><span class="or">Meilleure unité</span><br>${r.best.vet ? esc(r.best.vet.name) + ', ' : ''}${r.best.def.label} ${r.best.owner === 'player' ? '(à toi)' : '(ennemi)'} : ${Math.round(r.best.dealt)} dégâts, ${r.best.kills} victime(s)${r.best.healed > 1 ? ', ' + Math.round(r.best.healed) + ' PV soignés' : ''}</div></div>` : ''}
    <div class="duo" style="grid-template-columns:1fr 1fr"><div><h3>Ton armée</h3><table>${T}${rows('player')}</table></div><div><h3>Armée adverse</h3><table>${T}${rows('ai')}</table></div></div>
    ${r.notes.length ? '<h3>Campagne</h3><p>' + r.notes.map(esc).join('<br>') + '</p>' : ''}${r.ach.length ? `<p class="or">Succès débloqué : ${r.ach.map(esc).join(', ')}</p>` : ''}
    <div class="pied"><button class="pxb" id="fMenu">Menu</button>${B.camp ? '<button class="pxb go" id="fCamp">Carte de campagne</button>' : '<button class="pxb" id="fAutre">Changer les réglages</button><button class="pxb go" id="fRe">Rejouer</button>'}</div>`);
  on('fMenu', showMenu); on('fCamp', showCampaign); on('fAutre', () => { showMenu(); B.daily ? showDaily() : showSkirmish(); }); on('fRe', () => prepare(Object.assign({}, lastCfg, { foes: null })));
}

// ---- Campagne ----
let campSel = null;
function showCampaign() {
  if (phase !== 'menu') showMenu(); const C = SAVE.camp;
  if (!C) { const N = { side: 'hunters', diff: 'normal' }; const draw = () => { show('camp0', `<h2>Nouvelle campagne</h2><p>Douze régions à conquérir. Tes unités portent un nom, gagnent de l'expérience et meurent pour de bon. L'ennemi contre-attaque. Tu as trente tours. Un assaut raté affaiblit la garnison visée.</p><h3>Ton camp</h3>${opts('side', [['hunters', 'Chasseurs'], ['dinos', 'Dinosaures']], N.side)}<h3>Difficulté</h3>${opts('diff', Object.entries(DIFF).map(([k, v]) => [k, v.name]), N.diff)}<div class="pied"><button class="pxb" id="retour">Retour</button><button class="pxb go" id="go">Commencer</button></div>`, true); bindOpts(N, draw); on('retour', showMenu); on('go', () => { newCampaign(N.side, N.diff); showCampaign(); }); }; draw(); return; }
  const links = REGIONS.flatMap(r => r.l.filter(j => j > r.id).map(j => `<line x1="${r.x}" y1="${r.y}" x2="${REGIONS[j].x}" y2="${REGIONS[j].y}" stroke="#8a5a3a" stroke-width="4" stroke-dasharray="7 5"/>`)).join('');
  const dots = REGIONS.map(r => { const own = C.own[r.id], can = canAttack(C, r.id); return `<g data-r="${r.id}" style="cursor:pointer"><rect x="${r.x - 17}" y="${r.y - 17}" width="34" height="34" fill="${C.pend === r.id ? '#e8743b' : own ? '#3b6d8f' : '#8e2c25'}" stroke="${campSel === r.id ? '#ffffff' : can ? '#ffe08a' : '#1a1c2c'}" stroke-width="4"/><text x="${r.x}" y="${r.y + 5}" text-anchor="middle" style="font-size:14px">${r.g}</text><text x="${r.x}" y="${r.y + 32}" text-anchor="middle">${r.n}</text></g>`; }).join('');
  const s = campSel, R = s === null ? null : REGIONS[s], cap = C.army.length, up = C.army.slice().sort((a, b) => b.lvl - a.lvl || b.xp - a.xp);
  let act = '<p class="dim">Choisis une région cerclée de jaune pour l\'attaquer.</p>';
  if (C.over) act = `<p class="${C.over === 'gagne' ? 'bon' : 'mal'}">${C.over === 'gagne' ? 'Toutes les régions sont à toi. Campagne gagnée au tour ' + C.turn + '.' : C.late ? 'Trente tours ont passé avec ' + C.own.reduce((a, b) => a + b, 0) + ' régions sur 12. Campagne perdue.' : 'Tu n\'as plus de quoi te battre. Campagne perdue.'}</p>`;
  else if (C.pend !== null) act = `<p class="mal">Attaque ennemie : ${REGIONS[C.pend].n}</p><div class="rang"><button class="pxb go" id="cDef">Défendre</button><button class="pxb non" id="cCede">Céder la région</button></div>`;
  else if (R && !C.own[s]) act = `<p><b class="or">${R.n}</b><br>${MODES[R.mode].name}. ${MODES[R.mode].desc}<br>Force ennemie estimée : ${regionBudget(C, s)}. Revenu : ${R.g} par tour.</p>${canAttack(C, s) ? '<button class="pxb go" id="cAtt">Attaquer</button>' : '<p class="dim">Trop loin de tes régions.</p>'}`;
  else if (R) act = `<p><b class="or">${R.n}</b> : région à toi, ${R.g} de revenu par tour.</p>`;
  show('camp', `<div class="pied" style="margin:0"><h2>Campagne, tour ${Math.min(C.turn, CAMP_TURNS)} sur ${CAMP_TURNS}</h2><b class="or">Trésor : ${C.money}</b></div><div class="duo"><div><svg viewBox="0 0 640 380" style="width:100%;background:#3e6b2f;border:3px solid #1a1c2c;box-sizing:border-box"><path d="M0 0H640V60Q560 20 470 60T300 20T120 60T0 40Z M0 380V330Q90 370 200 345T420 375T640 330V380Z" fill="#3b6d8f"/>${links}${dots}</svg>${act}<h3>Journal</h3><p class="dim">${C.log.slice(0, 5).map(esc).join('<br>')}</p></div>
    <div><h3>Ton armée (${cap}), limite de déploiement ${campCap(C)}</h3><div style="max-height:230px;overflow:auto"><table>${up.map(v => `<tr data-v="${v.id}" class="${v.id === vetSel ? 'on' : ''}"><td>${esc(v.name)}${v.bond ? ' &amp;' : ''}</td><td>${DEFS[v.type].label}${(v.traits || []).length ? ' <span class="bon">' + '+'.repeat(v.traits.length) + '</span>' : ''}${(v.scars || []).length ? ' <span class="mal">' + '-'.repeat(v.scars.length) + '</span>' : ''}</td><td class="or">${'★'.repeat(v.lvl)}</td><td>${v.out ? '<span class="mal">blessé</span>' : v.kills + ' v.'}</td></tr>`).join('')}</table></div>${vetSheet(C)}
    <h3>Recruter</h3><div class="grille" style="grid-template-columns:repeat(auto-fill,minmax(62px,1fr));max-height:200px;overflow:auto">${ROSTER[C.side].map(t => `<div class="unite${DEFS[t].cost > C.money ? ' off' : ''}" data-b="${t}" title="${esc(DEFS[t].label + ' : ' + DEFS[t].desc)}">${img(t).replace('<img', '<img style="width:44px;height:44px"')}<b>${DEFS[t].cost}</b></div>`).join('')}</div></div></div>
    ${foesHtml(C)}${C.dead.length ? `<h3>Tombés au combat</h3><p class="dim">${C.dead.slice(0, 8).map(d => esc(d.name) + ' (' + DEFS[d.type].label + (d.lvl ? ', niveau ' + d.lvl : '') + (d.by ? ', par ' + esc(d.by) : '') + ')').join(', ')}</p>` : ''}
    <div class="pied"><button class="pxb" id="retour">Menu</button><button class="pxb non" id="cNew">Abandonner la campagne</button>${C.over || C.pend !== null ? '' : '<button class="pxb" id="cPass">Passer le tour</button>'}</div>`);
  on('retour', showMenu); document.querySelectorAll('[data-r]').forEach(g => g.onclick = () => { campSel = +g.dataset.r; snd('clic'); showCampaign(); });
  document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const t = b.dataset.b; if (DEFS[t].cost > C.money || C.over) return; C.money -= DEFS[t].cost; C.army.push(newVet(t)); snd('renfort'); save(); showCampaign(); });
  document.querySelectorAll('[data-v]').forEach(e => e.onclick = () => { vetSel = vetSel === +e.dataset.v ? null : +e.dataset.v; const y = e.closest('div').scrollTop, z = $('page').scrollTop; snd('clic'); showCampaign(); const n = document.querySelector('[data-v]'); if (n) n.closest('div').scrollTop = y; $('page').scrollTop = z; });
  on('cSoin', () => { healVet(); showCampaign(); });
  on('cAtt', () => prepare(campCfg(s, false))); on('cDef', () => prepare(campCfg(C.pend, true)));
  on('cCede', () => { C.own[C.pend] = 0; C.log.unshift('Région cédée : ' + REGIONS[C.pend].n + '.'); C.pend = null; campOver(); save(); showCampaign(); });
  on('cPass', () => { C.army.forEach(v => { if (v.out) v.out--; }); endTurn(); campOver(); save(); showCampaign(); });
  on('cNew', () => { const b = $('cNew'); if (b.dataset.ok) { SAVE.camp = null; campSel = null; save(); showCampaign(); } else { b.dataset.ok = 1; b.textContent = 'Confirmer l\'abandon'; } });
}

// ---- Défi, fiches, palmarès, options, sauvegarde ----
function showDaily() {
  if (phase !== 'menu') showMenu(); const c = dailyCfg(), s = SAVE.daily[c.daily];
  show('defi', `<h2>Défi du ${new Date().toLocaleDateString('fr-FR')}</h2><p>Même carte, même adversaire et mêmes unités permises toute la journée.</p>
    <p><span class="or">${MODES[c.mode].name}</span>, carte n° ${c.seed}, ${WX && WEATHER[c.weather].name.toLowerCase()}<br>${FACTION[c.player]} contre ${FACTION[c.enemy]}, général ${PERSO[c.perso].name}<br>Budget : ${c.budget}</p><h3>Unités permises</h3><div class="grille">${c.allow.map(t => `<div class="unite">${img(t)}<b>${DEFS[t].label}</b>${DEFS[t].cost}</div>`).join('')}</div><p>${s ? 'Ton record du jour : ' + s : 'Pas encore tenté.'}</p><div class="pied"><button class="pxb" id="retour">Retour</button><button class="pxb go" id="go">Relever le défi</button></div>`, true);
  on('retour', showMenu); on('go', () => prepare(c));
}
let codexSel = 'raptor';
function showCodex() {
  const g = f => `<div class="grille">${ROSTER[f].map(t => `<div class="unite${t === codexSel ? ' on' : ''}" data-u="${t}">${img(t)}<b>${DEFS[t].label}</b></div>`).join('')}</div>`, d = DEFS[codexSel];
  show('fiches', `<h2>Fiches des unités</h2><div class="duo"><div><h3>Dinosaures</h3>${g('dinos')}<h3>Chasseurs</h3>${g('hunters')}</div><div><div class="fx" style="position:sticky;top:0">${ficheHtml(codexSel).replace('<img', '<img style="width:110px;float:right;image-rendering:pixelated"')}<p class="dim">${[PREDATORS.has(codexSel) && 'Prédateur : +20 % de dégâts sur les herbivores.', PREY.has(codexSel) && 'Proie : perd courage près des grands prédateurs ennemis.', PACKERS.has(codexSel) && 'À trois ou plus, un chef mène la meute (étoile). Sa mort la démoralise.', d.radius >= 1.9 && d.speed && !d.fly && !d.waterOnly && 'Renverse les arbres.', d.radius <= 1 && !d.fixed && !d.fly && 'Passe par les grottes.', d.fearsTrex && 'Fuit tout T-Rex, même allié.', d.armor && 'Armure contre les tirs.'].filter(Boolean).join('<br>')}</p></div></div></div><div class="pied"><button class="pxb" id="retour">Retour</button></div>`);
  on('retour', showMenu); document.querySelectorAll('[data-u]').forEach(e => e.onclick = () => { const s = $('page').scrollTop; codexSel = e.dataset.u; showCodex(); $('page').scrollTop = s; });
}
function showPalmares() {
  const S = SAVE.stats; show('palmares', `<h2>Palmarès</h2><p>${S.games} batailles, ${S.wins} victoires${S.games ? ' (' + Math.round(S.wins / S.games * 100) + ' %)' : ''}. ${S.kills} ennemis éliminés, ${S.lost} unités perdues, ${Math.round(S.time / 60)} minutes de combat.</p><p class="dim">Par camp : chasseurs ${S.by.hunters || 0}, dinosaures ${S.by.dinos || 0}. Par mode : ${Object.entries(MODES).map(([k, m]) => m.name + ' ' + (S.modes[k] || 0)).join(', ')}.</p><h3>Succès</h3><div class="succes">${Object.entries(ACH).map(([k, a]) => `<div class="${SAVE.ach[k] ? 'ok' : ''}"><b>${a[0]}</b><br>${a[1]}</div>`).join('')}</div><div class="pied"><button class="pxb" id="retour">Retour</button></div>`); on('retour', showMenu);
}
function showSave() {
  show('save', `<h2>Sauvegarde</h2><p>La progression est gardée dans ce navigateur seulement. Pour la déplacer sur un autre appareil ou la mettre à l'abri, copie ce code.</p><textarea id="code" style="width:100%;height:110px;box-sizing:border-box" spellcheck="false"></textarea><p id="sMsg" class="or"></p><div class="rang" style="justify-content:center"><button class="pxb" id="sCopy">Copier mon code</button><button class="pxb" id="sLoad">Charger le code collé</button></div><h3>Repartir de zéro</h3><p class="dim">Efface points, achats, histoire, chapitres et succès. Tes réglages restent. Copie ton code avant si tu veux pouvoir revenir.</p><div class="rang" style="justify-content:center"><button class="pxb non" id="sZero">Tout effacer</button></div><div class="pied"><button class="pxb" id="retour">Retour</button></div>`, true);
  $('code').value = btoa(unescape(encodeURIComponent(JSON.stringify(SAVE))));
  on('sCopy', () => { $('code').select(); const ok = () => { $('sMsg').textContent = 'Code copié.'; }, ko = () => { $('sMsg').textContent = 'Copie refusée : sélectionne le texte et copie-le à la main.'; }; try { navigator.clipboard.writeText($('code').value).then(ok, ko); } catch (e) { ko(); } });
  deuxFois('sZero', 'Appuie encore : c\'est définitif', () => { SAVE = SAVE0(); OPT.vus = {}; SAVE.opt = OPT; save(); location.reload(); });
  on('sLoad', () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); if (!o || !o.stats) throw 0; SAVE = mergeSave(o); Object.assign(OPT, SAVE.opt); SAVE.opt = OPT; setPixel(OPT.pix); save(); $('sMsg').textContent = 'Progression chargée.'; } catch (e) { $('sMsg').textContent = 'Ce code n\'est pas valide.'; } }); on('retour', showMenu);
}
