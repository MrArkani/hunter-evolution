// Patch de la ressource Windows après electron-builder et avant compilation NSIS.
const fs = require('node:fs');
const { NtExecutable, NtExecutableResource, Data, Resource } = require('resedit');
const cible = 'out/win-unpacked/Hunter Evolution.exe';
const exe = NtExecutable.from(fs.readFileSync(cible));
const ressources = NtExecutableResource.from(exe);
const icones = Data.IconFile.from(fs.readFileSync('out/win-unpacked/icone.ico')).icons.map(i => i.data);
const groupes = ressources.entries.filter(e => e.type === 14);
if (!groupes.length || !icones.length) throw Error('Ressource icône Windows introuvable');
for (const { id, lang } of groupes) {
  Resource.IconGroupEntry.replaceIconsForResource(ressources.entries, id, lang, icones);
}
ressources.outputResource(exe);
fs.writeFileSync(cible, Buffer.from(exe.generate()));
