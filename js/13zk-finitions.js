// ================= Finitions : gens allégés de loin, balles qui ricochent sur la roche, frein des plantes dans l'herbier =================
// ---- De loin, un personnage n'a pas besoin de ses cils : même squelette, maille grossière ----
const gensLoin = {}; // par type : les géométries allégées, dans l'ordre des pièces
const pieces = g => { const L = []; g.traverse(o => { if (o.isMesh) L.push(o); }); return L; };
function versionLoin(type) {
  if (gensLoin[type] !== undefined) return gensLoin[type]; MAILLE_LOIN = 0.26; let L; try { L = pieces(assemble(type).g).map(m => m.geometry); } finally { MAILLE_LOIN = 0; }
  const P = pieces((protos[type] || makeProto(type)).g); return gensLoin[type] = L.length === P.length ? L : null; // pièces différentes : on garde le modèle fin
}
const porteeFine = () => ({ haut: 13, moyen: 8.5 })[qualite3d()] || 5.5;
function majGens() {
  const R = porteeFine(), h = CH.h; for (const g of CH.gens) {
    if (!g.m.visible) continue; const D = Math.hypot(g.m.position.x - h.x, g.m.position.z - h.z), loin = D > R + (g.loin ? 0 : 1.2); if (loin === !!g.loin) continue;
    const L = versionLoin('p_' + g.k); if (!L) continue; const P = pieces(g.m); if (P.length !== L.length) continue; if (!g.pres) g.pres = P.map(m => m.geometry); g.loin = loin; P.forEach((m, i) => { m.geometry = loin ? L[i] : g.pres[i]; });
  }
}
const _recitFin = stepRecit; stepRecit = function (dt) { _recitFin(dt); if (!SIM && (CH.gensT = (CH.gensT || 0) - dt) <= 0) { CH.gensT = 0.25; majGens(); } };

// ---- Ricochets : en biais la balle repart, de face elle s'écrase ----
const _rn = new THREE.Vector3(), _rd = new THREE.Vector3();
Object.assign(SND, { roche: (t, v) => { noise(t, 0.03, v * 0.6, 'highpass', 3400); noise(t + 0.01, 0.1, v * 0.4, 'bandpass', 2100, 900); tone(t, 0.05, v * 0.25, 'triangle', 900, 420); } });
function ricoche(r, A) { // rend l'animal touché par la balle déviée, ou rien
  const s = r.roc, S = r.S[r.S.length - 1], p = r.fin; _rn.set(p.x - s.x, p.y - groundY(s.x, s.z) - 0.2, p.z - s.z).normalize(); const biais = -_rn.dot(S.d);
  if (!SIM) { puff(p.x, p.y, p.z, 0x9a9aa2, 4); puff(p.x + _rn.x * 0.1, p.y + 0.1, p.z + _rn.z * 0.1, 0x6e6e78, 2); snd('roche', p.x, p.z, 0.9); }
  if (biais > 0.55 || biais < 0 || A.dose || A.gun === 'arbalete') return null; // trop de face, ou projectile qui casse
  _rd.copy(S.d).addScaledVector(_rn, 2 * biais); _rd.x += rnd(-0.06, 0.06); _rd.y += rnd(-0.03, 0.07); _rd.z += rnd(-0.06, 0.06); _rd.normalize(); const o = p.clone().addScaledVector(_rn, 0.06), e = 0.45 * (1 - biais) * r.e; CH.freine0 = e; const q = rayon(o, _rd.clone(), 0.02, 45); CH.freine0 = 1;
  if (!SIM) { tracer(o, o.clone().addScaledVector(_rd, q.t), 0xffd070); snd('ricochet', p.x, p.z, 0.8); }
  return q.u && q.e > 0.03 ? q : null;
}

// ---- Herbier : ce que chaque plante prend à une balle, avec l'arme choisie ----
function freinPlante(k) {
  const P = PLANTES[k]; if (!P) return 'Ne freine presque rien : elle te cache, elle ne te protège pas.';
  const A = armeDe(REG.arme), cm = Math.round(P.tronc(1.3) * 200), reste = 1 - P.tronc(1.3) * 2 * P.d / perceBois(A), nb = P.d.toFixed(2).replace('.', ',');
  return 'Dureté du bois ' + nb + ' (conifère : 1), ' + cm + ' cm de tronc à hauteur d\'épaule. ' + ARMES[REG.arme].nom + ' en plein cœur : ' + (reste < 0.06 ? 'la balle reste dedans.' : 'elle ressort avec ' + Math.round(reste * 100) + ' % de sa force.');
}
