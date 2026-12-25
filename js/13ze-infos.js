// ================= Quantité d'infos à l'écran, et mise à jour automatique =================
// Trois sortes de messages : sans marque (tes actions, tes prises), 'a' (ambiance, événements), 'v' (réponse à quelqu'un que tu interroges, toujours montrée).
const niveauInfos = () => +OPT.infos >= 0 ? clamp(+OPT.infos, 0, 2) : auDoigt() ? 1 : 2;
const traceEcrite = () => OPT.traces === undefined ? !auDoigt() : !!OPT.traces;
const _say7 = say;
say = function (text, t, genre) {
  if (phase === 'chasse' && CH && genre !== 'v' && !/^Contrat rempli/.test(text)) { const n = niveauInfos(); if (n === 0 || n === 1 && genre === 'a') return; }
  _say7(text, t);
};
const _dit7 = dit;
dit = function (...a) { if (OPT.repliques === false) return; return _dit7(...a); };
const _mots7 = floatText;
floatText = function (...a) { if (phase === 'chasse' && OPT.mots === false) return; _mots7(...a); };

// ---- Une page laissée ouverte garde l'ancien jeu en mémoire : on compare au serveur, et on recharge depuis le menu, jamais en pleine partie ----
const MAJ = { neuve: null, t: -1e9 };
async function chercheMaj() {
  if (!/(^|\.)github\.io$|^localhost$/.test(location.hostname) || performance.now() - MAJ.t < 60000 && !MAJ.neuve) return;
  if (!MAJ.neuve) { MAJ.t = performance.now(); try { const m = /VERSION = '(V[\d.]+)'/.exec(await (await fetch('js/13w-solidite.js?' + Date.now(), { cache: 'no-store' })).text()); if (!m || m[1] === VERSION) return; MAJ.neuve = m[1]; } catch (e) { return; } }
  if (page !== 'menu' || phase === 'chasse' || phase === 'battle') return;
  try { if (sessionStorage.getItem('maj') === MAJ.neuve) return; sessionStorage.setItem('maj', MAJ.neuve); } catch (e) { return; } // un seul essai par version, sans boucle
  const e = $('mVersion'); if (e) e.textContent = 'Mise à jour vers la ' + MAJ.neuve + '...'; save();
  await Promise.all([...document.querySelectorAll('script[src], link[rel=stylesheet]')].map(n => fetch(n.src || n.href, { cache: 'reload' }).catch(() => 0))); await fetch(location.href, { cache: 'reload' }).catch(() => 0); location.reload();
}
const _menu7 = showMenu;
showMenu = function (...a) { const r = _menu7(...a); chercheMaj(); return r; };
document.addEventListener('visibilitychange', () => { if (!document.hidden) chercheMaj(); }); addEventListener('pageshow', () => chercheMaj()); setTimeout(chercheMaj, 1500);
