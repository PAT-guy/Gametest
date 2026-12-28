// ================= Première chasse : une consigne, un bouton, une remarque quand ça tourne mal. Et le confort du téléphone autour =================
// ---- La leçon va jusqu'à la carcasse : c'est elle qui paie ----
const morteLecon = () => { let b = null; for (const u of units) if (examinable(u) && u.type === 'gallimimus' && !(u.carc && Object.keys(u.carc.pris).length) && (!b || hyp(u, CH.h) < hyp(b, CH.h))) b = u; return b; };
const resteM = q => ` <b class="or">Encore ${Math.max(1, Math.round(q))} m.</b>`;
ETAPES.splice(5, 1,
  { debut: () => { const u = morteLecon(); if (u) { CH.indice = { r: 6, x: u.x, z: u.z }; CH.indT = 120; } }, t: () => { const u = morteLecon(), d = u ? hyp(u, CH.h) - u.def.radius : 0; if (CH.depece) return 'Ne bouge plus pendant que tu coupes. Les autres te regardent. Ils retiennent ton visage.'; return d > 2.4 ? 'Elle est tombée. Va la voir : le <b class="or">?</b> de la boussole montre où. Une bête laissée par terre, c\'est un meurtre. Une bête découpée, c\'est un métier.' + resteM(d) : auDoigt() ? 'Touche « Agir », puis choisis ce que tu prélèves. La viande se vend, la peau aussi.' : `Appuie sur ${kb('camp')}, puis choisis ce que tu prélèves. La viande se vend, la peau aussi.`; }, ok: () => CH.gibier && CH.gibier.length > 0 || !CH.depece && !morteLecon() },
  { t: () => { const d = Math.hypot(CH.h.x - CH.camp.x, CH.h.z - CH.camp.z); return d > 12 ? 'Rentre au camp, la maison verte de la boussole. Tant que tu n\'y es pas, rien n\'est à toi, pas même tes jambes.' + resteM(d) : auDoigt() ? 'Tu y es. Touche « Terminer la mission ».' : 'Tu y es. Appuie sur Entrée pour terminer la mission.'; }, ok: () => false });
ETAPES[0].t = (de => () => auDoigt() ? 'Pose le pouce gauche et pousse : tu marches. Le pouce droit regarde. Hors du cercle, tu cours, et tout ce qui a des dents l\'entend. Avance de quelques pas.' : de())(ETAPES[0].t);
ETAPES[4].t = (de => () => auDoigt() ? 'Pose le doigt sur « Tirer » et glisse pour viser derrière l\'épaule. Lève le doigt : le coup part. Tu regrettes ? Touche « Ne pas tirer » avec l’autre pouce.' : de())(ETAPES[4].t);

// ---- Quand ça tourne mal, Guylain le dit et explique quoi faire ----
function reprocheGuide(G) {
  const u = visee(), d = u ? hyp(u, CH.h) : 0; if (G.i < 2 || G.i > 4) return '';
  if (G.i === 4 && CH.tirs > (G.tirs || 0)) { G.tirs = CH.tirs; const touche = u && u.hp < u.maxHp; return touche ? 'Touchée. Elle saigne, elle court, elle a moins d\'avenir que toi. Suis-la et recommence.' : 'Raté. Elle racontera ça à ses petits. Accroupis-toi, attends que la mire se pose, puis tire.'; }
  if (u && u.b.st === 'fuite' && u.hp === u.maxHp) return 'Elle t\'a repéré. Elle s\'arrêtera plus loin. Accroupis-toi, compte jusqu\'à dix, puis reprends, lentement.';
  if (CH.court && G.i === 3) return 'Tu cours. Même un sourd mort l\'an dernier vient de t\'entendre. Marche.';
  if (G.i === 4 && d > 55) return 'Trop loin pour un premier tir. Rapproche-toi à moins de quarante mètres.';
  return '';
}
function rendGibier(G) { // les bêtes de la leçon ont filé hors de la carte : une autre arrive, sinon il n'y a plus rien à chasser
  if (G.i < 2 || G.i > 4 || CH.rempli || visee()) return; const h = CH.h, p = placeLibre(() => { const a = rnd(6.28), r = rnd(38, 52); return [clamp(h.x + Math.cos(a) * r, -MAP + 8, MAP - 8), clamp(h.z + Math.sin(a) * r, -MAP + 8, MAP - 8)]; }, 2, 400); if (!p) return;
  ajouteBete('gallimimus', p[0], p[1], 'lecon'); tracePiste(); G.mot = 'Elles sont parties. Tiens, en voilà une autre. Moins maligne, ou plus fatiguée de vivre.'; G.motT = 7; G.garde = true;
}
majGuide = (de => function () { de(); const G = CH && CH.guide; if (G && G.mot && G.motT > 0) { const q = $('guide').querySelector('p'); if (q && !q.classList.contains('mal')) { q.textContent = G.mot; q.className = 'mal'; htmlDe.guide = ''; } } })(majGuide);
stepGuide = (de => function () {
  const G = CH && CH.guide; if (G && !CH.pause) { if (G.vu !== G.i) { G.vu = G.i; if (!G.garde) G.motT = 0; } if (G.motT <= 0) G.garde = false; G.motT -= 0.1; rendGibier(G); const m = G.motT > 0 && !(G.i === 4 && CH.tirs > (G.tirs || 0)) ? '' : reprocheGuide(G); if (m) { G.mot = m; G.motT = 5; } }
  de(); const L = document.body.dataset, v = G && phase === 'chasse' ? String(CH.guide.i) : ''; if ((L.lecon || '') !== v) { if (v) L.lecon = v; else delete L.lecon; } // le bouton utile s'allume, les autres attendent leur tour
})(stepGuide);
finGuide = (de => function (r) { const h = de(r); delete document.body.dataset.lecon; return h && (CH.gibier || []).length ? h + '<p>L\'argent de la viande paie de meilleures armes, ou un plus beau cercueil.</p>' : h; })(finGuide);
showMenu = (de => function (...a) { delete document.body.dataset.lecon; return de(...a); })(showMenu);

// ---- La carte à portée de pouce, et le temps arrêté pendant qu'on cherche dans « Plus » ----
{ const b = $('chPlus').querySelector('.d-carte'); $('chPlus').before(b); placeBoutons(); }
const plusOuvert = () => $('chDoigt').classList.contains('ouvert'), fermePlus = () => $('chDoigt').classList.remove('ouvert');
$('chDoigt').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && b.dataset.c !== 'plus') fermePlus(); });
cvs.addEventListener('pointerdown', () => { if (plusOuvert()) fermePlus(); });
demarreChasse = (de => function (...a) { fermePlus(); return de(...a); })(demarreChasse);
pauseChasse = (de => function (v) { fermePlus(); return de(v); })(pauseChasse);
chasseFrame = (de => function (dt) { // rien n'avance tant que le menu est ouvert
  if (!salon && phase === 'chasse' && CH && !CH.pause && plusOuvert()) { placeChasse(0); if ((hudC -= dt) <= 0) { hudC = 0.1; majChasse(); } return; } return de(dt);
})(chasseFrame);
majChasse = (de => function () { de(); document.body.classList.toggle('surcarte', !!CH.carte); const b = $('chDoigt').querySelector('.d-carte'); if (b.classList.contains('on') !== !!CH.carte) b.classList.toggle('on', !!CH.carte); })(majChasse);

// ---- Fluidité : un palier intermédiaire, et un compteur que le joueur peut lire ----
NIVEAUX.leger = { pix: 2, ombre: 1024, loin: 19, pres: 7 };
{ const d = document.createElement('div'); d.id = 'ips'; $('chasse').append(d); }
const IPS = { n: 0, t: 0, pire: 0, avant: 0, der: 0 };
function mesureIps(t) {
  requestAnimationFrame(mesureIps); const joue = phase === 'chasse' && CH && !CH.pause && !document.hidden; if (!joue) { IPS.t = 0; return; }
  if (!IPS.t) { IPS.t = IPS.avant = t; IPS.n = 0; IPS.pire = 0; IPS.der = 0; return; } IPS.n++; IPS.pire = Math.max(IPS.pire, t - IPS.avant); IPS.avant = t; if (t - IPS.t < 2000) return;
  const v = Math.round(IPS.n * 1000 / (t - IPS.t)), creux = Math.round(1000 / IPS.pire); IPS.t = t; IPS.n = 0; IPS.pire = 0; $('ips').style.display = OPT.ips ? 'block' : 'none'; if (OPT.ips) $('ips').textContent = `${v} images/s, creux ${creux}, ${NOMS_QUAL[qualite3d()]}`;
  IPS.der = v < 38 ? IPS.der + 1 : 0; if (IPS.der >= 3 && !NIVEAUX[OPT.qual] && qualite3d() === 'moyen' && !navigator.webdriver) { IPS.der = 0; qualAuto = 'leger'; appliqueQualite(); } // six secondes sous 38 images : un cran de moins, sans rien interrompre
}
const NOMS_QUAL = { bas: 'image basse', leger: 'image légère', moyen: 'image moyenne', haut: 'image haute' };
mesureIps(0);
