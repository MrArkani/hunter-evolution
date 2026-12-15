import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { EmbedBuilder } from "discord.js";

const SOURCE_URL = "https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/version.json";
const ANNOUNCE_URL = "https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/annonces/derniere.json";
const GAME_URL = "https://mrarkani.github.io/hunter-evolution/";
const statePath = path.resolve("data", "hunter-announcements.json");
const CHECK_EVERY_MS = 5 * 60 * 1000;

// Salon de publication : variable d'environnement HUNTER_ANNOUNCE_CHANNEL_ID
// (Discord, mode développeur, clic droit sur le salon, « Copier l'identifiant »).
// HUNTER_ANNOUNCE_FIRST=1 : annonce aussi la version actuelle au tout premier démarrage.
const channelId = () => process.env.HUNTER_ANNOUNCE_CHANNEL_ID || "";

async function getJson(url) {
  const res = await fetch(url, { headers: { "cache-control": "no-cache" } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

async function readState() {
  try {
    return JSON.parse(await readFile(statePath, "utf8"));
  } catch {
    return { lastVersion: null };
  }
}

async function saveState(state) {
  await mkdir(path.dirname(statePath), { recursive: true });
  await writeFile(statePath, JSON.stringify(state, null, 2));
}

function buildEmbed(version, announce, notes) {
  const lines = announce?.texte?.length ? announce.texte : notes.map((n) => `🔸 ${n}`);
  const embed = new EmbedBuilder()
    .setTitle(String(announce?.titre || "🐺 Nouvelle mise à jour !").slice(0, 256))
    .setDescription(lines.join("\n\n").slice(0, 3900))
    .setColor(0xc8102e)
    .setThumbnail(announce?.logo || `${GAME_URL}logo-v52.jpg`)
    .addFields(
      { name: "📱 Sur téléphone", value: `[Ouvrir le jeu](${announce?.telephone || GAME_URL})`, inline: true },
      { name: "💻 Sur PC", value: `[Installer](${announce?.pc || `${GAME_URL}installer/`}) · déjà installé ? relance-le`, inline: true },
    )
    .setFooter({ text: `Hunter Evolution · version ${version}` });
  if (announce?.image) embed.setImage(announce.image);
  return embed;
}

async function check(client) {
  const id = channelId();
  if (!id) throw new Error("HUNTER_ANNOUNCE_CHANNEL_ID n'est pas rempli");
  const info = await getJson(SOURCE_URL);
  const version = Number(info.version);
  if (!Number.isFinite(version)) return;

  const state = await readState();
  // premier démarrage : on note la version actuelle sans l'annoncer (sauf HUNTER_ANNOUNCE_FIRST=1)
  if (state.lastVersion === null && process.env.HUNTER_ANNOUNCE_FIRST !== "1") {
    await saveState({ lastVersion: version });
    return;
  }
  if (state.lastVersion !== null && state.lastVersion >= version) return;

  // l'annonce soignée (3 langues, image) ; sans elle, on reprend les nouveautés de version.json
  let announce = null;
  try {
    const a = await getJson(ANNOUNCE_URL);
    if (Number(a.version) === version) announce = a;
  } catch {
    /* pas d'annonce soignée : on utilise les nouveautés */
  }

  const channel = await client.channels.fetch(id);
  if (!channel?.send) throw new Error("salon introuvable ou sans droit d'écriture");
  await channel.send({ embeds: [buildEmbed(version, announce, info.nouveautes || [])], allowedMentions: { parse: [] } });
  await saveState({ lastVersion: version });
}

export function startHunterAnnouncements(client) {
  let started = false;
  const run = () => check(client).catch((e) => console.log("Annonce Hunter Evolution impossible :", e.message));
  const start = () => {
    if (started) return;
    started = true;
    run();
    setInterval(run, CHECK_EVERY_MS);
  };
  if (client.isReady()) start();
  else {
    client.once("clientReady", start); // discord.js 14.22+
    client.once("ready", start);
  }
}
