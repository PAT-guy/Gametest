// ================= Téléphone : commandes au pouce, manette visible, plein écran, qualité =================
document.body.classList.toggle('tel', auDoigt());

// ---- La manette : un anneau là où le pouce gauche s'est posé ----
const joy = document.createElement('div'); joy.id = 'joy'; joy.innerHTML = '<i></i>'; document.body.appendChild(joy);
function montreJoy() {
  const v = !!(stick && phase === 'chasse' && CH && !CH.pause); joy.style.display = v ? 'block' : 'none';
  if (v) { joy.style.left = stick.x0 + 'px'; joy.style.top = stick.y0 + 'px'; joy.firstChild.style.transform = `translate(${stick.x * 44}px, ${-stick.y * 44}px)`; }
}

// ---- Plein écran et paysage : demandés au départ d'une chasse, refusés sans dommage par certains navigateurs ----
const enPlein = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const pleinPossible = () => !!(window.PC || document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function ouvrePlein() {
  const d = document.documentElement, f = d.requestFullscreen === undefined ? d.webkitRequestFullscreen : d.requestFullscreen; // le préfixe : anciens iPad
  if (!f || enPlein()) return;
  const p = f.call(d); if (p && p.then) p.then(() => auDoigt() && screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null).catch(() => { });
}
function pleinEcran() { if (auDoigt() && OPT.plein !== false) ouvrePlein(); } // au départ d'une chasse, sauf si on l'a coupé
// Le bouton des options et de la pause : le choix est retenu
const nomPlein = () => window.PC ? 'Plein écran (F11)' : enPlein() ? 'Quitter le plein écran' : 'Plein écran';
function basculePlein() {
  if (window.PC) return PC.plein();
  OPT.plein = !enPlein(); save();
  if (OPT.plein) ouvrePlein(); else { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => { }); }
}
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { for (const b of document.querySelectorAll('.bPlein')) b.textContent = nomPlein(); });
const boutonPlein = id => pleinPossible() && !(typeof installe === 'function' && installe() && !window.PC) ? `<button class="pxb bPlein" id="${id}">${nomPlein()}</button>` : '';

// ---- Qualité graphique ----
const NIVEAUX = { bas: { pix: 3, ombre: 0, loin: 16, pres: 0 }, moyen: { pix: 1.5, ombre: 1024, loin: 24, pres: 10 }, haut: { pix: 1.5, ombre: 2048, loin: 42, pres: 16 } };
let qualAuto = null; // baissée toute seule pour cette visite
const qualite3d = () => NIVEAUX[OPT.qual] ? OPT.qual : qualAuto || (auDoigt() ? 'moyen' : 'haut');
function appliqueQualite() {
  const q = NIVEAUX[qualite3d()]; setPixel(+OPT.pix > 2 || !CH ? Math.max(OPT.pix, q.pix) : q.pix); /* pixel fin en chasse seulement */ LOIN = q.loin; PRES = q.pres; DETAIL.value = q.pres && CH ? 1 : 0; sun.castShadow = !!q.ombre;
  if (q.ombre && sun.shadow.mapSize.x !== q.ombre) { sun.shadow.mapSize.set(q.ombre, q.ombre); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
}
appliqueQualite();

// Cinq secondes sous 24 images par seconde en chasse : on allège, une fois, et on le dit.
let images = 0, depuis = 0;
(function mesure(t) {
  requestAnimationFrame(mesure); montreJoy();
  if (!(phase === 'chasse' && CH && !CH.pause) || document.hidden) { images = 0; depuis = 0; return; }
  if (!depuis || t - depuis > 12000) { images = 0; depuis = t; return; } images++;
  if (t - depuis < 5000) return; const ips = images * 1000 / (t - depuis); images = 0; depuis = t;
  if (ips < 24 && !NIVEAUX[OPT.qual] && qualite3d() !== 'bas' && !navigator.webdriver) { qualAuto = 'bas'; appliqueQualite(); say('Image allégée pour ton appareil. Réglable dans les options.', 4); }
})(0);

// ---- Alléger l'écran : complet, épuré, minimal ----
const NOMS_ECRAN = ['Affichage complet', 'Affichage épuré', 'Affichage minimal'];
const niveauEcran = () => +OPT.aff >= 0 ? clamp(+OPT.aff, 0, 2) : auDoigt() ? 1 : 0; // au doigt, épuré tant qu'on n'a rien choisi
function appliqueEcran() { const n = niveauEcran(); document.body.classList.toggle('epure', n > 0); document.body.classList.toggle('minimal', n > 1); }
let finAnnonce = 0;
function changeEcran() {
  OPT.aff = (niveauEcran() + 1) % 3; appliqueEcran(); save(); say(NOMS_ECRAN[niveauEcran()], 1.6, 'v');
  document.body.classList.add('annonce'); clearTimeout(finAnnonce); finAnnonce = setTimeout(() => document.body.classList.remove('annonce'), 1600);
}
appliqueEcran();

// ---- Navigateur de téléphone : ni zoom au double tapotement, ni pincement pendant qu'on joue ----
for (const t of ['dblclick', 'gesturestart']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

// ---- Plein écran : l'iPhone ne le permet pas à une page ouverte dans le navigateur, seulement depuis l'écran d'accueil ----
if (/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) {
  const n = document.createElement('p'); n.id = 'astuceEcran'; n.textContent = 'Plein écran sur iPhone : bouton Partager, puis « Sur l\'écran d\'accueil ». Lance ensuite le jeu par son icône.';
  document.body.appendChild(n);
}
