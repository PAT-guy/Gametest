// ================= Sons (tous synthétisés, aucun fichier) =================
let AC = null, busFx, busMus, busAmb, noiseBuf, sndCount = 0, SORTIE = null, verbIn = null, verbSortie = null, verbNoeud = null;
const VOL = { fx: 0.7, mus: 0.4 };
// Acoustique de chaque carte : durée de la queue, part renvoyée, retard de l'écho franc (0 = aucun).
const ACOUSTIQUE = { vallee: [1.3, 0.55, 0], meandres: [1.1, 0.5, 0], marais: [0.6, 0.35, 0], badlands: [1.9, 0.75, 0.24], canyon: [2.8, 1, 0.41] };
let acoust = 'vallee';
function acoustique(k) { // réponse de la salle, fabriquée avec un tirage à part pour ne rien changer au jeu
  acoust = ACOUSTIQUE[k] ? k : 'vallee'; if (!AC || !verbIn) return;
  const [dur, , echo] = ACOUSTIQUE[acoust], n = Math.floor(AC.sampleRate * dur), ir = AC.createBuffer(2, n, AC.sampleRate), r = makeRng(4242);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / n, 3.2) * 0.35;
    if (echo) for (let e = 1; e <= 3; e++) { const i0 = Math.floor(AC.sampleRate * echo * e * (c ? 1.07 : 1)), L = Math.floor(AC.sampleRate * 0.03); for (let i = 0; i < L && i0 + i < n; i++) d[i0 + i] += (r() * 2 - 1) * (1 - i / L) * 0.8 / e; }
  }
  const v = AC.createConvolver(); v.buffer = ir; if (verbNoeud) { verbIn.disconnect(); verbNoeud.disconnect(); } verbNoeud = v; verbIn.connect(v); v.connect(verbSortie);
}
function monte(ctx) { // branche toute la console sur un contexte (celui du navigateur, ou un rendu hors ligne pour les essais)
  AC = ctx; SORTIE = null; verbNoeud = null;
  const comp = AC.createDynamicsCompressor(); comp.connect(AC.destination);
  busFx = AC.createGain(); busMus = AC.createGain(); busAmb = AC.createGain(); busFx.connect(comp); busMus.connect(comp); busAmb.connect(comp);
  verbIn = AC.createGain(); verbSortie = AC.createGain(); verbSortie.connect(busFx); setVolumes();
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate); const d = noiseBuf.getChannelData(0), r = makeRng(1234); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  acoustique(acoust);
}
function initAudio() { // un navigateur n'autorise le son qu'après un clic
  if (AC) { if (AC.state === 'suspended' && AC.resume) AC.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  try { monte(new Ctx()); } catch (e) { AC = null; }
}
function setVolumes() { if (AC) { busFx.gain.value = VOL.fx * 0.6; busAmb.gain.value = VOL.fx * 0.6; busMus.gain.value = VOL.mus * 0.35; } }
addEventListener('pointerdown', initAudio); addEventListener('keydown', initAudio);
function env(node, t, vol, dur, bus, att) { // enveloppe : attaque (nette par défaut), puis extinction
  const g = AC.createGain(); if (att) { g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(vol, t + att); } else g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur); node.connect(g); g.connect(bus || SORTIE || busFx); return g;
}
function noise(t, dur, vol, type, f0, f1, bus, att, q) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); if (q) f.Q.value = q;
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(f); env(f, t, Math.max(0.001, vol), dur, bus, att); s.start(t, (sndCount++ * 0.6180339) % 3); s.stop(t + dur + 0.02);
}
function tone(t, dur, vol, type, f0, f1, bus, att) { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(o, t, Math.max(0.001, vol), dur, bus, att); o.start(t); o.stop(t + dur); }
const SND = {
  tir: (t, v) => { noise(t, 0.012, v * 0.6, 'highpass', 3500); noise(t, 0.09, v * 0.5, 'bandpass', 1800, 500); tone(t, 0.06, v * 0.25, 'square', 240, 70); },
  lourd: (t, v) => { noise(t, 0.28, v * 0.8, 'lowpass', 2600, 200); tone(t, 0.16, v * 0.5, 'square', 160, 40); },
  pompe: (t, v) => { noise(t, 0.2, v * 0.8, 'lowpass', 3200, 300); noise(t + 0.28, 0.05, v * 0.2, 'highpass', 3000); },
  mitraille: (t, v) => noise(t, 0.05, v * 0.4, 'bandpass', 1300, 600),
  flamme: (t, v) => noise(t, 0.35, v * 0.3, 'lowpass', 700, 300),
  flechette: (t, v) => tone(t, 0.1, v * 0.25, 'sine', 1400, 500),
  crachat: (t, v) => noise(t, 0.16, v * 0.35, 'bandpass', 900, 2200),
  explosion: (t, v) => { noise(t, 0.9, v * 1.2, 'lowpass', 900, 60); tone(t, 0.5, v * 0.9, 'sine', 110, 28); },
  morsure: (t, v) => { noise(t, 0.09, v * 0.45, 'lowpass', 1500, 300); tone(t, 0.08, v * 0.3, 'triangle', 180, 60); },
  petitcri: (t, v) => { tone(t, 0.16, v * 0.22, 'sawtooth', 900, 1500); tone(t + 0.14, 0.15, v * 0.18, 'sawtooth', 1400, 600); },
  moyencri: (t, v) => { tone(t, 0.4, v * 0.3, 'sawtooth', 300, 140); noise(t, 0.35, v * 0.2, 'bandpass', 700, 300); },
  roar: (t, v) => { tone(t, 1.3, v * 0.6, 'sawtooth', 120, 45); tone(t, 1.3, v * 0.4, 'square', 77, 38); noise(t, 1.2, v * 0.6, 'bandpass', 500, 140); },
  pas: (t, v) => { tone(t, 0.28, v * 0.7, 'sine', 68, 28); noise(t, 0.2, v * 0.45, 'lowpass', 220, 60); noise(t + 0.03, 0.12, v * 0.12, 'bandpass', 1500, 500); },
  cri: (t, v) => tone(t, 0.25, v * 0.18, 'triangle', 520, 240),
  arbre: (t, v) => { noise(t, 0.6, v * 0.5, 'bandpass', 600, 150); for (let i = 0; i < 4; i++) noise(t + i * 0.07, 0.03, v * 0.4, 'highpass', 1800); },
  clic: (t, v) => tone(t, 0.05, v * 0.2, 'square', 660, 880),
  ordre: (t, v) => { tone(t, 0.06, v * 0.2, 'square', 440); tone(t + 0.07, 0.08, v * 0.2, 'square', 660); },
  alerte: (t, v) => { for (let i = 0; i < 3; i++) tone(t + i * 0.13, 0.1, v * 0.3, 'square', 880, 700); },
  renfort: (t, v) => { [392, 523, 659].forEach((f, i) => tone(t + i * 0.1, 0.16, v * 0.22, 'square', f)); },
  victoire: (t, v) => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.14, 0.35, v * 0.25, 'square', f)); },
  defaite: (t, v) => { [392, 330, 262, 196].forEach((f, i) => tone(t + i * 0.22, 0.4, v * 0.25, 'triangle', f)); },
  tonnerre: (t, v) => noise(t, 1.8, v * 1.2, 'lowpass', 500, 40),
};
const sndLast = {};
let heat = 0; // intensité du combat, 0 à 1 : pilote la musique
// D'où écoute-t-on ? Du chasseur et de son regard à pied, du centre de la vue en bataille.
function oreilles() {
  if (phase === 'chasse' && CH && CH.h) return { x: CH.h.x, z: CH.h.z, fx: Math.sin(CH.yaw), fz: Math.cos(CH.yaw), pied: true };
  return { x: camTarget.x, z: camTarget.z, fx: -Math.sin(camYaw), fz: -Math.cos(camYaw), pied: false };
}
function obstacle(o, x, z, d) { // 0 : rien, 1 : tout un relief
  const a = groundY(o.x, o.z) + 1.7, b = groundY(x, z) + 1.6; let k = 0; for (let i = 1; i < 8; i++) k = Math.max(k, groundY(lerp(o.x, x, i / 8), lerp(o.z, z, i / 8)) - lerp(a, b, i / 8)); let m = clamp(k / 2.5, 0, 1);
  const ux = (x - o.x) / d, uz = (z - o.z) / d, coupe = s => { const t = (s.x - o.x) * ux + (s.z - o.z) * uz; return t > 1 && t < d - 0.8 ? Math.abs((s.x - o.x) * uz - (s.z - o.z) * ux) : 99; };
  for (const r of rocks) if (r.r > 1 && coupe(r) < r.r * 0.8) m += 0.35; if (d < 60) for (const t of trees) if (coupe(t) < 0.6) m += 0.09; return Math.min(1, m);
}
function place(x, z) { // ce que la distance et la direction font à un son
  const o = oreilles(), dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), k = d > 0.01 ? Math.min(1, d / 4) / d : 0;
  const pan = clamp((dx * -o.fz + dz * o.fx) * k * 0.9, -1, 1), dos = Math.max(0, -(dx * o.fx + dz * o.fz) * k);
  const mur = o.pied && d > 3 ? obstacle(o, x, z, d) : 0; // colline, rocher ou bois serré entre la source et l'oreille
  return {
    d, pan, dos, gain: o.pied ? Math.max(0.06, 1 / (1 + d / 16)) * (1 - 0.35 * mur) : clamp(1.25 - d / (viewH * 1.1 + 18), 0.06, 1),
    coupe: clamp(18000 * Math.exp(-d / (o.pied ? 42 : 90)) * (1 - 0.7 * dos) * (1 - 0.72 * mur), 420, 18000),
    retard: o.pied ? Math.min(0.5, d / 340) : 0, echo: clamp(0.1 + d / 70, 0, 0.7) * ACOUSTIQUE[acoust][1],
  };
}
let dernierPlace = null; // gardé pour les essais automatiques
function snd(id, x, z, v = 1) {
  if (SIM) return;
  if (id !== 'pas' && x !== undefined) heat = Math.min(1, heat + 0.02);
  if (!AC || VOL.fx <= 0 || !SND[id]) return;
  const t = AC.currentTime;
  if (t - (sndLast[id] || -1) < 0.045) return; sndLast[id] = t;
  if (x === undefined) { SND[id](t, v); return; }
  const P = dernierPlace = place(x, z), f = AC.createBiquadFilter(), g = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(), e = AC.createGain();
  f.type = 'lowpass'; f.frequency.value = P.coupe; if (g.pan) g.pan.value = P.pan; e.gain.value = P.echo; f.connect(g); g.connect(busFx); g.connect(e); e.connect(verbIn);
  SORTIE = f; try { SND[id](t + P.retard, v * P.gain); } finally { SORTIE = null; }
}
// Musique : un séquenceur de 16 pas. Plus le combat chauffe, plus il y a d'instruments.
let musStep = 0, musNext = 0;
const BASS = [55, 55, 65.4, 49], MEL = [220, 0, 261.6, 0, 329.6, 0, 293.7, 261.6, 220, 0, 196, 0, 246.9, 0, 220, 0];
function stepMusic(dt) {
  heat = Math.max(0, heat - dt * 0.09);
  if (!AC || VOL.mus <= 0 || AC.state !== 'running') return;
  const pied = phase === 'chasse' && CH, menace = pied && !CH.pause ? CH.menace || 0 : 0; // à pied, la musique suit le danger, pas le bruit
  const P = pisteChoisie(); if (P && menace < 2 && (pied ? !CH.pause : page === 'chasse' && typeof onglet !== 'undefined' && onglet === 'camp')) return jouePiste(P);
  const inB = phase === 'battle' || phase === 'over' || menace >= 2, k = inB ? (pied ? Math.max(0.55, heat) : heat) : 0, len = 60 / (inB ? 96 + k * 34 : 72) / 4;
  if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.15) {
    const s = musStep % 16, bar = (musStep >> 4) % 4, t = musNext;
    if (pied && !inB) { // calme : quelques notes, de longs silences. Bête en éveil : un battement sourd et une note qui frotte.
      if (menace >= 0.5) { if (s % 8 === 0) tone(t, len * 3, 0.55, 'sine', 55, 49, busMus); if (s === 4 && bar % 2) tone(t, len * 10, 0.12, 'sawtooth', 233, 220, busMus, len * 4); }
      else if ((musStep >> 4) % 8 < 2 && MEL[s]) tone(t, len * 6, 0.14, 'triangle', MEL[s], 0, busMus, len);
      musStep++; musNext += len; continue;
    }
    if (s % 8 === 0) tone(t, len * 7, 0.5, 'triangle', BASS[bar], 0, busMus);
    if (inB && (s === 0 || s === 6 || s === 10)) tone(t, 0.22, 0.9, 'sine', 95, 38, busMus);
    if (k > 0.25 && s % 4 === 2) noise(t, 0.05, 0.3, 'highpass', 5000, 0, busMus);
    if (k > 0.5 && (s === 4 || s === 12)) noise(t, 0.14, 0.6, 'bandpass', 1400, 700, busMus);
    if (k > 0.7 && s % 2 === 0) tone(t, len * 1.6, 0.22, 'square', BASS[bar] * 2, 0, busMus);
    if (MEL[s] && (musStep >> 4) % 2 === (inB ? 1 : 0)) tone(t, len * 3, inB ? 0.16 : 0.24, 'square', MEL[s] * (bar === 3 ? 0.89 : 1), 0, busMus);
    musStep++; musNext += len;
  }
}
