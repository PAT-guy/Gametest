// Ouvre le jeu dans Chromium et remonte toutes les erreurs de page.
const { chromium } = require('playwright'); const path = require('path');
module.exports = async (fn, vp = { width: 1280, height: 720 }, ctx = {}) => {
  const b = await chromium.launch(); const p = await b.newPage(Object.assign({ viewport: vp }, ctx)); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(700);
  try { await fn(p); } catch (e) { errs.push('test: ' + e.message.split('\n')[0]); } console.log(errs.length ? 'ERREURS : ' + [...new Set(errs)].slice(0, 8).join('\n') : 'aucune erreur'); await b.close(); process.exitCode = errs.length ? 1 : 0;
};
