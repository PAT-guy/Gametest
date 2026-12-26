// ================= Gaspard, fripier : des tenues complètes pour le chasseur =================
TENUES.gaspard = { t: '', f: null }; // habillé dans 13zh-allures.js

// ---- Le catalogue. swag : étoiles ; vue : ce que la tenue change à la distance où les bêtes te repèrent ----
const SAPES = {
  dimanche: { nom: "Sunday tracksuit", prix: 80, swag: 1, vue: 1, d: "Navy tracksuit with a light stripe, cap, trainers. Good for the market and the savannah.", mot: "Let's start gently. You look like someone waiting for their brother outside the station.",
    look: { hatK: 'casquette', hat: 0xf4e8c1, vest: 0x2f4a78, shirt: 0x2f4a78, pants: 0x2f4a78, bande: 0xf4e8c1, baskets: 0xf4f4f0, long: true }, f(X) { const c = 0x2f4a78; X.H.sweat(X, c); X.nappe(X.T, 0.92, 1.47, -0.022, 0.022, 0.034, 0xf4e8c1, { N: 4, H: 30, bord: 0 }); for (const s of [-1, 1]) X.nappe(X.T, 1.3, 1.325, y => s > 0 ? 0.1 : -1.3, y => s > 0 ? 1.3 : -0.1, 0.034, 0xf4e8c1, { N: 14, H: 3, bord: 0 }); } },
  quartier: { nom: "Neighbourhood hoodie", prix: 130, swag: 2, vue: 0.95, d: "Black hoodie, sunglasses. Dark, so a little more discreet in the woods.", mot: "Black goes with everything. Even with your results.",
    look: { hatK: 'aucun', vest: 0x2a2c38, shirt: 0x2a2c38, pants: 0x4a4d5c, baskets: 0xc4452e, long: true }, f(X) { const c = 0x34374a; X.H.sweat(X, c, { capuche: true, poche: true }); const q = X.T(0, 1.24, 0.038); X.H.ammonite(X, 0xf4e8c1, 0, 1.235, q[2], 0.045); lunettes(X, X.h, { verre: 0x1c1e2a, monture: 0x15161f, forme: 'carre', opaque: true }); } },
  banane: { nom: "Bucket hat and bumbag", prix: 170, swag: 2, vue: 1.1, d: "Orange bucket hat, flowery shirt, bag across the chest. The campsite outfit, and proud of it.", mot: "Bumbag across the chest. Not the waist. We're not tourists, we're legends.",
    look: { hatK: 'bob', hat: 0xe07a3a, ruban: 0xf4e8c1, vest: 0x2f8f8a, shirt: 0x2f8f8a, pants: 0xead09a, baskets: 0xf2c14e }, f(X) { const T = [0xf26d8b, 0xf2c14e, 0xf4e8c1]; X.H.chemise(X, 0x2f8f8a, { bas: 0.88, ouverte: 0.12, motif: (k, u, a, y) => { const i = Math.floor(y * 34), j = Math.floor(a * 6 + (i % 2) * 0.5), g = grain(i, j); return g < 0.4 ? T[(i + j + 40) % 3] : 0x2f8f8a; } }); X.H.col(X, 0x2f8f8a); lunettes(X, X.h, { verre: 0x7a3b1e, monture: 0xf4e8c1, forme: 'carre', opaque: true }); X.tube([[-2.45, 1.43], [-1.2, 1.475], [-0.55, 1.36], [0.1, 1.22], [0.8, 1.1], [1.6, 1.04]].map(([a, y]) => [...X.T(a, y, 0.016), 0.014, 0.003]), 0x23262f, { N: 7 }); const q = X.T(0.05, 1.23, 0.045); X.coffre(0.2, 0.095, 0.065, 0x23262f, q[0], q[1], q[2], X.b, 0, 0, -0.62); X.bloc(0.16, 0.008, 0.006, 0xf2c14e, q[0], q[1] + 0.012, q[2] + 0.034, X.b, 0, 0, -0.62); } },
  terrain: { nom: "Evening geologist", prix: 240, swag: 3, vue: 1.25, d: "Hi-vis vest over a grey sweatshirt, helmet, gold ammonite round the neck. Visible from the next mine.", mot: "Hi-vis fools a deer, it sees orange badly. A dinosaur probably saw colours better than you, like a bird. You've been warned, and you look great.",
    look: { hatK: 'casque', hat: 0xf4f4f0, vest: 0xff7a2e, shirt: 0x8a8d98, pants: 0x3b3b52, bande: 0xd8f24a, baskets: 0xd8f24a, long: false }, f(X) { X.H.sweat(X, 0x8a8d98); X.H.gilet(X, 0xff7a2e, { bas: 0.93, v: 0.09, ep: 0.043, poches: false }); for (const y of [1.0, 1.16]) X.nappe(X.T, y, y + 0.05, 0.12, 2 * PI - 0.12, 0.05, 0xf4f4f0, { N: 50, H: 3 }); for (const s of [-1, 1]) X.tube([[s * 0.62, 1.2], [s * 0.66, 1.34], [s * 0.85, 1.455]].map(([a, y]) => [...X.T(a, y, 0.05), 0.022, 0.003]), 0xf4f4f0, { N: 7 }); X.H.chaine(X, 0xf2c14e, { pend: 'ammonite', y: 1.32 }); } },
  camo: { nom: "Overpriced camouflage", prix: 320, swag: 3, vue: 0.82, d: "Tailored camouflage suit. The only item in the catalogue that actually helps you hunt.", mot: "It's made not to be seen and it costs three hundred and twenty points. It's contemporary art.",
    look: { hatK: 'bob', hat: 0x5a6a3a, ruban: 0x3e4a28, vest: 0x5a6a3a, shirt: 0x5a6a3a, pants: 0x4c5a32, baskets: 0x3b3b2a, long: true }, f(X) { const T = [0x3e4a28, 0x6a4a34, 0x8f8d5a, 0x5a6a3a], m = (a, y) => T[Math.floor((Math.sin(a * 3.1 + Math.sin(y * 19) * 1.3) + Math.sin(y * 27 + Math.cos(a * 2.3) * 2) + 2) * 0.999) % 4]; X.H.sweat(X, 0x5a6a3a, { capuche: true, motif: (k, u, a, y) => m(a, y) }); } },
  doudoune: { nom: "Snowman puffer", prix: 420, swag: 4, vue: 1.3, d: "Shiny red puffer jacket, beanie, glasses. It's thirty degrees. Unrelated.", mot: "Thirty degrees in the shade and you keep the puffer on. Now that's a person with principles.",
    look: { hatK: 'bonnet', hat: 0x2c2e3a, ample: 3.4, vest: 0xc4342e, shirt: 0xc4342e, pants: 0x1f2028, bande: 0xc4342e, baskets: 0xf4f4f0, long: true }, f(X) { const c = 0xb8322c; X.H.sweat(X, c, { gonfle: 0.034, bas: 0.93, ep: 0.022, motif: (k, u, a, y) => Math.abs(Math.sin((y - 0.93) * PI / 0.082)) < 0.16 ? ton(c, 0.72) : Math.abs(a) < 0.035 ? 0x23262f : c }); X.tube([[0, 1.565, -0.008, 0.075, 0.08], [0, 1.545, -0.008, 0.09, 0.095], [0, 1.51, -0.008, 0.098, 0.1], [0, 1.47, -0.008, 0.1, 0.09]], ton(c, 0.88), { N: 26, sub: 4 }); lunettes(X, X.h, { verre: 0x2f4a78, monture: 0x23262f, forme: 'carre', opaque: true }); X.H.chaine(X, 0xc8c8cc, { r: 0.0062, y: 1.3 }); } },
  lingot: { nom: "Full gold bar look", prix: 700, swag: 5, vue: 1.5, d: "Golden tracksuit, two chains, golden trainers. A satellite is following you.", mot: "There. I have nothing left to teach you. Go, and shine. And stay away from pterosaurs.",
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
const etoiles = n => '<span class="or" aria-label="' + n + " out of 5\">" + '★'.repeat(n) + '</span><span class="dim">' + '☆'.repeat(5 - n) + '</span>';
const effetSape = S => `+${S.swag * 2}% points, ${S.vue > 1 ? "spotted " + Math.round((S.vue - 1) * 100) + "% faster" : S.vue < 1 ? "spotted " + Math.round((1 - S.vue) * 100) + "% slower" : "no effect on your stealth"}`;
function blocGaspard() {
  const S = armu(), mise = SAVE.chasse.sape || '', vu = tenueMise(), T = SAPES[vu], n = Object.keys(mesSapes()).length;
  const achat = essaiSape && T ? `<div class="rang"><button class="pxb go" id="sapePrend"${S.pts < prixSape(vu) ? ' disabled' : ''}>Buy, ${prixSape(vu)} points</button><button class="pxb" id="sapeRend">Take off</button></div>${S.pts < prixSape(vu) ? "<p class=\"mal\">You're missing " + (prixSape(vu) - S.pts) + ' points.</p>' : ''}` : '';
  return `<p class="solde"><b class="or">${S.pts} points</b> in your pocket. ${n ? n + ' outfit' + (n !== 1 ? 's' : '') + " in your trunk." : ''}</p>
    ${dialogue([['gaspard', T ? T.mot : "Try it on, it's free. Looking is free too, but you look like someone who wears hiking socks."]])}
    <div class="reponses"><button class="pxb${vu ? '' : ' on'}" id="sape_"><b>Your own clothes</b> <span class="dim">no style, no effect</span></button>${Object.entries(SAPES).map(([k, P]) => `<button class="pxb${vu === k ? ' on' : ''}" id="sape_${k}" aria-pressed="${vu === k}"><b>${P.nom}</b> ${etoiles(P.swag)} <span class="${mesSapes()[k] ? 'bon' : 'or'}">${essaiSape === k ? "trying on" : mise === k ? "equipped" : mesSapes()[k] ? "yours" : prixSape(k) + ' points'}</span><br><span class="dim">${P.d}<br>${effetSape(P)}</span></button>${essaiSape === k ? achat : ''}`).join('')}</div>
    <p class="dim">Style counts when you return from a successful hunt. It doesn't count in the story or the daily hunt.</p>`;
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
  if (prime > 0) { r.prime = (r.prime || 0) + prime; r.bilan = (r.bilan || '') + `<p class="bon">Style, "${S.nom}": +${prime} points.</p>`; } return r;
};

SAYNETES.push(
  [['gaspard', "Damien, your apron, is it vintage?"], ['damien', "It's dirty."], ['gaspard', "Same thing, but more expensive."]],
  [['gaspard', "Basic rule. An outfit is a stratigraphic section: the most recent goes on top."], ['guylain', "What about my underpants?"], ['gaspard', "Yours are the basement. Precambrian."]],
  [['paulin', "What do you think of my cape?"], ['gaspard', "Brave."], ['paulin', "Thanks!"], ['gaspard', "It wasn't a compliment."]],
  [['guylain', "My waistcoat is from Trocmalin. Four euros. Bwarhh."], ['gaspard', "I know. It told me."], ['guylain', "Who did?"], ['gaspard', "The waistcoat. It screamed."]],
  [['jonah', "Do you take your sunglasses off to eat?"], ['gaspard', "No."], ['jonah', "Then you won't see what I put in it."]],
  [['gaspard', "Lucas, your jacket, no notes."], ['lucas', "... Thanks."], ['gaspard', "See? He gets it. He doesn't talk, he wears."]],
  [['pib', "Gaspard, an outfit for zouk?"], ['gaspard', "Loose at the bottom, tight on top."], ['jonah', "And an outfit to make him stop?"], ['gaspard', "Armour."]],
  [['gaspard', "Raptor tattoo, backwards cap, denim shorts. What are you, actually?"], ['guylain', "Free. Bwarhh."], ['gaspard', "No, you're a motorway service station."]],
  [['adrien', "You stained my glass with your sleeve."], ['gaspard', "You stained my sleeve with your glass. Suede, Adrien. SUEDE."], ['lucas', "... Is there any left in the glass?"]],
);
