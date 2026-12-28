// ================= Lisibilité et confort =================
// Règle : une décision par écran, une information au moment où elle sert.
// Une couleur par sens : jaune = choisi ou à lire, vert = sûr ou action principale, rouge = danger.
for (const [k, v] of Object.entries({ txt: 1, contraste: false, calme: false, sousT: false, touches: {}, noms: {} })) if (OPT[k] === undefined) OPT[k] = v;
function appliqueConfort() { document.documentElement.style.setProperty('--ech', OPT.txt); document.body.classList.toggle('contraste', !!OPT.contraste); }
appliqueConfort();
const police = f => f.replace(/([\d.]+)px/, (_, n) => n * OPT.txt + 'px'); // textes du calque
const auDoigt = () => matchMedia('(pointer: coarse)').matches;

// ---- Icônes : les mêmes partout, dessinées sur une grille de 16 ----
const ICONES = {
  oeil0: '<path d="M1 6h2v2h2v1h6V8h2V6h2v3h-2v2H3V9H1zM3 12h2v2H3zM7 12h2v3H7zM11 12h2v2h-2z"/>',
  oeil1: '<path d="M4 6h8v2h2v2h-2v2H4v-2H2V8h2z"/><path fill="#1a1c2c" d="M6 8h4v2H6z"/>',
  oeil2: '<path d="M5 3h6v2h2v2h2v2h-2v2h-2v2H5v-2H3V9H1V7h2V5h2z"/><path fill="#1a1c2c" d="M6 6h4v4H6z"/><path d="M7 6h1v2H7z"/>',
  oreille: '<path d="M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 6h1v4h-1zM12 4h1v8h-1zM14 2h1v12h-1z"/>',
  nez: '<path d="M7 1h2v6h2v3h2v3h-2v2h-2v-2H7v2H5v-2H3v-3h2V7h2z"/>',
  mire: '<path d="M7 0h2v5H7zM7 11h2v5H7zM0 7h5v2H0zM11 7h5v2h-5zM7 7h2v2H7z"/>',
  soin: '<path d="M2 3h12v11H2z"/><path fill="#b93a2a" d="M7 5h2v2h2v3H9v2H7v-2H5V7h2z"/>',
  piege: '<path d="M1 9h14v3H1zM2 5h2v4H2zM6 4h1v5H6zM9 4h1v5H9zM12 5h2v4h-2z"/>',
  appat: '<path fill="#e8743b" d="M3 3h7v2h2v5h-2v2H3v-2H1V5h2z"/><path d="M10 9h3v2h2v3h-3v-2h-2z"/>',
  esquive: '<path d="M2 3h2v2h2v2h2v2H6v2H4v2H2v-2h2V9h2V7H4V5H2zM8 3h2v2h2v2h2v2h-2v2h-2v2H8v-2h2V9h2V7h-2V5H8z"/>',
  recharge: '<path d="M2 5h3v9H2zM7 5h3v9H7zM2 3h3v1H2zM7 3h3v1H7zM12 7h1V4h-1V3h1V2h1v1h1v1h-1v3h1v1h-3z"/>',
  bas: '<path d="M7 2h2v6h3v2h-2v2H9v1H7v-1H6v-2H4V8h3zM2 14h12v1H2z"/>',
  arme2: '<path d="M3 4h7V2h2v2h2v2h-2v2h-2V6H3zM13 12H6v2H4v-2H2v-2h2V8h2v2h7z"/>',
  balle: '<path d="M6 1h4v2h1v4H5V3h1z"/><path fill="#e0a042" d="M5 8h6v7H5z"/>',
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">${ICONES[k]}</svg>`;
const cartes = (name, L, cur) => `<div class="cartes" data-g="${name}">` + L.map(([v, titre, sous, im, cl]) => `<button class="carte${v === cur ? ' on' : ''}" data-v="${v}" id="${name}_${v}" aria-pressed="${v === cur}">${im || ''}<b>${esc(titre)}</b>${sous ? `<small class="${cl || ''}">${esc(sous)}</small>` : ''}</button>`).join('') + '</div>';
const cartesContrat = S => cartes('contrat', Object.entries(CONTRATS).filter(([, c]) => !c.recit).map(([k, c]) => [k, c.nom, c.risque + (S.rec[k] ? " · done" : ''), c.lieux ? '<svg class="cairn" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#8a8a92" d="M4 25h24v5H4zM8 19h16v5H8z"/><path fill="#c8c8cc" d="M12 14h9v4h-9z"/><path fill="#8a5a3a" d="M16 2h2v12h-2z"/><path fill="#c4452e" d="M18 2h9v6h-9z"/></svg>' : img(c.cible ? Object.keys(c.cible)[0] : 'brachiosaurus'), { Facile: 'bon', Dangereux: 'mal', Mortel: 'mal' }[c.risque]]), REG.contrat);
const cartesAmi = () => cartes('ami', Object.entries(AMIS).map(([k, a]) => [k, a.nom, '', k === 'aucun' ? '<span class="portrait vide">?</span>' : portrait(k)]), REG.ami);
function sensIcones(t) { const q = v => v >= 1.35 ? ['mal', 'excellent'] : v >= 1.1 ? ['or', 'good'] : v >= 0.85 ? ['', 'average'] : ['bon', 'poor'], S = sensDe(t); return '<span class="sens">' + [['oeil2', "View"], ['oreille', "Hearing"], ['nez', "Smell"]].map(([i, n], k) => { const [c, m] = q(S[k]); return `<span class="${c}">${ic(i)} ${n} ${k < 2 ? m : m}</span>`; }).join('') + '</span>'; }

// ---- Commandes modifiables ----
const ACTIONS = [
  ["Movement", [['avant', "Forward", 'KeyW'], ['arriere', "Back", 'KeyS'], ['gauche', "Go left", 'KeyA'], ['droite', "Go right", 'KeyD'], ['court', "Run", 'ShiftLeft'], ['bas', "Crouch", 'KeyC'], ['esquive', "Dodge", 'Space']]],
  ["Hunt", [['recharge', "Reload", 'KeyR'], ['soin', "Heal yourself", 'KeyF'], ['arme2', "Swap weapon", 'KeyX'], ['radio', "Send someone", 'KeyB'], ['photo', "Take a photo", 'KeyN'], ['camp', "Act, talk, go home", 'KeyE']]],
  ["Tricks", [['piege', "Set a trap", 'KeyT'], ['appat', "Drop bait", 'KeyH'], ['appeau', "Imitate a call", 'KeyG']]],
  ["Find your way", [['carte', "Map", 'Tab'], ['lampe', "Torch", 'KeyL'], ['vue', "Change view", 'KeyV'], ['ecran', "Lighten the screen", 'KeyI'], ['pause', 'Pause', 'KeyP']]],
];
const TOUCHE0 = {}, NOM_TOUCHE = { Space: "Space", Tab: 'Tab', ShiftLeft: "Shift", ShiftRight: "Right Shift", ControlLeft: 'Ctrl', AltLeft: 'Alt', Enter: "Enter", Backspace: "Back", ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Semicolon: ';' }; // par défaut, un clavier français
for (const [, L] of ACTIONS) for (const [a, , c] of L) TOUCHE0[a] = c;
let plan = null; if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { if (m.size) plan = m; }).catch(() => { });
const codeDe = a => OPT.touches[a] || TOUCHE0[a];
const nomCode = c => OPT.noms[c] || (/^(Key|Semicolon)/.test(c) && plan && plan.get(c) ? plan.get(c).toUpperCase() : NOM_TOUCHE[c] || c.replace(/^(Key|Digit|Numpad)/, ''));
const nomT = a => nomCode(codeDe(a)), kb = a => `<kbd>${esc(nomT(a))}</kbd>`;
function actionDe(e) { if (e.code === 'Escape') return 'pause'; for (const a in TOUCHE0) if (codeDe(a) === e.code) return a; return e.key.toLowerCase() === 'm' ? 'carte' : ''; }
const MOUV = { avant: 'ArrowUp', arriere: 'ArrowDown', gauche: 'ArrowLeft', droite: 'ArrowRight', court: 'ShiftRight' };
const tenue = a => cht.has(codeDe(a)) || cht.has(MOUV[a]) && !Object.values(OPT.touches).includes(MOUV[a]) ? 1 : 0;
let attend = null, retourCmd = null;
function assigne(a, e) { // une touche déjà prise est échangée, aucune action ne reste sans touche
  const c = e.code, avant = codeDe(a), autre = Object.keys(TOUCHE0).find(q => q !== a && codeDe(q) === c); OPT.touches[a] = c; if (autre) OPT.touches[autre] = avant; if (e.key.length === 1 && e.key !== ' ') OPT.noms[c] = e.key.toUpperCase(); save(); return autre;
}
addEventListener('keydown', e => { if (!attend || page !== 'commandes') { attend = null; return; } e.preventDefault(); e.stopImmediatePropagation(); const a = attend; attend = null; if (e.code !== 'Escape') { const o = assigne(a, e); if (o) say("Key swapped with another action.", 2.5); } showCommandes(retourCmd); const b = $('cmd_' + a); if (b) b.focus(); }, true);
const tableTouches = () => '<div class="touches">' + ACTIONS.map(([t, L]) => `<div><h3>${t}</h3>${t === "Hunt" ? "<p><kbd>Click</kbd> Fire</p><p><kbd>Right click</kbd> Aim</p><p><kbd>Wheel</kbd> Swap weapon</p>" : ''}${t === "Movement" ? `<p>${kb('avant')}${kb('gauche')}${kb('arriere')}${kb('droite')} Walk</p>` : ''}${L.filter(l => !/avant|arriere|gauche|droite/.test(l[0])).map(([a, n]) => `<p>${kb(a)} ${n}</p>`).join('')}</div>`).join('') + '</div>';
function showCommandes(retour) {
  retourCmd = retour; show('commandes', `<h2>Hunting controls</h2><p class="dim">Choose an action, then press the key you want. Esc cancels. Shooting and aiming stay on the mouse.</p><div class="touches">${ACTIONS.map(([t, L]) => `<div><h3>${t}</h3>${L.map(([a, n]) => `<div class="cmd"><span>${n}</span><button class="pxb${attend === a ? ' on' : ''}" id="cmd_${a}" aria-label="${n}, key ${esc(nomT(a))}">${attend === a ? "Press..." : esc(nomT(a))}</button></div>`).join('')}</div>`).join('')}</div>
    <div class="pied"><button class="pxb" id="cmdZero">Default keys</button><button class="pxb go" id="retour">Back</button></div>`);
  for (const a in TOUCHE0) on('cmd_' + a, () => { attend = a; const s = $('page').scrollTop; showCommandes(retour); $('page').scrollTop = s; $('cmd_' + a).focus(); }); on('cmdZero', () => { OPT.touches = {}; OPT.noms = {}; attend = null; save(); showCommandes(retour); }); on('retour', () => { attend = null; retour(); });
}

// ---- Options, ouvertes du menu ou de la pause ----
function showOptions(retour) {
  const R = typeof retour === 'function' ? retour : showMenu, yn = [['1', "Yes"], ['0', "No"]], v = k => OPT[k] ? '1' : '0', vol = [['0', "Off"], ['0.2', "Low"], ['0.4', "Medium"], ['0.7', "Loud"], ['1', 'Max']], y = page === 'options' ? $('page').scrollTop : 0;
  const l = (t, h, d) => `<div class="regl"><h3>${t}</h3>${h}${d ? `<p class="dim">${d}</p>` : ''}</div>`; // un bloc par réglage : le titre, ses boutons et son explication ne se séparent jamais
  const vit = [['0.5', "Slow"], ['0.75', "Moderate"], ['1', 'Normal'], ['1.6', "Fast"], ['2.2', "Very fast"]], doigt = auDoigt(), calme = `${l("Reduce motion", opts('calme', yn, v('calme')), "Removes shaking and the sway when walking.")}`;
  show('options', `<h2>Options</h2><div class="opt2 une">${l("Text size", opts('txt', [['1', "Normal"], ['1.15', "Large"], ['1.3', "Very large"]], String(OPT.txt)))}${l("Messages while hunting", opts('infos', [['0', "None"], ['1', "Essential"], ['2', "All"]], String(niveauInfos())), "Essential: your actions and your catches. All: adds atmosphere and events.")}${l("Look speed", doigt ? opts('sensD', vit, String(OPT.sensD || 1)) : opts('sens', vit, String(OPT.sens || 1)))}${doigt ? l("Shooting hand", opts('gauche', [['0', "Right"], ['1', "Left"]], v('gauche')), "On the left, every button moves to the other side.") : calme}${l("Master volume", opts('gen', vol, String(OPT.gen)))}</div>${boutonPlein('oPlein') ? `<p>${boutonPlein('oPlein')}</p>` : /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone ? "<p class=\"dim\">Full screen on iPhone: Share button, then \"Add to Home Screen\". Then launch the game from its icon.</p>" : ''}<div class="plus4">${pli("Display", `<div class="opt2"><section>${l("Display while hunting", opts('aff', [['0', "Full"], ['1', "Clean"], ['2', 'Minimal']], String(niveauEcran())), "Clean: no goal or details. Minimal: sights, health, ammo.")}${l("Footprint text", opts('traces', yn, traceEcrite() ? '1' : '0'), "Without it, the compass \"?\" still shows the trail.")}${l("What people say", opts('repliques', yn, v('repliques')), "Their remarks during the hunt. If you talk to them, they always answer.")}${l("Words above animals", opts('mots', yn, v('mots')), "Asleep, slowed, limping...")}${l("High contrast", opts('contraste', yn, v('contraste')), "Solid backgrounds, white text, thick frames.")}${l("Graphics quality", opts('qual', [['auto', "Automatic"], ['bas', "Low"], ['moyen', "Medium"], ['haut', "High"]], OPT.qual), "Low: no shadows, coarser image. Choose it if the image stutters.")}${l("Distant animals", opts('detache', [['0', "Blended"], ['1', "Subtle"], ['2', "Sharp"]], String(OPT.detache === undefined ? 2 : OPT.detache)), "Brightens distant animals and the scenery around them. \"Blended\" is harder.")}${l("Image style", opts('net', [['1', "Sharp"], ['0', 'Pixel art']], v('net')), "Changes at once. Pixel art: the old look, lighter on an old device.")}${OPT.net ? '' : l("Pixel size", opts('pix', [['2', "Fine"], ['3', "Medium"], ['4', "Big"]], String(OPT.pix)))}</section></div>`)}
    ${pli("Comfort", `<div class="opt2"><section>${doigt ? calme : ''}${l("Tips while hunting", opts('conseils', yn, v('conseils')), "Each tip shows only once, when it's useful.")}<p><button class="pxb" id="oRevoir">See all tips again</button></p>${l("Colour-blind colours", opts('dalton', yn, v('dalton')), "Orange and blue instead of red and green.")}${l("Show everything from the start", opts('tout', yn, v('tout')), "Otherwise, the port opens up over your first five outings.")}${l("Frame counter", opts('ips', yn, v('ips')), "Shows the frames per second while hunting. Below 30, choose a lower quality.")}${doigt ? l("Aim assist", opts('aide', yn, v('aide')), "The sights slow down over a visible animal and follow it a little. Where to shoot is up to you.") : ''}${l("Larger touch buttons", opts('gros', yn, v('gros')))}${l('Vibrations', opts('vib', yn, v('vib')), "Depends on the device. Not on iPhone.")}<p class="dim">A connected gamepad is recognised automatically.</p>${l("Sounds written on screen", opts('sousT', yn, v('sousT')), "While hunting, shows calls and where they come from.")}${l("Invert up and down", opts('inv', yn, v('inv')))}</section></div>`)}
    ${pli("Sound", `<div class="opt2"><section>${l("Animals and weapons", opts('fx', vol, String(OPT.fx)))}${l("Voices", opts('voix', vol, String(OPT.voix)))}${l("Ambience", opts('amb', vol, String(OPT.amb)), "Wind, rain, water, birds, insects.")}${l("Music", opts('mus', vol, String(OPT.mus)))}${sonApple() ? l("Sound even in silent mode", opts('silen', yn, v('silen')), "iPhone and iPad. Otherwise the Silent switch mutes the game too.") : ''}<p><button class="pxb" id="oSons">Listen to the sounds</button></p></section></div>`)}
    ${pli("Battle", `<div class="opt2"><section>${l("Abilities used automatically", opts('autoAbil', yn, v('autoAbil')))}${l("Reinforcements during battle", opts('reinf', yn, v('reinf')))}${l("Health bars", opts('bars', yn, v('bars')))}${l("Damage numbers", opts('numbers', yn, v('numbers')))}${l("Performance stats", opts('fps', yn, v('fps')))}</section></div>`)}</div>
    <div class="pied"><button class="pxb" id="oCmd">Hunting controls</button><button class="pxb go" id="retour">Back</button></div>`);
  on('oPlein', basculePlein); on('oRevoir', () => { OPT.vus = {}; save(); $('oRevoir').textContent = "They will come back one by one"; }); on('oSons', () => showSons(() => showOptions(R)));
  $('page').scrollTop = y; const o = {}, N = ['fx', 'mus', 'amb', 'voix', 'gen', 'pix', 'txt', 'sens', 'sensD', 'aff', 'infos', 'detache']; bindOpts(o, k => { OPT[k] = N.includes(k) ? +o[k] : o[k] === '1'; VOL.fx = OPT.fx; VOL.mus = OPT.mus; VOL.amb = OPT.amb; VOL.voix = OPT.voix; VOL.gen = OPT.gen; appliqueSilencieux(); appliqueQualite(); setVolumes(); appliqueAcces(); appliqueConfort(); appliqueEcran(); save(); showOptions(R); const b = $(k + '_' + o[k]); if (b) b.focus(); });
  on('oCmd', () => showCommandes(() => showOptions(R))); on('retour', R);
}

// ---- Affichage de chasse : ce que les animaux perçoivent de toi ----
function etatVue() { const m = CH.menace; return m >= 2 ? ['oeil2', 'mal', "Under attack!"] : m >= 1 ? ['oeil2', 'mal', "Spotted"] : m > 0.35 ? ['oeil1', 'or', "Suspicious"] : ['oeil0', 'bon', "Hidden"]; }
function etatBruit() { const b = porteeOuie(CH.C.cible ? Object.keys(CH.C.cible)[0] : ''); return b < 0.5 ? ['bon', "Silent", 0] : b < 4 ? ['bon', "Soft steps", 1] : b < 13 ? ['or', "Audible steps", 2] : ['mal', "Noisy", 3]; }
function etatOdeur() { // d'abord les animaux visibles, sinon la direction du regard
  const h = CH.h; let pres = null; for (const u of units) if (u.b && u.alive && !u.capt) { const dx = u.x - h.x, dz = u.z - h.z, d = Math.hypot(dx, dz); if (d < 45 && (!pres || d < pres.d) && voit(u, h)) pres = { d, k: (dx * wind.x + dz * wind.z) / (d || 1) }; }
  if (pres) return pres.k > 0.6 ? ['mal', "Your scent reaches them"] : ['bon', "They can't smell you"];
  const k = Math.sin(CH.yaw) * wind.x + Math.cos(CH.yaw) * wind.z; return k > 0.6 ? ['or', "Your scent goes ahead"] : k < -0.6 ? ['bon', "Headwind, perfect"] : ['', "Crosswind"];
}
function hudVie() {
  const h = CH.h, t = auDoigt(), [i, c, mot] = etatVue(), b = etatBruit(), o = etatOdeur(), sac = (k, n, a) => `<span class="${n ? '' : 'nul'}" title="${{ soin: 'Bandages', piege: "Traps", appat: "Bait" }[k]}">${ic(k)}<b>${n}</b>${t ? '' : kb(a)}</span>`;
  return `<div class="etat ${c}">${ic(i, 'gros')}<b>${mot}</b></div><div class="${b[0]}">${ic('oreille')} ${b[1]}</div><div class="${o[0]}">${ic('nez')} ${o[1]}</div>
    <div class="l"><span>Health</span><span class="dim">${CH.bas ? "Crouching" : CH.court ? "Running" : "Standing"}${inGrass(h.x, h.z) ? ", ferns" : ''}${(s => s ? ', ' + SOLS[s].nom : '')(solSous(h.x, h.z))}</span></div><i class="vie${h.hp < h.maxHp * 0.35 ? ' basse' : ''}" style="--v:${Math.round(h.hp / h.maxHp * 100)}%"></i><i class="souffle" style="--v:${Math.round(CH.souffle)}%"></i><div class="sac">${sac('soin', CH.soins, 'soin')}${sac('piege', CH.pieges, 'piege')}${sac('appat', CH.appats, 'appat')}</div>`;
}

// ---- Bruits écrits ----
const BRUITS = { roar: "Roar", moyencri: "Call", petitcri: "Small call", morsure: "Bite", machoire: "Trap closing", pas: "Heavy steps", arbre: "Falling tree", tole: "Crunching metal", crachat: "Spit" };
const sndBrut = snd; let ecrits = [];
snd = function (id, x, z, v = 1) {
  if (!SIM && OPT.sousT && phase === 'chasse' && CH && CH.h && x !== undefined && BRUITS[id]) { const d = Math.hypot(x - CH.h.x, z - CH.h.z); if (d > 2 && d < (id === 'pas' ? 35 : 70)) { ecrits = ecrits.filter(e => e.id !== id); ecrits.push({ id, x, z, t: performance.now() + 2200 }); if (ecrits.length > 3) ecrits.shift(); } }
  sndBrut(id, x, z, v);
};
function dessineBruits(cx, y) {
  const t = performance.now(); ecrits = ecrits.filter(e => e.t > t); const p = 10 * OPT.txt; ecrits.forEach((e, i) => { const a = angle(Math.atan2(e.x - CH.h.x, e.z - CH.h.z) - CH.yaw), s = Math.abs(a) < 0.5 ? '▲ ' + BRUITS[e.id] : Math.abs(a) > 2.5 ? '▼ ' + BRUITS[e.id] + " behind" : a > 0 ? '◄ ' + BRUITS[e.id] : BRUITS[e.id] + ' ►'; ox.font = `bold ${p}px monospace`; const w = ox.measureText(s).width + 10; ox.fillStyle = 'rgba(26,28,44,.9)'; ox.fillRect(cx - w / 2, y + i * (p + 6), w, p + 4); ox.fillStyle = '#fbf3d9'; ox.fillText(s, cx, y + i * (p + 6) + p); });
}

// ---- Première chasse, guidée par Guylain : une consigne à la fois ----
CONTRATS.apprendre = { nom: "First hunt", recit: true, risque: "Easy", desc: "Guylain teaches you the trade.", cible: { gallimimus: 1 }, faune: { gallimimus: 2 } };
if (SAVE.guide === undefined) SAVE.guide = false;
const visee = () => { let b = null; for (const u of units) if (u.b && u.alive && !u.capt && !u.juv && u.type === 'gallimimus' && (!b || hyp(u, CH.h) < hyp(b, CH.h))) b = u; return b; };
const ETAPES = [
  { t: () => auDoigt() ? "Left thumb to walk, right thumb to look. Take a few steps." : `Move the mouse to look. Walk with ${kb('avant')}${kb('gauche')}${kb('arriere')}${kb('droite')}.`, ok: G => Math.hypot(CH.h.x - G.x, CH.h.z - G.z) > 6 },
  { t: () => auDoigt() ? "Tap \"Crouch\". Crouching, you're harder to see and hear." : `Crouch with ${kb('bas')}. The eye at the bottom left tells you if you've been seen.`, ok: () => CH.bas },
  { debut: tracePiste, t: () => "Footprints lead off in front of you. Walk over them to read them. The <b class=\"or\">?</b> on the compass points the same way.", ok: () => CH.lu && CH.lu.type === 'gallimimus' || visee() && hyp(visee(), CH.h) < 25 },
  { debut: () => { const u = visee(); if (u) { const d = hyp(u, CH.h) || 1; wind.x = (CH.h.x - u.x) / d; wind.z = (CH.h.z - u.z) / d; } }, t: () => { const u = visee(); return `Get within 28 metres, slowly. A green nose means your scent isn't going towards them.${u ? ` <b class="or">${Math.max(0, Math.round(hyp(u, CH.h) - 28))} m to go.</b>` : ''}`; }, ok: () => { const u = visee(); return !u || hyp(u, CH.h) < 28; } },
  { t: () => auDoigt() ? "Keep your finger on \"Fire\": you aim. Let go: you shoot. Aim behind the shoulder: heart and lungs. Once hit, the animal still runs a little, follow it." : "<kbd>Right click</kbd> to aim, <kbd>Click</kbd> to shoot. Aim behind the shoulder: heart and lungs. Once hit, the animal still runs a little, follow it.", ok: () => CH.rempli },
  { t: () => auDoigt() ? "Good. Go back to camp, the green house on the compass, then tap the green button." : `Good. Go back to camp, the green house <b class="bon">⌂</b> on the compass, then press ${kb('camp')}.`, ok: () => false },
];
function tracePiste() { // une piste fraîche mène du joueur au gibier
  const u = visee(), h = CH.h; if (!u) return; const dx = u.x - h.x, dz = u.z - h.z, d = Math.hypot(dx, dz) || 1, r = Math.atan2(dx, dz); let c = 1; for (let k = 5; k < d - 3; k += 1.6) { c = -c; empreinte(h.x + dx / d * k + Math.cos(r) * 0.25 * c, h.z + dz / d * k - Math.sin(r) * 0.25 * c, r, u.type, u.b.troupe, time - 20 + k / d * 15); } CH.indice = { r: 8, x: u.x, z: u.z }; CH.indT = 30;
}
function lanceGuide() { rendReglages(); regLibre = Object.assign({}, REG); Object.assign(REG, { contrat: 'apprendre', arme: 'fusil', carte: 'vallee', meteo: 'clair', taille: 'courte', diff: 'facile', ami: 'aucun', vue: '1' }); demarreChasse(); }
function initGuide() { $('guide').style.display = 'none'; $('chasse').classList.toggle('lecon', !!CH && CH.reg.contrat === 'apprendre'); if (!CH || CH.reg.contrat !== 'apprendre') return; CH.parleT = 1e9; CH.guide = { i: -1 }; $('msg').textContent = ''; etapeGuide(); }
function etapeGuide() { const G = CH.guide; G.i++; G.x = CH.h.x; G.z = CH.h.z; const E = ETAPES[G.i]; if (E.debut) E.debut(); if (G.i) snd('ordre'); majGuide(); }
function majGuide() { const G = CH.guide; pose1('guide', `${portrait('guylain')}<div><b class="or">Guylain · ${G.i + 1} of ${ETAPES.length}</b><p>${ETAPES[G.i].t()}</p></div>`); $('guide').style.display = CH.carte || !CH.h.alive ? 'none' : 'flex'; }
function stepGuide() { const G = CH && CH.guide; if (!G) return; if (CH.mag + CH.res < 3) CH.res += 10; if (!CH.pause && ETAPES[G.i].ok(G)) etapeGuide(); else majGuide(); }
function finGuide(r) { $('guide').style.display = 'none'; if (!CH.guide || !r.ok) return ''; SAVE.guide = true; save(); return dialogue([['guylain', "You can walk, shut up and come home. Bwarhh, that's more than I could on my first day. Go and see Adrien, he has real work. Vote wisely."]]); }
