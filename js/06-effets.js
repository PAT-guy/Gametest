// ================= Effets : particules en lots, traces, secousses =================
const PMAX = 700, parts = [];
const pMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), PMAX);
pMesh.count = 0; pMesh.frustumCulled = false; scene.add(pMesh);
pMesh.setColorAt(0, new THREE.Color(1, 1, 1));
const effects = [], decals = [], _col = new THREE.Color(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function part1(x, y, z, vx, vy, vz, life, size, color, g = 14, grow = 0) {
  if (SIM) return; if (parts.length >= PMAX) parts.shift();
  parts.push({ x, y, z, vx, vy, vz, life, max: life, size, color, g, grow });
}
function puff(x, y, z, color, n = 4) { for (let i = 0; i < n; i++) part1(x + rnd(-0.4, 0.4), y, z + rnd(-0.4, 0.4), rnd(-1, 1) + wind.x * 0.5, rnd(0.4, 1.4), rnd(-1, 1) + wind.z * 0.5, rnd(0.4, 0.9), 0.2, color, -0.4, 0.5); }
function dust(x, z, n) { const y = floorY(x, z); if (inWaterAt(x, z)) { for (let i = 0; i < n; i++) part1(x + rnd(-0.6, 0.6), WATER_Y, z + rnd(-0.6, 0.6), rnd(-1, 1), rnd(1, 3), rnd(-1, 1), 0.4, 0.16, 0x8cc5d6); } else puff(x, y + 0.1, z, MAPCFG === MAPS.badlands || MAPCFG === MAPS.canyon ? 0xe0b07a : 0xb8814e, n); }
const lineGeo = new THREE.BoxGeometry(0.07, 0.07, 1), glowMat = {};
const glow = c => glowMat[c] || (glowMat[c] = new THREE.MeshBasicMaterial({ color: c }));
function addFx(obj, life, extra) { scene.add(obj); effects.push(Object.assign({ obj, life, max: life }, extra)); return obj; }
function tracer(a, b, color) {
  if (SIM) return;
  const m = new THREE.Mesh(lineGeo, glow(color)); m.position.lerpVectors(a, b, 0.5); m.lookAt(b); m.scale.z = a.distanceTo(b); addFx(m, 0.07);
  part1(a.x, a.y, a.z, 0, 0, 0, 0.06, 0.4, 0xffe08a, 0);
  part1(a.x, a.y, a.z, rnd(-1.5, 1.5), rnd(2, 3), rnd(-1.5, 1.5), 0.5, 0.09, 0xf2c14e); // douille
}
const decalGeo = new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2), decalMat = {};
function decal(x, z, r, c) {
  if (SIM || inWaterAt(x, z)) return;
  const m = new THREE.Mesh(decalGeo, decalMat[c] || (decalMat[c] = new THREE.MeshLambertMaterial({ color: c })));
  m.scale.setScalar(r); m.position.set(x, floorY(x, z) + 0.05, z); scene.add(m); decals.push(m);
  if (decals.length > 160) scene.remove(decals.shift());
}
function blood(x, y, z, n) { if (SIM) return; decal(x + rnd(-0.5, 0.5), z + rnd(-0.5, 0.5), 0.3 + n * 0.25, 0x8e2c25); for (let i = 0; i < 3 + n * 2; i++) part1(x, y, z, rnd(-2.5, 2.5), rnd(3, 6), rnd(-2.5, 2.5), 0.5, 0.18, 0xc4452e); }
function boom(x, z, r, y) {
  if (SIM) return;
  y = (y === undefined ? floorY(x, z) : y) + 0.4; decal(x, z, r * 0.7, 0x3b2a22); shake = Math.min(1.1, shake + r * 0.14); snd('explosion', x, z, Math.min(1.2, r / 3));
  for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(1, 3) * r; part1(x, y, z, Math.cos(a) * v, rnd(2, 8), Math.sin(a) * v, rnd(0.3, 0.7), rnd(0.2, 0.5), pick([0xffe08a, 0xe8743b, 0xf2c14e, 0xffffff]), 9); }
  puff(x, y + 0.6, z, 0x4a4a52, 9);
}
function floatText(u, text, color) { if (!SIM) floats.push({ x: u.x, y: u.y + u.ud.chest * 1.6 + 1, z: u.z, text, color, t: 0.9 }); }
const floats = [];
function clearFx() { effects.forEach(e => scene.remove(e.obj)); effects.length = 0; decals.forEach(d => scene.remove(d)); decals.length = 0; parts.length = 0; floats.length = 0; falling.length = 0; }
function stepEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) { const e = effects[i]; e.life -= dt; if (e.tick) e.tick(e, dt); if (e.life <= 0) { scene.remove(e.obj); effects.splice(i, 1); } }
  for (let i = falling.length - 1; i >= 0; i--) { const t = falling[i]; t.fall += dt * (1 + t.fall * 4); t.m.rotation.x = Math.min(1.45, t.fall); if (t.fall >= 1.45) { dust(t.x + Math.sin(t.m.rotation.y) * 3, t.z + Math.cos(t.m.rotation.y) * 3, 8); falling.splice(i, 1); } }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t -= dt; f.y += dt * 1.6; if (f.t <= 0) floats.splice(i, 1); }
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size += p.grow * dt;
  }
  const oeil = phase === 'chasse' && typeof CP !== 'undefined' ? CP.position : null; // à hauteur d'yeux, une goutte tout près de l'œil cachait un quart de l'écran
  for (const p of parts) { _m4.compose(_p.set(p.x, p.y, p.z), _q, _s.setScalar(p.size * Math.min(1, p.life / p.max * 2) * (oeil ? clamp((Math.hypot(p.x - oeil.x, p.y - oeil.y, p.z - oeil.z) - 0.5) / 2.5, 0.12, 1) : 1))); pMesh.setMatrixAt(n, _m4); pMesh.setColorAt(n, _col.setHex(p.color)); n++; }
  pMesh.count = n; pMesh.instanceMatrix.needsUpdate = true; if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
  if (shake > 0) { shake = Math.max(0, shake - dt * 2.2); placeCamera(); }
  if (postMat.uniforms.flash.value > 0) postMat.uniforms.flash.value = Math.max(0, postMat.uniforms.flash.value - dt * 3);
}
