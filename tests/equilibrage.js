// Équilibrage par batailles simulées. Usage : node tests/equilibrage.js mode nombre [carte] [météo]
// Affiche la part de victoires des chasseurs selon qui est joué par l'IA adverse.
const [mode = 'elim', n = '30', map = 'vallee', wx = 'clair'] = process.argv.slice(2);
require('./_outils')(async p => {
  const t0 = Date.now();
  const r = await p.evaluate(([mode, n, map, wx]) => { const B = __battle; B.setMap(map); B.setWeather(wx); const o = { map };
    const a = B.simulate(n, 'hunters', 'dinos', mode, o), b = B.simulate(n, 'dinos', 'hunters', mode, o); return { a, b }; }, [mode, +n, map, wx]);
  console.log(`${mode} ${map} ${wx} | chasseurs joueurs ${r.a.player}/${n} (nuls ${r.a.draw + r.a.timeout}, ${r.a.time}s) | dinos joueurs ${r.b.player}/${n} (nuls ${r.b.draw + r.b.timeout}, ${r.b.time}s) | ${Math.round((Date.now() - t0) / 1000)}s de calcul`);
});
