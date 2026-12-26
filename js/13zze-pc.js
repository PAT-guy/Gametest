// ================= Version installée sur ordinateur (outils/pc) : sauvegarde dans un fichier, plein écran, quitter. Sans effet dans un navigateur =================
if (window.PC) {
  const _savePc = save; save = function () { _savePc(); PC.garde(JSON.stringify(SAVE)); };
  const _menuPc = showMenu; showMenu = function () {
    _menuPc(); const r = $('mSave'); if (!r) return;
    r.parentNode.insertAdjacentHTML('beforeend', '<button class="pxb" id="mPlein">Plein écran (F11)</button><button class="pxb" id="mQuitte">Quitter le jeu</button>');
    on('mPlein', () => PC.plein()); on('mQuitte', () => { save(); PC.quitte(); });
  };
}
