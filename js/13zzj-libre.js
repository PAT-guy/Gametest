// ================= Chasse libre : trois choix visibles, le reste rangé derrière =================
let libreOuvert = '';
showChasse = (de => function (o) {
  if (o && o !== 'chasse') libreOuvert = ''; const r = de(o), C = $('page').querySelector('.corps'); if (onglet !== 'chasse' || !C || !C.querySelector('[data-g="contrat"]')) return r;
  const K = CONTRATS[REG.contrat], teinte = (C.querySelector('#contrat_' + REG.contrat + ' small') || {}).className || '', bloc = {}; let k = 'contrat';
  for (const e of [...C.children]) { // chaque morceau de l'ancienne page rejoint son tiroir
    if (e.id === 'prochain') continue; const titre = e.tagName === 'H3' && /^(\d)\./.exec(e.textContent); if (titre) { k = titre[1] === '1' ? 'contrat' : titre[1] === '2' && ouvertAu('territoires') ? 'territoire' : 'equip'; e.remove(); continue; }
    let q = k; if (k === 'contrat' && !e.matches('[data-g="contrat"]') ) q = bloc.reste || e.tagName === 'DETAILS' || e.tagName === 'H3' ? 'reste' : 'info'; if (e.querySelector('[data-g="diff"]')) q = 'reste';
    (bloc[q] = bloc[q] || []).push(e);
  }
  const D = DEFIS[REG.defi], defi = REG.defi && REG.defi !== 'aucun' && D && ouvertAu('defis') ? D.nom : '', L = [
    ['contrat', '<small>Contrat</small>', K.nom, K.risque, K.lieux ? C.querySelector('#contrat_' + REG.contrat + ' svg').outerHTML : img(K.cible ? Object.keys(K.cible)[0] : 'brachiosaurus')],
    ['territoire', '<small>Territoire</small>', MAPS[REG.carte].name, PASSAGES[REG.carte] ? 'Prime de ' + PASSAGES[REG.carte].prime + ' points' : '', vignetteCarte(REG.carte)],
    ['equip', '<small>Équipement</small>', ARMES[REG.arme].nom, [REG.poing ? ARMES[REG.poing].nom : '', REG.ami === 'aucun' ? 'Partir seul' : `Compagnon : ${AMIS[REG.ami].nom}`].filter(Boolean).join(', '), imgArme(REG.arme)],
    ['reste', '<small>Défis et réglages</small>', defi || CH_DIFF[REG.diff].nom, REG.meteo === 'cycle' ? 'jour et nuit' : WEATHER[REG.meteo].name.toLowerCase(), ''],
  ], F = document.createDocumentFragment();
  for (const [id, t, v, s, im] of L) { if (!bloc[id]) continue;
    const ouvert = OPT.deplie || libreOuvert === id, b = document.createElement('button'), T = document.createElement('div'); b.className = 'choix' + (ouvert ? ' on' : '') + (id === 'reste' ? ' petit' : ''); b.id = 'lib_' + id; b.setAttribute('aria-expanded', ouvert);
    b.innerHTML = `<span class="im">${im}</span><span class="tx">${t}<b>${esc(v)}</b>${s ? `<em class="${id === 'contrat' ? teinte : ''}">${esc(s)}</em>` : ''}</span><i>${ouvert ? 'Fermer' : 'Changer'}</i>`;
    b.onclick = () => { snd('clic'); libreOuvert = libreOuvert === id ? '' : id; carteVisee = null; showChasse(); const n = $('lib_' + id); if (n) { n.scrollIntoView({ block: libreOuvert ? 'start' : 'nearest' }); n.focus({ preventScroll: true }); } };
    T.className = 'tiroir'; T.hidden = !ouvert; T.append(...bloc[id]); F.append(b, T);
    if (id === 'contrat' && bloc.info) { const I = document.createElement('div'); I.className = 'infoContrat'; I.append(...bloc.info); F.append(I); }
    if (!OPT.deplie && (id === 'contrat' || id === 'territoire')) T.addEventListener('click', e => { const c = e.target.closest('.carte'); if (c && (id === 'contrat' || carteAMoi(c.id.slice(6)))) { libreOuvert = ''; C.scrollTop = 0; $('page').scrollTop = 0; } }, true); // choisi, donc refermé
    if (id === 'territoire') T.addEventListener('click', e => { if (e.target.id === 'carteAchat' && !OPT.deplie) libreOuvert = ''; }, true);
  }
  C.prepend(F); return r;
})(showChasse);
