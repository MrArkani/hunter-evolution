const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const DEPOT = 'MrArkani/hunter-evolution';
let source = `https://raw.githubusercontent.com/${DEPOT}/main/`;

// L'adresse « main » est gardée en cache quelques minutes par GitHub. On demande donc l'identifiant de la
// dernière publication : son adresse est neuve, la mise à jour est visible tout de suite.
async function viserDernierePublication() {
  source = `https://raw.githubusercontent.com/${DEPOT}/main/`;
  try {
    const r = await fetch(`https://api.github.com/repos/${DEPOT}/commits/main`, {
      headers: { Accept: 'application/vnd.github.sha', 'User-Agent': 'HunterEvolution' }, cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    const id = (await r.text()).trim();
    if (r.ok && /^[0-9a-f]{40}$/.test(id)) source = `https://raw.githubusercontent.com/${DEPOT}/${id}/`;
  } catch (e) { console.error(e); }
}
// Demande à Windows la carte graphique performante plutôt que la puce intégrée.
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
// Les seules pages qui s'ouvrent dans le navigateur de l'ordinateur. La marque « HunterLiens » le dit à la page.
app.userAgentFallback += ' HunterLiens HunterSpotify';
const SITES = ['www.twitch.tv', 'discord.gg', 'open.spotify.com'];
function ouvrirDehors({ url }) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && SITES.includes(u.hostname)) shell.openExternal(u.href);
  } catch (e) { console.error(e); }
  return { action: 'deny' };
}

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
  if (livre && (!local || livre.version > local.version)) {
    for (const n of ['jeu.html', 'lanceur.html']) ecrire(n, fs.readFileSync(path.join(embarque(), n)));
    ecrire('version.json', JSON.stringify(livre));
    return livre;
  }
  // Réparer uniquement la page du lanceur sans rétrograder le jeu.
  if (!valide('lanceur.html', local?.lanceur)) {
    ecrire('lanceur.html', fs.readFileSync(path.join(embarque(), 'lanceur.html')));
  }
  return local;
}

function valide(nom, infos) {
  try {
    const page = fs.readFileSync(path.join(dossier(), nom));
    return page.length === infos.taille && empreinte(page) === infos.sha256;
  } catch { return false; }
}

async function telecharger(nom, total, suivi) {
  const reponse = await fetch(source + nom + '?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(60000) });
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

function ecrire(nom, contenu) {
  const provisoire = path.join(dossier(), nom + '.nouveau');
  fs.writeFileSync(provisoire, contenu);
  fs.renameSync(provisoire, path.join(dossier(), nom));
}

// Le lanceur se met à jour comme le jeu ; s'il a changé, sa fenêtre est rechargée.
async function majLanceur(infos) {
  if (!infos) return;
  const fichier = path.join(dossier(), 'lanceur.html');
  if (fs.existsSync(fichier) && empreinte(fs.readFileSync(fichier)) === infos.sha256) return;
  const page = await telecharger('lanceur.html', infos.taille);
  if (empreinte(page) !== infos.sha256) throw new Error('lanceur incomplet');
  ecrire('lanceur.html', page);
  lanceur.reload();
}

async function mettreAJour() {
  const local = lire(path.join(dossier(), 'version.json'));
  publier({ phase: 'recherche', version: local?.version || 0, nouveautes: local?.nouveautes || [], message: 'Recherche de mises à jour…' });
  try {
    await viserDernierePublication();
    const distant = JSON.parse((await telecharger('version.json')).toString('utf8'));
    if (!Number.isSafeInteger(distant.version) || distant.version < (local?.version || 1)) throw new Error('version distante obsolète');
    if (!local || distant.version > local.version || !valide('jeu.html', distant)) {
      publier({ phase: 'telechargement', progression: 0, message: `Téléchargement de la version ${distant.version}…` });
      const page = await telecharger('jeu.html', distant.taille, (p) => publier({ progression: p }));
      if (page.length !== distant.taille || empreinte(page) !== distant.sha256) throw new Error('fichier incomplet');
      ecrire('jeu.html', page);
      ecrire('version.json', JSON.stringify(distant));
      publier({ phase: 'pret', progression: 1, version: distant.version, nouveautes: distant.nouveautes, message: 'Mise à jour installée' });
    } else {
      publier({ phase: 'pret', progression: 1, message: 'Le jeu est à jour' });
    }
    await majLanceur(distant.lanceur);
  } catch (e) {
    console.error(e);
    if (!valide('jeu.html', lire(path.join(dossier(), 'version.json')))) {
      publier({ phase: 'erreur', message: 'Jeu incomplet. Vérifie ta connexion puis relance le lanceur.' });
      return;
    }
    publier({ phase: 'pret', progression: 1, message: 'Mise à jour impossible pour le moment : tu joues avec la version installée' });
  }
}

function jouer() {
  if (jeu || etat.phase !== 'pret') return;
  jeu = new BrowserWindow({ icon: path.join(__dirname, "icone.png"), width: 1600, height: 900, fullscreen: true, show: false, backgroundColor: '#10201d', title: 'Hunter Evolution' });
  jeu.webContents.on('before-input-event', (e, saisie) => {
    if (saisie.type === 'keyDown' && saisie.key === 'F11') { jeu.setFullScreen(!jeu.isFullScreen()); e.preventDefault(); }
  });
  jeu.webContents.on('will-navigate', (e) => e.preventDefault());
  jeu.webContents.setWindowOpenHandler(ouvrirDehors);
  jeu.once('ready-to-show', () => { jeu.show(); lanceur.hide(); });
  jeu.on('closed', () => app.quit());
  jeu.loadURL(pathToFileURL(path.join(dossier(), 'jeu.html')).href);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => (jeu || lanceur)?.focus());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    lanceur = new BrowserWindow({ icon: path.join(__dirname, "icone.png"),
      width: 1000, height: 600, resizable: false, useContentSize: true, backgroundColor: '#05090f',
      title: 'Hunter Evolution', webPreferences: { preload: path.join(__dirname, 'preload.js') },
    });
    preparer();
    lanceur.loadFile(path.join(dossier(), 'lanceur.html'));
    lanceur.webContents.on('will-navigate', (e) => e.preventDefault());
    lanceur.webContents.setWindowOpenHandler(ouvrirDehors);
    let verifie = false;
    ipcMain.on('pret-a-recevoir', () => { if (verifie) return publier({}); verifie = true; mettreAJour(); });
    ipcMain.on('jouer', jouer);
    ipcMain.on('quitter', () => app.quit());
  });
  app.on('window-all-closed', () => app.quit());
}
