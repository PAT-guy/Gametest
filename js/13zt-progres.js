// ================= Progression : prix, primes de risque, cours du marché, rangs, travaux du camp =================
// Mesuré avec un chasseur automatique : une sortie réussie rapporte de 850 à 1 100 points. Avec les anciens prix, tout l'arsenal tombait en sept sorties.
const TARIFS = { arme: { p45: 1200, revolver: 1500, levier: 1900, arbalete: 2600, howdah: 3000, ar: 3400, magnum: 3600, ak: 4200, express: 5200 }, option: 2.3, apparence: 2, sape: 2, piste: 2, table: 1.5 };
{ const a50 = n => Math.round(n / 50) * 50, a5 = n => Math.round(n / 5) * 5;
  for (const k in TARIFS.arme) ARMES[k].prix = TARIFS.arme[k];
  for (const c of Object.values(ARMURERIE)) for (const o of Object.values(c.L)) if (o.prix) o.prix = a50(o.prix * TARIFS.option);
  for (const c of Object.values(APPARENCE)) for (const o of Object.values(c[1])) if (o[2]) o[2] = a50(o[2] * TARIFS.apparence);
  for (const o of Object.values(SAPES)) o.prix = a50(o.prix * TARIFS.sape); for (const o of Object.values(PISTES)) o.prix = a50(o.prix * TARIFS.piste);
  for (const L of [PLATS, VINS]) for (const o of Object.values(L)) o.prix = a5(o.prix * TARIFS.table); }

// ---- Le risque paie : sans cela, « Trois cornes » rapportait moins que quatre gallimimus ----
const PRIME_RISQUE = { Facile: 100, Tendu: 250, Dangereux: 450, Mortel: 1000 };
CH_DIFF.difficile.p = 1.6;

// ---- Le marché se lasse d'une espèce trop vendue, puis oublie ----
const cours = () => SAVE.chasse.cours || (SAVE.chasse.cours = {}), coursDe = t => clamp(1 - (cours()[t] || 0) * 0.04, 0.5, 1);
function lasseMarche(lot) { for (const g of lot) cours()[g.type] = Math.min(14, (cours()[g.type] || 0) + 1); }
function oublieCours() { const C = cours(); for (const t in C) { C[t] = Math.floor(C[t] * 0.6); if (!C[t]) delete C[t]; } }
const motCours = () => { const L = Object.keys(cours()).filter(t => coursDe(t) < 0.9).sort((a, b) => coursDe(a) - coursDe(b)).slice(0, 3); return L.length ? 'Le port en a trop mangé : ' + L.map(t => DEFS[t].label.toLowerCase() + ' à ' + Math.round(coursDe(t) * 100) + ' %').join(', ') + '. Varie ton gibier, les prix remontent à chaque sortie.' : 'Vendre toujours la même espèce fait baisser son prix.'; };

// ---- Rangs : ce que le port pense de toi, d'après tous les points gagnés en chasse ----
const RANGS = [['Bleu', 0, ['adrien', 'Tu as tes bottes à l\'envers. On va dire que c\'est un style.']], ['Pisteur', 1500, ['guylain', 'Tu reconnais une trace d\'une flaque. On m\'a donné un magasin pour moins que ça.']], ['Chasseur', 5000, ['damien', 'Je t\'ouvre l\'armoire du fond. Touche rien avec les dents. Slurp.']], ['Maître chasseur', 12000, ['jonah', 'Je te sers en premier, maintenant. C\'est aussi toi qui goûtes en premier.']], ['Légende du port', 30000, ['pib', 'On a donné ton nom à une cuvée. Elle est un peu agressive en fin de bouche.']]];
const RANG_ARME = { arbalete: 1, ar: 1, howdah: 1, magnum: 2, ak: 2, express: 3 };
function carriere() { // une sauvegarde d'avant les rangs est évaluée sur ce qu'elle possède déjà
  const S = SAVE.chasse; if (S.carriere === undefined) { const A = armu(); let n = A.pts; for (const k in A.a) if (k.startsWith('arme_') && ARMES[k.slice(5)]) n += ARMES[k.slice(5)].prix; else n += 500; S.carriere = Math.max(n, Object.values(S.rec || {}).reduce((a, b) => a + b, 0)); } return S.carriere;
}
const rang = (n = carriere()) => { let r = 0; RANGS.forEach((R, i) => { if (n >= R[1]) r = i; }); return r; };
const rangArme = k => RANG_ARME[k] || 0, verrouArme = k => !armeAMoi(k) && rang() < rangArme(k);
const blocRang = () => { const n = carriere(), r = rang(n), S = RANGS[r + 1]; return `<p><b class="or">${RANGS[r][0]}</b>, ${n} points de carrière.${S ? ` Encore ${S[1] - n} pour devenir ${S[0].toLowerCase()}.` : ''}</p>${S ? `<span class="jauge"><i style="width:${Math.round((n - RANGS[r][1]) / (S[1] - RANGS[r][1]) * 100)}%"></i></span>` : ''}`; };
const _acheteRang = acheteArme; acheteArme = function (k) { return verrouArme(k) ? false : _acheteRang(k); };

// ---- Les travaux du camp : chers, définitifs, et on les voit en arrivant ----
const TRAVAUX = {
  ratelier: { nom: 'Râtelier de Damien', prix: 1800, effet: 'Un quart de munitions en plus dans le sac.', mot: ['damien', 'Du chêne, des clous, et ce que je bave ça fait le vernis.'], ou: [-1.4, 10.1, 0], f: P => { P(Box(2.2, 0.1, 0.5), BOIS, 0, 0.35, 0); for (const s of [-1, 1]) P(Box(0.1, 1.5, 0.5), BOIS2, s * 1.05, 0.75, 0); P(Box(2.2, 0.1, 0.12), BOIS2, 0, 1.25, 0); for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.32; P(Box(0.06, 0.95, 0.06), i % 2 ? NOIR : FER, x, 1.05, 0.05, -0.12); P(Box(0.08, 0.42, 0.09), i % 3 ? CORDE : BOIS, x, 0.6, 0.12, -0.12); } caisseBois(P, 0, 0, 0, 1.2, 0.3, 0.4); }, r: 1 },
  sechoir: { nom: 'Séchoir à peaux', prix: 2400, effet: 'Le sac contient huit pièces au lieu de six.', mot: ['jonah', 'Ça sent fort. Mets-toi contre le vent, ou marie-toi.'], ou: [-9.2, 6.6, 1.2], f: P => { for (const s of [-1, 1]) for (const q of [-1, 1]) P(cyl(0.06, 2.5, 6), BOIS2, s * 1.4, 1.2, q * 0.35, -q * 0.28); for (const y of [2.2, 1.5]) P(cyl(0.05, 3, 6), BOIS2, 0, y, 0, 0, 0, 1.57); [0xc98a7a, 0xb4835f, 0x8f7d52].forEach((c, i) => { P(Box(0.72, 1.15, 0.04), c, -0.9 + i * 0.9, 1.55, 0.05, 0.06); P(Box(0.4, 0.3, 0.04), nuance(c, 0.85), -0.9 + i * 0.9, 0.9, 0.08, 0.06); }); }, r: 1.2 },
  infirmerie: { nom: 'Infirmerie de PIB', prix: 2200, effet: 'Un bandage de plus, trois au lieu de deux.', mot: ['pib', 'On désinfecte au brut. Pour toi, au demi-sec.'], ou: [4.4, 9.6, 3.4], f: P => { P(Box(2.4, 0.08, 1.7), 0xf4f4f0, -0.55, 1.95, 0, 0, 0, 0.62); P(Box(2.4, 0.08, 1.7), 0xf4e8c1, 0.98, 1.95, 0, 0, 0, -0.62); P(Box(0.5, 0.14, 0.03), 0xc4342e, 0.2, 1.75, 0.88); P(Box(0.14, 0.5, 0.03), 0xc4342e, 0.2, 1.75, 0.88); for (const s of [-1, 1]) for (const q of [-0.75, 0.75]) P(cyl(0.05, 1.5, 6), BOIS2, 0.2 + s * 1.2, 0.7, q); P(Box(1.8, 0.16, 0.7), 0xf4f4f0, 0.2, 0.5, -0.2); P(Box(0.4, 0.12, 0.6), 0x8cc5d6, -0.5, 0.62, -0.2); }, r: 1.4 },
  froid: { nom: 'Chambre froide', prix: 3200, effet: 'Tout ton gibier se vend 15 % plus cher.', mot: ['adrien', 'Quatre degrés. Le blanc y est très bien aussi.'], ou: [9.4, 6.4, -1.9], f: P => { P(Box(1.9, 1.7, 1.5), 0xb2b2b8, 0, 0.9, 0); P(Box(2.1, 0.12, 1.7), 0x84848e, 0, 1.8, 0); P(Box(0.8, 1.3, 0.05), 0xf4f4f0, 0, 0.8, 0.77); P(Box(0.06, 0.3, 0.06), NOIR, 0.3, 0.85, 0.82); P(Box(0.5, 0.35, 0.4), 0x4a4a52, 0.5, 2.03, 0); for (let i = 0; i < 4; i++) P(Box(0.4, 0.02, 0.02), 0xc8c8cc, 0.5, 1.92 + i * 0.07, 0.21); }, r: 1.3 },
  mirador: { nom: 'Mirador', prix: 3000, effet: 'Au départ, les animaux apparaissent une minute sur ta carte.', mot: ['paulin', 'D\'en haut, je vois tout. Même Jonah, avec mes bottes.'], ou: [10.4, -10, 0.5], f: P => { for (const s of [-1, 1]) for (const q of [-1, 1]) P(cyl(0.09, 5, 6), BOIS2, s * 0.8, 2.5, q * 0.8); for (const y of [1.2, 2.6]) for (const q of [-0.8, 0.8]) { P(Box(1.9, 0.06, 0.06), BOIS2, 0, y, q, 0, 0, 0.5); P(Box(1.9, 0.06, 0.06), BOIS2, 0, y, q, 0, 0, -0.5); } P(Box(2.1, 0.1, 2.1), BOIS, 0, 4, 0); for (const s of [-1, 1]) { P(Box(2.1, 0.08, 0.06), BOIS2, 0, 4.7, s); P(Box(0.06, 0.08, 2.1), BOIS2, s, 4.7, 0); } P(new THREE.ConeGeometry(1.9, 0.9, 4), 0x5d3b2a, 0, 5.8, 0, 0, 0.785); for (let i = 0; i < 9; i++) P(Box(0.5, 0.05, 0.05), CORDE, 0, 0.3 + i * 0.42, 0.95); }, r: 1.3 },
  garage: { nom: 'Garage de Lucas', prix: 3600, effet: 'Les courses à moto ne te coûtent plus que 10 % du gibier.', mot: ['lucas', '... Ça protège de la pluie. Et des questions.'], ou: [-10, -10.2, 0.6], f: P => { for (const s of [-1, 1]) for (const q of [-1, 1]) P(cyl(0.07, 2.3, 6), BOIS2, s * 1.4, 1.1, q * 1); P(Box(3.2, 0.08, 2.5), 0x6e6e78, 0, 2.35, 0, 0.12); for (let i = 0; i < 7; i++) P(Box(0.06, 0.05, 2.5), 0x84848e, -1.4 + i * 0.47, 2.41, 0, 0.12); for (const x of [-0.8, -0.35]) P(new THREE.TorusGeometry(0.3, 0.1, 6, 10), NOIR, x, 0.32, 0.4, 0, 0.3); P(Box(1.1, 0.7, 0.5), 0x8e2c25, 0.7, 0.35, -0.6); for (let i = 0; i < 3; i++) P(Box(1.0, 0.03, 0.02), 0xc8c8cc, 0.7, 0.16 + i * 0.2, -0.34); tonneau(P, -1, -0.6); }, r: 1.6 },
};
const travaux = () => SAVE.chasse.travaux || (SAVE.chasse.travaux = {}), fait = k => !SIM && !!travaux()[k], nSoins = () => fait('infirmerie') ? 3 : 2;
function acheteTravaux(k) { const S = armu(), T = TRAVAUX[k]; if (!T || travaux()[k] || S.pts < T.prix) return false; S.pts -= T.prix; travaux()[k] = 1; save(); snd('enclume'); cleSalon = ''; return true; }
let motTravaux = null;
const blocTravaux = () => { const n = Object.keys(TRAVAUX).filter(k => travaux()[k]).length; if (!ouvertAu('travaux')) return blocRang(); return `${blocRang()}${pli(`Travaux du camp : ${n} sur ${Object.keys(TRAVAUX).length}`, `<p class="dim">Payés une fois, gardés pour toujours. Tu les verras en arrivant au camp.</p><div class="reponses">${Object.entries(TRAVAUX).map(([k, T]) => `<button class="pxb${travaux()[k] ? ' on' : ''}" id="tra_${k}"${travaux()[k] || armu().pts < T.prix ? ' disabled' : ''}><b>${T.nom}</b> <span class="${travaux()[k] ? 'bon' : 'or'}">${travaux()[k] ? 'construit' : T.prix + ' points'}</span><br><span class="dim">${T.effet}</span></button>`).join('')}</div>${motTravaux ? dialogue([motTravaux]) : ''}`, true)}`; };
const _campTravaux = ongletCamp; ongletCamp = function () { return blocTravaux() + _campTravaux(); };
const _lieTravaux = lieCamp; lieCamp = function () { _lieTravaux(); for (const k in TRAVAUX) on('tra_' + k, () => { if (acheteTravaux(k)) motTravaux = TRAVAUX[k].mot; showChasse(); }); };
const _poseTravaux = poseCamp; poseCamp = function () {
  const r = _poseTravaux(); if (!CH || !CH.solides) return r;
  for (const k in TRAVAUX) if (fait(k)) { const T = TRAVAUX[k], [x, z] = lieuCamp(T.ou[0], T.ou[1]); if (inWaterAt(x, z) || nBlock[nav(x, z)] || Math.abs(x) > MAP - 3 || Math.abs(z) > MAP - 3) continue; const P = atelier(); T.f(P); P.fini(x, z, angleCamp(T.ou[2])); CH.solides.push({ x, z, r: T.r }); }
  return r;
};

// ---- Ce que cela change pendant et après la sortie ----
const _lanceProgres = lanceChasse; lanceChasse = function (reg) {
  SAC_GIBIER = fait('sechoir') ? 8 : 6; PART_COURRIER = !SIM && recit().motoG > 0 ? 1 : fait('garage') ? 0.9 : 0.75; const r = _lanceProgres(reg); CH.soins = nSoins();
  if (fait('ratelier')) for (const a of CH.armes) { a.A = Object.assign({}, a.A, { res: Math.ceil(a.A.res * 1.25) }); a.res = a.A.res; if (a === CH.armes[CH.slot]) { CH.A = a.A; CH.res = a.res; } }
  if (fait('mirador')) CH.reperT = 60; return r;
};
const _finProgres = finChasse; finChasse = function (ok) {
  const prime = !SIM && ok && CH.rempli && !CH.reg.jour && CH.reg.contrat !== 'apprendre' ? PRIME_RISQUE[CH.C.risque] || 0 : 0; if (prime) CH.bonus += prime; const avant = SIM ? 0 : rang(), r = _finProgres(ok); if (SIM) return r;
  SAVE.chasse.carriere = carriere() + Math.max(0, r.pts); oublieCours(); const apres = rang(); if (prime) r.bilan = (r.bilan || '') + `<p>Prime de risque : <b>${prime}</b></p>`;
  if (apres > avant) { const R = RANGS[apres], L = Object.keys(RANG_ARME).filter(k => RANG_ARME[k] === apres); r.bilan = (r.bilan || '') + `<p class="bon">Nouveau rang : ${R[0]}.${L.length ? ' Damien peut maintenant te vendre : ' + L.map(k => ARMES[k].nom.toLowerCase()).join(', ') + '.' : ''}</p>${dialogue([R[2]])}`; } save(); return r;
};
