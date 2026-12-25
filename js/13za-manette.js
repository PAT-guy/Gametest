// ================= Confort : manette, vibrations, daltonisme, reprise, hors connexion =================
OPT.dalton = OPT.dalton || false; OPT.gros = OPT.gros || false; if (OPT.vib === undefined) OPT.vib = true;
const vibre = ms => { if (OPT.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };
function appliqueAcces() { document.body.classList.toggle('dalton', !!OPT.dalton); document.body.classList.toggle('gros', !!OPT.gros); document.body.classList.toggle('gaucher', gaucher()); }
appliqueAcces();
const _texte = texte, AUTRE = { '#ff6a55': '#ffa030', '#ff8a70': '#ffa030', '#a8dc62': '#6cc4ff' };
texte = function (s, x, y, c, f) { return _texte(s, x, y, OPT.dalton && AUTRE[c] || c, f); };
const _hurt = hurt;
hurt = function (u, ...r) { if (typeof CH !== 'undefined' && CH && u === CH.h && phase === 'chasse' && !SIM) vibre(140); return _hurt(u, ...r); };
const _tirer3 = tirer;
tirer = function (...a) { const ok = _tirer3(...a); if (ok && !SIM) vibre(CH.A.auto ? 12 : 35); return ok; };

// ---- Manette (disposition standard) ----
const PAD = { b: [], x: 0, y: 0 };
const zone = v => Math.abs(v) < 0.18 ? 0 : v;
const BOUTONS = { 0: 'esquive', 1: 'bas', 2: 'recharge', 3: 'arme2', 4: 'photo', 5: 'camp', 8: 'carte', 9: 'pause', 10: 'vue', 12: 'soin', 13: 'radio', 14: 'piege', 15: 'appat' };
function menuManette(i) { // croix : passer d'un bouton à l'autre ; A : appuyer ; B : retour
  const L = [...document.querySelectorAll('#ecran button')].filter(b => b.offsetParent); if (!L.length) return;
  const k = L.indexOf(document.activeElement);
  if (i === 12 || i === 14) L[(k <= 0 ? L.length : k) - 1].focus(); else if (i === 13 || i === 15) L[(k + 1) % L.length].focus();
  else if (i === 0) (k >= 0 ? L[k] : L.find(b => b.classList.contains('go')) || L[0]).click();
  else if (i === 1) { const r = L.find(b => /retour|reprendre|fermer/i.test(b.textContent)); if (r) r.click(); }
}
function litManette() {
  const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected);
  if (!p) { PAD.x = PAD.y = 0; return; }
  const jeu = typeof CH !== 'undefined' && CH && phase === 'chasse' && !CH.pause;
  PAD.x = zone(p.axes[0] || 0); PAD.y = -zone(p.axes[1] || 0);
  if (jeu) { const dx = zone(p.axes[2] || 0), dy = zone(p.axes[3] || 0); if (dx || dy) tourne(dx * Math.abs(dx) * 26, dy * Math.abs(dy) * 20); }
  p.buttons.forEach((bt, i) => {
    const on = bt.pressed, avant = PAD.b[i]; PAD.b[i] = on; if (on === !!avant) return;
    if (!jeu) { if (on) menuManette(i); return; }
    if (i === 7) { if (on) { coupDu = true; if (CH.A.auto) gachette = true; } else gachette = false; }
    else if (i === 6) CH.vise = on;
    else if (on && BOUTONS[i]) commande(BOUTONS[i]);
  });
}
const _entree = entree;
entree = function () { if (PAD.x || PAD.y) return { x: PAD.x, y: PAD.y, court: Math.hypot(PAD.x, PAD.y) > 0.95 }; return _entree(); };
(function boucle() { litManette(); requestAnimationFrame(boucle); })();

// ---- Sortie interrompue : un appel, un onglet fermé, et les prises restent ----
function memorise() {
  if (!(typeof CH !== 'undefined' && CH && phase === 'chasse') || CH.fini || CH.reg.jour || CH.reg.recit !== undefined || !(CH.journal.length || CH.bonus)) return;
  SAVE.chasse.interrompue = { reg: CH.reg, journal: CH.journal, bonus: CH.bonus, fait: CH.fait, gibier: CH.gibier, kayoux: CH.kayoux || [], t: time }; save();
}
const oublie = () => { if (SAVE.chasse.interrompue) { SAVE.chasse.interrompue = null; save(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; memorise(); if (typeof CH !== 'undefined' && CH && phase === 'chasse' && !CH.pause) pauseChasse(true); });
addEventListener('pagehide', memorise);
const _fin3 = finChasse;
finChasse = function (ok) { const r = _fin3(ok); if (!SIM) oublie(); return r; };
function reprend() {
  const s = SAVE.chasse.interrompue; if (!s) return; const avant = Object.assign({}, REG); Object.assign(REG, s.reg);
  demarreChasse(); for (const k in REG) delete REG[k]; Object.assign(REG, avant);
  CH.journal = s.journal; CH.bonus = s.bonus; CH.fait = s.fait; CH.gibier = s.gibier || []; CH.kayoux = s.kayoux; time = s.t; oublie();
  say('Sortie reprise : tes prises sont toujours là, mais les bêtes ont bougé.', 5);
}
const _bloc = blocDefis;
blocDefis = function () { const s = SAVE.chasse.interrompue; return (s ? `<p><button class="pxb go" id="chReprise">Reprendre la sortie interrompue (${s.journal.length} prise(s))</button></p>` : '') + _bloc(); };
const _lie = lieDefis;
lieDefis = function () { _lie(); on('chReprise', reprend); };

if ('serviceWorker' in navigator && /\.github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
