// ================= Que faire d'une bête endormie : du sang, une dent, un collier, un réveil, ou le pire =================
// Elle a un sommeil de 100. Chaque geste l'entame, un coup de feu tout près aussi. À zéro, elle se lève, et elle sait qui c'est.
Object.assign(PARTS, {
  sang: { nom: "Blood", verbe: "Draw blood", t: 4, k: 0, doux: true, eveil: 15 },
  dent: { nom: "Tooth", verbe: "Pull a tooth", t: 5, k: 0, doux: true, eveil: 60 },
  collier: { nom: "Collar", verbe: "Fit a collar", t: 5, k: 0, doux: true, eveil: 20 },
});
const MOTS_DORT = {
  sang: [['jonah', "Two litres are for science. The third is for the sauce."], ['adrien', "I'm noting the blood type. Yours too while we're at it, it'll be quicker later."], ['damien', "Slurp. Sorry. What was the question?"]],
  dent: [['paulin', "A tooth without the beast around it! Every collector's dream. Every dentist's too."], ['damien', "Without anaesthetic, it's a trade. With it, it's theft."], ['guylain', "It'll wake up with a hair on its tongue. Yours. Bwarhh!"]],
  collier: [['vauquelin', "At last, a resident we can locate. I'll be requesting a collar for Paulin."], ['adrien', "I'm opening a file. It already gets better care than you do."], ['guylain', "It has a collar, a number and nobody loves it. Welcome to the port, darling."]],
  acheve: [['adrien', "In its sleep. I'll write “peacefully”. Same as for the care homes."], ['jonah', "It felt nothing. Neither did you, apparently. That's what worries me."], ['damien', "One clean blow to a sleeping animal. There are medals for that. They hand them out at night."]],
  reveille: [['guylain', "You kicked WHAT?"], ['jonah', "I'm putting water on to boil. For it or for you, we'll see."], ['adrien', "I'm getting a form out. I'll leave the cause blank, I have an idea."]],
};
const baseDe = u => Math.max(20, u.def.cost * 10), vivantExige = () => !!(chapitre() && chapitre().vivant || CH.C.vivant);
const dormeuse = u => u.alive && u.b && u.capt && !u.juv && !!u.mesh && !u.def.waterOnly;
const gestesDe = u => u.gestes || (u.gestes = {}), sommeil = u => u.sommeil === undefined ? 100 : u.sommeil;
const primeGeste = { sang: u => Math.round(baseDe(u) * 0.25), collier: u => Math.round(baseDe(u) * 0.35) };
const grosse = u => DEFS[u.type].radius >= 1.6; // avec du sang et un collier en plus, la dent la réveille
const DENT_Q = 65; // une dent seule vaut moins qu'un trophée entier

capture = (de => function (u) { // endormir deux fois la même bête ne paie qu'une fois
  if (u.capt) { u.sommeil = 100; return; } const n = CH.journal.length, deja = u.entree; u.sommeil = 100; de(u); if (deja) { deja.libre = !!gestesDe(u).collier; } else u.entree = CH.journal[n] || null;
  if (!SIM && !u.juv && !u.def.waterOnly && !(SAVE.chasse.vuDort > 1)) { SAVE.chasse.vuDort = (SAVE.chasse.vuDort || 0) + 1; later(3.4, () => { if (CH && u.capt) say("It's asleep. Go closer: you can take samples, fit a collar, wake it up or finish it off.", 5); }); }
})(capture);
compter = (de => function (u, capt) { if (!u.entree) return de(u, capt); if (!capt) perdCapture(u); })(compter);
function perdCapture(u) { const j = u.entree; if (j && j.capt) { j.capt = false; j.libre = false; j.pts = Math.round(j.pts / 1.6); } if (u.collier && !SIM) dit('guylain', "You just shot a collared animal. Science thanks you. It's crying, but it thanks you.", 5); }
function reveille(u, fache) {
  if (!u.capt) return; u.capt = false; u.b.couche = 0; u.b.dose = 0; u.stunT = 0; if (u.an) { u.an.depart = null; u.an.dk = 0; } if (u.entree) u.entree.libre = true; if (CH.depece && CH.depece.u === u) CH.depece = null; if (CH.carc === u) CH.carc = null;
  etat(u, 'calme', 1); u.b.al = 1.2; u.b.look = { x: CH.h.x, z: CH.h.z }; reagir(u, CH.h, true); if (!SIM) { floatText(u, "AWAKE", '#ff6a55'); voixDe(u, isBig(u) ? 'rugit' : 'menace', 1); } if (fache) say("It wakes up, and it has understood.", 3.5);
}
function entame(u, n) { u.sommeil = sommeil(u) - n; if (u.sommeil <= 0) reveille(u, true); }
bruit = (de => function (x, z, r) { const L = r > 20 ? units.filter(u => u.b && u.alive && u.capt && !u.juv && Math.hypot(u.x - x, u.z - z) < r * 0.28) : []; de(x, z, r); for (const u of L) entame(u, 40); })(bruit);

// ---- S'approcher, choisir, faire ----
stepCarcasses = (de => function (dt) {
  de(dt); const h = CH.h; if (CH.pari && time > CH.pari.t) { const P = CH.pari; CH.pari = null; if (h.alive) { CH.bonus += P.n; say(`Alive, twenty seconds after waking that. ${P.n} points, and a doctor's appointment.`, 5); } }
  if (!h.alive || CH.carc || CH.depece) return; let best = 2.4; for (const u of units) if (dormeuse(u) && u.b.couche > 0.9) { const d = Math.hypot(u.x - h.x, u.z - h.z) - u.def.radius; if (d < best) { best = d; CH.carc = u; } }
})(stepCarcasses);
commenceDepecage = (de => function (u, part) {
  if (!PARTS[part].doux) return de(u, part); if (part === 'dent' && CH.gibier.length >= SAC_GIBIER) { say("No room left: " + SAC_GIBIER + " pieces. Time to go back.", 4); return false; }
  CH.depece = { u, part, t: 0, c: 0, dur: PARTS[part].t, x: CH.h.x, z: CH.h.z }; say(PARTS[part].verbe + ": don't move.", 3); return true;
})(commenceDepecage);
preleve = (de => function (u, part) {
  const P = PARTS[part]; if (!P.doux) return de(u, part); const G = gestesDe(u); if (G[part] || !u.capt || !u.alive) return false; G[part] = 1; let t = '';
  if (part === 'dent') { const g = { type: u.type, part: 'trophee', q: DENT_Q }; CH.gibier.push(g); t = "One tooth, about " + prixGibier(g) + " points at the port."; if (DEFS[u.type].team && /oviraptor|gallimimus/.test(u.type)) t = "A bit of beak, for lack of teeth. About " + prixGibier(g) + " points at the port."; }
  else { const n = primeGeste[part](u); CH.bonus += n; t = part === 'sang' ? `Blood sample: ${n} points.` : `Collar fitted: ${n} points. You'll see the species on your map for three outings.`; }
  if (part === 'collier') { poseCollier(u); if (u.entree) u.entree.libre = true; if (!SIM) { const C = SAVE.chasse.colliers = SAVE.chasse.colliers || {}; C[u.type] = 3; save(); } }
  say(t, 4.5); snd('recharge'); if (!SIM) { const m = pick(MOTS_DORT[part]); later(2.2, () => { if (CH) dit(m[0], m[1], 5); }); } entame(u, P.eveil + (part === 'dent' && grosse(u) ? 10 : 0)); return true;
})(preleve);
function acheve(u) {
  if (!u.capt || !u.alive || vivantExige()) return false; const h = CH.h; u.acheve = true; u.b.zone = 'cerveau'; u.b.tard = false; u.b.coups = 1; perdCapture(u); u.capt = false; hurt(u, 1e9, h); u.thud = true; snd('chair', u.x, u.z, 0.9); if (!SIM) puff(u.x, floorY(u.x, u.z) + 0.5, u.z, 0x8e2c25, 4);
  say(u.def.label + ", finished off in its sleep. Meat, hide and trophy intact.", 5); if (!SIM) { const m = pick(MOTS_DORT.acheve); later(2.4, () => { if (CH) dit(m[0], m[1], 5.5); }); } return true;
}
function coupDePied(u) {
  if (!u.capt) return false; if (u.b.tmp !== 'fuit' && !CH.pari) CH.pari = { t: time + 20, n: Math.round(baseDe(u) * 0.4) }; reveille(u, false); say(u.b.tmp === 'fuit' ? "It bolts. The whole neighbourhood will run after it." : "Survive twenty seconds.", 4); const m = pick(MOTS_DORT.reveille); later(2, () => { if (CH) dit(m[0], m[1], 5); });
  if (u.b.tmp === 'fuit') for (const o of units) if (o.b && o.alive && !o.capt && o !== u && o.b.tmp === 'chasse' && hyp(o, u) < 45) { o.b.cible = u; etat(o, 'attaque', 12); } return true;
}
examine = (de => function (u) {
  if (!u.alive || !u.capt) return de(u); const G = gestesDe(u), S = Math.max(0, sommeil(u)), plein = CH.gibier.length >= SAC_GIBIER, viv = vivantExige(), prix = prixGibier({ type: u.type, part: 'trophee', q: DENT_Q });
  const etatS = S > 70 ? "deep" : S > 35 ? "light" : "one eyelid is already moving", B = (id, t, s, off, c = '') => `<button class="pxb ${c}" id="dor_${id}"${off ? ' disabled' : ''}><b>${t}</b> <span class="dim">${s}</span></button>`, cout = p => PARTS[p].eveil + (p === 'dent' && grosse(u) ? 10 : 0);
  metsPause(true); show('carcasse', `<h2>${u.def.label}, asleep</h2><table class="etat"><tr><td>Sleep</td><td><span class="jauge"><i style="width:${S}%"></i></span></td><td class="${S > 35 ? 'bon' : 'mal'}">${etatS}</td></tr></table>
    <div class="reponses">${B('sang', PARTS.sang.verbe, G.sang ? "already done" : `+${primeGeste.sang(u)} points, sleep -${cout('sang')}`, G.sang)}${B('dent', PARTS.dent.verbe, G.dent ? "already done" : `≈ ${prix} points at the port, sleep -${cout('dent')}`, G.dent || plein)}${B('collier', PARTS.collier.verbe, G.collier ? "already done" : `+${primeGeste.collier(u)} points, sleep -${cout('collier')}. Tracked for three outings, but free`, G.collier)}${B('reveil', "Kick it awake", u.b.tmp === 'fuit' ? "it draws predators away" : `+${Math.round(baseDe(u) * 0.4)} points if you survive twenty seconds`, false)}${B('acheve', "Finish it off", viv ? "the contract wants it alive" : "perfect carcass, capture bonus lost", viv, 'non')}</div>
    <p class="dim">${G.collier ? "With its collar, it will stay free." : "Leave it, and it goes to the pen when you return to camp."} At zero, it wakes up. So does a gunshot close by.</p><div class="pied"><button class="pxb go" id="carNon">Let it sleep</button></div>`, true);
  for (const p of ['sang', 'dent', 'collier']) on('dor_' + p, () => { metsPause(false); commenceDepecage(u, p); }); on('dor_reveil', () => { metsPause(false); coupDePied(u); }); on('dor_acheve', () => { metsPause(false); acheve(u); }); on('carNon', () => metsPause(false));
})(examine);

// ---- Le collier : on le voit sur la bête, et on la retrouve aux sorties suivantes ----
function dosA(m, z) { // hauteur du dos à cet endroit, dans le repère de la bête
  const inv = new THREE.Matrix4().copy(m.matrixWorld).invert(), M4 = new THREE.Matrix4(), v = new THREE.Vector3(); let y = 0;
  m.traverse(o => { if (!o.isMesh) return; const A = o.geometry.attributes.position; M4.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(M4); if (Math.abs(v.x) < 0.25 && Math.abs(v.z - z) < 0.2 && v.y > y) y = v.y; } }); return y - 0.03;
}
function poseBalise(u, sur, q, y, z) {
  const H = u.balise = new THREE.Group(), or = new THREE.MeshLambertMaterial({ color: 0xff7a1f, emissive: 0x7a2c00 }), noir = new THREE.MeshLambertMaterial({ color: 0x23262f }), pz = (geo, m, h) => { const o = new THREE.Mesh(geo, m); o.position.y = h; H.add(o); };
  pz(new THREE.BoxGeometry(q * 1.3, q * 0.6, q * 1.3), or, q * 0.2); pz(new THREE.CylinderGeometry(q * 0.07, q * 0.1, q * 2.4, 5), noir, q * 1.6); pz(new THREE.SphereGeometry(q * 0.3, 8, 6), or, q * 2.9); H.position.set(0, y, z); sur.add(H);
}
function poseCollier(u) { // serré sur l'épaisseur réelle du cou, mesurée sur ses sommets
  u.collier = true; CH.colliers = (CH.colliers || []).concat(u); const C = u.ud.cou, T = u.ud.head; if (!u.mesh) return; u.mesh.updateMatrixWorld(true); if (!C || !T) { poseBalise(u, u.mesh, 0.12, dosA(u.mesh, -0.5), -0.5); return; }
  const inv = new THREE.Matrix4().copy(C.matrixWorld).invert(), d = T.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv); d.x = 0; const L = d.length() || 1, k = 0.42, v = new THREE.Vector3(), m4 = new THREE.Matrix4(), P = []; d.normalize();
  const lit = o => { if (o === T) return; if (o.isMesh) { const A = o.geometry.attributes.position; m4.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m4); const t = v.dot(d); P.push([Math.abs(t - L * k), v.x, v.y - d.y * t, v.z - d.z * t]); } } o.children.forEach(lit); }; lit(C); if (!P.length) return;
  P.sort((a, b) => a[0] - b[0]); const Q = P.slice(0, Math.max(24, P.length * 0.06 | 0)), rx = Math.max(...Q.map(q => Math.abs(q[1]))), g = new THREE.Group(), r = rx * 1.14, haut = Math.min(1.25, Math.max(...Q.map(q => Math.hypot(q[2], q[3]))) / rx);
  const a = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 6, 18), new THREE.MeshLambertMaterial({ color: 0xff7a1f })), c = new THREE.Mesh(new THREE.BoxGeometry(r * 0.5, r * 0.36, r * 0.36), new THREE.MeshLambertMaterial({ color: 0x23262f })); a.scale.y = haut; c.position.y = r * haut * 1.05; g.add(a, c);
  const Z = d, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3().crossVectors(Z, X); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); g.position.copy(d).multiplyScalar(L * k); C.add(g); u.colG = g;
  const B = u.ud.anat; if (L < r * 1.7 && B) { const z = B.bl * (B.garde === 'voile' ? 0.98 : 0.3); poseBalise(u, u.mesh, Math.max(0.12, B.bw * 0.3), dosA(u.mesh, z), z); } else poseBalise(u, g, r * 0.5, r * haut, 0); // cou caché par une collerette : la balise va sur le garrot
}
demarreChasse = (de => function (...a) {
  const r = de(...a), C = SAVE.chasse.colliers; if (SIM || !C || !CH || CH.reg.contrat === 'apprendre') return r; const vus = [];
  for (const t of Object.keys(C)) { const u = units.find(u => u.b && u.type === t && u.alive && !u.juv); if (!u) continue; poseCollier(u); vus.push(u.def.label.toLowerCase()); if (--C[t] <= 0) delete C[t]; }
  if (vus.length) { save(); later(9, () => { if (CH && !CH.fini) say("Collar signal: " + vus.join(', ') + ". Orange dot on the map and compass.", 5); }); } return r;
})(demarreChasse);
