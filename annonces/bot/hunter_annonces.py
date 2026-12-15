"""Hunter Evolution : le bot annonce lui-même chaque nouvelle version du jeu.

Pour un bot discord.py (2.x). Aucun mot de passe à partager : tout est lu sur le dépôt public.
1. Poser ce fichier à côté du bot.
2. Mettre l'ID du salon d'annonces dans SALON (mode développeur, clic droit sur le salon, « Copier l'identifiant »).
3. Au démarrage du bot :   await bot.load_extension("hunter_annonces")
"""
import io
from pathlib import Path

import aiohttp
import discord
from discord.ext import commands, tasks

SALON = 0  # <- ID du salon d'annonces
DEPOT = "https://raw.githubusercontent.com/MrArkani/hunter-evolution/main/"
JEU = "https://mrarkani.github.io/hunter-evolution/"
MEMOIRE = Path(__file__).with_name("hunter_derniere_version.txt")


class Annonces(commands.Cog):
    def __init__(self, bot):
        self.bot = bot
        self.veille.start()

    def cog_unload(self):
        self.veille.cancel()

    @tasks.loop(minutes=5)
    async def veille(self):
        try:
            async with aiohttp.ClientSession() as web:
                async def lire(chemin):
                    async with web.get(DEPOT + chemin) as r:
                        if r.status != 200:
                            return None
                        return await r.read()

                async def lire_json(chemin):
                    import json
                    brut = await lire(chemin)
                    return json.loads(brut) if brut else None

                infos = await lire_json("version.json")
                if not infos:
                    return
                v = infos["version"]
                if MEMOIRE.exists() and int(MEMOIRE.read_text() or 0) >= v:
                    return
                perso = await lire_json(f"annonces/v{v}.json")
                titre = perso["titre"] if perso else "🐺 Nouvelle mise à jour !"
                lignes = perso["texte"] if perso else ["🔸 " + n for n in infos.get("nouveautes", [])]
                image = await lire(f"annonces/images/v{v}.jpg") or await lire("annonces/images/bandeau.jpg")

            encart = discord.Embed(title=titre[:256], description="\n\n".join(lignes)[:3500], color=0xC8102E)
            encart.set_thumbnail(url=JEU + "logo-v52.jpg")
            encart.add_field(name="📱 Sur téléphone", value=f"[Ouvrir le jeu]({JEU})")
            encart.add_field(name="💻 Sur PC", value=f"[Installer]({JEU}installer/) · déjà installé ? relance-le")
            encart.set_footer(text=f"Hunter Evolution · version {v}")
            fichier = None
            if image:
                fichier = discord.File(io.BytesIO(image), filename="annonce.jpg")
                encart.set_image(url="attachment://annonce.jpg")
            salon = self.bot.get_channel(SALON) or await self.bot.fetch_channel(SALON)
            await salon.send(embed=encart, file=fichier, allowed_mentions=discord.AllowedMentions.none())
            MEMOIRE.write_text(str(v))
        except Exception as e:  # on réessaie au prochain tour
            print("Annonce Hunter Evolution impossible :", e)

    @veille.before_loop
    async def attendre(self):
        await self.bot.wait_until_ready()


async def setup(bot):
    await bot.add_cog(Annonces(bot))
