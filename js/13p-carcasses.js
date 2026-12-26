// ================= Carcasses : examiner, prélever, charger, rapporter, vendre =================
// Une bête abattue reste au sol. Ce qu'elle vaut dépend du tir : où, avec quoi, combien de fois, et depuis quand.
let SAC_GIBIER = 6; // huit avec le séchoir
const PARTS = {
  viande: { nom: 'Viande', verbe: 'Lever la viande', t: 8, k: 0.5, chez: 'adrien' },
  peau: { nom: 'Peau', verbe: 'Dépouiller', t: 10, k: 0.4, chez: 'damien' },
  trophee: { nom: 'Trophée', verbe: 'Prendre le trophée', t: 5, k: 0.6, chez: 'paulin' },
  entiere: { nom: 'Bête entière', verbe: 'La charger entière', t: 3, k: 1.8, chez: 'jonah' }
};
const MOT_VENTE = { adrien: ['Ça nourrira le port. Et ça s’accompagne d’un rouge.', 'Pesée faite. Je ne négocie pas avec quelqu’un qui saigne sur mon tonneau.'], damien: ['Belle peau. Enfin, ce qu’il en reste.', 'Les trous, c’est pour l’aération ?'], paulin: ['Celui-là, je le garde. Je veux dire, je le revends.', 'Une dent pareille, ça se raconte mieux que ça ne se vend.'], jonah: ['Entière ! Tu l’as portée tout seul, avec ce dos ?', 'Je prends tout. La recette, tu ne la sauras pas.'] };
const gibier = () => SAVE.chasse.gibier || (SAVE.chasse.gibier = []);
const trophee = t => /raptor|rex|allo|spino|dilopho|carno/.test(t) ? 'dents et griffes' : /tricera|pachy|parasaur|ankylo|stego/.test(t) ? 'cornes et plaques' : 'crâne';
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
const qualite = q => q >= 85 ? 'intacte' : q >= 60 ? 'correcte' : q >= 35 ? 'abîmée' : 'massacrée';
const prixGibier = g => Math.max(5, Math.round(Math.max(20, DEFS[g.type].cost * 10) * PARTS[g.part].k * g.q / 100 * (g.com || 1) * coursDe(g.type) * (fait('froid') ? 1.15 : 1)));
const nomGibier = g => (g.part === 'trophee' ? 'Trophée (' + trophee(g.type) + ')' : PARTS[g.part].nom) + ', ' + DEFS[g.type].label.toLowerCase();

const examinable = u => !u.alive && u.b && !u.juv && !u.capt && !u.vide && u.mesh && !u.def.trap;
function stepCarcasses(dt) { // la plus proche à portée, et le travail en cours
  const h = CH.h; CH.carc = null; if (!h.alive) return; let best = 1e9;
  for (const u of units) if (examinable(u)) { const d = Math.hypot(u.x - h.x, u.z - h.z) - u.def.radius; if (d < 2.4 && d < best) { best = d; CH.carc = u; } }
  const w = CH.depece; if (!w) return; CH.carc = null;
  if (Math.hypot(h.x - w.x, h.z - w.z) > 1.2 || CH.menace >= 3) { CH.depece = null; say(PARTS[w.part].doux ? 'Tu recules. Elle dort encore.' : 'Tu lâches le couteau. La carcasse attendra.', 3); return; }
  w.t += dt; if ((w.c -= dt) <= 0 && !PARTS[w.part].doux) { w.c = 1.1; snd('chair', w.u.x, w.u.z, 0.6); bruit(h.x, h.z, 8 * WX.hear); if (!SIM) puff(w.u.x, floorY(w.u.x, w.u.z) + 0.5, w.u.z, 0x8e2c25, 2); }
  if (w.t >= w.dur) { CH.depece = null; preleve(w.u, w.part); }
}
function preleve(u, part) {
  const E = etatCarcasse(u), c = E.c; if (c.pris[part] || CH.gibier.length >= SAC_GIBIER) return false;
  const g = { type: u.type, part, q: E[part] }; CH.gibier.push(g); c.pris[part] = 1;
  if (part === 'entiere') { u.vide = true; u.mesh.visible = false; CH.porte = true; }
  else { if (part === 'peau' && u.mesh.userData.mat) u.mesh.userData.mat.color.setHex(0xc98a7a); if (c.pris.viande && c.pris.peau && c.pris.trophee) u.vide = true; }
  say(nomGibier(g) + ' : ' + qualite(g.q) + ', environ ' + prixGibier(g) + ' points au port.', 4.5); snd('recharge'); return true;
}
function commenceDepecage(u, part) {
  if (CH.gibier.length >= SAC_GIBIER) { say('Plus de place : ' + SAC_GIBIER + ' pièces. Il faut rentrer.', 4); return false; }
  CH.depece = { u, part, t: 0, c: 0, dur: PARTS[part].t, x: CH.h.x, z: CH.h.z }; say(PARTS[part].verbe + ' : ne bouge plus.', 3); return true;
}
function examine(u) {
  const E = etatCarcasse(u), c = E.c, plein = CH.gibier.length >= SAC_GIBIER, parts = ['viande', 'peau', 'trophee'];
  if (petite(u) && !CH.porte && !Object.keys(c.pris).length) parts.push('entiere');
  const ligne = (n, q) => `<tr><td>${n}</td><td><span class="jauge"><i style="width:${q}%"></i></span></td><td class="${q >= 60 ? 'bon' : 'mal'}">${qualite(q)}</td></tr>`;
  const constat = [c.coups + (c.coups > 1 ? ' impacts' : ' impact') + (c.plombs ? ', à la chevrotine' : ''), c.ventre ? 'la panse est percée' : 'la panse est saine', c.crane ? 'le crâne a pris' : 'le crâne est intact', c.tard ? 'elle a couru avant de tomber' : 'elle est tombée net', E.min < 1 ? 'encore chaude' : 'morte depuis ' + Math.floor(E.min) + ' min'];
  metsPause(true);
  show('carcasse', `<h2>${u.def.label}</h2><p>${constat.join(' · ')}.</p><table class="etat">${ligne('Viande', E.viande)}${ligne('Peau', E.peau)}${ligne('Trophée (' + trophee(u.type) + ')', E.trophee)}</table>
    <div class="reponses">${parts.map(p => `<button class="pxb" id="car_${p}"${c.pris[p] || plein ? ' disabled' : ''}><b>${PARTS[p].verbe}</b> (${PARTS[p].t} s) <span class="dim">${c.pris[p] ? 'déjà fait' : '≈ ' + prixGibier({ type: u.type, part: p, q: E[p] }) + ' points'}</span></button>`).join('')}</div>
    <p class="dim">Sac : ${CH.gibier.length} / ${SAC_GIBIER}. Rien n'est à toi tant que tu n'es pas rentré au camp.${parts.includes('entiere') ? ' Une bête entière sur le dos te ralentit.' : ''}</p>
    <div class="pied"><button class="pxb go" id="carNon">La laisser</button></div>`, true);
  for (const p of parts) on('car_' + p, () => { metsPause(false); commenceDepecage(u, p); }); on('carNon', () => metsPause(false));
}

// ---- Au retour ----
function rangeGibier(ok) { // le coursier en route livre ce qu'il a déjà chargé
  if (CH.equipe && CH.equipe.course) finCourse(CH.equipe.course); const D = CH.depot || [], L = CH.gibier || []; gibier().push(...D); if (ok) gibier().push(...L); CH.depot = []; CH.livre = D.length; return L; }
function bilanGibier(r) {
  const L = r.gibier || [], coursier = CH && CH.livre ? `<p>Le coursier avait déjà mis ${CH.livre} pièce${CH.livre > 1 ? 's' : ''} au frais.</p>` : ''; if (!L.length) return coursier;
  return coursier + `<p>${r.ok ? 'Au frais : ' : 'Perdu en route : '}${L.map(g => nomGibier(g) + ' (' + qualite(g.q) + ')').join(', ')}.${r.ok ? ' <span class="dim">À vendre dans l’onglet Gibier.</span>' : ''}</p>`;
}
let motGibier = null;
function vendsGibier(i) { // i absent : tout
  const L = gibier(), lot = i === undefined ? L.splice(0) : L.splice(i, 1); if (!lot.length) return 0;
  const p = lot.reduce((s, g) => s + prixGibier(g), 0), q = PARTS[lot[0].part].chez; armu().pts += p; lasseMarche(lot); motGibier = [[q, pick(MOT_VENTE[q])]]; save(); snd('recharge'); return p;
}
function ongletGibier() {
  const L = gibier();
  return `<p class="solde">La chambre froide. <b class="or">${armu().pts} points</b> en poche.</p><p class="dim">Adrien prend la viande, Damien les peaux, Paulin les trophées, Jonah les bêtes entières. Le prix suit l’état : un seul tir bien placé rapporte le plus. ${motCours()}</p>${motGibier ? dialogue(motGibier) : ''}
    ${L.length ? `<table class="etat">${L.map((g, i) => `<tr><td>${nomGibier(g)}</td><td class="dim">${qualite(g.q)}</td><td><button class="pxb mini" id="gv_${i}" aria-label="Vendre ${nomGibier(g)}">${prixGibier(g)}</button></td></tr>`).join('')}</table><div class="achat"><button class="pxb go" id="gTout">Tout vendre, ${L.reduce((s, g) => s + prixGibier(g), 0)} points</button></div>`
      : '<p class="dim">Rien au frais. En chasse, approche d’une bête abattue pour l’examiner.</p>'}`;
}
function lieGibier() { gibier().forEach((g, i) => on('gv_' + i, () => { vendsGibier(i); showChasse(); })); on('gTout', () => { vendsGibier(); showChasse(); }); }
