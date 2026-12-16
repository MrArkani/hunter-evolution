from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives import serialization as ser
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import base64,re,secrets
key=rsa.generate_private_key(public_exponent=65537,key_size=4096)
pem=key.private_bytes(ser.Encoding.DER,ser.PrivateFormat.PKCS8,ser.NoEncryption())
pub=base64.b64encode(key.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo))
jeu=re.sub(b'const publiqueDirect="[^"]+"',b'const publiqueDirect="'+pub+b'"',Path('jeu.html').read_bytes())
code=secrets.token_bytes(16)
iv=secrets.token_bytes(12)
blob=base64.b64encode(iv+AESGCM(code).encrypt(iv,pem,None))
jeu=re.sub(b'const enveloppeDirect="[^"]+"',b'const enveloppeDirect="'+blob+b'"',jeu)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(True,844,390),(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(body=jeu,content_type='text/html; charset=utf-8') if r.request.url=='https://test.invalid/' else r.abort())
  page.add_init_script('window.requestAnimationFrame=()=>0;sessionStorage.setItem("hunter-sans-ouverture","1")')
  acces={"ouvert":True,"zones":1}
  page.route("**/acces.json*",lambda r:r.fulfill(json=acces,headers={"access-control-allow-origin":"*"}))
  erreurs=[]
  page.on('pageerror',lambda e:erreurs.append(str(e)))
  page.add_init_script('localStorage.setItem("hunter-intro","1")')
  page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
  page.goto('https://test.invalid/',timeout=120000)
  assert not erreurs, erreurs
  page.wait_for_function('!barriere',polling=50)
  page.evaluate("""async()=>{
    COURTIERS=[];
    window.assertion=(cond,label)=>{if(!cond)throw Error(label)};
    await ecranClassement();
    await ouvrirDirect();
    assertion(!$("joueursDirect")&&!document.querySelector('[data-a="cl:direct"]'),"non éditeur");
    s.nom="Lina";departDirect=Date.now()-62000;
    window.trame=await signalDirect();
    assertion(!trame.includes(s.nom),"chiffrement");
    localStorage.setItem(CLE_EDITEUR,"test-local");
    estEditeur=async()=>true;
    await ecranClassement();
  }""")
  page.locator('[data-a="cl:direct"]').evaluate('b=>b.click()')
  page.wait_for_function('document.getElementById("importDirect")?.hidden===false',polling=50)
  page.evaluate("""()=>{
    const initial=relaisTransfert;
    relaisTransfert=(sujet,pret,recu)=>{
      if(sujet!==canalDirect)return initial(sujet,pret,recu);
      window.reception=recu;
      return {pret:()=>true,pourChaque:()=>{},fermer:()=>{}};
    }
  }""")
  page.locator('#codeDirect').fill("invalide")
  page.keyboard.press("Enter")
  page.wait_for_function('document.getElementById("infoDirect").textContent.startsWith("Code incorrect")',polling=50,timeout=5000)
  page.locator('#codeDirect').fill(code.hex())
  page.keyboard.press("Enter")
  page.wait_for_function('!!lectureDirect?.relais',polling=50)
  page.evaluate("""async()=>{
    const k=await cleDirect(),liste=new Map();
    await recevoirDirect(k,trame,liste);await recevoirDirect(k,trame,liste);
    assertion(liste.size===1,"doublons");
    const t=Date.now();
    liste.set("autre",{nom:"Lou",depuis:t-1500,vu:t});
    assertion(listeDirect(liste,t)[0].nom==="Lina","tri");
    assertion(listeDirect(liste,t+31000).length===0,"départ");
    await reception(trame);
    moi=null;soc.cles=null;s.nom="Lou";departDirect=Date.now()-4000;
    await reception(await signalDirect());
  }""")
  page.wait_for_function('document.querySelectorAll("#joueursDirect li").length===2',polling=100,timeout=5000)
  assert page.locator('#joueursDirect li span').all_text_contents()==['Lina','Lou']
  page.screenshot(path='/tmp/connexions'+str(w)+'.png')
  page.evaluate('finDirect()')
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
