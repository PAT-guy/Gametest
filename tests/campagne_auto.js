// Fait jouer des campagnes entières par un joueur automatique moyen. Usage : node tests/campagne_auto.js camp difficulté nombre
const [side = 'hunters', diff = 'normal', n = '8'] = process.argv.slice(2);
require('./_outils')(async p => {
  console.log(side, diff, await p.evaluate(([side, diff, n]) => { const out = []; SIM = true;
    for (let g = 0; g < n; g++) { newCampaign(side, diff); const C = SAVE.camp; let fights = 0, wins = 0;
      while (!C.over && C.turn < 60) {
        const buy = () => { for (let k = 0; k < 30; k++) { const L = ROSTER[side].filter(t => DEFS[t].cost <= C.money && !DEFS[t].fixed && !DEFS[t].support && !DEFS[t].waterOnly); if (!L.length) break; const t = pick(L); C.money -= DEFS[t].cost; C.army.push(newVet(t)); } };
        buy(); const val = C.army.filter(v => !v.out).reduce((s, v) => s + DEFS[v.type].cost, 0); let cfg;
        if (C.pend !== null) cfg = campCfg(C.pend, true); else { if (val < 75) { C.army.forEach(v => { if (v.out) v.out--; }); endTurn(); campOver(); continue; } const L = REGIONS.filter(r => canAttack(C, r.id)); cfg = campCfg(L[0].id, false); }
        applyMap(cfg); setWeather(cfg.weather); setupBattle(cfg); playerTeam = side; let b = cfg.budget; for (const v of C.army.filter(v => !v.out).sort((a, b) => b.lvl - a.lvl)) if (DEFS[v.type].cost <= b && roster(side).includes(v.type)) { autoArmy(side, 'player', 0, { forced: [v] }); if (autoArmy.last.length) b -= DEFS[v.type].cost; }
        if (gameMode === 'ambush') units.forEach(u => { if (u.owner === 'player') u.ord = { k: 'sneak' }; }); startBattle(); let w; while (!(w = outcome()) && time < 420) { if (gameMode === 'ambush' && time > 12) units.forEach(u => { if (u.ord.k === 'sneak') u.ord = { k: 'attack' }; }); stepBattle(0.05); }
        fights++; if (w === 'player') wins++; campResult({ won: w === 'player' }); phase = 'menu'; }
      out.push(`${C.over || 'interrompue'} t${C.turn} ${wins}/${fights} régions ${C.own.reduce((a, b) => a + b)} niv3:${C.army.filter(v => v.lvl === 3).length} jurés:${C.foes.length}+${C.slain} morts liens:${C.army.filter(v => v.bond).length / 2} séquelles:${C.army.filter(v => v.scars.length).length} vengeurs:${C.army.filter(v => v.hate).length}`); } SIM = false; return out; }, [side, diff, +n]));
});
