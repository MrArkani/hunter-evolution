// Exécuter depuis la racine avec node --test tests/lanceur.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('installation, réparation, hors ligne et refus de rétrogradation', async t => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'hunter-'));
  t.after(() => fs.rmSync(root, {recursive:true,force:true}));
  fs.mkdirSync(path.join(root,'base'));
  const noms = ['jeu.html','version.json','lanceur.html'];
  for (const nom of noms) fs.copyFileSync(nom,path.join(root,'base',nom));
  const app = {getPath:()=>root, commandLine:{appendSwitch(){}}, requestSingleInstanceLock:()=>false,quit(){}};
  const infos = require('../version.json');
  // Une installation antérieure doit pouvoir récupérer le vrai fichier construit.
  const ancien = Buffer.from('<p>Ancienne version</p>');
  const pageLanceur = fs.readFileSync('lanceur.html');
  const precedent = {...infos, version: infos.version - 1, taille: ancien.length,
    sha256: require('node:crypto').createHash('sha256').update(ancien).digest('hex')};
  fs.writeFileSync(path.join(root,'base','jeu.html'),ancien);
  fs.writeFileSync(path.join(root,'base','version.json'),JSON.stringify(precedent));
  fs.writeFileSync(path.join(root,'base','lanceur.html'),ancien);
  let version = infos.version, contenu = 'incomplet';
  const contexte = vm.createContext({
    require: n => n==='electron'?{app}:require(n), __dirname:root, Buffer, AbortSignal,
    fetch: async url => new Response(url.includes('version.json')?JSON.stringify({...infos,version}):
      url.includes('jeu.html')?contenu:url.includes('lanceur.html')?pageLanceur:''),
  });
  const lancer = code => vm.runInContext(code,contexte);
  lancer(fs.readFileSync('lanceur/main.js','utf8'));
  const fichier = nom => path.join(root,'jeu',nom);
  lancer('preparer(); let rechargements=0; lanceur={isDestroyed:()=>false,webContents:{send(){}},reload(){rechargements++}}');
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.version'),precedent.version);
  contenu = fs.readFileSync('jeu.html');
  await lancer('mettreAJour()');
  assert.equal(lancer('rechargements'),1);
  assert.deepEqual(fs.readFileSync(fichier('lanceur.html')),pageLanceur);
  fs.unlinkSync(fichier('lanceur.html'));
  assert.equal(lancer('preparer().version'),version);
  fs.writeFileSync(fichier('jeu.html'),'tronqué');
  await lancer('mettreAJour()');
  assert.deepEqual(fs.readFileSync(fichier('jeu.html')),contenu);
  version--;
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.version'),version+1);
  contexte.fetch = async()=>{throw Error('hors ligne')};
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.phase'),'pret');
  fs.writeFileSync(fichier('jeu.html'),'tronqué');
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.phase'),'erreur');
});

test('installation en ligne et ouverture du profil Spotify', async t=>{
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'liora-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  fs.mkdirSync(path.join(root,'base'));
  fs.copyFileSync('lanceur.html',path.join(root,'base','lanceur.html'));
  const app={getPath:()=>root,commandLine:{appendSwitch(){}},requestSingleInstanceLock:()=>false,quit(){}};
  const ouverts=[],shell={openExternal:url=>ouverts.push(url)};
  const contexte=vm.createContext({
    require:n=>n==='electron'?{app,shell}:require(n),__dirname:root,Buffer,URL,AbortSignal,
    fetch:async url=>new Response(fs.readFileSync(url.includes('version.json')?'version.json':'jeu.html'))
  });
  const lancer=code=>vm.runInContext(code,contexte);
  lancer(fs.readFileSync('lanceur/main.js','utf8'));
  lancer('preparer()');
  assert.ok(fs.existsSync(path.join(root,'jeu','lanceur.html')));
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.phase'),'pret');
  assert.deepEqual(fs.readFileSync(path.join(root,'jeu','jeu.html')),fs.readFileSync('jeu.html'));
  const url=fs.readFileSync('lanceur.html','utf8').match(/href="(https:\/\/open\.spotify\.com[^"]+)"/)[1];
  lancer('ouvrirDehors({url:'+JSON.stringify(url)+'})');
  lancer('ouvrirDehors({url:"https://open.spotify.com.invalid/"})');
  assert.deepEqual(ouverts,[url]);
});
