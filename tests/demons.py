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
  print(page.evaluate("cites.map(c=>[c.nom,c.x,c.z])"))
  assert page.evaluate('cites.length===18')
  page.evaluate("""()=>{
    s=neuf();s.niv=60;s.arrive=1;fermer(true);R.troisieme=false;
    window.visite=(c,z)=>{
      Object.assign(J,{x:c.x,z:c.z+z,y:c.y,yaw:Math.PI,pitch:0});
      royaumes.maj(.02);karhun.maj(.02);
    };
    const c=cites[9];visite(c,-39);
    for(let i=0;i<22;i++)majMonde(J.x,J.z);
    avancerMeteo(.02);dessiner(.02);
    rendu.setPixelRatio(1);rendu.setSize(1280,720,false);
    const v=new THREE.PerspectiveCamera(51,16/9,.1,220);
    v.position.set(c.x,c.y+2.2,c.z-25);v.lookAt(c.x,c.y+2.5,c.z-41);
    rendu.render(scene,v);window.photo=rendu.domElement.toDataURL("image/jpeg",.95)
  }""")
  open('/tmp/cour-demons.jpg','wb').write(base64.b64decode(page.evaluate("photo").split(',')[1]))
  assert page.evaluate('royaumes.agir()&&royaumes.cinema(performance.now()+1600)')
  page.screenshot(path='/tmp/roi-demons.png')
  assert page.evaluate("""()=>{
    souvenirs.fin();
    for(let i=0;i<3;i++)royaumes.clic('suite');
    const c=cites[9];
    for(let j=1;j<=6;j++){
      const p=c.gens[j];J.x=c.x+p.g.position.x;J.z=c.z+p.g.position.z;
      royaumes.maj(.03);if(royaumes.proximite()?.p!==p||!royaumes.agir())return false;
      royaumes.clic('suite');
    }
    return s.cites[c.nom].actif&&c.gens.length===53
  }""")
  assert not erreurs,erreurs
  print("OK")
