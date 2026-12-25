// ================= Ergonomie : préparation en quatre entrées, dernière chasse, face à face, haut de l'écran sans chevauchement =================
const GROUPES = { partir: ['Partir', ['recit', 'chasse']], equip: ['Équipement', ['armes', 'perso']], camp: ['Camp', ['gibier', 'geode', 'camp']], carnet: ['Carnet', ['trophees', 'ile']] };
const groupeDOnglet = k => Object.keys(GROUPES).find(g => GROUPES[g][1].includes(k)) || 'partir', dernierDe = {};
function deuxFois(id, texte, f) { // un geste qui coûte cher demande deux appuis
  const b = $(id); if (!b) return; const nom = b.textContent; let arme = 0;
  b.onclick = () => { snd('clic'); if (arme) { clearTimeout(arme); arme = 0; f(); return; } b.textContent = texte; b.classList.add('non'); arme = setTimeout(() => { arme = 0; b.textContent = nom; b.classList.remove('non'); }, 4000); };
}
const _showPrep = showChasse;
showChasse = function (o) {
  const y = page === 'chasse' ? $('page').scrollTop : 0, r = _showPrep(o), P = $('page'), L = P.querySelector('.onglets'); if (!L) return r;
  const g = groupeDOnglet(onglet), T = document.createElement('div'), n = document.createElement('div'); dernierDe[g] = onglet; T.className = 'tete'; n.className = 'groupes';
  const plus = { camp: geode().sac.length + gibier().length };
  n.innerHTML = Object.entries(GROUPES).map(([k, [nom]]) => `<button class="pxb${k === g ? ' on' : ''}" id="grp_${k}" aria-pressed="${k === g}">${nom}${plus[k] ? `<i>${plus[k]}</i>` : ''}</button>`).join('');
  L.querySelectorAll('button').forEach(b => { if (!GROUPES[g][1].includes(b.id.slice(4))) b.remove(); }); const h = P.querySelector('h2'); if (h) h.remove(); T.append(n, L); P.prepend(T);
  for (const k in GROUPES) on('grp_' + k, () => { page = ''; dernierMot = null; showChasse(dernierDe[k] || GROUPES[k][1][0]); });
  $('ecran').classList.toggle('apercu', g === 'equip'); P.scrollTop = y; return r; // les onglets viennent de sortir du texte qui défile : on remet la hauteur d'avant
};

// ---- Repartir comme la dernière fois ----
const _demarreMem = demarreChasse;
demarreChasse = function (...a) { const r = _demarreMem(...a); if (!SIM && REG.contrat !== 'apprendre' && !REG.jour) { SAVE.chasse.derniere = Object.assign({}, REG); save(); } return r; };
function derniereChasse() { // ce que lancerait le bouton du menu, ou rien
  const D = SAVE.chasse.derniere; if (!D) return null; if (D.recit !== undefined) { const i = recit().chap; return i < CHAPITRES.length ? { t: 'Continuer', d: 'Chapitre ' + (i + 1) + ', ' + CHAPITRES[i].titre, f: () => lanceChapitre(i) } : null; }
  if (!CONTRATS[D.contrat] || !MAPS[D.carte] || !ARMES[D.arme]) return null;
  return { t: 'Repartir', d: CONTRATS[D.contrat].nom + ', ' + MAPS[D.carte].name + ', ' + ARMES[D.arme].nom.toLowerCase(), f: () => { rendReglages(); Object.assign(REG, D); demarreChasse(); } };
}
const _menuRep = showMenu; let conseil3 = null; // le conseil d'installation se range à la fin du menu au lieu de couvrir les boutons
showMenu = function (...a) {
  const r = _menuRep(...a); conseil3 = $('astuceEcran') || conseil3; if (conseil3) $('page').append(conseil3); const D = derniereChasse(), g = document.querySelector('#page .principal'); if (!D || !g) return r; const b = document.createElement('button'); b.className = 'pxb repart'; b.id = 'mRepart'; b.innerHTML = `<b>${D.t}</b><small>${esc(D.d)}</small>`; g.prepend(b); if (!SAVE.guide && !SAVE.chasse.n) $('mFiches').before($('mGuide')); on('mRepart', D.f); return r;
};

// ---- Face à face : quand tu parles à quelqu'un, sa réponse s'affiche en bas, lisible, et un appui la ferme ----
const FACE = { actif: false, t: 0, g: null, el: document.createElement('div') }; FACE.el.id = 'face'; FACE.el.setAttribute('role', 'status'); document.body.appendChild(FACE.el);
function fermeFace() { if (!FACE.g) return; FACE.g = null; FACE.t = 0; document.body.classList.remove('causerie'); }
function ouvreFace(g, texte, t) {
  const m = /^([^:]{2,24}) : ([\s\S]+)$/.exec(texte), P = PERSOS[g.k]; FACE.g = g; FACE.t = clamp(2 + (m ? m[2] : texte).length / 16, 3, 9);
  FACE.el.innerHTML = `${DEFS['p_' + g.k] ? portrait(g.k) : ''}<div><b style="color:${P ? P.c : '#ffd35c'}">${esc(m ? m[1] : '')}</b><p>${esc(m ? m[2] : texte)}</p></div><span>${auDoigt() ? 'Fermer' : ''}</span>`; document.body.classList.add('causerie');
}
FACE.el.addEventListener('click', e => { e.stopPropagation(); fermeFace(); });
const _sayFace = say; say = function (texte, t = 2.8, genre) { _sayFace(texte, t, genre); if (FACE.actif && !SIM) ouvreFace(FACE.actif, texte, t); };
const _parleV = parleVoisin; parleVoisin = function () { FACE.actif = CH.voisin; try { return _parleV(); } finally { FACE.actif = false; } };
const _parleS = parleSecret; parleSecret = function (k) { FACE.actif = { k, x: CH.h.x, z: CH.h.z }; try { return _parleS(k); } finally { FACE.actif = false; } };
function stepFace(dt) {
  if (!FACE.g) return; const h = CH && CH.h;
  if (phase !== 'chasse' || !h || CH.pause || (FACE.t -= dt) <= 0 || (CH.menace || 0) >= 2 || Math.hypot(FACE.g.x - h.x, FACE.g.z - h.z) > 6) fermeFace(); // un danger, et les boutons reviennent
}

// ---- Haut de l'écran : l'invitation se range sous le message, quelle que soit sa longueur ----
function rangeHaut() { const m = $('msg'), i = $('chInvite'); if (!auDoigt() || phase !== 'chasse') { i.style.top = ''; return; } const r = m.getBoundingClientRect(), z = OPT.txt || 1, bas = r.height ? r.bottom + 6 : 0; i.style.top = ''; if (!bas || i.style.display === 'none') return; const t = i.getBoundingClientRect().top; if (t < bas) i.style.top = bas / z + 'px'; }
const _hudErgo = updateHud; updateHud = function (...a) { const r = _hudErgo(...a); rangeHaut(); return r; };
const _sonErgo = stepSon; stepSon = function (dt) { stepFace(dt); return _sonErgo(dt); };
