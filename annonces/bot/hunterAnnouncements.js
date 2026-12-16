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
// Trois salons, trois langues : HUNTER_FR_CHANNEL_ID, HUNTER_EN_CHANNEL_ID, HUNTER_ES_CHANNEL_ID (+ HUNTER_GUILD_ID).
// Sans eux, on retombe sur un seul salon : HUNTER_ANNOUNCE_CHANNEL_ID (texte des 3 langues).
const LANGUES = [
  { code: "fr", drapeau: "🇫🇷", env: "HUNTER_FR_CHANNEL_ID", tel: "📱 Sur téléphone", ouvrir: "Ouvrir le jeu", pc: "💻 Sur PC", installer: "Installer", relance: "déjà installé ? relance-le", pied: "version" },
  { code: "en", drapeau: "🇬🇧", env: "HUNTER_EN_CHANNEL_ID", tel: "📱 On phone", ouvrir: "Open the game", pc: "💻 On PC", installer: "Install", relance: "already installed? just restart it", pied: "version" },
  { code: "es", drapeau: "🇪🇸", env: "HUNTER_ES_CHANNEL_ID", tel: "📱 En móvil", ouvrir: "Abrir el juego", pc: "💻 En PC", installer: "Instalar", relance: "¿ya instalado? reinícialo", pied: "versión" },
];
const guildId = () => process.env.HUNTER_GUILD_ID || "";
const channelId = () => process.env.HUNTER_ANNOUNCE_CHANNEL_ID || "";
const salonsLangues = () => LANGUES.map((l) => ({ ...l, id: process.env[l.env] || "" })).filter((l) => l.id);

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

function traductions(announce) {
  const titres = announce.titre.split(" · ").map(t => t.trim());
  const lignes = announce.texte;
  if (!Array.isArray(lignes) || lignes.length !== 3 || titres.length !== 3)
    throw new Error("Annonce FR/EN/ES incomplète");
  const textes = LANGUES.map(({ drapeau }, i) => {
    if (!lignes[i].startsWith(drapeau)) throw new Error("Traduction absente " + drapeau);
    return lignes[i].slice(drapeau.length).trim();
  });
  for (const groupe of [titres, textes]) {
    const uniques = new Set(groupe.map(t => t.toLowerCase().replace(/\s+/g, " ")));
    if (uniques.has("") || uniques.size !== 3) throw new Error("Traduction vide ou dupliquée");
  }
  return { titres, textes };
}

function buildEmbed(version, announce, traduction, lang) {
  const i = lang ? LANGUES.findIndex(l => l.code === lang.code) : -1;
  const titre = lang ? traduction.titres[i] : announce.titre;
  const lines = lang ? [traduction.textes[i]] : announce.texte;
  const L = lang || LANGUES[0];
  const embed = new EmbedBuilder()
    .setTitle(String(titre).slice(0, 256))
    .setDescription(lines.join("\n\n").slice(0, 3900))
    .setColor(0xc8102e)
    .setThumbnail(announce?.logo || `${GAME_URL}logo-v52.jpg`)
    .addFields(
      { name: L.tel, value: `[${L.ouvrir}](${announce?.telephone || GAME_URL})`, inline: true },
      { name: L.pc, value: `[${L.installer}](${announce?.pc || `${GAME_URL}installer/`}) · ${L.relance}`, inline: true },
    )
    .setFooter({ text: `Hunter Evolution · ${L.pied} ${version}` });
  if (announce?.image) embed.setImage(announce.image);
  return embed;
}

async function check(client) {
  const salons = salonsLangues();
  if (!salons.length && !channelId()) throw new Error("aucun salon : remplis HUNTER_FR_CHANNEL_ID, HUNTER_EN_CHANNEL_ID, HUNTER_ES_CHANNEL_ID");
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

  // En cas de décalage du cache GitHub, attendre le prochain passage.
  const announce = await getJson(ANNOUNCE_URL);
  if (Number(announce.version) !== version) return;
  const traduction = traductions(announce);

  const cibles = salons.length ? salons : [{ id: channelId(), code: null }];
  const erreurs = [];
  for (const c of cibles) {
    try {
      const channel = await client.channels.fetch(c.id);
      if (!channel?.send) throw new Error("salon introuvable ou sans droit d'écriture");
      if (guildId() && channel.guildId && channel.guildId !== guildId()) throw new Error("ce salon n'est pas dans le bon serveur");
      await channel.send({ embeds: [buildEmbed(version, announce, traduction, c.code ? c : null)], allowedMentions: { parse: [] } });
    } catch (e) {
      erreurs.push(`${c.code || "salon"} : ${e.message}`);
    }
  }
  if (erreurs.length === cibles.length) throw new Error(erreurs.join(" | "));
  if (erreurs.length) console.log("Annonce Hunter Evolution : certains salons ont échoué :", erreurs.join(" | "));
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
