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
  page.goto('https://test.invalid/',timeout=120000)
  page.evaluate("""()=>{
    window.check=(ok,name)=>{if(!ok)throw Error(name)};
    window.clic=v=>contenu.querySelector('[data-a="'+v+'"]').click();
    s=neuf();fermer(true);const l=LIEUX.herboriste;
    J.x=l.x+Math.sin(l.ry)*12;J.z=l.z+Math.cos(l.ry)*12;
    J.yaw=l.ry+Math.PI;J.pitch=.08;J.y=sol(J.x,J.z);salleDe("herboriste");dessiner(.016);dessiner(.016);
  }""")
  page.screenshot(path='/tmp/facade'+str(w)+'.png')
  page.evaluate("""()=>{
    const l=LIEUX.herboriste;
    Object.assign(J,l.porte);check(lieuProche()==="herboriste","porte");
    entrer("herboriste");const S=salles.herboriste;
    check(S.fens.length===4&&Object.keys(l.vitres).length===4,"fenêtres");
    for(const f of S.fens){
      pieds={x:f.front?f.cx:f.s*6,z:f.front?5:f.zw};
      check(fenetreProche()===f&&libreDedans(pieds.x,pieds.z),"fenêtre accessible");
      actionLieu();check(f.cible===1,"ouverture");actionLieu();check(!f.cible,"fermeture");
    }
    pieds={x:0,z:2.7};boutonsLieu();dessinerDedans(.016);
  }""")
  page.screenshot(path='/tmp/liora'+str(w)+'.png')
  page.evaluate("""()=>{
    pieds={x:0,z:-.8};actionLieu();check(presentation.pnj==="liora","présentation");clic("pres:passer");
    check(contenu.querySelector('[data-a="infuser"]').disabled,"manque");
    s.sac[9]=13;s.sac[10]=6;herboristerie();
    clic("infuser");check(s.potions===1&&s.sac[9]===11&&s.sac[10]===5,"recette");
  }""")
  page.screenshot(path='/tmp/recette'+str(w)+'.png')
  page.evaluate("""()=>{
    for(let i=0;i<6;i++)clic("infuser");
    check(s.potions===5&&s.sac[9]===3&&s.sac[10]===1,"maximum");
    check(lirePartie(localStorage.getItem(CLE)).potions===5,"sauvegarde");
    vendreSurplus(0,RESS.length);fermer(true);sortir();fermer(true);J.vie=vieMax();boireSoin();
    check(nbSoins()===5,"vie pleine");
    const P=chroniques.porte.position;J.x=P.x;J.z=P.z;chroniques.avancer(.01);chroniques.clic("entrer");fermer(true);
    check(chroniques.dedans,"crypte");J.vie=10;majSoins();
    const b=$("bPotion"),rect=b.getBoundingClientRect();
    check(b.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),"fiole accessible");
    window.boire=()=>MOBILE?$("bPotion").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})):window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyY"}));
    boire();boire();check(nbSoins()===4&&J.vie===45,"crypte soin");
    chroniques.effacer();limite=10;gagnerXp(1e8);chroniques.avancer(.01);
    check(chroniques.duel,"duel");J.vie=vieMax()-1;boire();check(nbSoins()===4,"délai");
    for(let i=0;i<242;i++){J.invu=10;maj(.05)}
    J.vie=vieMax()-1;boire();check(nbSoins()===3&&J.vie===vieMax(),"arène soin");dessiner(.016);
  }""")
  page.screenshot(path='/tmp/soin'+str(w)+'.png')
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
