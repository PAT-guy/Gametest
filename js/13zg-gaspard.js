// ================= Gaspard, fripier : des tenues complètes pour le chasseur =================
TENUES.gaspard = { t: '', f: null }; // habillé dans 13zh-allures.js

// ---- Le catalogue. swag : étoiles ; vue : ce que la tenue change à la distance où les bêtes te repèrent ----
const SAPES = {
  dimanche: { nom: 'Survêt du dimanche', prix: 80, swag: 1, vue: 1, d: 'Jogging marine à bande claire, casquette, baskets. Bon pour le marché comme pour la savane.', mot: 'On commence doucement. Tu ressembles à quelqu\'un qui attend son frère devant la gare.',
    look: { hatK: 'casquette', hat: 0xf4e8c1, vest: 0x2f4a78, shirt: 0x2f4a78, pants: 0x2f4a78, bande: 0xf4e8c1, baskets: 0xf4f4f0, long: true }, f(X) { const c = 0x2f4a78; X.H.sweat(X, c); X.nappe(X.T, 0.92, 1.47, -0.022, 0.022, 0.034, 0xf4e8c1, { N: 4, H: 30, bord: 0 }); for (const s of [-1, 1]) X.nappe(X.T, 1.3, 1.325, y => s > 0 ? 0.1 : -1.3, y => s > 0 ? 1.3 : -0.1, 0.034, 0xf4e8c1, { N: 14, H: 3, bord: 0 }); } },
  quartier: { nom: 'Capuche de quartier', prix: 130, swag: 2, vue: 0.95, d: 'Sweat noir à capuche, lunettes de soleil. Sombre, donc un peu plus discret dans le bois.', mot: 'Le noir, ça va avec tout. Même avec tes résultats.',
    look: { hatK: 'aucun', vest: 0x2a2c38, shirt: 0x2a2c38, pants: 0x4a4d5c, baskets: 0xc4452e, long: true }, f(X) { const c = 0x34374a; X.H.sweat(X, c, { capuche: true, poche: true }); const q = X.T(0, 1.24, 0.038); X.H.ammonite(X, 0xf4e8c1, 0, 1.235, q[2], 0.045); lunettes(X, X.h, { verre: 0x1c1e2a, monture: 0x15161f, forme: 'carre', opaque: true }); } },
  banane: { nom: 'Bob et banane', prix: 170, swag: 2, vue: 1.1, d: 'Bob orange, chemise à fleurs, sacoche en travers. La tenue du camping, assumée.', mot: 'La banane en travers. Pas à la taille. On n\'est pas des touristes, on est des légendes.',
    look: { hatK: 'bob', hat: 0xe07a3a, ruban: 0xf4e8c1, vest: 0x2f8f8a, shirt: 0x2f8f8a, pants: 0xead09a, baskets: 0xf2c14e }, f(X) { const T = [0xf26d8b, 0xf2c14e, 0xf4e8c1]; X.H.chemise(X, 0x2f8f8a, { bas: 0.88, ouverte: 0.12, motif: (k, u, a, y) => { const i = Math.floor(y * 34), j = Math.floor(a * 6 + (i % 2) * 0.5), g = grain(i, j); return g < 0.4 ? T[(i + j + 40) % 3] : 0x2f8f8a; } }); X.H.col(X, 0x2f8f8a); lunettes(X, X.h, { verre: 0x7a3b1e, monture: 0xf4e8c1, forme: 'carre', opaque: true }); X.tube([[-2.45, 1.43], [-1.2, 1.475], [-0.55, 1.36], [0.1, 1.22], [0.8, 1.1], [1.6, 1.04]].map(([a, y]) => [...X.T(a, y, 0.016), 0.014, 0.003]), 0x23262f, { N: 7 }); const q = X.T(0.05, 1.23, 0.045); X.coffre(0.2, 0.095, 0.065, 0x23262f, q[0], q[1], q[2], X.b, 0, 0, -0.62); X.bloc(0.16, 0.008, 0.006, 0xf2c14e, q[0], q[1] + 0.012, q[2] + 0.034, X.b, 0, 0, -0.62); } },
  terrain: { nom: 'Géologue de soirée', prix: 240, swag: 3, vue: 1.25, d: 'Gilet de chantier fluo sur sweat gris, casque, ammonite dorée au cou. Visible depuis la mine d\'à côté.', mot: 'Le fluo, ça trompe un chevreuil, il voit mal l\'orange. Un dinosaure devait voir les couleurs mieux que toi, comme un oiseau. Tu es prévenu, et tu es beau.',
    look: { hatK: 'casque', hat: 0xf4f4f0, vest: 0xff7a2e, shirt: 0x8a8d98, pants: 0x3b3b52, bande: 0xd8f24a, baskets: 0xd8f24a, long: false }, f(X) { X.H.sweat(X, 0x8a8d98); X.H.gilet(X, 0xff7a2e, { bas: 0.93, v: 0.09, ep: 0.043, poches: false }); for (const y of [1.0, 1.16]) X.nappe(X.T, y, y + 0.05, 0.12, 2 * PI - 0.12, 0.05, 0xf4f4f0, { N: 50, H: 3 }); for (const s of [-1, 1]) X.tube([[s * 0.62, 1.2], [s * 0.66, 1.34], [s * 0.85, 1.455]].map(([a, y]) => [...X.T(a, y, 0.05), 0.022, 0.003]), 0xf4f4f0, { N: 7 }); X.H.chaine(X, 0xf2c14e, { pend: 'ammonite', y: 1.32 }); } },
  camo: { nom: 'Camouflage hors de prix', prix: 320, swag: 3, vue: 0.82, d: 'Ensemble camouflage coupé sur mesure. Le seul article du catalogue qui aide vraiment à chasser.', mot: 'C\'est fait pour ne pas être vu et ça coûte trois cent vingt points. C\'est de l\'art contemporain.',
    look: { hatK: 'bob', hat: 0x5a6a3a, ruban: 0x3e4a28, vest: 0x5a6a3a, shirt: 0x5a6a3a, pants: 0x4c5a32, baskets: 0x3b3b2a, long: true }, f(X) { const T = [0x3e4a28, 0x6a4a34, 0x8f8d5a, 0x5a6a3a], m = (a, y) => T[Math.floor((Math.sin(a * 3.1 + Math.sin(y * 19) * 1.3) + Math.sin(y * 27 + Math.cos(a * 2.3) * 2) + 2) * 0.999) % 4]; X.H.sweat(X, 0x5a6a3a, { capuche: true, motif: (k, u, a, y) => m(a, y) }); } },
  doudoune: { nom: 'Doudoune bonhomme', prix: 420, swag: 4, vue: 1.3, d: 'Doudoune rouge brillante, bonnet, lunettes. Il fait trente degrés. Aucun rapport.', mot: 'Trente degrés à l\'ombre et tu gardes la doudoune. Ça, c\'est un homme qui a des principes.',
    look: { hatK: 'bonnet', hat: 0x2c2e3a, ample: 3.4, vest: 0xc4342e, shirt: 0xc4342e, pants: 0x1f2028, bande: 0xc4342e, baskets: 0xf4f4f0, long: true }, f(X) { const c = 0xb8322c; X.H.sweat(X, c, { gonfle: 0.034, bas: 0.93, ep: 0.022, motif: (k, u, a, y) => Math.abs(Math.sin((y - 0.93) * PI / 0.082)) < 0.16 ? ton(c, 0.72) : Math.abs(a) < 0.035 ? 0x23262f : c }); X.tube([[0, 1.565, -0.008, 0.075, 0.08], [0, 1.545, -0.008, 0.09, 0.095], [0, 1.51, -0.008, 0.098, 0.1], [0, 1.47, -0.008, 0.1, 0.09]], ton(c, 0.88), { N: 26, sub: 4 }); lunettes(X, X.h, { verre: 0x2f4a78, monture: 0x23262f, forme: 'carre', opaque: true }); X.H.chaine(X, 0xc8c8cc, { r: 0.0062, y: 1.3 }); } },
  lingot: { nom: 'Total look lingot', prix: 700, swag: 5, vue: 1.5, d: 'Survêtement doré, deux chaînes, baskets dorées. Un satellite te suit.', mot: 'Voilà. Je n\'ai plus rien à t\'apprendre. Va, et brille. Surtout, reste loin des ptérosaures.',
    look: { hatK: 'casquette', hat: 0xd8a62e, vest: 0xe8b838, shirt: 0xe8b838, pants: 0xd8a62e, bande: 0xfff0b0, baskets: 0xf2c14e, long: true }, f(X) { const c = 0xe0ac38; X.H.sweat(X, c, { motif: (k, u, a, y) => { const p = Math.sin(y * 30 + Math.sin(a * 3) * 1.4); return p > 0.86 ? 0xffe9a0 : p < -0.9 ? 0xb8832a : c; } }); X.nappe(X.T, 0.92, 1.47, -0.018, 0.018, 0.035, 0xfff0b0, { N: 4, H: 30, bord: 0 }); X.H.chaine(X, 0xfff0b0, { r: 0.0068, pend: 'ammonite', y: 1.27 }); X.H.chaine(X, 0xc8c8cc, { r: 0.0052, y: 1.37 }); lunettes(X, X.h, { verre: 0x3b2a1a, monture: 0xf2c14e, forme: 'carre', opaque: true }); } },
};
const mesSapes = () => SAVE.chasse.sapes || (SAVE.chasse.sapes = {}), prixSape = k => Math.round(SAPES[k].prix * (quete('gaspard') ? 0.7 : 1));
let essaiSape = null; // une tenue passée en cabine : on la voit sur soi, on ne part pas avec
const tenueMise = () => { const k = essaiSape || SAVE.chasse.sape; return SAPES[k] && (essaiSape || mesSapes()[k]) ? k : ''; };
function avecTenue(f) { const k = tenueMise(); if (!k) return f(); const vrai = LOOK, S = SAPES[k]; LOOK = Object.assign({}, vrai, { bande: 0, baskets: 0, long: false, ample: 1.7 }, S.look, { plus: S.f, habit: 'nu' }); try { return f(); } finally { LOOK = vrai; } }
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
