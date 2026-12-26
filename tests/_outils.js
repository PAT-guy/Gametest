// Ouvre le jeu dans Chromium et remonte toutes les erreurs de page.
const { chromium } = require('playwright'); const path = require('path');
module.exports = async (fn, vp = { width: 1280, height: 720 }, ctx = {}) => {
  const b = await chromium.launch(); const p = await b.newPage(Object.assign({ viewport: vp }, ctx)); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  // Sans carte graphique, envoyer une image à l'écran prend jusqu'à une demi-seconde et les clics expirent. Toute la logique du jeu
  // tourne à chaque pas, mais la vue n'est redessinée que toutes les 0,8 s. RENDU=plein rétablit le rendu complet (mesures, captures).
  if (process.env.RENDU !== 'plein') p.on('load', () => p.evaluate(() => { const r = renderScene; let t = -1e9; renderScene = () => { const n = performance.now(); if (n - t < 800) return; r(); t = performance.now(); }; }).catch(() => {}));
  // TEXTES=fichier : note tout ce que le jeu affiche, pour relire une traduction. ENTREE=en/index.html : version anglaise.
  if (process.env.TEXTES) await p.addInitScript(() => {
    const T = window.__txt = new Set(), n = t => { t = String(t || '').trim(); if (t.length > 1) T.add(t); }, f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { n(t); return f.call(this, t, ...a); };
    const lit = e => { if (e.nodeType === 3) return /^(SCRIPT|STYLE)$/.test(e.parentNode && e.parentNode.nodeName) || n(e.data); if (e.nodeType !== 1) return; for (const a of ['title', 'aria-label', 'alt', 'placeholder']) if (e.hasAttribute(a)) n(e.getAttribute(a)); e.childNodes.forEach(lit); };
    new MutationObserver(L => { for (const m of L) { m.addedNodes.forEach(lit); if (m.type !== 'childList') lit(m.target); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label'] });
    addEventListener('load', () => { for (const k of ['say', 'floatText', 'dit', 'texte', 'parle']) { const g = window[k]; if (g) window[k] = function (...a) { a.forEach(x => typeof x === 'string' && n(x)); return g.apply(this, a); }; } });
  });
  await p.goto('file://' + path.join(__dirname, '..', process.env.ENTREE || 'index.html')); await p.waitForTimeout(700);
  // Les parcours testent le jeu entier : tout est ouvert. La découverte progressive a sa propre partie, DECOUVERTE=1.
  if (process.env.DECOUVERTE !== '1' && process.argv[2] !== 'decouverte') await p.evaluate(() => { OPT.tout = true; for (const k in MAPS) mesCartes()[k] = 1; }).catch(() => {});
  if (process.argv[2] !== 'libre') await p.evaluate(() => { OPT.deplie = true; }).catch(() => {}); // « Chasse libre » repliée a sa propre partie
  try { await fn(p); } catch (e) { errs.push('test: ' + e.message.split('\n')[0]); } if (process.env.TEXTES) require('fs').writeFileSync(process.env.TEXTES, (await p.evaluate(() => [...window.__txt]).catch(() => [])).join('\n§§\n')); console.log(errs.length ? 'ERREURS : ' + [...new Set(errs)].slice(0, 8).join('\n') : 'aucune erreur'); await b.close(); process.exitCode = errs.length ? 1 : process.exitCode || 0;
};
