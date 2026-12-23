// L'approche discrète doit battre la charge. Usage : node tests/embuscade.js nombre [météo]
const n = +(process.argv[2] || 60), wx = process.argv[3] || 'clair';
require('./_outils')(async p => {
  const r = await p.evaluate(([n, wx]) => { const B = __battle, o = {}; B.setMap('vallee'); B.setWeather(wx);
    for (const [k, s] of [['charge', 0], ['discret 12 s', 12], ['discret 30 s', 30], ['discret 45 s', 45]]) { const h = B.simulate(n, 'hunters', 'dinos', 'ambush', { map: 'vallee', sneak: s }), d = B.simulate(n, 'dinos', 'hunters', 'ambush', { map: 'vallee', sneak: s }); o[k] = `chasseurs attaquants ${Math.round(h.player / n * 100)} % (${h.time}s, sans fin ${h.timeout}), dinos attaquants ${Math.round(d.player / n * 100)} % (${d.time}s, sans fin ${d.timeout})`; }
    return o; }, [n, wx]);
  console.log(wx, r);
});
