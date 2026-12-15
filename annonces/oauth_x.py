"""OAuth 2.0 utilisateur pour Hunter Evolution News."""
import base64
import json
import os
import subprocess
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPRedirectHandler, Request


class SansRedirection(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def appel(path, auth, data=None, mime='application/json'):
    req = Request('https://api.x.com/2/' + path, data=data,
                  headers={'Authorization': auth, 'Content-Type': mime})
    with build_opener(SansRedirection).open(req, timeout=20) as r:
        return json.load(r)


def jetons(**params):
    ident = os.environ['X_CLIENT_ID'] + ':' + os.environ['X_CLIENT_SECRET']
    basic = base64.b64encode(ident.encode()).decode()
    return appel('oauth2/token', 'Basic ' + basic, urlencode(params).encode(),
                 'application/x-www-form-urlencoded')


def renouveler():
    if not os.environ.get('GH_TOKEN'):
        raise SystemExit('Configuration de rotation manquante')
    ancien = os.environ['X_REFRESH_TOKEN']
    tokens = jetons(grant_type='refresh_token', refresh_token=ancien)
    nouveau = tokens.get('refresh_token')
    if nouveau and nouveau != ancien:
        subprocess.run(['gh', 'secret', 'set', 'X_REFRESH_TOKEN', '--repo',
                        os.environ['GITHUB_REPOSITORY']], input=nouveau,
                       text=True, check=True, timeout=30)
    return tokens['access_token']


def api(access, path, payload=None):
    data = json.dumps(payload).encode() if payload else None
    return appel(path, 'Bearer ' + access, data)['data']
