// ================= Aisance : conseils au bon moment, boussole expliquée, menu Plus réduit à ce qu'on possède =================

// ---- La boussole, en clair ----
function signesBoussole() {
  const s = (c, i, t) => `<p><b class="signe" style="color:${c}">${i}</b> ${t}</p>`;
  return s('#a8dc62', '⌂', 'Le camp.') + s('#ffe08a', '?', 'La piste de la bête que tu cherches.') + s('#ff6a55', '▼', 'Une bête qui t\'en veut, tout près.') + s('#8cc5d6', '↑', 'Le vent : la flèche montre où part ton odeur.') + '<p class="dim">Tourne-toi vers un signe : son nom et sa distance s\'affichent.</p>';
}

// ---- Conseils : chacun une seule fois, au moment où il sert ----
OPT.vus = OPT.vus || {};
const touche = (a, mot) => auDoigt() ? `le bouton <b>${mot}</b>` : `la touche ${kb(a)}`, dansPlus = (a, mot) => auDoigt() ? `<b>Plus</b>, puis <b>${mot}</b>` : `la touche ${kb(a)}`;
const enVue = d => units.some(u => u.b && u.alive && !u.capt && Math.hypot(u.x - CH.h.x, u.z - CH.h.z) < d && voit(u, CH.h));
const CONSEILS = [
  { k: 'boussole', nom: 'La boussole', si: () => CH.durC > 5 && niveauEcran() < 2, t: () => signesBoussole() },
  { k: 'soin', nom: 'Tu es blessé', urgent: true, si: () => CH.h.hp < CH.h.maxHp * 0.55 && CH.soins > 0, t: () => `<p>Pose un bandage avec ${touche('soin', 'Soigner')}. Il t'en reste ${CH.soins}.</p>` },
  { k: 'odeur', nom: 'Le vent te trahit', si: () => enVue(45) && etatOdeur()[0] === 'mal', t: () => '<p>Ton odeur part vers les bêtes. Contourne-les pour avoir le vent de face.</p>' },
  { k: 'cache', nom: 'Reste discret', si: () => !CH.bas && (CH.menace || 0) < 0.4 && enVue(50), t: () => `<p>Baisse-toi avec ${touche('bas', 'Baissé')}. Dans les fougères ou derrière un tronc, tu disparais presque. Courir s'entend de loin.</p>` },
  { k: 'mire', nom: 'Tenir la mire', si: () => CH.viseC > 0.6, t: () => '<p>La mire se pose au bout d\'une seconde. Tire avant de manquer d\'air, quatre à cinq secondes plus tard. Baissé ou contre un tronc, tu trembles moins.</p><p>Vise derrière l\'épaule : cœur et poumons.</p>' },
  { k: 'sang', nom: 'Elle est touchée', si: () => (CH.gouttes || []).length > 2 && units.some(u => u.b && u.alive && !u.capt && u.hp < u.maxHp && CH.gouttes.some(g => g.id === u.id)), t: () => '<p>Suis le sang au sol, sans courir : elle t\'entendrait.</p><p>L\'abandonner te coûte des points.</p>' },
  { k: 'carcasse', nom: 'La carcasse', si: () => units.some(u => examinable(u) && Math.hypot(u.x - CH.h.x, u.z - CH.h.z) < 28), t: () => '<p>Approche-toi pour l\'examiner et prélever la viande, la peau ou le trophée. Tu les vendras au camp.</p><p>La prise ne compte qu\'une fois rentré au camp, le signe <b class="bon">⌂</b>.</p>' },
  { k: 'souffle', nom: 'À bout de souffle', si: () => CH.souffle < 18, t: () => '<p>Marche un moment. Essoufflé, tu ne peux ni courir ni viser droit.</p>' },
  { k: 'roche', nom: 'Un affleurement', si: () => (CH.lieux || []).some(l => l.k === 'coupe' && !l.fait && Math.hypot(l.x - CH.h.x, l.z - CH.h.z) < 14), t: () => '<p>Va jusqu\'à la roche à nu et lis-la au marteau : elle rapporte des points et des échantillons à vendre.</p>' },
];
const CONS = { k: '', t: 0, repos: 0, c: 0, el: document.createElement('div') }; CONS.el.id = 'conseil'; CONS.el.setAttribute('role', 'status'); document.body.appendChild(CONS.el);
function placeConseil() { const b = $('chBut'), r = b && !auDoigt() ? b.getBoundingClientRect() : null, z = parseFloat(getComputedStyle(CONS.el).zoom) || 1; CONS.el.style.top = r && r.height ? (r.bottom + 10) / z + 'px' : ''; } // jamais par-dessus l'objectif
function montreConseil(q) {
  CONS.k = q.k; CONS.t = q.k === 'boussole' ? 16 : 11; OPT.vus[q.k] = 1; save();
  CONS.el.innerHTML = `<b class="or">${q.nom}</b>${q.t()}<button class="pxb" id="consOk">Compris${auDoigt() ? '' : ' ' + '<kbd>Entrée</kbd>'}</button>`; document.body.classList.add('conseille'); placeConseil(); $('consOk').onclick = e => { e.stopPropagation(); fermeConseil(); };
}
function fermeConseil() { if (!CONS.k) return; CONS.k = ''; CONS.repos = 14; document.body.classList.remove('conseille'); }
function stepConseils(dt) {
  const h = CH && CH.h, joue = phase === 'chasse' && h && h.alive && !CH.pause && CH.C !== CONTRATS.apprendre; if (!joue) { if (CONS.k && (phase !== 'chasse' || !h || !h.alive)) fermeConseil(); document.body.classList.toggle('conseille', false); return; }
  document.body.classList.toggle('conseille', !!CONS.k); CH.durC = (CH.durC || 0) + dt; CH.viseC = CH.vise ? (CH.viseC || 0) + dt : 0; const danger = (CH.menace || 0) >= 1;
  if (CONS.k) { placeConseil(); const q = CONSEILS.find(q => q.k === CONS.k); if ((CONS.t -= dt) <= 0 || danger && !q.urgent || CH.carte) fermeConseil(); return; } // un danger, et l'écran se dégage
  CONS.repos -= dt; if (!OPT.conseils || niveauInfos() === 0 || CH.carte || FACE.g || (CONS.c -= dt) > 0) return; CONS.c = 0.4;
  const q = CONSEILS.find(q => !OPT.vus[q.k] && (q.urgent || !danger && CONS.repos <= 0) && q.si()); if (q) montreConseil(q);
}
const _sonAisance = stepSon; stepSon = function (dt) { if (!SIM) stepConseils(dt); return _sonAisance(dt); };
addEventListener('keydown', e => { if (e.code === 'Enter' && CONS.k && enJeu()) { e.preventDefault(); fermeConseil(); } });

// ---- Menu Plus : seulement ce qui peut servir, avec les quantités ----
function garnitPlus() {
  const n = { soin: CH.soins, piege: CH.pieges, appat: CH.appats };
  $('chPlus').querySelectorAll('button').forEach(b => { const c = b.dataset.c; b.dataset.nom = b.dataset.nom || b.textContent; b.hidden = c in n ? !(n[c] > 0) : c === 'lampe' ? !(CH.torche && (CH.nuit > 0.25 || CH.lampe)) : false; if (!ouvertAu(c)) b.hidden = true; b.innerHTML = b.dataset.nom + (c in n ? ` <i>${n[c]}</i>` : ''); });
}
const _cmdAisance = commande; commande = function (c) { if (c === 'plus' && CH && enJeu()) garnitPlus(); return _cmdAisance(c); };
cvs.addEventListener('pointerdown', () => $('chDoigt').classList.remove('ouvert')); // toucher à côté referme
const _demarreDebut = demarreChasse; demarreChasse = function (...a) { document.body.classList.toggle('debutant', !(SAVE.chasse.n > 3)); return _demarreDebut(...a); }; // les premières sorties, chaque bouton tactile garde son nom
for (const c of ['esquive', 'recharge', 'bas', 'arme2']) { const b = $('chDoigt').querySelector('.d-' + c); b.setAttribute('aria-label', b.textContent); b.innerHTML = ic(c) + `<em>${b.textContent}</em>`; }
