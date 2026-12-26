// ================= Tir au doigt : un coup ne part que d'un doigt posé ET levé sur « Tirer » =================
// Glisser à côté du bouton annule. Tout autre chemin est refusé tant qu'on joue au doigt, quelle qu'en soit l'origine.
const DOIGT = { id: null, d: 0, dehors: false, permis: 0, dernier: '' }, bFeu = $('chDoigt').querySelector('.d-feu');
const ecartFeu = e => { const r = bFeu.getBoundingClientRect(); return { d: Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), r: r.width / 2 }; };
const auxDoigts = () => auDoigt() || pointeur === 'touch';
addEventListener('pointerdown', e => { if (e.target === bFeu || bFeu.contains(e.target)) { DOIGT.id = e.pointerId; DOIGT.dehors = false; } }, true);
addEventListener('pointermove', e => { if (e.pointerId !== DOIGT.id || !appui) return; const q = ecartFeu(e); DOIGT.d = q.d; DOIGT.dehors = q.d > q.r * 1.7; bFeu.classList.toggle('annule', DOIGT.dehors); }, true);
const _presseFeu = presseFeu, _relacheFeu = relacheFeu, _feuDoigt = feu;
presseFeu = function () { _presseFeu(); DOIGT.d = 0; if (appui && CH.A.auto) DOIGT.permis = Infinity; };
relacheFeu = function (tire) { const ok = tire && !DOIGT.dehors; bFeu.classList.remove('annule'); DOIGT.dernier = ok ? "came from the Fire button" : "cancelled, finger lifted beside the button"; DOIGT.permis = ok && CH && !CH.A.auto ? performance.now() + 600 : 0; _relacheFeu(ok); DOIGT.id = null; };
feu = function () { if (auxDoigts() && !(performance.now() < DOIGT.permis) && !(typeof PAD !== 'undefined' && PAD.b[7])) { gachette = false; DOIGT.dernier = "refused, it didn't come from the Fire button"; return false; } if (!CH.A.auto) DOIGT.permis = 0; return _feuDoigt(); };
cvs.addEventListener('touchstart', e => { if (enJeu() && e.cancelable) e.preventDefault(); }, { passive: false }); // aucun faux clic de souris après un toucher
const _pauseDoigt = pauseChasse; pauseChasse = function (v) { DOIGT.permis = 0; _pauseDoigt(v); if (v && DOIGT.dernier && auxDoigts() && $('page')) { const n = document.createElement('p'); n.className = 'dim'; n.id = 'dernierTir'; n.textContent = "Last shot: " + DOIGT.dernier + '.'; $('page').appendChild(n); } };
