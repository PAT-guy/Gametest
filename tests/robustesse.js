// Cas particuliers : miroirs, cartes générées, événements, difficultés, valeurs aberrantes.
require('./_outils')(async p => {
  const r = await p.evaluate(() => { const B = __battle, o = []; const bad = () => units.some(u => !isFinite(u.x) || !isFinite(u.z) || !isFinite(u.hp)); const t = (n, f) => { const x = f(); o.push(n + ' : ' + JSON.stringify(x) + (bad() ? ' VALEUR ABERRANTE' : '')); if (bad() || x.timeout) throw new Error(n); };
    t('dinos contre dinos', () => B.simulate(20, 'dinos', 'dinos', 'elim', { map: 'vallee' })); t('chasseurs contre chasseurs', () => B.simulate(20, 'hunters', 'hunters', 'elim', { map: 'vallee' })); t('escorte miroir dinos', () => B.simulate(10, 'dinos', 'dinos', 'escort', { map: 'canyon' }));
    for (const m of Object.keys(MODES)) t('cartes générées ' + m, () => B.simulate(12, 'hunters', 'dinos', m, { map: 'alea', events: true })); buildMap(MAPS.vallee);
    for (const d of Object.keys(DIFF)) t('difficulté ' + d, () => B.simulate(40, 'hunters', 'dinos', 'elim', { map: 'vallee', diff: d }));
    for (const e of Object.keys(EVENTS)) { const f = planEvent; t('événement ' + e, () => B.simulate(8, 'dinos', 'hunters', 'elim', { map: 'vallee', onStart: () => planEvent(e) })); }
    phase = 'menu'; return o; });
  console.log(r.join('\n'));
});
