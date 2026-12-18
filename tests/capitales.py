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
  assert page.evaluate("""()=>{
    s=neuf();s.niv=60;s.arrive=1;fermer(true);
    for(const c of [KAR,cites.find(q=>q.feu&&!q.i)]){
      Object.assign(J,{x:c.x,z:c.z+(c.feu?0:c.porte+5),y:c.y});
      royaumes.maj(.02);karhun.maj(.02);
      if(!c.feu){
        s.kar.admis=true;karhun.maj(.02);
        if(!karhun.agir())throw Error("La grande porte ne répond pas");
        for(let i=0;i<100;i++)karhun.maj(.02);
      }
      scene.updateMatrixWorld(true);
      const objets=[];
      scene.traverseVisible(o=>{if(o.isMesh&&o.parent?.parent?.position.z===c.z)objets.push(o)});
      const depart=c.feu?55:45,fin=c.feu?-39:c.roi+3;
      for(let z=depart;z>=fin;z--){
        if(Math.abs(sol(c.x,c.z+z)-c.y)>.05)throw Error(c.nom+' pente '+z);
        if(voisins(c.x,c.z+z).some(o=>Math.hypot(c.x-o.x,c.z+z-o.z)<o.r+.4))throw Error(c.nom+' obstacle '+z);
      }
      const rayon=new THREE.Raycaster(new THREE.Vector3(c.x,c.y+1.6,c.z+depart),new THREE.Vector3(0,0,-1),0,depart-fin);
      if(rayon.intersectObjects(objets,false).length)throw Error(c.nom+' mur');
      if(!c.feu){
        rayon.ray.direction.set(0,1,0);
        rayon.far=45;
        rayon.ray.origin.set(c.x,c.y+3,c.z-65);
        if(rayon.intersectObjects(objets,false).length)throw Error("Avenue couverte");
        rayon.ray.origin.set(c.x,c.y+3,c.z+c.roi+3);
        if(!rayon.intersectObjects(objets,false).length)throw Error("Salle du trône sans toit");
      }
    }
    return true;
  }""")
  assert not erreurs,erreurs
  print("OK")
