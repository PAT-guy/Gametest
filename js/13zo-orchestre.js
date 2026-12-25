// ================= Orchestre : lit les partitions, règle la table de mixage, passe du calme au danger, et fait jouer Lucas au camp =================
const DEGRES = { 1: 0, b: 1, 2: 2, 4: 5, 5: 7, 6: 9, 8: 12 }, NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCORDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 5: [0, 7, 12] };
function litNote(s) { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('note illisible : ' + s); return 12 * (+m[3] + 1) + NOTES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
function litAccord(s) { const m = /^([A-G])([#b]?)(.*)$/.exec(s); if (!m || !ACCORDS[m[3]]) throw new Error('accord illisible : ' + s); return { r: (NOTES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, q: m[3], T: ACCORDS[m[3]] }; }
function litMelodie(t, N) { // une liste de notes par mesure ; une mesure fausse est une erreur, pas un silence
  return t.split('|').map((b, k) => { let p = 0; const L = []; for (const x of b.trim().split(/\s+/)) { const m = /^(\.|[A-G][#b]?\d)(\/?)(m?):(\d+)(~?)$/.exec(x); if (!m) throw new Error('mélodie illisible : ' + x); if (m[1] !== '.') L.push({ s: p, n: litNote(m[1]), tire: !!m[2], et: !!m[3], d: +m[4], vib: !!m[5] }); p += +m[4]; } if (p !== N) throw new Error('mesure ' + (k + 1) + ' : ' + p + ' pas au lieu de ' + N + ' (' + b.trim() + ')'); return L; });
}
const bas = (r, mini) => mini + ((r - mini) % 12 + 12) % 12; // la même note, juste au-dessus d'un plancher
function voicing(A, mini) { const V = []; for (let n = mini; V.length < 6; n++) if (A.T.some(t => (t + A.r) % 12 === n % 12)) V.push(n); return V; }
const PLANCHER = { basse: 28, contrebasse: 28, acide: 33, archets: 52 };
function compile(nom) { // partition -> liste d'événements rangés par pas
  const P = COMPOS[nom]; if (P.ev) return P; const N = P.mesure || (P.temps === 3 ? 12 : 16), temps = P.temps || 4, r = makeRng(nom.length * 977 + P.bpm), S = {}, ev = []; let total = 0;
  for (const k in P.sec) {
    const Q = P.sec[k], L = [], A = Q.acc.split(' '), met = (s, e) => { (L[s] = L[s] || []).push(Object.assign({ v: 1, pan: 0, dt: (r() - 0.5) * 0.009, va: 0.9 + r() * 0.2, prise: Math.floor(r() * 6), seuil: 0 }, e)); };
    if (A.length !== Q.n) throw new Error(nom + '/' + k + ' : ' + A.length + ' accords pour ' + Q.n + ' mesures');
    const acc = (m, s) => { const a = A[m].split(','); return litAccord(a[Math.min(a.length - 1, Math.floor(s / N * a.length))]); };
    if (Q.bat) for (let m = 0; m < Q.n; m++) { // batterie, avec une relance avant la section suivante et une cymbale au départ
      const B = BAT[Q.bat], relance = m === Q.n - 1 && !Q.sansRelance && !/^(coeur|valse|dub|onedrop)/.test(Q.bat);
      for (const q in B) { if (B[q].length !== N) throw new Error(nom + ' : rythme ' + Q.bat + '/' + q); for (let s = 0; s < N; s++) { const c = B[q][s]; if (c === '.' || relance && s >= N * 0.75 && q !== 'k' && q !== 'K') continue; const doux = c === '-'; met(m * N + s, { i: 'bat', n: doux && q === 's' ? 'g' : q, d: 40, v: Q.vb * (doux ? 0.45 : 1) * ({ k: 0.88, K: 0.85, s: 1.45, T: 0.5, h: 0.72, o: 0.6, r: 0.65, c: 0.8, z: 0.75, t: 0.7, b: 0.75, p: 1, g: 1, 3: 0.6 }[q] || 1), pan: { h: 0.28, o: 0.3, r: -0.35, c: -0.3, z: 0.4, t: 0.35, b: -0.15, 1: -0.3, 2: 0.05, 3: 0.35 }[q] || 0, dt: (r() - 0.5) * 0.004, seuil: 'shco'.includes(q) ? 0.25 : 0 }); } }
      if (relance) { const F = /techno/.test(Q.bat) ? 'pppp' : /noz|guerre/.test(Q.bat) ? 'T3TT' : /shuffle/.test(Q.bat) ? 's12' : 's123'; for (let s = Math.ceil(N * 0.75), j = 0; s < N; s++, j++) met(m * N + s, { i: 'bat', n: F[j % F.length], d: 40, v: Q.vb * (0.6 + j * 0.1), pan: j * 0.25 - 0.4, seuil: 0.25 }); }
      if (m === 0 && !Q.sansRelance && /^(rock|metal|shuffle$|techno$|guerre)/.test(Q.bat)) met(0, { i: 'bat', n: 'c', d: 60, v: Q.vb * 0.5, pan: -0.3, seuil: 0.25 });
    }
    for (const p of Q.p || []) { const [role, i, x] = p;
      if (role === 'bourdon') { for (const n of p[4]) for (let m = 0; m < Q.n; m += 1) met(m * N, { i, n, d: N + 1, v: p[2], pan: p[3], lie: 1 }); continue; }
      if (role === 'nappes') { for (let m = 0; m < Q.n; m++) { const a = A[m].split(','); a.forEach((_, j) => voicing(acc(m, j * N / a.length), 55).slice(0, 3).forEach((n, v) => met(m * N + j * N / a.length, { i, n, d: N / a.length + 1, v: x, pan: p[3] + (v - 1) * 0.35, lie: 1 }))); } continue; }
      const motifs = x.split('|'), v = p[3], pan = p[4] || 0, echo = p[5] === 'echo'; for (const t of motifs) if (t.length !== N) throw new Error(nom + '/' + k + ' : motif ' + role + ' de ' + t.length);
      for (let m = 0; m < Q.n; m++) { const t = motifs[m % motifs.length]; for (let s = 0; s < N; s++) { const c = t[s]; if (c === '.' || c === '_') continue; let d = 1; while (s + d < N && t[s + d] === '_') d++; const a = acc(m, s);
        if (role === 'basse' || role === 'ostinato') { const base = bas(a.r, PLANCHER[i] || 28), g = c === '3' ? (a.T.includes(4) ? 4 : 3) : c === '7' ? 10 : DEGRES[c]; if (g === undefined) throw new Error('degré ' + c); met(m * N + s, { i, n: base + g, d: d * (d > 1 ? 1 : i === 'contrebasse' ? 2 : 1.6), v: v * (s % temps ? 0.85 : 1), pan }); }
        else if (role === 'arp') { const V = [bas(a.r, 40)].concat(voicing(a, 52)); met(m * N + s, { i, n: V[+c] + (i === 'perle' ? 12 : 0), d: i === 'perle' ? 3 : 7, v: v * (c === '0' ? 1.1 : s % 4 ? 0.8 : 0.95), pan, echo }); }
        else { const V = voicing(a, i === 'seche' ? 50 : i === 'orgue' || i === 'nappe' ? 57 : 56).slice(0, 4), bref = c === '-' ? 0.5 : 1; V.forEach((n, j) => met(m * N + s, { i, n, d: c === 'X' ? d : d > 1 ? d : i === 'nappe' ? 2 : 1.1, v: v * bref * (0.75 + 0.08 * j), pan, dt: i === 'seche' || i === 'claire' ? j * 0.008 : 0, echo })); } } }
    }
    if (Q.riff) { const R = litMelodie(Q.riff[1], N); for (let m = 0; m < Q.n; m++) for (const x of R[m % R.length]) for (const c of [-1, 1]) met(m * N + x.s, { i: x.et ? 'etouffe' : 'puissance', n: x.n, d: x.d * (x.et ? 0.9 : 0.98), v: Q.riff[0] * (x.et ? 1.1 : 1), pan: c * 0.88, prise: c > 0 ? 1 : 0, dt: c > 0 ? 0.004 + r() * 0.011 : 0, seuil: 0.35 }); } // deux prises, une de chaque côté
    for (const M of [Q.mel, Q.mel2]) if (M) { const R = litMelodie(M[3], N); for (let m = 0; m < Q.n; m++) { const tour = Math.floor(m / R.length), i = tour % 2 && M[5] ? M[5] : M[0], sol = i === 'soliste' || i === 'crunch'; for (const x of R[m % R.length]) met(m * N + x.s, { i, n: x.n, d: x.d * (sol ? 1.02 : 0.95), v: M[1] * (i === M[0] ? 1 : i === 'soliste' ? 0.95 : 1.6), pan: i !== M[0] ? -M[2] : M[2], tire: x.tire, vib: x.vib || x.d >= temps * 1.5, echo: M[4] === 'echo' || sol, seuil: 0.5 }); } }
    S[k] = { L, n: Q.n * N, pompe: Q.pompe };
  }
  for (const k of P.ordre.split(' ')) { S[k].L.forEach((L, s) => { ev[total + s] = L; }); if (S[k].pompe) for (let s = 0; s < S[k].n; s += temps) (ev[total + s] = (ev[total + s] || []).slice()).push({ pompe: temps }); total += S[k].n; }
  P.ev = ev; P.total = total; P.N = N; P.t = temps; P.pas = 60 / P.bpm / temps; P.duree = total * P.pas; P.cles = [...new Set(ev.flat().filter(e => e && e.i).map(e => cleNote(e.i, e.n, e.prise)))]; return P;
}

// ---- La table de mixage : chaque morceau a ses tranches (volume, place dans l'image stéréo, part de salle), puis un filtre et une place quand il sort de l'ampli de Lucas ----
const MUS = { ac: null, L: {}, mode: '', danger: 0, alerte: 0, vif: 0 }, SALLE = { cordes: 0.5, flute: 0.5, cor: 0.45, claire: 0.22, seche: 0.2, soliste: 0.22, crunch: 0.2, puissance: 0.08, etouffe: 0.03, basse: 0, contrebasse: 0.05, acide: 0, bat: 0.12, archets: 0.3, melodica: 0.25, accordeon: 0.2, bombarde: 0.25, perle: 0.3, orgue: 0.15, laser: 0.2, nappe: 0.3 };
const NIVEAU = { ile: 0.8, alerte: 1.15, danger: 0.9, blues: 1, rock: 0.72, reggae: 0.88, musette: 1.4, electro: 1, metal: 0.68, gavotte: 0.85 };
const panoramique = x => { if (!AC.createStereoPanner) return AC.createGain(); const p = AC.createStereoPanner(); p.pan.value = clamp(x, -1, 1); return p; };
function monteOrchestre() {
  if (MUS.ac === AC) return; MUS.ac = AC; MUS.L = {}; MUS.mode = ''; MUS.danger = MUS.alerte = 0; const c = AC.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 2.5; c.attack.value = 0.012; c.release.value = 0.22; c.connect(busMus); MUS.mix = c;
  const n = Math.floor(AC.sampleRate * 1.7), ir = AC.createBuffer(2, n, AC.sampleRate), r = makeRng(77); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (0.75 - 0.55 * u) * (r() * 2 - 1 - y); d[i] = i < AC.sampleRate * 0.012 ? 0 : y * Math.pow(1 - u, 3.4); } }
  const v = AC.createConvolver(), g = AC.createGain(); v.buffer = ir; g.gain.value = 0.9; v.connect(g); g.connect(c); MUS.salle = v;
}
function lecteur(nom) {
  if (MUS.L[nom]) return MUS.L[nom]; const P = compile(nom), L = { nom, P, i: 0, next: 0, cible: 0, dort: 0, T: {}, k: 1 }; L.entree = AC.createGain(); L.filtre = AC.createBiquadFilter(); L.filtre.type = 'lowpass'; L.filtre.frequency.value = 18000; L.pan = panoramique(0); L.bus = AC.createGain(); L.bus.gain.value = 0;
  L.vers = AC.createGain(); L.vers.connect(L.bus); L.bus.connect(MUS.mix); L.entree.connect(L.filtre); L.filtre.connect(L.pan); L.pan.connect(L.vers); L.salle = AC.createGain(); L.sb = AC.createGain(); L.sb.gain.value = 0; L.salle.connect(L.sb); L.sb.connect(MUS.salle);
  const e = AC.createDelay(1.5), f = AC.createGain(), b = AC.createBiquadFilter(), s = AC.createGain(); e.delayTime.value = Math.min(1.4, P.pas * 3); f.gain.value = 0.36; b.type = 'lowpass'; b.frequency.value = 2400; s.gain.value = 0.3; L.echo = AC.createGain(); L.echo.connect(e); e.connect(b); b.connect(f); f.connect(e); b.connect(s); s.connect(L.entree); return MUS.L[nom] = L;
}
function tranche(L, e) { const k = e.i + '|' + e.pan.toFixed(1) + (e.echo ? 'e' : ''); if (L.T[k]) return L.T[k]; const g = AC.createGain(), p = panoramique(e.pan), s = AC.createGain(); s.gain.value = (SALLE[e.i] || 0) * (e.n === 'k' || e.n === 'K' ? 0 : 1); g.connect(p); p.connect(L.entree); p.connect(s); s.connect(L.salle); if (e.echo) { const w = AC.createGain(); w.gain.value = e.i === 'soliste' || e.i === 'crunch' ? 0.45 : 1; p.connect(w); w.connect(L.echo); } g.sorte = e.i; return L.T[k] = g; }
function joueNote(L, e, t) {
  if (e.pompe) { for (const k in L.T) if (L.T[k].sorte === 'nappe') { const g = L.T[k].gain; g.setValueAtTime(0.22, t); g.linearRampToValueAtTime(1, t + e.pompe * L.P.pas * 0.8); } return; } // la nappe s'efface sous chaque coup de grosse caisse
  if (e.seuil > L.k + 0.001) return; const I = INSTR[e.i], E = banque.get(cleNote(e.i, e.n, e.prise)); if (!E) return;
  const s = AC.createBufferSource(), g = AC.createGain(), v = Math.max(0.0005, e.v * e.va), d = Math.max(0.03, e.d * L.P.pas), taux = I.frappe ? 1 : Math.pow(2, (e.n - E.n) / 12), rel = I.rel + (e.lie ? 0.15 : 0); t = Math.max(AC.currentTime, t + e.dt); s.buffer = E.b; s.playbackRate.setValueAtTime(taux, t);
  if (E.boucle) { s.loop = true; s.loopStart = DEBUT; s.loopEnd = DEBUT + BOUCLE; } if (e.tire) { s.playbackRate.setValueAtTime(taux * 0.891, t); s.playbackRate.linearRampToValueAtTime(taux, t + Math.min(0.16, d * 0.45)); }
  let o = null; if (I.vibre && e.vib && d > 0.3) { o = AC.createOscillator(); const p = AC.createGain(); o.frequency.value = 5.4; p.gain.setValueAtTime(0, t + 0.16); p.gain.linearRampToValueAtTime(taux * I.vibre, t + Math.min(d, 0.55)); o.connect(p); p.connect(s.playbackRate); o.start(t); o.stop(t + d + rel); }
  if (I.att) { const a = Math.min(I.att, d * 0.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); } else g.gain.setValueAtTime(v, t);
  if (!I.frappe) { g.gain.setValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + rel); } s.connect(g); g.connect(tranche(L, e)); s.start(t); s.stop(I.frappe ? t + E.b.duration : t + d + rel + 0.01);
}
function avanceLecteur(L, avance) {
  const P = L.P, now = AC.currentTime; if (L.next < now) L.next = now + 0.05;
  while (L.next < now + avance) {
    const E = P.ev[L.i]; if (E) for (const e of E) joueNote(L, e, L.next + (P.swing && L.i % 2 ? P.pas * P.swing : 0));
    L.next += P.pas; if (++L.i >= P.total) { L.i = 0; L.next += phase === 'chasse' ? P.pause || 0 : Math.min(4, P.pause || 0); }
  }
}
// ---- Qui joue ? Le danger tient quelques secondes après la dernière menace, sinon la musique clignoterait ----
function musiqueVoulue() {
  const P = pisteChoisie(), now = AC.currentTime;
  if (phase === 'chasse' && CH) { const m = CH.menace || 0; if (!CH.pause) { if (m >= 2) MUS.danger = now + 5; else if (m >= 0.5) MUS.alerte = now + 4; } return now < MUS.danger ? 'danger' : now < MUS.alerte ? 'alerte' : P ? SAVE.chasse.piste : 'ile'; }
  MUS.danger = MUS.alerte = 0; if (phase === 'battle' || phase === 'over') return 'danger'; return P && page === 'chasse' && onglet === 'camp' ? SAVE.chasse.piste : 'ile';
}
function relancePiste() { const L = MUS.L[SAVE.chasse.piste]; if (L) { L.i = 0; L.next = 0; } }
const lucasAuCamp = () => phase === 'chasse' && CH && !CH.pause ? CH.gens.find(g => g.k === 'lucas' && !g.absent && !(CH.ami && CH.ami.g === g && CH.ami.parti)) : null;
const RESIDENTS = ['ile', 'alerte', 'danger'];
function stepMusic(dt) {
  heat = Math.max(0, heat - dt * 0.09); if (!AC || VOL.mus <= 0 || AC.state !== 'running') return; monteOrchestre();
  if (!MUS.prep) { MUS.prep = true; for (const k of RESIDENTS) prepareNotes(compile(k).cles); }
  const v = musiqueVoulue(), now = AC.currentTime, P = compile(v);
  if (v !== MUS.voulu) { MUS.voulu = v; prepareNotes(P.cles, true); if (!RESIDENTS.includes(v)) { const garde = new Set(RESIDENTS.concat(v).flatMap(k => compile(k).cles)); for (const k of [...banque.keys()]) if (!garde.has(k)) banque.delete(k); for (let i = aFaire.length; i--;) if (!garde.has(aFaire[i])) aFaire.splice(i, 1); } } // un seul morceau de Lucas en mémoire à la fois
  avanceBanque(); const pret = P.cles.every(k => banque.has(k)), joue = pret ? v : MUS.mode; // tant que les notes se fabriquent, l'ancienne musique continue
  if (joue !== MUS.mode) {
    const vite = joue === 'danger', L = lecteur(joue); if (vite || joue === 'alerte') { L.i = 0; L.next = 0; } else if (now > L.dort) L.i -= L.i % P.N;
    for (const k in MUS.L) if (k !== joue && MUS.L[k].cible) { const Q = MUS.L[k], T = vite ? 0.12 : k === 'danger' ? 1.4 : 0.8; Q.cible = 0; Q.dort = now + T * 5; Q.bus.gain.setTargetAtTime(0, now, T); Q.sb.gain.setTargetAtTime(0, now, T); }
    L.cible = NIVEAU[joue]; L.dort = Infinity; const T = vite ? 0.02 : joue === 'alerte' ? 0.7 : MUS.mode ? 1.1 : 0.05; L.bus.gain.setTargetAtTime(L.cible, now, T); L.sb.gain.setTargetAtTime(L.cible, now, T); MUS.mode = joue;
  }
  const pause = phase === 'chasse' && CH && CH.pause; if (pause !== MUS.pause) { MUS.pause = pause; busMus.gain.setTargetAtTime(VOL.mus * 0.35 * (pause ? 0.45 : 1), now, 0.2); }
  for (const k in MUS.L) { const L = MUS.L[k]; if (now > L.dort) continue; L.k = k === 'danger' && phase !== 'chasse' ? 0.1 + heat : 1; if (phase !== 'chasse' && L.next > now + 4) L.next = now + 4; avanceLecteur(L, 0.28); }
  // Au camp, le morceau sort de l'ampli de Lucas : il vient de sa direction et s'assourdit avec la distance. En s'éloignant, il redevient ta musique.
  const L = MUS.L[MUS.mode], g = !RESIDENTS.includes(MUS.mode) && lucasAuCamp(); MUS.vif = 0;
  if (g && L) { const o = oreilles(), dx = g.x - o.x, dz = g.z - o.z, d = Math.hypot(dx, dz), a = 1 - smooth(14, 34, d), q = d > 0.01 ? Math.min(1, d / 4) / d : 0; MUS.vif = a > 0 && L.next < now + 0.4 ? 1 : 0; if (L.pan.pan) L.pan.pan.setTargetAtTime(clamp((dx * -o.fz + dz * o.fx) * q * 0.7, -1, 1) * a, now, 0.08); L.filtre.frequency.setTargetAtTime(lerp(18000, clamp(15000 * Math.exp(-d / 16), 2600, 15000), a), now, 0.12); L.vers.gain.setTargetAtTime(lerp(1, clamp(1.25 - d / 26, 0.62, 1.2), a), now, 0.12); MUS.proche = true; }
  else if (L && MUS.proche) { MUS.proche = false; for (const k in MUS.L) { const Q = MUS.L[k]; if (Q.pan.pan) Q.pan.pan.setTargetAtTime(0, now, 0.3); Q.filtre.frequency.setTargetAtTime(18000, now, 0.3); Q.vers.gain.setTargetAtTime(1, now, 0.3); } }
}
const tempsMusical = () => { const L = MUS.L[MUS.mode]; return L ? (L.i - (L.next - AC.currentTime) / L.P.pas) / L.P.t : 0; }; // position en temps, pour battre la mesure
const _gesteMus = gesteHabitant;
gesteHabitant = function (g, d) { // quand son morceau passe, Lucas le joue : la main droite gratte en croches, la tête marque le temps
  if (g.k !== 'lucas' || !MUS.vif || !g.m.userData.bras || g.m.userData.bras.length < 2) return _gesteMus(g, d);
  const [a, b] = g.m.userData.bras, t = tempsMusical(), m = Math.sin(t * Math.PI * 2 * (MUS.L[MUS.mode].P.bpm > 125 ? 1 : 2)); a.rotation.set(0, 0, 0); b.rotation.set(m * 0.14, 0, m * 0.05); g.m.userData.head.rotation.x = 0.12 + Math.pow(Math.abs(Math.cos(t * Math.PI)), 3) * 0.16; g.m.rotation.z = Math.sin(t * Math.PI) * 0.03; g.air = undefined;
};
const _gesteMarche = gesteHabitant; gesteHabitant = function (g, d) { if (CH.ami && CH.ami.g === g && CH.ami.vit > 0.3) return; return _gesteMarche(g, d); }; // en marche, les bras suivent les jambes
