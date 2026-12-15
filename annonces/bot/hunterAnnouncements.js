// Hunter Evolution : annonce automatiquement chaque nouvelle version du jeu dans un salon Discord.
// Pour un bot discord.js 14 en modules (import/export), Node 18 ou plus. Aucun mot de passe : tout est lu sur le dépôt public.
//
// 1. Copier ce fichier dans  services/hunterAnnouncements.js
// 2. Mettre l'ID du salon de publication dans la variable d'environnement HUNTER_ANNOUNCE_CHANNEL_ID
//    (Discord, mode développeur, clic droit sur le salon, « Copier l'identifiant »).
//    Le bot doit pouvoir y voir le salon, envoyer des messages, intégrer des liens et joindre des fichiers.
// 3. Dans le fichier principal du bot :
//      import { startHunterAnnouncements } from "./services/hunterAnnouncements.js";
//      startHunterAnnouncements(client);
//
// Source officielle des annonces : https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/version.json
// (numéro de version + liste des nouveautés). Une annonce plus soignée, si elle existe, est lue dans annonces/vNN.json.
import fs from "node:fs";
import path from "node:path";
import { EmbedBuilder, AttachmentBuilder } from "discord.js";

const DEPOT = "https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/";
const JEU = "https://mrarkani.github.io/hunter-evolution/";
const SALON = process.env.HUNTER_ANNOUNCE_CHANNEL_ID || "";
const DOSSIER = path.resolve(process.env.HUNTER_ANNOUNCE_DATA || "data");
const MEMOIRE = path.join(DOSSIER, "hunter_derniere_version.txt");

async function lire(chemin) {
  const r = await fetch(DEPOT + chemin);
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
const lireJson = async (chemin) => {
  const b = await lire(chemin);
  return b ? JSON.parse(b.toString("utf8")) : null;
};
const derniereAnnoncee = () => (fs.existsSync(MEMOIRE) ? Number(fs.readFileSync(MEMOIRE, "utf8")) : null);
const retenir = (v) => {
  fs.mkdirSync(DOSSIER, { recursive: true });
  fs.writeFileSync(MEMOIRE, String(v));
};

async function veiller(client) {
  if (!SALON) throw new Error("HUNTER_ANNOUNCE_CHANNEL_ID n'est pas rempli");
  const infos = await lireJson("version.json");
  if (!infos) return;
  const v = infos.version;
  const vue = derniereAnnoncee();
  // premier démarrage : on note la version actuelle sans annoncer une vieille version
  // (mettre HUNTER_ANNOUNCE_FIRST=1 pour l'annoncer quand même)
  if (vue === null && process.env.HUNTER_ANNOUNCE_FIRST !== "1") return retenir(v);
  if (vue !== null && vue >= v) return;

  const perso = await lireJson(`annonces/v${v}.json`);
  const titre = perso ? perso.titre : "🐺 Nouvelle mise à jour !";
  const lignes = perso ? perso.texte : (infos.nouveautes || []).map((n) => "🔸 " + n);
  const image = (await lire(`annonces/images/v${v}.jpg`)) || (await lire("annonces/images/bandeau.jpg"));

  const encart = new EmbedBuilder()
    .setTitle(String(titre).slice(0, 256))
    .setDescription(lignes.join("\n\n").slice(0, 3500))
    .setColor(0xc8102e)
    .setThumbnail(JEU + "logo-v52.jpg")
    .addFields(
      { name: "📱 Sur téléphone", value: `[Ouvrir le jeu](${JEU})`, inline: true },
      { name: "💻 Sur PC", value: `[Installer](${JEU}installer/) · déjà installé ? relance-le`, inline: true },
    )
    .setFooter({ text: `Hunter Evolution · version ${v}` });
  const fichiers = [];
  if (image) {
    fichiers.push(new AttachmentBuilder(image, { name: "annonce.jpg" }));
    encart.setImage("attachment://annonce.jpg");
  }
  const salon = await client.channels.fetch(SALON);
  await salon.send({ embeds: [encart], files: fichiers, allowedMentions: { parse: [] } });
  retenir(v);
}

export function startHunterAnnouncements(client) {
  const tour = () =>
    veiller(client).catch((e) => console.log("Annonce Hunter Evolution impossible :", e.message));
  let lance = false;
  const demarrer = () => {
    if (lance) return;
    lance = true;
    tour();
    setInterval(tour, 5 * 60 * 1000);
  };
  if (client.isReady()) demarrer();
  else {
    client.once("clientReady", demarrer); // discord.js 14.22+
    client.once("ready", demarrer);
  }
}
