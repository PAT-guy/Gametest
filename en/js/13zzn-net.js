// ================= Image nette : la même scène sans gros pixels ni palette. Le pixel art reste au choix dans les options =================
// La finesse suit l'écran, puis descend d'un cran quand l'appareil peine : c'est elle qui coûte, bien plus que les bêtes ou les arbres.
FX.net = { value: 0 };
const FINESSE = [1, 0.8, 0.64, 0.5]; // part de la finesse choisie, cran par cran
const finesseNet = () => { const d = Math.min(2, window.devicePixelRatio || 1), q = qualite3d(); return Math.max(0.5, q === 'bas' ? Math.min(1, d) * 0.75 : (OPT.qual === 'haut' ? Math.max(1.5, d) : d) * FINESSE[clamp(+OPT.cran || 0, 0, 3)]); };
agrandit.uniforms.pas = { value: new THREE.Vector2() };
const passeBrute = agrandit.fragmentShader, passeNette = `uniform sampler2D t; uniform vec2 pas; varying vec2 u;
  float lu(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  void main() { // adoucit les marches d'escalier le long des contours, et rien d'autre
    vec3 m = texture2D(t, u).rgb; float a = lu(texture2D(t, u + vec2(-0.5, 0.5) * pas).rgb), b = lu(texture2D(t, u + vec2(0.5, 0.5) * pas).rgb), c = lu(texture2D(t, u + vec2(-0.5, -0.5) * pas).rgb), d = lu(texture2D(t, u + vec2(0.5, -0.5) * pas).rgb), l = lu(m);
    float bas = min(l, min(min(a, b), min(c, d))), haut = max(l, max(max(a, b), max(c, d)));
    if (haut - bas < max(0.03, haut * 0.09)) { gl_FragColor = vec4(m, 1.0); return; }
    vec2 v = vec2((c + d) - (a + b), (a + c) - (b + d)); float k = max((a + b + c + d) * 0.03, 0.008); v = clamp(v / (min(abs(v.x), abs(v.y)) + k), -8.0, 8.0) * pas;
    vec3 A = 0.5 * (texture2D(t, u - v / 6.0).rgb + texture2D(t, u + v / 6.0).rgb), B = A * 0.5 + 0.25 * (texture2D(t, u - v * 0.5).rgb + texture2D(t, u + v * 0.5).rgb); float q = lu(B);
    gl_FragColor = vec4(q < bas || q > haut ? A : B, 1.0);
  }`;

// ---- Le calque (boussole, mire, textes) : mêmes coordonnées qu'avant, dessinées à la finesse de l'écran ----
let calqueK = 1; {
  const P = HTMLCanvasElement.prototype; for (const k of ['width', 'height']) { const d = Object.getOwnPropertyDescriptor(P, k); let n = ov[k]; Object.defineProperty(ov, k, { get: () => n, set: v => { n = v; d.set.call(ov, Math.round(v * calqueK)); ox.setTransform(calqueK, 0, 0, calqueK, 0, 0); } }); }
}

function changeStyle(v) {
  NET = v; FX.net.value = v ? 1 : 0; document.body.classList.toggle('net', v); const D = postMat.defines; if (v) { D.NET = 1; D.DEB = '8.0'; D.FORCE = '0.5'; D.FINH = '20.0'; } else { delete D.NET; D.DEB = '14.0'; D.FORCE = '0.62'; D.FINH = '34.0'; } postMat.needsUpdate = true;
  agrandit.fragmentShader = v ? passeNette : passeBrute; agrandit.needsUpdate = true;
  renderer.shadowMap.type = !v ? THREE.BasicShadowMap : auDoigt() ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  for (const S of [scene, iconScene]) S.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
  for (const k in icons) delete icons[k];
}
setPixel = (de => function (n) { if (!NET) return de(n); })(setPixel); // en image nette, la finesse décide
function regleFinesse() {
  if (NET !== !!OPT.net) { changeStyle(!!OPT.net); if (!NET) PIXEL = 0; } // PIXEL à zéro : la prochaine taille sera forcément refaite
  const r = NET ? finesseNet() : 1; if (renderer.getPixelRatio() !== r) renderer.setPixelRatio(r);
  if (NET) { if (PIXEL !== 1 / r) { PIXEL = 1 / r; makeTarget(); } agrandit.uniforms.pas.value.set(1 / lowW, 1 / lowH); }
  postMat.uniforms.ep.value = NET ? Math.max(1, r * 1.4) : 1;
  const k = NET ? OVS * Math.min(2, Math.max(1, window.devicePixelRatio || 1)) : 1; if (k !== calqueK) { calqueK = k; sizeOverlay(); }
}
appliqueQualite = (de => function () { regleFinesse(); de(); regleFinesse(); })(appliqueQualite);
addEventListener('resize', () => { if (NET) agrandit.uniforms.pas.value.set(1 / lowW, 1 / lowH); });
stepAmbiance = (de => function (dt) { de(dt); if (AMB.lucioles) AMB.lucioles.material.size = NET ? 0.055 : 0.13 / PIXEL; })(stepAmbiance); // une luciole reste un point, quelle que soit la finesse
appliqueQualite();

// ---- L'appareil peine : la finesse baisse avant les ombres et le décor. Mémorisé, pour ne pas ramer trois secondes à chaque chasse ----
const RAME = { t: 0, n: 0, mal: 0 };
function suitFinesse(t) {
  requestAnimationFrame(suitFinesse); if (!NET || !(phase === 'chasse' && CH && !CH.pause) || document.hidden || navigator.webdriver) { RAME.t = 0; return; }
  if (!RAME.t || t - RAME.t > 4000) { RAME.t = t; RAME.n = 0; return; } RAME.n++; if (t - RAME.t < 1500) return;
  baisseFinesse(RAME.n * 1000 / (t - RAME.t)); RAME.t = t; RAME.n = 0;
}
function baisseFinesse(ips) {
  RAME.mal = ips < 40 ? RAME.mal + 1 : 0; if (RAME.mal < 2 || (+OPT.cran || 0) >= 3) return false;
  RAME.mal = 0; IPS.der = 0; OPT.cran = (+OPT.cran || 0) + 1; save(); regleFinesse(); return true;
}
showOptions = (de => function (...a) { const r = de(...a), g = $('page').querySelector('[data-g="qual"]'); if (g) g.addEventListener('click', () => { OPT.cran = 0; appliqueQualite(); }); return r; })(showOptions); // choisir une qualité remet la finesse au départ
