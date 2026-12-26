// ================= Tir au doigt : un coup ne part que d'un doigt posé ET levé sur « Tirer » =================
// On peut glisser aussi loin qu'on veut pour suivre la bête : seul le rond « Ne pas tirer » annule. Tout autre chemin est refusé tant qu'on joue au doigt, quelle qu'en soit l'origine.
const DOIGT = { id: null, d: 0, dehors: false, permis: 0, dernier: '' }, bFeu = $('chDoigt').querySelector('.d-feu');
const ecartFeu = e => { const r = bFeu.getBoundingClientRect(); return { d: Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), r: r.width / 2 }; };
const auxDoigts = () => auDoigt() || pointeur === 'touch';
addEventListener('pointerdown', e => { if (e.target === bFeu || bFeu.contains(e.target)) { DOIGT.id = e.pointerId; DOIGT.dehors = false; } }, true);
addEventListener('pointermove', e => { if (e.pointerId !== DOIGT.id || !appui) return; DOIGT.d = ecartFeu(e).d; const x = $('annuleTir').getBoundingClientRect(); DOIGT.dehors = x.width > 0 && e.clientX > x.left - 14 && e.clientX < x.right + 14 && e.clientY > x.top - 14 && e.clientY < x.bottom + 14; $('annuleTir').classList.toggle('on', DOIGT.dehors); bFeu.classList.toggle('annule', DOIGT.dehors); }, true);
const _presseFeu = presseFeu, _relacheFeu = relacheFeu, _feuDoigt = feu;
presseFeu = function () { _presseFeu(); DOIGT.d = 0; if (appui && CH.A.auto) DOIGT.permis = Infinity; };
relacheFeu = function (tire) { const ok = tire && !DOIGT.dehors; bFeu.classList.remove('annule'); $('annuleTir').classList.remove('on'); DOIGT.dernier = ok ? "came from the Fire button" : "cancelled, finger lifted on “Hold fire”"; DOIGT.permis = ok && CH && !CH.A.auto ? performance.now() + 600 : 0; _relacheFeu(ok); DOIGT.id = null; };
feu = function () { if (auxDoigts() && !(performance.now() < DOIGT.permis) && !(typeof PAD !== 'undefined' && PAD.b[7])) { gachette = false; DOIGT.dernier = "refused, it didn't come from the Fire button"; return false; } if (!CH.A.auto) DOIGT.permis = 0; return _feuDoigt(); };
cvs.addEventListener('touchstart', e => { if (enJeu() && e.cancelable) e.preventDefault(); }, { passive: false }); // aucun faux clic de souris après un toucher
const _pauseDoigt = pauseChasse; pauseChasse = function (v) { DOIGT.permis = 0; _pauseDoigt(v); if (v && DOIGT.dernier && auxDoigts() && $('page')) { const n = document.createElement('p'); n.className = 'dim'; n.id = 'dernierTir'; n.textContent = "Last shot: " + DOIGT.dernier + '.'; $('page').appendChild(n); } };
