"""Brouillon uniquement. Aucun appel à X."""
import json
from urllib.parse import quote
from pathlib import Path

root = Path(__file__).resolve().parents[1]
info = json.loads((root / 'version.json').read_text())
version = int(info['version'])
notes = root / 'annonces' / f'v{version}.json'
annonce = json.loads(notes.read_text()) if notes.exists() else {}
titre = f'Hunter Evolution V{version} 🐺'
lignes = [annonce.get('titre', ''), *annonce.get('texte', info['nouveautes'])]
texte = titre
for ligne in lignes:
    if not ligne.strip():
        continue
    candidat = texte + '\n' + ligne.replace('**', '').strip()
    if sum(1 if ord(c)<4352 else 2 for c in candidat) > 250:
        break
    texte = candidat
texte += '\nhttps://mrarkani.github.io/hunter-evolution/'
print("### Publication manuelle sur X\n")
print("    " + texte.replace("\n", "\n    "))
print("\n[Ouvrir le brouillon sur X](https://x.com/intent/tweet?text=" + quote(texte, safe="") + ")")
