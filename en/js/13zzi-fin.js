// ================= Finir une mission : toujours savoir où aller, et un vrai bouton pour terminer =================
const CAMP_FIN = 14; // tout le camp, pas seulement son milieu
const distCamp = () => Math.hypot(CH.h.x - CH.camp.x, CH.h.z - CH.camp.z);
const missionFinie = () => !!CH && CH.h.alive && !CH.fini && (CH.rempli || !CH.C.cible && !CH.C.lieux && !CH.C.siege && (CH.journal.length > 0 || time > 90));
const peutTerminer = () => missionFinie() && distCamp() < CAMP_FIN && !CH.depece && !CH.burin;
function termineMission() { if (phase !== 'chasse' || !CH || !peutTerminer()) return false; const r = finChasse(true); montreFin(r); return true; }
const FINB = document.createElement('button'); FINB.id = 'finMission'; FINB.className = 'pxb'; $('chasse').append(FINB);
FINB.addEventListener('pointerdown', e => { e.stopPropagation(); if (enJeu() && peutTerminer()) { e.preventDefault(); termineMission(); } });
addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat && !CONS.k && !FACE.g && enJeu() && peutTerminer()) { e.preventDefault(); termineMission(); } });
function majFin() {
  const oui = missionFinie() && (CH.rempli || distCamp() < CAMP_FIN) && !CH.carte; if (FINB.hidden === oui) FINB.hidden = !oui; if (!oui) return;
  const ici = peutTerminer(), d = Math.round(distCamp()), a = -Math.round(angle(Math.atan2(CH.camp.x - CH.h.x, CH.camp.z - CH.h.z) - CH.yaw) * 57.3 / 10) * 10; FINB.classList.toggle('go', ici);
  pose1('finMission', ici ? `Finish the mission${auDoigt() ? '' : " <kbd>Enter</kbd>"}` : `<i style="rotate:${a}deg">↑</i> Mission complete, go back to camp: ${d} m`);
}
majChasse = (de => function () { de(); majFin(); })(majChasse);
FINB.hidden = true;

// ---- En pause : où en est la mission, et de quoi la terminer ----
pauseChasse = (de => function (v) {
  const r = de(v); if (!v || !CH || page !== 'chpause') return r; const P = $('page'), p = document.createElement('div'); p.id = 'bilanMission';
  p.innerHTML = peutTerminer() ? "<p><button class=\"pxb go\" id=\"chTermine\">Finish the mission</button></p>" : missionFinie() ? `<p class="bon">Mission complete. Go back to camp, ${Math.round(distCamp())} m away: the arrow at the bottom of the screen shows the way.</p>` : `<p class="etatM">${$('chBut').innerHTML}</p>`;
  const but = P.querySelector('p'); if (but) but.after(p); on('chTermine', () => { hideScreen(); CH.pause = false; termineMission(); }); return r;
})(pauseChasse);

// ---- Le gibier demandé ne peut pas venir à manquer : mort sans toi, ou parti, il en arrive d'autre ----
let garantT = 0;
stepChasse = (de => function (dt, I) {
  const r = de(dt, I); if (r || SIM || !CH || !CH.h || !CH.h.alive || CH.rempli || !CH.C.cible || CH.C.trophee || CH.C === CONTRATS.apprendre || (garantT -= dt) > 0) return r; garantT = 6;
  for (const [t, n] of Object.entries(CH.C.cible)) { const reste = n - (CH.fait[t] || 0), la = units.filter(u => u.b && u.alive && !u.capt && !u.juv && u.type === t).length; if (la >= reste) continue; const avant = units.length; ajouteTroupe(t, reste - la, true); if (units.length > avant) { CH.indice = { r: 14, x: units[units.length - 1].x, z: units[units.length - 1].z }; CH.indT = 60; say("Some of your game went missing. More is arriving from the edge of the map. It has no idea, poor thing.", 5); } }
  return r;
})(stepChasse);
