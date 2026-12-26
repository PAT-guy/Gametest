// ================= La suite du récit : un chapitre réussi ouvre toujours le suivant, même après un rechargement de la page =================
const aLaChasseLibre = () => REG.recit === undefined && !!CONTRATS[REG.contrat] && !CONTRATS[REG.contrat].recit;
function nettoieReglages() { // les réglages d'un chapitre ne doivent jamais rester dans la chasse libre
  if (regLibre || phase === 'chasse' || aLaChasseLibre()) return false; const L = SAVE.chasse.regLibre, vue = REG.vue, ok = L && L.recit === undefined && CONTRATS[L.contrat] && !CONTRATS[L.contrat].recit;
  if (ok) { for (const k in REG) delete REG[k]; Object.assign(REG, L, { vue }); } else { delete REG.recit; Object.assign(REG, { contrat: 'repas', carte: 'vallee', meteo: 'cycle', taille: 'vaste', diff: CH_DIFF[REG.diff] ? REG.diff : 'normal' }); }
  if (!armeAMoi(REG.arme)) REG.arme = 'fusil'; delete SAVE.chasse.regLibre; SAVE.chasse.reg = REG; save(); return true;
}
nettoieReglages();
rendReglages = (de => function () { de(); if (SAVE.chasse.regLibre) delete SAVE.chasse.regLibre; if (phase !== 'chasse') nettoieReglages(); })(rendReglages);
const _gardeLibre = de => function (...a) { if (!regLibre) nettoieReglages(); SAVE.chasse.regLibre = Object.assign({}, regLibre || REG); return de(...a); };
lanceChapitre = _gardeLibre(lanceChapitre); lanceGuide = _gardeLibre(lanceGuide);

// ---- Ce qui compte pour l'histoire : but atteint et vivant, quelle que soit la porte de sortie ----
clotChapitre = (de => function (r) {
  if (SIM || !CH) return de(r); const vrai = chapitre(), R = recit(), dit1 = t => `<p class="bon">${t}</p>`;
  if (vrai && !r.ok && CH.rempli && CH.h.alive) { const q = Object.assign({}, r, { ok: true }), h = de(q); r.succes = q.succes; r.suite = true; return dit1('But atteint : le chapitre est validé, même sans repasser par le camp. Les points, eux, restent dehors.') + h; }
  if (vrai || !r.ok || !CH.rempli || CH.reg.jour) { r.suite = !!vrai && r.ok; return de(r); }
  const c = CHAPITRES[R.chap]; if (!c || c.vivant || c.fin || c.contrat !== r.contrat || CONTRATS[c.contrat].recit) return de(r);
  const g = CH.reg, n = R.chap + 1; CH.reg = Object.assign({}, g, { recit: R.chap }); try { const h = de(r); r.suite = true; return dit1(`Cette chasse vaut aussi pour le récit : chapitre ${n} validé.`) + h; } finally { CH.reg = g; }
})(clotChapitre);
montreFin = (de => function (r) {
  de(r); if (!r.suite || page !== 'chfin') return; const i = recit().chap, c = CHAPITRES[i], P = $('chPrep'), A = $('chRe'); P.textContent = c ? `Chapitre ${i + 1} : ${c.titre}` : 'Suite du récit'; P.classList.add('go'); A.classList.remove('go'); if (chapitre()) A.textContent = 'Rejouer ce chapitre';
  on('chPrep', () => { $('chasse').style.display = 'none'; salon = null; showChasse('recit'); });
})(montreFin);
