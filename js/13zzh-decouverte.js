// ================= Découverte : le port s'ouvre sortie après sortie, et les territoires s'achètent =================
OPT.tout = !!OPT.tout;
const SEUIL = { armes: 1, gibier: 1, trophees: 1, photo: 1, radio: 1, appeau: 1, chasse: 2, camp: 2, meute: 2, territoires: 3, geode: 3, accessoires: 3, gaspard: 3, piege: 3, appat: 3, defis: 4, cornes: 4, expedition: 4, roi: 4, travaux: 5, ile: 5, crete: 5, tricorne: 5, machoire: 5, siege: 5 };
const niveauPort = () => SAVE.chasse.n || 0;
function ouvertAu(k) { return !!OPT.tout || !(k in SEUIL) || niveauPort() >= SEUIL[k] || k === 'geode' && geode().sac.length > 0 || k === 'gibier' && gibier().length > 0; }
const NOUVEAU = [null,
  ['L\'armurerie de Damien, la vente du gibier et ton carnet. En chasse, l\'appeau, la photo et la radio.', ['damien', 'Tu es revenu avec tes deux jambes. Du coup, je peux te vendre des choses. Slurp. Les autres, je leur vendais au poids.'], ['armes', 'gibier', 'trophees']],
  ['La chasse libre, la table et la cave.', ['jonah', 'Deux fois que tu rentres. Je vais finir par retenir ton prénom. Viens manger. Ne demande pas quoi, demande combien.'], ['chasse', 'camp']],
  ['Les territoires de Lucas, la Géode de Paulin, les réglages d\'armes, les tenues de Gaspard, les pièges et les appâts.', ['lucas', '... Je peux t\'emmener plus loin. C\'est payant. Le retour est compris, si tu reviens.'], ['geode']],
  ['Les contrats dangereux, l\'expédition, les objectifs, les contraintes et la chasse du jour.', ['vauquelin', 'Le dossier de ton prédécesseur est clos. Le tien est ouvert. Il est encore mince, fais un effort.'], ['chasse']],
  ['Les travaux du camp, les chasses au trophée, le siège du camp et la carte de l\'île.', ['adrien', 'Tu es officiellement le plus ancien. L\'autre, on a bu à sa santé hier, un peu tard. Viens, on a des travaux à te faire payer.'], ['camp', 'ile']],
];
const prochainOuvert = () => !OPT.tout && NOUVEAU[niveauPort() + 1];
finChasse = (de => function (ok) {
  const av = niveauPort(), r = de(ok); if (SIM || OPT.tout) return r; const N = niveauPort() > av && NOUVEAU[niveauPort()]; if (!N) return r;
  const V = SAVE.chasse.neuf || (SAVE.chasse.neuf = {}); for (const k of N[2]) V[k] = 1; r.bilan = (r.bilan || '') + `<div class="ouvre"><b class="or">${CH.h.alive ? 'Le port t\'ouvre' : 'Ton remplaçant hérite de l\'accès suivant'}</b><p>${N[0]}</p>${ok ? dialogue([N[1]]) : ''}</div>`; save(); return r;
})(finChasse);

// ---- Les territoires : la Vallée est à tout le monde, les autres se paient une fois à Lucas ----
const PASSAGES = {
  meandres: { prix: 900, prime: 60, mot: '... Deux ponts. Un seul tient. Je ne sais plus lequel.' },
  marais: { prix: 1400, prime: 100, mot: '... On ne voit pas le fond. Le fond te voit.' },
  badlands: { prix: 2000, prime: 160, mot: '... Pas d\'arbre, pas d\'ombre. Les os au bord de la piste, c\'est des clients.' },
  canyon: { prix: 2600, prime: 220, mot: '... L\'écho répète tout. Le dernier qui a crié, on l\'entend encore.' },
  cote: { prix: 3200, prime: 290, mot: '... Belle vue. Ne te baigne pas. Il y a quelqu\'un.' },
  volcan: { prix: 4200, prime: 380, mot: '... Je te dépose loin. La moto a peur. Moi aussi.' },
};
function mesCartes() { // une sauvegarde d'avant garde les territoires où elle a déjà chassé librement
  const S = SAVE.chasse; if (!S.cartes) { S.cartes = { vallee: 1 }; for (const c in S.pression || {}) if (MAPS[c]) S.cartes[c] = 1; } return S.cartes;
}
function carteAMoi(k) { return !PASSAGES[k] || !!mesCartes()[k]; }
const carteVue = k => CHAPITRES.some((c, i) => c.carte === k && i < recit().chap), prixCarte = k => Math.round(PASSAGES[k].prix * (carteVue(k) ? 0.5 : 1) / 50) * 50;
function acheteCarte(k) { const A = armu(); if (carteAMoi(k) || A.pts < prixCarte(k)) return false; A.pts -= prixCarte(k); mesCartes()[k] = 1; REG.carte = k; save(); snd('renfort'); return true; }
let carteVisee = null; const vigCarte = {};
function vignetteCarte(k) { // le relief, la rivière et les couleurs du vrai territoire
  if (vigCarte[k]) return vigCarte[k]; const M = MAPS[k], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 48; c.height = 28; const H = []; let lo = 1e9, hi = -1e9;
  for (let j = 0; j < 28; j++) for (let i = 0; i < 48; i++) { const h = M.h((i - 24) * 1.5, (j - 14) * 2.2); H.push(h); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  H.forEach((h, n) => { const i = n % 48, j = (n - i) / 48, X = (i - 24) * 1.5, Z = (j - 14) * 2.2, d = Math.abs(Z - M.river(X)) / M.rw, t = (h - lo) / (hi - lo || 1) + ((i * 7 + j * 13) % 5 - 2) * 0.05; x.fillStyle = M.mer && Z < -16 || M.rd > 0 && d < 0.75 ? M.lave ? '#e0602c' : '#3b7ea8' : M.rd > 0 && d < 1.15 ? M.col.sand : t < 0.33 ? M.col.a : t < 0.66 ? M.col.b : M.col.c; x.fillRect(i, j, 1, 1); });
  return vigCarte[k] = `<img class="terrain" src="${c.toDataURL()}" alt="">`;
}
function blocTerritoires() {
  if (!ouvertAu('territoires')) return ''; if (!MAPS[REG.carte] || !carteAMoi(REG.carte)) REG.carte = 'vallee'; const k = carteVisee && !carteAMoi(carteVisee) ? carteVisee : REG.carte, A = armu(), P = PASSAGES[k], du = P && !carteAMoi(k);
  return `<h3>2. Le territoire</h3><div class="cartes">${['vallee', ...Object.keys(PASSAGES)].map(m => `<button class="carte${m === k ? ' on' : ''}${carteAMoi(m) ? '' : ' payante'}" id="carte_${m}" aria-pressed="${m === k}">${vignetteCarte(m)}<b>${MAPS[m].name}</b><small class="${carteAMoi(m) ? 'bon' : 'or'}">${carteAMoi(m) ? 'à toi' : prixCarte(m) + ' points'}</small></button>`).join('')}</div>
    <p>${MAPS[k].desc}${P ? ` <span class="bon">Prime de route : ${P.prime} points par contrat rempli.</span>` : ''}</p>${du ? `<div class="achat">${dialogue([['lucas', P.mot]])}${carteVue(k) ? '<p class="dim">Tu y es déjà allé dans le récit : moitié prix.</p>' : ''}${A.pts >= prixCarte(k) ? `<button class="pxb go" id="carteAchat">Payer le passage, ${prixCarte(k)} points</button>` : `<span class="mal">Il te manque ${prixCarte(k) - A.pts} points.</span>`} <span class="dim">Payé une fois, ouvert pour toujours.</span></div>` : ''}`;
}
finChasse = (de => function (ok) {
  const P = !SIM && ok && CH && CH.rempli && horsRecit(CH.reg) && PASSAGES[CH.reg.carte]; if (P) CH.bonus += P.prime; const r = de(ok); if (P) r.bilan = `<p>Prime de route, ${MAPS[CH.reg.carte].name} : <b>${P.prime}</b></p>` + (r.bilan || ''); return r;
})(finChasse);

// ---- L'écran de préparation ne montre que ce qui est ouvert ----
showChasse = (de => function (o) {
  let k = o || onglet; if (!ouvertAu(k)) k = (Object.values(GROUPES).find(G => G[1].includes(k)) || ['', []])[1].find(ouvertAu) || 'recit'; if (k !== onglet) o = k;
  if (k === 'chasse') { const C = CONTRATS[REG.contrat]; if (!C || !ouvertAu(REG.contrat)) REG.contrat = 'repas'; if (!carteAMoi(REG.carte)) REG.carte = 'vallee'; } if (!ouvertAu('gaspard') && ongPerso === 'gaspard') ongPerso = 'corps';
  const V = SAVE.chasse.neuf || {}; if (V[k]) { delete V[k]; save(); } const r = de(o), P = $('page');
  for (const c in SEUIL) if (!ouvertAu(c)) for (const id of ['ong_' + c, 'contrat_' + c, 'per_' + c]) { const b = $(id); if (b) b.remove(); }
  for (const g in GROUPES) { const L = GROUPES[g][1], b = $('grp_' + g); if (!b) continue; if (!L.some(ouvertAu)) b.remove(); else if (L.some(q => V[q])) b.classList.add('neuf'); } for (const q in V) { const b = $('ong_' + q); if (b) b.classList.add('neuf'); }
  const T = P.querySelector('.onglets'); if (T && T.children.length < 2) T.remove();
  for (const m of Object.keys(MAPS)) on('carte_' + m, () => { if (carteAMoi(m)) { REG.carte = m; carteVisee = null; } else carteVisee = m; save(); showChasse(); }); on('carteAchat', () => { acheteCarte(carteVisee); carteVisee = null; showChasse(); });
  const G = $('chGo'); if (G && !ouvertAu('chasse')) { const i = recit().chap; G.textContent = i < CHAPITRES.length ? 'Continuer le récit' : 'Partir'; G.onclick = () => { snd('clic'); save(); i < CHAPITRES.length ? showChasse('recit') : demarreChasse(); }; } else if (G && onglet === 'chasse' && ouvertAu('territoires')) G.textContent = 'Partir : ' + MAPS[REG.carte].name;
  const N = prochainOuvert(), C = P.querySelector('.corps') || P; if (N && !$('prochain')) { const p = document.createElement('p'); p.id = 'prochain'; p.className = 'dim'; p.innerHTML = `<b>À ta prochaine sortie.</b> ${N[0]}`; const pied = C.querySelector('.pied'); pied ? pied.before(p) : C.append(p); }
  return r;
})(showChasse);
geode(); // la commande du moment ne demande jamais un terrain fermé
