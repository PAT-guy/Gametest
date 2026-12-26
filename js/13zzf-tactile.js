// ================= La chasse au pouce : marcher sans courir par erreur, viser en suivant la bête, tirer sans bouger la mire =================
OPT.aide = OPT.aide !== false;
Object.assign(ICONES, { main: '<path d="M4 3h2v5h1V1h2v7h1V2h2v7h1V6h2v6h-1v2h-2v1H6v-1H4v-2H2V9H1V7h2v1h1z"/>' });

// ---- Pouce qui marche : le cercle, c'est la marche ; il faut en sortir pour courir ----
const COURSE = 80, FUITE = 108; // en pixels : seuil de la course, puis le cercle suit le pouce
function pousseManche(x, y) {
  let dx = x - stick.x0, dy = y - stick.y0, d = Math.hypot(dx, dy); if (d > FUITE) { const k = 1 - FUITE / d; stick.x0 += dx * k; stick.y0 += dy * k; dx = x - stick.x0; dy = y - stick.y0; d = FUITE; }
  const l = Math.max(55, d); stick.d = d; stick.x = d < 8 ? 0 : dx / l; stick.y = d < 8 ? 0 : -dy / l; // un pouce posé sans bouger ne fait pas dériver
}
entree = (de => function () { return stick ? { x: stick.x, y: stick.y, court: stick.d > COURSE } : de(); })(entree);
montreJoy = (de => function () { de(); if (stick) joy.classList.toggle('court', stick.d > COURSE); })(montreJoy);
for (const t of ['touchend', 'touchcancel']) addEventListener(t, e => { if (!e.touches.length) stick = vueDoigt = null; }); // plus aucun doigt posé : rien ne peut rester coincé

// ---- Aide à la visée : la mire ralentit sur la bête et la suit en partie ; elle ne saute jamais sur la cible et ne montre pas une bête cachée ----
const AIDE = { u: null, yaw: 0, pitch: 0, pres: 0, c: 0 };
const versBete = u => { const o = CP.position, dx = u.x - o.x, dz = u.z - o.z, d = Math.hypot(dx, dz) || 1; return { yaw: Math.atan2(dx, dz), pitch: Math.atan2(u.y + u.ud.chest * 1.3 - o.y, d), r: u.def.radius * 1.2 / d + 0.012, d }; };
function stepAide(dt) {
  if (!OPT.aide || !auDoigt() || !CH.h.alive) { AIDE.u = null; AIDE.pres = 0; return; } const h = CH.h;
  if (AIDE.u && (!AIDE.u.alive || AIDE.u.capt)) AIDE.u = null;
  if ((AIDE.c -= dt) <= 0) { AIDE.c = 0.12; let m = 1.6, q = null; for (const u of units) { if (!u.b || !u.alive || u.capt || Math.hypot(u.x - h.x, u.z - h.z) > 95) continue; const v = versBete(u), e = Math.hypot(angle(v.yaw - CH.yaw), v.pitch - CH.pitch) / v.r; if (e < m && voit(u, h) && !masque(h, u)) { m = e; q = u; } } if (q !== AIDE.u) { AIDE.u = q; if (q) Object.assign(AIDE, versBete(q)); } }
  if (!AIDE.u) { AIDE.pres = 0; return; } const v = versBete(AIDE.u), e = Math.hypot(angle(v.yaw - CH.yaw), v.pitch - CH.pitch) / v.r; AIDE.pres = clamp((1.6 - e) / 0.6, 0, 1);
  if (CH.vise && appui) { const f = clamp(0.6 * AIDE.pres, 0, 0.6), M = 1.2 * dt; CH.yaw = angle(CH.yaw + clamp(angle(v.yaw - AIDE.yaw) * f, -M, M)); CH.pitch = clamp(CH.pitch + clamp((v.pitch - AIDE.pitch) * f, -M, M), -1.25, 1.25); }
  AIDE.yaw = v.yaw; AIDE.pitch = v.pitch;
}
placeChasse = (de => function (dt) { if (dt > 0 && CH && CH.h) stepAide(dt); return de(dt); })(placeChasse);

// ---- Pouce qui regarde : lent, il est précis ; rapide, il fait un demi-tour en un geste ----
const TRAIT = []; let regardT = 0, elan = 0; // elan : vitesse du doigt lissée, sinon le regard saccade
function tourneDoigt(dx, dy) {
  const t = performance.now(), ms = clamp(t - regardT, 4, 40), l = Math.hypot(dx, dy); if (t - regardT > 150) elan = 0; regardT = t; elan += (l / ms - elan) * (1 - Math.exp(-ms / 50));
  const k = 2.2 * (OPT.sensD || 1) / (OPT.sens || 1) * (CH.vise ? 1 : 1 + 1.1 * clamp((elan - 0.7) / 1.3, 0, 1)) * (1 - 0.45 * AIDE.pres), y = CH.yaw, p = CH.pitch;
  tourne(dx * k, dy * k); if (appui) { TRAIT.push({ t, l, y: angle(CH.yaw - y), p: CH.pitch - p }); if (TRAIT.length > 60) TRAIT.shift(); }
}
relacheFeu = (de => function (tire) { // le doigt qui se lève glisse toujours un peu : ce dernier frisson ne compte pas
  const t = performance.now(), F = TRAIT.filter(q => t - q.t < 90); if (tire && appui && F.reduce((s, q) => s + q.l, 0) < 16) for (const q of F) { CH.yaw = angle(CH.yaw - q.y); CH.pitch -= q.p; }
  TRAIT.length = 0; document.body.classList.remove('ajuste'); return de(tire);
})(relacheFeu);
presseFeu = (de => function () { TRAIT.length = 0; de(); document.body.classList.toggle('ajuste', !!appui); })(presseFeu);

// ---- Boutons qui n'apparaissent que lorsqu'ils servent, sous le pouce : agir et se soigner ----
for (const [c, i, n] of [['agir', 'main', 'Agir'], ['bande', 'soin', 'Soigner']]) {
  const b = document.createElement('button'); b.className = 'pxb d-' + c + ' absent'; b.dataset.c = c; b.setAttribute('aria-label', n); b.innerHTML = ic(i) + `<em>${n}</em>`; $('chPlus').before(b);
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (!document.body.classList.contains('bouge')) commande(c === 'agir' ? 'camp' : 'soin'); });
}
{ const x = document.createElement('div'); x.id = 'annuleTir'; x.innerHTML = '<b>×</b><span>Ne pas tirer</span>'; $('chDoigt').append(x); }
for (const c of ['esquive', 'recharge', 'bas', 'arme2']) $('chDoigt').querySelector('.d-' + c).addEventListener('pointerdown', e => { if (!vueDoigt && enJeu()) vueDoigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; }); // le pouce continue de regarder, même parti d'un bouton
placeBoutons();
majChasse = (de => function () {
  de(); if (!auDoigt()) return; const q = c => $('chDoigt').querySelector('.d-' + c), h = CH.h, i = $('chInvite'), etat = (b, k, v) => { if (b.classList.contains(k) !== v) b.classList.toggle(k, v); };
  etat(q('agir'), 'absent', !(h.alive && i.style.display !== 'none' && !i.classList.contains('info') && !CH.burin && !CH.depece));
  etat(q('bande'), 'absent', !(h.alive && CH.soins > 0 && h.hp < h.maxHp * 0.6 && !(CH.soinT > 0)));
  etat(q('bas'), 'on', !!CH.bas); etat(q('recharge'), 'creux', CH.mag >= CH.A.mag || !CH.res); etat(q('recharge'), 'presse', CH.mag <= 1 && CH.res > 0 && !(CH.rec > 0));
})(majChasse);
