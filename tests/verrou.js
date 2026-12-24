// Le fichier protégé : illisible sans mot de passe, refus du mauvais, jeu complet avec le bon.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'verrou-')), outil = path.join(D, 'V.html'), F = path.join(D, 'P.html'); let ko = 0; const ok = (c, t) => { console.log((c ? '  ok   ' : '  RATÉ ') + t); if (!c) ko++; };
  execFileSync('node', [path.join(__dirname, '../outils/verrou.js'), outil]); const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + outil); await p.fill('#a', 'court'); await p.click('#b'); ok((await p.textContent('#e')).startsWith('Trop court'), 'mot de passe trop court refusé');
  await p.click('#p'); const m = await p.inputValue('#a'); ok(/^([a-z2-9]{4}-){3}[a-z2-9]{4}$/.test(m), 'proposition de seize caractères'); const [t] = await Promise.all([p.waitForEvent('download'), p.click('#b')]); await t.saveAs(F);
  const s = fs.readFileSync(F, 'utf8'); ok(!/Damien|Jonah|Guylain|dinosaure|function /i.test(s.replace(/"texte":"[^"]+"/, '')) && !s.includes(m), 'ni le jeu ni le mot de passe ne sont lisibles dans le fichier');
  await p.goto('file://' + F); await p.fill('#m', m + 'x'); await p.click('#b'); await p.waitForFunction(() => document.getElementById('e').textContent); ok((await p.textContent('#e')) === 'Mot de passe incorrect.', 'mauvais mot de passe refusé');
  await p.fill('#m', m); await p.click('#b'); await p.waitForSelector('#mChasse', { timeout: 20000 }); await p.click('#mChasse'); await p.waitForTimeout(500); ok(await p.evaluate(() => page === 'chasse' && !!salon), 'bon mot de passe : le jeu tourne');
  ok(await p.evaluate(() => { SAVE.chasse.n = 7; save(); return JSON.parse(localStorage.getItem(SAVE_KEY)).chasse.n === 7; }), 'la sauvegarde fonctionne'); ok(!errs.length, 'aucune erreur ' + [...new Set(errs)].slice(0, 3));
  await b.close(); fs.rmSync(D, { recursive: true }); process.exitCode = ko ? 1 : 0;
})();
