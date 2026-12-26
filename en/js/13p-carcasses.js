// ================= Carcasses : examiner, prélever, charger, rapporter, vendre =================
// Une bête abattue reste au sol. Ce qu'elle vaut dépend du tir : où, avec quoi, combien de fois, et depuis quand.
let SAC_GIBIER = 6; // huit avec le séchoir
const PARTS = {
  viande: { nom: "Meat", verbe: "Take the meat", t: 8, k: 0.5, chez: 'adrien' },
  peau: { nom: "Skin", verbe: "Skin it", t: 10, k: 0.4, chez: 'damien' },
  trophee: { nom: "Trophy", verbe: "Take the trophy", t: 5, k: 0.6, chez: 'paulin' },
  entiere: { nom: "Whole animal", verbe: "Load it whole", t: 3, k: 1.8, chez: 'jonah' }
};
const MOT_VENTE = { adrien: ["That'll feed the port. And it goes with a red.", "Weighed. I don't haggle with someone bleeding on my barrel."], damien: ["Nice hide. Well, what's left of it.", "The holes, are they for ventilation?"], paulin: ["I'm keeping this one. I mean, I'm reselling it.", "A tooth like that is better for telling than selling."], jonah: ["Whole! You carried it alone, with that back?", "I'll take it all. You'll never know the recipe."] };
const gibier = () => SAVE.chasse.gibier || (SAVE.chasse.gibier = []);
const trophee = t => /raptor|rex|allo|spino|dilopho|carno/.test(t) ? "teeth and claws" : /tricera|pachy|parasaur|ankylo|stego/.test(t) ? "horns and plates" : "skull";
const petite = u => u.def.radius <= 0.9;

// Noter l'état, une fois, au premier examen. Le temps qui passe abîme ensuite la viande.
function carcasse(u) {
  if (u.carc) return u.carc; const b = u.b || {};
  return u.carc = { coups: b.coups || 1, plombs: !!b.plombs, zone: b.zone, tard: !!b.tard, ventre: !!b.ventre, crane: !!b.crane, mort: time - (u.dead || 0), pris: {} };
}
function etatCarcasse(u) {
  const c = carcasse(u), min = Math.max(0, time - c.mort) / 60, trop = Math.max(0, c.coups - 1);
  const viande = clamp(100 - (c.ventre ? 45 : 0) - (c.tard ? 20 : 0) - trop * 4 - Math.floor(min) * 6, 10, 100);
  const peau = clamp(100 - trop * 9 - (c.plombs ? 35 : 0) - (c.ventre ? 10 : 0), 10, 100);
  const tro = clamp(100 - (c.crane ? 60 : 0) - (c.plombs ? 15 : 0), 10, 100);
  return { viande: Math.round(viande), peau: Math.round(peau), trophee: Math.round(tro), entiere: Math.round((viande + peau + tro) / 3), min, c };
}
const qualite = q => q >= 85 ? 'intact' : q >= 60 ? 'decent' : q >= 35 ? "damaged" : "butchered";
const prixGibier = g => Math.max(5, Math.round(Math.max(20, DEFS[g.type].cost * 10) * PARTS[g.part].k * g.q / 100 * (g.com || 1) * coursDe(g.type) * (fait('froid') ? 1.15 : 1)));
const nomGibier = g => (g.part === 'trophee' ? "Trophy (" + trophee(g.type) + ')' : PARTS[g.part].nom) + ', ' + DEFS[g.type].label.toLowerCase();

const examinable = u => !u.alive && u.b && !u.juv && !u.capt && !u.vide && u.mesh && !u.def.trap;
function stepCarcasses(dt) { // la plus proche à portée, et le travail en cours
  const h = CH.h; CH.carc = null; if (!h.alive) return; let best = 1e9;
  for (const u of units) if (examinable(u)) { const d = Math.hypot(u.x - h.x, u.z - h.z) - u.def.radius; if (d < 2.4 && d < best) { best = d; CH.carc = u; } }
  const w = CH.depece; if (!w) return; CH.carc = null;
  if (Math.hypot(h.x - w.x, h.z - w.z) > 1.2 || CH.menace >= 3) { CH.depece = null; say(PARTS[w.part].doux ? "You step back. It is still asleep." : "You drop the knife. The carcass will wait.", 3); return; }
  w.t += dt; if ((w.c -= dt) <= 0 && !PARTS[w.part].doux) { w.c = 1.1; snd('chair', w.u.x, w.u.z, 0.6); bruit(h.x, h.z, 8 * WX.hear); if (!SIM) puff(w.u.x, floorY(w.u.x, w.u.z) + 0.5, w.u.z, 0x8e2c25, 2); }
  if (w.t >= w.dur) { CH.depece = null; preleve(w.u, w.part); }
}
function preleve(u, part) {
  const E = etatCarcasse(u), c = E.c; if (c.pris[part] || CH.gibier.length >= SAC_GIBIER) return false;
  const g = { type: u.type, part, q: E[part] }; CH.gibier.push(g); c.pris[part] = 1;
  if (part === 'entiere') { u.vide = true; u.mesh.visible = false; CH.porte = true; }
  else { if (part === 'peau' && u.mesh.userData.mat) u.mesh.userData.mat.color.setHex(0xc98a7a); if (c.pris.viande && c.pris.peau && c.pris.trophee) u.vide = true; }
  say(nomGibier(g) + ": " + qualite(g.q) + ", about " + prixGibier(g) + " points at the port.", 4.5); snd('recharge'); return true;
}
function commenceDepecage(u, part) {
  if (CH.gibier.length >= SAC_GIBIER) { say("No room left: " + SAC_GIBIER + " pieces. Time to go back.", 4); return false; }
  CH.depece = { u, part, t: 0, c: 0, dur: PARTS[part].t, x: CH.h.x, z: CH.h.z }; say(PARTS[part].verbe + ": don't move.", 3); return true;
}
function examine(u) {
  const E = etatCarcasse(u), c = E.c, plein = CH.gibier.length >= SAC_GIBIER, parts = ['viande', 'peau', 'trophee'];
  if (petite(u) && !CH.porte && !Object.keys(c.pris).length) parts.push('entiere');
  const ligne = (n, q) => `<tr><td>${n}</td><td><span class="jauge"><i style="width:${q}%"></i></span></td><td class="${q >= 60 ? 'bon' : 'mal'}">${qualite(q)}</td></tr>`;
  const constat = [c.coups + (c.coups > 1 ? ' hits' : ' hit') + (c.plombs ? ", with buckshot" : ''), c.ventre ? "the gut is pierced" : "the gut is intact", c.crane ? "the skull was hit" : "the skull is intact", c.tard ? "it ran before falling" : "it dropped on the spot", E.min < 1 ? "still warm" : "dead for " + Math.floor(E.min) + ' min'];
  metsPause(true);
  show('carcasse', `<h2>${u.def.label}</h2><p>${constat.join(' · ')}.</p><table class="etat">${ligne("Meat", E.viande)}${ligne("Skin", E.peau)}${ligne("Trophy (" + trophee(u.type) + ')', E.trophee)}</table>
    <div class="reponses">${parts.map(p => `<button class="pxb" id="car_${p}"${c.pris[p] || plein ? ' disabled' : ''}><b>${PARTS[p].verbe}</b> (${PARTS[p].t} s) <span class="dim">${c.pris[p] ? "already done" : '≈ ' + prixGibier({ type: u.type, part: p, q: E[p] }) + ' points'}</span></button>`).join('')}</div>
    <p class="dim">Bag: ${CH.gibier.length} / ${SAC_GIBIER}. Nothing is yours until you're back at camp.${parts.includes('entiere') ? " A whole animal on your back slows you down." : ''}</p>
    <div class="pied"><button class="pxb go" id="carNon">Leave it</button></div>`, true);
  for (const p of parts) on('car_' + p, () => { metsPause(false); commenceDepecage(u, p); }); on('carNon', () => metsPause(false));
}

// ---- Au retour ----
function rangeGibier(ok) { // le coursier en route livre ce qu'il a déjà chargé
  if (CH.equipe && CH.equipe.course) finCourse(CH.equipe.course); const D = CH.depot || [], L = CH.gibier || []; gibier().push(...D); if (ok) gibier().push(...L); CH.depot = []; CH.livre = D.length; return L; }
function bilanGibier(r) {
  const L = r.gibier || [], coursier = CH && CH.livre ? `<p>The courier had already put ${CH.livre} piece${CH.livre !== 1 ? 's' : ''} in the cold room.</p>` : ''; if (!L.length) return coursier;
  return coursier + `<p>${r.ok ? "In the cold room: " : "Lost on the way: "}${L.map(g => nomGibier(g) + ' (' + qualite(g.q) + ')').join(', ')}.${r.ok ? " <span class=\"dim\">For sale in the Game tab.</span>" : ''}</p>`;
}
let motGibier = null;
function vendsGibier(i) { // i absent : tout
  const L = gibier(), lot = i === undefined ? L.splice(0) : L.splice(i, 1); if (!lot.length) return 0;
  const p = lot.reduce((s, g) => s + prixGibier(g), 0), q = PARTS[lot[0].part].chez; armu().pts += p; lasseMarche(lot); motGibier = [[q, pick(MOT_VENTE[q])]]; save(); snd('recharge'); return p;
}
function ongletGibier() {
  const L = gibier();
  return `<p class="solde">The cold room. <b class="or">${armu().pts} points</b> in your pocket.</p><p class="dim">Adrien takes the meat, Damien the hides, Paulin the trophies, Jonah whole animals. The price follows the condition: one well-placed shot pays best. ${motCours()}</p>${motGibier ? dialogue(motGibier) : ''}
    ${L.length ? `<table class="etat">${L.map((g, i) => `<tr><td>${nomGibier(g)}</td><td class="dim">${qualite(g.q)}</td><td><button class="pxb mini" id="gv_${i}" aria-label="Sell ${nomGibier(g)}">${prixGibier(g)}</button></td></tr>`).join('')}</table><div class="achat"><button class="pxb go" id="gTout">Sell everything, ${L.reduce((s, g) => s + prixGibier(g), 0)} points</button></div>`
      : "<p class=\"dim\">Nothing in the cold room. While hunting, walk up to a dead animal to examine it.</p>"}`;
}
function lieGibier() { gibier().forEach((g, i) => on('gv_' + i, () => { vendsGibier(i); showChasse(); })); on('gTout', () => { vendsGibier(); showChasse(); }); }
