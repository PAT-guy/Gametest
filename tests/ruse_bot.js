// Joueur automatique rusé : attire un garde à l'écart, l'élimine, puis charge. Usage : node tests/ruse_bot.js nombre [météo] [carte]
const n = +(process.argv[2] || 60), wx = process.argv[3] || 'clair', map = process.argv[4] || 'vallee';
require('./_outils')(async p => {
  console.log(wx, map, await p.evaluate(([n, wx, map]) => { const B = __battle, out = {}; B.setMap(map); B.setWeather(wx);
    for (const [a, b] of [['hunters', 'dinos'], ['dinos', 'hunters']]) { const c = { ordres: 0, tues: 0, reperes: 0, causes: {} }; let end = false, vict = null, t1 = 0; const go = () => { t1 = time; units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'sneak' }; }); };
      const foes = () => units.filter(u => u.alive && u.owner === 'ai' && unawareU(u));
      const tick = () => { if (end) { if (t1 && !ambushAlerted && time > t1 + 12) { t1 = 0; units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'attack' }; }); } return; }
        if (ambushAlerted) { end = true; c.reperes++; const w = units.filter(u => u.awareState === 'engaged')[0], k = w ? (w.lookAt && w.lookAt.x !== undefined && !w.lookAt.def ? 'corps ou bruit' : 'une unité') : 'autre'; c.causes[k] = (c.causes[k] || 0) + 1; return; }
        const L = units.filter(u => u.alive && u.owner === 'player'), busy = L.some(u => u.ord.kill);
        if (time > 100 || (!ruse.left.lame && !busy)) { end = true; go(); return; }
        if (busy || Math.floor(time * 20) % 20) return;
        const danger = g => foes().filter(v => v !== g && v.awareState !== 'dort' && hyp(v, g) < 8).length, K = L.filter(canKnife).sort((x, y) => hyp(x, AMBUSH_CAMP) - hyp(y, AMBUSH_CAMP)); if (!K.length) { end = true; go(); return; }
        const G = foes().filter(canBeKnifed).sort((x, y) => danger(x) - danger(y) || (x.lure ? 0 : 1) - (y.lure ? 0 : 1)), g = G[0]; if (!g) { end = true; go(); return; }
        if (danger(g) || !g.lure && g.awareState !== 'dort') { // personne d'isolé : on attire
          const id = ruse.left.cri ? 'cri' : ruse.left.appat ? 'appat' : null; if (!id || foes().some(v => v.lure)) { if (!id && !foes().some(v => v.lure)) { end = true; go(); } return; }
          for (const u of K) { const dx = u.x - AMBUSH_CAMP.x, dz = u.z - AMBUSH_CAMP.z, d = Math.hypot(dx, dz), q = { x: AMBUSH_CAMP.x + dx / d * 18, z: AMBUSH_CAMP.z + dz / d * 18 }; if (!castRuse(id, q, L)) break; } return; }
        vict = g; if (!castRuse('lame', g, L)) c.ordres++; };
      const oc = outcome; let g0 = 0, g1 = 0, w1 = 0; outcome = () => { const w = oc(); if (w) { if (ruse.kills) { g1++; if (w === 'player') w1++; } } return w; }; const r = B.simulate(n, a, b, 'ambush', { map, tick, onStart: () => { end = false; t1 = 0; const rs = ruse; let k = 0; Object.defineProperty(rs, 'kills', { get: () => k, set: v => { c.tues += v - k; k = v; rs.used = v; } }); units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'sneak', stay: true }; }); } });
      outcome = oc; out[a] = `victoires ${Math.round(r.player / n * 100)} %, repéré ${Math.round(c.reperes / n * 100)} %, ordres ${(c.ordres / n).toFixed(1)}, gardes tués ${(c.tues / n).toFixed(1)}, victoires avec au moins une ruse réussie ${w1}/${g1}, sans fin ${r.timeout}, ${JSON.stringify(c.causes)}`; }
    return out; }, [n, wx, map]));
});
