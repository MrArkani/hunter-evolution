// Hunter Evolution : le bot annonce lui-même chaque nouvelle version du jeu.
// Pour un bot discord.js (14) avec Node 18 ou plus. Aucun mot de passe à partager : tout est lu sur le dépôt public.
// 1. Poser ce fichier à côté du bot.
// 2. Mettre l'ID du salon d'annonces dans SALON (mode développeur, clic droit sur le salon, « Copier l'identifiant »).
// 3. Dans le bot :   require('./hunter_annonces')(client);
const fs = require('fs');
const path = require('path');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js');

const SALON = ''; // <- ID du salon d'annonces, entre les guillemets
const DEPOT = 'https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/';
const JEU = 'https://mrarkani.github.io/hunter-evolution/';
const MEMOIRE = path.join(__dirname, 'hunter_derniere_version.txt');

async function lire(chemin) {
  const r = await fetch(DEPOT + chemin);
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
const lireJson = async (chemin) => { const b = await lire(chemin); return b ? JSON.parse(b.toString('utf8')) : null; };

async function veiller(client) {
  const infos = await lireJson('version.json');
  if (!infos) return;
  const v = infos.version;
  if (fs.existsSync(MEMOIRE) && Number(fs.readFileSync(MEMOIRE, 'utf8')) >= v) return;
  const perso = await lireJson(`annonces/v${v}.json`);
  const titre = perso ? perso.titre : '🐺 Nouvelle mise à jour !';
  const lignes = perso ? perso.texte : (infos.nouveautes || []).map((n) => '🔸 ' + n);
  const image = (await lire(`annonces/images/v${v}.jpg`)) || (await lire('annonces/images/bandeau.jpg'));
  const encart = new EmbedBuilder()
    .setTitle(titre.slice(0, 256))
    .setDescription(lignes.join('\n\n').slice(0, 3500))
    .setColor(0xc8102e)
    .setThumbnail(JEU + 'logo-v52.jpg')
    .addFields(
      { name: '📱 Sur téléphone', value: `[Ouvrir le jeu](${JEU})`, inline: true },
      { name: '💻 Sur PC', value: `[Installer](${JEU}installer/) · déjà installé ? relance-le`, inline: true },
    )
    .setFooter({ text: `Hunter Evolution · version ${v}` });
  const fichiers = [];
  if (image) {
    fichiers.push(new AttachmentBuilder(image, { name: 'annonce.jpg' }));
    encart.setImage('attachment://annonce.jpg');
  }
  const salon = await client.channels.fetch(SALON);
  await salon.send({ embeds: [encart], files: fichiers, allowedMentions: { parse: [] } });
  fs.writeFileSync(MEMOIRE, String(v));
}

module.exports = (client) => {
  const tour = () => veiller(client).catch((e) => console.log('Annonce Hunter Evolution impossible :', e.message));
  const demarrer = () => { tour(); setInterval(tour, 5 * 60 * 1000); };
  if (client.isReady()) demarrer(); else client.once('ready', demarrer);
};
