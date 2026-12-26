// ================= Parler sert à quelque chose : chaque habitant du camp achète, vend, garde, soigne, t'accompagne =================
const pts = n => n + ' point' + (n > 1 ? 's' : '');
const auComptoir = g => !SIM && g && !(CH.ami && CH.ami.g === g && CH.ami.parti) && PERSOS[g.k] && Math.hypot(g.x - CH.camp.x, g.z - CH.camp.z) < 24 && (CH.menace || 0) < 2 && CH.C !== CONTRATS.apprendre;
function aborde() { const g = CH.voisin; if (!g) return; if (auComptoir(g)) ouvreComptoir(g.k); else parleVoisin(); }

// ---- Le sac : déposer au camp, vendre à la bonne personne ----
const sacPlein = () => CH.gibier.length + (CH.kayoux || []).length;
function deposeSac() { // ce qui est au camp est sauvé, même si la suite tourne mal
  const n = sacPlein(); if (!n) return 0; gibier().push(...CH.gibier.splice(0)); if ((CH.kayoux || []).length) { rangeKayoux(true); CH.kayoux = []; } CH.porte = false; if (CH.ami) CH.ami.porte = false; save(); snd('recharge'); return n;
}
const lotDe = k => gibier().concat(CH.gibier).filter(g => PARTS[g.part].chez === k), prixDuLot = k => lotDe(k).reduce((s, g) => s + prixGibier(g), 0);
function vendsA(k) {
  const L = lotDe(k), p = prixDuLot(k); if (!L.length) return 0; const reste = g => !L.includes(g); if (CH.gibier.some(g => g.part === 'entiere' && L.includes(g))) { CH.porte = false; if (CH.ami) CH.ami.porte = false; }
  SAVE.chasse.gibier = gibier().filter(reste); CH.gibier = CH.gibier.filter(reste); armu().pts += p; lasseMarche(L); save(); snd('recharge'); COMPTOIR.mot = pick(MOT_VENTE[k]); return p;
}
function vendsKayoux(k) { if ((CH.kayoux || []).length) { rangeKayoux(true); CH.kayoux = []; } const p = vendsLot(k); if (p) COMPTOIR.mot = dernierMot[0][1]; dernierMot = null; return p; }

// ---- Manger, boire, s'équiper sans quitter la chasse ----
function consomme(quoi, k) { // l'effet part tout de suite et remplace le plat ou la bouteille en cours
  const ok = quoi === 'plat' ? achetePlat(k) : acheteVin(k); if (!ok) return false; const E = CH.effets, h = CH.h, vie = E.mis ? E.vie || 0 : 0;
  if (quoi === 'plat') SAVE.chasse.vin = E.vin || ''; else SAVE.chasse.plat = E.plat || ''; applyPlat(); const N = CH.effets; N.dit = 1; h.maxHp += (N.vie || 0) - vie; if (N.vie) { N.mis = 1; h.hp = Math.min(h.maxHp, h.hp + N.vie); } h.hp = Math.min(h.hp, h.maxHp); COMPTOIR.mot = quoi === 'plat' ? PLATS[k].mot : pick(['Santé. L\'effet commence maintenant.', 'Bois lentement. Enfin, bois.']); return true;
}
function prendsArme(id) {
  if (!armeAMoi(id)) return false; const poing = !!ARMES[id].poing, j = CH.armes.findIndex(a => !!ARMES[a.id].poing === poing), i = j < 0 ? CH.armes.length : j, c = CH.armes[CH.slot]; if (c) { c.mag = CH.mag; c.res = CH.res; }
  const A = armeDe(id); CH.armes[i] = { id, A, mag: A.mag, res: A.res }; CH.slot = i; CH.A = A; CH.mag = A.mag; CH.res = A.res; CH.reg.arme = id; Object.assign(CH, { rec: 0, vise: false, tirsVus: CH.tirs, ejecte: true, vide: false }); armeEnMain(); equipeArme(id); save(); snd('recharge'); return true;
}
function metsSape(k) { if (!prendsSape(k)) return false; delete protos.chasseur; armeEnMain(); if (k) COMPTOIR.mot = SAPES[k].mot; return true; }

// ---- Changer de compagnon ----
function emmene(k) { // k vide : il reste au camp
  const A = CH.ami; if (A) { const g = A.g, [x, z] = lieuCamp(...PLACES[g.k]); if (A.porte) CH.porte = true; g.x = x; g.z = z; g.m.position.set(x, floorY(x, z), z); g.m.rotation.set(0, g.base, 0); g.m.scale.y = g.m.scale.x; CH.ami = null; }
  REG.ami = CH.reg.ami = k || 'aucun'; const g = k && CH.gens.find(g => g.k === k); if (g) CH.ami = { g, vus: new Set() }; save(); snd('ordre');
}

// ---- Ce qu'on a pour chacun : l'objet qu'il cherche, puis ce qu'il achète ----
const OBJETS = { pib: 'la caisse de champagne', adrien: 'le tire-bouchon', damien: 'l\'ancre', jonah: 'le piment', lucas: 'la moto', gaspard: 'le carton de baskets' }, MARCHANDISE = { adrien: 'ta viande', damien: 'tes peaux', paulin: 'tes trophées', jonah: 'ta bête' };
const aDonner = k => queteFinie(k) && OBJETS[k] ? 'Donner ' + OBJETS[k] : '';
function motAborder(g) { // l'invitation dit pourquoi aller voir cette personne
  const k = g.k, n = PERSOS[k].nom.split(' ')[0]; if (!auComptoir(g)) return 'parler à ' + n; if (queteFinie(k)) return (OBJETS[k] ? 'donner ' + OBJETS[k] : 'annoncer la bonne nouvelle') + ' à ' + n; if (lotDe(k).length && MARCHANDISE[k]) return 'vendre ' + MARCHANDISE[k] + ' à ' + n + ' (+' + prixDuLot(k) + ')'; if (k === 'guylain' && gibier().length + CH.gibier.length) return 'vendre ton gibier (+' + prixTout() + ')'; return 'parler à ' + n;
}
const prixTout = () => ACHETEURS.reduce((s, k) => s + prixDuLot(k), 0), ACHETEURS = ['adrien', 'damien', 'paulin', 'jonah'];

// ---- Ce que chacun propose ----
const offre = (id, nom, prix, detail, f, pret = true, mot = '') => ({ id, nom, prix, detail, f, pret, mot });
function offres(k) {
  const S = armu(), L = [], n = lotDe(k).length, E = CH.effets, R = recit(), Q = QUETES[k];
  if (queteFinie(k)) L.push(offre('quete', aDonner(k) || 'Annoncer la bonne nouvelle', 0, Q.gain, () => { R.q[k] = 2; COMPTOIR.scene = Q.fin; checkAch({}); save(); snd('renfort'); }, true, 'go'));
  const sujet = { adrien: 'Vendre la viande', damien: 'Vendre les peaux', paulin: 'Vendre les trophées', jonah: 'Vendre les bêtes entières' }[k];
  if (sujet) L.push(offre('vend', sujet + (n ? ' (' + n + ')' : ''), n ? '+' + pts(prixDuLot(k)) : '', n ? 'Ton sac et la chambre froide.' : 'Tu n\'en as pas. Examine une bête abattue pour en prélever.', () => vendsA(k), n > 0));
  if (k === 'guylain') { const t = gibier().length + CH.gibier.length; L.push(offre('tout', 'Vendre tout ton gibier' + (t ? ' (' + t + ')' : ''), t ? '+' + pts(prixTout()) : '', t ? 'Viande, peaux, trophées et bêtes entières. Il fait la tournée des acheteurs, au même prix.' : 'Rien à vendre. Examine une bête abattue pour en prélever.', () => { for (const q of ACHETEURS) vendsA(q); COMPTOIR.mot = 'Bwarhh ! Tout est parti. J\'ai rien gardé. Presque rien.'; }, t > 0)); }
  if (k === 'adrien' || k === 'guylain') L.push(offre('depot', 'Déposer ton sac' + (sacPlein() ? ' (' + sacPlein() + ')' : ''), '', sacPlein() ? 'Viande, peaux et kayoux sont à l\'abri, même si tu meurs ensuite.' : 'Ton sac est vide.' + (gibier().length ? ' Au frais : ' + gibier().length + ' pièce' + (gibier().length > 1 ? 's' : '') + '.' : ''), () => { const q = deposeSac(); COMPTOIR.mot = q + (q > 1 ? ' pièces inscrites.' : ' pièce inscrite.') + ' Ça ne bougera plus.'; }, sacPlein() > 0));
  if (k === 'paulin' || k === 'jonah') { const m = (CH.kayoux || []).concat(geode().sac), p = Math.round(m.length ? prixLot(k, m) : 0); L.push(offre('kay', 'Vendre tes kayoux' + (m.length ? ' (' + m.length + ')' : ''), m.length ? '+' + pts(p) : '', m.length ? VENDEURS[k].regle : 'Aucun minéral. Les poches sont marquées ✦ sur la carte.', () => vendsKayoux(k), m.length > 0)); }
  if (k === 'guylain') { L.push(offre('piste', 'Où est le gibier ?', '', 'Il te donne la direction, la distance et le vent.', () => { COMPTOIR.mot = conseilGuylain() || 'Rien dans le coin. Bwarhh.'; })); }
  if (k === 'damien') { L.push(offre('marc', 'Marc de café', '', CH.marc > 0 ? 'Tu en as déjà partout.' : 'Ton odeur est presque masquée pendant 3 minutes.', () => { CH.marc = 180; CH.serv.damien = 1; COMPTOIR.mot = 'Bouge pas, que je t\'enduise. Slurp. Voilà, tu sens le petit déjeuner.'; }, !(CH.marc > 0)));
    for (const [id, A] of Object.entries(ARMES)) { const main = CH.armes.some(a => a.id === id), moi = armeAMoi(id); L.push(offre('arme_' + id, A.nom, main ? 'sur toi' : moi ? 'prendre' : pts(A.prix), verrouArme(id) ? 'Réservée au rang de ' + RANGS[rangArme(id)][0].toLowerCase() + '.' : A.role || A.desc, () => { if (moi || acheteArme(id)) prendsArme(id); COMPTOIR.mot = moi ? 'Graissée de ce matin.' : 'Traite-la mieux que ton couteau.'; }, !main && (moi || S.pts >= A.prix && !verrouArme(id)), 'armes')); } }
  if (k === 'jonah') { L.push(offre('soupe', 'Goûter la soupe', '', CH.soupe > 0 ? 'Tu en as encore dans l\'estomac.' : 'Elle soigne et retarde l\'essoufflement pendant 3 minutes. Sauf quand elle est au piment.', () => { delete CH.serv.jonah; COMPTOIR.ligne = null; capte(() => { const q = R.q.jonah; R.q.jonah = q || 1; parlePort('jonah'); if (!q) delete R.q.jonah; }); COMPTOIR.mot = COMPTOIR.ligne ? COMPTOIR.ligne[1] : null; }, !(CH.soupe > 0 || CH.hoquet > 0)));
    for (const [id, P] of Object.entries(PLATS)) L.push(offre('plat_' + id, P.nom, E.plat === id ? 'mangé' : pts(P.prix), P.effet, () => consomme('plat', id), E.plat !== id && S.pts >= P.prix, 'plats')); }
  if (k === 'pib' || k === 'adrien') for (const [id, V] of Object.entries(VINS)) if (V.de === k) L.push(offre('vin_' + id, V.nom, E.vin === id ? 'bu' : pts(prixVin(id)), V.effet, () => consomme('vin', id), E.vin !== id && S.pts >= prixVin(id), 'cave'));
  if (k === 'gaspard') { L.push(offre('sape_', 'Remettre tes vêtements', '', '', () => metsSape(''), !!SAVE.chasse.sape)); for (const [id, P] of Object.entries(SAPES)) { const mis = SAVE.chasse.sape === id, moi = mesSapes()[id]; L.push(offre('sape_' + id, P.nom, mis ? 'sur toi' : moi ? 'enfiler' : pts(prixSape(id)), effetSape(P), () => metsSape(id), !mis && (moi || S.pts >= prixSape(id)), 'tenues')); } }
  if (k === 'lucas') { const C = carcassesLibres(), t = !!CH.equipe.course; L.push(offre('course', 'Aller chercher une carcasse', '', t ? 'La moto est déjà partie.' : C.length ? C[0].def.label + ', à ' + Math.round(hyp(C[0], CH.h)) + ' m. Il prend un quart de la vente.' : 'Aucune bête abattue ne t\'attend dehors.', () => { envoie('bete', C[0]); fermeComptoir(); }, !t && C.length > 0));
    const joue = SAVE.chasse.piste || ''; L.push(offre('mus_', 'Arrêter la musique', '', '', () => choisitPiste(''), !!joue)); for (const [id, P] of Object.entries(PISTES)) { const moi = mesMorceaux()[id]; L.push(offre('mus_' + id, P.nom, joue === id ? 'en écoute' : moi ? 'jouer' : pts(P.prix), P.genre, () => { choisitPiste(id); COMPTOIR.mot = '... Bon choix.'; }, joue !== id && (moi || S.pts >= P.prix), 'morceaux')); } }
  if (AMIS[k]) { const la = CH.ami && CH.ami.g.k === k; L.push(offre('ami', la ? 'Reste au camp' : 'Viens avec moi', '', la ? 'Tu repars seul.' : AMIS[k].desc, () => { emmene(la ? '' : k); if (la) COMPTOIR.mot = 'Comme tu veux. Je garde le feu.'; else fermeComptoir(); })); }
  return L;
}

// ---- L'écran ----
const TITRES = { armes: 'Armes', plats: 'L\'airfryer, à manger tout de suite', cave: 'La cave, à boire tout de suite', tenues: 'Tenues', morceaux: 'Morceaux' };
function capte(f) { COMPTOIR.capte = true; try { return f(); } finally { COMPTOIR.capte = false; } }
function ouvreComptoir(k) {
  const R = recit(), Q = QUETES[k]; Object.assign(COMPTOIR, { k, ligne: null, mot: null, scene: null, neuf: false });
  if (SIGNATURE[k]) snd(SIGNATURE[k]);
  if (Q && !R.q[k] && MAP > 60) { capte(() => parlePort(k)); COMPTOIR.neuf = true; } else { const L = REPLIQUES[k], c = chapitre(), i = c ? CHAPITRES.indexOf(c) : Math.min(R.chap, L.length - 1), g = CH.voisin; g.n = (g.n || 0) + 1; const t = L[g.n % 2 ? i : (i + g.n) % (i + 1)] || L[0]; capte(() => parle(k, t)); }
  CH.bulles = []; metsPause(true); dessineComptoir();
}
function fermeComptoir() { COMPTOIR.k = ''; if (CH && CH.pause) metsPause(false); }
function dessineComptoir() {
  const k = COMPTOIR.k; if (!k) return; const P = PERSOS[k], R = recit(), Q = QUETES[k], L = offres(k), texte = COMPTOIR.mot || COMPTOIR.ligne && COMPTOIR.ligne[1] || '', page0 = $('page').querySelector('.corps'), haut = page === 'comptoir' && page0 ? page0.scrollTop : 0;
  const bouton = o => `<button class="pxb${o.mot === 'go' ? ' go' : ''}" id="cp_${o.id}"${o.pret ? '' : ' disabled'}><b>${o.nom}</b>${o.prix ? ` <span class="${o.pret ? 'or' : 'dim'}">${o.prix}</span>` : ''}${o.detail ? `<br><span class="dim">${o.detail}</span>` : ''}</button>`;
  const groupe = t => { const G = L.filter(o => (TITRES[o.mot] ? o.mot : '') === t); if (!G.length) return ''; const oui = G.filter(o => o.pret), non = G.filter(o => !o.pret); // ce qu'on peut faire d'abord, le reste replié ou à la suite
    return (t ? `<h3>${TITRES[t]}</h3>` : '') + `<div class="reponses">${oui.concat(t ? non : []).map(bouton).join('')}</div>` + (!t && non.length ? pli('Pas possible maintenant : ' + non.length, `<div class="reponses">${non.map(bouton).join('')}</div>`, !oui.length) : ''); };
  show('comptoir', `<p class="solde"><b class="or">${pts(armu().pts)}</b> en poche.</p>${COMPTOIR.scene ? dialogue(COMPTOIR.scene) + `<p class="bon">${Q.gain}</p>` : dialogue([[k, texte]])}
    ${Q && R.q[k] === 1 && !queteFinie(k) ? `<p><b class="or">${COMPTOIR.neuf ? 'Nouvelle quête' : 'Quête en cours'}.</b> ${Q.but}${k === 'guylain' ? ' Observées : ' + R.vus.length + ' sur 5.' : ' Le lieu est indiqué sur la carte.'}</p>` : ''}
    ${['', ...Object.keys(TITRES)].map(groupe).join('')}<div class="pied"><button class="pxb go" id="cpNon">Reprendre la chasse</button></div>`, true);
  const c = $('page').querySelector('.corps'); if (c) c.scrollTop = haut;
  for (const o of L) on('cp_' + o.id, () => { initAudio(); COMPTOIR.scene = null; COMPTOIR.neuf = false; o.f(); if (COMPTOIR.k) { if (COMPTOIR.mot) parole(k, COMPTOIR.mot); dessineComptoir(); } }); on('cpNon', fermeComptoir);
}
addEventListener('keydown', e => { if (page === 'comptoir' && COMPTOIR.k && CH && CH.pause && (e.code === 'Escape' || !e.repeat && actionDe(e) === 'camp')) { e.preventDefault(); e.stopImmediatePropagation(); fermeComptoir(); } }, true);
