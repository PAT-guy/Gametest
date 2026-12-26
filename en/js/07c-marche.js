// ================= Marche et course des humains =================
// On décide où va chaque pied (posé au sol, puis relevé et ramené devant), et la hanche, le genou et la cheville s'en déduisent.
// Un pied posé recule exactement à la vitesse du corps : il ne patine pas. Mesures du corps avant mise à l'échelle.
const CUISSE = 0.45, TIBIA = 0.4, HANCHE = 0.93, CHEVILLE = 0.08;
function pasHumain(c, S, d, w) { // c : moment du cycle, 0 = le talon touche ; S : longueur d'un cycle ; d : part du temps au sol ; w : 0 marche, 1 course
  const D = S * d, talon = lerp(-0.32, -0.04, w), pousse = lerp(0.62, 0.95, w), monte = lerp(0.085, 0.13, w);
  if (c < d) { const u = c / d, r = smooth(lerp(0.6, 0.5, w), 1, u); return { s: D * (0.5 - u), h: CHEVILLE + r * monte + 0.012 * (1 - smooth(0, 0.14, u)), p: talon * (1 - smooth(0, 0.16, u)) + r * pousse }; }
  const u = (c - d) / (1 - d), m = -S * (1 - d) * 0.55, u2 = u * u, u3 = u2 * u; // départ et arrivée à la vitesse du sol
  return { s: (2 * u3 - 3 * u2 + 1) * -D / 2 + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * D / 2 + (u3 - u2) * m, h: CHEVILLE + monte * (1 - u) * (1 - u) + 0.012 * u + lerp(0.05, 0.3, w) * Math.sin(Math.PI * Math.pow(u, 0.8)), p: lerp(pousse + 0.25 * Math.sin(u * 3.14) * w, talon, smooth(0.05, 0.92, u)) };
}
function plieJambe(ud, i, x, y, z, p) { // pose la cheville en (x, y, z) sous la hanche ; p : inclinaison du pied par rapport au sol
  let l = Math.hypot(x, y, z); const L = clamp(l, 0.3, CUISSE + TIBIA - 0.004); if (l > L) { const q = L / l; x *= q; y *= q; z *= q; } l = L;
  const k = Math.acos(clamp((l * l - CUISSE * CUISSE - TIBIA * TIBIA) / (2 * CUISSE * TIBIA), -1, 1)), a = Math.asin(clamp(TIBIA * Math.sin(k) / l, -1, 1)), H = ud.legs[i].rotation;
  H.z = Math.asin(clamp(x / l, -0.8, 0.8)); H.x = Math.atan2(-z, -y) - a; ud.knees[i].rotation.x = k; if (ud.chev && ud.chev[i]) ud.chev[i].rotation.x = clamp(p - H.x - k, -0.75, 0.95);
}
// En mouvement, les épaules tournent : on vérifie que ni l'avant-bras ni la main n'entrent dans le buste, sinon on les repousse dehors.
const _pbras = new THREE.Vector3(); let SORTIE_BUSTE = [0, 0];
function dansBuste(T, x, y, z, r) { // repère du tronc ; renvoie la profondeur, et la direction de sortie dans SORTIE_BUSTE
  let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = (y - a[0]) / (b[0] - a[0]); if (k < -0.6 || k > 1.6) return 0; const q = clamp(k, 0, 1), w = lerp(a[1], b[1], q) + r, c = lerp(a[2], b[2], q), d = lerp(a[3], b[3], q) + r, u = x / w, v = (z - c) / d, e = Math.hypot(u, v); if (e >= 1) return 0;
  const gx = u / w, gz = v / d, g = Math.hypot(gx, gz) || 1; SORTIE_BUSTE[0] = gx / g; SORTIE_BUSTE[1] = gz / g; return (1 - e) * (e > 0.05 ? e / g : d);
}
function degagePort(ud) { // chasseur : les deux bras et l'arme se déplacent ensemble
  const P = ud.port, V = ud.vol; P.position.x = 0; P.position.z = 0.02; for (let n = 0; n < 2; n++) { P.updateMatrix(); let m = 0, dx = 0, dz = 0;
    for (const B of V.bras) { if (!B.marge) B.marge = [0, 1, 2].map(k => { _pbras.copy(B.E).lerp(B.W, k / 2); return dansBuste(V.T, _pbras.x, _pbras.y - 0.95, _pbras.z, 0.04 - k * 0.006); }); for (let k = 0; k < 3; k++) { _pbras.copy(B.E).lerp(B.W, k / 2); _pbras.y -= 1.33; _pbras.z -= 0.02; _pbras.applyMatrix4(P.matrix); const e = dansBuste(V.T, _pbras.x, _pbras.y, _pbras.z, 0.04 - k * 0.006) - B.marge[k]; if (e > m) { m = e; dx = SORTIE_BUSTE[0]; dz = SORTIE_BUSTE[1]; } } }
    if (m < 0.002) break; P.position.x += dx * m; P.position.z += Math.max(dz, 0.4) * m; }
}
function degageBras(ud) { // bras qui se balancent : on les ouvre juste ce qu'il faut
  let n = 0; ud.bras.forEach((B, i) => { const V = ud.vol.bras[i], C = ud.tient && ud.tient[i] ? null : ud.coudes[n++], s = i ? -1 : 1; if (!V) return; for (let t = 0; t < 3; t++) { B.updateMatrix(); if (C) C.updateMatrix(); let m = 0; for (let k = 0; k < 3; k++) { _pbras.copy(V.W).sub(V.E).multiplyScalar(k / 2); if (C) _pbras.applyQuaternion(C.quaternion); _pbras.add(V.E); _pbras.x -= s * 0.19 * ud.vol.big; _pbras.y -= 1.387; _pbras.applyMatrix4(B.matrix); m = Math.max(m, dansBuste(ud.vol.T, _pbras.x, _pbras.y, _pbras.z, 0.034)); } if (m < 0.003) break; B.rotation.z += s * m / 0.4; } });
}
// a : mémoire de la personne. o : { x, z, rot, bas (accroupi), vise, pitch, tete (vrai : on anime aussi la tête) }. Renvoie la vitesse.
function animHumain(ud, a, dt, o) {
  if (dt <= 0) return a.v || 0; if (a.px === undefined) Object.assign(a, { px: o.x, pz: o.z, pr: o.rot, v: 0, dx: 0, dz: 1, c: 0, bas: 0, tour: 0, elan: 0, vise: 0, t: (o.x * 7.3 + o.z * 3.1) % 10 });
  const b = ud.tronc.parent, E = b.scale.y, vx = (o.x - a.px) / dt, vz = (o.z - a.pz) / dt; let v = Math.hypot(vx, vz); if (v > 14) v = 0; const w1 = angle(o.rot - a.pr) / dt; a.px = o.x; a.pz = o.z; a.pr = o.rot; a.t += dt;
  const v0 = a.v; a.v = approche(a.v, v, 11, dt); a.tour = approche(a.tour, Math.min(6, Math.abs(w1)), 9, dt); a.elan = approche(a.elan, clamp((a.v - v0) / dt / 14, -1, 1), 7, dt); a.bas = approche(a.bas, o.bas ? 1 : 0, 9, dt); a.vise = approche(a.vise, o.vise ? 1 : 0, 10, dt);
  if (v > 0.2) { const s = Math.sin(o.rot), c = Math.cos(o.rot); a.dx = approche(a.dx, (vx * c - vz * s) / v, 10, dt); a.dz = approche(a.dz, (vx * s + vz * c) / v, 10, dt); }
  const vb = a.v / E, w = smooth(1.75, 3.3, vb) * (1 - a.bas), mov = smooth(0.12, 0.7, vb), sur = (1 - mov) * smooth(0.7, 2.2, a.tour), S = lerp(0.75 + 0.32 * vb, 1.35 + 0.33 * vb, w) * (1 - 0.2 * a.bas), d = lerp(0.62, 0.34, w);
  a.c = frac(a.c + Math.max(vb / S, sur * 1.5) * dt); const T = a.c * 2 * Math.PI, actif = Math.max(mov, sur);
  // Le bassin : au plus haut quand la jambe passe à la verticale en marchant, au plus bas à cet instant en courant.
  const resp = Math.sin(a.t * 1.7), bob = lerp(-Math.cos(2 * T) * 0.016, -Math.cos(2 * T - 2.1) * 0.038, w) * actif, chute = lerp(0.008, lerp(0.034, 0.075, w), actif) + a.bas * 0.27 + a.vise * 0.02; b.position.y = (bob - chute) * E; b.position.x = -Math.sin(T) * 0.016 * mov * E;
  for (let i = 0; i < 2; i++) {
    const P = pasHumain(frac(a.c + i * 0.5), S, d, w), repos = (i ? 0.045 : -0.012) + (i ? 0.17 : -0.17) * a.bas + (i ? 0.06 : -0.06) * a.vise, s = P.s * mov, h = lerp(CHEVILLE + (i ? 0 : 0.07 * a.bas), P.h, actif * (mov > sur ? 1 : 0.8));
    plieJambe(ud, i, s * a.dx + (i ? 0.02 : -0.02) - b.position.x / E, -(HANCHE + bob - chute) + h, s * a.dz + repos * (1 - mov), P.p * actif * (mov > sur ? Math.max(0.3, a.dz) : 0.5) + (i ? 0 : 0.5 * a.bas * (1 - actif)));
  }
  // Le buste s'engage vers l'avant, les épaules tournent à l'inverse des hanches, la tête reste stable.
  const vrille = -Math.cos(T) * lerp(0.075, 0.17, w) * mov * (0.4 + 0.6 * Math.abs(a.dz)), avant = 0.02 * mov + 0.17 * w * a.dz + a.elan * 0.16 * a.dz + a.bas * 0.3 + 0.05 * a.vise - (o.pitch || 0) * 0.45 * a.vise + Math.cos(2 * T) * 0.018 * actif, roule = Math.sin(T) * 0.028 * mov - a.dx * 0.07 * w;
  const R = ud.tronc.rotation; R.x = avant + resp * 0.006; R.y = vrille; R.z = roule; if (ud.head) { ud.head.rotation.x = -avant * 0.8 + (o.pitch ? -o.pitch * 0.4 : 0) + Math.cos(2 * T + 0.6) * 0.02 * actif; ud.head.rotation.z = -roule * 0.7; if (o.tete) ud.head.rotation.y = -vrille * 0.8 + (1 - mov) * Math.sin(a.t * 0.55) * 0.22 * (1 - a.vise); }
  if (ud.port) { const P = ud.port; P.rotation.set(0.2 * w * (1 - a.vise) - a.bas * 0.12 + Math.cos(2 * T - 0.7) * 0.03 * mov * (1 + w) * (1 - a.vise) + resp * 0.008, -vrille * 0.7 + 0.1 * w * (1 - a.vise), -roule * 0.6 + 0.07 * w * Math.sin(T)); P.position.y = 0.38 + Math.cos(2 * T - 0.9) * 0.008 * mov * (1 + w) + 0.04 * a.vise; if (ud.vol) degagePort(ud); }
  if (ud.bras && ud.bras.length > 1 && mov > 0.02) ud.bras.forEach((B, i) => { // gauche puis droit : chaque bras part avec la jambe opposée ; une main occupée bouge peu
    const k = ud.tient && ud.tient[i] ? 0.2 : 1, sens = i ? 1 : -1, cos = Math.cos(T + 0.12) * sens; B.rotation.x = lerp(B.rotation.x, cos * lerp(0.36, 0.72, w) * k + 0.1 * w * k, mov); B.rotation.z = lerp(B.rotation.z, -sens * (0.03 + 0.05 * w) * k, mov); B.rotation.y = lerp(B.rotation.y, sens * 0.2 * w * k, mov); });
  if (ud.coudes) { let n = 0; for (let i = 0; i < 2; i++) if (ud.tient && !ud.tient[i]) { const C = ud.coudes[n++]; if (C) C.rotation.x = -(0.04 + mov * (lerp(0.2, 1.45, w) - Math.cos(T + 0.12) * (i ? 1 : -1) * lerp(0.14, 0.22, w))); } }
  if (ud.vol && ud.coudes && ud.bras && ud.bras.length > 1 && mov > 0.02) degageBras(ud);
  return a.v;
}
function animSoldat(u, dt, m) { // chasseurs des batailles et héros vu de dos
  const hero = typeof CH !== 'undefined' && CH && u === CH.h && phase === 'chasse'; animHumain(u.ud, u.an || (u.an = {}), dt, { x: u.x, z: u.z, rot: u.rot, bas: hero && CH.bas, vise: hero ? CH.vise : !!u.target && (u.speedNow || 0) < 0.3, pitch: hero ? CH.pitch : 0, tete: true });
}
