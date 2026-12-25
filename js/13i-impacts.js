// ================= Impacts : anatomie, protections, blessures =================
// Le rayon touche d'abord la peau, sur la forme réelle de l'animal. On regarde ensuite
// s'il atteint un organe : des ellipsoïdes fixés au corps, plus ou moins profonds.
// L'anatomie (ud.anat) est donnée par le modèle, en mètres, dans le repère de l'animal.
const anatomie = (o, k) => { // k : cotes du tronc et de la tête
  const { by, bh, bw, bl, hh, hw, hl, hump = 0 } = k, y = by + hump * 0.4;
  return Object.assign(k, { garde: o.dome ? 'dome' : o.frill ? 'collerette' : o.armor ? 'cuirasse' : o.plates ? 'plaque' : o.sail ? 'voile' : '',
    coeur: [[0, y - bh * 0.2, bl * 0.46], [bw * 0.3, bh * 0.24, bl * 0.13]], poumon: [[0, y + bh * 0.18, bl * 0.34], [bw * 0.62, bh * 0.46, bl * 0.3]], cerveau: [[0, hh * 0.22, -hl * 0.02], [hw * 0.13, hh * 0.12, hl * 0.11]] });
};
// Dégâts immédiats (m), hémorragie en multiple des dégâts de l'arme (p) étalée sur s secondes, dose de fléchette (d)
const ZONES_TIR = {
  cerveau: { nom: 'CERVEAU', au: 'au cerveau', m: 6, p: 0, s: 1, d: 1.5, vital: true }, coeur: { nom: 'CŒUR', au: 'au cœur', m: 3, p: 3, s: 9, d: 1.5, vital: true }, poumon: { nom: 'POUMON', au: 'au poumon', m: 1.2, p: 2.2, s: 24, d: 1.2, vital: true },
  cou: { nom: 'COU', au: 'au cou', m: 1.1, p: 1.6, s: 18, d: 1.5, vital: true }, crane: { nom: 'CRÂNE', au: 'au crâne', m: 1.5, p: 0, s: 1, d: 0.8, os: true }, ventre: { nom: 'VENTRE', au: 'au ventre', m: 0.8, p: 1.3, s: 45, d: 1 },
  corps: { nom: 'MUSCLE', au: 'dans le muscle', m: 1, p: 0.3, s: 20, d: 1 }, patte: { nom: 'PATTE', au: 'à la patte', m: 0.7, p: 0, s: 1, d: 0.9 }, queue: { nom: 'QUEUE', au: 'à la queue', m: 0.55, p: 0, s: 1, d: 0.7 },
  collerette: { nom: 'COLLERETTE', au: 'dans la collerette', m: 0.3, p: 0, s: 1, d: 0.2, os: true, dur: true }, dome: { nom: 'DÔME', au: 'sur le dôme', m: 0.15, p: 0, s: 1, d: 0.1, os: true, dur: true }, cuirasse: { nom: 'CUIRASSE', au: 'dans la cuirasse', m: 0.35, p: 0, s: 1, d: 0.15, os: true, dur: true },
  plaque: { nom: 'PLAQUE', au: 'dans une plaque', m: 0.3, p: 0, s: 1, d: 0.3, os: true }, voile: { nom: 'VOILE', au: 'dans la voile', m: 0.25, p: 0.5, s: 20, d: 0.3 }, ricochet: { nom: 'RICOCHET', au: 'par ricochet', m: 0.05, p: 0, s: 1, d: 0, os: true },
};
const POINT_FAIBLE = {
  gallimimus: 'Derrière l\'épaule. Le cou est vital, mais très fin.', parasaurolophus: 'Les poumons, larges, derrière l\'épaule. La crête est creuse.', iguanodon: 'Derrière l\'épaule, sous la ligne du dos.', oviraptor: 'Le corps. À cette taille, tout compte.', compy: 'Le toucher suffit.',
  triceratops: 'Le flanc, derrière l\'épaule. De face, la collerette est un mur d\'os.', stegosaurus: 'Le bas du flanc. Les plaques du dos arrêtent les balles.', ankylosaurus: 'Le ventre, en tirant accroupi. La cuirasse fait ricocher tout ce qui frôle.', pachycephalosaurus: 'Le flanc. Surtout pas le dôme.', brachiosaurus: 'Le cœur est loin sous la peau : fusil à lunette.',
  raptor: 'Le poitrail quand il vient, le flanc quand il tourne.', deinonychus: 'Le poitrail quand il vient, le flanc quand il tourne.', dilophosaurus: 'Le poitrail ou le cou.', allosaurus: 'Derrière l\'épaule. Une patte touchée te laisse le temps de recharger.', trex: 'Le cœur et les poumons, de côté. Son cerveau est minuscule dans un crâne énorme.', spinosaurus: 'Sous la voile, derrière l\'épaule. Tirer dans la voile ne sert à rien.',
};
Object.assign(SND, {
  ricochet: (t, v) => { noise(t, 0.05, v * 0.4, 'highpass', 3000); tone(t + 0.02, 0.35, v * 0.2, 'sine', 2600, 900); },
  os: (t, v) => { noise(t, 0.06, v * 0.6, 'bandpass', 1800, 600); tone(t, 0.09, v * 0.3, 'square', 420, 160); },
  chair: (t, v) => { noise(t, 0.12, v * 0.5, 'lowpass', 500, 160); tone(t, 0.12, v * 0.3, 'sine', 130, 60); },
});
const _im = new THREE.Matrix4(), _io = new THREE.Vector3(), _id = new THREE.Vector3(), _ip = new THREE.Vector3(), _in = new THREE.Vector3();
function entreeOrgane(obj, o, d, E, q) { // distance à laquelle le rayon entre dans l'organe, au delà de la peau (q)
  const [c, r] = E; _im.copy(obj.matrixWorld).invert(); _io.copy(o).applyMatrix4(_im); _id.copy(d).transformDirection(_im); const e = obj.matrixWorld.getMaxScaleOnAxis(), k = 1 / e; // distances du monde
  const ox1 = (_io.x - c[0]) / r[0], oy = (_io.y - c[1]) / r[1], oz = (_io.z - c[2]) / r[2], dx = _id.x * k / r[0], dy = _id.y * k / r[1], dz = _id.z * k / r[2];
  const A = dx * dx + dy * dy + dz * dz, B = ox1 * dx + oy * dy + oz * dz, D = B * B - A * (ox1 * ox1 + oy * oy + oz * oz - 1); if (D < 0) return null; const s = Math.sqrt(D), t1 = (-B - s) / A, t2 = (-B + s) / A; return t2 < q ? null : Math.max(t1, q);
}
function analyseImpact(u, zone, I, o, d) { // zone : tete, corps, patte ou queue d'après la pièce touchée
  const a = u.ud.anat, perce = !!CH.A.perce && !(CH.freine < 0.5), prof = CH.A.pen * (CH.freine === undefined ? 1 : CH.freine) * (ECH[u.type] || 1); // mètres de chair traversés
  if (!a || !I) return zone === 'tete' ? 'crane' : zone;
  const tete = u.ud.head, atteint = (obj, E, max) => { const t = entreeOrgane(obj, o, d, E, I.distance); return t !== null && t - I.distance <= max; };
  _in.copy(I.face.normal).transformDirection(I.object.matrixWorld); const cos = Math.abs(_in.dot(d));
  _ip.copy(I.point).applyMatrix4(_im.copy((zone === 'tete' ? tete : u.mesh).matrixWorld).invert()); const { x, y, z } = _ip;
  if (zone === 'tete') {
    let g = ''; if (a.garde === 'collerette' && Math.hypot(x, y - a.hh * 0.35) > a.hh * 0.75 && z < a.hl * 0.3) g = 'collerette'; if (a.garde === 'dome' && y > a.hh * 0.3 && z < a.hl * 0.6) g = 'dome'; if (a.garde === 'cuirasse') g = 'cuirasse';
    if (g && !perce) return cos < 0.45 ? 'ricochet' : g; if (atteint(tete, a.cerveau, prof * 0.45 * (g ? 0.7 : 1))) return 'cerveau'; if (g) return g;
    return u.def.radius > 1.5 && cos < 0.28 && !perce ? 'ricochet' : 'crane';
  }
  if (zone === 'queue') return 'queue';
  let g = ''; if (zone === 'corps') { if (a.garde === 'cuirasse' && y > a.by - a.bh * 0.3) g = 'cuirasse'; if (a.garde === 'plaque' && y > a.by + a.bh * 0.95 + a.hump) return 'plaque'; if (a.garde === 'voile' && y > a.by + a.bh * 1.0) return 'voile'; }
  if (g && !perce) return cos < 0.4 ? 'ricochet' : g;
  const p = prof + (zone === 'patte' ? -0.25 : 0); if (atteint(u.mesh, a.coeur, p)) return 'coeur'; if (atteint(u.mesh, a.poumon, p)) return 'poumon'; if (g) return g;
  if (zone === 'patte') return 'patte'; if (z > a.bl * 0.86) return 'cou'; if (z < a.bl * 0.15 && y < a.by - a.bh * 0.1) return 'ventre'; return 'corps';
}
// Un projectile s'ajoute au bilan du tir (les plombs en font huit d'un coup).
const ventre = z => ['ventre', 'intestins', 'estomac', 'foie', 'panse'].includes(z);
function ajouteImpact(q, r, dmg) {
  const Z = ZONES_TIR[r.zone], P = Z.p * (CH.A.sang || 1), k = (Z.os ? CH.A.os || 1 : 1) * ( Z.dur && CH.A.perce ? 0.7 : Z.m * (r.zone === 'crane' && r.u.def.radius < 1.2 ? 1.4 : 1)), v = dmg * k; q.dmg += v; if (P) { q.perte += dmg * P; q.taux += dmg * P / Z.s; }
  if (r.zone === 'patte') q.patte += v; if (r.zone === 'crane' || r.zone === 'cerveau') q.tete++; if (ventre(r.zone)) q.ventre = true; q.dose = Math.max(q.dose, Z.d); if (v + dmg * Z.p > q.top) { q.top = v + dmg * Z.p; q.zone = r.zone; q.pt = r.pt; }
}
const nouvelImpact = r => ({ dmg: 0, tete: 0, t: r.t, perte: 0, taux: 0, patte: 0, dose: 0, top: -1, zone: 'corps', pt: null });
function montreImpact(u, q) { // un mot, un son, un éclat : on sait ce qu'on a touché
  const Z = ZONES_TIR[q.zone]; if (SIM) return; const p = q.pt || { x: u.x, y: u.y + u.ud.chest, z: u.z };
  floats.push({ x: p.x, y: p.y + 0.7, z: p.z, text: Z.nom, color: Z.vital ? '#ff6a55' : Z.os ? '#fbf3d9' : '#ffe08a', t: Z.vital ? 1.5 : 1.1 });
  snd(q.zone === 'ricochet' ? 'ricochet' : Z.os ? 'os' : 'chair', u.x, u.z, 1); if (Z.os) puff(p.x, p.y, p.z, 0xfbf3d9, 6); CH.marqueT = !!Z.vital;
}
function blesse(u, q) { // ce qui reste après le coup
  const b = u.b; b.zone = q.zone; b.coups = (b.coups || 0) + 1; if ((CH.A.plombs || 1) > 1) b.plombs = true; if (q.ventre) b.ventre = true; if (q.tete) b.crane = true; b.perte = (b.perte || 0) + q.perte * (b.surpris ? 1.25 : 1); b.taux = Math.max(b.taux || 0, 0) + q.taux; b.pat = (b.pat || 0) + q.patte;
  if (!b.boite && b.pat > u.maxHp * 0.09) { b.boite = true; floatText(u, 'IL BOITE', '#ffe08a'); if (b.st === 'charge' || b.st === 'elan') { etat(u, 'menace', 3); u.stunT = Math.max(u.stunT, 1.2); } }
  if (u.juv) { const g = groupeDe(u); if (g) for (const o of g.L) if (!o.juv && hyp(o, u) < 18) { o.b.cible = CH.h; o.b.vu = time; if (o.b.tmp === 'garde') { if (o.b.st !== 'charge' && o.b.st !== 'elan') preparerCharge(o); } else { o.b.acc2 = true; etat(o, 'attaque', 0); } } }
  if (!isBig(u) && q.zone !== 'ricochet') u.stunT = Math.max(u.stunT, 0.22); // sursaut
}
function saigne(u, dt) { // hémorragie : la bête peut tomber longtemps après le tir. Vrai si elle vient de mourir
  const b = u.b; if (!(b.perte > 0) || u.capt) return false; const v = Math.min(b.perte, b.taux * dt * (b.st === 'repos' ? 0.6 : 1)); b.perte -= v; u.hp -= v; if (b.perte <= 0) b.perte = b.taux = 0;
  if ((b.gout = (b.gout || 0) - dt * (0.4 + u.speedNow * 0.25)) <= 0) { b.gout = 0.8; if (!SIM) goutteSang(u, u.x + rnd(-0.3, 0.3), u.z + rnd(-0.3, 0.3), 0.16 + u.def.radius * 0.1); }
  if (u.hp > 0) return false; b.tard = true; die(u, CH.h); compter(u, false); return true;
}
const allure = u => u.b.boite ? u.ud.quad ? 0.6 : 0.5 : 1;
function chercheRepos(u) { // blessée et hors de danger, la bête se couche à couvert
  let m = null, s = 26; for (const t of trees) { const d = Math.hypot(t.x - u.x, t.z - u.z), k = d + (hyp({ x: t.x, z: t.z }, CH.h) < 22 ? 30 : 0); if (d > 2 && k < s && !nBlock[nav(t.x, t.z)]) { s = k; m = t; } }
  const b = u.b; b.gx = m ? m.x + Math.sign(u.x - m.x || 1) * (1.2 + u.def.radius) : u.x; b.gz = m ? m.z : u.z; b.arr = 7; etat(u, 'repos', rnd(35, 55));
}
function accule(u, m) { // blessé et rattrapé, même un herbivore se défend
  const b = u.b; if (m !== CH.h || !m.alive || time < (b.accT || 0) || !(b.boite || u.hp < u.maxHp * 0.45) || hyp(u, m) > u.def.range + 2.2) return false;
  b.accT = time + 9; b.cible = m; b.vu = time - 5.5; b.acc2 = true; u.cool = Math.min(u.cool, 0.2); etat(u, 'attaque', 0); crier(u, 1); floatText(u, 'ACCULÉ', '#ff6a55'); return true;
}
const causeMort = j => j.capt ? 'endormi' : [j.zone ? 'touché ' + ZONES_TIR[j.zone].au : '', j.tard ? 'tombé plus loin' : ''].filter(Boolean).join(', ');
