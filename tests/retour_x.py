import autoriser_x as a,threading,urllib.request as u
from unittest.mock import patch
a.os.environ['X_CLIENT_ID']='demo'
codes=[]
def browser(url):
 q=a.parse_qs(a.urlsplit(url).query)
 def retour():
  try:u.urlopen(a.URI.replace("8080","18082")+'?state=bad')
  except u.HTTPError as e:codes.append(e.code)
  u.urlopen(a.URI.replace("8080","18082")+'?state='+q['state'][0]+'&code=test').read()
 threading.Thread(target=retour).start()
 return True
with patch.object(a.webbrowser,'open',browser),patch.object(a,'jetons') as j:
 a.autoriser(18082)
 assert j.call_args.kwargs['code']=='test' and codes==[400]
 print('OK')
