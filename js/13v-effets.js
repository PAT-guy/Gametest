// ================= Effets de la chasse : eau, vent dans la végétation, yeux dans la nuit =================
// Rien ici ne touche aux règles. En bataille vue de haut, tout reste immobile (FX.on = 0).
const FX = { on: { value: 0 }, t: { value: 0 }, vent: { value: new THREE.Vector2(1, 0) }, force: { value: 1 }, pluie: { value: 0 }, lave: { value: 0 },
  moi: { value: new THREE.Vector3(0, 0, 0) }, net: { value: 0 }, soleil: { value: new THREE.Vector3(0, 1, 0) }, ciel: { value: new THREE.Color(0x8cc5d6) }, pas: { value: 0 }, fond: { value: null }, taille: { value: 93 } };

// ---- L'eau : vaguelettes, écume au bord, ronds sous les pas et sous la pluie ----
function peintFond() { // hauteur du sol sur une texture, pour savoir où finit l'eau
  if (FX.fond.value) FX.fond.value.dispose();
  const D = new Uint8Array(GN * GN * 4);
  for (let i = 0; i < GN * GN; i++) { D[i * 4] = clamp(Math.round((H[i] - WATER_Y + 3) / 6 * 255), 0, 255); D[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, GN, GN, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  FX.fond.value = t; FX.taille.value = GN;
}
waterMesh.material.onBeforeCompile = s => {
  Object.assign(s.uniforms, { fxOn: FX.on, fxT: FX.t, fxPluie: FX.pluie, fxMoi: FX.moi, fxPas: FX.pas, fxFond: FX.fond, fxTaille: FX.taille, fxLave: FX.lave, fxNet: FX.net, fxSoleil: FX.soleil, fxCiel: FX.ciel });
  s.vertexShader = 'varying vec3 vMonde;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMonde = (modelMatrix * vec4(position, 1.0)).xyz;');
  s.fragmentShader = `varying vec3 vMonde; uniform float fxOn, fxT, fxPluie, fxPas, fxTaille, fxLave, fxNet; uniform vec3 fxMoi, fxSoleil, fxCiel; uniform sampler2D fxFond;
    float fxAlea(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.55); }
  ` + s.fragmentShader.replace('#include <fog_fragment>', `
    if (fxLave > 0.5) { // lave : croûte sombre fendue d'orange
      vec2 q = vMonde.xz * 0.55 + vec2(fxT * 0.05, 0.0);
      float n = sin(q.x * 2.1 + sin(q.y * 1.7 + fxT * 0.12)) * sin(q.y * 2.6 + sin(q.x * 1.3 - fxT * 0.1)) + 0.35 * sin(q.x * 6.0 + q.y * 5.0);
      float f = 1.0 - smoothstep(0.05, 0.32, abs(n));
      gl_FragColor.rgb = mix(vec3(0.13, 0.05, 0.05), mix(vec3(0.85, 0.2, 0.04), vec3(1.0, 0.72, 0.2), f * (0.75 + 0.25 * sin(fxT * 1.5 + q.x))), max(f, 0.18));
    } else if (fxOn > 0.5) {
      vec2 w = vMonde.xz;
      float fond = texture2D(fxFond, (w + (fxTaille - 1.0) * 0.5 + 0.5) / fxTaille).r * 6.0 - 3.0; // sol sous l'eau, négatif
      float creux = clamp(-fond / 1.6, 0.0, 1.0);
      gl_FragColor.rgb *= mix(1.35, 0.72, creux);
      float v = sin(w.x * 1.7 + fxT * 1.3 + sin(w.y * 0.9)) * sin(w.y * 2.3 - fxT * 1.1 + sin(w.x * 0.7));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.26, 0.48, 0.62), fxNet > 0.5 ? smoothstep(0.35, 1.0, v) * 0.4 : step(0.82, v) * 0.55);
      float bord = -fond - 0.07 * sin(fxT * 2.2 + w.x * 2.7 + w.y * 1.9);
      if (fxNet > 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.5, 0.66, 0.72), (1.0 - smoothstep(-0.02, 0.13, bord)) * 0.55);
      else if (bord < 0.07 && fond < 0.02) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.6, 0.74, 0.78), 0.75);
      if (fxNet > 0.5) { // l'eau renvoie le ciel quand on la regarde de loin, et le soleil par éclats
        vec3 N = normalize(vec3(0.07 * sin(w.x * 2.3 + fxT * 1.4 + sin(w.y * 1.1)) + 0.04 * sin(w.x * 6.1 - w.y * 3.7 + fxT * 2.6), 1.0, 0.07 * sin(w.y * 2.9 - fxT * 1.2 + sin(w.x * 1.3)) + 0.04 * sin(w.y * 7.3 + w.x * 2.1 + fxT * 2.2)));
        vec3 V = normalize(cameraPosition - vMonde); float F = 0.06 + 0.8 * pow(1.0 - max(0.0, dot(N, V)), 3.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fxCiel, F) + fxSoleil.y * vec3(1.0, 0.85, 0.6) * pow(max(0.0, dot(reflect(-V, N), normalize(fxSoleil))), 160.0) * 0.022;
      }
      float r = distance(w, fxMoi.xz);
      if (fxPas > 0.0 && r < 3.2 && sin(r * 6.0 - fxT * 9.0) > 0.86) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.7, 0.82, 0.86), fxPas * (1.0 - r / 3.2));
      if (fxPluie > 0.0) { // un rond par case, chacun à son heure
        vec2 c = floor(w / 1.1), q = w / 1.1 - c - 0.5; float a = fract(fxT * 1.4 + fxAlea(c));
        if (abs(length(q) - a * 0.45) < 0.05 && a < 0.55) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.7, 0.76, 0.8), 0.8);
      }
    }
    #include <fog_fragment>`);
};
waterMesh.material.needsUpdate = true;

// ---- La végétation : elle penche sous le vent, l'herbe s'écarte devant le chasseur ----
function matiereSouple(herbe) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { fxOn: FX.on, fxT: FX.t, fxVent: FX.vent, fxForce: FX.force, fxMoi: FX.moi, fxNet: FX.net });
    s.vertexShader = 'uniform float fxOn, fxT, fxForce, fxNet; uniform vec2 fxVent; uniform vec3 fxMoi;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      if (fxOn > 0.5) {
        mat4 M = modelMatrix * instanceMatrix; vec3 pied = M[3].xyz; mat3 R = mat3(M);
        float h = max(0.0, position.y) / ${herbe ? '1.5' : '9.0'}, k = h * h;
        float phase = fxT * ${herbe ? '2.6' : '1.2'} - dot(pied.xz, fxVent) * 0.35 + pied.x * 0.13;
        float onde = 0.55 + 0.45 * sin(phase) + 0.12 * sin(phase * 3.1 + position.x * 2.0);
        vec3 d = vec3(fxVent.x, 0.0, fxVent.y) * k * onde * fxForce * ${herbe ? '0.3' : '0.32'};
        ${herbe ? `vec3 w = (M * vec4(position, 1.0)).xyz; vec2 e = w.xz - fxMoi.xz; float l = length(e);
        if (l < 1.5 && l > 0.001) { float p = (1.0 - l / 1.5) * h; d.xz += e / l * p * 1.1; d.y -= p * 0.45; }` : ''}
        transformed += (d * R) / dot(R[0], R[0]);
      }
      #endif`);
  };
  const _s = m.onBeforeCompile; m.onBeforeCompile = (s, R) => { _s(s, R); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      vColor.rgb *= mix(1.0, ${herbe ? 'mix(0.68, 1.22, clamp(position.y / 1.1, 0.0, 1.0))' : 'position.y < 2.6 ? 1.0 : mix(0.7, 1.2, smoothstep(3.0, 9.5, position.y + length(position.xz) * 0.5))'}, fxNet); // le bas des feuillages est à l'ombre du haut
      vFeuille = position;`); s.vertexShader = 'varying vec3 vFeuille;\n' + s.vertexShader; if (!herbe)
    s.fragmentShader = 'varying vec3 vFeuille; uniform float fxNet;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (fxNet > 0.5 && vColor.g > vColor.r * 0.75 && vColor.g > vColor.b * 1.6) { // moucheté de feuilles : une tache par tiers de mètre, effacée au loin
        vec3 q = vFeuille * 5.5; float net = 1.0 - smoothstep(0.5, 1.3, length(fwidth(q))); vec3 i = floor(q + sin(q.yzx * 1.7) * 0.6);
        diffuseColor.rgb *= 1.0 + (fract(sin(dot(i, vec3(12.9898, 78.233, 37.719))) * 43758.5453) - 0.5) * 0.55 * net; }`); };
  m.customProgramCacheKey = () => 'souple' + herbe;
  return m;
}
const herbeMat = matiereSouple(true), arbreMat = matiereSouple(false);
function habilleVent() { // après la pose du décor, avant le regroupement des arbres
  for (const g of grass) if (g.m) g.m.material = herbeMat;
  for (const t of trees) if (t.m) t.m.material = arbreMat;
}

function majEffets(dt) {
  const sobre = OPT.calme || OPT.qual === 'bas';
  FX.on.value = 1; FX.t.value = (FX.t.value + dt) % 600;
  FX.vent.value.set(wind.x, wind.z); FX.force.value = sobre ? 0 : WX.id === 'pluie' ? 2.2 : 1;
  FX.pluie.value = WX.id === 'pluie' ? 1 : 0;
  const h = CH.h; FX.moi.value.set(h.x, h.y, h.z); FX.pas.value = h.y < WATER_Y + 0.2 ? clamp(CH.v / 3, 0, 1) : 0;
}
const sansEffets = () => { FX.on.value = 0; };

// ---- La nuit, les yeux des bêtes qui regardent vers toi renvoient la lumière ----
const _oeil = new THREE.Vector3();
function yeuxDansLaNuit() { // appelé sur le calque 2D
  if (WX.id !== 'nuit' && !(CH.nuit > 0.6)) return;
  const h = CH.h;
  for (const u of units) {
    if (!u.b || !u.alive || u.capt || u.b.st === 'repos') continue;
    const d = Math.hypot(u.x - h.x, u.z - h.z); if (d < 4 || d > 55) continue;
    const vers = Math.atan2(h.x - u.x, h.z - u.z); if (Math.abs(angle(vers - u.rot)) > 1.1 || masque(u, h)) continue;
    const t = u.mesh && u.mesh.userData.head; if (!t) continue; t.getWorldPosition(_oeil);
    const p = toScreen(_oeil.x, _oeil.y + u.def.radius * 0.12, _oeil.z); if (p.hors) continue;
    if (Math.sin(time * 0.7 + u.x) > 0.96) continue; // un clignement
    const e = Math.max(2, u.def.radius * 26 / d); ox.fillStyle = u.b.tmp === 'chasse' ? '#ff9a3c' : '#d8f27a';
    for (const s of [-1, 1]) ox.fillRect(Math.round(p.x + s * e - 1), Math.round(p.y - 1), d < 18 ? 3 : 2, d < 18 ? 3 : 2);
  }
}
