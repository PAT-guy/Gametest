// ================= Matière : ce que les plantes prennent aux balles, les arbres qui tombent, l'élan des corps, la finesse de près =================
// Chaque essence a sa densité et son profil de tronc. Une balle perd son énergie sur la longueur de bois
// qu'elle traverse : plein cœur elle s'arrête, au bord elle passe, plus haut le tronc est plus fin.
// d : résistance du bois (1 = résineux) ; tronc(h) : rayon à la hauteur h ; H : haut du tronc ; f : houppier [bas, haut, rayon]
const PLANTES = {
  conifere: { nom: 'conifère', d: 1, H: 5.4, tronc: h => 0.42 - 0.033 * h, f: [3.4, 9.6, 2.1], c: 0x8a5a3a },
  araucaria: { nom: 'araucaria', d: 1.1, H: 9, tronc: h => 0.42 - 0.024 * h, f: [7.8, 10.8, 2.6], c: 0x6b5140 },
  ginkgo: { nom: 'ginkgo', d: 1.15, H: 4.6, tronc: h => 0.4 - 0.039 * h, f: [4.4, 9.2, 2.2], c: 0x7a6a58 },
  cycas: { nom: 'cycas', d: 0.45, H: 1.9, tronc: h => 0.55 - 0.068 * h, f: [1.7, 3.3, 1.9], c: 0x744630 },
  fougere: { nom: 'fougère arborescente', d: 0.5, H: 4.8, tronc: h => 0.34 - 0.035 * h, f: [4.4, 6.2, 2.7], c: 0x4a3630 },
  cypres: { nom: 'cyprès', d: 0.9, H: 8.7, tronc: h => h < 1.6 ? 0.95 - 0.38 * h : 0.32 - 0.02 * (h - 1.6), f: [4, 9.4, 2], c: 0x7a6455 },
};
const planteDe = t => PLANTES[t.esp] || PLANTES.conifere, perceBois = A => Math.max(0.05, (A.pen || 0.5) * 0.36); // mètres de résineux traversés par l'arme
function vegetaux(o, d, t0, max, D2) { // tout ce que le rayon traverse, dans l'ordre, et l'endroit où il s'arrête
  const L = [], w = perceBois(CH.A), hz = Math.sqrt(D2), corde = (x, z, r) => { const t = ((x - o.x) * d.x + (z - o.z) * d.z) / D2, b = Math.hypot(o.x + d.x * t - x, o.z + d.z * t - z); return b < r ? [t, Math.sqrt(r * r - b * b) / hz] : null; };
  for (const s of trees) {
    const q = corde(s.x, s.z, 2.9); if (!q || q[0] + q[1] < t0 || q[0] > max + 3) continue; const P = planteDe(s), e = s.m && s.m.scale ? s.m.scale.x : 1, y0 = groundY(s.x, s.z), h = (o.y + d.y * q[0] - y0) / e;
    if (h > -0.3 && h < P.H) { const c = corde(s.x, s.z, P.tronc(Math.max(0, h)) * e); if (c && c[0] > t0 && c[0] - c[1] < max) L.push({ t: Math.max(t0, c[0] - c[1]), l: c[1] * 2, k: P.d / w, s, h, P }); }
    if (h > P.f[0] && h < P.f[1]) { const c = corde(s.x, s.z, P.f[2] * e); if (c && c[0] + c[1] > t0 && c[0] - c[1] < max) L.push({ t: Math.max(t0, c[0] - c[1]), l: c[1] * 2, k: 0.014 / w, feuille: true }); }
  }
  for (const g of grass) { const c = corde(g.x, g.z, g.r); if (!c || c[0] < t0 || c[0] - c[1] > max) continue; if (o.y + d.y * c[0] < groundY(g.x, g.z) + 1.25) L.push({ t: Math.max(t0, c[0] - c[1]), l: c[1] * 2, k: 0.009 / w, feuille: true }); }
  if (!L.length) return null; L.sort((a, b) => a.t - b.t); let e = 1, fin = Infinity;
  for (const c of L) { c.e0 = e; const p = c.l * c.k; if (!c.feuille && e - p < 0.06) { fin = c.t + (e / c.k) * 0.5; c.stop = true; c.e1 = 0; break; } e = Math.max(c.feuille ? Math.min(e, 0.35) : 0.06, e - p); c.e1 = e; }
  return { L, fin };
}
const energieA = (V, t) => { let e = 1; for (const c of V.L) { if (c.e1 === undefined || c.t >= t) break; e = c.t + c.l <= t ? c.e1 : lerp(c.e0, c.e1, (t - c.t) / c.l); } return e; };
function marqueBois(r, o, d, dmg) { // éclats, bruit, et l'arbre qui finit par céder
  for (const c of r.V.L) {
    if (c.e1 === undefined || c.t > r.t + 0.01) break; const x = o.x + d.x * c.t, y = o.y + d.y * c.t, z = o.z + d.z * c.t;
    if (c.feuille) { if (!SIM && c.l > 0.5) puff(x, y, z, MAPCFG === MAPS.badlands || MAPCFG === MAPS.canyon ? 0xc9b078 : 0x7fae48, 2); continue; }
    if (!SIM) { puff(x, y, z, c.P.c, 4); puff(x, y, z, 0xe0b07a, 2); snd(c.P.d < 0.6 ? 'bois_mou' : 'bois', c.s.x, c.s.z, 0.9); if (!c.stop) puff(x + d.x * c.l, y + d.y * c.l, z + d.z * c.l, 0xe0b07a, 3); }
    const s = c.s, R = c.P.tronc(1); s.mal = (s.mal || 0) + dmg * (c.e0 - c.e1); if (s.mal > R * R * c.P.d * 420 && trees.includes(s)) abatArbre(s, d);
  }
}
function abatArbre(s, d) {
  fellTree(s, d.x, d.z); snd('arbre', s.x, s.z, 1.2); say('L\'arbre cède. Écarte-toi.', 2.5); const l = Math.hypot(d.x, d.z) || 1, ux = d.x / l, uz = d.z / l, L = planteDe(s).H + 1.5;
  later(0.9, () => { if (!CH) return; shake = Math.max(shake, 0.4); snd('pas', s.x + ux * 3, s.z + uz * 3, 1.4); for (const u of units.slice()) { if (!u.alive || u.def.fly) continue; const t = (u.x - s.x) * ux + (u.z - s.z) * uz, e = Math.abs((u.x - s.x) * uz - (u.z - s.z) * ux); if (t < 0.5 || t > L || e > 0.9 + u.def.radius * 0.6) continue; if (u.b) { u.b.zone = ''; u.b.dist = hyp(u, CH.h); u.b.surpris = false; u.b.tete = false; } hurt(u, u === CH.h ? 4 : 12, CH.h); if (u.b) { if (!u.alive) compter(u, false); else reagir(u, CH.h, true); } } });
}
Object.assign(SND, {
  bois: (t, v) => { noise(t, 0.02, v * 0.7, 'highpass', 2400); noise(t, 0.09, v * 0.6, 'bandpass', 1100, 380, null, 0, 2); tone(t, 0.07, v * 0.45, 'triangle', 310, 130); for (let i = 0; i < 3; i++) noise(t + 0.03 + i * 0.03 * var_(0.5), 0.02, v * 0.16, 'bandpass', 2600 * var_(0.3), 1400); },
  bois_mou: (t, v) => { noise(t, 0.13, v * 0.55, 'lowpass', 900, 220); tone(t, 0.09, v * 0.35, 'sine', 170, 80); },
  renvoi: (t, v) => { noise(t, 0.05, v * 0.5, 'bandpass', 1500, 700); noise(t + 0.01, 0.16, v * 0.3, 'lowpass', 900, 250); },
});
Object.assign(BRUITS, { bois: 'Balle dans le bois', bois_mou: 'Balle dans une tige molle' });
// Le coup de feu revient des troncs et des rochers proches, chacun à son heure.
const _sonTir6 = sonTir;
sonTir = function () {
  _sonTir6(); if (SIM || !AC || CH.A.sil || CH.A.gun === 'arbalete') return; const h = CH.h;
  const L = trees.concat(rocks.filter(r => r.r > 1)).map(s => ({ s, d: Math.hypot(s.x - h.x, s.z - h.z) })).filter(q => q.d > 9 && q.d < 48).sort((a, b) => a.d - b.d); for (let i = 0; i < 3 && L.length; i++) { const q = L[Math.floor(i / 3 * L.length)]; later(Math.max(0.05, q.d / 340) + i * 0.012, () => snd('renvoi', q.s.x, q.s.z, 0.55 - i * 0.1)); }
};

// ---- L'élan : une bête fauchée en pleine course laboure le sol avant de s'arrêter ----
const _die6 = die;
die = function (u, src) { const v = phase === 'chasse' && CH && u.b && !u.def.fly && !u.def.waterOnly ? Math.min(9, u.speedNow || 0) : 0; const r = _die6(u, src); if (v > 2 && !u.alive) u.elan = v; return r; };
const _corps6 = stepCorpse;
stepCorpse = function (u, dt) {
  if (u.elan > 0.2 && phase === 'chasse') {
    const f = (inWaterAt(u.x, u.z) ? 9 : 5.5) / (0.8 + u.def.radius * 0.35), s = Math.sin(u.rot), c = Math.cos(u.rot), pente = (groundY(u.x + s, u.z + c) - groundY(u.x - s, u.z - c)) / 2; u.elan -= dt * (f + pente * 9);
    const x = u.x + s * u.elan * dt, z = u.z + c * u.elan * dt, tronc = trees.some(t => Math.hypot(t.x - x, t.z - z) < 0.5 + u.def.radius * 0.5);
    if (u.elan <= 0 || tronc || Math.abs(x) > MAP - 4 || Math.abs(z) > MAP - 4 || nBlock[nav(x, z)]) { if (tronc && !SIM) { snd('sourd', u.x, u.z, 1); shake = Math.max(shake, 0.25); } u.elan = 0; }
    else { u.x = x; u.z = z; if (u.mesh) { u.mesh.position.x = x; u.mesh.position.z = z; } if (!SIM && (u.pousT = (u.pousT || 0) - dt) <= 0) { u.pousT = 0.09; dust(x, z, isBig(u) ? 3 : 1); } }
  }
  _corps6(u, dt);
};

// ---- Plantes fines à portée de main, modèles préparés d'avance ----
const FP = { t: 0, file: null };
const plantesFines = new Map();
function jumelle(g) {
  if (!plantesFines.size) { for (const k in geoPlante) if (geoPlanteFin[k]) plantesFines.set(geoPlante[k], geoPlanteFin[k]); grandArbreFin = aFinesse(2, () => [0, 1, 2, 3].map(faitSapin)); grandArbre.forEach((a, i) => plantesFines.set(a, grandArbreFin[i])); }
  return plantesFines.get(g);
}
function majFinesse(dt) {
  if ((FP.t -= dt) <= 0) {
    FP.t = 0.4; const h = CH.h, V = new Set(), va = (m, d) => { const D = m.userData; if (D.deux === undefined) { const f = jumelle(m.geometry); D.deux = f ? [m.geometry, f] : null; } if (!D.deux) return; const g = D.deux[PRES > 0 && d < PRES * 0.75 + (m.geometry === D.deux[1] ? 3 : 0) ? 1 : 0]; if (m.geometry !== g) m.geometry = g; };
    for (const t of trees) { const m = t.inst ? t.inst.im : t.m; if (!m || V.has(m)) continue; V.add(m); if (t.inst) { const b = m.boundingSphere; va(m, b ? Math.hypot(b.center.x - h.x, b.center.z - h.z) - b.radius * 0.8 : 99); } else va(m, Math.hypot(t.x - h.x, t.z - h.z)); }
    for (const g of grass) if (g.m) va(g.m, Math.hypot(g.x - h.x, g.z - h.z) - g.r);
  }
  if (PRES > 0 && (FP.p = (FP.p || 1.5) - dt) <= 0) { FP.p = 0.7; const u = units.find(u => u.b && u.mesh && estFine(u.type) && (!fines[u.type + (u.mesh.userData.sx || '') + 1] || !fines[u.type + (u.mesh.userData.sx || '') + 2])); if (u) { const s = u.mesh.userData.sx || ''; geoFines(u.type, fines[u.type + s + 1] ? 2 : 1, s); } } // une espèce à la fois, avant qu'elle n'approche
}
const _pas6 = stepChasse;
stepChasse = function (dt, I) { const r = _pas6(dt, I); if (CH && CH.h && !SIM) majFinesse(dt); return r; };
const _demarre6 = demarreChasse, _quitte6 = quitteChasse;
demarreChasse = function (...a) { const r = _demarre6(...a); appliqueQualite(); return r; };
quitteChasse = function (...a) { const r = _quitte6(...a); appliqueQualite(); return r; };
