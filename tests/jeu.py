from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    navigateur = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = navigateur.new_page()
    erreurs = []
    page.on('pageerror', lambda e: erreurs.append(str(e)))
    page.add_init_script("""if(!localStorage.length)localStorage.setItem("hunter-evolution-v1",
        JSON.stringify({niv:10,boss:true,stats:{vie:2},eclats:[10],nom:"Test",arrive:1}))""")
    page.add_init_script('try{localStorage.setItem("hunter-intro","1")}catch(e){}')
    page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
    page.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
    page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
    page.goto('https://test.invalid/')
    assert not erreurs, erreurs
    assert page.evaluate('s.chapitre===1 && s.stats.force===0 && s.eclats.length===3')
    assert page.evaluate("""() => {
      gagnerXp(1e8);
      return s.niv===20 && s.points===30 && s.xp===xpRequise();
    }""")
    assert page.evaluate("""() => {
      ongletP="stats";personnage();
      document.querySelector('[data-a="s:vie"][data-n="10"]').click();
      if(s.points!==20||s.stats.vie!==12||J.vie>vieMax())return false;
      const m=monstres.find(m=>!m.boss),avant=m.pv;
      frapperMonstre(m,1);
      if(m.pv!==avant-1)return false;
      frapperMonstre(m,avant);
      return !monstres.includes(m);
    }""")
    assert page.evaluate("""() => {
      invoquer(0,11);invoquer(0,1.5);
      if(s.eclats[0]!==10)return false;
      invoquer(0,10);
      return s.eclats[0]===0 && s.invoc[s.allie]>0 && Object.values(s.invoc).every(n=>n<=5);
    }""")
    page.evaluate("""() => {
      s.argent=123;sauver();s.argent=456;sauver();
      // Simule une fermeture brutale : une sauvegarde de fin de page
      // réécrirait autrement l’état valide encore en mémoire.
      localStorage.setItem(CLE,"illisible");
      sauver=()=>{};
    }""")
    page.reload()
    assert page.evaluate('s.argent===123 && s.niv===20 && s.eclats[0]===0')
    assert not erreurs, erreurs
    assert page.evaluate("""() => {
      limite=10;s=neuf();
      for(let i=0;i<10;i++){
        gagnerXp(1e12);fermer(true);chroniques.avancer(.01);
        if(!chroniques.duel||monstres.length!==1||alpha.type!==ZONES[i].chef)return false;
        gagnerXp(1e12);chroniques.avancer(5);
        const pv=alpha.pv;
        frapperMonstre(alpha,100);
        if(alpha.pv!==pv-(i%2?40:0))return false;
        chroniques.avancer(7);
        if(!alpha||s.niv!==(i+1)*10)return false;
        frapperMonstre(alpha,alpha.pv);
        chroniques.avancer(.01);
        if(s.chapitre!==i+1||alpha||chroniques.dedans||s.niv!==Math.min(100,(i+1)*10+1))return false;
      }
      return s.niv===100 && s.points===297 && !chefAttendu();
    }""")
    assert not erreurs, erreurs
    page.close()

    import hashlib
    mobile = navigateur.new_page(viewport={"width":390,"height":844},has_touch=True)
    mobile.on("pageerror", lambda e: erreurs.append(str(e)))
    jeu = b"<p>V50</p>"
    infos = dict(version=50, taille=len(jeu), sha256=hashlib.sha256(jeu).hexdigest())
    def serveur(route):
        url = route.request.url.split('?')[0]
        if url == 'https://test.invalid/':
            route.fulfill(path='mobile/index.html')
        elif url.endswith('version.json'):
            route.fulfill(json=infos, headers={'access-control-allow-origin':'*'})
        elif url.endswith('jeu.html'):
            route.fulfill(body=jeu, headers={'access-control-allow-origin':'*'})
        else:
            route.abort()
    mobile.route('**/*', serveur)
    mobile.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
    mobile.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
    mobile.goto('https://test.invalid/')
    def verifier():
        mobile.frame_locator('#cadre').get_by_text('V50').wait_for(timeout=5000)
    verifier()
    infos.update(version=51,sha256='0'*64)
    mobile.reload()
    verifier()
    mobile.add_init_script('Cache.prototype.match=async()=>{throw Error("cache indisponible")}')
    mobile.reload()
    mobile.locator('#encore').wait_for(timeout=5000)
    assert not erreurs, erreurs
