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
  // Chaque famille a sa piste : un coup de feu ne fait plus plonger la musique ni les voix. Le dernier étage empêche la saturation.
  const comp = (seuil, taux, att, rel, genou) => { const c = AC.createDynamicsCompressor(); c.threshold.value = seuil; c.ratio.value = taux; c.attack.value = att; c.release.value = rel; c.knee.value = genou; return c; };
  const sortie = AC.createGain(), garde = comp(-9, 12, 0.002, 0.09, 6), plafond = AC.createWaveShaper(), C = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); C[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); }
  sortie.gain.value = 0.8; plafond.curve = C; sortie.connect(garde); garde.connect(plafond); plafond.connect(AC.destination); const effets = comp(-20, 5, 0.003, 0.16, 12); effets.connect(sortie); voixSon = [];
  busFx = AC.createGain(); busMus = AC.createGain(); busAmb = AC.createGain(); busVoix = AC.createGain(); busFx.connect(effets); busVoix.connect(sortie); busMus.connect(sortie); busAmb.connect(sortie);
  verbIn = AC.createGain(); verbSortie = AC.createGain(); verbSortie.connect(busFx); setVolumes();
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate); const d = noiseBuf.getChannelData(0), r = makeRng(1234); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  acoustique(acoust);
}
function initAudio() { // un navigateur n'autorise le son qu'après un clic
  if (AC) { if (AC.state !== 'running' && AC.state !== 'closed' && AC.resume) { const r = AC.resume(); if (r && r.catch) r.catch(() => { }); } return; } // « interrupted » : un appel ou un changement d'application sur iPhone
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  try { monte(new Ctx()); } catch (e) { AC = null; }
}
function setVolumes() { if (AC) { busFx.gain.value = VOL.fx * 0.6; busAmb.gain.value = VOL.fx * 0.6; busVoix.gain.value = VOL.fx * 1.3; busMus.gain.value = VOL.mus * 0.35; } }
addEventListener('pointerdown', initAudio); addEventListener('keydown', initAudio);
let voixSon = [], finSon = 0, busVoix = null; // sons en cours, et instant où finit celui qu'on fabrique
function env(node, t, vol, dur, bus, att) { // enveloppe : attaque (nette par défaut), puis extinction
  if (t + dur > finSon) finSon = t + dur;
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
  const cle = x === undefined ? id : id + Math.round(x / 5) + ',' + Math.round(z / 5); if (t - (sndLast[cle] || -1) < 0.045) return; // le même son au même endroit ; deux bêtes peuvent crier ensemble
  if (x === undefined) { const s = AC.createGain(); if (!reserveVoix(id, v, t, s, [s])) return; sndLast[cle] = t; s.connect(id === 'parole' ? busVoix : busFx); emetSon(id, t, v, s); return; }
  const P = dernierPlace = place(x, z), f = AC.createBiquadFilter(), g = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(), e = AC.createGain();
  f.type = 'lowpass'; f.frequency.value = P.coupe; if (g.pan) g.pan.value = P.pan; e.gain.value = P.echo; f.connect(g); g.connect(busFx); g.connect(e); e.connect(verbIn);
  const s = AC.createGain(); if (!reserveVoix(id, v * P.gain, t, s, [s, f, g, e])) { g.disconnect(); e.disconnect(); return; }
  sndLast[cle] = t; if (Object.keys(sndLast).length > 400) for (const k in sndLast) if (t - sndLast[k] > 1) delete sndLast[k]; s.connect(f); emetSon(id, t + P.retard, v * P.gain, s);
}
function emetSon(id, t, v, s) { finSon = t + 0.1; SORTIE = s; try { SND[id](t, v); } finally { SORTIE = null; } const q = voixSon[voixSon.length - 1]; if (q) q.fin = finSon + 0.05; }
// Un téléphone ne sait pas calculer trente cris à la fois : au-delà du plafond, le son le moins utile s'éteint en douceur.
const rangSon = id => /^(arme_|vx_.*_(rugit|mal|mort)|machoire|explosion|roar|parole)/.test(id) ? 3 : /^(vx_|rech_|coeur|clic|ordre|alerte|renfort|radio|chair|recharge|burin)/.test(id) ? 2 : /^(pas_|pas$|insecte|souffle|matos|plouf|halete|cri$)/.test(id) ? 0 : 1;
const maxVoix = () => typeof auDoigt === 'function' && auDoigt() ? 9 : 16;
function reserveVoix(id, v, t, s, noeuds) {
  voixSon = voixSon.filter(q => { if (q.fin > t) return true; for (const n of q.noeuds) try { n.disconnect(); } catch (e) { } return false; });
  const q = { id, n: rangSon(id) + Math.min(0.9, v * 0.5), t, fin: t + 9, s, noeuds };
  while (voixSon.length >= maxVoix()) { const m = voixSon.reduce((a, b) => b.n - (t - b.t) * 0.3 < a.n - (t - a.t) * 0.3 ? b : a); if (m.n - (t - m.t) * 0.3 > q.n) return false; m.s.gain.cancelScheduledValues(t); m.s.gain.setValueAtTime(m.s.gain.value, t); m.s.gain.linearRampToValueAtTime(0, t + 0.04); voixSon.splice(voixSon.indexOf(m), 1); setTimeout(() => { for (const n of m.noeuds) try { n.disconnect(); } catch (e) { } }, 120); }
  voixSon.push(q); return true;
}
// La musique est écrite dans 13zn-partitions.js et jouée par 13zo-orchestre.js.
