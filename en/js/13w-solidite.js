// ================= Ménage de la carte graphique et avis des joueurs =================
const VERSION = 'V0.109';
// Les formes retirées de la scène (décor, bêtes, camp) restaient en mémoire. On les libère ;
// si l'une d'elles revient, Three.js la renvoie simplement à la carte graphique.
const gpuVues = new Set();
function menageGpu() {
  const la = new Set(); scene.traverse(o => { if (o.geometry) la.add(o.geometry); });
  for (const g of gpuVues) if (!la.has(g)) { g.dispose(); gpuVues.delete(g); }
  for (const g of la) gpuVues.add(g);
}
setInterval(menageGpu, 1500);

// ---- Donner son avis : un texte que le joueur copie et envoie lui-même, rien ne part tout seul ----
function resumeAvis(texte) {
  const S = SAVE.chasse, r = typeof CH !== 'undefined' && CH && CH.res2 ? CH.res2 : null;
  return ["Dinosaur Battle " + VERSION, "Feedback: " + (texte.trim() || "(nothing written)"),
    "Outings: " + (S.n || 0) + ", chapter: " + ((S.recit && S.recit.chap || 0) + 1),
    r ? "Last outing: " + r.contrat + ', ' + (r.ok ? "successful" : "failed") + ', ' + clock(r.time) + ', ' + r.tirs + ' shots, ' + r.touches + ' hits' : '',
    "Screen: " + innerWidth + ' x ' + innerHeight + (matchMedia('(pointer: coarse)').matches ? ", touch" : ", keyboard") + ', ' + Math.round(fps) + ' images/s'].filter(Boolean).join('\n');
}
function ouvreAvis() {
  let d = $('avis'); if (d) d.remove();
  d = document.createElement('div'); d.id = 'avis';
  d.innerHTML = `<div class="boite"><h2>Your feedback</h2><p>What did you like, what annoyed you, where did you get lost? Copy the message and send it to Guy.</p><textarea id="avisT" rows="5"></textarea><div class="pied"><button class="pxb" id="avisF">Close</button><button class="pxb go" id="avisC">Copy</button></div><p class="dim" id="avisE"></p></div>`;
  document.body.appendChild(d);
  d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('keyup', e => e.stopPropagation());
  $('avisF').onclick = () => d.remove();
  $('avisC').onclick = async () => {
    const t = resumeAvis($('avisT').value);
    try { await navigator.clipboard.writeText(t); $('avisE').textContent = "Copied. Paste it into a message."; } catch (e) { $('avisT').value = t; $('avisT').select(); $('avisE').textContent = "Select the text and copy it by hand."; }
  };
}
