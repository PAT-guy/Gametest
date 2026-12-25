// ================= Gaspard, fripier : des tenues complètes pour le chasseur =================
// ---- Pièces de vêtement, posées sur le corps commun. k : largeur d'épaules, F : silhouette féminine ----
const largeurHaut = () => ({ fine: 0.88, moyenne: 1, large: 1.18 }[LOOK.carrure] || 1) * (LOOK.silhouette === 'f' ? 0.72 : 1);
function hautAmple(part, M, b, c, k, { bas = 0.86, motif, gonfle = 0 } = {}) { // sweat, veste ou doudoune : un volume ample qui couvre le gilet
  const P = [[0, 1.66, -0.004, 0.2 * k, 0.15], [0, 1.6, 0, 0.34 * k, 0.2], [0, 1.5, 0.006, 0.415 * k, 0.25], [0, 1.34, 0.014, 0.41 * k, 0.268], [0, 1.16, 0.012, 0.375 * k, 0.262], [0, 1.0, 0.006, 0.36 * k, 0.258], [0, bas + 0.05, 0.002, 0.355 * k, 0.252], [0, bas, 0.002, 0.32 * k, 0.225]];
  if (gonfle) { const Q = []; for (let i = 0; i <= 14; i++) { const y = 1.62 - (1.62 - bas) * i / 14, l = i % 2 ? 1 : 0.93; Q.push([0, y, 0.01, (i ? 0.45 : 0.3) * k * l + gonfle * 0.1, (i ? 0.3 : 0.2) * l + gonfle * 0.1]); } gaine(part, M, b, Q, motif || ((q, t, s, i) => i % 6 < 2 ? ton(c, 0.72) : ton(c, 1 + 0.1 * Math.sin(i))), { N: 18, sub: 4 }); return; }
  gaine(part, M, b, P, motif || ((q, t, s, i, j) => q > 0.9 ? ton(c, 0.74) : etoffe(c, 0.85)(q, t, s, i, j)), { N: 18, sub: 4 });
}
const devant = y => { const P = [[0.8, 0.258], [1, 0.27], [1.16, 0.28], [1.34, 0.288], [1.5, 0.262], [1.6, 0.205], [1.66, 0.155]]; let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; return lerp(P[i][1], P[i + 1][1], clamp((y - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1)); }; // où tombe le tissu, de face
function capucheBaissee(part, M, b, c, k) { gaine(part, M, b, [[-0.2 * k, 1.63, 0.12, 0.05, 0.05], [-0.23 * k, 1.68, -0.06, 0.08, 0.07], [-0.1 * k, 1.67, -0.24, 0.1, 0.1], [0.1 * k, 1.67, -0.24, 0.1, 0.1], [0.23 * k, 1.68, -0.06, 0.08, 0.07], [0.2 * k, 1.63, 0.12, 0.05, 0.05]], etoffe(ton(c, 0.88)), { N: 9 }); for (const s of [-1, 1]) { [[1.6, 1.5], [1.5, 1.34]].forEach(([a, z]) => limb(part, M(0xf4e8c1), V3(s * 0.075, a, devant(a) + 0.004), V3(s * 0.08, z, devant(z) + 0.004), 0.009, 0.009, b, 4)); part(Box(0.022, 0.04, 0.022), M(0xc8c8cc), s * 0.08, 1.33, 0.296, b); } }
function pocheKangourou(part, M, b, c) { const p = part(Box(0.4, 0.2, 0.03), M(ton(c, 0.8)), 0, 1.06, 0.268, b); p.rotation.x = 0.03; for (const s of [-1, 1]) part(Box(0.02, 0.17, 0.035), M(ton(c, 0.6)), s * 0.17, 1.06, 0.271, b).rotation.z = s * 0.35; }
function ammonite(part, M, b, c, x, y, z, r) { let a = 0; for (let i = 0; i < 26; i++) { const q = r * Math.exp(-a * 0.16); part(Box(q * 0.42, q * 0.3, 0.014), M(i % 2 ? c : ton(c, 0.72)), x + Math.cos(a) * q, y + Math.sin(a) * q, z, b).rotation.z = a; a += 0.44; } }
function chaine(part, M, b, c, { r = 0.012, y = 1.31, pend } = {}) { const n = 15; for (let i = 0; i <= n; i++) { const q = i / n * 2 - 1, X = q * 0.15, Y = y + q * q * Math.min(0.32, 1.64 - y), Z = devant(Y) + 0.012 - q * q * 0.012; part(new THREE.SphereGeometry(r * (i % 2 ? 1.25 : 0.9), 6, 4), M(i % 2 ? c : ton(c, 0.75)), X, Y, Z, b); } if (pend === 'ammonite') ammonite(part, M, b, c, 0, y - 0.075, 0.3, 0.062); if (pend === 'marteau') { part(Box(0.02, 0.13, 0.02), M(0x8a5a3a), 0, y - 0.08, 0.3, b); part(Box(0.11, 0.035, 0.03), M(c), 0, y - 0.015, 0.303, b); } }
function solaires(part, M, h, verre = 0x15161f, monture = 0x1a1c2c) { // verres fumés, un reflet en travers
  for (const s of [-1, 1]) { const v = part(Box(0.128, 0.084, 0.02), M(verre), s * 0.082, 0.24, 0.212, h); v.rotation.y = s * 0.14; part(Box(0.138, 0.016, 0.026), M(monture), s * 0.082, 0.285, 0.212, h).rotation.y = s * 0.14; const e = part(Box(0.014, 0.06, 0.004), M(0x8fb4d8), s * 0.082 - 0.026, 0.245, 0.225, h); e.rotation.z = -0.5; e.rotation.y = s * 0.14; part(Box(0.016, 0.024, 0.24), M(monture), s * 0.19, 0.268, 0.09, h); }
  part(Box(0.05, 0.018, 0.02), M(monture), 0, 0.262, 0.222, h);
}
function boucles(part, M, h, c) { // des anneaux serrés, plus lâches sur le front
  const n = FIN > 1 && !SOBRE ? 96 : 40, or = 2.39996; for (let i = 0; i < n; i++) { const q = i / n, a = i * or, y = 1 - q * 1.18, s = Math.sqrt(Math.max(0, 1 - y * y)), sx = Math.sin(a) * s, cz = Math.cos(a) * s; if (cz > 0.35 && y < 0.42) continue; const r = 0.04 + grain(i, 3) * 0.02, m = part(FIN > 1 ? new THREE.TorusGeometry(r * 0.72, r * 0.46, 5, 8) : new THREE.IcosahedronGeometry(r * 1.15, 0), M(i % 4 ? i % 3 ? c : ton(c, 1.35) : ton(c, 0.72)), sx * 0.212, 0.3 + y * 0.205, cz * 0.205 - 0.025, h); m.rotation.set(cz * 1.4 + grain(i, 1), a, sx + grain(i, 2) * 2); }
  if (FIN > 1) for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.044, P = []; for (let j = 0; j < 9; j++) { const w = j * 1.5 + i; P.push([x + Math.cos(w) * 0.017, 0.425 - j * 0.0125, 0.186 + Math.sin(w) * 0.014 - Math.abs(x) * 0.2, 0.012 - j * 0.0007, 0.012 - j * 0.0007]); } gaine(part, M, h, P, i % 2 ? c : ton(c, 1.3), { N: 5, sub: 2 }); }
}
function bob(part, M, h, c, c2) { gaine(part, M, h, [[0, 0.565, -0.02, 0.03, 0.03], [0, 0.56, -0.02, 0.15, 0.16], [0, 0.5, -0.02, 0.215, 0.225], [0, 0.4, -0.015, 0.235, 0.245], [0, 0.375, -0.01, 0.25, 0.26], [0, 0.325, 0.005, 0.305, 0.325], [0, 0.315, 0.005, 0.295, 0.312]], (k, t, s, i, j) => k > 0.42 && k < 0.6 ? c2 : k > 0.75 && i % 2 ? ton(c, 0.86) : grain(i, j) < 0.12 ? ton(c, 0.9) : c, { N: 18, sub: 3 }); }
TENUES.gaspard = { t: 'Bouclettes brunes, barbe, lunettes de soleil à toute heure. Sweat à capuche violet trop grand d\'une taille, exprès, avec une ammonite cousue dans le dos. Jogging resserré à la cheville, baskets blanches sans une tache. Au cou, une chaîne avec un marteau de géologue en pendentif.', f(part, M, b, h) {
  const c = 0x6a4c9c; hautAmple(part, M, b, c, 1.04); capucheBaissee(part, M, b, c, 1); pocheKangourou(part, M, b, c); chaine(part, M, b, 0xf2c14e, { pend: 'marteau' }); ammonite(part, M, b, 0xf4e8c1, 0, 1.3, -0.262, 0.14); boucles(part, M, h, 0x2c1a12); solaires(part, M, h);
  part(Box(0.05, 0.02, 0.09), M(0xf2c14e), -0.315, 1.1, 0.1, b); } };

// ---- Le catalogue. swag : étoiles ; vue : ce que la tenue change à la distance où les bêtes te repèrent ----
const SAPES = {
  dimanche: { nom: 'Survêt du dimanche', prix: 80, swag: 1, vue: 1, d: 'Jogging marine à bande claire, casquette, baskets. Bon pour le marché comme pour la savane.', mot: 'On commence doucement. Tu ressembles à quelqu\'un qui attend son frère devant la gare.',
    look: { hatK: 'casquette', hat: 0xf4e8c1, vest: 0x2f4a78, shirt: 0x2f4a78, pants: 0x2f4a78, bande: 0xf4e8c1, baskets: 0xf4f4f0, long: true }, f(part, M, b, h, k) { hautAmple(part, M, b, 0x2f4a78, k); [1.62, 1.5, 1.34, 1.16, 1, 0.9].forEach((y, i, L) => { if (i) limb(part, M(0xf4e8c1), V3(0, L[i - 1], devant(L[i - 1])), V3(0, y, devant(y)), 0.012, 0.012, b, 4); }); } },
  quartier: { nom: 'Capuche de quartier', prix: 130, swag: 2, vue: 0.95, d: 'Sweat noir à capuche, lunettes de soleil. Sombre, donc un peu plus discret dans le bois.', mot: 'Le noir, ça va avec tout. Même avec tes résultats.',
    look: { hatK: 'aucun', vest: 0x2a2c38, shirt: 0x2a2c38, pants: 0x4a4d5c, baskets: 0xc4452e, long: true }, f(part, M, b, h, k) { hautAmple(part, M, b, 0x2a2c38, k); capucheBaissee(part, M, b, 0x2a2c38, k); pocheKangourou(part, M, b, 0x2a2c38); ammonite(part, M, b, 0xf4e8c1, 0, 1.3, 0.285, 0.085); solaires(part, M, h); } },
  banane: { nom: 'Bob et banane', prix: 170, swag: 2, vue: 1.1, d: 'Bob orange, chemise à fleurs, sacoche en travers. La tenue du camping, assumée.', mot: 'La banane en travers. Pas à la taille. On n\'est pas des touristes, on est des légendes.',
    look: { hatK: 'bob', vest: 0x2f8f8a, shirt: 0x2f8f8a, pants: 0xead09a, baskets: 0xf2c14e }, f(part, M, b, h, k) { const T = [0xf26d8b, 0xf2c14e, 0xf4e8c1]; hautAmple(part, M, b, 0x2f8f8a, k, { motif: (q, t, s, i, j) => { const g = grain(i >> 1, j >> 1); return g < 0.3 ? T[(i + j) % 3] : 0x2f8f8a; } }); bob(part, M, h, 0xe8743b, 0xf4e8c1); solaires(part, M, h, 0x7a3b1e, 0xf4e8c1); const s = part(Box(0.36, 0.17, 0.12), M(0x1a1c2c), 0.04, 1.24, 0.31, b); s.rotation.z = 0.55; part(Box(0.3, 0.015, 0.02), M(0xf2c14e), 0.03, 1.26, 0.375, b).rotation.z = 0.55; limb(part, M(0x1a1c2c), V3(-0.12, 1.14, 0.29), V3(-0.37 * k, 1.0, 0.08), 0.022, 0.022, b, 4); limb(part, M(0x1a1c2c), V3(0.18, 1.34, 0.28), V3(0.27 * k, 1.61, 0.12), 0.022, 0.022, b, 4); } },
  terrain: { nom: 'Géologue de soirée', prix: 240, swag: 3, vue: 1.25, d: 'Gilet de chantier fluo sur sweat gris, casque, ammonite dorée au cou. Visible depuis la mine d\'à côté.', mot: 'Le fluo, ça trompe un chevreuil, il voit mal l\'orange. Un dinosaure devait voir les couleurs mieux que toi, comme un oiseau. Tu es prévenu, et tu es beau.',
    look: { hatK: 'casque', hat: 0xf4f4f0, vest: 0xff7a2e, shirt: 0x8a8d98, pants: 0x3b3b52, bande: 0xd8f24a, baskets: 0xd8f24a, long: false }, f(part, M, b, h, k) { hautAmple(part, M, b, 0xff7a2e, k, { bas: 0.94, motif: (q, t) => (q > 0.36 && q < 0.46) || (q > 0.68 && q < 0.78) ? 0xf4f4f0 : t < 0.1 ? 0x8a8d98 : 0xff7a2e }); chaine(part, M, b, 0xf2c14e, { pend: 'ammonite', r: 0.014 }); } },
  camo: { nom: 'Camouflage hors de prix', prix: 320, swag: 3, vue: 0.82, d: 'Ensemble camouflage coupé sur mesure. Le seul article du catalogue qui aide vraiment à chasser.', mot: 'C\'est fait pour ne pas être vu et ça coûte trois cent vingt points. C\'est de l\'art contemporain.',
    look: { hatK: 'bob', vest: 0x5a6a3a, shirt: 0x5a6a3a, pants: 0x4c5a32, baskets: 0x3b3b2a, long: true }, f(part, M, b, h, k) { const T = [0x3e4a28, 0x744630, 0x8f8d5a, 0x5a6a3a]; hautAmple(part, M, b, 0x5a6a3a, k, { motif: (q, t, s, i, j) => T[Math.floor(grain(i >> 1, j + 7) * 4) % 4] }); capucheBaissee(part, M, b, 0x4c5a32, k); bob(part, M, h, 0x5a6a3a, 0x3e4a28); } },
  doudoune: { nom: 'Doudoune bonhomme', prix: 420, swag: 4, vue: 1.3, d: 'Doudoune rouge brillante, bonnet, lunettes. Il fait trente degrés. Aucun rapport.', mot: 'Trente degrés à l\'ombre et tu gardes la doudoune. Ça, c\'est un homme qui a des principes.',
    look: { hatK: 'bonnet', vest: 0xc4342e, shirt: 0xc4342e, pants: 0x1f2028, bande: 0xc4342e, baskets: 0xf4f4f0, long: true }, f(part, M, b, h, k) { hautAmple(part, M, b, 0xc4342e, k, { gonfle: 0.35, bas: 0.94 }); gaine(part, M, b, [[0, 1.73, -0.01, 0.15, 0.15], [0, 1.68, 0, 0.19, 0.19], [0, 1.61, 0, 0.2, 0.19]], 0xa32822, { N: 16 }); gaine(part, M, h, [[0, 0.58, -0.03, 0.03, 0.03], [0, 0.56, -0.03, 0.12, 0.13], [0, 0.48, -0.025, 0.198, 0.206], [0, 0.4, -0.02, 0.212, 0.216], [0, 0.34, -0.018, 0.21, 0.214]], (q, t, s, i, j) => j % 2 ? 0x1f2028 : 0x363844, { N: 20, sub: 3 }); solaires(part, M, h, 0x2f4a78); chaine(part, M, b, 0xc8c8cc, { r: 0.016 }); } },
  lingot: { nom: 'Total look lingot', prix: 700, swag: 5, vue: 1.5, d: 'Survêtement doré, deux chaînes, baskets dorées. Un satellite te suit.', mot: 'Voilà. Je n\'ai plus rien à t\'apprendre. Va, et brille. Surtout, reste loin des ptérosaures.',
    look: { hatK: 'casquette', hat: 0xd8a62e, vest: 0xe8b838, shirt: 0xe8b838, pants: 0xd8a62e, bande: 0xfff0b0, baskets: 0xf2c14e, long: true }, f(part, M, b, h, k) { hautAmple(part, M, b, 0xe8b838, k, { motif: (q, t, s, i, j) => { const p = Math.sin(i * 0.8 + Math.cos(t * 2 + s) * 1.8); return p > 0.55 ? 0xffe9a0 : p < -0.7 ? 0xb8832a : 0xe8b838; } }); chaine(part, M, b, 0xfff0b0, { r: 0.018, pend: 'ammonite' }); chaine(part, M, b, 0xc8c8cc, { r: 0.013, y: 1.42 }); solaires(part, M, h, 0x3b2a1a, 0xf2c14e); } },
};
const mesSapes = () => SAVE.chasse.sapes || (SAVE.chasse.sapes = {}), prixSape = k => Math.round(SAPES[k].prix * (quete('gaspard') ? 0.7 : 1));
let essaiSape = null; // une tenue passée en cabine : on la voit sur soi, on ne part pas avec
const tenueMise = () => { const k = essaiSape || SAVE.chasse.sape; return SAPES[k] && (essaiSape || mesSapes()[k]) ? k : ''; };
function avecTenue(f) { const k = tenueMise(); if (!k) return f(); const vrai = LOOK, S = SAPES[k]; LOOK = Object.assign({}, vrai, { bande: 0, baskets: 0, long: false }, S.look, { plus: (part, M, b, h) => S.f(part, M, b, h, largeurHaut()) }); try { return f(); } finally { LOOK = vrai; } }
const _hero8 = heroModel; heroModel = () => avecTenue(_hero8); DEFS.chasseur.build = heroModel;
const _bras8 = montreBras; montreBras = id => avecTenue(() => _bras8(id));
function prendsSape(k) { // acheter, ou remettre une tenue déjà payée ; '' : ses propres vêtements
  const S = armu(); if (k && !SAPES[k]) return false; if (k && !mesSapes()[k]) { if (S.pts < prixSape(k)) return false; S.pts -= prixSape(k); mesSapes()[k] = 1; }
  SAVE.chasse.sape = k; essaiSape = null; save(); snd(k ? 'beat' : 'clic'); return true;
}
const etoiles = n => '<span class="or" aria-label="' + n + ' sur 5">' + '★'.repeat(n) + '</span><span class="dim">' + '☆'.repeat(5 - n) + '</span>';
const effetSape = S => `+${S.swag * 2} % de points, ${S.vue > 1 ? 'repéré ' + Math.round((S.vue - 1) * 100) + ' % plus vite' : S.vue < 1 ? 'repéré ' + Math.round((1 - S.vue) * 100) + ' % moins vite' : 'aucun effet sur ta discrétion'}`;
function blocGaspard() {
  const S = armu(), mise = SAVE.chasse.sape || '', vu = tenueMise(), T = SAPES[vu], n = Object.keys(mesSapes()).length;
  const achat = essaiSape && T ? `<div class="rang"><button class="pxb go" id="sapePrend"${S.pts < prixSape(vu) ? ' disabled' : ''}>Acheter, ${prixSape(vu)} points</button><button class="pxb" id="sapeRend">Rendre</button></div>${S.pts < prixSape(vu) ? '<p class="mal">Il te manque ' + (prixSape(vu) - S.pts) + ' points.</p>' : ''}` : '';
  return `<p class="solde"><b class="or">${S.pts} points</b> en poche. ${n ? n + ' tenue' + (n > 1 ? 's' : '') + ' dans ta malle.' : ''}</p>
    ${dialogue([['gaspard', T ? T.mot : 'Essaie, c\'est gratuit. Regarder aussi, mais tu regardes comme quelqu\'un qui porte des chaussettes de randonnée.']])}
    <div class="reponses"><button class="pxb${vu ? '' : ' on'}" id="sape_"><b>Tes vêtements</b> <span class="dim">aucun style, aucun effet</span></button>${Object.entries(SAPES).map(([k, P]) => `<button class="pxb${vu === k ? ' on' : ''}" id="sape_${k}" aria-pressed="${vu === k}"><b>${P.nom}</b> ${etoiles(P.swag)} <span class="${mesSapes()[k] ? 'bon' : 'or'}">${essaiSape === k ? 'en cabine' : mise === k ? 'sur toi' : mesSapes()[k] ? 'à toi' : prixSape(k) + ' points'}</span><br><span class="dim">${P.d}<br>${effetSape(P)}</span></button>${essaiSape === k ? achat : ''}`).join('')}</div>
    <p class="dim">Le style se compte au retour, sur une chasse réussie. Il ne compte ni dans le récit ni dans la chasse du jour.</p>`;
}
function lieGaspard() {
  if (ongPerso !== 'gaspard' || onglet !== 'perso') return; on('sape_', () => { prendsSape(''); showChasse(); }); on('sapeRend', () => { essaiSape = null; showChasse(); }); on('sapePrend', () => { initAudio(); prendsSape(essaiSape); showChasse(); });
  for (const k in SAPES) on('sape_' + k, () => { initAudio(); if (mesSapes()[k]) prendsSape(k); else { essaiSape = k; snd('clic'); } showChasse(); });
}
const _show8 = showChasse; showChasse = function (o) { if (o && o !== 'perso' || ongPerso !== 'gaspard') essaiSape = null; return _show8(o); };
const _quitte8 = quitteChasse; quitteChasse = function () { essaiSape = null; return _quitte8(); };
const _demarre8 = demarreChasse; demarreChasse = function () { essaiSape = null; return _demarre8(); };

// ---- Ce que la tenue change dehors ----
const styleActif = () => !SIM && SAPES[SAVE.chasse.sape] && mesSapes()[SAVE.chasse.sape] ? SAPES[SAVE.chasse.sape] : null;
const _sentir8 = sentir; sentir = function (u) { const g = _sentir8(u), S = styleActif(); return S && u.b.vu === time ? g * S.vue : g; }; // la couleur ne joue que sur la vue, pas sur l'odeur
const _fin8 = finChasse;
finChasse = function (ok) {
  const S = styleActif(), prime = S && ok && horsRecit(CH.reg) && !CH.reg.jour ? Math.round(pointsChasse() * S.swag * 0.02) : 0; CH.bonus += prime; const r = _fin8(ok);
  if (prime > 0) { r.prime = (r.prime || 0) + prime; r.bilan = (r.bilan || '') + `<p class="bon">Style, « ${S.nom} » : +${prime} points.</p>`; } return r;
};

// ---- Le portant de Gaspard, à côté de lui ----
function portant() {
  const { M, part } = kit(), g = new THREE.Group(), ac = M(0x9a9aa2), T = [0x6a4c9c, 0xc4342e, 0xe8b838, 0x2f8f8a, 0x2a2c38, 0xff7a2e]; for (const s of [-1, 1]) { part(Box(0.05, 1.6, 0.05), ac, s * 0.8, 0.8, 0, g); part(Box(0.05, 0.05, 0.6), ac, s * 0.8, 0.04, 0, g); } part(Box(1.65, 0.05, 0.05), ac, 0, 1.6, 0, g);
  T.forEach((c, i) => { const x = -0.6 + i * 0.24; part(Box(0.02, 0.1, 0.02), ac, x, 1.55, 0, g); part(Box(0.11, 0.62, 0.44), M(c), x, 1.2, 0, g); for (const s of [-1, 1]) part(Box(0.1, 0.5, 0.12), M(nuance(c, 0.8)), x, 1.18, s * 0.27, g).rotation.x = s * 0.18; }); for (let i = 0; i < 4; i++) { part(Box(0.16, 0.1, 0.34), M([0xf4f4f0, 0xc4342e, 0xd8f24a, 0xf4f4f0][i]), -0.55 + i * 0.36, 0.1, 0.1, g); part(Box(0.18, 0.04, 0.38), M(0xffffff), -0.55 + i * 0.36, 0.03, 0.1, g); } return g;
}
const _recit8 = initRecit; initRecit = function () { const r = _recit8(), g = CH.gens.find(g => g.k === 'gaspard'); if (g) for (const [dx, dz, ry] of [[-1.7, -0.4, 0.35], [1.7, -0.4, -0.35], [0, -1.6, 0]]) { const x = g.x + dx, z = g.z + dz; if (inWaterAt(x, z) || nBlock[nav(x, z)] || CH.gens.some(o => o !== g && Math.hypot(o.x - x, o.z - z) < 1.4)) continue; const p = portant(); p.position.set(x, floorY(x, z), z); p.rotation.y = ry; scene.add(p); campObj.push(p); break; } return r; };
SAYNETES.push(
  [['gaspard', 'Damien, ton tablier, il est vintage ?'], ['damien', 'Il est sale.'], ['gaspard', 'C\'est pareil, mais plus cher.']],
  [['gaspard', 'Règle de base. Une tenue, c\'est une coupe stratigraphique : le plus récent se met au-dessus.'], ['guylain', 'Et mon slip ?'], ['gaspard', 'Le tien, c\'est le socle. Précambrien.']],
  [['paulin', 'Ma cape, tu la trouves comment ?'], ['gaspard', 'Courageuse.'], ['paulin', 'Merci !'], ['gaspard', 'Ce n\'était pas un compliment.']],
  [['guylain', 'Mon gilet vient de chez Trocmalin. Quatre euros. Bwarhh.'], ['gaspard', 'Je sais. Il me l\'a dit.'], ['guylain', 'Qui ?'], ['gaspard', 'Le gilet. Il a crié.']],
  [['jonah', 'Tu enlèves tes lunettes pour manger ?'], ['gaspard', 'Non.'], ['jonah', 'Alors tu ne verras pas ce que j\'ai mis dedans.']],
  [['gaspard', 'Lucas, ton blouson, rien à dire.'], ['lucas', '... Merci.'], ['gaspard', 'Tu vois ? Lui, il a compris. Il ne parle pas, il porte.']],
  [['pib', 'Gaspard, une tenue pour zouker ?'], ['gaspard', 'Ample en bas, serrée en haut.'], ['jonah', 'Et une tenue pour qu\'il arrête ?'], ['gaspard', 'Une armure.']],
  [['gaspard', 'Tatouage de raptor, casquette à l\'envers, short en jean. Tu es quoi, en fait ?'], ['guylain', 'Libre. Bwarhh.'], ['gaspard', 'Non, tu es une aire d\'autoroute.']],
  [['adrien', 'Tu as taché mon verre avec ta manche.'], ['gaspard', 'Tu as taché ma manche avec ton verre. Du daim, Adrien. Du DAIM.'], ['lucas', '... Il en reste dans le verre ?']],
);
