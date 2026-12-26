// Relie le jeu à la fenêtre : rien d'autre que la sauvegarde, le plein écran et la sortie.
const { contextBridge, ipcRenderer } = require('electron'), CLE = '@@CLE@@';
try { const t = ipcRenderer.sendSync('lit'); if (t) localStorage.setItem(CLE, t); } catch (e) { } // le fichier fait foi : Steam peut l'avoir ramené d'un autre ordinateur
contextBridge.exposeInMainWorld('PC', { garde: t => ipcRenderer.send('garde', String(t)), quitte: () => ipcRenderer.send('quitte'), plein: () => ipcRenderer.send('plein') });
