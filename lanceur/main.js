const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const SOURCE = 'https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/';
// Demande à Windows la carte graphique performante plutôt que la puce intégrée.
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

let lanceur = null;
let jeu = null;
let etat = { phase: 'recherche', version: 0, progression: 0, nouveautes: [], message: 'Recherche de mises à jour…' };

const dossier = () => path.join(app.getPath('userData'), 'jeu');
const embarque = () => path.join(__dirname, 'base');
const lire = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const empreinte = (b) => crypto.createHash('sha256').update(b).digest('hex');

function publier(changement) {
  etat = { ...etat, ...changement };
  if (lanceur && !lanceur.isDestroyed()) lanceur.webContents.send('etat', etat);
}

// Copie la version livrée avec l'installateur si elle est plus récente que celle déjà téléchargée.
function preparer() {
  fs.mkdirSync(dossier(), { recursive: true });
  const local = lire(path.join(dossier(), 'version.json'));
  const livre = lire(path.join(embarque(), 'version.json'));
  if (livre && (!local || livre.version > local.version || !fs.existsSync(path.join(dossier(), 'jeu.html')))) {
    fs.writeFileSync(path.join(dossier(), 'jeu.html'), fs.readFileSync(path.join(embarque(), 'jeu.html')));
    fs.writeFileSync(path.join(dossier(), 'version.json'), JSON.stringify(livre));
  }
  return lire(path.join(dossier(), 'version.json'));
}

async function telecharger(nom, total, suivi) {
  const reponse = await fetch(SOURCE + nom + '?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(60000) });
  if (!reponse.ok) throw new Error('réponse ' + reponse.status);
  const morceaux = [];
  let recu = 0;
  for await (const morceau of reponse.body) {
    morceaux.push(morceau);
    recu += morceau.length;
    if (suivi) suivi(Math.min(1, recu / total));
  }
  return Buffer.concat(morceaux);
}

async function mettreAJour() {
  const local = preparer();
  publier({ phase: 'recherche', version: local?.version || 0, nouveautes: local?.nouveautes || [], message: 'Recherche de mises à jour…' });
  try {
    const distant = JSON.parse((await telecharger('version.json')).toString('utf8'));
    if (!local || distant.version > local.version) {
      publier({ phase: 'telechargement', progression: 0, message: `Téléchargement de la version ${distant.version}…` });
      const page = await telecharger('jeu.html', distant.taille, (p) => publier({ progression: p }));
      if (empreinte(page) !== distant.sha256) throw new Error('fichier incomplet');
      const provisoire = path.join(dossier(), 'jeu.nouveau');
      fs.writeFileSync(provisoire, page);
      fs.renameSync(provisoire, path.join(dossier(), 'jeu.html'));
      fs.writeFileSync(path.join(dossier(), 'version.json'), JSON.stringify(distant));
      publier({ phase: 'pret', progression: 1, version: distant.version, nouveautes: distant.nouveautes, message: 'Mise à jour installée' });
    } else {
      publier({ phase: 'pret', progression: 1, message: 'Le jeu est à jour' });
    }
  } catch (e) {
    console.error(e);
    publier({ phase: 'pret', progression: 1, message: 'Mise à jour impossible pour le moment : tu joues avec la version installée' });
  }
}

function jouer() {
  if (jeu || etat.phase !== 'pret') return;
  jeu = new BrowserWindow({ width: 1600, height: 900, fullscreen: true, show: false, backgroundColor: '#10201d', title: 'Hunter Evolution' });
  jeu.webContents.on('before-input-event', (e, saisie) => {
    if (saisie.type === 'keyDown' && saisie.key === 'F11') { jeu.setFullScreen(!jeu.isFullScreen()); e.preventDefault(); }
  });
  jeu.webContents.on('will-navigate', (e) => e.preventDefault());
  jeu.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  jeu.once('ready-to-show', () => { jeu.show(); lanceur.hide(); });
  jeu.on('closed', () => app.quit());
  jeu.loadURL(pathToFileURL(path.join(dossier(), 'jeu.html')).href);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => (jeu || lanceur)?.focus());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    lanceur = new BrowserWindow({
      width: 1000, height: 600, resizable: false, useContentSize: true, backgroundColor: '#05090f',
      title: 'Hunter Evolution', webPreferences: { preload: path.join(__dirname, 'preload.js') },
    });
    lanceur.loadFile(path.join(__dirname, 'lanceur.html'));
    ipcMain.on('pret-a-recevoir', () => mettreAJour());
    ipcMain.on('jouer', jouer);
    ipcMain.on('quitter', () => app.quit());
  });
  app.on('window-all-closed', () => app.quit());
}
