// ================= Emporter le jeu : l'installer comme une application, garder sa progression dans un fichier, changer de langue =================
const codeSauve = () => btoa(unescape(encodeURIComponent(JSON.stringify(SAVE))));
function litSauve(t) { // rend la progression lue, ou null si le fichier n'en est pas une
  try { const o = JSON.parse(decodeURIComponent(escape(atob(String(t).trim())))); return o && o.stats && typeof o.stats === 'object' ? o : null; } catch (e) { return null; }
}
const _sauveFichier = showSave; showSave = function () {
  _sauveFichier(); const r = $('sCopy').parentNode; r.insertAdjacentHTML('beforebegin', '<div class="rang" style="justify-content:center"><button class="pxb" id="sFich">Enregistrer un fichier</button><button class="pxb" id="sOuvre">Ouvrir un fichier</button><input type="file" id="sEntree" accept=".txt,.dino" hidden></div>');
  on('sFich', () => { const u = URL.createObjectURL(new Blob([codeSauve()], { type: 'text/plain' })), a = document.createElement('a'); a.href = u; a.download = 'dinos-sauvegarde-' + new Date().toISOString().slice(0, 10) + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); $('sMsg').textContent = 'Fichier enregistré. Range-le ailleurs que dans la gueule d\'un raptor.'; });
  on('sOuvre', () => $('sEntree').click());
  $('sEntree').onchange = async e => { const f = e.target.files[0]; if (!f) return; const t = f.size < 3e6 ? await f.text() : '', o = litSauve(t); if (!o) { $('sMsg').textContent = 'Ce fichier n\'est pas une sauvegarde du jeu.'; return; } $('code').value = t.trim(); $('sMsg').textContent = `Fichier lu : ${o.chasse && o.chasse.n || 0} chasse(s). « Charger le code collé » remplace ta progression actuelle.`; };
};

// ---- L'installation : proposée seulement quand le navigateur sait le faire ----
let invite = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; const b = $('mInst'); if (b) b.hidden = false; });
const installe = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const _menuPartage = showMenu; showMenu = function () {
  _menuPartage(); const s = $('mSave'); if (!s) return; const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (!installe() && /^https?:$/.test(location.protocol)) { s.insertAdjacentHTML('afterend', `<button class="pxb" id="mInst"${invite || ios ? '' : ' hidden'}>Installer le jeu</button>`); on('mInst', () => { if (invite) { invite.prompt(); invite = null; $('mInst').hidden = true; } else show('inst', '<h2>Installer le jeu</h2><p>Dans Safari, touche le bouton <b>Partager</b>, puis <b>Sur l\'écran d\'accueil</b>. Le jeu s\'ouvre ensuite en plein écran, sans la barre du navigateur, et même sans réseau.</p><div class="rang"><button class="pxb" id="retour">Retour</button></div>', true), $('retour') && on('retour', showMenu); }); }
};
