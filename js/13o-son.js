// ================= Son : voix des espèces, armes, pas, ambiance, corps du chasseur, parole =================
// Tout est synthétisé. Les tirages de cette partie sont à part (alea) : le son ne change rien au jeu.
const alea = makeRng(77), var_ = k => 1 + (alea() * 2 - 1) * k;

// ---- La gorge : une source (deux oscillateurs), un roulement, deux résonances, un souffle ----
// f : hauteur, n : syllabes, d : durée d'une syllabe, o : onde, F : résonances, am : roulement, br : souffle, gl : glissé, sub : grondement qu'on sent
const VOIX = {
  trex: { f: 52, n: 1, d: 1.7, o: 'sawtooth', F: [260, 620], am: 23, br: 0.7, gl: 0.75, sub: true },
  titan: { f: 41, n: 1, d: 2.0, o: 'sawtooth', F: [220, 540], am: 17, br: 0.7, gl: 0.7, sub: true },
  matriarche: { f: 47, n: 2, d: 1.1, o: 'sawtooth', F: [240, 600], am: 20, br: 0.7, gl: 0.8, sub: true },
  allosaurus: { f: 76, n: 1, d: 1.1, o: 'sawtooth', F: [360, 950], am: 31, br: 0.6, gl: 0.8, sub: true },
  spinosaurus: { f: 61, n: 3, d: 0.5, o: 'sawtooth', F: [250, 700], am: 13, br: 0.85, gl: 0.9, sub: true },
  mosasaurus: { f: 55, n: 1, d: 1.5, o: 'sawtooth', F: [200, 480], am: 11, br: 1, gl: 0.7, sub: true },
  raptor: { f: 430, n: 3, d: 0.1, o: 'square', F: [950, 2300], am: 55, br: 0.35, gl: 1.35 },
  deinonychus: { f: 330, n: 3, d: 0.14, o: 'square', F: [800, 1900], am: 48, br: 0.4, gl: 1.3 },
  compy: { f: 1350, n: 4, d: 0.05, o: 'triangle', F: [2400, 3800], am: 0, br: 0.1, gl: 1.25 },
  microraptor: { f: 1050, n: 2, d: 0.12, o: 'triangle', F: [1900, 3200], am: 30, br: 0.2, gl: 0.75 },
  dilophosaurus: { f: 250, n: 2, d: 0.32, o: 'sawtooth', F: [900, 2700], am: 70, br: 0.95, gl: 1.55 },
  oviraptor: { f: 540, n: 2, d: 0.13, o: 'square', F: [1300, 2600], am: 40, br: 0.25, gl: 0.68 },
  gallimimus: { f: 640, n: 3, d: 0.085, o: 'triangle', F: [1200, 2500], am: 0, br: 0.15, gl: 1.3 },
  triceratops: { f: 86, n: 1, d: 0.95, o: 'sawtooth', F: [300, 820], am: 18, br: 0.9, gl: 0.82 },
  stegosaurus: { f: 104, n: 2, d: 0.34, o: 'sawtooth', F: [340, 900], am: 12, br: 0.8, gl: 0.85 },
  ankylosaurus: { f: 70, n: 2, d: 0.42, o: 'square', F: [240, 560], am: 9, br: 0.6, gl: 0.9 },
  pachycephalosaurus: { f: 190, n: 2, d: 0.2, o: 'sawtooth', F: [520, 1400], am: 40, br: 0.45, gl: 0.75 },
  parasaurolophus: { f: 112, n: 2, d: 0.85, o: 'triangle', F: [224, 450], am: 0, br: 0.04, gl: 1.22 }, // la crête fait caisse de résonance
  iguanodon: { f: 128, n: 1, d: 0.75, o: 'sawtooth', F: [430, 1100], am: 6, br: 0.3, gl: 1.18 },
  brachiosaurus: { f: 58, n: 1, d: 2.6, o: 'sawtooth', F: [180, 430], am: 5, br: 0.3, gl: 1.15, sub: true },
  pteranodon: { f: 720, n: 2, d: 0.26, o: 'sawtooth', F: [1500, 2900], am: 90, br: 0.35, gl: 0.6 },
  quetzalcoatlus: { f: 250, n: 3, d: 0.11, o: 'square', F: [700, 1700], am: 75, br: 0.3, gl: 0.8 },
};
// Ce qu'on dit : h : hauteur, dur : longueur, n : syllabes en plus, gl : glissé, vol, ferme : gueule fermée, am et br : roulement et souffle
const EMOTIONS = {
  menace: { h: 0.8, dur: 1.4, n: 0, gl: 0.9, vol: 0.85, ferme: true, am: 1, br: 0.6, nom: 'Grondement' },
  rugit: { h: 1.55, dur: 1.1, n: 0, gl: 0.62, vol: 1, am: 1.3, br: 1.3, nom: 'Rugissement' },
  alarme: { h: 1.9, dur: 0.42, n: 2, gl: 1.2, vol: 0.7, am: 0.7, br: 0.5, nom: 'Alarme' },
  appel: { h: 1.15, dur: 1.15, n: 0, gl: 1.3, vol: 0.55, am: 0.3, br: 0.3, nom: 'Appel' },
  mal: { h: 2.05, dur: 0.4, n: -9, gl: 0.68, vol: 0.85, am: 1.8, br: 1.2, nom: 'Plainte' },
  mort: { h: 1.25, dur: 2.0, n: -9, gl: 0.4, vol: 0.8, am: 0.6, br: 1.6, nom: 'Râle' },
};
const SATURE = new Float32Array(257).map((_, i) => Math.tanh((i / 128 - 1) * 2.6) * 0.62);
const LAMPES = new Float32Array(1025).map((_, i) => { const x = i / 512 - 1; return Math.tanh(x * 9 + 0.5) - Math.tanh(0.5); }); // saturation d'un ampli à lampes, un peu dissymétrique
function electrique(t, dur, vol, notes, { gain = 0.5, sourdine = false, bus = null } = {}) { // guitare électrique : les cordes saturent ensemble, puis le haut-parleur mange les aigus
  const pre = AC.createGain(), amp = AC.createWaveShaper(), hp = AC.createBiquadFilter(), bosse = AC.createBiquadFilter(), lp = AC.createBiquadFilter(); amp.curve = LAMPES; amp.oversample = '2x'; hp.type = 'highpass'; hp.frequency.value = 95; bosse.type = 'peaking'; bosse.frequency.value = 1500; bosse.gain.value = 5; lp.type = 'lowpass'; lp.Q.value = 0.9; lp.frequency.setValueAtTime(sourdine ? 1700 : 4200, t); lp.frequency.exponentialRampToValueAtTime(sourdine ? 500 : 2300, t + dur);
  pre.gain.setValueAtTime(gain, t); pre.gain.exponentialRampToValueAtTime(gain * (sourdine ? 0.05 : 0.3), t + dur); pre.connect(amp); amp.connect(hp); hp.connect(bosse); bosse.connect(lp); env(lp, t, vol, dur, bus, 0.004);
  for (const f of notes) for (const d of [-3, 4]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.setValueAtTime(d + 18, t); o.detune.linearRampToValueAtTime(d, t + 0.05); o.connect(pre); o.start(t); o.stop(t + dur + 0.02); }
}
function gorge(t, v, S, E) {
  const n = Math.max(1, S.n + E.n), d = clamp(S.d * E.dur, 0.05, 3.4), f = S.f * E.h * var_(0.07), gl = E.gl * (S.gl > 1 ? 1.1 : 0.95), vol = v * E.vol;
  for (let i = 0; i < n; i++) {
    const t0 = t + i * d * 1.18, di = d * var_(0.14), fi = f * var_(0.05), att = Math.min(0.12, di * 0.22);
    const sortie = AC.createGain(); sortie.gain.setValueAtTime(0.0008, t0); sortie.gain.linearRampToValueAtTime(vol * 0.9, t0 + att); sortie.gain.setValueAtTime(vol * 0.9, t0 + di * 0.55); sortie.gain.exponentialRampToValueAtTime(0.0008, t0 + di);
    let fin = sortie; if (E.ferme) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(160, S.F[0] * 1.7); sortie.connect(lp); fin = lp; }
    if (t0 + di > finSon) finSon = t0 + di; fin.connect(SORTIE || busFx);
    const roule = AC.createGain(); roule.gain.value = 1;
    if (S.am) { const l = AC.createOscillator(), p = AC.createGain(); l.type = 'sine'; l.frequency.value = S.am * E.am * var_(0.1); p.gain.value = 0.55; l.connect(p); p.connect(roule.gain); l.start(t0); l.stop(t0 + di); }
    // La voix se fabrique comme une vraie : une glotte instable, puis une gorge qui s'ouvre et se referme.
    const rauque = E.am > 1 && di > 0.18, tremble = AC.createBufferSource(), tl = AC.createBiquadFilter(), tg = AC.createGain(); tremble.buffer = noiseBuf; tremble.loop = true; tl.type = 'lowpass'; tl.frequency.value = rauque ? 55 : 18; tg.gain.value = fi * (rauque ? 1.5 : 0.35); tremble.connect(tl); tl.connect(tg); tremble.start(t0, Math.random() * 3); tremble.stop(t0 + di);
    let source = roule; if (rauque) { source = AC.createWaveShaper(); source.curve = SATURE; roule.connect(source); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fi / 2, t0); o.frequency.exponentialRampToValueAtTime(Math.max(16, fi * gl / 2), t0 + di); tg.connect(o.frequency); g.gain.setValueAtTime(0.0008, t0); g.gain.linearRampToValueAtTime(0.55, t0 + di * 0.3); g.gain.linearRampToValueAtTime(0.0008, t0 + di * 0.9); o.connect(g); g.connect(roule); o.start(t0); o.stop(t0 + di); }
    for (const [F, q, g] of [[S.F[0], 3, 1.5], [S.F[1], 5, 0.9], [S.F[1] * 1.7, 6, 0.4], [null, 0, 0.3]]) {
      const b = AC.createBiquadFilter(), a = AC.createGain(); b.type = F ? 'bandpass' : 'lowpass'; b.frequency.value = F ? F * var_(0.06) : Math.max(120, fi * 3); if (q) { b.Q.value = q; const F0 = b.frequency.value, o = E.ferme ? 0.12 : 0.28; b.frequency.setValueAtTime(F0 * (1 - o), t0); b.frequency.linearRampToValueAtTime(F0 * (1 + o * 0.6), t0 + di * 0.35); b.frequency.linearRampToValueAtTime(F0 * (1 - o), t0 + di); } a.gain.value = g * 0.55; source.connect(b); b.connect(a); a.connect(sortie);
    }
    for (const [mult, type] of [[1, S.o], [1.012, S.o === 'triangle' ? 'sine' : S.o]]) {
      const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(fi * mult, t0); o.frequency.exponentialRampToValueAtTime(fi * mult * (S.gl > 1 ? S.gl : 1), t0 + di * 0.35); o.frequency.exponentialRampToValueAtTime(Math.max(18, fi * mult * gl), t0 + di); tg.connect(o.frequency); o.connect(roule); o.start(t0); o.stop(t0 + di);
    }
    const br = S.br * E.br; if (br > 0.05) noise(t0, di, vol * br * 0.35, 'bandpass', S.F[0] * 1.6, S.F[0] * 0.8, null, att, 1.2);
    if (S.sub) tone(t0, di * 1.15, vol * 0.5, 'sine', Math.max(34, fi * 0.75), Math.max(26, fi * 0.55), null, att);
  }
}
const especeVoix = u => VOIX[u.type] ? u.type : u.def.radius > 1.5 ? 'allosaurus' : u.def.radius > 0.9 ? 'iguanodon' : 'raptor';
for (const k in VOIX) for (const e in EMOTIONS) { SND['vx_' + k + '_' + e] = (t, v) => gorge(t, v, VOIX[k], EMOTIONS[e]); BRUITS['vx_' + k + '_' + e] = EMOTIONS[e].nom; }
BRUITS.piaule = 'Petit qui appelle';
function voixDe(u, emotion, v = 1) { // un petit pépie, sauf quand il souffre
  snd(u.juv && emotion !== 'mal' && emotion !== 'mort' ? 'piaule' : 'vx_' + especeVoix(u) + '_' + emotion, u.x, u.z, v);
}
SND.souffle = (t, v) => { noise(t, 0.55, v * 0.22, 'bandpass', 420, 260, null, 0.25); noise(t + 0.75, 0.8, v * 0.18, 'bandpass', 300, 180, null, 0.2); };

// ---- Armes : claquement, détonation, coup de boutoir, queue, puis la mécanique ----
const metal = (t, v, f = 2600) => { noise(t, 0.022, v * 0.5, 'highpass', f); tone(t, 0.035, v * 0.16, 'square', f * 0.62, f * 0.5); };
const douille = (t, v) => { tone(t, 0.09, v * 0.07, 'sine', 5200, 5000); tone(t + 0.07, 0.07, v * 0.04, 'sine', 4700, 4600); };
function detonation(t, v, claq, corps, bas, queue) {
  v *= 1.5; // un coup de feu domine, sans écraser le reste
  noise(t, 0.012, v * 1.1, 'highpass', claq);
  noise(t + 0.003, queue * 0.45, v * 0.95, 'lowpass', corps, 180);
  tone(t, 0.14, v * 0.75, 'sine', bas * 2.4, bas * 0.6);
  noise(t + 0.02, queue, v * 0.3, 'bandpass', 620, 140, null, 0.03);
}
const ARME_SONS = {
  fusil: (t, v) => { detonation(t, v, 3800, 3600, 72, 0.7); metal(t + 0.42, v, 1900); metal(t + 0.58, v, 2500); douille(t + 0.75, v); },
  lunette: (t, v) => { detonation(t, v, 4400, 3000, 58, 1.0); metal(t + 0.55, v, 1800); metal(t + 0.74, v, 2400); douille(t + 0.95, v); },
  pompe: (t, v) => { detonation(t, v, 2600, 2200, 60, 0.75); metal(t + 0.34, v * 1.2, 1100); metal(t + 0.48, v * 1.2, 1500); douille(t + 0.6, v * 0.5); },
  aiguille: (t, v) => { noise(t, 0.14, v * 0.55, 'bandpass', 2400, 900, null, 0.008); tone(t, 0.07, v * 0.25, 'sine', 320, 110); metal(t + 0.5, v * 0.7, 2200); },
  pistolet: (t, v) => { detonation(t, v * 0.8, 4200, 2200, 95, 0.4); metal(t + 0.07, v * 0.7, 2800); douille(t + 0.4, v * 0.7); },
  p45: (t, v) => { detonation(t, v * 0.9, 3000, 2000, 78, 0.5); metal(t + 0.09, v * 0.8, 2100); douille(t + 0.45, v * 0.8); },
  magnum: (t, v) => { detonation(t, v, 3600, 3200, 60, 0.8); metal(t + 0.12, v, 1600); douille(t + 0.55, v); },
  howdah: (t, v) => { detonation(t, v * 1.1, 2200, 2400, 50, 0.9); },
  levier: (t, v) => { detonation(t, v, 3400, 3000, 66, 0.7); metal(t + 0.24, v, 1300); metal(t + 0.3, v * 0.8, 3100); metal(t + 0.42, v, 1700); douille(t + 0.55, v); },
  revolver: (t, v) => { detonation(t, v, 3000, 2800, 82, 0.6); metal(t + 0.2, v * 0.5, 2900); },
  arbalete: (t, v) => { tone(t, 0.22, v * 0.5, 'triangle', 190, 92); tone(t, 0.11, v * 0.2, 'sawtooth', 380, 210); noise(t, 0.05, v * 0.35, 'highpass', 1600); noise(t + 0.02, 0.22, v * 0.12, 'bandpass', 2600, 900, null, 0.03); },
  ar: (t, v) => { detonation(t, v * 0.9, 5200, 4400, 92, 0.42); metal(t + 0.035, v * 0.7, 3400); tone(t + 0.04, 0.2, v * 0.07, 'sine', 1180, 1150); douille(t + 0.45, v); },
  ak: (t, v) => { detonation(t, v, 3200, 2900, 76, 0.5); metal(t + 0.045, v, 1400); douille(t + 0.5, v); },
  express: (t, v) => { detonation(t, v * 1.15, 2400, 1900, 46, 1.4); detonation(t + 0.014, v * 0.6, 3000, 1500, 40, 1.1); },
  silencieux: (t, v) => { noise(t, 0.09, v * 0.55, 'lowpass', 1500, 300); tone(t, 0.07, v * 0.3, 'sine', 140, 60); metal(t + 0.03, v * 0.6, 2400); douille(t + 0.45, v); },
};
for (const k in ARME_SONS) SND['arme_' + k] = ARME_SONS[k];
// Rechargement : les gestes sont répartis sur la vraie durée de l'arme.
const chargeur = (t, v, d) => { metal(t + d * 0.08, v, 1500); noise(t + d * 0.14, 0.12, v * 0.14, 'bandpass', 900, 500); metal(t + d * 0.6, v * 1.2, 900); metal(t + d * 0.65, v, 2200); metal(t + d * 0.86, v, 1600); metal(t + d * 0.9, v * 1.2, 2800); };
const uneParUne = (n, f) => (t, v, d) => { metal(t + d * 0.05, v, 1400); for (let i = 0; i < n; i++) { const a = t + d * (0.2 + 0.58 * i / n); metal(a, v * 0.7, f); noise(a + 0.04, 0.05, v * 0.14, 'bandpass', 700, 500); } metal(t + d * 0.88, v * 1.1, 1100); metal(t + d * 0.93, v, 2400); };
const RECHARGES = {
  fusil: uneParUne(4, 2400), lunette: chargeur, pompe: uneParUne(4, 900), levier: uneParUne(5, 2100), revolver: uneParUne(5, 3400), ar: chargeur, ak: chargeur, pistolet: chargeur, p45: chargeur, magnum: chargeur, howdah: (t, v, d) => { metal(t + d * 0.1, v, 1000); douille(t + d * 0.3, v * 1.3); metal(t + d * 0.55, v, 1900); metal(t + d * 0.7, v, 1900); metal(t + d * 0.9, v * 1.2, 800); },
  aiguille: (t, v, d) => { metal(t + d * 0.1, v, 2000); noise(t + d * 0.35, d * 0.25, v * 0.2, 'highpass', 2600, 4200, null, 0.1); metal(t + d * 0.85, v, 1800); },
  arbalete: (t, v, d) => { for (let i = 0; i < 10; i++) metal(t + d * (0.08 + i * 0.06), v * 0.45, 1200 + i * 90); tone(t + d * 0.78, 0.12, v * 0.15, 'triangle', 140, 190); metal(t + d * 0.9, v, 1000); },
  express: (t, v, d) => { metal(t + d * 0.08, v * 1.2, 900); douille(t + d * 0.25, v * 1.5); metal(t + d * 0.5, v, 2000); metal(t + d * 0.64, v, 2000); metal(t + d * 0.88, v * 1.4, 700); },
};
for (const k in RECHARGES) SND['rech_' + k] = (t, v) => RECHARGES[k](t, v, ARMES[k].rec);
SND.acouphene = (t, v) => { tone(t + 0.12, 2.4, v * 0.045, 'sine', 6100, 6000, null, 0.08); tone(t + 0.12, 1.8, v * 0.02, 'sine', 7300, 7200, null, 0.08); };
function sonTir() { const A = CH.A, k = CH.reg.arme; snd(A.sil ? 'arme_silencieux' : 'arme_' + k, CH.h.x, CH.h.z, 1); if (!A.sil && A.recul >= 0.03 && !OPT.calme) snd('acouphene'); }
function sonRecharge() { snd('rech_' + CH.reg.arme); }

// ---- Les pas : le sol change le bruit ----
Object.assign(SND, {
  pas_herbe: (t, v) => { noise(t, 0.11, v * 0.2, 'bandpass', 2600 * var_(0.2), 1100, null, 0.015); noise(t, 0.06, v * 0.18, 'lowpass', 500, 180); },
  pas_boue: (t, v) => { noise(t, 0.14, v * 0.3, 'lowpass', 600 * var_(0.2), 160, null, 0.02); tone(t + 0.05, 0.08, v * 0.12, 'sine', 160, 320); },
  pas_roche: (t, v) => { noise(t, 0.03, v * 0.3, 'highpass', 2200 * var_(0.2)); noise(t + 0.045, 0.06, v * 0.16, 'bandpass', 1500, 900); tone(t, 0.04, v * 0.12, 'sine', 180, 90); },
  pas_feuilles: (t, v) => { for (let i = 0; i < 4; i++) noise(t + i * 0.022 * var_(0.4), 0.028, v * 0.2, 'highpass', 3000 * var_(0.3)); noise(t, 0.08, v * 0.12, 'lowpass', 500, 200); },
  matos: (t, v) => { metal(t, v * 0.16, 3600 * var_(0.2)); noise(t + 0.05, 0.09, v * 0.08, 'bandpass', 900, 600); },
});
function surface(x, z) {
  if (inWaterAt(x, z)) return 'plouf';
  if (groundY(x, z) < WATER_Y + 0.35) return 'pas_boue';
  if (rocks.some(r => Math.hypot(r.x - x, r.z - z) < r.r + 1.6)) return 'pas_roche';
  if (trees.some(a => Math.hypot(a.x - x, a.z - z) < 2.6)) return 'pas_feuilles';
  return currentMap === 'badlands' || currentMap === 'canyon' ? 'pas_roche' : 'pas_herbe';
}
function pasHeros() { const h = CH.h; snd(surface(h.x, h.z), h.x, h.z, CH.court ? 1.1 : CH.bas ? 0.28 : 0.65); if (CH.court) snd('matos', h.x, h.z, 1); }

// ---- L'ambiance : trois nappes qui tournent (vent, pluie, eau), des cris au loin, et le silence ----
let nappes = null;
function nappe(type, f, q) { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; if (q) b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(busAmb); s.start(0, alea() * 3); return { b, g }; }
const vers = (p, v, k = 0.4) => p.setTargetAtTime(v, AC.currentTime, k);
Object.assign(SND, {
  insecte: (t, v) => { tone(t, 0.5, v * 0.025, 'sawtooth', 190 * var_(0.2), 230, null, 0.2); },
  coeur: (t, v) => { tone(t, 0.11, v * 0.6, 'triangle', 104, 52, null, 0.012); tone(t + 0.19, 0.1, v * 0.38, 'triangle', 88, 46, null, 0.012); },
  halete: (t, v) => { noise(t, 0.3, v * 0.14, 'bandpass', 1100, 1500, null, 0.14); noise(t + 0.42, 0.34, v * 0.18, 'bandpass', 800, 500, null, 0.08); },
});
function predateurProche() { return units.some(u => u.b && u.alive && !u.capt && u.b.tmp === 'chasse' && u.def.radius >= 0.6 && Math.hypot(u.x - CH.h.x, u.z - CH.h.z) < 34); }
function stepSon(dt) {
  const actif = phase === 'chasse' && CH && CH.h && !CH.pause;
  if (actif) {
    if (CH.acoust !== CH.reg.carte) { CH.acoust = CH.reg.carte; acoustique(CH.reg.carte); }
    if ((CH.silT = (CH.silT || 0) - dt) <= 0) { CH.silT = 0.6; const s = predateurProche(); if (s && !CH.silence && (CH.menace || 0) < 2 && CH.C !== CONTRATS.apprendre) ditUneFois('silence', 'Plus un oiseau. Quelque chose chasse, pas loin.'); CH.silence = s; }
  }
  if (!AC || VOL.fx <= 0 || (AC.state && AC.state !== 'running')) { return; }
  if (!nappes || nappes.ac !== AC) nappes = { ac: AC, vent: nappe('bandpass', 420, 0.7), pluie: nappe('bandpass', 3400, 0.4), eau: nappe('bandpass', 950, 1.1) };
  if (!actif) { for (const k of ['vent', 'pluie', 'eau']) vers(nappes[k].g.gain, 0, 0.15); return; }
  const h = CH.h, pluie = WX.id === 'pluie', sec = currentMap === 'canyon' || currentMap === 'badlands', raf = 0.65 + 0.25 * Math.sin(time * 0.23) + 0.18 * Math.sin(time * 0.71);
  vers(nappes.vent.g.gain, (sec ? 0.13 : 0.075) * raf * (WX.id === 'brouillard' ? 0.35 : pluie ? 1.4 : 1)); vers(nappes.vent.b.frequency, (sec ? 340 : 480) * (0.7 + raf * 0.5));
  vers(nappes.pluie.g.gain, pluie ? 0.2 : 0);
  let d = 99; for (const m of MAPCFG.mares || []) d = Math.min(d, Math.hypot(m[0] - h.x, m[1] - h.z) - m[2]);
  vers(nappes.eau.g.gain, clamp(1 - d / 13, 0, 1) * 0.09 * (0.8 + 0.2 * Math.sin(time * 3.1)));
  if ((CH.insT = (CH.insT || 3) - dt) <= 0) { CH.insT = (currentMap === 'marais' ? 2 : 6) * var_(0.6); if (!CH.silence && WX.id === 'clair') snd('insecte', h.x + alea() * 8 - 4, h.z + alea() * 8 - 4, 1); }
  // présence : de temps en temps, une bête paisible souffle près de toi ou appelle au loin
  if ((CH.presT = (CH.presT || 4) - dt) <= 0) {
    CH.presT = 6 * var_(0.6); const L = units.filter(u => u.b && u.alive && !u.capt && paisible(u.b));
    if (L.length) { const u = L[Math.floor(alea() * L.length)], e = Math.hypot(u.x - h.x, u.z - h.z); if (e < 18) snd('souffle', u.x, u.z, 0.5 + u.def.radius * 0.5); else if (!CH.silence) voixDe(u, 'appel', 0.6); }
  }
  if (CH.souffle < 45 && (CH.halT = (CH.halT || 0) - dt) <= 0) { CH.halT = 0.85 + CH.souffle / 90; snd('halete', undefined, undefined, (45 - CH.souffle) / 45 + 0.3); }
  if (h.alive && ((CH.menace || 0) >= 2 || h.hp < h.maxHp * 0.35) && (CH.coeurT = (CH.coeurT || 0) - dt) <= 0) { CH.coeurT = h.hp < h.maxHp * 0.35 ? 0.62 : 0.85; snd('coeur', undefined, undefined, 0.9); }
}

// ---- La parole : un marmonnement par personnage, sans mots ----
// hauteur, débit (s par syllabe), volume, onde
const TIMBRES = {
  vauquelin: [142, 0.1, 1.2, 'sawtooth'], elly: [262, 0.09, 1, 'triangle'],
  damien: [116, 0.11, 1, 'sawtooth'], jonah: [138, 0.085, 1.1, 'square'], paulin: [178, 0.075, 1, 'square'], lucas: [104, 0.14, 0.8, 'triangle'], guylain: [128, 0.095, 1.15, 'sawtooth'], pib: [164, 0.078, 1, 'triangle'], adrien: [122, 0.12, 1.2, 'sawtooth'], gaspard: [134, 0.08, 1.05, 'sawtooth'],
};
const VOYELLES = { a: [800, 1200], e: [500, 1800], i: [300, 2300], o: [500, 900], u: [330, 800], y: [300, 2100] };
function babil(t, v, qui, txt) {
  const [f, deb, vol, onde] = TIMBRES[qui] || [160, 0.09, 1, 'square'], lettres = txt.toLowerCase().normalize('NFD').replace(/[^a-z?!]/g, ''), V = lettres.split('').filter(c => VOYELLES[c]), n = clamp(Math.round(V.length / 2.2), 2, 13);
  for (let i = 0; i < n; i++) {
    const c = V[Math.floor(i * V.length / n)] || 'a', F = VOYELLES[c], t0 = t + i * deb * 1.15, monte_ = /\?$/.test(lettres) && i >= n - 2 ? 1.35 : 1, p = f * monte_ * (1 + ((lettres.charCodeAt(i % lettres.length) % 7) - 3) * 0.035);
    const o = AC.createOscillator(); o.type = onde; o.frequency.setValueAtTime(p, t0); o.frequency.exponentialRampToValueAtTime(p * 0.92, t0 + deb);
    for (const [fo, g] of [[F[0], 0.34], [F[1], 0.16]]) { const b = AC.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fo; b.Q.value = 5; o.connect(b); env(b, t0, v * vol * g * (onde === 'triangle' ? 3 : 1), deb, null, 0.012); }
    o.start(t0); o.stop(t0 + deb);
  }
  const fin = t + n * deb * 1.15 + 0.03;
  if (qui === 'damien') noise(fin, 0.28, v * 0.22, 'bandpass', 700, 2800, null, 0.12, 3);
  if (qui === 'guylain' && /bwarh/i.test(txt)) SND.bwarh(fin, v);
}
function parole(qui, txt) { SND.parole = (t, v) => babil(t, v, qui, txt); snd('parole', undefined, undefined, 0.75); }

// ---- Sonothèque : pour écouter chaque son et dire ce qui ne va pas ----
function showSons(retour, espece = 'trex') {
  const b = (id, t) => `<button class="pxb" data-son="${id}">${t}</button>`, nom = k => DEFS[k] ? DEFS[k].label : k;
  show('sons', `<h2>Sonothèque</h2><p class="dim">Choisis un animal, puis ce qu'il dit.</p><div class="reponses sons">${Object.keys(VOIX).filter(k => DEFS[k]).map(k => `<button class="pxb${k === espece ? ' go' : ''}" data-esp="${k}">${nom(k)}</button>`).join('')}</div>
    <h3>${nom(espece)}</h3><div class="reponses sons">${Object.entries(EMOTIONS).map(([e, E]) => b('vx_' + espece + '_' + e, E.nom)).join('')}</div>
    <h3>Tirs</h3><div class="reponses sons">${Object.keys(ARME_SONS).map(k => b('arme_' + k, ARMES[k] ? ARMES[k].nom : 'Avec silencieux')).join('')}</div>
    <h3>Rechargements</h3><div class="reponses sons">${Object.keys(RECHARGES).map(k => b('rech_' + k, ARMES[k].nom)).join('')}</div>
    <h3>Pas et corps</h3><div class="reponses sons">${[['pas_herbe', 'Herbe'], ['pas_feuilles', 'Feuilles'], ['pas_boue', 'Boue'], ['pas_roche', 'Roche'], ['plouf', 'Eau'], ['pas', 'Pas lourd'], ['halete', 'Essoufflé'], ['coeur', 'Cœur'], ['souffle', 'Souffle de bête']].map(([i, t]) => b(i, t)).join('')}</div>
    <h3>Voix des gens</h3><div class="reponses sons">${Object.keys(TIMBRES).filter(k => PERSOS[k]).map(k => `<button class="pxb" data-qui="${k}">${PERSOS[k].nom}</button>`).join('')}</div>
    <div class="pied"><button class="pxb go" id="retourSon">Retour</button></div>`);
  document.querySelectorAll('[data-son]').forEach(e => e.onclick = () => { initAudio(); snd(e.dataset.son); });
  document.querySelectorAll('[data-qui]').forEach(e => e.onclick = () => { initAudio(); parole(e.dataset.qui, 'Alors, tu viens chasser ou tu comptes rester planté là ? Bwarhh.'); });
  document.querySelectorAll('[data-esp]').forEach(e => e.onclick = () => { const y = $('page').scrollTop; showSons(retour, e.dataset.esp); $('page').scrollTop = y; });
  on('retourSon', retour);
}
