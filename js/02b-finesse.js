// ================= Finesse des modèles =================
// FIN vaut 0 en bataille, 1 à distance en chasse, 2 de près : quatre fois plus de facettes et des arêtes biseautées.
let FIN = 0, RELIEF = false, SOBRE = false; // RELIEF : plis et muscles des animaux ; SOBRE : les humains, déjà sculptés, ne doublent pas leurs facettes
const nf = (a, b) => FIN > 1 ? a * 2 : FIN ? a : b;
const aFinesse = (n, fn) => { const a = FIN; FIN = n; try { return fn(); } finally { FIN = a; } };
for (const [nom, i] of [['CylinderGeometry', 3], ['ConeGeometry', 2]]) { const C = THREE[nom]; THREE[nom] = class extends C { constructor(...a) { if (FIN > 1 && !SOBRE && (a[i] || 8) > 4) a[i] = Math.min(28, (a[i] || 8) * 2); super(...a); } }; }
{ const C = THREE.SphereGeometry; THREE.SphereGeometry = class extends C { constructor(r, w = 8, h = 6, ...q) { super(r, FIN > 1 && !SOBRE ? Math.min(24, w * 2) : w, FIN > 1 && !SOBRE ? Math.min(18, h * 2) : h, ...q); } };
  const T = THREE.TorusGeometry; THREE.TorusGeometry = class extends T { constructor(R, r, a = 8, b = 12, ...q) { super(R, r, FIN > 1 && !SOBRE ? a * 2 : a, FIN > 1 ? b * 2 : b, ...q); } };
  for (const nom of ['DodecahedronGeometry', 'IcosahedronGeometry']) { const D = THREE[nom]; THREE[nom] = class extends D { constructor(r, d = 0) { super(r, FIN > 1 && !SOBRE ? d + 1 : d); } }; } }
function biseau(w, h, d) { // boîte aux arêtes cassées : la lumière accroche les bords
  const c = Math.min(w, h, d) * 0.24, P = [], X = [w / 2, h / 2, d / 2], pt = (s, a) => s.map((v, i) => v * (i === a ? X[i] : X[i] - c));
  const face = L => { for (let i = 1; i < L.length - 1; i++) { const [a, b, e] = [L[0], L[i], L[i + 1]], u = b.map((v, k) => v - a[k]), v = e.map((q, k) => q - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * (a[0] + b[0] + e[0]) + n[1] * (a[1] + b[1] + e[1]) + n[2] * (a[2] + b[2] + e[2]) > 0) P.push(...a, ...b, ...e); else P.push(...a, ...e, ...b); } };
  const D = [-1, 1]; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3, S = (x, y, z) => { const s = [0, 0, 0]; s[a] = x; s[b] = y; s[e] = z; return s; };
    for (const x of D) { face([pt(S(x, -1, -1), a), pt(S(x, 1, -1), a), pt(S(x, 1, 1), a), pt(S(x, -1, 1), a)]); for (const y of D) face([pt(S(x, y, -1), a), pt(S(x, y, 1), a), pt(S(x, y, 1), b), pt(S(x, y, -1), b)]); } }
  for (const x of D) for (const y of D) for (const z of D) face([0, 1, 2].map(a => pt([x, y, z], a)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
}
