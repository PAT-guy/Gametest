// Valeur de chaque unité : régression sur des batailles aléatoires. Usage : node tests/valeur.js nombre
// Positif = l'unité rapporte plus de victoires que son coût ne le laisse attendre.
const n = +(process.argv[2] || 400), mode = process.argv[3] || 'elim';
require('./_outils')(async p => {
  const rows = await p.evaluate(([n, mode]) => { const B = __battle, R = []; for (let i = 0; i < n; i++) { const c = {}; const s = i % 2; const r = B.simulate(1, s ? 'hunters' : 'dinos', s ? 'dinos' : 'hunters', mode, { map: 'vallee', perso: 'assaut', onStart: () => B.units().forEach(u => { if (!u.def.passive || u.def.wall) c[u.type] = (c[u.type] || 0) + u.def.cost; }) }); R.push([c, (r.player === 1) === !!s ? 1 : 0]); } return R; }, [n, mode]);
  const w = {}, m = rows.reduce((a, r) => a + r[1], 0) / n; let bias = m;
  for (let e = 0; e < 60; e++) for (const [c, y] of rows) { let f = bias; for (const k in c) f += (w[k] || 0) * c[k] / 20; const err = y - f; for (const k in c) w[k] = (w[k] || 0) * 0.9995 + 0.01 * err * c[k] / 20; bias += 0.002 * err; }
  const D = await p.evaluate(() => Object.fromEntries(Object.entries(__battle.DEFS).map(([k, d]) => [k, d.team])));
  console.log('victoires chasseurs', (m * 100).toFixed(0) + ' %'); for (const f of ['hunters', 'dinos']) console.log(f, Object.entries(w).filter(([k]) => D[k] === f).map(([k, v]) => [k, Math.round((f === 'hunters' ? v : -v) * 100)]).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', '));
});
