// ================= Chasseuse, événements rares, gags qui te suivent, crédits =================
// ---- Événements : une sortie sur quatre, hors récit et chasse du jour ----
const EVENEMENTS = {
  albinos: { txt: 'Un animal blanc a été vu dans le secteur. Il vaut le triple.', lance() {
    const u = pick(units.filter(u => u.b && !u.juv && !u.def.waterOnly)); if (!u) return; u.albinos = true; u.b.mefiant = 1; if (u.mesh) u.mesh.userData.mat.color.setRGB(2.6, 2.6, 2.5); } },
  migration: { txt: 'Migration. Tout un troupeau traverse le territoire.', lance() { const t = pick(['gallimimus', 'parasaurolophus', 'iguanodon']); ajouteTroupe(t, 9, true); } },
  secousse: { txt: 'Le sol tremble par moments. Les bêtes sont nerveuses.', lance() { CH.secousseT = 25; }, pas(dt) {
    if ((CH.secousseT -= dt) > 0) return; CH.secousseT = rnd(30, 55); shake = Math.max(shake, 0.9); if (!SIM) snd('tonnerre', CH.h.x, CH.h.z, 1); say('Secousse.', 2, 'a');
    for (const u of units) if (u.b && u.alive && !u.capt && (u.b.st === 'calme' || u.b.st === 'mange' || u.b.st === 'repos')) etat(u, 'guet', rnd(3, 6)); } },
};
const _lance4 = lanceChasse;
lanceChasse = function (reg) {
  _lance4(reg); CH.evt = null; if (SIM || !horsRecit(CH.reg) || Math.random() >= 0.25) return;
  CH.evt = pick(Object.keys(EVENEMENTS)); const E = EVENEMENTS[CH.evt]; E.lance(); later(2.5, () => say(E.txt, 6, 'a'));
};
const _pas4 = stepChasse;
stepChasse = function (dt, I) { const r = _pas4(dt, I); if (CH && CH.evt && EVENEMENTS[CH.evt].pas) EVENEMENTS[CH.evt].pas(dt); return r; };
const _compter4 = compter;
compter = function (u, capt) {
  const n = CH.journal.length; _compter4(u, capt); if (CH.journal.length === n || !u.albinos) return;
  const prime = CH.journal[n].pts * 2; CH.bonus += prime; CH.journal[n].nom = 'L\'albinos'; say('L\'albinos. Prime de ' + prime + ' points.', 5);
};

// ---- La dernière sortie te poursuit ----
const GAGS = {
  bredouille: [['guylain', 'Bwarhh. On a retrouvé ta dernière balle. Dans le Kurwa.'], ['guylain', 'Deux sorties sans rien. J\'ai mis un panneau sur le 4x4 : « Ne pas se tenir devant. Ni derrière. »'], ['guylain', 'Trois fois bredouille. Les gallimimus ont demandé à ce que ce soit toi qu\'on envoie.']],
  mort: [['jonah', 'Chéri, te revoilà. On avait déjà partagé tes affaires.'], ['jonah', 'Encore mort ? J\'ai gardé ton assiette froide, c\'est plus simple.'], ['jonah', 'Je ne pleure plus. Je tiens un tableau.']],
  precis: [['lucas', 'Pas une balle perdue. ... Pas mal.'], ['lucas', 'Deux fois. J\'ai écrit un riff. Il est court, comme tes chasses.'], ['lucas', 'Trois fois sans rater. Je commence à te trouver inquiétant.']],
  petit: [['elly', 'Tu as tiré un petit. Je l\'ai noté. Dans le carnet des gens à surveiller.'], ['adrien', 'Un bébé ? Je ne chante pas pour ça.'], ['paulin', 'Encore un petit. Même le Néant avait des limites.']],
};
function retiensGag() {
  const S = SAVE.chasse, type = CH.petits ? 'petit' : !CH.h.alive ? 'mort' : CH.tirs >= 3 && !CH.journal.length ? 'bredouille' : CH.tirs >= 3 && CH.touches >= CH.tirs ? 'precis' : null;
  S.gag = type ? { type, n: S.gag && S.gag.type === type ? Math.min(3, S.gag.n + 1) : 1, neuf: true } : null;
}
const _fin4 = finChasse;
finChasse = function (ok) { const r = _fin4(ok); if (!SIM && !CH.reg.jour) { retiensGag(); save(); } return r; };
const _demarre = demarreChasse;
demarreChasse = function () {
  _demarre(); const g = SAVE.chasse.gag; if (!g || !g.neuf || CH.reg.jour) return; g.neuf = false; save();
  const [qui, txt] = GAGS[g.type][g.n - 1]; later(7, () => say(HEROS_NOM(qui) + ' : « ' + txt + ' »', 8, 'a'));
};
const HEROS_NOM = k => k[0].toUpperCase() + k.slice(1);

// ---- Crédits et licences ----
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
function ouvreCredits() {
  show('credits', `<h2>Crédits</h2><p>Bataille de dinosaures, ${VERSION}.</p><p>Modèles, sons et musique générés par le code du jeu. Code et textes écrits avec l'aide de Claude, une IA d'Anthropic.</p><p>Les personnages et les événements sont fictifs.</p>
    <h3>Three.js</h3><p>Copyright 2010-2023 Three.js Authors, licence MIT.</p><p class="dim">${MIT}</p><div class="pied"><button class="pxb go" id="retour">Retour</button></div>`);
  on('retour', showMenu);
}
