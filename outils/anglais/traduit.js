// Fabrique la version anglaise (dossier en/) à partir du jeu français et de dico.json.
// Usage : node outils/anglais/traduit.js      (dépendances : npm i acorn acorn-walk, ici ou dans NODE_PATH)
// Rien ne se corrige dans en/ : on corrige dico.json ou regles.js, puis on relance.
const fs = require('fs'), P = require('path'), ac = require('acorn'), w = require('acorn-walk'), S = require('./decoupe');
const R = P.join(__dirname, '..', '..') + '/', D = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(__dirname + '/dico.json'))).map(([a, b]) => [a, b.trim()])), G = require('./regles');
const manque = new Map(), servi = new Set();
const mot = f => x => {
  if (Object.prototype.hasOwnProperty.call(D, x)) { servi.add(x); return D[x]; }
  if (/[à-ÿœ]/i.test(x) || (/ /.test(x) && /[a-z]{3}/.test(x))) manque.set(x, f);
  return x;
};
const change = (t, f) => { const M = G.mots[f] || {}; if (Object.hasOwn(M, t)) return M[t]; if (Object.hasOwn(G.partout, t)) return G.partout[t]; const q = G.nombre(t); if (q) return q; const r = S.map(t, mot(f)); return r === t && !/[A-Za-zÀ-ÿ§]/.test(t) ? (/^ [:!?] ?$/.test(t) ? t.slice(1) : t) : r.replace(/(§|<\/[a-z]+>|\)) (:|%)(?= |<|$|\.|,)/g, '$1$2').replace(/^ (:|%)(?= |<|$|\.|,)/, '$1'); };
function js(f) {
  let s = fs.readFileSync(R + f, 'utf8'); const E = [];
  for (const [a, b] of (G.avant[f] || [])) { if (!s.includes(a)) throw Error(f + ' : règle sans objet : ' + a); s = s.split(a).join(b); }
  s = G.pluriel(s);
  w.simple(ac.parse(s, { ecmaVersion: 'latest' }), {
    Literal(n) { if (typeof n.value !== 'string') return; const r = change(n.value, f); if (r !== n.value) E.push([n.start, n.end, JSON.stringify(r)]); },
    TemplateLiteral(n) {
      const t = n.quasis.map(q => q.value.cooked).join('§'), r = change(t, f); if (r === t) return;
      const p = r.split('§'); if (p.length !== n.quasis.length) throw Error(f + ' : ' + t);
      n.quasis.forEach((q, i) => E.push([q.start, q.end, p[i].replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')]));
    }
  });
  E.sort((a, b) => b[0] - a[0]); for (const [a, b, t] of E) s = s.slice(0, a) + t + s.slice(b);
  return s;
}
fs.mkdirSync(R + 'en/js', { recursive: true });
let h = fs.readFileSync(R + 'index.html', 'utf8');
for (const [, f] of h.matchAll(/src="(js\/[^"]+)"/g)) fs.writeFileSync(R + 'en/' + f, js(f));
for (const [a, b] of G.page) { const r = h.split(a).join(b); if (r === h) throw Error('page : ' + a); h = r; }
fs.writeFileSync(R + 'en/index.html', h);
fs.writeFileSync(R + 'en/manifest.webmanifest', JSON.stringify(G.manifeste(JSON.parse(fs.readFileSync(R + 'manifest.webmanifest', 'utf8'))), null, 1));
const oubli = Object.keys(D).filter(k => !servi.has(k));
console.log('traduites', servi.size, ', inutiles', oubli.length, ', sans traduction', manque.size);
if (process.argv[2]) for (const [t, f] of manque) console.log(f.replace('js/', '') + ' | ' + t);
