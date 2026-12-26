// Version PC, compilée pour Linux.  Usage : xvfb-run -a node tests/pc.js <dossier BatailleDeDinosaures-linux-x64> [capture.png]
const { _electron } = require('playwright'), fs = require('fs'), P = require('path'), os = require('os');
const D = fs.mkdtempSync(P.join(os.tmpdir(), 'dinos-pc-')), F = D + '/sauvegarde.json'; let rate = 0; const err = [];
const ok = (n, v) => { console.log((v ? ' ok    ' : ' RATÉ  ') + n); if (!v) rate++; }, dors = t => new Promise(r => setTimeout(r, t));
async function lance() {
  const a = await _electron.launch({ executablePath: P.join(P.resolve(process.argv[2]), 'BatailleDeDinosaures'), args: ['--no-sandbox'], env: { ...process.env, DINOS_DOSSIER: D } });
  const p = await a.firstWindow(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && !/example\.com|Failed to load resource/.test(m.text()) && err.push(m.text())); p.on('response', r => r.status() >= 400 && !r.url().includes('..') && !r.url().includes('package.json') && err.push(r.status() + ' ' + r.url())); p.on('requestfailed', r => r.url().startsWith('jeu:') && !r.url().includes('..') && err.push('refusé ' + r.url()));
  await p.waitForFunction(() => window.PC && document.getElementById('mQuitte'), null, { timeout: 25000 }); return { a, p };
}
const clique = (p, id) => p.evaluate(i => document.getElementById(i).click(), id);
const sort = async (a, p) => { const fin = new Promise(r => a.process().once('exit', () => r(true))); await clique(p, 'mQuitte').catch(() => { }); return Promise.race([fin, dors(8000)]); };
(async () => {
  let { a, p } = await lance();
  ok('servi sans réseau', (await p.evaluate(() => location.href)).startsWith('jeu://app/')); ok('rien de Node dans la page', await p.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'));
  ok('pas de bouton « Installer »', await p.evaluate(() => !document.getElementById('mInst'))); ok('ouvre en plein écran', await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen()));
  ok('aucun menu de fenêtre (Ctrl+W)', await a.evaluate(({ Menu }) => Menu.getApplicationMenu() === null));
  await p.evaluate(() => { SAVE.chasse.n = 41; save(); SAVE.chasse.n = 42; save(); }); await dors(400); ok('sauvegarde écrite dans un fichier', JSON.parse(fs.readFileSync(F)).chasse.n === 42); ok('copie de secours', fs.existsSync(F + '.bak'));
  ok('réseau et sorties refusés', await p.evaluate(async () => { window.open('https://example.com'); return fetch('https://example.com').then(() => false, () => true); }) && (await a.windows()).length === 1);
  ok('hors du dossier : refusé', await p.evaluate(async () => (await fetch('jeu://app/..%2f..%2fpackage.json').catch(() => ({ status: 0 }))).status !== 200));
  await clique(p, 'mPlein'); await dors(1200); ok('retour en fenêtre', await a.evaluate(({ BrowserWindow }) => !BrowserWindow.getAllWindows()[0].isFullScreen()));
  await p.evaluate(() => { Object.assign(REG, { contrat: 'safari', carte: 'vallee', taille: 'vaste' }); demarreChasse(); }); await dors(6000);
  const x0 = await p.evaluate(() => [CH.h.x, CH.h.z]); await p.keyboard.down('KeyS'); await dors(5000); await p.keyboard.up('KeyS'); const x1 = await p.evaluate(() => [CH.h.x, CH.h.z, phase]);
  ok('une chasse tourne, le clavier fait marcher', x1[2] === 'chasse' && Math.hypot(x1[0] - x0[0], x1[1] - x0[1]) > 0.5); ok('le son est ouvert sans clic', await p.evaluate(() => { const c = new AudioContext(); return new Promise(r => setTimeout(() => r(c.state === 'running'), 500)); }));
  if (process.argv[3]) await p.screenshot({ path: process.argv[3] });
  await p.evaluate(() => { finChasse(false); showMenu(); }); await clique(p, 'mLangue'); await p.waitForFunction(() => document.documentElement.lang === 'en' && document.getElementById('mQuitte'), null, { timeout: 60000 });
  ok('passe en anglais', (await p.evaluate(() => document.getElementById('mQuitte').textContent)) === 'Quit game'); const n = await p.evaluate(() => SAVE.chasse.n); ok('progression gardée', n >= 42);
  ok('« Quit game » ferme le jeu', await sort(a, p));
  ({ a, p } = await lance()); ok('relancé : même langue, même progression', await p.evaluate(n => document.documentElement.lang === 'en' && SAVE.chasse.n === n, n)); ok('relancé : reste en fenêtre', await a.evaluate(({ BrowserWindow }) => !BrowserWindow.getAllWindows()[0].isFullScreen())); await sort(a, p);
  const t = JSON.parse(fs.readFileSync(F)); t.chasse.n = 77; fs.writeFileSync(F, JSON.stringify(t)); ({ a, p } = await lance()); ok('un fichier venu d\'un autre ordinateur est repris', await p.evaluate(() => SAVE.chasse.n === 77)); await sort(a, p);
  fs.writeFileSync(F, '{"abime'); ({ a, p } = await lance()); ok('fichier abîmé : la copie de secours sert', await p.evaluate(() => SAVE.chasse.n >= 42)); await sort(a, p);
})().catch(e => { ok('scénario : ' + e.message.split('\n')[0], false); }).finally(() => { console.log(err.length ? 'ERREURS ' + [...new Set(err)].slice(0, 6).join(' | ') : 'aucune erreur'); fs.rmSync(D, { recursive: true, force: true }); process.exit(rate || err.length ? 1 : 0); });
