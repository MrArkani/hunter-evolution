# Hunter Evolution sur X (@HunterEvolution)

Photo du profil dans mobile/loup-512-v52.png et bandeau dans annonces/images/bandeau.jpg.
Bio proposée — 🐺 Crée ton chasseur, explore dix zones et affronte des boss sur PC et mobile. Suis ici les nouveautés et les correctifs de Hunter Evolution.

Application Web confidentielle OAuth 2.0 avec PKCE. Autoriser tweet.read, users.read, tweet.write, offline.access. Vérifier les tarifs avant activation. Configurer les secrets Actions X_CLIENT_ID, X_CLIENT_SECRET et X_REFRESH_TOKEN obtenus après consentement utilisateur. X_ROTATION_TOKEN doit permettre à gh de mettre à jour les secrets Actions de ce seul dépôt (Secrets en lecture et écriture). Ajouter en dernier la variable X_USER_ID du compte utilisateur pour activer. Retirer cette variable pour suspendre. Si la rotation échoue, refaire le consentement.

Tester avec `python3 annonces/post_x.py` sans envoi. Chaque hausse de version sur main publie un texte et un lien. Relire les notes avant fusion car elles seront publiques. Une relance manuelle du workflow ne republie pas. Si l’envoi échoue, vérifier le fil avant de publier manuellement.

## Première autorisation sur PC

Installer Python 3 et GitHub CLI. Dans le terminal, lancer gh auth login pour github.com avec un compte administrateur du dépôt. Vérifier les tarifs X avant le premier appel à users/me. Vérifier dans Hunter Evolution News le rappel exact http://127.0.0.1:8080/callback et choisir un client Web confidentiel. Ne pas utiliser le Bearer Token applicatif.

Depuis le dossier décompressé, exécuter py annonces/autoriser_x.py sous Windows. Saisir localement le Client ID et le Client Secret OAuth 2.0. Autoriser uniquement @HunterEvolution dans le navigateur du même PC. Noter le numéro X_USER_ID indiqué. OUI enregistre les trois secrets OAuth sur GitHub. Le programme ne configure ni X_ROTATION_TOKEN ni la variable d’activation. Les fichiers du workflow doivent encore être intégrés au dépôt avant activation.
