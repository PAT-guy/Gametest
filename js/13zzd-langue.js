// ================= Deux langues : le français est la source, en/ est fabriqué par outils/anglais/traduit.js =================
const LANGUE = document.documentElement.lang === 'en' ? { mot: 'Français', vers: '../index.html', code: 'fr' } : { mot: 'English', vers: 'en/index.html', code: 'en' };
const _menuLangue = showMenu; showMenu = function () { // la sauvegarde est commune : on change de langue sans rien perdre
  _menuLangue(); const t = $('page').querySelector('.accroche'); if (!t || !/(^|\.)github\.io$|^localhost$|^app$|^$/.test(location.hostname)) return;
  t.insertAdjacentHTML('afterend', `<button class="pxb mini" id="mLangue" lang="${LANGUE.code}">${LANGUE.mot}</button>`); on('mLangue', () => { save(); location.href = LANGUE.vers; });
};
