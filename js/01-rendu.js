// ================= Outils communs =================
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Générateur pseudo-aléatoire à graine : même graine, même carte.
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// SIM vaut true pendant les batailles simulées sans affichage (tests d'équilibrage) :
// ni effets, ni sons, ni animations.
let SIM = false;

// ================= Rendu pixel art =================
// La scène est rendue en basse résolution puis agrandie sans lissage. Un shader
// de sortie ajoute contours, tramage ordonné et palette fixe.
let PIXEL = 2; // réglable dans les options : 2 fins, 3 moyens, 4 gros
function setPixel(n) { n = clamp(+n || 2, 1, 4); if (n !== PIXEL) { PIXEL = n; makeTarget(); } }
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.domElement.id = 'vue';
document.body.prepend(renderer.domElement);

let lowW, lowH, rt, rtSortie, NET = false; // NET : image nette, sans palette ni gros pixels (js/13zzn-net.js)
function makeTarget() {
  lowW = Math.max(16, Math.floor(innerWidth / PIXEL));
  lowH = Math.max(16, Math.floor(innerHeight / PIXEL));
  if (rt) { rt.dispose(); rtSortie.dispose(); }
  const f = NET ? THREE.LinearFilter : THREE.NearestFilter; rtSortie = new THREE.WebGLRenderTarget(lowW, lowH, { minFilter: f, magFilter: f, depthBuffer: false });
  rt = new THREE.WebGLRenderTarget(lowW, lowH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  rt.depthTexture = new THREE.DepthTexture(lowW, lowH);
}
makeTarget();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a4a6b);

let viewH = 30, camYaw = Math.PI / 4, camPitch = 0.68, shake = 0;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 5, 160);
let vueCam = camera; // caméra affichée : celle du dessus, ou celle du chasseur à pied
const camTarget = new THREE.Vector3(0, 0, 0);
function placeCamera() {
  const a = innerWidth / innerHeight;
  camera.left = -viewH * a / 2; camera.right = viewH * a / 2;
  camera.top = viewH / 2; camera.bottom = -viewH / 2;
  camera.updateProjectionMatrix();
  camTarget.x = clamp(camTarget.x, -40, 40); camTarget.z = clamp(camTarget.z, -40, 40);
  const k = shake > 0 && !OPT.calme ? shake : 0, sx = k ? rnd(-k, k) : 0, sy = k ? rnd(-k, k) : 0;
  const dist = 60, p = camPitch;
  camera.position.set(
    camTarget.x + sx + Math.sin(camYaw) * Math.cos(p) * dist,
    camTarget.y + sy + Math.sin(p) * dist,
    camTarget.z + Math.cos(camYaw) * Math.cos(p) * dist);
  camera.lookAt(camTarget.x + sx, camTarget.y + sy, camTarget.z);
  camera.updateMatrixWorld();
}

const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x5a5a3a, 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.4);
sun.position.set(25, 40, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 120 });
sun.shadow.bias = -0.002;
scene.add(sun);

const PALETTE_HEX = [
  '#1a1c2c', '#3b2a22', '#5d3b2a', '#8a5a3a', '#b8814e', '#e0b07a', '#f4e8c1',
  '#23331f', '#2f4a26', '#3e6b2f', '#5a8a3a', '#7fae48', '#a8cc62',
  '#2a4a6b', '#3b6d8f', '#5a9ab8', '#8cc5d6',
  '#5a1e1e', '#8e2c25', '#c4452e', '#e8743b', '#d9622b',
  '#f2c14e', '#ffe08a',
  '#4a4a52', '#6e6e78', '#9a9aa2', '#c8c8cc',
  '#6b5a3e', '#8f7d52', '#4a3a5a', '#ffffff',
  // demi-teintes : modelé des peaux, des étoffes et des métaux
  '#744630', '#a26a44', '#cc9862', '#ead09a', '#a8382a', '#4c7a35', '#6d9a41', '#94b957',
  '#336083', '#4a84a2', '#72b0c8', '#363844', '#5c5c66', '#84848e', '#b2b2b8', '#7c6c48', '#e0a042', '#6c5480',
  '#b4835f', '#8c6049', '#997650', '#c99a72', // ombres chaudes des peaux
];
const paletteRGB = PALETTE_HEX.map(h => { const c = parseInt(h.slice(1), 16); return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; });
const palette = paletteRGB.map(c => new THREE.Vector3(c[0] / 255, c[1] / 255, c[2] / 255));

// Table des candidates : pour chaque case de 32 x 32 x 32 du cube des couleurs, les quatre teintes de la palette les plus proches.
// Le shader compare quatre couleurs au lieu de toute la palette, pour le même résultat à l'écran.
const tableTeintes = (() => {
  const n = 32, D = new Uint8Array(n * n * n * 4), K = palette.length;
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
    const x = (r + 0.5) / n, y = (g + 0.5) / n, z = (b + 0.5) / n, I = [0, 0, 0, 0], M = [9, 9, 9, 9];
    for (let i = 0; i < K; i++) { const p = palette[i], d = (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2; let k = 4; while (k > 0 && d < M[k - 1]) k--; if (k < 4) { for (let j = 3; j > k; j--) { M[j] = M[j - 1]; I[j] = I[j - 1]; } M[k] = d; I[k] = i; } }
    D.set(I, (g * n * n + b * n + r) * 4);
  }
  const t = new THREE.DataTexture(D, n * n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const postMat = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: null }, tDepth: { value: null },
    res: { value: new THREE.Vector2() }, palette: { value: palette }, teintes: { value: tableTeintes },
    fog: { value: 0 }, flash: { value: 0 }, gain: { value: 1.12 }, blanc: { value: new THREE.Vector3(1, 1, 1) }, gens: { value: new THREE.Vector3(1, 1, 1) }, persp: { value: new THREE.Vector3(0, 0, 0) },
    detache: { value: 1 }, ep: { value: 1 }, ao: { value: 0 }, astre: { value: new THREE.Vector4(0, 0, 0, 0) }, lueur: { value: new THREE.Vector3(1, 0.85, 0.6) }, halo: { value: new THREE.Vector3(0.75, 0.86, 0.9) },
  },
  defines: { PN: palette.length, DEB: '14.0', FORCE: '0.62', FINH: '34.0' },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tColor; uniform sampler2D tDepth;
    uniform vec2 res; uniform vec3 palette[PN]; uniform float fog; uniform float flash; uniform float gain; uniform vec3 blanc, gens; uniform vec3 persp; uniform sampler2D teintes; uniform float detache, ep, ao; uniform vec3 halo, lueur; uniform vec4 astre;
    varying vec2 vUv;
    float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
    float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
    #ifdef NET
      #define GENS mix(vec3(1.0), gens, 0.4) // sans palette, une peau n'a plus à éviter le gris : la correction pleine la rendrait orange
    #else
      #define GENS gens
    #endif
    void main() {
      vec2 p = floor(vUv * res); vec2 uv = (p + 0.5) / res; vec2 px = ep / res;
      float d = texture2D(tDepth, uv).r;
      float dl = texture2D(tDepth, uv - vec2(px.x, 0.0)).r;
      float dr = texture2D(tDepth, uv + vec2(px.x, 0.0)).r;
      float du = texture2D(tDepth, uv + vec2(0.0, px.y)).r;
      float dd = texture2D(tDepth, uv - vec2(0.0, px.y)).r;
      float trait = 0.42, loin = 0.0; bool edge = max(max(d - dl, d - dr), max(d - du, d - dd)) > 0.012;
      if (persp.x > 0.0) { // en perspective, la profondeur est affine sur un plan : seule une cassure compte
        float k = persp.x * persp.y / (persp.y - persp.x), z = k / max(1e-6, persp.y / (persp.y - persp.x) - d); loin = z;
        edge = max(2.0 * d - dl - dr, 2.0 * d - du - dd) * z / k > 0.09;
        trait = mix(trait, 1.0, smoothstep(0.35, 0.8, z / persp.z)); // la brume efface aussi les contours
      }
      vec4 raw = texture2D(tColor, uv); vec3 c = pow(raw.rgb, vec3(1.0 / 2.2));
      // l'alpha porte le camp de l'unité : 0.2 joueur, 0.4 adversaire, 0.6 neutre, 1 décor
      bool isU = raw.a < 0.8; float side = 1.0;
      if (!isU && raw.a > 0.91 && raw.a < 0.95) c *= mix(vec3(1.0), GENS, 1.0 - smoothstep(0.16, 0.4, (c.r - c.b) / max(c.r, 0.04))); // 0.92 : tes propres bras, corrigés seulement là où la lumière a perdu sa chaleur
      else if (!isU && raw.a < 0.95) c *= GENS; // 0.9 : les gens du camp. L'ombre du jour et la lune sont bleues : sans correction, une peau tombe sur un gris de la palette
      #ifdef NET
        edge = false; // image nette : les volumes suffisent
        if (ao > 0.0 && persp.x > 0.0 && loin < 45.0) { // creux assombris : la profondeur est affine sur un plan, donc un sol plat ne s'ombre pas lui-même
          float zk = (persp.y - persp.x) / (persp.x * persp.y), t = 0.3, somme = 0.0, h = min(ao / loin, 0.09);
          for (int i = 0; i < 4; i++) { float a = t + float(i) * 0.785; vec2 v = vec2(cos(a) * res.y / res.x, sin(a)) * h * (0.35 + 0.21 * float(i));
            float m = (2.0 * d - texture2D(tDepth, uv + v).r - texture2D(tDepth, uv - v).r) * loin * loin * zk; somme += clamp(m * 3.2, 0.0, 1.0) * (1.0 - smoothstep(0.3, 0.6, m)); } // un poteau devant soi n'ombre pas ce qui est loin derrière lui
          c *= 1.0 - 0.62 * somme * 0.25 * (1.0 - smoothstep(28.0, 45.0, loin)) * (raw.a > 0.82 && raw.a < 0.88 ? 0.6 : 1.0);
        }
      #endif
      if (isU) c = c * blanc * gain + 0.02;
      else {
        side = min(min(texture2D(tColor, uv + vec2(px.x, 0.0)).a, texture2D(tColor, uv - vec2(px.x, 0.0)).a), min(texture2D(tColor, uv + vec2(0.0, px.y)).a, texture2D(tColor, uv - vec2(0.0, px.y)).a));
        side = min(side, min(min(texture2D(tColor, uv + px).a, texture2D(tColor, uv - px).a), min(texture2D(tColor, uv + vec2(px.x, -px.y)).a, texture2D(tColor, uv + vec2(-px.x, px.y)).a)));
        // 0.85 : les bêtes de la chasse. De loin, elles s'éclaircissent un peu et le décor pâlit juste autour d'elles : la silhouette se lit sans désigner la bête de près
        bool bete = raw.a > 0.82 && raw.a < 0.88;
        if (bete) { float f = detache * smoothstep(DEB, 40.0, loin); float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, clamp((g + (c - g) * 1.35) * 1.22 + 0.03, 0.0, 1.0), f); trait = mix(trait, 0.75, f); }
        else if (side > 0.82 && side < 0.88 && d > min(min(dl, dr), min(du, dd)) + 1e-6) {
          float k = persp.x * persp.y / (persp.y - persp.x), q = k / max(1e-6, persp.y / (persp.y - persp.x) - min(min(dl, dr), min(du, dd)));
          c = mix(c, halo, detache * FORCE * smoothstep(DEB - 2.0, FINH, q)); if (detache > 0.0) edge = edge && q < 14.0;
        }
        if (side < 0.8) { gl_FragColor = vec4(side < 0.3 ? vec3(0.36, 0.86, 1.0) : side < 0.5 ? vec3(1.0, 0.27, 0.2) : vec3(1.0, 0.85, 0.35), 1.0); return; }
      }
      if (edge) c *= isU ? 0.5 : trait;
      if (fog > 0.0) {
        float k = fog * clamp(length(vUv - 0.5) * 1.5 + (d - 0.35) * 0.8, 0.0, 1.0);
      #ifdef NET
        c = mix(c, vec3(0.62, 0.64, 0.66), clamp(k, 0.0, 1.0) * 0.85);
      #else
        c = mix(c, vec3(0.62, 0.64, 0.66), step(bayer4(p), k * 1.05) * 0.75 + k * 0.2);
      #endif
      }
      #ifdef NET
        if (astre.w > 0.0) { // le soleil : un disque dans le ciel, et l'air qui s'éclaire autour, davantage au loin
          float q = length((vUv - astre.xy) * vec2(res.x / res.y, 1.0)), ciel = step(0.99999, d);
          c += lueur * astre.w * (ciel * (smoothstep(astre.z, astre.z * 0.82, q) * 0.8 + 0.2 * exp(-q * 5.0)) + mix(smoothstep(10.0, 130.0, loin), 1.0, ciel) * 0.18 * exp(-q * 1.9));
        }
      #endif
      c = mix(c, vec3(1.0), flash);
    #ifdef NET
      c = clamp(c, 0.0, 1.0); c.b -= 0.6 * max(0.0, c.b - max(c.r, c.g) * 1.3); // la lune ne peint pas tout en bleu vif
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.25) + (bayer4(p) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0);
    #else
      c += (bayer4(p) - 0.5) * 0.012;
      vec3 best = palette[0]; float bd = 1e9;
      vec3 q = min(floor(clamp(c, 0.0, 1.0) * 32.0), 31.0); vec4 L = floor(texture2D(teintes, vec2((q.b * 32.0 + q.r + 0.5) / 1024.0, (q.g + 0.5) / 32.0)) * 255.0 + 0.5);
      for (int i = 0; i < 4; i++) { vec3 t = palette[int(L[i])]; q = c - t; float dist = dot(q, q); if (dist < bd) { bd = dist; best = t; } }
      gl_FragColor = vec4(best, 1.0);
    #endif
    }`,
});
const postScene = new THREE.Scene();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
const agrandit = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; void main() { gl_FragColor = texture2D(t, u); }' });
const sceneAgrandie = new THREE.Scene(); sceneAgrandie.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), agrandit));
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// Calque 2D au-dessus de la vue : barres de vie, sélection, alertes, dégâts, pluie.
const ov = $('calque'), ox = ov.getContext('2d');
const OVS = 2;
function sizeOverlay() { ov.width = Math.ceil(innerWidth / OVS); ov.height = Math.ceil(innerHeight / OVS); }
sizeOverlay();
const _pv = new THREE.Vector3();
function toScreen(x, y, z) { // coordonnées en pixels du calque
  _pv.set(x, y, z).project(vueCam);
  return { hors: _pv.z > 1, x: (_pv.x + 1) / 2 * ov.width, y: (1 - _pv.y) / 2 * ov.height };
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); makeTarget(); sizeOverlay(); placeCamera(); });

function renderScene() {
  renderer.setRenderTarget(rt);
  renderer.render(scene, vueCam);
  renderer.setRenderTarget(rtSortie);
  postMat.uniforms.tColor.value = rt.texture; if (scene.fog) { const b = scene.fog.color, h = postMat.uniforms.halo.value, g = q => Math.pow(q, 1 / 2.2) * 0.8 + 0.2; h.set(g(b.r), g(b.g), g(b.b)); } postMat.uniforms.detache.value = OPT.detache === undefined ? 1 : [0, 0.6, 1][OPT.detache];
  postMat.uniforms.tDepth.value = rt.depthTexture;
  postMat.uniforms.res.value.set(lowW, lowH);
  renderer.render(postScene, postCam); // contours, tramage et palette en basse résolution, puis un simple agrandissement
  renderer.setRenderTarget(null); agrandit.uniforms.t.value = rtSortie.texture; renderer.render(sceneAgrandie, postCam);
}
// Matériau d'unité : son alpha dit au shader de sortie quel contour tracer.
const TAG = { player: 0.2, ai: 0.4, wild: 0.6, neutral: 0.6 };
// De près, la peau porte ses écailles et l'étoffe sa trame, dessinées dans le repère de chaque pièce : elles suivent le mouvement.
const DETAIL = { value: 1 };
const REFLET = { net: { value: 0 }, ciel: { value: new THREE.Color(0x8cc5d6) } }; // le ciel qui accroche le bord des corps, en image nette
function unitMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), U = m.userData; U.tag = { value: 1 }; U.ecaille = { value: 0 }; U.trame = { value: 0 }; U.souffle = { value: new THREE.Vector4(0, 0, 1, 1) }; U.lisse = { value: 0 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { unitTag: U.tag, ecaille: U.ecaille, trame: U.trame, souffle: U.souffle, detail: DETAIL, refletN: REFLET.net, refletC: REFLET.ciel, lisse: U.lisse });
    s.vertexShader = 'attribute float ec; varying float vEc; varying vec3 vLoc; uniform vec4 souffle;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vLoc = position; vEc = ec; float flanc = souffle.x * exp(-pow((position.z - souffle.y) / souffle.z, 2.0)); transformed.x *= 1.0 + flanc; transformed.y += flanc * 0.35 * min(0.0, position.y - souffle.w);`);
    s.fragmentShader = `uniform float lisse; uniform float refletN; uniform vec3 refletC; uniform float unitTag, ecaille, trame, detail; varying vec3 vLoc; varying float vEc;
      vec3 alea3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      vec2 cellules(vec3 p) { vec3 i = floor(p - 0.5); float a = 9.0, b = 9.0; for (int k = 0; k < 8; k++) { vec3 c = i + vec3(float(k & 1), float((k >> 1) & 1), float(k >> 2)); vec3 r = c + 0.5 + (alea3(c) - 0.5) * 0.55 - p; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(sqrt(a), sqrt(b)); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (ecaille < 0.0 && detail > 0.0 && vEc > 0.5) { vec3 q = vLoc * vec3(-ecaille, -ecaille, ecaille * 0.34); float net = 1.0 - smoothstep(0.22, 0.6, max(length(dFdx(q)), length(dFdy(q)))); // plumes couchées vers l'arrière
        if (net > 0.0) { vec2 c = cellules(q); float barbe = sin(vLoc.z * ecaille * 5.0 + abs(fract(q.x + q.y) - 0.5) * 14.0); diffuseColor.rgb *= mix(1.0, (0.74 + 0.4 * smoothstep(0.75, 0.05, c.x)) * mix(0.8, 1.0, smoothstep(0.0, 0.16, c.y - c.x)) * (1.0 + 0.07 * barbe), net * 0.9); } }
      else if (ecaille > 0.0 && detail > 0.0 && vEc > 0.5) { vec3 q = vLoc * ecaille; float net = 1.0 - smoothstep(0.22, 0.6, max(length(dFdx(q)), length(dFdy(q))));
        if (net > 0.0) { vec2 c = cellules(q); float bord = smoothstep(0.02, 0.2, c.y - c.x), bombe = 1.0 - c.x * 0.75; diffuseColor.rgb *= mix(1.0, mix(0.5, 0.82 + 0.42 * bombe, bord), net * 0.85); } }
      else if (trame > 0.0 && detail > 0.0) { vec3 q = vLoc * trame; float net = 1.0 - smoothstep(0.3, 0.9, max(length(dFdx(q)), length(dFdy(q)))); diffuseColor.rgb *= 1.0 + net * 0.06 * (sin(q.x * 6.283 + q.z * 6.283) * sin(q.y * 6.283)); }`)
      .replace('#include <opaque_fragment>', `if (refletN > 0.0) { // liseré de ciel sur les bords rasants, plus marqué vers le haut
        float rasant = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0), haut = 0.55 + 0.45 * dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        outgoingLight += refletC * rasant * haut * (0.28 + 0.2 * lisse) * refletN; }
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', 'vec3 net = gl_FragColor.rgb;\n#include <fog_fragment>\n if (unitTag > 0.82 && unitTag < 0.88) gl_FragColor.rgb = mix(gl_FragColor.rgb, net, 0.6);') // la brume mange moins les bêtes que le décor
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = unitTag;');
  };
  return m;
}
const lambert = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
placeCamera();
