// ================= Animation des dinosaures : marche, poids, gestes, repos, mort =================
// Rien ici ne touche au jeu : seules les articulations bougent. Tirages à part.
const alea2 = makeRng(911), entre = (a, b) => a + alea2() * (b - a), frac = v => v - Math.floor(v);
const approche = (a, b, k, dt) => a + (b - a) * Math.min(1, dt * k);
// L'inertie : chaque articulation est une masse au bout d'un ressort. Elle part en retard, dépasse un peu, puis se pose.
// f : vivacité (plus petit = plus lourd) ; z : amorti (1 = sans rebond). Pas fixes, pour rester stable à 20 images par seconde.
function ressort(a, nom, cible, f, z, dt) {
  const r = a.res[nom] || (a.res[nom] = { x: cible, v: 0 }), n = Math.max(1, Math.ceil(dt * f / 0.25)), h = dt / n;
  for (let i = 0; i < n; i++) { r.v += (f * f * (cible - r.x) - 2 * z * f * r.v) * h; r.x += r.v * h; }
  return r.x;
}
const lourdeur = u => 1 / (0.65 + u.def.radius * 0.42); // un raptor réagit vite, un brachiosaure prend son temps
function etatAnim(u) { return u.an || (u.an = { res: {}, c: alea2(), v: 0, rot: u.rot, penche: 0, p: 0, r: 0, couche: 0, nx: 0, ny: 0, hx: 0, prec: 0, d: 0.3, cli: entre(1, 5), idle: entre(3, 9), acte: 0, actet: 0 }); }
// Ordre d'appui des pattes. Bipède : en opposition. Quadrupède au pas : latéral ; au trot : en diagonale.
const APPUIS = { bipede: [0, 0.5], pas: [0.25, 0.75, 0, 0.5], trot: [0, 0.5, 0.5, 0], amble: [0.15, 0.65, 0, 0.5] };

function animDino(u, dt, m, sol = u.y) {
  const ud = u.ud, def = u.def, a = etatAnim(u), b = u.b, k = m.scale.y || 1, lh = (ud.lh || 1) * k, quad = !!ud.quad, gros = def.radius >= 1.7;
  const poids = lourdeur(u), F = f => f * (0.45 + 0.75 * poids);
  const sp = u.speedNow || 0; a.v = ressort(a, 'v', sp, F(5), 1, dt); const v = Math.max(0, a.v), elan = clamp(v / 0.7, 0, 1), court = v > (quad ? 3.6 : 3.2);
  const A = clamp(0.2 + v * 0.05, 0.2, 0.62) * elan, appui = quad ? (court ? 0.52 : 0.7) : (court ? 0.48 : 0.62);
  if (v > 0.06) a.c = frac(a.c + v * dt * appui / Math.max(0.15, 2 * lh * Math.sin(clamp(0.2 + v * 0.05, 0.2, 0.62))));
  const off = !quad ? APPUIS.bipede : u.type === 'brachiosaurus' ? APPUIS.amble : court && !gros ? APPUIS.trot : APPUIS.pas;
  // Repos et sommeil : la bête se couche pour de bon.
  const veutDormir = v < 0.3 && (b && (b.st === 'repos' || b.st === 'dort') || u.awareState === 'dort');
  a.couche = approche(a.couche, veutDormir ? 1 : 0, veutDormir ? 1.3 : 3.5, dt); const C = smooth(0, 1, a.couche);
  // Occupations : se gratter, s'ébrouer, fouetter de la queue.
  const paisibleA = v < 0.15 && !veutDormir && (!b || b.al < 0.3 && b.st === 'calme') && !u.target;
  if ((a.idle -= dt) <= 0) { a.idle = entre(5, 13); if (paisibleA) { a.acte = 1 + Math.floor(alea2() * 3); a.actet = 1.6; } }
  if (!paisibleA) a.actet = 0; a.actet = Math.max(0, a.actet - dt); const env = a.actet > 0 ? Math.sin(a.actet / 1.6 * Math.PI) : 0;

  // ---- Les pattes ----
  let chute = 0, portes = 0;
  for (let i = 0; i < ud.legs.length; i++) {
    const p = frac(a.c + off[i]); let th, pli;
    if (p < appui) { const s = p / appui; th = -A + 2 * A * s; pli = 0; chute += 1 - Math.cos(th); portes++; } // pied au sol : il recule à la vitesse du corps
    else { const s = (p - appui) / (1 - appui); th = A - 2 * A * smooth(0, 1, s); pli = Math.sin(s * Math.PI) * elan; }
    if (b && b.boite && i === 1) { th *= 0.45; pli *= 0.4; }
    let gen, che = 0; const av = quad && i < 2;
    if (!quad) { gen = pli * (0.75 + v * 0.07); che = -(th + gen) + pli * 0.75; }
    else gen = pli * (av ? 1.15 : 0.85) * clamp(0.6 + v * 0.1, 0.6, 1);
    if (C > 0.001) { const T = !quad ? -1.05 : av ? -1.25 : -0.95, G = !quad ? 2.15 : av ? 2.35 : 1.95; th = lerp(th, T, C); gen = lerp(gen, G, C); if (!quad) che = lerp(che, -(T + G), C); }
    if (a.acte === 1 && env > 0 && i === ud.legs.length - 1) { th = lerp(th, -0.75 + Math.sin(time * 26) * 0.16, env); gen = lerp(gen, 1.35 + Math.sin(time * 26) * 0.25, env); }
    th = ressort(a, 'h' + i, th, 55, 0.85, dt); gen = ressort(a, 'g' + i, gen, 36, 0.75, dt); che = ressort(a, 'c' + i, che, 30, 0.7, dt); // juste assez pour arrondir les angles sans faire patiner
    ud.legs[i].rotation.x = th; if (ud.knees[i]) ud.knees[i].rotation.x = gen; if (ud.chev && ud.chev[i]) ud.chev[i].rotation.x = che;
  }

  // ---- Le corps : il suit le terrain, se penche dans les virages, pèse à chaque pas ----
  const s = Math.sin(u.rot), c = Math.cos(u.rot), L = Math.max(0.5, def.radius * 0.9), W = L * 0.6;
  const pente = def.fly || def.waterOnly ? 0 : clamp(-Math.atan2(floorY(u.x + s * L, u.z + c * L) - floorY(u.x - s * L, u.z - c * L), 2 * L), -0.38, 0.38);
  const devers = def.fly || def.waterOnly ? 0 : clamp(Math.atan2(floorY(u.x + c * W, u.z - s * W) - floorY(u.x - c * W, u.z + s * W), 2 * W), -0.22, 0.22);
  // Le cap visible suit le cap réel avec de l'élan : une grosse bête ne pivote pas d'un coup.
  if (a.cap === undefined) a.cap = u.rot; const vise_ = a.cap + angle(u.rot - a.cap); let cap = ressort(a, 'cap', vise_, F(9), 0.9, dt); if (Math.abs(vise_ - cap) > 0.7) cap = a.res.cap.x = vise_ - 0.7 * Math.sign(vise_ - cap); a.cap = cap; m.rotation.y = cap;
  const virage = dt > 0 ? angle(cap - a.rot) / dt : 0; a.rot = cap; a.penche = ressort(a, 'penche', clamp(virage * v * 0.022, -0.2, 0.2), F(6), 0.6, dt);
  a.p = ressort(a, 'p', pente, F(8), 0.85, dt); a.r = ressort(a, 'r', devers, F(8), 0.85, dt);
  const elanCorps = ressort(a, 'tang', clamp((v - sp) * 0.06, -0.16, 0.16), F(7), 0.45, dt); // il pique au freinage, se cabre au départ
  let rx = a.p + elanCorps + (court && !quad ? 0.07 : 0), rz = a.r - a.penche, dy = portes ? -lh * chute / portes : court ? lh * 0.05 : 0;
  // Le souffle : l'effort l'accélère, le repos le calme. Les flancs se gonflent, et la chair tremble à chaque appui.
  a.essouffle = approche(a.essouffle || 0, clamp(v / 5, 0, 1) + (b && b.perte > 0 ? 0.6 : 0), v > 1 ? 0.35 : 0.12, dt); const fs = Math.min(1, a.essouffle); a.souf = ((a.souf === undefined ? u.id : a.souf) + dt * (1.5 + 5.5 * fs) * (0.6 + 0.5 * poids)) % 6.2832;
  if (portes > (a.portes || 0) && v > 0.4 && a.res.chair) a.res.chair.v -= Math.min(1.1, 0.12 + v * 0.1) * (gros ? 1.25 : 0.7); a.portes = portes; const chairT = clamp(ressort(a, 'chair', 0, F(16), 0.22, dt), -0.05, 0.05), S0 = ud.mat && ud.mat.userData.souffle;
  if (S0 && ud.anat) S0.value.set(Math.sin(a.souf) * (0.014 + 0.022 * fs) + chairT, ud.anat.bl * 0.15, ud.anat.bl * 0.8, ud.anat.by);
  dy += Math.sin(a.souf) * 0.008 * ud.chest * k;
  if (!C) { const h = Math.sin(a.c * 6.2832) * elan; rz += h * (quad ? 0.018 : 0.034) * (court ? 0.6 : 1) * (gros ? 1.2 : 0.8); m.rotation.y += h * 0.03; } // le bassin roule du côté qui porte
  dy -= couchage(u, lh, k) * C;

  // ---- Cou, tête, mâchoire ----
  let nx = 0, ny = 0, hx = 0, hy = 0, gueule = 0.08 + Math.max(0, Math.sin(time * 0.9 + u.id * 3)) * 0.05;
  const broute = b && !u.capt && v < 0.25 && (b.st === 'mange' || b.st === 'calme' && b.tmp !== 'chasse' && !(typeof estSent === 'function' && b.troupe && estSent(u)));
  const guette = b && b.st === 'calme' && typeof estSent === 'function' && b.troupe && estSent(u);
  if (broute && !C) { const up = b.st === 'mange' ? 0 : smooth(0.55, 0.75, Math.sin(time * 0.33 + u.id)); nx = 0.62 * (1 - up); hx = 0.34 * (1 - up) + Math.sin(time * 7 + u.id) * 0.05 * (1 - up); gueule = Math.abs(Math.sin(time * 5.5)) * 0.22 * (1 - up); }
  else if (guette) { nx = -0.34; hx = 0.1; ny = Math.sin(time * 0.6 + u.id) * 0.5; }
  else if (b && b.st === 'elan') { nx = 0.45; hx = 0.25; }
  else if (court) { nx = 0.14; hx = -0.06; }
  else if (!C) { ny = Math.sin(time * 0.45 + u.id * 2) * 0.28; hy = Math.sin(time * 0.8 + u.id) * 0.18; nx = Math.sin(time * 0.3 + u.id) * 0.06; }
  nx += 0.24 * C; hx -= 0.14 * C;
  // il regarde ce qui l'inquiète
  const vise = b && b.al >= 0.5 && !u.capt && !court && CH && CH.h ? CH.h : u.target && u.target.alive && !court ? u.target : null;
  if (vise) { const ec = clamp(angle(Math.atan2(vise.x - u.x, vise.z - u.z) - u.rot), -1.1, 1.1); ny = ec * 0.55; hy = ec * 0.4; }
  if (a.acte === 2 && env > 0) { ny += Math.sin(time * 19) * 0.45 * env; hy += Math.sin(time * 19 - 0.8) * 0.3 * env; rz += Math.sin(time * 19) * 0.04 * env; }
  // gestes : la morsure se prépare, part, claque et secoue ; le cri lève la tête, gueule grande ouverte
  if (u.anim > a.prec + 0.001 && u.animK > 0) { a.d = u.anim; a.geste = u.geste || 'mord'; u.geste = null; }
  a.prec = Math.max(0, u.anim - dt);
  if (u.anim > 0 && u.animK > 0) {
    const t = clamp(1 - u.anim / a.d, 0, 1), sin = Math.sin(t * Math.PI);
    if (a.geste === 'cri') { nx -= 0.36 * sin; hx -= 0.3 * sin; gueule = 0.95 * smooth(0, 0.2, t) * (1 - smooth(0.8, 1, t)); ny += Math.sin(time * 31) * 0.03 * sin; rx -= 0.04 * sin; }
    else {
      const recul = smooth(0, 0.3, t) * (1 - smooth(0.3, 0.48, t)), frappe = smooth(0.32, 0.55, t) * (1 - smooth(0.72, 1, t));
      nx += -0.38 * recul + 0.5 * frappe; hx += -0.22 * recul + 0.16 * frappe; rx += -0.06 * recul + 0.17 * frappe; gueule = t < 0.56 ? 0.92 * smooth(0, 0.3, t) : 0.04;
      if (t > 0.6) ny += Math.sin(time * 27) * 0.22 * (1 - t) * 2.2;
    }
  }
  // la douleur : sursaut du côté touché
  if (u.tressaut && u.tressaut.t > 0) {
    const T = u.tressaut; T.t -= dt; const q = Math.sin(clamp(T.t / 0.55, 0, 1) * Math.PI);
    rz += 0.09 * q * T.cote; ny += 0.16 * q * T.cote; nx -= 0.07 * q; gueule = Math.max(gueule, 0.6 * q); if (T.zone === 'patte') { dy -= lh * 0.18 * q; rx += 0.06 * q; }
  }
  const vif = u.anim > 0 ? 2.2 : u.tressaut && u.tressaut.t > 0 ? 2 : 1; // un coup de gueule part plus sec qu'un regard
  a.nx = ressort(a, 'nx', nx, F(8) * vif, 0.7, dt); a.ny = ressort(a, 'ny', ny - clamp(virage * -0.12, -0.3, 0.3), F(6) * vif, 0.65, dt); a.hx = ressort(a, 'hx', hx, F(11) * vif, 0.6, dt); const hyy = ressort(a, 'hy', hy, F(10) * vif, 0.6, dt);
  ud.cou.rotation.set(a.nx + Math.sin(a.c * 12.566) * 0.035 * elan - elanCorps * 0.6, clamp(a.ny, -0.28, 0.28), 0); // au-delà, la base du cou sort du corps comme une collerette
  if (ud.head) ud.head.rotation.set(a.hx - a.p * 0.4 - Math.sin(a.c * 12.566 - 0.9) * 0.03 * elan, hyy, 0);
  if (ud.jaw) ud.jaw.rotation.x = Math.max(0, ressort(a, 'm', gueule, 28, 0.7, dt));
  // ---- La queue : trois tronçons qui suivent avec retard, contrepoids dans les virages ----
  const run = Math.min(1, v * 0.35);
  for (let i = 0; i < ud.qs.length; i++) { // chaque tronçon court après le précédent : la queue fouette et traîne
    const cy = Math.sin(a.c * 6.283 - i * 1.1) * (0.04 + run * 0.07) + Math.sin(time * 0.9 + u.id - i * 0.9) * 0.07 * (1 - run) + a.penche * 0.5 + clamp(virage * -0.11, -0.22, 0.22) + (a.acte === 3 ? Math.sin(time * 9 - i * 1.2) * 0.35 * env : 0);
    const cx = (i === 0 ? -a.p * 0.35 : 0) + elanCorps * 0.25 + Math.sin(a.c * 12.566 - i * 1.3) * 0.05 * run - (i ? 0.03 : 0.1) * C;
    ud.qs[i].rotation.set(clamp(ressort(a, 'qx' + i, cx, F(9 - i * 2), 0.5, dt), -0.22, 0.22), clamp(ressort(a, 'qy' + i, cy, F(9 - i * 2), 0.38, dt), -0.34, 0.34), 0);
  }
  if (ud.paup) { if ((a.cli -= dt) < -0.13) a.cli = entre(1.8, 6); ud.paup.visible = a.cli < 0 || a.couche > 0.7; }
  // sur un sol accidenté, chaque patte monte ou descend jusqu'à son propre appui
  if (!def.fly && !def.waterOnly) {
    const h0 = floorY(u.x, u.z), tp = Math.tan(a.p), tr = Math.tan(a.r), hy0 = a.hy0 || (a.hy0 = ud.legs.map(l => l.position.y));
    for (let i = 0; i < ud.legs.length; i++) {
      const l = ud.legs[i], lx = l.position.x * k, lz = l.position.z * k;
      const ecart = clamp(floorY(u.x + c * lx + s * lz, u.z - s * lx + c * lz) - (h0 - tp * lz + tr * lx), -0.2 * lh, 0.2 * lh);
      l.position.y = hy0[i] + ressort(a, 'pied' + i, ecart / k * (1 - C), 14, 1, dt);
    }
  }
  // les petits jouent quand tout est calme : des bonds, une volte, la queue en folie
  let saut = 0;
  if (u.juv && !C && v < 0.5 && (!b || b.al < 0.3 && (b.st === 'calme' || b.st === 'mange'))) {
    const q = frac(time * 0.14 + u.id * 0.37);
    if (q < 0.36) { const j = Math.sin(q / 0.36 * Math.PI); saut = Math.abs(Math.sin(time * 7 + u.id)) * lh * 0.55 * j; m.rotation.y = cap + Math.sin(time * 2.6 + u.id) * 0.9 * j; rz += Math.sin(time * 7 + u.id) * 0.14 * j;
      for (let i = 0; i < ud.qs.length; i++) ud.qs[i].rotation.y += Math.sin(time * 12 - i) * 0.3 * j; }
  }
  m.position.y = sol + saut + ressort(a, 'dy', dy, F(14), 0.7, dt); m.rotation.x = rx; m.rotation.z = ressort(a, 'rz', u.stunT > 0 ? rz + Math.sin(time * 14) * 0.08 : rz, F(12), 0.6, dt);
}

// De combien descendre pour poser le ventre, ni plus ni moins.
const couchage = (u, lh, k) => { const a = u.ud.anat; return a ? clamp((a.by - a.bh * 0.92) * k, lh * 0.12, lh * 0.72) : lh * 0.5; };

// Mort ou endormissement forcé, k de 0 à 1 : les genoux lâchent, le corps bascule, la tête et la queue suivent.
function animMort(u, k, sol) {
  const m = u.mesh, ud = u.ud, a = etatAnim(u), e = m.scale.y || 1, lh = (ud.lh || 1) * e, quad = !!ud.quad;
  if (!a.depart || k < a.dk) a.depart = [m.rotation.x, m.rotation.z, m.position.y - sol, ud.cou.rotation.x, ud.cou.rotation.y, ud.head ? ud.head.rotation.x : 0, ud.jaw ? ud.jaw.rotation.x : 0, ...ud.qs.flatMap(q => [q.rotation.x, q.rotation.y]), ...ud.legs.flatMap((l, i) => [l.rotation.x, ud.knees[i] ? ud.knees[i].rotation.x : 0])];
  a.dk = k; const D = a.depart, fondu = smooth(0, 0.3, k), de = (i, c) => lerp(D[i], c, fondu), nQ = ud.qs.length * 2;
  const plie = smooth(0, 0.38, k), t = clamp((k - 0.26) / 0.74, 0, 1), tombe = t < 0.82 ? Math.pow(t / 0.82, 2.1) : 1 - Math.sin((t - 0.82) / 0.18 * Math.PI) * 0.06, cote = u.fallSide || 1;
  for (let i = 0; i < ud.legs.length; i++) {
    const av = quad && i < 2, T = !quad ? -0.95 : av ? -1.05 : -0.8, G = !quad ? 1.9 : av ? 2.0 : 1.6, lache = tombe * (i % 2 ? 0.75 : 0.55), th = lerp(T * plie, (i % 2 ? -0.35 : 0.25), lache), gen = lerp(G * plie, 0.5, lache);
    ud.legs[i].rotation.x = de(7 + nQ + i * 2, th); if (ud.knees[i]) ud.knees[i].rotation.x = de(8 + nQ + i * 2, gen); if (ud.chev && ud.chev[i]) ud.chev[i].rotation.x = -(th + gen) * (1 - tombe) + 0.4 * tombe;
  }
  const tard = smooth(0.45, 1, k), rebond = k >= 1 ? 0 : Math.sin(clamp((k - 0.7) / 0.3, 0, 1) * Math.PI * 2) * 0.12; // la tête et la queue rebondissent après le corps
  ud.cou.rotation.set(de(3, lerp(-0.22 * Math.sin(plie * Math.PI), 0.1, tard) + rebond * 0.4), de(4, cote * 0.1 * tard), 0); // cou presque dans l'axe : tordu, sa base ressort en bosse
  if (ud.head) ud.head.rotation.set(de(5, 0.42 * tard - rebond * 1.6), cote * 0.3 * tard, cote * 0.12 * tard);
  if (ud.jaw) ud.jaw.rotation.x = de(6, (u.capt ? 0.1 : 0.42) * tard); // endormie, elle ne bâille pas
  ud.qs.forEach((q, i) => q.rotation.set(de(7 + i * 2, -0.12 * tard + rebond * (i + 1) * 0.5), de(8 + i * 2, cote * -(0.1 + i * 0.07) * tard), 0));
  if (ud.paup) ud.paup.visible = k > 0.7;
  m.rotation.z = de(1, tombe * 1.46 * cote); m.rotation.x = de(0, 0.1 * Math.sin(plie * Math.PI));
  m.position.y = sol + de(2, -couchage(u, lh, e) * plie * (1 - tombe) + Math.min(1.2, u.def.radius * 0.46) * tombe);
}
const dureeMort = u => u.def.radius >= 1.7 ? 2.3 : u.def.radius > 0.9 ? 1.6 : 1.1;

// Les volants : quelques battements, puis un long plané ; ils s'inclinent dans les virages et replient les ailes pour piquer.
function animVolant(u, dt, m) {
  const ud = u.ud, a = etatAnim(u), dort = u.awareState === 'dort' || u.b && u.b.st === 'repos';
  const virage = dt > 0 ? angle(u.rot - a.rot) / dt : 0; a.rot = u.rot;
  const pique = u.anim > 0 && u.animK > 0, plane = !pique && u.speedNow > 0.5 && Math.sin(time * 0.55 + u.id * 2.3) > 0.15;
  a.bat = approche(a.bat === undefined ? 1 : a.bat, dort || plane || pique ? 0 : 1, 3, dt);
  a.c = frac(a.c + dt * (0.9 + Math.min(1, u.speedNow * 0.12)) / Math.max(0.7, u.def.radius * 0.9));
  const q = a.c, coup = q < 0.42 ? Math.cos(q / 0.42 * Math.PI) : -Math.cos((q - 0.42) / 0.58 * Math.PI); // descente vive, remontée lente
  a.pli = approche(a.pli || 0, pique ? 1 : dort ? 1.4 : 0, 5, dt);
  ud.wings.forEach((w, i) => { const retard = i > 1 ? 0.5 : 1; w.g.rotation.z = w.side * (coup * 0.72 * a.bat * retard + (1 - a.bat) * 0.14 - (dort ? 0.9 : 0)); w.g.rotation.y = w.side * a.pli * 0.75; });
  a.r = ressort(a, 'r', clamp(-virage * 0.45, -0.6, 0.6), 4, 0.8, dt); m.rotation.z = a.r + (u.stunT > 0 ? Math.sin(time * 14) * 0.08 : 0);
  m.position.y += -coup * 0.14 * a.bat * u.def.radius;
  if (ud.head) { ud.head.rotation.z = -a.r * 0.6; ud.head.rotation.y = Math.sin(time * 0.6 + u.id) * 0.3; ud.head.rotation.x = -m.rotation.x * 0.5 + coup * 0.08 * a.bat; }
  if (ud.tail) { ud.tail.rotation.y = a.r * 0.5 + Math.sin(time * 1.3 + u.id) * 0.1; ud.tail.rotation.x = coup * 0.12 * a.bat; }
}
// Le mosasaure : une onde qui grandit vers la queue, et la gueule qui s'ouvre avant de frapper.
function animNageur(u, dt, m) {
  const ud = u.ud, a = etatAnim(u), virage = dt > 0 ? angle(u.rot - a.rot) / dt : 0; a.rot = u.rot;
  a.c = frac(a.c + dt * (0.22 + u.speedNow * 0.1)); const n = ud.segs.length, ph = a.c * 6.283, force = 0.14 + Math.min(1, u.speedNow * 0.3) * 0.3;
  a.courbe = ressort(a, 'courbe', clamp(virage * 0.18, -0.35, 0.35), 3, 0.8, dt);
  ud.segs.forEach((s, i) => { const k = (i + 1) / n; s.position.x = Math.sin(ph - i * 0.65) * force * k * 1.6 - a.courbe * i * i * 0.05; s.rotation.y = Math.cos(ph - i * 0.65) * force * k * 0.9 + a.courbe * k; });
  const t = u.anim > 0 && u.animK > 0 ? 1 - clamp(u.anim / 0.45, 0, 1) : -1;
  ud.jaw.rotation.x = t >= 0 ? (t < 0.6 ? 0.9 * smooth(0, 0.35, t) : 0.05) : 0.08 + Math.max(0, Math.sin(time * 0.9 + u.id)) * 0.1;
  ud.head.rotation.y = -Math.sin(ph + 0.6) * force * 0.3; ud.head.rotation.x = t >= 0 ? -0.3 * Math.sin(t * Math.PI) : Math.sin(time * 0.7 + u.id) * 0.04;
  m.rotation.z += -a.courbe * 0.5; m.position.y += Math.sin(time * 1.1 + u.id) * 0.07;
}
