// ================= Éditeur de cartes =================
// Une carte tient dans un petit objet : hauteurs (un caractère par point), listes d'objets.
let editTool = 'main', editSize = 4, editDirty = false, ED = null, editLast = 0;
const ENC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function encodeMap(d, name) { let h = ''; for (const y of d.H) h += ENC[clamp(Math.round((y + 4) * 5), 0, 63)]; h = h.replace(/(.)\1{3,}/g, (m, c) => { let o = ''; for (let n = m.length; n > 0; n -= 99) o += c + '*' + String(Math.min(99, n)).padStart(2, '0'); return o; }); const r = L => L.map(t => t.map(v => Math.round(v * 2) / 2)); return { n: name, h, t: r(d.trees), r: r(d.rocks), g: r(d.grass), b: d.bridges.map(x => Math.round(x)) }; }
function decodeMap(m) { const s = m.h.replace(/(.)\*(\d\d)/g, (a, c, n) => c.repeat(+n)), A = new Float32Array(GN * GN); for (let i = 0; i < A.length; i++) A[i] = Math.max(0, ENC.indexOf(s[i] || 'U')) / 5 - 4; return { name: m.n, desc: 'Carte dessinée par toi.', col: COL_VERTE, fuel: 0.45, data: { H: A, trees: m.t || [], rocks: m.r || [], grass: m.g || [], bridges: m.b || [] } }; }
const blankMap = () => ({ H: new Float32Array(GN * GN).map((_, i) => 0.3 + 0.3 * Math.sin((i % GN) * 0.15) * Math.cos(((i / GN) | 0) * 0.13)), trees: [], rocks: [], grass: [], bridges: [] });
const TOOLS = [['main', 'Caméra'], ['haut', 'Monter'], ['bas', 'Creuser'], ['plat', 'Aplanir'], ['eau', 'Rivière'], ['falaise', 'Falaise'], ['arbre', 'Arbre'], ['roche', 'Rocher'], ['herbe', 'Hautes herbes'], ['pont', 'Pont'], ['gomme', 'Gomme']];
function openEditor() {
  clearAll(); phase = 'edit'; hideScreen(); setWeather('clair'); ED = ED || blankMap(); editRebuild(); editBar(); setBars(); viewH = 70; camTarget.set(0, 0, 0); placeCamera();
  zoneOutline(ZONES.player, 0xffe08a); zoneOutline(ZONES.ai, 0xc4452e); say('Dessine ta carte. Zone jaune : ton camp. Zone rouge : l\'adversaire.', 5);
}
function editRebuild() { buildMap({ name: 'Éditeur', col: COL_VERTE, fuel: 0.45, data: ED }); currentMap = 'perso'; mapReady = false; }
function editBar() {
  const b = $('editbar'); b.innerHTML = TOOLS.map(([k, n]) => `<button class="pxb mini${k === editTool ? ' on' : ''}" data-e="${k}">${n}</button>`).join('') + `<button class="pxb mini" id="eSize">Pinceau ${editSize}</button>` + [0, 1, 2].map(i => `<button class="pxb mini go" data-s="${i}" title="Enregistrer dans cet emplacement">Enregistrer ${i + 1}</button><button class="pxb mini" data-l="${i}" ${SAVE.maps[i] ? '' : 'disabled'}>Ouvrir ${i + 1}</button>`).join('') + '<button class="pxb mini" id="eGen">Partir d\'une carte générée</button><button class="pxb mini" id="eNew">Vider</button><button class="pxb mini non" id="eQuit">Quitter</button>';
  b.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { editTool = x.dataset.e; editBar(); });
  b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { const i = +x.dataset.s; SAVE.maps[i] = encodeMap(ED, 'Ma carte ' + (i + 1)); save(); say(saveOk ? 'Carte enregistrée. Elle apparaît dans Bataille libre.' : 'Sauvegarde refusée par le navigateur.'); editBar(); });
  b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { ED = decodeMap(SAVE.maps[+x.dataset.l]).data; editRebuild(); });
  $('eSize').onclick = () => { editSize = editSize >= 8 ? 2 : editSize + 2; editBar(); };
  $('eGen').onclick = () => { buildMap(randomMap(1 + Math.floor(rnd(99999)))); ED = { H: H.slice(), trees: trees.map(t => [t.x, t.z]), rocks: rocks.map(t => [t.x, t.z, t.r]), grass: grass.map(t => [t.x, t.z]), bridges: bridges.map(q => q.x) }; editRebuild(); };
  $('eNew').onclick = () => { ED = blankMap(); editRebuild(); }; $('eQuit').onclick = () => { zoneLines.forEach(l => scene.remove(l)); zoneLines = []; showMenu(); };
}
function editPaint(cx, cy, first) {
  if (editTool === 'main') return; const p = groundPoint(cx, cy); if (!p) return;
  const obj = { arbre: 'trees', roche: 'rocks', herbe: 'grass' }[editTool];
  if (obj) { const g = editTool === 'herbe' ? 4 : 2.2; if (ED[obj].some(t => Math.hypot(t[0] - p.x, t[1] - p.z) < g) || ED[obj].length > 260) return; const q = editTool === 'roche' ? [p.x, p.z, rnd(0.7, 1.6)] : [p.x, p.z]; ED[obj].push(q); editTool === 'arbre' ? addTree(q[0], q[1]) : editTool === 'roche' ? addRock(q[0], q[1], q[2]) : addGrass(q[0], q[1], 3); return; }
  if (editTool === 'pont') { if (first) { ED.bridges.push(p.x); editRebuild(); if (bridges.length < ED.bridges.length) { ED.bridges.pop(); say('Il faut de l\'eau au milieu de la carte à cet endroit.'); } } return; }
  if (editTool === 'gomme') { const r = editSize * 0.7; for (const k of ['trees', 'rocks', 'grass']) ED[k] = ED[k].filter(t => Math.hypot(t[0] - p.x, t[1] - p.z) > r); ED.bridges = ED.bridges.filter(x => Math.abs(x - p.x) > 2 || Math.abs(p.z) > 12); if (performance.now() - editLast > 120) { editLast = performance.now(); editRebuild(); } editDirty = true; return; }
  const R = editSize; for (let iz = Math.max(0, Math.ceil(p.z + MAP - R)); iz <= Math.min(GN - 1, p.z + MAP + R); iz++) for (let ix = Math.max(0, Math.ceil(p.x + MAP - R)); ix <= Math.min(GN - 1, p.x + MAP + R); ix++) { const i = gi(ix, iz), k = smooth(R, R * 0.2, Math.hypot(ix - MAP - p.x, iz - MAP - p.z)); ED.H[i] = clamp(editTool === 'haut' ? ED.H[i] + k * 0.3 : editTool === 'bas' ? ED.H[i] - k * 0.3 : editTool === 'plat' ? lerp(ED.H[i], 0.4, k * 0.4) : editTool === 'eau' ? Math.min(ED.H[i], lerp(ED.H[i], -1.8, k)) : Math.hypot(ix - MAP - p.x, iz - MAP - p.z) < R * 0.8 ? 4 : ED.H[i], -4, 8); H[i] = ED.H[i]; }
  editDirty = true; if (performance.now() - editLast > 60) { editLast = performance.now(); paintTerrain(); }
}
function editEnd() { if (editDirty) { editDirty = false; editRebuild(); } }
