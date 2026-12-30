// ================= Les bêtes ramenées vivantes : on les voit à la chambre froide, et Jonah les achète =================
const prixVivant = t => 2 * prixGibier({ type: t, part: 'trophee', q: 100 }); // vivante, elle vaut deux trophées parfaits
function vendsVivant(i) {
  const E = enclos(); if (i < 0 || i >= E.length) return 0; const t = E[i], p = prixVivant(t); E.splice(i, 1); armu().pts += p; lasseMarche([{ type: t, part: 'trophee' }]);
  motGibier = [['jonah', pick(['Vivant ? Parfait. La fraîcheur, ça ne s\'improvise pas.', 'Il me regarde avec confiance. C\'est très gênant, je vais devoir mettre un torchon.', 'Je l\'appellerai Dimanche. Pour le jour où on le mange.'])]]; save(); snd('recharge'); return p;
}
ongletGibier = (de => function () {
  const E = enclos(); return de() + `<h3>Vivants à l'enclos (${E.length} / ${ENCLOS_MAX})</h3>${E.length ? `<p class="dim">Endormis en chasse et ramenés. Vends-les, ou garde-les pour les batailles de « Commander ».</p><table class="etat">${E.map((t, i) => `<tr><td>${img(t)} ${DEFS[t].label}</td><td class="dim">vivant</td><td><button class="pxb mini" id="viv_${i}" aria-label="Vendre ${DEFS[t].label} vivant">${prixVivant(t)}</button></td></tr>`).join('')}</table>` : '<p class="dim">Personne. Endors une bête au fusil hypodermique et rentre au camp : elle arrivera ici.</p>'}`;
})(ongletGibier);
lieGibier = (de => function () { de(); enclos().forEach((t, i) => on('viv_' + i, () => { vendsVivant(i); showChasse(); })); })(lieGibier);
