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
  print(page.evaluate("""()=>{
    s=neuf();s.arrive=1;fermer(true);R.troisieme=false;
    const go=v=>{
      Object.assign(J,{x:v.x,z:v.z+v.r-7,y:v.y,yaw:Math.PI,pitch:0});
      villages.maj(.02);boutonsLieu();
    };
    window.visite=go;
    for(const v of bourgs){
      go(v);
      if(v.maisons.length<25)throw Error(v.nom+" trop petit");
      function traverser(x,z,a,d){
        const o={x:x+v.x,z:z+v.z};
        for(let t=0;t<d;t+=.1)deplacer(o,.1*Math.sin(a),.1*Math.cos(a),.5);
        if(Math.hypot(o.x-x-v.x-d*Math.sin(a),o.z-z-v.z-d*Math.cos(a))>.18)
          throw Error("passage "+[v.nom,x,z]);
      }
      for(const [x,z,a] of v.maisons.slice(0,20))traverser(x,z,a,3.8);
      for(const z of [-10,0,10]){
        const u=20*v.signe-3,a=v.rotation;
        traverser(u*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-u*Math.sin(a),a+Math.PI/2,6);
      }
      J.x=v.x+v.r+4;J.z=v.z;
      const origine=v.gens.map(p=>p.route.pas);
      for(let t=0;t<450;t++){
        villages.maj(.1);
        for(const p of v.gens){
          const {x,z}=p.g.position;
          if(voisins(x,z).some(b=>Math.hypot(x-b.x,z-b.z)<b.r+.28))throw Error("collision "+[v.nom,p.nom,x-v.x,z-v.z]);
          if(t===449&&p.route.pas-origine[p.j]<50)throw Error("immobile "+p.nom);
        }
      }
      for(let i=0;i<64;i++){
        const a=i*Math.PI/32,x=v.x+v.r*Math.sin(a),z=v.z+v.r*Math.cos(a);
        if(regionDe(x,z)!==0||Math.abs(sol(x,z)-v.y)>.05)throw Error(v.nom+" terrain "+[x,z,sol(x,z),v.y]);
      }
    }
    return [Object.keys(s.hameaux.vus).length,villages.gens.length,villages.catalogue.length];
  }"""),flush=True)
  page.evaluate("""()=>{
    const v=bourgs[3];visite(v);
    for(let i=0;i<12;i++)majMonde(J.x,J.z);
    avancerMeteo(.02);dessiner(.02);
    const c=new THREE.PerspectiveCamera(54,16/9,.1,300);
    c.position.set(v.x+15,v.y+37,v.z+41);c.lookAt(v.x,v.y+1,v.z);
    window.capture=()=>rendu.domElement.toDataURL("image/jpeg",.92);
    rendu.render(scene,c);window.imageVillage=capture();
  }""")
  import base64
  def image(n,expr):
    open('/tmp/'+n+'170.jpg','wb').write(base64.b64decode(page.evaluate(expr).split(',')[1]))
  image("village","imageVillage")
  page.evaluate("""()=>{
    const p=bourgs[3].gens[0];
    const c=new THREE.PerspectiveCamera(54,16/9,.1,220);
    c.position.set(p.g.position.x+1,p.v.y+1.9,p.g.position.z-4.9);c.lookAt(p.g.position.x,p.v.y+1.55,p.g.position.z);
    rendu.render(scene,c);window.apercu=capture();
    J.x=p.g.position.x;J.z=p.g.position.z+.05;villages.maj(.02);
    if(!actionLieu())throw Error("interaction");
    villages.cinema(performance.now()+1300);
  }""")
  page.evaluate("()=>document.getAnimations().filter(a=>a.animationName==='paraitre').forEach(a=>a.finish())")
  page.wait_for_timeout(450)
  image("info","apercu")
  page.screenshot(path='/tmp/bulle170.png')
  page.set_viewport_size(dict(width=844,height=390))
  page.evaluate("()=>{taille();villages.cinema(performance.now()+1800)}")
  page.wait_for_timeout(450)
  page.screenshot(path="/tmp/mobile170.png")
  print(page.evaluate("""()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const clic=a=>{const b=contenu.querySelector('[data-a="bourg:'+a+'"]');check(b,a);b.click()};
    fermer(true);
    function parlerA(p){
      visite(p.v);J.x=p.g.position.x;J.z=p.g.position.z+.15;
      villages.maj(.01);boutonsLieu();
      check(!$("bEntrer").hidden,"bouton");$("bEntrer").click();
      check(!voixActive&&contenu.className==="bulleVillage"&&contenu.textContent.includes(p.nom),"silence "+p.nom+" "+contenu.textContent.slice(0,100));
    }
    const donneurs=villages.gens.filter(p=>p.donneur);
    for(const p of donneurs){
      parlerA(p);const id=p.id,index=s.hameaux.missions[id].index;fermer(true);
      s=lirePartie(JSON.stringify(s));parlerA(p);
      const m=s.hameaux.missions[id],c=villages.catalogue[index];
      check(m.index===index,"tirage");clic("accepter:"+id);
      check(m.phase==="active"&&villages.journal().includes(c.titre),"journal");
      if(c.type==="sac")s.sac[c.i]=c.q;
      if(c.type==="perdu"){
        J.x=m.x;J.z=m.z;villages.maj(.02);check(villages.agir()&&m.n,"objet");
      }
      if(c.type==="livraison"){parlerA(villages.gens[m.dest]);clic("livrer:"+id);fermer(true)}
      if(c.type==="chasse"){
        METEO.nuit=false;if(c.nuit){villages.chasse();check(!m.n,"nuit")}
        METEO.nuit=true;for(let i=0;i<c.q;i++)villages.chasse();
      }
      parlerA(p);clic("fin:"+id);const or=s.argent;
      villages.clic("fin",id);check(m.phase==="fin"&&or===s.argent&&!p.info.visible,"fin");
      fermer(true);
    }
    check(new Set(Object.values(s.hameaux.missions).map(m=>m.index)).size===48,"unicité");
    s=neuf();check(!reperes().some(r=>r.f==="village"),"nouvelle partie");
    return "48 quêtes OK";
  }"""),flush=True)
  assert not erreurs, erreurs
 b.close()
