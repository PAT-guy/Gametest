// ================= Commandement : sélection, ordres, formations =================
const selection = new Set(), groups = {};
let aim = null, formation = 'libre', paused = false, gameSpeed = 1, boxMode = false, boxRect = null;
const FORMS = { libre: 'Libre', ligne: 'Ligne', colonne: 'Colonne', coin: 'Coin', cercle: 'Cercle' };
const mineOK = u => u.alive && u.owner === 'player' && !u.def.passive && !u.def.trap && !u.inside;
const chosen = () => { const L = [...selection].filter(mineOK); return L.length ? L : units.filter(u => u.alive && u.owner === 'player' && !u.def.trap && !u.inside); };
function select(L, plus) { if (!plus) selection.clear(); L.forEach(u => selection.add(u)); aim = null; selKey = ''; syncBar(); if (L.length) snd('clic'); }
function giveOrder(k) {
  const all = !selection.size; if (all) armyOrder = k;
  for (const u of chosen()) if (!u.def.convoy || all) { u.ord = { k }; u.path = null; u.retarget = 0; }
  aim = null; snd('ordre'); syncBar();
}
// Place des emplacements autour du point visé, orientés dans le sens de la marche.
function slots(L, x, z) {
  const n = L.length; if (n < 2 || formation === 'libre') { const cx = L.reduce((s, u) => s + u.x, 0) / n, cz = L.reduce((s, u) => s + u.z, 0) / n; return L.map(u => { const dx = u.x - cx, dz = u.z - cz, d = Math.hypot(dx, dz), m = Math.min(d, 1.5 + Math.sqrt(n) * 1.3); return d ? [x + dx / d * m, z + dz / d * m] : [x, z]; }); }
  const cx = L.reduce((s, u) => s + u.x, 0) / n, cz = L.reduce((s, u) => s + u.z, 0) / n, a = Math.atan2(x - cx, z - cz), fx = Math.sin(a), fz = Math.cos(a);
  const O = L.map((u, i) => i).sort((p, q) => (L[p].def.ranged ? 1 : 0) - (L[q].def.ranged ? 1 : 0) || L[q].def.radius - L[p].def.radius), out = [], gap = 1 + 2 * Math.max(...L.map(u => u.def.radius)) * 0.75;
  O.forEach((idx, i) => {
    let s = 0, f = 0;
    if (formation === 'ligne') { const w = Math.min(n, 10); s = (i % w - (Math.min(w, n - Math.floor(i / w) * w) - 1) / 2) * gap; f = -Math.floor(i / w) * gap; }
    else if (formation === 'colonne') { s = (i % 2 - 0.5) * gap; f = -Math.floor(i / 2) * gap; }
    else if (formation === 'coin') { const r = Math.ceil(i / 2); s = r * gap * 0.8 * (i % 2 ? 1 : -1); f = -r * gap * 0.7; }
    else { const t = i / n * 6.283, r = Math.max(2, gap * n / 6.283); s = Math.cos(t) * r; f = Math.sin(t) * r; }
    out[idx] = [x + fz * s + fx * f, z - fx * s + fz * f];
  }); return out;
}
function orderMove(p, o = {}) {
  const L = chosen().filter(u => !u.def.fixed && !u.def.convoy); if (!L.length) return;
  const S = slots(L, p.x, p.z), pace = formation === 'libre' ? 0 : Math.min(...L.map(u => u.def.speed)), sneak = gameMode === 'ambush' && !ambushAlerted;
  L.forEach((u, i) => {
    let [x, z] = S[i]; x = clamp(x, -42, 42); z = clamp(z, -42, 42); if (!u.def.fly && nBlock[nav(x, z)]) { x = p.x; z = p.z; }
    if (o.queue && u.ord.pts && u.ord.pts.length) { u.ord.pts.push({ x, z }); return; }
    u.ord = { k: sneak ? 'sneak' : o.quiet ? 'move' : 'amove', pts: [{ x, z }], pace, stay: true }; u.path = null; u.retarget = 0;
  });
  snd('ordre'); ringFx(p.x, p.z, 1.4, 0xa8cc62); if (!selection.size) armyOrder = 'move'; syncBar();
}
function orderAttack(t) {
  for (const u of chosen()) if (!u.def.convoy && !u.def.support) { u.ord = { k: gameMode === 'ambush' && !ambushAlerted ? 'sneak' : 'attack', tgt: t }; u.path = null; u.retarget = 0; }
  snd('ordre'); ringFx(t.x, t.z, t.def.radius + 1, 0xe8743b); say('Cible : ' + t.def.label); armyOrder = 'attack'; syncBar();
}
function useAbility(id) {
  const L = [...selection].filter(u => u.alive && u.def.abil === id && u.abT <= 0); if (!L.length) return;
  if (ABIL[id].kind === 'soi') { castAbility(L[0]); selKey = ''; } else { aim = aim === id ? null : id; if (aim) say(ABIL[id].label + ' : désigne un point.'); }
}
function castAimed(p) {
  if (RUSES[aim]) { const e = castRuse(aim, p, chosen()); if (e) say(e); else { aim = null; snd('ordre'); } updateRuses(); return; }
  const L = [...selection].filter(u => u.alive && u.def.abil === aim && u.abT <= 0).sort((a, b) => hyp(a, p) - hyp(b, p));
  if (!L.length) { aim = null; return; }
  if (!castAbility(L[0], p.x, p.z)) say(hyp(L[0], p) > ABIL[aim].range ? 'Trop loin : portée ' + ABIL[aim].range + ' m.' : 'Aucune cible à cet endroit.'); else aim = null; selKey = '';
}
let selKey = '';
function updateSel() {
  for (const u of selection) if (!mineOK(u)) selection.delete(u);
  const L = [...selection], box = $('selbox'); if (!L.length) { box.style.display = 'none'; selKey = ''; return; }
  const by = {}; L.forEach(u => { (by[u.type] = by[u.type] || []).push(u); });
  const ab = {}; L.forEach(u => { if (u.def.abil) (ab[u.def.abil] = ab[u.def.abil] || []).push(u.abT); });
  const key = JSON.stringify([Object.entries(by).map(([k, v]) => [k, v.length, Math.round(v.reduce((s, u) => s + u.hp, 0))]), Object.entries(ab).map(([k, v]) => [k, v.filter(t => t <= 0).length, Math.ceil(Math.min(...v))]), aim, L.length === 1 && Math.round(L[0].mor)]);
  if (key === selKey) return; selKey = key;
  let h = '';
  if (L.length === 1) { const u = L[0]; h = `${img(u.type).replace('<img', '<img class="vign"')}<b class="or">${u.vet ? esc(u.vet.name) + ', ' : ''}${u.def.label}</b>${u.leader ? ' (chef de meute)' : ''}<br>Vie ${Math.ceil(u.hp)} / ${Math.round(u.maxHp)} · Moral ${Math.round(u.mor)} · ${u.kills} victime(s)${u.cargo ? '<br>À bord : ' + u.cargo.length : ''}${u.vet && vetMarks(u.vet) ? '<br>' + vetMarks(u.vet) : ''}${u.bro ? '<br>Frère d\'armes : ' + esc(u.bro.vet.name) : ''}`; }
  else h = '<div class="puces">' + Object.entries(by).map(([k, v]) => `<span class="puce" title="${esc(DEFS[k].label)}">${img(k)}<b>${v.length}</b><i style="--v:${Math.round(v.reduce((s, u) => s + u.hp / u.maxHp, 0) / v.length * 100)}%"></i></span>`).join('') + '</div>';
  const A = Object.entries(ab); if (A.length) h += '<div class="rang" style="margin-top:6px">' + A.map(([k, v], i) => { const r = v.filter(t => t <= 0).length; return `<button class="pxb mini cap${aim === k ? ' arme' : ''}" data-a="${k}" title="${esc(ABIL[k].desc)}" ${r ? '' : 'disabled'}>${['W', 'X', 'V', 'B', 'N'][i] || ''} ${ABIL[k].label} ${r ? '×' + r : Math.ceil(Math.min(...v)) + ' s'}</button>`; }).join('') + '</div>';
  box.innerHTML = h; box.style.display = 'block'; box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => useAbility(b.dataset.a));
}
function syncBar() {
  const S = [...selection].filter(mineOK), k = S.length ? (S.every(u => u.ord.k === S[0].ord.k) ? S[0].ord.k : '') : armyOrder;
  document.querySelectorAll('#battlebar [data-ord]').forEach(b => { b.classList.toggle('on', b.dataset.ord === k); if (b.dataset.ord === 'sneak') b.style.display = gameMode === 'ambush' ? '' : 'none'; });
  $('btnPause').classList.toggle('on', paused); $('btnPause').textContent = paused ? 'Reprendre' : 'Pause'; $('btnSpeed').textContent = 'x' + gameSpeed; $('btnForm').textContent = FORMS[formation]; $('btnBox').classList.toggle('on', boxMode); $('btnGiveUp').textContent = 'Quitter'; delete $('btnGiveUp').dataset.ok;
}
document.querySelectorAll('#battlebar [data-ord]').forEach(b => b.onclick = () => giveOrder(b.dataset.ord));
$('btnPause').onclick = () => { paused = !paused; syncBar(); };
$('btnSpeed').onclick = () => { gameSpeed = gameSpeed === 1 ? 2 : gameSpeed === 2 ? 4 : gameSpeed === 4 ? 0.5 : 1; syncBar(); };
$('btnForm').onclick = () => { const K = Object.keys(FORMS); formation = K[(K.indexOf(formation) + 1) % K.length]; syncBar(); };
$('btnHelp').onclick = () => { helpOpen = !helpOpen; setBars(); };
$('btnAll').onclick = () => { selection.size ? select([]) : select(units.filter(mineOK)); };
$('btnBox').onclick = () => { boxMode = !boxMode; syncBar(); };
$('btnGiveUp').onclick = () => { const b = $('btnGiveUp'); if (b.dataset.ok) { if (B.tuto) { stopTuto(); showMenu(); } else endBattle('ai'); } else { b.dataset.ok = 1; b.textContent = 'Abandonner ?'; } };

// ================= Souris, doigts, clavier =================
const raycaster = new THREE.Raycaster();
function groundPoint(cx, cy) { raycaster.setFromCamera(new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), camera); const h = raycaster.intersectObject(groundMesh, false)[0]; return h ? h.point : null; }
function unitNear(p, f, m) { let b = null, bd = 1e9; for (const u of units) { if (!u.alive || u.inside || !f(u)) continue; const d = Math.hypot(u.x - p.x, u.z - p.z); if (d < u.def.radius + m && d < bd) { bd = d; b = u; } } return b; }
// Recherche à l'écran : plus fiable qu'au sol pour les volants et les grands dinosaures.
function unitAt(cx, cy, f) { let b = null, bd = 1e9; const s = innerHeight / viewH; for (const u of units) { if (!u.alive || u.inside || u.tunnel > 0 || !f(u)) continue; const p = toScreen(u.x, u.y + u.ud.chest * 0.8, u.z), d = Math.hypot(p.x * OVS - cx, p.y * OVS - cy); if (d < Math.max(16, (u.def.radius + 0.5) * s) && d < bd) { bd = d; b = u; } } return b; }
const cvs = renderer.domElement, ptr = new Map();
let drag = null, pinch = null, lastTap = 0, lastTapU = null;
function pan(dx, dy) { const k = viewH / innerHeight; const X = -dx * k, Z = dy * k * 1.5; camTarget.x += Math.cos(camYaw) * X - Math.sin(camYaw) * Z; camTarget.z += -Math.sin(camYaw) * X - Math.cos(camYaw) * Z; placeCamera(); }
cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('pointerdown', e => {
  if (phase === 'chasse') return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cvs.setPointerCapture(e.pointerId); } catch (_) { }
  if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(a.y - b.y, a.x - b.x), v: viewH, w: camYaw }; drag = null; boxRect = null; return; }
  drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button, moved: 0, touch: e.pointerType === 'touch' };
  if (phase === 'edit' && e.button === 0) editPaint(e.clientX, e.clientY, true);
});
cvs.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (ptr.has(e.pointerId)) ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); viewH = clamp(pinch.v * pinch.d / Math.max(20, d), 12, 78); camYaw = pinch.w + (Math.atan2(a.y - b.y, a.x - b.x) - pinch.a); placeCamera(); return; }
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
  if (phase === 'edit' && drag.b === 0 && editTool !== 'main') { editPaint(e.clientX, e.clientY, false); return; }
  if (drag.moved < 7) return;
  if (phase === 'battle' && drag.b === 0 && (drag.touch ? boxMode : true) && !aim) { boxRect = { x0: drag.x0, y0: drag.y0, x1: e.clientX, y1: e.clientY }; return; }
  if (drag.b === 1) { camYaw -= dx * 0.008; placeCamera(); } else pan(dx, dy);
});
const mouse = { x: 0, y: 0 };
function pointerEnd(e) {
  ptr.delete(e.pointerId); if (pinch) { if (ptr.size < 2) pinch = null; drag = null; return; }
  const d = drag; drag = null; if (!d || e.type === 'pointercancel') { boxRect = null; return; }
  if (phase === 'edit') { editEnd(); return; }
  if (boxRect) { const r = boxRect; boxRect = null; const X0 = Math.min(r.x0, r.x1) / OVS, X1 = Math.max(r.x0, r.x1) / OVS, Y0 = Math.min(r.y0, r.y1) / OVS, Y1 = Math.max(r.y0, r.y1) / OVS; select(units.filter(u => { if (!mineOK(u)) return false; const p = toScreen(u.x, u.y + u.ud.chest * 0.7, u.z); return p.x >= X0 && p.x <= X1 && p.y >= Y0 && p.y <= Y1; }), e.shiftKey); if (d.touch) { boxMode = false; syncBar(); } return; }
  if (d.moved >= 7) return;
  const p = groundPoint(e.clientX, e.clientY);
  if (phase === 'deploy') { if (d.b === 2) removeAt(p); else if (d.b === 0) { const u = d.touch && p && unitNear(p, o => o.owner === 'player' && !o.def.building && !o.def.convoy, 0.4); if (u) removeAt(p); else placeAt(p); } return; }
  if (phase !== 'battle' || !p) return;
  if (aim) { if (d.b === 0) { const u = unitAt(e.clientX, e.clientY, o => o.owner !== 'player'); castAimed(u || p); } else aim = null; return; }
  const foe = unitAt(e.clientX, e.clientY, o => (o.owner === 'ai' || o.owner === 'wild') && !o.def.trap), own = unitAt(e.clientX, e.clientY, mineOK);
  if (d.b === 2 || (d.touch && selection.size && !own)) { if (foe) orderAttack(foe); else orderMove(p, { queue: e.shiftKey, quiet: e.altKey }); return; }
  if (d.b !== 0) return;
  if (own) { const now = performance.now(); if (own === lastTapU && now - lastTap < 400) select(units.filter(u => mineOK(u) && u.type === own.type)); else if (e.shiftKey && selection.has(own)) { selection.delete(own); selKey = ''; } else select([own], e.shiftKey); lastTap = now; lastTapU = own; }
  else if (foe && !selection.size) orderAttack(foe); else if (!e.shiftKey) select([]);
}
cvs.addEventListener('pointerup', pointerEnd); cvs.addEventListener('pointercancel', pointerEnd);
cvs.addEventListener('wheel', e => { e.preventDefault(); if (phase === 'chasse') { molette(e); return; } viewH = clamp(viewH * (e.deltaY > 0 ? 1.1 : 0.9), 12, 78); placeCamera(); }, { passive: false });
const keys = new Set();
const typing = e => /INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
addEventListener('keydown', e => {
  if (typing(e) || e.ctrlKey || e.metaKey) return; keys.add(e.code);
  if (e.code === 'KeyQ' || e.code === 'KeyE') { camYaw += e.code === 'KeyQ' ? -Math.PI / 8 : Math.PI / 8; placeCamera(); }
  if (phase !== 'battle') return;
  const K = { Space: () => { paused = !paused; syncBar(); }, KeyF: () => giveOrder('attack'), KeyH: () => giveOrder('hold'), KeyR: () => giveOrder('retreat'), KeyC: () => gameMode === 'ambush' && giveOrder('sneak'), KeyG: () => useRuse('cri'), KeyJ: () => useRuse('appat'), KeyK: () => useRuse('lame'), KeyT: () => select(units.filter(mineOK)), Escape: () => { if (aim) { aim = null; selKey = ''; } else select([]); } };
  if (K[e.code]) { e.preventDefault(); K[e.code](); return; }
  const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code); if (m) { if (e.shiftKey) { groups[m[1]] = [...selection]; say('Groupe ' + m[1] + ' : ' + selection.size + ' unités.'); } else if (groups[m[1]]) select(groups[m[1]].filter(mineOK)); return; }
  const a = ['KeyZ', 'KeyX', 'KeyV', 'KeyB', 'KeyN'].indexOf(e.code); if (a >= 0) { const ids = [...new Set([...selection].filter(mineOK).map(u => u.def.abil).filter(Boolean))]; if (ids[a]) useAbility(ids[a]); }
});
function cameraKeys(dt) {
  if (phase === 'chasse') return;
  const s = innerHeight * 0.9 * dt; let x = 0, y = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) x += s; if (keys.has('ArrowRight') || keys.has('KeyD')) x -= s; if (keys.has('ArrowUp') || keys.has('KeyW')) y += s; if (keys.has('ArrowDown') || keys.has('KeyS')) y -= s;
  if (x || y) pan(x, y);
}

// ================= Calque : barres, repères, pluie =================
const OWN = { player: '#5cdbff', ai: '#ff4533', wild: '#ffd95a', neutral: '#ffd95a' };
const drops = Array.from({ length: 90 }, () => [Math.random(), Math.random(), rnd(0.8, 1.3)]);
function ring2D(x, z, r, c) { ox.strokeStyle = c; ox.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, p = toScreen(x + Math.cos(a) * r, floorY(x, z) + 0.2, z + Math.sin(a) * r); i ? ox.lineTo(p.x, p.y) : ox.moveTo(p.x, p.y); } ox.stroke(); }
function drawOverlay(dt) {
  if (phase === 'chasse') { drawChasse(dt); return; }
  ox.clearRect(0, 0, ov.width, ov.height); ox.lineWidth = 1.5; ox.textAlign = 'center';
  const act = phase === 'battle' || phase === 'deploy', px = innerHeight / viewH / OVS; // pixels du calque par mètre
  drawVision();
  if (act || phase === 'over') for (const u of units) {
    if (!u.alive || u.inside || u.tunnel > 0) continue;
    const sel = selection.has(u);
    if (sel) { ox.lineWidth = 2.5; ring2D(u.x, u.z, u.def.radius + 0.35, '#1a1c2c'); ox.lineWidth = 1.5; ring2D(u.x, u.z, u.def.radius + 0.35, '#ffffff'); }
    const p = toScreen(u.x, u.y + (u.ud.top ? clamp(u.ud.top + 0.35, u.ud.chest + 0.5, u.ud.chest * 1.6 + 1.2) : u.ud.chest * 1.45 + 0.7) * (u.def.scale || 1), u.z), hurtd = u.hp < u.maxHp - 0.01;
    if (OPT.bars && !u.def.trap && u.type !== 'caisse' && (fighter(u) || hurtd || sel)) { const w = Math.round(clamp(u.def.radius * px * 1.5, 12, 46)), x = Math.round(p.x - w / 2), y = Math.round(p.y); ox.fillStyle = '#1a1c2c'; ox.fillRect(x - 1, y - 1, w + 2, 5); ox.fillStyle = OWN[u.owner]; ox.fillRect(x, y, Math.max(1, Math.round(w * u.hp / u.maxHp)), 3); if (sel) { ox.fillStyle = u.mor > 50 ? '#a8cc62' : '#f2c14e'; ox.fillRect(x, y + 4, Math.round(w * u.mor / 100), 1); } }
    let ic = '', c = '#ffe08a';
    if (u.awareState === 'dort') { ic = 'z'; c = '#8cc5d6'; } else if (unawareU(u) && u.alertLvl > 0.2) { ic = '?'; } else if (u.awareState === 'engaged' && time - (u.wokeT || (u.wokeT = time)) < 1.6) { ic = '!'; c = '#e8743b'; } else if (u.flee) { ic = '⚑'; c = '#ffffff'; } else if (u.leader) ic = '★'; else if (u.lvl) ic = '›'.repeat(u.lvl);
    if (ic) { ox.font = 'bold 11px monospace'; ox.fillStyle = '#1a1c2c'; ox.fillText(ic, p.x + 1, p.y - 2); ox.fillStyle = c; ox.fillText(ic, p.x, p.y - 3); }
    if (u.vet && (u.vet.foe || (sel && selection.size < 5))) { ox.font = 'bold 10px monospace'; ox.fillStyle = '#1a1c2c'; ox.fillText(u.vet.name, p.x + 1, p.y - (ic ? 12 : 3)); ox.fillStyle = u.vet.foe ? '#e8743b' : '#ffe08a'; ox.fillText(u.vet.name, p.x, p.y - (ic ? 13 : 4)); }
    if (unawareU(u) && u.alertLvl > 0.05) { ox.fillStyle = '#1a1c2c'; ox.fillRect(p.x - 6, p.y + 4, 12, 3); ox.fillStyle = '#c4452e'; ox.fillRect(p.x - 5, p.y + 5, 10 * Math.min(1, u.alertLvl), 1); }
    if (sel && u.ord.pts && u.ord.pts.length) { ox.strokeStyle = 'rgba(168,204,98,.7)'; ox.beginPath(); let q = toScreen(u.x, u.y, u.z); ox.moveTo(q.x, q.y); for (const w of u.ord.pts) { q = toScreen(w.x, floorY(w.x, w.z), w.z); ox.lineTo(q.x, q.y); ox.fillStyle = '#a8cc62'; ox.fillRect(q.x - 1, q.y - 1, 3, 3); } ox.stroke(); }
  }
  for (const f of floats) { const p = toScreen(f.x, f.y, f.z); ox.font = 'bold 10px monospace'; ox.fillStyle = '#1a1c2c'; ox.fillText(f.text, p.x + 1, p.y + 1); ox.fillStyle = f.color; ox.fillText(f.text, p.x, p.y); }
  if (aim && phase === 'battle') { const p = groundPoint(mouse.x, mouse.y); if (p) { const A = ABIL[aim] || RUSES[aim]; ring2D(p.x, p.z, Math.max(0.8, A.r), '#e8743b'); if (RUSES[aim]) { if (aim !== 'lame') for (const u of chosen()) ring2D(u.x, u.z, A.range, 'rgba(255,224,138,.25)'); } else for (const u of selection) if (u.def.abil === aim && u.abT <= 0) ring2D(u.x, u.z, ABIL[aim].range, 'rgba(255,224,138,.5)'); } }
  if (boxRect) { ox.strokeStyle = '#ffe08a'; ox.strokeRect(boxRect.x0 / OVS, boxRect.y0 / OVS, (boxRect.x1 - boxRect.x0) / OVS, (boxRect.y1 - boxRect.y0) / OVS); }
  if (WX.id === 'pluie') { ox.strokeStyle = 'rgba(140,197,214,.55)'; ox.lineWidth = 1; ox.beginPath(); for (const d of drops) { d[1] += dt * 1.9 * d[2]; d[0] += dt * wind.x * 0.1; if (d[1] > 1) { d[1] = 0; d[0] = Math.random(); } const x = d[0] * ov.width, y = d[1] * ov.height; ox.moveTo(x, y); ox.lineTo(x + wind.x * 2, y + 8); } ox.stroke(); }
}

// ================= Tutoriel =================
let tutoI = -1, tutoD = {};
const TUTO = [
  ['Voici le champ de bataille. <b>Glisse avec le bouton gauche</b> (ou un doigt) pour déplacer la caméra.', () => Math.hypot(camTarget.x - tutoD.x, camTarget.z - tutoD.z) > 3],
  ['Choisis une carte en bas, puis <b>clique dans la zone jaune</b> pour placer au moins trois unités.', () => fighters('player').length >= 3],
  ['Bien. <b>Remplir au hasard</b> dépense le reste du budget. Clique ensuite sur <b>LANCER LA BATAILLE</b>.', () => phase === 'battle'],
  ['Le temps est en pause. <b>Trace un cadre</b> autour de tes unités, ou clique sur l\'une d\'elles, pour les choisir.', () => selection.size > 0, () => { paused = true; syncBar(); }],
  ['<b>Clic droit au sol</b> pour les envoyer quelque part (au doigt : touche le sol). Elles se battront en chemin.', () => units.some(u => u.owner === 'player' && u.ord.pts)],
  ['<b>Clic droit sur un ennemi</b> pour le désigner comme cible.', () => units.some(u => u.owner === 'player' && u.ord.tgt)],
  ['Les capacités s\'affichent à gauche quand une unité est choisie. En haut à droite, tu achètes des <b>renforts</b>. Relance le temps avec <b>Espace</b> ou Reprendre.', () => !paused],
  ['À toi de finir. Touche F pour charger, H pour tenir, R pour te replier.', () => phase !== 'battle'],
];
function startTuto() { prepare({ player: 'hunters', enemy: 'dinos', map: 'vallee', mode: 'elim', weather: 'clair', diff: 'facile', perso: 'assaut', enemyBudget: 70, tuto: true }); tutoI = 0; tutoD = { x: camTarget.x, z: camTarget.z }; drawTuto(); }
function drawTuto() { const t = $('tuto'); if (tutoI < 0 || tutoI >= TUTO.length) { t.style.display = 'none'; return; } t.innerHTML = `${TUTO[tutoI][0]}<div class="rang" style="margin-top:8px"><span class="dim">${tutoI + 1} / ${TUTO.length}</span><button class="pxb mini" id="tNext">Passer</button><button class="pxb mini" id="tStop">Arrêter</button></div>`; t.style.display = 'block'; $('tNext').onclick = nextTuto; $('tStop').onclick = stopTuto; }
function nextTuto() { tutoI++; if (tutoI < TUTO.length && TUTO[tutoI][2] && phase === 'battle') TUTO[tutoI][2](); drawTuto(); }
function stopTuto() { tutoI = -1; drawTuto(); }
function stepTuto() { if (tutoI < 0) return; if (phase === 'menu') { stopTuto(); return; } if (tutoI >= TUTO.length) { stopTuto(); SAVE.tuto = true; save(); return; } if (TUTO[tutoI][1]()) nextTuto(); }
