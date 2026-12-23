// ================= Sons (tous synthétisés, aucun fichier) =================
let AC = null, busFx, busMus, noiseBuf, sndCount = 0;
const VOL = { fx: 0.7, mus: 0.4 };
function initAudio() { // un navigateur n'autorise le son qu'après un clic
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  try {
    AC = new Ctx();
    const comp = AC.createDynamicsCompressor(); comp.connect(AC.destination);
    busFx = AC.createGain(); busMus = AC.createGain(); busFx.connect(comp); busMus.connect(comp); setVolumes();
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function setVolumes() { if (AC) { busFx.gain.value = VOL.fx * 0.6; busMus.gain.value = VOL.mus * 0.35; } }
addEventListener('pointerdown', initAudio); addEventListener('keydown', initAudio);
function env(node, t, vol, dur, bus) { const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); node.connect(g); g.connect(bus || busFx); return g; }
function noise(t, dur, vol, type, f0, f1, bus) { const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(f); env(f, t, vol, dur, bus); s.start(t, Math.random() * 0.5, dur); }
function tone(t, dur, vol, type, f0, f1, bus) { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(o, t, vol, dur, bus); o.start(t); o.stop(t + dur); }
const SND = {
  tir: (t, v) => { noise(t, 0.09, v * 0.5, 'bandpass', 1800, 500); tone(t, 0.06, v * 0.25, 'square', 240, 70); },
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
  pas: (t, v) => tone(t, 0.2, v * 0.6, 'sine', 70, 30),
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
function snd(id, x, z, v = 1) {
  if (SIM) return;
  if (id !== 'pas' && x !== undefined) heat = Math.min(1, heat + 0.02);
  if (!AC || VOL.fx <= 0) return;
  const t = AC.currentTime;
  if (t - (sndLast[id] || -1) < 0.045) return; sndLast[id] = t;
  if (x !== undefined) { const d = Math.hypot(x - camTarget.x, z - camTarget.z); v *= clamp(1.25 - d / (viewH * 1.1 + 18), 0.06, 1); }
  SND[id](t, v);
}
// Musique : un séquenceur de 16 pas. Plus le combat chauffe, plus il y a d'instruments.
let musStep = 0, musNext = 0;
const BASS = [55, 55, 65.4, 49], MEL = [220, 0, 261.6, 0, 329.6, 0, 293.7, 261.6, 220, 0, 196, 0, 246.9, 0, 220, 0];
function stepMusic(dt) {
  heat = Math.max(0, heat - dt * 0.09);
  if (!AC || VOL.mus <= 0 || AC.state !== 'running') return;
  const inB = phase === 'battle' || phase === 'over' || (phase === 'chasse' && heat > 0.3), k = inB ? heat : 0, len = 60 / (inB ? 96 + k * 34 : 72) / 4;
  if (musNext < AC.currentTime) musNext = AC.currentTime + 0.05;
  while (musNext < AC.currentTime + 0.15) {
    const s = musStep % 16, bar = (musStep >> 4) % 4, t = musNext;
    if (s % 8 === 0) tone(t, len * 7, 0.5, 'triangle', BASS[bar], 0, busMus);
    if (inB && (s === 0 || s === 6 || s === 10)) tone(t, 0.22, 0.9, 'sine', 95, 38, busMus);
    if (k > 0.25 && s % 4 === 2) noise(t, 0.05, 0.3, 'highpass', 5000, 0, busMus);
    if (k > 0.5 && (s === 4 || s === 12)) noise(t, 0.14, 0.6, 'bandpass', 1400, 700, busMus);
    if (k > 0.7 && s % 2 === 0) tone(t, len * 1.6, 0.22, 'square', BASS[bar] * 2, 0, busMus);
    if (MEL[s] && (musStep >> 4) % 2 === (inB ? 1 : 0)) tone(t, len * 3, inB ? 0.16 : 0.24, 'square', MEL[s] * (bar === 3 ? 0.89 : 1), 0, busMus);
    musStep++; musNext += len;
  }
}
