// ================= L'équilibre de la chasse (mesuré en rejouant des centaines de duels) =================
// Sans ceci, le pompe offert au départ abattait un T-Rex aussi bien que le double express à 1200 points.
ARMES.express.dmg = 11;
ARMES.pompe.desc = 'Huit plombs. Roi des petites bêtes à dix pas. Les gros cuirs en arrêtent la moitié.';
const CUIR = 1.6, PART_PLOMBS = 0.45, CHOC = 10, ESQUIVE_AU_DOIGT = 0.45;
const auGros = u => u.def.radius >= CUIR;
toucher = (de => function (u, q) {
  const A = CH.A;
  if (A.plombs > 1 && auGros(u)) { q.dmg *= PART_PLOMBS; if (!SIM && time > (u.b.cuirT || 0)) { u.b.cuirT = time + 8; floatText(u, 'CUIR ÉPAIS', '#c8a878'); } }
  de(u, q);
  // une très grosse balle, n'importe où, casse l'élan d'un gros : c'est le métier du double express et de la lunette
  const b = u.b; if (u.alive && auGros(u) && !(A.plombs > 1) && q.dmg >= CHOC && time >= (b.chancT || 0)) { b.chancT = time + 3; b.mord = 0; u.stunT = Math.max(u.stunT, 0.9); u.cool = Math.max(u.cool, 1); if (b.st === 'charge' || b.st === 'elan') etat(u, 'menace', 1.6); if (!SIM) floatText(u, 'STOPPÉ', '#ffe08a'); }
})(toucher);
// au doigt, il faut le temps d'aller chercher le bouton
prepareAttaque = (de => function (u, t, d, port) { de(u, t, d, port); if (!SIM && t === CH.h && auDoigt()) u.b.mord = Math.max(u.b.mord, ESQUIVE_AU_DOIGT); })(prepareAttaque);
