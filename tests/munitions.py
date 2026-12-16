from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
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
  page.evaluate("""()=>{
    function check(ok,msg){if(!ok)throw Error(msg)}
    s=neuf();delete s.munitions;s.main=0;s.argent=2;
    check(ARMES.length===LOTS_LUNE.length,"catalogue");
    for(let i=0;i<ARMES.length;i++)check(stockLune(i).reste===LOTS_LUNE[i][1],"lot initial");
    check(J.balles===12,"ancienne partie");tirer();check(J.balles===11,"tir");
    recharger();check(J.rech>0,"départ");finirRecharge();check(J.balles===12&&stockLune().reste===35,"appoint");
    Object.assign(stockLune(),{charge:0,reste:3});recharger();finirRecharge();
    check(J.balles===3&&!stockLune().reste,"partiel");
    stockLune().charge=0;recharger();check(!J.rech,"vide");
    s.arme=1;check(J.balles===6,"second");s.arme=0;
    s=lirePartie(JSON.stringify(s));check(!J.balles&&!stockLune().reste,"sauvegarde");
    onglet="munitions";boutique();
    const achat=()=>contenu.querySelector('[data-a="lotLune:0"]').click();
    achat();check(!s.argent&&stockLune().reste===36,"achat");achat();acheterLot(0);
    check(stockLune().reste===36&&!s.argent,"solde insuffisant");
    s.argent=100;acheterLot(1);check(s.argent===100,"non possédée");boutique();
  }""")
  assert not erreurs, erreurs
  page.screenshot(path='/tmp/gaspard166.png')
  print("Munitions OK")
 b.close()
