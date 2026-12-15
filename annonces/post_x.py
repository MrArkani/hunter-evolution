"""Aperçu par défaut. Envoi uniquement depuis le workflow de publication."""
import json
import os
import subprocess
import sys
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
print(texte)
if sys.argv[1:] == ['--publier']:
    from oauth_x import renouveler, api
    avant = os.environ['AVANT']
    precedent = json.loads(subprocess.check_output(['git', 'show', avant + ':version.json']))
    if avant == 'a4bfabafeda4b88054533a3a2a8e1c2739af4f13' and version == precedent['version'] == 104:
        texte = (root / 'annonces/bienvenue.txt').read_text().strip()
    elif version <= precedent['version']:
        print('Version inchangée ou retour arrière, aucun envoi.')
        sys.exit(0)
    access = renouveler()
    compte = api(access, 'users/me')
    if (str(compte['id']) != os.environ['X_USER_ID']
            or compte.get('username', '').lower() != 'hunterevolution'):
        sys.exit('Compte inattendu, envoi bloqué.')
    tweet = api(access,'tweets',payload={'text':texte})
    print('https://x.com/HunterEvolution/status/' + str(tweet['id']))
