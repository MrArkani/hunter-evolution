from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(True,844,390),(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
  page.add_init_script('window.requestAnimationFrame=()=>0;sessionStorage.setItem("hunter-sans-ouverture","1")')
  page.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
  erreurs=[]
  page.on('pageerror',lambda e:erreurs.append(str(e)))
  page.add_init_script('localStorage.setItem("hunter-intro","1")')
  page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
  page.goto('https://test.invalid/',timeout=120000)
  assert not erreurs, erreurs
  page.evaluate("""()=>{
    window.check=(ok,name)=>{if(!ok)throw Error(name)};
    window.clic=v=>contenu.querySelector('[data-a="'+v+'"]').click();
    s=neuf();fermer(true);const l=LIEUX.outils;
    J.x=l.x+Math.sin(l.ry)*12;J.z=l.z+Math.cos(l.ry)*12;
    J.yaw=l.ry+Math.PI;J.pitch=.08;J.y=sol(J.x,J.z);salleDe("outils");dessiner(.016);dessiner(.016);
  }""")
  page.screenshot(path='/tmp/facade'+str(w)+'.png')
  page.evaluate("""()=>{
    const l=LIEUX.outils;
    Object.assign(J,l.porte);check(lieuProche()==="outils","porte");
    entrer("outils");const S=salles.outils;
    check(S.fens.length===4&&Object.keys(l.vitres).length===4,"fenêtres");
    for(const f of S.fens){
      pieds={x:f.front?f.cx:f.s*6,z:f.front?5:f.zw};
      check(fenetreProche()===f&&libreDedans(pieds.x,pieds.z),"fenêtre accessible");
      actionLieu();check(f.cible===1,"ouverture");actionLieu();check(!f.cible,"fermeture");
    }
    pieds={x:0,z:2.7};boutonsLieu();dessinerDedans(.016);
  }""")
  page.screenshot(path='/tmp/basile'+str(w)+'.png')
  page.evaluate("""()=>{
    pieds={x:0,z:-.8};s.argent=500;actionLieu();check(presentation.pnj==="basile","présentation");clic("pres:passer");
    check(document.querySelectorAll(".outilCarte").length===10,"catalogue");
  }""")
  page.screenshot(path='/tmp/outils'+str(w)+'.png')
  page.evaluate("""()=>{
    clic("achatOutil:arbre:1");check(s.argent===490&&s.outils.arbre.actif===1,"achat");
    clic("achatOutil:arbre:0");check(s.argent===490,"échange");
    clic("gamme:pierre");check(document.querySelectorAll(".outilCarte").length===10,"pioches");
    check(lirePartie(JSON.stringify(s)).outils.arbre.stock[1]===50,"sauvegarde");
    fermer(true);sortir();fermer(true);
    window.cibler=g=>{
      for(const c of (g==="arbre"?arbres:pierres)){
        if(c.attente||Math.hypot(c.x,c.z)>155)continue;
        Object.assign(J,{x:c.x,z:c.z-c.r-.72,h:0,yaw:0,pitch:-.22,nage:false});
        J.y=sol(J.x,J.z);
        if(recolteProche()?.c===c){boutonsLieu();return c}
      }
      throw Error("cible "+g);
    };
    window.appuyer=()=>MOBILE?$("bRecolte").dispatchEvent(new PointerEvent("pointerdown")):toile.dispatchEvent(new MouseEvent("mousedown"));
    window.relacher=()=>MOBILE?$("bRecolte").dispatchEvent(new PointerEvent("pointerup")):dispatchEvent(new MouseEvent("mouseup"));
    window.tours=n=>{while(n--)majRecolte(.04)};
    window.arbreTest=cibler("arbre");R.troisieme=false;appuyer();tours(11);dessiner(.016);
    check(arbreTest.coups===3&&s.outils.arbre.stock[0]===19,"impact");
  }""")
  page.screenshot(path='/tmp/coupe'+str(w)+'.png')
  page.evaluate("""()=>{
    tours(90);relacher();check(arbreTest.attente>0&&s.outils.arbre.stock[0]===16,"maintien");
    for(let i=0;i<4;i++){cibler("arbre");appuyer();tours(90);relacher()}
    check(s.outils.arbre.stock[0]===0&&s.outils.arbre.actif===1&&s.outils.arbre.stock[1]===50,"20 coups");
    R.troisieme=true;window.roc=cibler("pierre");appuyer();tours(11);dessiner(.016);
  }""")
  page.screenshot(path='/tmp/mine'+str(w)+'.png')
  page.evaluate("""()=>{
    relacher();tours(40);check(roc.coups===3&&s.outils.pierre.stock[0]===19,"relâchement");
    s.outils.pierre.stock[0]=1;appuyer();tours(80);relacher();
    check(roc.coups===2&&s.outils.pierre.actif===-1,"casse");
    appuyer();tours(50);relacher();check(roc.coups===2,"sans outil");
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
