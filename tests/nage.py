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
  assert not erreurs, erreurs
  page.evaluate("""()=>{
    s=neuf();s.niv=8;fermer(true);s.quetes={act:["nage300","nage60"],fait:[],vus:{},prog:{nage300:298,nage60:58},aide:false};
    Object.assign(J,{x:LAC.x,z:LAC.z,y:EAU-1.3,yaw:0,pitch:-.16,h:0,vh:0});
    window.verifNage=(n)=>{if(Math.abs(s.quetes.prog.nage300-n)>1e-6||Math.abs(s.quetes.prog.nage60-(n-240))>1e-6)throw Error(JSON.stringify([J.x,J.z,J.nage,s.quetes.prog,n]))};
    window.avancerNage=v=>{if(MOBILE)stickY=-v;else touches.KeyW=!!v};
    window.pasNage=n=>{for(let i=0;i<n;i++){J.invu=2;maj(.05)}};
    pasNage(30);if(!J.nage)throw Error("hors de l’eau");verifNage(298);
    J.yaw+=.2;pasNage(10);verifNage(298);
    avancerNage(1);const ancien=deplacer;
    try{deplacer=(o,...args)=>{if(o!==J)ancien(o,...args)};pasNage(10);verifNage(298)}finally{deplacer=ancien}
    pasNage(10);verifNage(298.5);
    avancerNage(0);pasNage(25);verifNage(298.5);
    R.troisieme=true;dessiner(.016);
  }""")
  page.screenshot(path='/tmp/flotte'+str(w)+'.png')
  page.evaluate("""()=>{
    avancerNage(1);pasNage(17);verifNage(299.35);dessiner(.016);
    if(!nageur.m.tout.visible||arsenal.visible)throw Error("nageur");
  }""")
  page.screenshot(path='/tmp/nage'+str(w)+'.png')
  page.evaluate("""()=>{
    R.troisieme=false;pasNage(8);dessiner(.016);verifNage(299.75);
    if(nageur.m.tout.visible||!nageur.g.visible)throw Error("première personne");
  }""")
  page.screenshot(path='/tmp/brasse'+str(w)+'.png')
  page.evaluate("""()=>{
    avancerNage(0);pasNage(20);verifNage(299.75);
    avancerNage(1);pasNage(8);verifNage(300);
    avancerNage(0);J.x=0;J.z=7;pasNage(1);dessiner(.016);
    if(nageur.g.visible)throw Error("sortie");
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
