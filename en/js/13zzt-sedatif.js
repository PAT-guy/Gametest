// ================= Le sédatif : une dose selon la masse, un délai avant de tomber, une jauge =================
const FLECHETTES = { // doses normales (un coup dans le muscle en vaut une) pour coucher un adulte, à la louche de sa masse
  microraptor: 1, compy: 1, oviraptor: 1, pteranodon: 1, gallimimus: 2, raptor: 2, protoceratops: 2, deinonychus: 2, dilophosaurus: 2, dimetrodon: 2,
  pachycephalosaurus: 3, cryolophosaurus: 3, quetzalcoatlus: 3, parasaurolophus: 4, iguanodon: 4, styracosaurus: 4, kentrosaurus: 4, baryonyx: 4, carnotaurus: 4,
  stegosaurus: 5, allosaurus: 5, therizinosaurus: 5, triceratops: 6, ankylosaurus: 6, deinocheirus: 6, amargasaurus: 6,
  nid: 6, spinosaurus: 7, giganotosaurus: 7, matriarche: 7, trex: 7, mosasaurus: 8, diplodocus: 8, brachiosaurus: 9, titan: 10,
};
const doseVoulue = u => FLECHETTES[u.type] || Math.ceil(u.maxHp / 5.5);
const delaiSedatif = u => 6 + 6 * clamp((u.def.radius - 0.35) / 2.5, 0, 1); // de 6 s pour un poulet à 12 s pour un géant
function sedate(u, dose) { // rend vrai dès que la dose suffit : la bête ne tombe pas tout de suite
  const b = u.b; b.dose += dose; if (b.sed) return true; if (b.dose < doseVoulue(u)) return false;
  b.sed = { t: delaiSedatif(u), d: delaiSedatif(u) }; if (!SIM) { floatText(u, "STAGGERING", '#8cc5d6'); say("That's enough juice. It's going down, follow it.", 3.5); } return true;
}
stepBete = (de => function (u, dt) {
  if (u.sedZ && u.mesh) u.mesh.rotation.z -= u.sedZ; u.sedZ = 0;
  const S = u.b.sed; if (!S || u.capt) return de(u, dt);
  if (!u.alive) { u.b.sed = null; return de(u, dt); }
  u.slowT = Math.max(u.slowT, 0.2); S.t -= dt; if (S.t <= 0) { u.b.sed = null; capture(u); return de(u, dt); }
  de(u, dt); const k = 1 - S.t / S.d; if (u.mesh) { u.sedZ = Math.sin(time * 4.2) * (0.04 + 0.16 * k * k); u.mesh.rotation.z += u.sedZ; }
})(stepBete);
drawChasse = (de => function (dt) { // la jauge : ce qu'il reste à injecter, puis le temps avant la chute
  de(dt); const h = CH.h; if (CH.carte || !h.alive) return;
  for (const u of units) {
    const b = u.b; if (!b || !u.alive || u.capt || !(b.dose > 0) || hyp(u, h) > 60 || !voit(u, h)) continue;
    const p = toScreen(u.x, u.y + (u.ud.top || 2) * (u.def.scale || 1) + 0.9, u.z); if (p.hors) continue;
    const k = b.sed ? 1 - b.sed.t / b.sed.d : Math.min(1, b.dose / doseVoulue(u)), L = 46, x = Math.round(p.x - L / 2), y = Math.round(p.y - 4);
    ox.fillStyle = '#1a1c2c'; ox.fillRect(x - 2, y - 2, L + 4, 9); ox.fillStyle = b.sed ? '#c8f0ff' : '#3d8bb0'; ox.fillRect(x, y, L * k, 5);
    texte(b.sed ? "FALLING" : "SEDATIVE", p.x, y - 5, '#8cc5d6');
  }
})(drawChasse);
