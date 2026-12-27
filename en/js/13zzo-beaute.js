// ================= Beauté : matière du sol, herbe courte, soleil, creux ombrés. Image nette seulement, et jamais aux dépens des règles =================
// ---- Le sol : trois échelles de taches, et un grain qui n'existe que près des yeux ----
function matiereSol(m) {
  m.onBeforeCompile = s => {
    s.uniforms.fxNet = FX.net; s.vertexShader = 'varying vec3 vSol;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSol = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = `varying vec3 vSol; uniform float fxNet;
      float solH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float solN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(solH(i), solH(i + vec2(1.0, 0.0)), f.x), mix(solH(i + vec2(0.0, 1.0)), solH(i + 1.0), f.x), f.y); }
    ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (fxNet > 0.5) {
        vec2 w = vSol.xz; float loin = distance(cameraPosition, vSol), pres = 1.0 - smoothstep(6.0, 26.0, loin);
        float g = solN(w * 0.09), m = solN(w * 0.55 + 7.0), f = solN(w * vec2(3.1, 2.7)), n = pres > 0.0 ? solN(w * 13.0) * 0.6 + solN(w * 29.0) * 0.4 : 0.5, vert = smoothstep(0.0, 0.06, diffuseColor.g - diffuseColor.r);
        diffuseColor.rgb *= 0.74 + 0.24 * g + 0.2 * m + 0.12 * f; diffuseColor.rgb *= 1.0 + (n - 0.5) * 0.7 * pres;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.32, 1.1, 0.62), vert * smoothstep(0.5, 0.8, g * 0.6 + m * 0.4) * 0.6); // l'herbe jaunit par plaques
        float caillou = smoothstep(0.86, 0.9, solN(w * 5.3 + 40.0)) * (1.0 - vert) * pres; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.4))) * 1.5, caillou * 0.5);
      }`);
  };
  m.customProgramCacheKey = () => 'sol'; m.needsUpdate = true; return m;
}
matiereSol(groundMesh.material);
// ---- Des nuages qui dérivent, peints dans la voûte ----
const NUAGE = { teinte: { value: new THREE.Color(1, 1, 1) }, k: { value: 0 } };
function matiereCiel(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { fxNet: FX.net, fxT: FX.t, fxVent: FX.vent, nuTeinte: NUAGE.teinte, nuK: NUAGE.k, fxSoleil: FX.soleil }); s.vertexShader = 'varying vec3 vDir;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDir = position;');
    s.fragmentShader = `varying vec3 vDir; uniform float fxNet, fxT, nuK; uniform vec2 fxVent; uniform vec3 nuTeinte, fxSoleil;
      float nuH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float nuN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(nuH(i), nuH(i + vec2(1.0, 0.0)), f.x), mix(nuH(i + vec2(0.0, 1.0)), nuH(i + 1.0), f.x), f.y); }
      float nuF(vec2 p) { return nuN(p) * 0.53 + nuN(p * 2.1 + 5.0) * 0.27 + nuN(p * 4.3 + 9.0) * 0.13 + nuN(p * 8.9) * 0.07; }
    ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 dir = normalize(vDir);
      if (fxNet > 0.5 && nuK > 0.0 && dir.y > 0.02) {
        vec2 q = dir.xz / (dir.y + 0.14) * 1.15 + 300.0 - fxVent * sin(fxT * 0.0105) * 2.0; float n = nuF(q), c = smoothstep(0.53, 0.71, n) * smoothstep(0.02, 0.2, dir.y) * nuK, o = nuF(q + normalize(fxSoleil).xz * 0.16);
        diffuseColor.rgb = mix(diffuseColor.rgb, nuTeinte * mix(1.0, 0.68, smoothstep(0.46, 0.8, o)), c * 0.92); // plus sombres du côté opposé au soleil
      }`);
  };
  m.customProgramCacheKey = () => 'ciel'; m.needsUpdate = true;
}
faitLointain = (de => function (...a) { const r = de(...a); if (decorLoin[0]) matiereSol(decorLoin[0].material); for (const o of decorLoin) if (o.userData.dome) matiereCiel(o.material); return r; })(faitLointain);

// ---- L'herbe courte : un tapis qui suit le chasseur. Chaque touffe appartient à sa case de terrain, elle ne glisse jamais avec lui ----
const TAPIS = { m: null, pas: 0.62, R: 15, cx: 1e9, cz: 1e9, col: null };
function faitTapis() {
  const P = [], C = [], alea = makeRng(5); for (let i = 0; i < 8; i++) {
    const a = alea() * 6.283, r = alea() * 0.34, x = Math.cos(a) * r, z = Math.sin(a) * r, b = alea() * 6.283, l = 0.016 + alea() * 0.012, h = 0.15 + alea() * 0.17, px = Math.cos(b) * l, pz = Math.sin(b) * l, q = (alea() - 0.3) * 0.13;
    P.push(x - px, 0, z - pz, x + px, 0, z + pz, x + Math.cos(b + 1.57) * q, h, z + Math.sin(b + 1.57) * q); C.push(0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1.5, 1.5, 1.35);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { fxT: FX.t, fxVent: FX.vent, fxForce: FX.force, fxMoi: FX.moi });
    s.vertexShader = 'uniform float fxT, fxForce; uniform vec2 fxVent; uniform vec3 fxMoi;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 pied = instanceMatrix[3].xyz; float d = distance(pied.xz, fxMoi.xz), h = position.y; transformed *= 1.0 - smoothstep(${(TAPIS.R * 0.62).toFixed(1)}, ${(TAPIS.R - 0.8).toFixed(1)}, d);
      vec2 e = pied.xz - fxMoi.xz; float o = sin(fxT * 2.4 - dot(pied.xz, fxVent) * 0.5 + pied.x * 0.3) * 0.5 + 0.6; transformed.xz += (fxVent * o * fxForce * 0.35 + (d < 0.9 ? normalize(e + 0.001) * (0.9 - d) * 1.3 : vec2(0.0))) * h;`)
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));'); // éclairée comme le sol qui la porte
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  }; m.customProgramCacheKey = () => 'tapis';
  const n = Math.ceil(Math.PI * TAPIS.R * TAPIS.R / TAPIS.pas / TAPIS.pas * 1.08); TAPIS.m = new THREE.InstancedMesh(g, m, n); TAPIS.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); TAPIS.m.frustumCulled = false; TAPIS.m.receiveShadow = true;
}
// Une empreinte ou une goutte de sang couche l'herbe autour d'elle : le tapis ne cache jamais une piste
const foule = (x, z) => { const k = Math.floor(x / 0.6) * 4096 + Math.floor(z / 0.6); return k; }, couche = (x, z) => { if (SIM || !TAPIS.plat) return; for (const [a, b] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) TAPIS.plat.add(foule(x + a, z + b)); if (CH && CH.h && Math.hypot(x - CH.h.x, z - CH.h.z) < TAPIS.R) TAPIS.sale = true; };
empreinte = (de => function (x, z, ...a) { const r = de(x, z, ...a); couche(x, z); return r; })(empreinte);
goutteSang = (de => function (u, x, z, ...a) { const r = de(u, x, z, ...a); couche(x, z); return r; })(goutteSang);
demarreChasse = (de => function (...a) { TAPIS.plat = new Set(); const r = de(...a); if (CH && CH.pas) for (const q of CH.pas) if (q) couche(q.x, q.z); return r; })(demarreChasse);
const hasard = (a, b) => { let q = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
function semeTapis(cx, cz) { // une fois par pas du chasseur, pas à chaque image
  const { m, pas, R } = TAPIS, A = groundMesh.geometry.attributes.color, N = Math.floor(R / pas), M = m.instanceMatrix.array, K = m.instanceColor.array, rare = (+OPT.cran || 0) >= 2; let n = 0;
  for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
    if (i * i + j * j > N * N || n >= m.instanceMatrix.count) continue; const gx = cx + i, gz = cz + j, a = hasard(gx, gz); if (rare && a > 0.5) continue;
    const b = hasard(gx + 911, gz - 77), x = (gx + a) * pas, z = (gz + b) * pas; if (Math.abs(x) > MAP - 1 || Math.abs(z) > MAP - 1) continue;
    if (TAPIS.plat && TAPIS.plat.has(foule(x, z))) continue; const y = groundY(x, z); if (y < WATER_Y + 0.12) continue; const k = gi(Math.round(x + MAP), Math.round(z + MAP)), r = A.getX(k), v = A.getY(k), bl = A.getZ(k), vert = v > r * 1.12;
    if (!vert && b > 0.1) continue; if (Math.abs(groundY(x + 0.6, z) - y) + Math.abs(groundY(x, z + 0.6) - y) > 0.75) continue;
    const s = 0.7 + ((a * 7.3) % 1) * 0.65, c = Math.cos(a * 40) * s, d = Math.sin(a * 40) * s, o = n * 16, t = 0.85 + ((b * 5.7) % 1) * 0.4, sec = (a * 13.1) % 1 > 0.86 ? 1.5 : 1;
    M[o] = c; M[o + 1] = 0; M[o + 2] = -d; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = s; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = d; M[o + 9] = 0; M[o + 10] = c; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y - 0.02; M[o + 14] = z; M[o + 15] = 1;
    K[n * 3] = r * t * sec; K[n * 3 + 1] = v * t * (sec > 1 ? 1.15 : 1); K[n * 3 + 2] = bl * t; n++;
  }
  m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
}
function majTapis() {
  const v = NET && phase === 'chasse' && CH && CH.h && OPT.qual !== 'bas' && qualite3d() !== 'bas'; if (!v) { if (TAPIS.m && TAPIS.m.parent) scene.remove(TAPIS.m); TAPIS.cx = 1e9; return; }
  if (!TAPIS.m) faitTapis(); if (!TAPIS.m.parent) scene.add(TAPIS.m); const cx = Math.round(CH.h.x / TAPIS.pas), cz = Math.round(CH.h.z / TAPIS.pas);
  if (cx !== TAPIS.cx || cz !== TAPIS.cz || TAPIS.sale && performance.now() - TAPIS.t > 400) { TAPIS.sale = false; TAPIS.t = performance.now(); TAPIS.cx = cx; TAPIS.cz = cz; semeTapis(cx, cz); }
}

// ---- Des feuilles au bord des couronnes : les boules à facettes deviennent des feuillages ----
// Ajoutées à la fin de la forme : on les cache d'un trait (pixel art, appareil qui peine) sans rien reconstruire.
const TOUFFUS = new Set();
function touffu(src) {
  if (src.userData.touffu) return src.userData.touffu; if (src.userData.base !== undefined) return src;
  const P = src.attributes.position.array, C = src.attributes.color.array, alea = makeRng(src.attributes.position.count), T = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(); let aire = 0;
  for (let i = 0; i + 8 < P.length; i += 9) {
    const R = C[i], V = C[i + 1], B = C[i + 2]; if (!(V > R * 0.75 && V > B * 1.6) || (P[i + 1] + P[i + 4] + P[i + 7]) / 3 < 1.7) continue;
    a.fromArray(P, i); b.fromArray(P, i + 3); c.fromArray(P, i + 6); const s = n.subVectors(b, a).cross(e.subVectors(c, a)).length() / 2; if (s < 0.004) continue; T.push([i, s]); aire += s;
  }
  const N = Math.min(420, Math.round(aire * 9)), Q = [], K = [], p = new THREE.Vector3(), m = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  for (const [i, s] of T) for (let k = Math.floor(N * s / aire + alea()); k > 0; k--) {
    a.fromArray(P, i); b.fromArray(P, i + 3); c.fromArray(P, i + 6); n.subVectors(b, a).cross(e.subVectors(c, a)).normalize(); let x = alea(), y = alea(); if (x + y > 1) { x = 1 - x; y = 1 - y; }
    p.copy(a).addScaledVector(e.subVectors(b, a), x).addScaledVector(e.subVectors(c, a), y).addScaledVector(n, 0.04 + alea() * 0.2);
    m.set(alea() - 0.5, alea() - 0.5, alea() - 0.5).multiplyScalar(1.3).add(n).normalize(); u.set(alea() - 0.5, alea() - 0.5, alea() - 0.5).cross(m).normalize(); v.crossVectors(m, u);
    const l = 0.09 + alea() * 0.1, t = 0.85 + alea() * 0.5;
    for (const [du, dv] of [[-1, 0], [1, 0], [0, 2.1]]) { Q.push(p.x + u.x * l * du * 0.62 + v.x * l * dv, p.y + u.y * l * du * 0.62 + v.y * l * dv, p.z + u.z * l * du * 0.62 + v.z * l * dv); K.push(C[i] * t, C[i + 1] * t * 1.04, C[i + 2] * t); }
  }
  const g = new THREE.BufferGeometry(), joint = (x, y) => { const o = new Float32Array(x.length + y.length); o.set(x); o.set(y, x.length); return new THREE.BufferAttribute(o, 3); };
  g.setAttribute('position', joint(P, Q)); g.setAttribute('color', joint(C, K)); g.computeVertexNormals(); g.userData.base = P.length / 3; src.userData.touffu = g; TOUFFUS.add(g); return g;
}
habilleVent = (de => function () { de(); for (const t of trees) if (t.m && !t.inst) t.m.geometry = touffu(t.m.geometry); })(habilleVent);
let feuillesVues = null;
function majFeuilles() {
  const v = NET && qualite3d() !== 'bas' && !(+OPT.cran > 0), clef = v + ':' + TOUFFUS.size; if (clef === feuillesVues) return; feuillesVues = clef;
  for (const g of TOUFFUS) g.setDrawRange(0, v ? Infinity : g.userData.base);
}

// ---- Le soleil à l'écran, le ciel dans l'eau, les creux ----
const _ds = new THREE.Vector3(), _ps = new THREE.Vector3();
function majLumiere() {
  const U = postMat.uniforms, w = phase === 'chasse' && CH ? 1 : 0; U.ao.value = NET && w && qualite3d() !== 'bas' && !(+OPT.cran > 0) ? 0.62 / Math.tan(CP.fov * Math.PI / 360) * 0.5 : 0; U.astre.value.w = 0; if (!NET && w) for (const o of decorLoin) if (o.userData.astre === 'jour') o.visible = !(CH.nuit >= 0.8); if (!NET || !w) return;
  _ds.copy(sun.position).sub(sun.target.position).normalize(); FX.soleil.value.copy(_ds).multiplyScalar(sun.intensity); FX.ciel.value.copy(scene.fog ? scene.fog.color : scene.background);
  const nuit = CH.nuit || (WX.id === 'nuit' ? 1 : 0); NUAGE.k.value = 0; for (const o of decorLoin) if (o.userData.astre === 'jour') { o.visible = false; NUAGE.k.value = 1 - nuit * 0.8; NUAGE.teinte.value.copy(o.material.color).lerp(FX.ciel.value, 0.3); }
  const force = WX.id !== 'clair' ? 0 : 1 - nuit; if (force < 0.05) return;
  _ps.copy(CP.position).addScaledVector(_ds, 200).project(CP); if (_ps.z > 1) return; // derrière soi
  U.astre.value.set(_ps.x / 2 + 0.5, _ps.y / 2 + 0.5, 0.034 * Math.tan(31 * Math.PI / 180) / Math.tan(CP.fov * Math.PI / 360), force); U.lueur.value.set(1, 0.86 - 0.25 * AMB.or, 0.6 - 0.3 * AMB.or);
}
renderScene = (de => function () { majTapis(); majLumiere(); majFeuilles(); REFLET.net.value = NET && phase === 'chasse' && CH ? 1 - 0.7 * (CH.nuit || 0) : 0; if (REFLET.net.value) REFLET.ciel.value.copy(FX.ciel.value); return de(); })(renderScene);
