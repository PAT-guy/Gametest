// ================= La peau des bêtes en image nette : « illustration naturaliste » =================
// Teintes fondues (plus de damier facette par facette), lumière lissée, dos sombre et ventre clair.
// Tout est cuit une fois dans la forme : rien à calculer en jouant. Le pixel art garde ses facettes.
const estDino = t => !!DEFS[t] && DEFS[t].team === 'dinos';
// tableaux plats réutilisés d'une forme à l'autre : des dizaines de milliers de sommets, sans un objet par sommet
function peauNette(g, membres) {
  g.updateMatrixWorld(true);
  const L = []; let total = 0; g.traverse(o => { if (o.isMesh && o.geometry.attributes.color) { if (o.geometry.index) o.geometry = o.geometry.toNonIndexed(); else o.geometry = o.geometry.clone(); L.push(o); total += o.geometry.attributes.position.count; } }); if (!L.length) return;
  const id = new Int32Array(total), W = new Float32Array(total * 3), N = new Float32Array(total), pts = new Map(), v = new THREE.Vector3(), N3 = new THREE.Matrix3(); let n = 0, m = 0, bas = 1e9, haut = -1e9;
  const P = new Float32Array(total * 3), S = new Float32Array(total * 3), nS = new Uint16Array(total);
  for (const o of L) {
    const p = o.geometry.attributes.position.array, c = o.geometry.attributes.color.array, e = o.matrixWorld.elements;
    for (let i = 0; i < p.length; i += 3, n++) {
      const x = e[0] * p[i] + e[4] * p[i + 1] + e[8] * p[i + 2] + e[12], y = e[1] * p[i] + e[5] * p[i + 1] + e[9] * p[i + 2] + e[13], z = e[2] * p[i] + e[6] * p[i + 1] + e[10] * p[i + 2] + e[14]; W[n * 3] = x; W[n * 3 + 1] = y; W[n * 3 + 2] = z; if (y < bas) bas = y; if (y > haut) haut = y;
      const k = (Math.round(x * 60) + 4096) * 67108864 + (Math.round(y * 60) + 4096) * 8192 + Math.round(z * 60) + 4096; let j = pts.get(k); if (j === undefined) { j = m++; pts.set(k, j); P[j * 3] = x; P[j * 3 + 1] = y; P[j * 3 + 2] = z; }
      id[n] = j; S[j * 3] += c[i]; S[j * 3 + 1] += c[i + 1]; S[j * 3 + 2] += c[i + 2]; nS[j]++;
    }
  }
  // voisins (chaque arête dans les deux sens) et faces autour de chaque point, en listes compactes
  const tri = total / 3 | 0, debV = new Int32Array(m + 1), debF = new Int32Array(m + 1);
  for (let t = 0; t < tri * 3; t++) { debV[id[t] + 1] += 2; debF[id[t] + 1]++; }
  for (let j = 0; j < m; j++) { debV[j + 1] += debV[j]; debF[j + 1] += debF[j]; }
  const V = new Int32Array(debV[m]), F = new Int32Array(debF[m]), iV = debV.slice(), iF = debF.slice();
  for (let t = 0; t < tri; t++) {
    const a = id[t * 3], b = id[t * 3 + 1], c = id[t * 3 + 2], q = t * 9, ux = W[q + 3] - W[q], uy = W[q + 4] - W[q + 1], uz = W[q + 5] - W[q + 2], wx = W[q + 6] - W[q], wy = W[q + 7] - W[q + 1], wz = W[q + 8] - W[q + 2];
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.sqrt(x * x + y * y + z * z) || 1; N[t * 3] = x / l; N[t * 3 + 1] = y / l; N[t * 3 + 2] = z / l;
    V[iV[a]++] = b; V[iV[a]++] = c; V[iV[b]++] = c; V[iV[b]++] = a; V[iV[c]++] = a; V[iV[c]++] = b; F[iF[a]++] = t; F[iF[b]++] = t; F[iF[c]++] = t;
  }
  // deux teintes proches se fondent ; un œil, une dent, une rayure franche gardent leur bord
  let A = new Float32Array(m * 3), B = new Float32Array(m * 3); for (let j = 0; j < m * 3; j++) A[j] = S[j] / nS[j / 3 | 0];
  for (let it = FIN > 1 ? 6 : FIN ? 4 : 2; it > 0; it--) {
    for (let j = 0; j < m; j++) { const r = A[j * 3], gr = A[j * 3 + 1], bl = A[j * 3 + 2]; let x = r, y = gr, z = bl, w = 1; for (let q = debV[j]; q < debV[j + 1]; q++) { const k = V[q] * 3, dr = A[k] - r, dg = A[k + 1] - gr, db = A[k + 2] - bl; if (dr * dr + dg * dg + db * db < 0.0256) { x += A[k]; y += A[k + 1]; z += A[k + 2]; w++; } } B[j * 3] = x / w; B[j * 3 + 1] = y / w; B[j * 3 + 2] = z / w; }
    const T = A; A = B; B = T;
  }
  const H = haut - bas || 1;
  // le haut des pattes et des bras se fond dans le tronc : sans cela, chaque articulation fait une boule posée dessus
  const Nv = new Float32Array(m * 3), R = 0.11 * H, cases = new Map(), membre = new Uint8Array(m), tronc = new Uint8Array(m), cle = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
  n = 0; for (const o of L) { const k = o.geometry.attributes.position.count, est = membres && membres.has(o); for (let i = 0; i < k; i++, n++) (est ? membre : tronc)[id[n]] = 1; }
  for (let j = 0; j < m; j++) { for (let q = debF[j]; q < debF[j + 1]; q++) { const k = F[q] * 3; Nv[j * 3] += N[k]; Nv[j * 3 + 1] += N[k + 1]; Nv[j * 3 + 2] += N[k + 2]; } if (tronc[j]) { const k = cle(Math.floor(P[j * 3] / R), Math.floor(P[j * 3 + 1] / R), Math.floor(P[j * 3 + 2] / R)); let c = cases.get(k); if (!c) cases.set(k, c = []); c.push(j); } }
  const poids = new Float32Array(m), vers = new Int32Array(m);
  for (let j = 0; j < m; j++) {
    if (!membre[j] || tronc[j]) continue; const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2], a = Math.floor(x / R), b = Math.floor(y / R), c = Math.floor(z / R); let d = R * R, q = -1;
    for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) for (let t = -1; t < 2; t++) { const l = cases.get(cle(a + u, b + w, c + t)); if (l) for (const k of l) { const e = (P[k * 3] - x) ** 2 + (P[k * 3 + 1] - y) ** 2 + (P[k * 3 + 2] - z) ** 2; if (e < d) { d = e; q = k; } } }
    if (q >= 0) { poids[j] = 0.85 * (1 - smooth(0.2, 1, Math.sqrt(d) / R)); vers[j] = q; for (let k = 0; k < 3; k++) A[j * 3 + k] = lerp(A[j * 3 + k], A[q * 3 + k], poids[j]); }
  }
  const teinte = new THREE.Color(), hsl = {};
  for (let j = 0; j < m; j++) {
    const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2], h = (y - bas) / H, ombre = 1 + 0.16 * (1 - smooth(0.34, 0.5, h)) - 0.18 * smooth(0.62, 0.82, h), tache = 1 + 0.09 * Math.sin(x * 2.1 + Math.sin(z * 1.7) * 2) * Math.sin(z * 2.6 + y * 1.9);
    teinte.setRGB(A[j * 3], A[j * 3 + 1], A[j * 3 + 2]).getHSL(hsl); teinte.setHSL(hsl.h, Math.min(1, hsl.s * 1.18), Math.min(0.93, hsl.l * ombre * tache * 1.08)); teinte.toArray(A, j * 3);
  }
  n = 0;
  for (const o of L) {
    const geo = o.geometry, c = geo.attributes.color, nn = new Float32Array(c.count * 3); N3.setFromMatrix4(o.matrixWorld).invert();
    for (let i = 0; i < c.count; i++, n++) {
      const f = (n - n % 3), fx = N[f], fy = N[f + 1], fz = N[f + 2], j = id[n]; let x = 0, y = 0, z = 0; // f : la face du sommet
      for (let q = debF[j]; q < debF[j + 1]; q++) { const k = F[q] * 3, u = N[k], w = N[k + 1], t = N[k + 2]; if (u * fx + w * fy + t * fz > 0.25) { x += u; y += w; z += t; } } // les arêtes vives restent vives
      v.set(x, y, z); if (!v.lengthSq()) v.set(fx, fy, fz); v.normalize(); const p = poids[j]; if (p) { const k = vers[j] * 3, l = Math.hypot(Nv[k], Nv[k + 1], Nv[k + 2]) || 1; v.set(lerp(v.x, Nv[k] / l, p), lerp(v.y, Nv[k + 1] / l, p), lerp(v.z, Nv[k + 2] / l, p)); } v.normalize().applyMatrix3(N3).normalize(); v.toArray(nn, i * 3); c.array[i * 3] = A[j * 3]; c.array[i * 3 + 1] = A[j * 3 + 1]; c.array[i * 3 + 2] = A[j * 3 + 2];
    }
    c.needsUpdate = true; geo.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
  }
}
assemble = (de => function (type) {
  const r = de(type); if (!NET || !estDino(type)) return r;
  const membres = new Set(); for (const p of (r.ud.legs || []).concat(r.ud.bras || [])) if (p && p.traverse) p.traverse(o => membres.add(o));
  peauNette(r.g, membres); return r;
})(assemble);
// en image nette, l'œil est un quart plus gros : c'est lui qu'on croise en premier
oeil = (de => function (part, M, head, x, y, z, r, ...suite) { return de(part, M, head, x, y, z, NET && estDino(enCours) ? r * 1.25 : r, ...suite); })(oeil);
makeMesh = (de => function (type) { const g = de(type); if (NET && estDino(type)) { g.userData.mat.flatShading = false; g.userData.mat.userData.lisse.value = 1; } return g; })(makeMesh);
// changer de style refait les formes à la prochaine construction
function oubliePeaux() { for (const t in protos) if (estDino(t)) delete protos[t]; for (const k in fines) delete fines[k]; }
oubliePeaux();
changeStyle = (de => function (...a) { oubliePeaux(); return de(...a); })(changeStyle);
