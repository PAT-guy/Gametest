// ================= Les bêtes ramenées vivantes : on les voit à la chambre froide, et Jonah les achète =================
const prixVivant = t => 2 * prixGibier({ type: t, part: 'trophee', q: 100 }); // vivante, elle vaut deux trophées parfaits
function vendsVivant(i) {
  const E = enclos(); if (i < 0 || i >= E.length) return 0; const t = E[i], p = prixVivant(t); E.splice(i, 1); armu().pts += p; lasseMarche([{ type: t, part: 'trophee' }]);
  motGibier = [['jonah', pick(["Alive? Perfect. You can't fake freshness.", "It looks at me so trustingly. Very awkward. I'll need a tea towel.", "I'll call it Sunday. For the day we eat it."])]]; save(); snd('recharge'); return p;
}
ongletGibier = (de => function () {
  const E = enclos(); return de() + `<h3>Alive in the pen (${E.length} / ${ENCLOS_MAX})</h3>${E.length ? `<p class="dim">Put to sleep on a hunt and brought back. Sell them, or keep them for "Command" battles.</p><table class="etat">${E.map((t, i) => `<tr><td>${img(t)} ${DEFS[t].label}</td><td class="dim">alive</td><td><button class="pxb mini" id="viv_${i}" aria-label="Sell ${DEFS[t].label} alive">${prixVivant(t)}</button></td></tr>`).join('')}</table>` : "<p class=\"dim\">Nobody. Put a beast to sleep with the tranquiliser rifle and head back to camp: it will turn up here.</p>"}`;
})(ongletGibier);
lieGibier = (de => function () { de(); enclos().forEach((t, i) => on('viv_' + i, () => { vendsVivant(i); showChasse(); })); })(lieGibier);
