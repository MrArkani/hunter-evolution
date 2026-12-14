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
  let version = infos.version + 1, contenu = 'incomplet';
  const contexte = vm.createContext({
    require: n => n==='electron'?{app}:require(n), __dirname:root, Buffer, AbortSignal,
    fetch: async url => new Response(url.includes('version.json')?JSON.stringify({...infos,version}):
      url.includes('jeu.html')?contenu:''),
  });
  const lancer = code => vm.runInContext(code,contexte);
  lancer(fs.readFileSync('lanceur/main.js','utf8'));
  const fichier = nom => path.join(root,'jeu',nom);
  lancer('preparer()');
  await lancer('mettreAJour()');
  assert.equal(lancer('etat.version'),infos.version);
  contenu = fs.readFileSync('jeu.html');
  await lancer('mettreAJour()');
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
