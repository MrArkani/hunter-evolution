const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('lanceur', {
  suivre: (f) => { ipcRenderer.on('etat', (_e, etat) => f(etat)); ipcRenderer.send('pret-a-recevoir'); },
  jouer: () => ipcRenderer.send('jouer'),
  quitter: () => ipcRenderer.send('quitter'),
});
