// ================= Reliques : l'histoire de l'île, à ramasser sur place =================
// Des cassettes, des tombes, des objets. Chacun se lit devant, et quelqu'un le commente.
const RELIQUES = [
  { id: 'k7a', f: 'cassette', nom: "Tape \"One\"", qui: 'paulin', mot: "Twelve years, and the tape still holds. My speaker gave up in June.",
    txt: "Elly's voice: \"There are five of us, we have three months of supplies and Jules brought an accordion. If this tape reaches you, burn the accordion.\"" },
  { id: 'borne', f: 'borne', nom: "Drilling marker", qui: 'adrien', mot: "Borehole number three. We'd like to know what they found in one and two.",
    txt: "Concrete and a brass plate: \"Offshore Gas Company. Borehole no. 3, 1961. No smoking.\"" },
  { id: 'gourde', f: 'gourde', nom: "Garrison flask", qui: 'vauquelin', mot: "Morel. He owed me two packs of tobacco. I'll let him off.",
    txt: "Scratched with a knife: \"Private Morel. If the commander says it's a smell, it's a smell.\"" },
  { id: 'lettre', f: 'lettre', nom: "Unsent letter", qui: 'jonah', mot: "\"Lizards\". Darling, a lizard is something you put on the grill. These ones put you on it.",
    txt: "\"Mum, we drilled into a pocket under the volcano and the foreman says it's nothing. The lizards here are very big. I'd send you one, but it won't fit in the parcel.\"" },
  { id: 'casque', f: 'casque', nom: "Split drilling helmet", qui: 'pib', mot: "Commercially, a fizzy well interests me. That doesn't mean I'm going near it.",
    txt: "\"Mrs Pellerin, engineer.\" Inside, in grease pencil: \"Well 3 is breathing. You don't plug something that breathes.\"" },
  { id: 'affiche', f: 'affiche', nom: "Faded poster", qui: 'guylain', mot: "\"Vote wisely\", she could have written. Too bad for her, it's taken.",
    txt: "A stern face under a white helmet: \"Vote Pellerin. For a closed well.\" Someone drew a moustache on her." },
  { id: 'tombe', f: 'tombe', nom: "Grave beside the path", qui: 'guylain', mot: "He was barely thirty. Bwar... No. Not here.",
    txt: "A plank and some pebbles: \"Jules Amand, geologist. Caught in time on day 31. Not on day 58.\"" },
  { id: 'photo', f: 'lettre', nom: "Warped photo", qui: 'vauquelin', mot: "I should have been in it.",
    txt: "Five people laughing in front of a jeep loaded with crates. On the back, in round handwriting: \"Departure. The commander refused to be in the photo.\"" },
  { id: 'registre', f: 'lettre', nom: "Garrison logbook", qui: 'adrien', mot: "The logbook stops there. I know that kind of page. I'd rather not turn it twice.",
    txt: "\"Black Gorge. First night: eleven men, eleven rations, good morale. Fire hard to light. It keeps going out by itself.\"" },
  { id: 'k7b', f: 'cassette', nom: "Tape \"Two\"", qui: 'lucas', mot: "... That tyrannosaurus has an ear.",
    txt: "An accordion, off key. A very low growl. No more accordion. Jules's voice, very quiet: \"He didn't like it.\"" },
  { id: 'geode', f: 'caisse', nom: "Crate marked Géode", qui: 'paulin', mot: "It was a legal order. Well, an order. Jonah, did you keep the paperwork?",
    txt: "Straw, and an invoice: \"Twelve decorative skulls, shipped by cargo. Non-profit organisation.\"" },
  { id: 'k7c', f: 'cassette', nom: "Tape \"Three\"", qui: 'damien', mot: "Good beast. Slurp. No, that's my eyes this time.",
    txt: "Elly, whispering: \"When the big male growls, don't shoot. He's counting his young and he won't find them. Give him time to count.\"" },
];
const relTrouvees = () => SAVE.chasse.reliques || (SAVE.chasse.reliques = {});
const RELIQUE_FORMES = {
  cassette(put) { put(Box(0.7, 0.14, 0.45), 0x23262f, 0, 0.42, 0); put(Box(0.5, 0.02, 0.2), 0xf4e8c1, 0, 0.5, 0); put(Box(0.9, 0.35, 0.7), 0x744630, 0, 0.18, 0); },
  borne(put) { put(Box(0.6, 1.1, 0.6), 0x84848e, 0, 0.55, 0); put(Box(0.45, 0.35, 0.04), 0xf2c14e, 0, 0.8, 0.31); },
  gourde(put) { put(new THREE.CylinderGeometry(0.22, 0.26, 0.5, 8), 0x4c7a35, 0, 0.3, 0).rotation.z = 0.5; put(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 6), 0x1a1c2c, -0.15, 0.58, 0); },
  lettre(put) { put(Box(0.7, 0.3, 0.6), 0x6e6e78, 0, 0.15, 0); put(Box(0.5, 0.04, 0.36), 0xf4e8c1, 0, 0.33, 0).rotation.y = 0.4; put(Box(0.2, 0.14, 0.2), 0x5d3b2a, 0.15, 0.4, -0.05); },
  casque(put) { put(new THREE.SphereGeometry(0.36, 8, 5, 0, 6.3, 0, 1.6), 0xf4e8c1, 0, 0.18, 0); put(Box(0.9, 0.08, 0.9), 0xf4e8c1, 0, 0.18, 0); put(Box(0.05, 0.3, 0.4), 0x1a1c2c, 0.1, 0.4, 0.15); },
  affiche(put) { [-0.5, 0.5].forEach(x => put(Box(0.1, 1.5, 0.1), 0x5d3b2a, x, 0.75, 0)); put(Box(1.2, 0.85, 0.06), 0xead09a, 0, 1.25, 0.04); put(Box(0.5, 0.45, 0.02), 0x8a5a3a, 0, 1.3, 0.09); },
  tombe(put) { put(Box(0.12, 1.2, 0.12), 0x744630, 0, 0.6, 0); put(Box(0.7, 0.14, 0.12), 0x744630, 0, 0.9, 0); [[-0.3, 0.4], [0.25, 0.55], [0, 0.8]].forEach(([x, z]) => put(new THREE.DodecahedronGeometry(0.2, 0), 0x9a9aa2, x, 0.12, z)); },
  caisse(put) { put(Box(0.9, 0.55, 0.7), 0x8a5a3a, 0, 0.28, 0); put(Box(0.94, 0.08, 0.74), 0x3b6d8f, 0, 0.4, 0); put(Box(0.4, 0.2, 0.3), 0xead09a, 0.05, 0.6, 0); },
};
LIEUX.relique = { nom: "Relic", ic: '✦', c: '#ffd35c', r: 2.6, e: "examine",
  forme(put, l) { RELIQUE_FORMES[RELIQUES.find(r => r.id === l.id).f](put); [1.6, 1.9].forEach((y, i) => put(Box(0.14 - i * 0.04, 0.14 - i * 0.04, 0.14 - i * 0.04), 0xffe08a, 0.55, y, 0)); },
  agir(l) { l.fait = true; if (l.m) scene.remove(l.m); relTrouvees()[l.id] = 1; save(); snd('clic'); ouvreRelique(l.id); } };
const texteRelique = R => `<p class="page">${R.txt}</p>${dialogue([[R.qui, R.mot]])}`;
function ouvreRelique(id) {
  if (SIM) return; const R = RELIQUES.find(r => r.id === id), n = Object.keys(relTrouvees()).length; metsPause(true);
  show('relique', `<h2>${R.nom}</h2>${texteRelique(R)}<p class="dim">${n} relic(s) of ${RELIQUES.length}. Read them again at the port, under Notebook, The island.</p><div class="pied"><button class="pxb go" id="relOk">Continue</button></div>`, true);
  on('relOk', () => metsPause(false));
}
const blocReliques = () => { const L = RELIQUES.filter(r => relTrouvees()[r.id]); return pli(`Relics of the island: ${L.length} of ${RELIQUES.length}`, L.length ? L.map(r => `<h3>${r.nom}</h3>${texteRelique(r)}`).join('') : "<p class=\"dim\">Tapes, graves and abandoned objects are waiting in the vast regions. Start at the foot of the big landmarks.</p>"); };

// Trois par sortie au plus : une au pied du repère, les autres perdues dans le territoire.
function initReliques() {
  CH.rel = []; if (SIM || MAP < 60 || CH.reg.contrat === 'apprendre') return;
  const reste = RELIQUES.filter(r => !relTrouvees()[r.id]).sort(() => Math.random() - 0.5), B = MAP - 14, C = CH.camp, L = CH.repere;
  for (const r of reste.slice(0, 3)) {
    let p = null;
    if (L && !CH.rel.length) p = placeLibre(i => { const a = L.face + rnd(-0.5, 0.5) + (i > 60 ? rnd(6.28) : 0), d = 13 + i * 0.05; return [L.x + Math.sin(a) * d, L.z + Math.cos(a) * d]; }, 0.6, 200);
    if (!p) p = placeLibre(() => { const x = rnd(-B, B), z = rnd(-B, B); return Math.hypot(x - C.x, z - C.z) > 30 && CH.rel.every(o => Math.hypot(o.x - x, o.z - z) > 40) ? [x, z] : [999, 0]; }, 0.7);
    if (!p) continue; const l = { k: 'relique', id: r.id, x: p[0], z: p[1], fait: false }; poseLieu(l); CH.rel.push(l);
  }
}
function stepReliques() {
  const h = CH.h; if (h.alive && !CH.pres) CH.pres = (CH.rel || []).find(l => !l.fait && Math.hypot(l.x - h.x, l.z - h.z) < LIEUX.relique.r) || null;
}
