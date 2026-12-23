// ================= Vétérans : traits, séquelles, frères d'armes, ennemis jurés =================
// Tout est rangé dans la fiche du vétéran (SAVE.camp.army) ou de l'ennemi nommé (SAVE.camp.foes).
const TRAITS = {
  brave: { n: 'Brave', d: 'Perd deux fois moins de courage.', mor: 0.5 },
  oeil: { n: 'Œil de lynx', d: 'Tire bien plus juste.', acc: 0.12, ranged: true },
  vif: { n: 'Pied léger', d: 'Se déplace 15 % plus vite.', speed: 1.15 },
  coriace: { n: 'Coriace', d: '20 % de vie en plus.', hp: 1.2 },
  ombre: { n: 'Ombre', d: 'Vu de 30 % moins loin en embuscade.', stealth: 0.7 },
  geants: { n: 'Tueur de géants', d: '25 % de dégâts en plus contre les gros.', big: 1.25 },
  meneur: { n: 'Meneur', d: 'Rend courage aux alliés proches.', lead: true },
  cruel: { n: 'Féroce', d: '15 % de dégâts en plus.', dmg: 1.15 },
};
const SCARS = {
  jambe: { n: 'Jambe raide', d: 'Se déplace 15 % moins vite.', speed: 0.85 },
  oeil: { n: 'Œil crevé', d: 'Frappe et tire 12 % moins fort.', dmg: 0.88 },
  plaie: { n: 'Vieille plaie', d: '15 % de vie en moins.', hp: 0.85 },
  trauma: { n: 'Cauchemars', d: 'Perd courage 50 % plus vite.', mor: 1.5 },
};
const HEAL_COST = 12;
function giveTrait(v) { const h = v.traits || (v.traits = []), L = Object.keys(TRAITS).filter(k => !h.includes(k) && (!TRAITS[k].ranged || DEFS[v.type].ranged)); if (!L.length) return null; const k = pick(L); h.push(k); return TRAITS[k].n; }
function giveScar(v) { const h = v.scars || (v.scars = []); if (h.length >= 2) return null; const k = pick(Object.keys(SCARS).filter(k => !h.includes(k))); h.push(k); return SCARS[k].n; }
function vetMods(v) { const m = { hp: 1, speed: 1, acc: 0, dmg: 1, mor: 1, stealth: 1, big: 1, lead: false }; for (const t of [...(v.traits || []).map(k => TRAITS[k]), ...(v.scars || []).map(k => SCARS[k])]) if (t) for (const k in m) if (t[k] !== undefined) { if (k === 'acc') m.acc += t.acc; else if (k === 'lead') m.lead = true; else m[k] *= t[k]; } return m; }
function applyVet(u) { const m = u.k = vetMods(u.vet); u.hp = u.maxHp = u.maxHp * m.hp; }
function vetDamage(src, u) { // multiplicateur de dégâts d'un vétéran
  let k = src.k.dmg; if (u.def.radius > 1.2) k *= src.k.big; if (src.vet.hate === u.type) k *= 1.25;
  if (src.bro && src.bro.alive && !src.bro.inside && hyp(src.bro, src) < 8) k *= 1.12; return k;
}
function linkVets() { for (const u of units) if (u.vet && u.vet.bond) u.bro = units.find(o => o !== u && o.vet && o.vet.id === u.vet.bond && o.owner === u.owner) || null; }
function broFell(u) { const b = u.bro; if (!b || !b.alive) return; b.strikeT = 10; b.mor = 100; b.flee = false; floatText(b, 'VENGEANCE !', '#e8743b'); }
const vetTitle = v => v.name + ' (' + DEFS[v.type].label + ')';

// ---- Ennemis jurés : ils reviennent d'une bataille à l'autre ----
function campFoes(cfg) {
  if (!cfg.camp || !SAVE.camp || ['waves', 'boss'].includes(cfg.mode)) return []; const C = SAVE.camp, L = (C.foes || []).filter(f => (f.back || 0) <= C.turn).sort((a, b) => b.lvl - a.lvl); if (!L.length || Math.random() > 0.8) return [];
  const out = []; let left = (cfg.enemyBudget || 100) - 35; for (const f of L.sort(() => Math.random() - 0.5)) if (out.length < (C.turn > 9 ? 2 : 1) && DEFS[f.type].cost <= left) { out.push(f); left -= DEFS[f.type].cost; } return out;
}
function foeIntro() { const f = units.filter(u => u.owner === 'ai' && u.vet && u.vet.foe).map(u => u.vet)[0]; if (!f) return ''; const v = f.victims[f.victims.length - 1]; return vetTitle(f) + (v ? ', qui a tué ' + v + ',' : ', ennemi juré,') + ' est ici. Prime : ' + bounty(f) + '.'; }
const bounty = f => 10 + f.lvl * 6;
// Appelé par campResult avant que les morts soient retirés des effectifs.
function foesAfter(C, where) {
  const out = [], F = C.foes || (C.foes = []);
  for (const u of units) {
    if (u.owner !== 'ai' || u.def.passive || u.def.fixed || u.def.boss || u.def.waterOnly || u.def.trap || u.def.wall || u.def.support) continue;
    const alive = u.alive || u.fled, slain = units.filter(o => o.owner === 'player' && o.vet && o.lostForGood && o.killer === u).map(o => o.vet.name); let f = u.vet && u.vet.foe ? u.vet : null;
    if (f) {
      f.kills += u.kills; f.victims.push(...slain); f.victims = f.victims.slice(-6);
      if (alive) { if (u.kills && f.lvl < 3) { f.lvl++; if (f.lvl > 1) giveTrait(f); out.push(vetTitle(f) + ' s\'en sort et s\'endurcit (niveau ' + f.lvl + ')'); } }
      else if (!f.revived && Math.random() < 0.35) { f.revived = true; f.back = C.turn + 3; const s = giveScar(f); out.push(vetTitle(f) + ' est laissé pour mort. Personne n\'a retrouvé le corps...'); if (s) C.log.unshift('On aurait revu ' + f.name + ', plus ' + (s === 'Cauchemars' ? 'nerveux' : 'abîmé') + ' qu\'avant.'); }
      else { F.splice(F.indexOf(f), 1); C.slain = (C.slain || 0) + 1; C.money += bounty(f); out.push(vetTitle(f) + ' est mort. Prime : ' + bounty(f)); C.log.unshift('Tour ' + C.turn + ' : ' + f.name + ' abattu, ' + where + '.'); const k = u.killer && u.killer.vet; if (k && u.killer.owner === 'player') { k.xp += 5; k.slew = f.name; } }
    } else if (alive && F.length < 4 && (u.kills >= 3 || slain.length)) {
      f = newVet(u.type); f.foe = true; f.lvl = 1; f.kills = u.kills; f.victims = slain; giveTrait(f); F.push(f);
      out.push('Un ennemi juré est né : ' + vetTitle(f) + (slain.length ? ', qui a tué ' + slain.join(' et ') : ', ' + u.kills + ' victimes')); C.log.unshift('Tour ' + C.turn + ' : on parle de ' + f.name + ', ' + DEFS[f.type].label + ' redouté.');
    }
  }
  return out;
}
// Frères d'armes : naissance du lien et deuil.
function bondsAfter(C, L, won) {
  const out = [];
  for (const u of L) if (u.vet.bond && C.army.includes(u.vet)) { const b = C.army.find(v => v.id === u.vet.bond); if (b) continue; const dead = L.find(o => o.vet.id === u.vet.bond), k = dead && dead.killer; u.vet.bond = null; u.vet.mourn = dead ? dead.vet.name : '';
    if (k) { u.vet.hate = k.type; out.push(u.vet.name + ' jure de venger ' + dead.vet.name + ' : dégâts accrus contre ' + k.def.label); } }
  for (const v of C.army) if (v.bond && !C.army.some(o => o.id === v.bond)) v.bond = null;
  const S = L.filter(u => C.army.includes(u.vet) && !u.vet.bond && u.vet.n >= 2 && !u.def.support).map(u => u.vet).sort((a, b) => b.n - a.n);
  if (won && S.length >= 2 && Math.random() < 0.45) { const a = S[0], b = S[1]; a.bond = b.id; b.bond = a.id; out.push(a.name + ' et ' + b.name + ' sont devenus frères d\'armes'); }
  return out;
}

// ---- Fiches dans l'écran de campagne ----
let vetSel = null;
const vetMarks = v => (v.traits || []).map(k => `<span class="bon" title="${esc(TRAITS[k].d)}">${TRAITS[k].n}</span>`).concat((v.scars || []).map(k => `<span class="mal" title="${esc(SCARS[k].d)}">${SCARS[k].n}</span>`)).join(', ');
function vetSheet(C) {
  const v = C.army.find(o => o.id === vetSel); if (!v) return '<p class="dim">Touche un nom pour voir sa fiche.</p>'; const b = v.bond && C.army.find(o => o.id === v.bond), li = (k, T, c) => `<br><span class="${c}">${T[k].n}</span> : ${T[k].d}`;
  return `<div class="vfiche">${img(v.type).replace('<img', '<img style="width:52px;float:right;image-rendering:pixelated"')}<b class="or">${esc(v.name)}</b>, ${DEFS[v.type].label} ${'★'.repeat(v.lvl)}<br>${v.n} bataille(s), ${v.kills} victime(s), expérience ${v.xp}${v.lvl < 3 ? ' / ' + XP[v.lvl + 1] : ''}${(v.traits || []).map(k => li(k, TRAITS, 'bon')).join('')}${(v.scars || []).map(k => li(k, SCARS, 'mal')).join('')}${b ? '<br>Frère d\'armes de ' + esc(b.name) + ' : 12 % de dégâts en plus côte à côte.' : ''}${v.hate ? '<br>Venge ' + esc(v.mourn || 'les siens') + ' : 25 % de dégâts en plus contre ' + DEFS[v.hate].label + '.' : ''}${v.slew ? '<br>A abattu ' + esc(v.slew) + '.' : ''}${(v.scars || []).length && !C.over ? `<div class="rang" style="margin-top:6px"><button class="pxb mini" id="cSoin" ${C.money < HEAL_COST ? 'disabled' : ''}>Soigner une séquelle (${HEAL_COST})</button></div>` : ''}</div>`;
}
const foesHtml = C => (C.foes || []).length ? `<h3>Ennemis jurés</h3><p>${C.foes.map(f => `<b class="mal">${esc(f.name)}</b>, ${DEFS[f.type].label} ${'★'.repeat(f.lvl)}, prime ${bounty(f)}${vetMarks(f) ? ' · ' + vetMarks(f) : ''}${f.victims.length ? ' · a tué ' + esc(f.victims.join(', ')) : ''}`).join('<br>')}</p>` : '';
function healVet() { const C = SAVE.camp, v = C.army.find(o => o.id === vetSel); if (!v || !(v.scars || []).length || C.money < HEAL_COST) return; C.money -= HEAL_COST; v.scars.pop(); save(); snd('renfort'); }
