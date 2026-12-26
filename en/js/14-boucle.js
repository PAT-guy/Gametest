// ================= Boucle =================
let last = performance.now(), fps = 60, hudT = 0;
function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (raw > 0) fps += (1 / raw - fps) * 0.05;
  cameraKeys(dt);
  if (phase === 'battle' && !paused) {
    const n = Math.max(1, gameSpeed), d = gameSpeed < 1 ? dt * gameSpeed : dt;
    for (let k = 0; k < n; k++) { stepBattle(d); const w = outcome(); if (w) { endBattle(w); break; } }
  } else if (phase === 'over') { overT -= dt; if (overT > 0) step(dt * 0.3); else { if (overRes) { showResult(); overRes = null; } step(dt * 0.3); } } // ralenti final
  chasseFrame(dt);
  if (phase === 'chasse' ? !CH.pause : phase !== 'battle' || !paused) stepEffects(phase === 'over' ? dt * 0.4 : dt * Math.max(0.5, gameSpeed > 1 ? 1.5 : gameSpeed));
  if ((hudT -= dt) <= 0) { hudT = 0.15; updateHud(); stepTuto(); }
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) $('msg').textContent = '';
  stepMusic(dt); stepSon(dt); renderScene(); drawOverlay(dt); requestAnimationFrame(frame);
}
showMenu(); requestAnimationFrame(frame);

// Accès pour les tests automatiques (dossier tests/).
window.__battle = {
  simulate, DEFS, MAPS, MODES, ROSTER, SAVE: () => SAVE, OPT, units: () => units, phase: () => phase, time: () => time, prepare, launch, setMap: m => { buildMap(MAPS[m]); currentMap = m; }, setWeather,
  tuneAmbush: (a, b) => { AMBUSH_MULT.hunters = a; AMBUSH_MULT.dinos = b; }, setOpt: (k, v) => { OPT[k] = v; }, select, selection, giveOrder, orderMove, orderAttack, castAbility, planEvent, outcome, strength, newCampaign, showCampaign, endTurn,
  screenOf: u => { const p = toScreen(u.x, u.y + u.ud.chest * 0.8, u.z); return { x: p.x * OVS, y: p.y * OVS }; }, screenAt: (x, z) => { const p = toScreen(x, floorY(x, z), z); return { x: p.x * OVS, y: p.y * OVS }; },
  setView: (h, yaw, x, z, p) => { viewH = h; camYaw = yaw; if (p) camPitch = p; camTarget.set(x, 0, z); placeCamera(); }, fps: () => fps, calls: () => renderer.info.render.calls, addUnit, findPath, placeAt, brain: () => brain, rf: () => rf, castRuse, ruse: () => ruse,
};
