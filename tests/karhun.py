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
    s=neuf();s.niv=15;s.arrive=1;fermer(true);R.troisieme=false;
    Object.assign(J,{x:KAR.x,z:KAR.z+35,y:KAR.y,yaw:Math.PI,pitch:0});
    for(let i=0;i<22;i++)majMonde(J.x,J.z);
    avancerMeteo(.02);karhun.maj(.02);dessiner(.02);
    rendu.setPixelRatio(1);rendu.setSize(1280,720,false);
    const c=new THREE.PerspectiveCamera(54,16/9,.1,260);
    window.vue=(x,y,z,tx,ty,tz)=>{c.position.set(KAR.x+x,KAR.y+y,KAR.z+z);c.lookAt(KAR.x+tx,KAR.y+ty,KAR.z+tz);ciel.position.copy(c.position);rendu.render(scene,c);return rendu.domElement.toDataURL("image/jpeg",.94)}
  }""")
  assert page.evaluate("""()=>{
    const ray=new THREE.Raycaster(new THREE.Vector3(KAR.x,KAR.y+1.5,KAR.z+45),new THREE.Vector3(0,0,-1),0,90);
    const objets=[];scene.traverseVisible(o=>{if(o.isMesh&&o.parent?.parent?.position.z===KAR.z)objets.push(o)});
    const murs=ray.intersectObjects(objets,false).filter(h=>h.object.isMesh&&h.object.visible&&h.object.castShadow);
    return !murs.some(h=>h.object.parent?.parent?.position.z===KAR.z) &&
      Array.from({length:92},(_,i)=>KAR.z+45-i).every(z=>!voisins(KAR.x,z).some(o=>Math.hypot(KAR.x-o.x,z-o.z)<o.r+.4));
  }""")
  for nom,pose in [('hauteurs','-24,13,5,5,7,-24'),('cour','0,6,-10,0,14,-45'),('porte','0,3,53,0,5,30'),('palais','1,3,-23,0,9,-45'),('salle','0,4,5,0,10,-40')]:
   open('/tmp/'+nom+'172.jpg','wb').write(base64.b64decode(page.evaluate('vue('+pose+')').split(',')[1]))
  assert page.evaluate('J.z=KAR.z-46;karhun.maj(.016);actionLieu();karhun.cinema(performance.now()+1600)')
  page.screenshot(path='/tmp/roi172.png')
  assert page.evaluate("""()=>{
    for(let i=0;i<4;i++)karhun.clic('suivant');
    if(!karhun.guide())return false;
    const avant=s.argent;
    for(const [x,z] of [[5,33],[0,-46],[0,-46]]){
      J.x=KAR.x+x;J.z=KAR.z+z;karhun.maj(.02);karhun.agir();fermer(true)
    }
    return s.kar.etape===3&&s.argent===avant+120
  }""")
  assert not erreurs,erreurs
  print('OK')
