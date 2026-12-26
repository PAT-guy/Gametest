// ================= Parler sert à quelque chose : chaque habitant du camp achète, vend, garde, soigne, t'accompagne =================
const pts = n => n + ' point' + (n !== 1 ? 's' : '');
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
  if (quoi === 'plat') SAVE.chasse.vin = E.vin || ''; else SAVE.chasse.plat = E.plat || ''; applyPlat(); const N = CH.effets; N.dit = 1; h.maxHp += (N.vie || 0) - vie; if (N.vie) { N.mis = 1; h.hp = Math.min(h.maxHp, h.hp + N.vie); } h.hp = Math.min(h.hp, h.maxHp); COMPTOIR.mot = quoi === 'plat' ? PLATS[k].mot : pick(["Cheers. The effect starts now.", "Drink slowly. Well, drink."]); return true;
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
const OBJETS = { pib: "the crate of champagne", adrien: "the corkscrew", damien: 'the anchor', jonah: "the chilli", lucas: "the motorbike", gaspard: "the box of trainers" }, MARCHANDISE = { adrien: "your meat", damien: "your hides", paulin: "your trophies", jonah: "your animal" };
const aDonner = k => queteFinie(k) && OBJETS[k] ? "Give " + OBJETS[k] : '';
function motAborder(g) { // l'invitation dit pourquoi aller voir cette personne
  const k = g.k, n = PERSOS[k].nom.split(' ')[0]; if (!auComptoir(g)) return "talk to " + n; if (queteFinie(k)) return (OBJETS[k] ? 'give ' + OBJETS[k] : "share the good news") + " to " + n; if (lotDe(k).length && MARCHANDISE[k]) return 'sell ' + MARCHANDISE[k] + " to " + n + ' (+' + prixDuLot(k) + ')'; if (k === 'guylain' && gibier().length + CH.gibier.length) return "sell your game (+" + prixTout() + ')'; return "talk to " + n;
}
const prixTout = () => ACHETEURS.reduce((s, k) => s + prixDuLot(k), 0), ACHETEURS = ['adrien', 'damien', 'paulin', 'jonah'];

// ---- Ce que chacun propose ----
const offre = (id, nom, prix, detail, f, pret = true, mot = '') => ({ id, nom, prix, detail, f, pret, mot });
function offres(k) {
  const S = armu(), L = [], n = lotDe(k).length, E = CH.effets, R = recit(), Q = QUETES[k];
  if (queteFinie(k)) L.push(offre('quete', aDonner(k) || "Share the good news", 0, Q.gain, () => { R.q[k] = 2; COMPTOIR.scene = Q.fin; checkAch({}); save(); snd('renfort'); }, true, 'go'));
  const sujet = { adrien: "Sell the meat", damien: "Sell the hides", paulin: "Sell the trophies", jonah: "Sell whole animals" }[k];
  if (sujet) L.push(offre('vend', sujet + (n ? ' (' + n + ')' : ''), n ? '+' + pts(prixDuLot(k)) : '', n ? "Your bag and the cold room." : "You have none. Examine a dead animal to take some.", () => vendsA(k), n > 0));
  if (k === 'guylain') { const t = gibier().length + CH.gibier.length; L.push(offre('tout', "Sell all your game" + (t ? ' (' + t + ')' : ''), t ? '+' + pts(prixTout()) : '', t ? "Meat, hides, trophies and whole animals. He does the round of the buyers, at the same price." : "Nothing to sell. Examine a dead animal to take something.", () => { for (const q of ACHETEURS) vendsA(q); COMPTOIR.mot = "Bwarhh! All gone. I kept nothing. Almost nothing."; }, t > 0)); }
  if (k === 'adrien' || k === 'guylain') L.push(offre('depot', "Drop off your bag" + (sacPlein() ? ' (' + sacPlein() + ')' : ''), '', sacPlein() ? "Meat, hides and rox are safe, even if you die afterwards." : "Your bag is empty." + (gibier().length ? " In the cold room: " + gibier().length + ' piece' + (gibier().length !== 1 ? 's' : '') + '.' : ''), () => { const q = deposeSac(); COMPTOIR.mot = q + (q > 1 ? " pieces logged." : " piece logged.") + " It won't move again."; }, sacPlein() > 0));
  if (k === 'paulin' || k === 'jonah') { const m = (CH.kayoux || []).concat(geode().sac), p = Math.round(m.length ? prixLot(k, m) : 0); L.push(offre('kay', "Sell your rox" + (m.length ? ' (' + m.length + ')' : ''), m.length ? '+' + pts(p) : '', m.length ? VENDEURS[k].regle : "No minerals. Pockets are marked ✦ on the map.", () => vendsKayoux(k), m.length > 0)); }
  if (k === 'guylain') { L.push(offre('piste', "Where's the game?", '', "He gives you direction, distance and wind.", () => { COMPTOIR.mot = conseilGuylain() || "Nothing around here. Bwarhh."; })); }
  if (k === 'damien') { L.push(offre('marc', "Coffee grounds", '', CH.marc > 0 ? "You're already covered in it." : "Your scent is almost masked for 3 minutes.", () => { CH.marc = 180; CH.serv.damien = 1; COMPTOIR.mot = "Hold still while I rub you down. Slurp. There, you smell like breakfast."; }, !(CH.marc > 0)));
    for (const [id, A] of Object.entries(ARMES)) { const main = CH.armes.some(a => a.id === id), moi = armeAMoi(id); L.push(offre('arme_' + id, A.nom, main ? "equipped" : moi ? 'take' : pts(A.prix), verrouArme(id) ? "Reserved for rank: " + RANGS[rangArme(id)][0].toLowerCase() + '.' : A.role || A.desc, () => { if (moi || acheteArme(id)) prendsArme(id); COMPTOIR.mot = moi ? "Greased this morning." : "Treat it better than your knife."; }, !main && (moi || S.pts >= A.prix && !verrouArme(id)), 'armes')); } }
  if (k === 'jonah') { L.push(offre('soupe', "Taste the soup", '', CH.soupe > 0 ? "You still have some in your stomach." : "It heals and delays breathlessness for 3 minutes. Except when it's the chilli one.", () => { delete CH.serv.jonah; COMPTOIR.ligne = null; capte(() => { const q = R.q.jonah; R.q.jonah = q || 1; parlePort('jonah'); if (!q) delete R.q.jonah; }); COMPTOIR.mot = COMPTOIR.ligne ? COMPTOIR.ligne[1] : null; }, !(CH.soupe > 0 || CH.hoquet > 0)));
    for (const [id, P] of Object.entries(PLATS)) L.push(offre('plat_' + id, P.nom, E.plat === id ? "eaten" : pts(P.prix), P.effet, () => consomme('plat', id), E.plat !== id && S.pts >= P.prix, 'plats')); }
  if (k === 'pib' || k === 'adrien') for (const [id, V] of Object.entries(VINS)) if (V.de === k) L.push(offre('vin_' + id, V.nom, E.vin === id ? 'drunk' : pts(prixVin(id)), V.effet, () => consomme('vin', id), E.vin !== id && S.pts >= prixVin(id), 'cave'));
  if (k === 'gaspard') { L.push(offre('sape_', "Put your clothes back on", '', '', () => metsSape(''), !!SAVE.chasse.sape)); for (const [id, P] of Object.entries(SAPES)) { const mis = SAVE.chasse.sape === id, moi = mesSapes()[id]; L.push(offre('sape_' + id, P.nom, mis ? "equipped" : moi ? 'put on' : pts(prixSape(id)), effetSape(P), () => metsSape(id), !mis && (moi || S.pts >= prixSape(id)), 'tenues')); } }
  if (k === 'lucas') { const C = carcassesLibres(), t = !!CH.equipe.course; L.push(offre('course', "Go and fetch a carcass", '', t ? "The motorbike has already left." : C.length ? C[0].def.label + ", " + Math.round(hyp(C[0], CH.h)) + " m. He takes a quarter of the sale." : "No dead animal is waiting for you out there.", () => { envoie('bete', C[0]); fermeComptoir(); }, !t && C.length > 0));
    const joue = SAVE.chasse.piste || ''; L.push(offre('mus_', "Stop the music", '', '', () => choisitPiste(''), !!joue)); for (const [id, P] of Object.entries(PISTES)) { const moi = mesMorceaux()[id]; L.push(offre('mus_' + id, P.nom, joue === id ? "now playing" : moi ? 'play' : pts(P.prix), P.genre, () => { choisitPiste(id); COMPTOIR.mot = "... Good choice."; }, joue !== id && (moi || S.pts >= P.prix), 'morceaux')); } }
  if (AMIS[k]) { const la = CH.ami && CH.ami.g.k === k; L.push(offre('ami', la ? "Stay at camp" : "Come with me", '', la ? "You'll set out alone." : AMIS[k].desc, () => { emmene(la ? '' : k); if (la) COMPTOIR.mot = "As you like. I'll watch the fire."; else fermeComptoir(); })); }
  return L;
}

// ---- L'écran ----
const TITRES = { armes: "Guns", plats: "The air fryer, eat now", cave: "The cellar, drink now", tenues: "Outfits", morceaux: "Songs" };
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
    return (t ? `<h3>${TITRES[t]}</h3>` : '') + `<div class="reponses">${oui.concat(t ? non : []).map(bouton).join('')}</div>` + (!t && non.length ? pli("Not possible right now: " + non.length, `<div class="reponses">${non.map(bouton).join('')}</div>`, !oui.length) : ''); };
  show('comptoir', `<p class="solde"><b class="or">${pts(armu().pts)}</b> in your pocket.</p>${COMPTOIR.scene ? dialogue(COMPTOIR.scene) + `<p class="bon">${Q.gain}</p>` : dialogue([[k, texte]])}
    ${Q && R.q[k] === 1 && !queteFinie(k) ? `<p><b class="or">${COMPTOIR.neuf ? "New quest" : "Current quest"}.</b> ${Q.but}${k === 'guylain' ? " Watched: " + R.vus.length + " out of 5." : " The place is marked on the map."}</p>` : ''}
    ${['', ...Object.keys(TITRES)].map(groupe).join('')}<div class="pied"><button class="pxb go" id="cpNon">Back to the hunt</button></div>`, true);
  const c = $('page').querySelector('.corps'); if (c) c.scrollTop = haut;
  for (const o of L) on('cp_' + o.id, () => { initAudio(); COMPTOIR.scene = null; COMPTOIR.neuf = false; o.f(); if (COMPTOIR.k) { if (COMPTOIR.mot) parole(k, COMPTOIR.mot); dessineComptoir(); } }); on('cpNon', fermeComptoir);
}
addEventListener('keydown', e => { if (page === 'comptoir' && COMPTOIR.k && CH && CH.pause && (e.code === 'Escape' || !e.repeat && actionDe(e) === 'camp')) { e.preventDefault(); e.stopImmediatePropagation(); fermeComptoir(); } }, true);
