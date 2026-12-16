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
    s=neuf();s.niv=8;fermer(true);s.quetes={act:["nage300","nage60"],fait:[],vus:{},prog:{nage300:298,nage60:58},aide:false};
    Object.assign(J,{x:LAC.x,z:LAC.z,y:EAU-1.3,yaw:0,pitch:-.16,h:0,vh:0});
    window.verifNage=(n)=>{if(Math.abs(s.quetes.prog.nage300-n)>1e-6||Math.abs(s.quetes.prog.nage60-(n-240))>1e-6)throw Error(JSON.stringify([J.x,J.z,J.nage,s.quetes.prog,n]))};
    window.avancerNage=v=>{if(MOBILE)stickY=-v;else touches.KeyW=!!v};
    window.pasNage=n=>{for(let i=0;i<n;i++){J.invu=2;maj(.05)}};
    pasNage(30);if(!J.nage)throw Error("hors de l’eau");verifNage(298);
    J.yaw+=.2;pasNage(10);verifNage(298);
    window.lateral=v=>{
      if(MOBILE)stickX=v;
      else{touches.KeyA=v<0;touches.KeyD=v>0}
    };
    for(let i=0;i<8;i++){lateral(-1);pasNage(6);lateral(1);pasNage(6)}
    lateral(0);verifNage(298);
    if(MOBILE){
      stickY=-.12;lateral(.95);pasNage(6);lateral(-.95);pasNage(6);
      stickY=0;lateral(0);verifNage(298);
    }
    avancerNage(1);infliger("brulure");pasNage(5);verifNage(298);guerir();
    const ancien=deplacer;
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
    lateral(-1);pasNage(8);lateral(1);pasNage(8);verifNage(299.75);
    J.yaw+=Math.PI;avancerNage(1);pasNage(4);verifNage(299.95);
    lateral(0);pasNage(4);verifNage(300);
    avancerNage(0);J.x=0;J.z=7;pasNage(1);dessiner(.016);
    if(nageur.g.visible)throw Error("sortie");
    s.niv=25;s.chapitre=2;s.ici=0;s.quetes.prog={nage300:298,nage60:58};
    let point=false;
    for(let z=300;z<650&&!point;z+=2)for(let x=-300;x<300;x+=2){
      if([0,1,2,3,4,5,6].every(k=>profond(x,z+k)&&!surPont(x,z+k))){
        Object.assign(J,{x,z,yaw:0,h:0,vh:0,y:EAU-1.3,vie:vieMax()});point=true;break;
      }
    }
    if(!point)throw Error("zone de lave introuvable");
    avancerNage(1);pasNage(20);verifNage(298);
    if(!J.lave||Math.abs(J.vie/vieMax()-.8)>.0001)throw Error("lave "+J.vie+"/"+vieMax());
    J.x=0;J.z=7;avancerNage(0);pasNage(1);if(J.lave)throw Error("hors lave");
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
