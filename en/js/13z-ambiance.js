// ================= Ambiance : aube et crépuscule, rayons rasants, brume, lucioles =================
const AMB = { or: 0, aube: 0, g: null, rayons: null, brume: null, lucioles: null, t: 0 };
function voileMat(c, haut) { // dégradé doux, sans texture à charger
  const k = document.createElement('canvas'); k.width = 32; k.height = 32; const x = k.getContext('2d');
  const d = haut ? x.createLinearGradient(0, 0, 32, 0) : x.createRadialGradient(16, 16, 1, 16, 16, 16);
  if (haut) { d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.5, 'rgba(255,255,255,1)'); d.addColorStop(1, 'rgba(255,255,255,0)'); } else { d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = d; x.fillRect(0, 0, 32, 32);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), color: c, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: haut ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !haut });
}
function faitAmbiance() {
  if (AMB.g) return;
  const g = AMB.g = new THREE.Group(), alea = makeRng(91);
  const R = AMB.rayonM = voileMat(0xffc878, true), B = AMB.brumeM = voileMat(0xdfe8ee, false);
  AMB.rayons = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + alea() * 1.6, 22), R); m.userData.p = [alea() * 48 - 24, alea() * 48 - 24]; g.add(m); AMB.rayons.push(m); }
  AMB.brume = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9 + alea() * 8, 9 + alea() * 8), B); m.rotation.x = -Math.PI / 2; m.userData.p = [alea() * 60 - 30, alea() * 60 - 30, 0.25 + alea() * 0.6]; g.add(m); AMB.brume.push(m); }
  const n = 70, P = new Float32Array(n * 3); AMB.graines = []; for (let i = 0; i < n; i++) AMB.graines.push([alea() * 36 - 18, alea() * 2 + 0.3, alea() * 36 - 18, alea() * 6.28]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  AMB.lucioles = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe8ff8a, size: 0.13, transparent: true, opacity: 0, depthWrite: false })); AMB.lucioles.frustumCulled = false; g.add(AMB.lucioles);
}
const autour = (v, c, L) => c + (((v - c + L / 2) % L) + L) % L - L / 2; // le motif suit le chasseur sans glisser avec lui
function stepAmbiance(dt) {
  if (!CH || !CH.h || OPT.calme || OPT.qual === 'bas') { if (AMB.g && AMB.g.parent) scene.remove(AMB.g); return; }
  faitAmbiance(); if (!AMB.g.parent) scene.add(AMB.g);
  AMB.t += dt; const h = CH.h, sec = WX.id !== 'pluie', nuit = CH.nuit || 0;
  const or = sec ? AMB.or : 0, matin = sec ? Math.max(AMB.aube, WX.id === 'brume' ? 0.8 : 0) : 0;
  AMB.rayonM.opacity = or * 0.13; AMB.brumeM.opacity = matin * 0.2; AMB.lucioles.material.opacity = sec ? Math.max(0, nuit - 0.45) * 1.6 : 0;
  for (const m of AMB.rayons) { m.visible = or > 0.05; if (!m.visible) continue; const x = autour(m.userData.p[0], h.x, 48), z = autour(m.userData.p[1], h.z, 48); m.position.set(x, groundY(x, z) + 9, z); m.rotation.set(0, CH.yaw, 0.5 + Math.sin(AMB.t * 0.2 + m.userData.p[0]) * 0.05); }
  for (const m of AMB.brume) { m.visible = matin > 0.05; if (!m.visible) continue; const x = autour(m.userData.p[0] + AMB.t * 0.35, h.x, 60), z = autour(m.userData.p[1], h.z, 60); m.position.set(x, Math.max(groundY(x, z), WATER_Y) + m.userData.p[2], z); }
  if (AMB.lucioles.material.opacity > 0) {
    const p = AMB.lucioles.geometry.attributes.position;
    AMB.graines.forEach((s, i) => { const x = autour(s[0] + Math.sin(AMB.t * 0.5 + s[3]), h.x, 36), z = autour(s[2] + Math.cos(AMB.t * 0.4 + s[3]), h.z, 36); p.setXYZ(i, x, Math.max(groundY(x, z), WATER_Y) + s[1] + Math.sin(AMB.t * 2 + s[3]) * 0.2, z); }); p.needsUpdate = true;
  }
}
// Les teintes : or et rose plus francs quand le soleil est bas.
const _ciel = stepCiel;
stepCiel = function () {
  _ciel(); const h = heure();
  AMB.or = Math.max(0, 1 - Math.abs(h - (h < 12 ? 6.4 : 19.2)) / 2.2); AMB.aube = Math.max(0, 1 - Math.abs(h - 6.8) / 2.5);
  if (SIM || AMB.or <= 0) return;
  const k = AMB.or * (h < 12 ? 0.55 : 0.8), teinte = new THREE.Color(h < 12 ? 0xf0a0a8 : 0xf08030);
  if (scene.fog) { scene.fog.color.lerp(teinte, k * 0.6); scene.background.copy(scene.fog.color); if (AMB.aube > 0) { scene.fog.near *= 1 - AMB.aube * 0.5; scene.fog.far *= 1 - AMB.aube * 0.25; } }
  sun.color.lerp(new THREE.Color(0xff9040), k); postMat.uniforms.gain.value += AMB.or * 0.08;
};
const _pas3 = stepChasse;
stepChasse = function (dt, I) { const r = _pas3(dt, I); if (!SIM) stepAmbiance(dt); return r; };
const _quitte = quitteChasse;
quitteChasse = function () { if (AMB.g) scene.remove(AMB.g); AMB.or = AMB.aube = 0; _quitte(); };
