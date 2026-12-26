// Fabrique la version PC.  Usage : npm i electron@45.8.2 @electron/packager@20.3.1 (hors du dépôt), puis
//   NODE_PATH=<ce dossier>/node_modules node outils/pc/fabrique.js <dossier de sortie> [win32|linux]...
const fs = require('fs'), P = require('path'), { execFileSync } = require('child_process');
const J = P.join(__dirname, '..', '..'), O = P.resolve(process.argv[2] || ''), CIBLES = process.argv.slice(3).length ? process.argv.slice(3) : ['win32', 'linux'];
if (!process.argv[2] || (O + P.sep).startsWith(J + P.sep)) throw Error('indique un dossier de sortie, en dehors du dépôt');
const V = /VERSION = 'V(\d+)\.(\d+)'/.exec(fs.readFileSync(J + '/js/13w-solidite.js', 'utf8')), CLE = /SAVE_KEY = '([^']+)'/.exec(fs.readFileSync(J + '/js/10-campagne.js', 'utf8'))[1], NOM = 'BatailleDeDinosaures';
(async () => {
  const { packager } = await import(require.resolve('@electron/packager')), T = P.join(O, 'source'), ev = require('electron/package.json').version; fs.rmSync(T, { recursive: true, force: true }); fs.mkdirSync(T + '/jeu', { recursive: true });
  for (const f of ['index.html', 'style.css', 'three.min.js', 'favicon.png', 'icone.png', 'logo.png', 'manifest.webmanifest', 'js', 'en']) fs.cpSync(P.join(J, f), P.join(T, 'jeu', f), { recursive: true });
  fs.copyFileSync(__dirname + '/principal.js', T + '/principal.js'); fs.writeFileSync(T + '/pont.js', fs.readFileSync(__dirname + '/pont.js', 'utf8').replace('@@CLE@@', CLE));
  fs.writeFileSync(T + '/package.json', JSON.stringify({ name: 'bataille-de-dinosaures', productName: 'Bataille de dinosaures', version: `${+V[1]}.${+V[2]}.0`, main: 'principal.js' }));
  execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2], sizes=[(n, n) for n in (16, 24, 32, 48, 64, 128, 256)])', J + '/icone.png', O + '/icone.ico']);
  for (const platform of CIBLES) {
    const [d] = await packager({ dir: T, out: O, name: NOM, executableName: NOM, platform, arch: 'x64', electronVersion: ev, asar: true, overwrite: true, icon: O + '/icone.ico', win32metadata: { CompanyName: 'Bataille de dinosaures', ProductName: 'Bataille de dinosaures', FileDescription: 'Bataille de dinosaures' } });
    for (const f of fs.readdirSync(d + '/locales')) if (!/^(fr|en-US)\.pak$/.test(f)) fs.rmSync(d + '/locales/' + f); // 40 Mo de langues dont le jeu ne se sert pas
    fs.copyFileSync(J + '/LICENCES-TIERCES.md', d + '/LICENCES-TIERCES.txt'); console.log(d);
  }
})().catch(e => { console.error(e); process.exit(1); });
