// Fabrique « Verrouilleur.html » : une page qui contient le jeu et produit, dans le navigateur
// de Guy, une copie chiffrée par le mot de passe de son choix. Le mot de passe ne quitte jamais
// la page : ni ce dépôt, ni aucun serveur ne le voit.
// Usage : node outils/verrou.js sortie.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const lis = f => fs.readFileSync(path.join(R, f), 'utf8');
const jeu = lis('index.html').replace(/<link rel="(apple-touch-icon|manifest)"[^>]*>\n?/g, '').replace(/<link rel="stylesheet" href="([^"]+)">/, (_, f) => '<style>' + lis(f) + '</style>').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>' + lis(f).replace(/<\/script/gi, '<\\/script') + '</script>').replace(/\b(logo|favicon)\.png\b/g, (_, n) => 'data:image/png;base64,' + fs.readFileSync(path.join(R, n + '.png')).toString('base64')); // une seule page : les images voyagent dedans
const page = lis('outils/page-verrou.html'), outil = lis('outils/verrouilleur.html'), json = s => JSON.stringify(s).replace(/</g, '\\u003c');
fs.writeFileSync(process.argv[2] || 'Verrouilleur.html', outil.replace('"@JEU@"', () => json(jeu)).replace('"@PAGE@"', () => json(page)));
