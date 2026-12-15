"""Autorisation locale de Hunter Evolution News. Aucun post."""
import base64, hashlib, os, secrets, subprocess, time, webbrowser
from getpass import getpass
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit
from oauth_x import jetons, api

REPO = 'MrArkani/hunter-evolution'
URI = 'http://127.0.0.1:8080/callback'
SCOPES = 'tweet.read tweet.write users.read offline.access'


def autoriser(port=8080):
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(verifier.encode()).digest()
    params = dict(response_type='code', client_id=os.environ['X_CLIENT_ID'],
                  redirect_uri=URI, scope=SCOPES, state=state,
                  code_challenge=base64.urlsafe_b64encode(digest).decode().rstrip('='),
                  code_challenge_method='S256')
    class Retour(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            url = urlsplit(self.path)
            q = parse_qs(url.query)
            if (self.headers.get('Host') != '127.0.0.1:'+str(self.server.server_port) or
                    url.path != '/callback' or q.get('state') != [state]):
                return self.send_error(400)
            self.server.code = q.get('code', [''])[0] if 'error' not in q else ''
            self.send_response(200)
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Type', 'text/plain')
            self.end_headers()
            self.wfile.write(b'Retour recu. Consultez le terminal.')

    with HTTPServer(('127.0.0.1',port), Retour) as srv:
        srv.timeout = 1
        if not webbrowser.open('https://x.com/i/oauth2/authorize?' + urlencode(params)):
            raise SystemExit('Navigateur indisponible.')
        fin = time.monotonic() + 300
        while not hasattr(srv,'code') and time.monotonic() < fin:
            srv.handle_request()
        if not getattr(srv,'code',None):
            raise SystemExit('Autorisation refusée ou expirée.')
    return jetons(grant_type='authorization_code', code=srv.code,
                  redirect_uri=URI, code_verifier=verifier)


def main():
    subprocess.run(['gh','auth','status','--hostname','github.com'],check=True,
                   stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for k in ('X_CLIENT_ID','X_CLIENT_SECRET'):
        os.environ[k] = getpass(k+' (saisie masquée) : ').strip()
    tokens = autoriser()
    if not set(SCOPES.split()) <= set(tokens.get('scope','').split()):
        raise SystemExit('Autorisations insuffisantes.')
    compte = api(tokens['access_token'],'users/me')
    if compte['username'].lower() != 'hunterevolution':
        raise SystemExit('Compte incorrect. Aucun secret enregistré.')
    print('Compte vérifié. Identifiant X_USER_ID =',compte['id'])
    if input('Remplacer les trois secrets OAuth dans '+REPO+' ? Tapez OUI : ') != 'OUI':
        return
    valeurs = {k:os.environ.pop(k) for k in ('X_CLIENT_ID','X_CLIENT_SECRET')}
    valeurs['X_REFRESH_TOKEN'] = tokens['refresh_token']
    for k,v in valeurs.items():
        subprocess.run(['gh','secret','set',k,'--repo','github.com/'+REPO],
                       input=v,text=True,check=True)
    print('Secrets enregistrés. Aucun post envoyé.')


if __name__ == '__main__':
    main()
