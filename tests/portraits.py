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
  import base64
  page.evaluate("""()=>{
    s=neuf();R.voix=false;s.niv=60;s.arrive=1;fermer(true);
    rendu.setPixelRatio(1);rendu.setSize(1000,660,false);
    window.portrait=(i)=>{
      const c=[bourgs[0],cites[0],cites[10],KAR,cites[9]][i];
      Object.assign(J,{x:c.x,z:c.z+(i===3?-46:i===4?-39:0),y:c.y,yaw:Math.PI,pitch:0});
      for(let j=0;j<20;j++)majMonde(J.x,J.z);
      avancerMeteo(.02);villages.maj(.02);royaumes.maj(.02);karhun.maj(.02);dessiner(.02);
      const v=new THREE.PerspectiveCamera(43,1000/660,.04,180);
      if(i<3){
        const p=c.gens[i===2?1:0].g,a=p.rotation.y,d=i===2?4.35:4;
        const pos=p.getWorldPosition(new THREE.Vector3());
        v.position.set(pos.x+Math.sin(a)*d,pos.y+1.54,pos.z+Math.cos(a)*d);
        v.lookAt(pos.x,pos.y+(i===2?1.42:1.22),pos.z);
      }else{
        const feu=i===4;
        v.position.set(c.x+.3,c.y+(feu?2.91:1.56),c.z+(feu?-32.5:-43.3));
        v.lookAt(c.x,c.y+(feu?2.85:1.42),c.z+(feu?-41:-48));
      }
      const avant=arsenal.visible;arsenal.visible=false;
      try{rendu.render(scene,v)}finally{arsenal.visible=avant}
      const image=rendu.domElement.toDataURL("image/jpeg",.96).split(",")[1];
      if(i>=3){
        if(!actionLieu()||!souvenirs.cinema(performance.now()+2000))throw Error('film '+i);
        if(souvenirs.cinema(performance.now()+151000))throw Error('durée');
        contenu.querySelector('[data-a^="revoir"]').click();
        if(!souvenirs.cinema(performance.now()+1000))throw Error('revoir');
        contenu.querySelector('[data-a="souvenir"]').click();
        if(souvenirs.cinema(performance.now()+1000))throw Error('passer');
        fermer(true)
      }
      return image;
    }
  }""")
  for i,name in enumerate(['herbe','glace','feu','durgan','vhaeron']):
   data=page.evaluate('portrait(%d)'%i)
   open('/workspace/shared/'+name+'173.jpg','wb').write(base64.b64decode(data))
   print(name,flush=True)
  assert not erreurs,erreurs
