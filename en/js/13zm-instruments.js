// ================= Instruments : chaque note est fabriquée une fois par calcul, gardée en mémoire, puis rejouée comme un échantillon =================
// Rien n'est tiré avec Math.random : la musique ne doit jamais changer le déroulement d'une partie.
const FE = 24000; // cadence des échantillons ; les cordes saturées sont calculées au double, puis ramenées
const frequence = n => 440 * Math.pow(2, (n - 69) / 12);
function filtre(type, f, sr, q = 0.707, db = 0) { // cellule du second ordre, renvoie une fonction échantillon par échantillon
  const w = 2 * Math.PI * Math.min(f, sr * 0.46) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = Math.pow(10, db / 40); let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'bas') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'haut') { b1 = -1 - c; b0 = b2 = -b1 / 2; } else if (type === 'bande') { b0 = al; b1 = 0; b2 = -al; } else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}
// Corde pincée : une impulsion de bruit tourne dans une boucle longue comme une période, et perd ses aigus à chaque tour.
function corde(out, f, sr, r, { tient = 4, sombre = 0.3, mediator = 0.13, clair = 0.7, vol = 1, debut = 0 } = {}) {
  const P = sr / f - sombre, L = Math.floor(P - 0.15), fr = P - L, C = (1 - fr) / (1 + fr), d = new Float32Array(L + 2), g = Math.pow(10, -3 / (f * tient)), ex = new Float32Array(L + 1);
  let y = 0, moy = 0; for (let i = 0; i <= L; i++) { y += clair * (r() * 2 - 1 - y); ex[i] = y; moy += y / (L + 1); }
  const D = Math.max(1, Math.round(L * mediator)); let p = 0, z = 0, ax = 0, ay = 0; const N = L + 1, n0 = Math.floor(debut * sr);
  for (let i = n0; i < out.length; i++) { const j = i - n0, e = j <= L ? ex[j] - moy : 0, e2 = j >= D && j - D <= L ? ex[j - D] - moy : 0, s = d[p]; const lp = (1 - sombre) * s + sombre * z; z = s; const a = C * lp + ax - C * ay; ax = lp; ay = a; const v = e - e2 + g * a; d[p] = v; p = p + 1 === N - 1 ? 0 : p + 1; out[i] += v * vol; }
}
function ampli(x, sr, { gain, biais = 0.25, grave = 130, creux = 0, presence = 5, plafond = 4600, resserre = 0 }) { // préampli, deux étages de lampes, puis un haut-parleur de douze pouces
  const h1 = filtre('haut', grave, sr), m = filtre('cloche', 750, sr, 0.8, 4), h2 = filtre('haut', 72, sr, 0.9), corps = filtre('cloche', 135, sr, 0.9, 8), coffre = filtre('cloche', 260, sr, 0.8, 4), c = filtre('cloche', 480, sr, 0.9, creux), pr = filtre('cloche', 2500, sr, 1, presence), l1 = filtre('bas', plafond, sr, 0.8), l2 = filtre('bas', plafond * 1.15, sr, 0.62), dc = Math.tanh(biais); let porte = 1;
  for (let i = 0; i < x.length; i++) { let v = m(h1(x[i])) * gain; v = Math.tanh(v + biais) - dc; v = Math.tanh(v * 2.2); if (resserre) porte = Math.exp(-i / sr * resserre); x[i] = l2(l1(pr(c(coffre(corps(h2(v))))))) * porte; }
  return x;
}
function moitie(x) { const f = filtre('bas', 10500, FE * 2, 0.6), o = new Float32Array(x.length >> 1); for (let i = 0; i < x.length; i++) { const v = f(x[i]); if (i % 2 === 0) o[i >> 1] = v; } return o; }
function finit(x, sr, crete = 0.9, sortie = 0.03) { let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); const n = Math.floor(sortie * sr), k = crete / m; for (let i = 0; i < x.length; i++) x[i] *= k * Math.min(1, (x.length - i) / n, (i + 1) / 24); return x; }
// Son tenu (anche, orgue, archet, flûte) : tous les battements retombent juste au bout de 1,5 s, la boucle ne s'entend pas.
const BOUCLE = 1.5, DEBUT = 0.5;
function tenu(f, r, { harm, voix = [[0, 1]], vib = 0, vv = 5.333, souffle = 0, trem = 0, sale = 0 }) {
  const n = Math.round((BOUCLE + DEBUT) * FE), nb = Math.round(BOUCLE * FE), T = new Float32Array(2049), S = [new Float32Array(n), new Float32Array(n)], cale = q => Math.round(q * BOUCLE) / BOUCLE;
  for (let h = 1; h < 64 && h * f < FE * 0.44; h++) { const a = harm(h, h * f); if (a) { const ph = r() * 6.28; for (let i = 0; i < 2048; i++) T[i] += a * Math.sin(2 * Math.PI * h * i / 2048 + ph); } } T[2048] = T[0];
  voix.forEach(([c, a], k) => { const fv = cale(f * Math.pow(2, c / 1200)), v0 = r(), larg = voix.length > 1 ? (k % 2 ? 0.85 : 0.15) : 0.5, w = cale(vv + (k % 3 - 1) * 0.7); for (let i = 0; i < n; i++) { const t = i / FE, m = vib ? vib * Math.sin(2 * Math.PI * (w * t + v0)) / (2 * Math.PI * w) * fv : 0; let p = fv * t + v0 + m; p = (p - Math.floor(p)) * 2048; const j = p | 0, v = (T[j] + (T[j + 1] - T[j]) * (p - j)) * a * (trem ? 1 - trem + trem * Math.sin(2 * Math.PI * w * t) : 1); S[0][i] += v * Math.sqrt(1 - larg); S[1][i] += v * Math.sqrt(larg); } });
  if (souffle) { const b = new Float32Array(nb); for (let i = 0; i < nb; i++) b[i] = r() * 2 - 1; for (const s of S) { const q = filtre('bande', f * 2, FE, 1.2), h = filtre('haut', 1800, FE); for (let i = -4000; i < n; i++) { const e = b[((i + (s === S[1] ? 9000 : 0)) % nb + nb) % nb], v = q(e) * 1.6 + h(e) * 0.1; if (i >= 0) s[i] += v * souffle * (1 + 2.5 * Math.exp(-i / FE * 18)); } } }
  if (sale) for (const s of S) for (let i = 0; i < n; i++) s[i] = Math.tanh(s[i] * sale) / Math.tanh(sale);
  let m = 1e-6; for (const s of S) for (const v of s) m = Math.max(m, Math.abs(v)); for (const s of S) for (let i = 0; i < n; i++) s[i] *= 0.8 / m; return S;
}
const pince = (dur, f, r, o) => { const x = new Float32Array(Math.floor(dur * FE)); corde(x, f, FE, r, o); return x; };
const sature = (dur, F, r, o, a) => { const sr = FE * 2, x = new Float32Array(Math.floor(dur * sr)); F.forEach((f, i) => corde(x, f, sr, r, Object.assign({ debut: i * 0.004, vol: 1 / Math.sqrt(F.length) }, o))); return moitie(ampli(x, sr, a)); };
const bosse = (f, c, l) => Math.exp(-Math.pow(Math.log2(f / c) / l, 2));
// ecart : une note calculée tous les n demi-tons, les voisines s'obtiennent en jouant un peu plus vite ou plus lentement. att, rel : attaque et relâche.
const INSTR = {
  puissance: { ecart: 1, prises: 2, rel: 0.05, f: (f, r) => sature(2.6, [f, f * 1.4983, f * 2], r, { tient: 7, sombre: 0.22, clair: 0.8, mediator: 0.11 }, { gain: 5.5, creux: -2, presence: 3, grave: 95 }) },
  etouffe: { ecart: 1, prises: 2, rel: 0.03, f: (f, r) => sature(0.4, [f, f * 1.4983], r, { tient: 0.5, sombre: 0.45, clair: 0.55, mediator: 0.06 }, { gain: 6.5, creux: -4, grave: 75, presence: 4, plafond: 4200, resserre: 7 }) },
  soliste: { ecart: 2, prises: 1, rel: 0.07, vibre: 0.011, f: (f, r) => sature(3, [f], r, { tient: 12, sombre: 0.12, clair: 0.75, mediator: 0.17 }, { gain: 14, grave: 260, creux: 2, presence: 4, plafond: 4300 }) },
  crunch: { ecart: 2, prises: 1, rel: 0.07, vibre: 0.012, f: (f, r) => sature(2.4, [f], r, { tient: 6, sombre: 0.2, clair: 0.7, mediator: 0.2 }, { gain: 2.6, grave: 180, creux: 2, presence: 3, plafond: 3900 }) },
  claire: { ecart: 2, prises: 1, rel: 0.05, f: (f, r) => { const x = pince(2, f, r, { tient: 6, sombre: 0.08, clair: 0.75, mediator: 0.09 }), c = filtre('cloche', 2200, FE, 0.8, 4), h = filtre('haut', 140, FE); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(c(h(x[i])) * 1.3); return x; } },
  seche: { ecart: 2, prises: 2, rel: 0.09, f: (f, r) => { const x = pince(3, f, r, { tient: 7, sombre: 0.16, clair: 0.45, mediator: 0.22 }), a = filtre('cloche', 110, FE, 1.6, 6), b = filtre('cloche', 220, FE, 2, 4), c = filtre('cloche', 3000, FE, 0.8, 3), h = filtre('haut', 70, FE); for (let i = 0; i < x.length; i++) x[i] = c(b(a(h(x[i])))); return x; } },
  basse: { ecart: 2, prises: 1, rel: 0.06, f: (f, r) => { const x = pince(2.6, f, r, { tient: 7, sombre: 0.3, clair: 0.4, mediator: 0.2 }), l = filtre('bas', 1900, FE), c = filtre('cloche', 90, FE, 0.8, 4), k = filtre('cloche', 800, FE, 1, 4); let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(l(k(c(x[i] / m))) * 1.8); return x; } },
  contrebasse: { ecart: 2, prises: 1, rel: 0.08, f: (f, r) => { const x = pince(1.4, f, r, { tient: 1.5, sombre: 0.5, clair: 0.3, mediator: 0.3 }), l = filtre('bas', 1100, FE), c = filtre('cloche', 100, FE, 1, 6); for (let i = 0; i < x.length; i++) x[i] = l(c(x[i])); return x; } },
  accordeon: { ecart: 3, att: 0.03, rel: 0.07, f: (f, r) => tenu(f, r, { harm: (h, q) => (1 / Math.pow(h, 0.75)) * (0.35 + bosse(q, 1300, 1.3) + 0.5 * bosse(q, 3000, 0.7)), voix: [[-13, 0.8], [0, 1], [14, 0.8]], trem: 0.04 }) },
  melodica: { ecart: 3, att: 0.045, rel: 0.09, f: (f, r) => tenu(f, r, { harm: (h, q) => (h % 2 ? 1 : 0.55) / Math.pow(h, 0.9) * (0.4 + bosse(q, 1500, 1)), voix: [[0, 1], [5, 0.35]], vib: 0.004, souffle: 0.05 }) },
  orgue: { ecart: 3, att: 0.008, rel: 0.05, f: (f, r) => tenu(f / 2, r, { harm: h => ({ 1: 0.55, 2: 1, 3: 0.5, 4: 0.5, 6: 0.22, 8: 0.3, 12: 0.1, 16: 0.14 })[h] || 0, voix: [[0, 1], [4, 0.7]], vib: 0.004, vv: 6.667, trem: 0.1, sale: 1.1 }) },
  cordes: { ecart: 3, att: 0.28, rel: 0.5, f: (f, r) => tenu(f, r, { harm: (h, q) => Math.exp(-q / 2300) / h * (1 + 0.8 * bosse(q, 450, 0.7)), voix: [[-11, 1], [8, 1], [-4, 1], [13, 1], [2, 1], [-16, 0.7]], vib: 0.006 }) },
  archets: { ecart: 3, att: 0.018, rel: 0.05, f: (f, r) => tenu(f, r, { harm: (h, q) => Math.exp(-q / 3300) / Math.pow(h, 0.85), voix: [[-9, 1], [7, 1], [-3, 1], [12, 1]], souffle: 0.05 }) },
  cor: { ecart: 3, att: 0.07, rel: 0.16, f: (f, r) => tenu(f, r, { harm: (h, q) => Math.exp(-q / 1000) / Math.pow(h, 0.35), voix: [[-5, 1], [4, 1], [9, 0.8]], vib: 0.003, sale: 1.3 }) },
  flute: { ecart: 3, att: 0.07, rel: 0.14, f: (f, r) => tenu(f, r, { harm: h => [0, 1, 0.32, 0.16, 0.05, 0.03][h] || 0, voix: [[0, 1], [3, 0.3]], vib: 0.008, souffle: 0.22 }) },
  bombarde: { ecart: 3, att: 0.025, rel: 0.05, f: (f, r) => tenu(f, r, { harm: (h, q) => 0.15 / h + bosse(q, 1350, 0.75) + 0.6 * bosse(q, 3100, 0.45), voix: [[0, 1], [4, 0.4]], vib: 0.005 }) },
  nappe: { ecart: 3, att: 0.12, rel: 0.3, f: (f, r) => tenu(f, r, { harm: (h, q) => Math.exp(-q / 3200) / h, voix: [[-19, 1], [17, 1], [-11, 1], [12, 1], [-5, 1], [6, 1], [0, 1.2]] }) },
  laser: { ecart: 3, att: 0.006, rel: 0.08, f: (f, r) => tenu(f, r, { harm: (h, q) => (h % 2 ? 1 : 0.6) / h * Math.exp(-q / 5200), voix: [[-8, 1], [0, 1.1], [9, 1]], vib: 0.003, sale: 1.6 }) },
  perle: { ecart: 3, prises: 1, rel: 0.12, f: (f, r) => { const n = Math.floor(0.9 * FE), x = new Float32Array(n); for (let h = 1; h < 14 && h * f < FE * 0.45; h++) for (let i = 0; i < n; i++) x[i] += Math.sin(2 * Math.PI * h * f * (1 + (h % 2 ? 0.001 : -0.001)) * i / FE) / h * Math.exp(-i / FE * (4 + h * 2.2)); return x; } },
  acide: { ecart: 2, prises: 1, rel: 0.04, f: (f, r) => { const n = Math.floor(0.6 * FE), x = new Float32Array(n); let l = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / FE, s = 2 * ((f * t) % 1) - 1, c = 2 * Math.sin(Math.PI * (160 + 2100 * Math.exp(-t * 11)) / FE); l += c * b; b += c * (s - l - 0.38 * b); x[i] = Math.tanh(l * 1.5); } return x; } },
  // Percussions : n choisit la pièce, pas une hauteur.
  bat: { frappe: true, ecart: 1, prises: 3, rel: 0.02 },
};
const PIECES = { k: 'grosse caisse', s: 'caisse claire', g: 'caisse claire effleurée', h: 'charleston fermé', o: 'charleston ouvert', c: 'cymbale', r: 'ride', b: 'bord', p: 'mains', 1: 'tom aigu', 2: 'tom médium', 3: 'tom basse', T: 'grand tambour', K: 'grosse caisse électronique', t: 'tambourin', z: "egg" };
function percussion(q, r) {
  const fab = (d, f) => { const x = new Float32Array(Math.floor(d * FE)); for (let i = 0; i < x.length; i++) x[i] = f(i / FE, i); return x; }, br = () => r() * 2 - 1, v = 0.97 + r() * 0.06;
  const peau = (d, f0, f1, vit, ext, clic, cr) => { let ph = 0; const l = filtre('bas', 3000, FE); return fab(d, t => { ph += (f1 + (f0 - f1) * Math.exp(-t * vit)) * v / FE; return Math.tanh((Math.sin(2 * Math.PI * ph) * Math.exp(-t * ext) + l(br()) * clic * Math.exp(-t * cr)) * 1.5); }); };
  const metal = (d, ext, hp, ton, eclat = 0) => { const F = [2.0, 3.02, 4.16, 5.43, 6.79, 8.21].map(a => a * ton * v), h = filtre('haut', hp, FE), h2 = filtre('haut', hp, FE); return fab(d, t => { let s = 0; for (const f of F) s += (f * t % 1) < 0.5 ? 0.16 : -0.16; return h2(h(s + br() * 0.7)) * (Math.exp(-t * ext) + eclat * Math.exp(-t * 60)); }); };
  if (q === 'k') return peau(0.38, 170, 50, 38, 11, 0.5, 160); if (q === 'K') return peau(0.42, 260, 47, 30, 8, 0.35, 300); if (q === '1') return peau(0.5, 210, 150, 16, 9, 0.25, 40); if (q === '2') return peau(0.55, 165, 112, 15, 8, 0.25, 36); if (q === '3') return peau(0.7, 122, 78, 13, 6.5, 0.25, 32); if (q === 'T') return peau(1.3, 96, 56, 9, 3.6, 0.55, 24);
  if (q === 's' || q === 'g') { const b = filtre('bande', 1900, FE, 0.5), h = filtre('haut', 3200, FE), e = q === 'g' ? 24 : 13; return fab(q === 'g' ? 0.16 : 0.32, t => { const n = br(); return Math.tanh((Math.sin(6.283 * 188 * v * t) * Math.exp(-t * 26) * 0.75 + Math.sin(6.283 * 331 * v * t) * Math.exp(-t * 34) * 0.35 + b(n) * 1.1 * Math.exp(-t * e) + h(n) * 0.38 * Math.exp(-t * e * 1.15)) * (q === 'g' ? 1 : 1.7)); }); }
  if (q === 'h') return metal(0.09, 55, 6200, 205); if (q === 'o') return metal(0.5, 8.5, 5600, 205); if (q === 'c') return metal(1.9, 2.5, 3400, 260, 1.2); if (q === 'r') { const m = metal(1.1, 4.5, 5200, 300, 0.8); return m.map((x, i) => x * 0.7 + 0.1 * Math.sin(6.283 * 3150 * v * i / FE) * Math.exp(-i / FE * 9)); }
  if (q === 'b') return fab(0.09, t => (Math.sin(6.283 * 1650 * v * t) + 0.6 * Math.sin(6.283 * 830 * t)) * Math.exp(-t * 60)); if (q === 'p') { const b = filtre('bande', 1450, FE, 0.8); return fab(0.28, t => b(br()) * (t < 0.03 ? Math.exp(-(t % 0.01) * 230) : Math.exp(-(t - 0.03) * 17))); }
  if (q === 't') return metal(0.2, 20, 7000, 390, 0.6); const h = filtre('bande', 6800, FE, 0.9); return fab(0.09, t => h(br()) * Math.min(1, t * 60) * Math.exp(-t * 42));
}
// ---- La réserve : fabrique les notes à l'avance, une à la fois, pour ne jamais bloquer une image ----
const banque = new Map(), aFaire = [];
const cleNote = (i, n, prise) => { const I = INSTR[i]; return i + '|' + (I.frappe ? n : Math.round(n / I.ecart) * I.ecart) + '|' + prise % (I.prises || 1); };
function fabrique(cle) {
  if (banque.has(cle)) return banque.get(cle); const [i, n, prise] = cle.split('|'), I = INSTR[i]; let g = 7 + +prise * 131; for (const c of cle) g = (g * 31 + c.charCodeAt(0)) % 99991; const r = makeRng(g + 1);
  const x = I.frappe ? percussion(n, r) : I.f(frequence(+n), r), S = Array.isArray(x) ? x : [finit(x, FE)], b = AC.createBuffer(S.length, S[0].length, FE); S.forEach((s, c) => b.getChannelData(c).set(s)); const e = { b, boucle: Array.isArray(x), n: I.frappe ? 0 : +n }; banque.set(cle, e); return e;
}
function prepareNotes(cles, urgent) { const L = cles.filter(c => !banque.has(c) && !aFaire.includes(c)); if (urgent) aFaire.unshift(...L); else aFaire.push(...L); }
function avanceBanque() { const t = performance.now(); while (aFaire.length && performance.now() - t < 5) fabrique(aFaire.shift()); }
