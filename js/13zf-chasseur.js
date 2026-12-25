// ================= Le métier de chasseur : tailles, sexes, trophées, tir, bêtes perdues =================
// ---- Tailles et dimorphisme. m, f : taille moyenne du mâle et de la femelle ; v : écart entre individus.
// t : ce qu'on en sait vraiment. Chez les dinosaures, presque rien n'est prouvé : le jeu l'écrit.
const DIMO = {
  gallimimus: { m: 1, f: 0.93, v: 0.1, t: 'Éventail de queue plus long chez le mâle. Supposé, d\'après les oiseaux.' }, parasaurolophus: { m: 1, f: 0.88, v: 0.13, t: 'Grande crête chez le mâle, courte chez la femelle. Idée ancienne, aujourd\'hui discutée : les crêtes courtes sont peut-être une autre espèce ou des jeunes.' },
  iguanodon: { m: 1, f: 0.94, v: 0.13, t: 'Mâle plus vif de couleur. Supposé.' }, oviraptor: { m: 1, f: 0.96, v: 0.08, t: 'Casque et queue plus développés chez le mâle. Des différences dans la queue de deux Khaan, un cousin, vont dans ce sens.' },
  compy: { m: 0.92, f: 1.05, v: 0.1, t: 'Femelle un peu plus grande. Supposé.' }, triceratops: { m: 1, f: 0.92, v: 0.14, t: 'Cornes plus longues chez le mâle. Jamais démontré : les cornes changent surtout avec l\'âge.' },
  stegosaurus: { m: 1, f: 1, v: 0.13, t: 'Plaques larges chez le mâle, hautes et étroites chez la femelle. Proposé en 2015, contesté depuis.' }, ankylosaurus: { m: 1, f: 0.94, v: 0.11, t: 'Massue plus grosse chez le mâle. Supposé.' },
  pachycephalosaurus: { m: 1, f: 0.9, v: 0.1, t: 'Dôme plus haut chez le mâle. Discuté : le dôme grandit aussi avec l\'âge.' }, brachiosaurus: { m: 1, f: 0.96, v: 0.17, t: 'Aucune différence connue. Ici, seulement la couleur.' },
  raptor: { m: 0.93, f: 1.06, v: 0.09, t: 'Femelle plus grande, mâle plus coloré, comme chez les rapaces. Supposé.' }, deinonychus: { m: 0.94, f: 1.06, v: 0.09, t: 'Femelle plus grande, comme chez les rapaces. Supposé.' },
  dilophosaurus: { m: 1, f: 0.92, v: 0.11, t: 'Crêtes plus hautes chez le mâle. Supposé.' }, allosaurus: { m: 1, f: 0.96, v: 0.14, t: 'Cornes devant les yeux plus hautes chez le mâle. Supposé.' },
  trex: { m: 0.94, f: 1.05, v: 0.12, t: 'Femelle plus massive : discuté. Un seul moyen sûr de reconnaître une femelle, l\'os de ponte, trouvé dans un fémur en 2005.' }, spinosaurus: { m: 1, f: 0.94, v: 0.13, t: 'Voile plus haute chez le mâle. Supposé.' },
  pteranodon: { m: 1, f: 0.66, v: 0.08, t: 'Le cas le plus solide : des centaines de fossiles montrent des grands à longue crête et des petits à crête courte et bassin large.' }, quetzalcoatlus: { m: 1, f: 0.85, v: 0.1, t: 'Crête plus haute chez le mâle. Supposé, d\'après le ptéranodon.' },
  microraptor: { m: 1, f: 1, v: 0.09, t: 'Mâle plus brillant. Supposé.' }, mosasaurus: { m: 0.96, f: 1.04, v: 0.14, t: 'Femelle plus grande. Supposé.' },
};
// Les modèles n'étaient pas à la même échelle entre eux : en chasse, chacun est ramené vers sa vraie taille.
const ECH = { gallimimus: 1.14, parasaurolophus: 1.28, iguanodon: 1.32, oviraptor: 0.74, compy: 0.5, triceratops: 1.25, stegosaurus: 1.18, pachycephalosaurus: 1.05, brachiosaurus: 1.7, raptor: 0.86, deinonychus: 0.8, dilophosaurus: 1.14, trex: 1.08, spinosaurus: 1.36, quetzalcoatlus: 1.15, microraptor: 0.5, mosasaurus: 1.15 };
function echelle(u, k, petit) { // k : taille relative à l'espèce ; petit : facteur d'un jeune au nid
  const D = DEFS[u.type], s = (ECH[u.type] || 1) * k * (petit || 1), q = Math.pow(s, 0.6); if (!u.mesh) u.ud = Object.assign({}, u.ud); const ud = u.ud, b = ud.base || (ud.base = { chest: ud.chest, top: ud.top || 2 });
  if (u.mesh) u.mesh.scale.setScalar(s); ud.chest = b.chest * s; ud.top = b.top * s; u.ech = s;
  u.def = Object.assign(Object.create(D), { radius: D.radius * q, range: D.range * Math.max(0.8, q), grand: !petit && D.radius >= 1.9 }, petit ? { damage: 0.4, label: 'Petit ' + D.label.toLowerCase() } : null);
}
const tailleMax = t => { const d = DIMO[t]; return d ? Math.max(d.m, d.f) : 1; };

// ---- Chasse au trophée : choisir la bonne bête, épargner la tête, prélever sur la carcasse ----
Object.assign(CONTRATS, {
  crete: { nom: 'Trophée : la grande crête', trophee: true, sexe: 'm', risque: 'Facile', desc: 'Paulin veut la crête d\'un parasaurolophus mâle adulte. Surtout pas de balle dans la tête, pas de chevrotine. Vise pour reconnaître les mâles, puis prélève le trophée sur la carcasse.', cible: { parasaurolophus: 1 }, faune: { parasaurolophus: 4, gallimimus: 2, dilophosaurus: 1 } },
  tricorne: { nom: 'Trophée : le vieux tricorne', trophee: true, sexe: 'm', risque: 'Dangereux', desc: 'Un tricératops mâle adulte, cornes intactes. La tête est interdite, et c\'est elle qu\'il te présente en chargeant. Il faut l\'avoir de côté.', cible: { triceratops: 1 }, faune: { triceratops: 2, gallimimus: 2, pachycephalosaurus: 1, raptor: 2 } },
  machoire: { nom: 'Trophée : la gueule du roi', trophee: true, risque: 'Mortel', desc: 'Le crâne d\'un T-Rex adulte, mâle ou femelle, sans un éclat. Une balle dans la tête et tout est à refaire. Ses poumons sont larges, derrière l\'épaule.', cible: { trex: 1 }, faune: { parasaurolophus: 2, gallimimus: 3, triceratops: 1 } },
});
const candidat = u => !!(CH.C.cible && CH.C.cible[u.type]) && !u.juv && !u.jeune && (!CH.C.sexe || u.sexe === CH.C.sexe);
const tetePropre = u => !!u.b && !u.b.crane && !u.b.plombs;
const enAttente = () => units.some(u => !u.alive && u.b && !u.capt && candidat(u) && tetePropre(u) && !(u.carc && u.carc.pris.trophee));
const _compter8 = compter;
compter = function (u, capt) {
  _compter8(u, capt); if (!CH.C.trophee || SIM || u.juv || !CH.C.cible[u.type] || CH.rempli) return;
  if (capt) say('Endormi. Paulin veut un trophée, pas une sieste.', 5); else if (!candidat(u)) say((u.jeune ? 'Trop jeune' : 'C\'est une femelle') + '. Paulin n\'en voudra pas. Vise plus longtemps avant de tirer.', 5.5);
  else if (!tetePropre(u)) say(u.b.crane ? 'La tête a pris : trophée perdu. Il en faut un autre.' : 'Criblé de plombs : trophée perdu. Il en faut un autre.', 5.5); else say('Tête intacte. Va prendre le trophée sur la carcasse.', 6);
};
const _preleve8 = preleve;
preleve = function (u, part) {
  const ok = _preleve8(u, part); if (!ok || part !== 'trophee' || !CH.C.trophee || CH.rempli || !candidat(u) || !tetePropre(u)) return ok;
  valideTrophee(u); return ok;
};
function valideTrophee(u) {
  const n = noteTrophee(u, u.b, false), m = medaille(n)[1], p = { diamant: 700, or: 450, argent: 280, bronze: 150 }[m]; CH.bonus += p; CH.fait[u.type] = 1; CH.rempli = true;
  say('Trophée ' + (m === 'or' || m === 'argent' ? 'd\'' : 'de ') + m + ', ' + metres(u.type, u.taille || 1) + ', cote ' + n + '. Prime de ' + p + ' points. Rentre au camp.', 6.5); snd('renfort');
}

// ---- Bêtes blessées abandonnées ----
const perdues = () => units.filter(u => u.b && u.alive && !u.capt && !u.juv && u.b.coups && u.hp <= u.maxHp * 0.85);
const condamnee = u => (u.b.perte || 0) >= u.hp;
const _toucher8 = toucher;
toucher = function (u, q) {
  _toucher8(u, q); if (SIM || CH.ditPerdue || !u.alive || u.capt || !horsRecit(CH.reg)) return;
  later(5, () => { if (CH && !CH.ditPerdue && u.alive && !u.capt && u.hp <= u.maxHp * 0.85) { CH.ditPerdue = true; say('Elle est blessée. Suis le sang : l\'abandonner te coûtera des points.', 6); } });
};

// ---- Tir : la balle tombe. La lunette est réglée à 60 m, les fusils à 40, les armes de poing à 20 ----
const vitesse = A => A.dose ? 140 : A.poing ? 160 : A.lunette ? 420 : A.auto ? 360 : 280, reglee = A => A.lunette ? 60 : A.poing || A.dose ? 20 : 40;
const chuteBalle = (A, t) => CH.D === CH_DIFF.facile || A.plombs ? 0 : 4.9 / vitesse(A) ** 2 * (reglee(A) - t) * t; // écart à la ligne de visée, en mètres
function trajectoire(o, d, t0, max) { // la courbe est suivie par tronçons droits
  const A = CH.A, S = []; let t = t0, a = o.clone().addScaledVector(d, t0), e = 1, r; a.y += chuteBalle(A, t0);
  if (!chuteBalle(A, 90)) { r = rayon(o, d, t0, max); r.S = [{ V: r.V, t: r.t, o, d }]; r.fin = o.clone().addScaledVector(d, r.t); return r; }
  while (true) {
    const t1 = Math.min(max, t + 22), b = o.clone().addScaledVector(d, t1); b.y += chuteBalle(A, t1); const v = b.clone().sub(a), L = v.length(); v.divideScalar(L); CH.freine0 = e;
    r = rayon(a, v, 0, L); CH.freine0 = 1; S.push({ V: r.V, t: r.t, o: a, d: v }); e = r.e;
    if (r.u || r.sol || t1 >= max || e < 0.02) { r.fin = a.clone().addScaledVector(v, r.t); r.t += t; r.S = S; return r; }
    a = b; t = t1;
  }
}
// ---- Souffle : la mire bouge, se pose, puis repart si on tient trop longtemps. Rien à presser, il faut tirer au bon moment ----
function balance(d, dt) {
  const h = CH.h; if (!h.alive || CH.pause) return d;
  if (CH.visK < 0.5) { CH.tenue = 0; CH.tremble = 0; return d; } CH.tenue = (CH.tenue || 0) + dt;
  if ((CH.appT = (CH.appT || 0) - dt) <= 0) { CH.appT = 0.25; CH.appui = CH.v < 0.5 && (trees.some(t => Math.hypot(t.x - h.x, t.z - h.z) < 1.5) || rocks.some(t => t.r > 0.6 && Math.hypot(t.x - h.x, t.z - h.z) < t.r * 0.85 + 1.1)); }
  if (CH.D === CH_DIFF.facile || OPT.calme) return d;
  const T = CH.tenue, c = T < 1 ? 1 - 0.7 * T : T < 5.5 ? 0.3 : Math.min(1.5, 0.3 + (T - 5.5) * 0.4), k = CH.tremble = 0.005 * c * (CH.appui ? 0.3 : 1) * (CH.bas ? 0.6 : 1) * (CH.v > 0.5 ? 1.8 : 1) * (1 + (100 - CH.souffle) / 60) * (CH.A.poing ? 1.4 : 1);
  const y = CH.yaw + k * (Math.sin(T * 1.3) + 0.45 * Math.sin(T * 3.1 + 1)), p = CH.pitch + k * (Math.sin(T * 1.9 + 0.6) * 0.8 + 0.4 * Math.sin(T * 4.3)), C = Math.cos(p); return d.set(Math.sin(y) * C, Math.sin(p), Math.cos(y) * C);
}
// ---- Juger la bête avant de tirer ----
const HUMEUR = { calme: 'tranquille', guet: 'aux aguets', mange: 'mange', cherche: 'cherche', repos: 'se repose', bluff: 'te teste', fuite: 'fuit', menace: 'menace', elan: 'va charger', charge: 'charge', attaque: 'attaque' };
jumelles = function (cx, cy) {
  if (CH.visK < 0.6) return; const T = CH.C.trophee && !CH.rempli, J = quete('guylain'), P = 'bold 11px monospace';
  if (CH.tenue > 6.5 && CH.tremble > 0.003) texte('Respire, puis vise à nouveau', cx, cy + 74, '#ff8a70', P); else if (CH.appui && CH.tremble) texte('En appui', cx, cy + 74, '#a8dc62', P);
  if (!J && !T && niveauInfos() < 2) return; let best = null, m = 60;
  for (const u of units) { if (!u.b || !u.alive || u.capt || hyp(u, CH.h) > 110) continue; const p = toScreen(u.x, u.y + u.ud.chest, u.z), d = p.hors ? 1e9 : Math.hypot(p.x - cx, p.y - cy); if (d < m && voit(u, CH.h)) { m = d; best = u; } } if (!best) return;
  const d = hyp(best, CH.h), net = best.juv ? '' : d < (J || CH.A.lunette ? 110 : 60) ? best.sexe ? nomSexe(best) : '' : 'trop loin pour juger', y = chuteBalle(CH.A, d), bon = T && !/loin/.test(net) && candidat(best);
  texte(best.def.label + (net ? ', ' + net : ''), cx, cy + 46, T && CH.C.cible[best.type] ? bon ? '#a8dc62' : '#ff8a70' : '#ffe08a', P);
  texte(Math.round(d) + ' m' + (J ? ', ' + (HUMEUR[best.b.st] || 'en alerte') : '') + (y < -0.45 ? ', vise nettement plus haut' : y < -0.12 ? ', vise un peu plus haut' : ''), cx, cy + 60, '#fbf3d9', P);
};
