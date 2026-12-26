// ================= Emporter le jeu : l'installer comme une application, garder sa progression dans un fichier, changer de langue =================
const codeSauve = () => btoa(unescape(encodeURIComponent(JSON.stringify(SAVE))));
function litSauve(t) { // rend la progression lue, ou null si le fichier n'en est pas une
  try { const o = JSON.parse(decodeURIComponent(escape(atob(String(t).trim())))); return o && o.stats && typeof o.stats === 'object' ? o : null; } catch (e) { return null; }
}
const _sauveFichier = showSave; showSave = function () {
  _sauveFichier(); const r = $('sCopy').parentNode; r.insertAdjacentHTML('beforebegin', "<div class=\"rang\" style=\"justify-content:center\"><button class=\"pxb\" id=\"sFich\">Save to a file</button><button class=\"pxb\" id=\"sOuvre\">Open a file</button><input type=\"file\" id=\"sEntree\" accept=\".txt,.dino\" hidden></div>");
  on('sFich', () => { const u = URL.createObjectURL(new Blob([codeSauve()], { type: 'text/plain' })), a = document.createElement('a'); a.href = u; a.download = 'dinos-save-' + new Date().toISOString().slice(0, 10) + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); $('sMsg').textContent = "File saved. Keep it somewhere other than a raptor's mouth."; });
  on('sOuvre', () => $('sEntree').click());
  $('sEntree').onchange = async e => { const f = e.target.files[0]; if (!f) return; const t = f.size < 3e6 ? await f.text() : '', o = litSauve(t); if (!o) { $('sMsg').textContent = "This file isn't a save from this game."; return; } $('code').value = t.trim(); $('sMsg').textContent = `File read: ${o.chasse && o.chasse.n || 0} hunt(s). "Load the pasted code" replaces your current progress.`; };
};

// ---- L'installation : proposée seulement quand le navigateur sait le faire ----
let invite = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; const b = $('mInst'); if (b) b.hidden = false; });
const installe = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const _menuPartage = showMenu; showMenu = function () {
  _menuPartage(); const s = $('mSave'); if (!s) return; const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (!installe() && /^https?:$/.test(location.protocol)) { s.insertAdjacentHTML('afterend', `<button class="pxb" id="mInst"${invite || ios ? '' : ' hidden'}>Install the game</button>`); on('mInst', () => { if (invite) { invite.prompt(); invite = null; $('mInst').hidden = true; } else show('inst', "<h2>Install the game</h2><p>In Safari, tap the button <b>Share</b>, then <b>Add to Home Screen</b>. The game then opens full screen, without the browser bar, even offline.</p><div class=\"rang\"><button class=\"pxb\" id=\"retour\">Back</button></div>", true), $('retour') && on('retour', showMenu); }); }
};
