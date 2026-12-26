// Fenêtre de la version PC. Le jeu est servi depuis ses propres fichiers par l'adresse jeu://app/, sans aucun accès au réseau.
const { app, BrowserWindow, Menu, protocol, net, ipcMain, session } = require('electron'), fs = require('fs'), P = require('path'), { pathToFileURL } = require('url');
const RACINE = P.join(__dirname, 'jeu'), BASE = 'jeu://app/';
app.setName('Bataille de dinosaures'); app.setPath('userData', process.env.DINOS_DOSSIER || P.join(app.getPath('appData'), 'BatailleDeDinosaures'));
const SAUVE = P.join(app.getPath('userData'), 'sauvegarde.json'), REGLAGES = P.join(app.getPath('userData'), 'fenetre.json');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('enable-unsafe-swiftshader'); // sans carte graphique utilisable, le jeu rame mais s'ouvre ; la page ne charge que nos fichiers
app.commandLine.appendSwitch('no-proxy-server'); app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND'); // Electron cherche de lui-même des dictionnaires chez Google : aucune adresse n'aboutit
app.commandLine.appendSwitch('disable-component-update'); app.commandLine.appendSwitch('disable-background-networking');
protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const lit = f => { try { const t = fs.readFileSync(f, 'utf8'); JSON.parse(t); return t; } catch (e) { return null; } };
const ecrit = (f, t) => { fs.writeFileSync(f + '.tmp', t); if (lit(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.tmp', f); }; // une coupure de courant ne laisse jamais une sauvegarde à moitié écrite
let fen = null, R = Object.assign({ plein: true, page: 'index.html' }, JSON.parse(lit(REGLAGES) || '{}'));
const garde = () => { try { ecrit(REGLAGES, JSON.stringify(R)); } catch (e) { } };
function plein(v) { fen.setFullScreen(v); R.plein = v; garde(); }

if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (fen) { if (fen.isMinimized()) fen.restore(); fen.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); // sans quoi Ctrl+W, s'accroupir en avançant, fermerait le jeu
    protocol.handle('jeu', q => {
      const f = P.normalize(P.join(RACINE, decodeURIComponent(new URL(q.url).pathname)));
      return f.startsWith(RACINE + P.sep) ? net.fetch(pathToFileURL(f).href).catch(() => new Response('', { status: 404 })) : new Response('', { status: 403 });
    });
    const SES = session.defaultSession; SES.setSpellCheckerEnabled(false); SES.setSpellCheckerLanguages([]); SES.webRequest.onBeforeRequest((q, ok) => ok({ cancel: /^(https?|wss?|ftp):/.test(q.url) })); // aucun appel vers l'extérieur
    const permis = ['pointerLock', 'fullscreen', 'keyboardLock', 'clipboard-sanitized-write'];
    SES.setPermissionRequestHandler((w, p, ok) => ok(permis.includes(p))); SES.setPermissionCheckHandler((w, p) => permis.includes(p));
    ipcMain.on('lit', e => { e.returnValue = lit(SAUVE) || lit(SAUVE + '.bak'); });
    ipcMain.on('garde', (e, t) => { try { JSON.parse(t); ecrit(SAUVE, t); } catch (x) { console.error('sauvegarde refusée :', x.message); } });
    ipcMain.on('quitte', () => app.quit()); ipcMain.on('plein', () => plein(!fen.isFullScreen()));
    fen = new BrowserWindow({ width: 1280, height: 720, minWidth: 800, minHeight: 500, fullscreen: R.plein, backgroundColor: '#1a1c2c', icon: P.join(RACINE, 'icone.png'), show: false, webPreferences: { preload: P.join(__dirname, 'pont.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
    fen.once('ready-to-show', () => fen.show()); fen.on('closed', () => { fen = null; });
    const W = fen.webContents; W.setWindowOpenHandler(() => ({ action: 'deny' }));
    W.on('will-navigate', (e, u) => { if (!u.startsWith(BASE)) e.preventDefault(); });
    W.on('did-navigate', (e, u) => { R.page = u.includes('/en/') ? 'en/index.html' : 'index.html'; garde(); }); // on rouvre dans la dernière langue choisie
    W.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && !i.isAutoRepeat && (i.key === 'F11' || i.key === 'Enter' && i.alt)) { e.preventDefault(); plein(!fen.isFullScreen()); } });
    W.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit' && fen) W.reload(); });
    fen.loadURL(BASE + (R.page === 'en/index.html' ? R.page : 'index.html'));
  });
}
