// ================= Le frisson : quand un prédateur s'intéresse à toi =================
// Il se présente, le sol tremble sous les gros, le cœur s'emballe, un arc dit d'où il vient,
// et au moment où la gueule s'ouvre le temps ralentit : c'est là qu'on esquive.
const CHASSE_MOI = { attaque: 1, charge: 1, elan: 1, menace: 1, bluff: 1 };
const traque = u => u.b && u.alive && !u.capt && u.b.tmp === 'chasse' && u.def.radius >= 0.5 && u.b.cible === CH.h && CHASSE_MOI[u.b.st];
const FRISSON = { ralenti: 0, force: 0.4, carte: null, t: 0, coup: null, d: 99, u: null };
const PRESENTATIONS = {
  trex: 'Il a déjà mangé. Il fait de la place.', allosaurus: 'Il ne court pas vite. Toi non plus.', spinosaurus: 'Il pêche, d\'habitude. Il fait une exception.', carnotaurus: 'Deux cornes, pas de bras, aucune conversation.',
  raptor: 'Celui que tu vois sert à te distraire.', deinonychus: 'La griffe est pour toi. Il l\'a choisie.', dilophosaurus: 'Il vise les yeux. Il a de l\'entraînement.', baryonyx: 'Tu sens le poisson. Damien te l\'avait dit.',
  giganotosaurus: 'Huit tonnes. Aucune à perdre.', cryolophosaurus: 'La mèche est soignée. Le reste, moins.',
};
const ESQUIVES_DITES = ['De justesse. Ton pantalon, lui, a été touché.', 'Il a mordu l\'air. L\'air ne portera pas plainte.', 'Raté. Il fera comme si c\'était voulu.', 'Tu viens de gagner une anecdote et de perdre un slip.'];
function lancePresentation(u) {
  u.b.vuVenir = true; FRISSON.carte = { nom: u.def.label.toUpperCase(), mot: PRESENTATIONS[u.type] || 'Il t\'a vu. Il a l\'air content.', t: 3 };
  if (!SIM) { crier(u, 1.3); if (!OPT.calme) { shake = Math.max(shake, 0.35); FRISSON.ralenti = 0.7; FRISSON.force = 0.45; } }
}
function stepFrisson(dt) {
  const h = CH.h; FRISSON.t += dt; let pres = null, d = 99;
  for (const u of units) {
    if (!u.b || !u.alive || u.capt || u === h) continue; const l = hyp(u, h);
    // les pas des gros : le sol les annonce avant les yeux
    if (u.def.radius >= 1.2 && l < 32 && u.speedNow > 1.2 && (u.b.pasT = (u.b.pasT || 0) - dt) <= 0) {
      u.b.pasT = clamp(2.4 / u.speedNow, 0.24, 0.8); const k = (1 - l / 32) * (u.b.tmp === 'chasse' ? 1 : 0.4);
      if (!SIM) { snd('pas', u.x, u.z, 0.5 + k); dust(u.x, u.z, 3); if (!OPT.calme) shake = Math.max(shake, 0.13 * k); }
    }
    if (!traque(u)) continue;
    if (l < d) { d = l; pres = u; } if (!u.b.vuVenir && l < 40 && voit(u, h)) lancePresentation(u);
    // la gueule s'arme : un instant au ralenti pour lui échapper
    if (u.b.mord > 0 && !u.b.mordVu && l < u.def.radius + 4.5) { u.b.mordVu = true; FRISSON.coup = { u, t: u.b.mord + 0.25, touche: false }; if (!SIM && !OPT.calme && u.def.radius >= 0.6) { FRISSON.ralenti = Math.max(FRISSON.ralenti, 0.45); FRISSON.force = 0.4; } }
    else if (!(u.b.mord > 0)) u.b.mordVu = false;
  }
  FRISSON.u = pres; FRISSON.d = d;
  if (FRISSON.coup && (FRISSON.coup.t -= dt) <= 0) FRISSON.coup = null;
  // le cœur suit la distance
  if (pres && d < 26) CH.coeurT = Math.min(CH.coeurT === undefined ? 1 : CH.coeurT, lerp(0.34, 0.9, clamp((d - 4) / 22, 0, 1)));
  if (FRISSON.carte && (FRISSON.carte.t -= dt) <= 0) FRISSON.carte = null;
}
// esquive réussie pendant la fenêtre : un mot, et la bête paraît grande
esquive = (de => function (I) { const ok = de(I), c = FRISSON.coup; if (ok && c && c.u.alive) { FRISSON.coup = null; say(pick(ESQUIVES_DITES), 2.5); if (!OPT.calme) { FRISSON.ralenti = 0.6; FRISSON.force = 0.35; } } return ok; })(esquive);
chasseFrame = (de => function (dt) {
  if (phase !== 'chasse' || !CH || CH.pause) { FRISSON.ralenti = 0; return de(dt); }
  if (CH.h.alive) stepFrisson(dt); else { FRISSON.carte = FRISSON.coup = FRISSON.u = null; }
  let k = 1; if (FRISSON.ralenti > 0) { FRISSON.ralenti -= dt; k = FRISSON.force; } return de(dt * k);
})(chasseFrame);
demarreChasse = (de => function (...a) { Object.assign(FRISSON, { ralenti: 0, carte: null, coup: null, u: null, d: 99 }); return de(...a); })(demarreChasse);
drawChasse = (de => function (dt) {
  de(dt); const h = CH && CH.h; if (!h || !h.alive || CH.carte) return;
  const W = ov.width, T = ov.height, cx = W / 2, cy = T / 2, u = FRISSON.u;
  if (u && u.alive && FRISSON.d < 34) {
    const proche = 1 - clamp((FRISSON.d - 4) / 30, 0, 1), bat = OPT.calme ? 0.5 : Math.pow(0.5 + 0.5 * Math.sin(FRISSON.t * lerp(5, 14, proche)), 2), a0 = (0.14 + 0.3 * proche) * (0.55 + 0.45 * bat);
    const g = ox.createRadialGradient(cx, cy, T * 0.34, cx, cy, W * 0.6); g.addColorStop(0, 'rgba(40,0,0,0)'); g.addColorStop(1, `rgba(96,6,6,${a0})`); ox.fillStyle = g; ox.fillRect(0, 0, W, T);
    // d'où il vient, quand il n'est pas devant : un croc rouge sur le cercle
    const a = angle(Math.atan2(u.x - h.x, u.z - h.z) - CH.yaw);
    if (Math.abs(a) > 0.55) {
      const R = Math.min(W, T) * 0.3, x = cx - Math.sin(a) * R, y = cy - Math.cos(a) * R; ox.save(); ox.translate(x, y); ox.rotate(-a); ox.fillStyle = `rgba(255,70,50,${0.6 + 0.4 * bat})`; ox.strokeStyle = '#1a1c2c'; ox.lineWidth = 2;
      ox.beginPath(); ox.moveTo(0, -11); ox.lineTo(8, 5); ox.lineTo(0, 1); ox.lineTo(-8, 5); ox.closePath(); ox.stroke(); ox.fill(); ox.restore(); texte(Math.round(FRISSON.d) + ' m', x, y + 18, '#ff8a75', 'bold 9px monospace');
    }
  }
  if (FRISSON.coup && FRISSON.coup.u.b.mord > 0) texte('ESQUIVE !', cx, cy + T * 0.17, '#ffe08a', 'bold 17px monospace');
  const C = FRISSON.carte; if (C) {
    const al = clamp(Math.min(C.t, (3 - C.t) * 4), 0, 1), y = T * 0.31; ox.save(); ox.globalAlpha = al; ox.fillStyle = 'rgba(14,8,12,.72)'; ox.fillRect(0, y - 17, W, 36); ox.fillStyle = '#c4452e'; ox.fillRect(0, y - 18, W, 1.5); ox.fillRect(0, y + 19, W, 1.5);
    texte(C.nom, cx, y - 1, '#ff6a55', 'bold 16px monospace'); texte(C.mot, cx, y + 12, '#fbf3d9', '9px monospace'); ox.restore();
  }
})(drawChasse);
