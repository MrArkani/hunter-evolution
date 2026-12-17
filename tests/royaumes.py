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
    window.vue=i=>{
      const c=cites[i===99?9:i];visite(c,12);
      for(let j=0;j<20;j++)majMonde(J.x,J.z);
      avancerMeteo(.02);dessiner(.02);
      rendu.setPixelRatio(1);rendu.setSize(1280,720,false);
      const cam2=new THREE.PerspectiveCamera(54,16/9,.1,260);
      cam2.position.set(c.x+1,c.y+(i===99?4:8),c.z+(i===9?63:i===99?-9:19));cam2.lookAt(c.x+(c.i===0?0:-3),c.y+(i===99?13:i===9?10:4),c.z-(c.feu?42:7));
      ciel.position.copy(cam2.position);rendu.render(scene,cam2);
      return rendu.domElement.toDataURL("image/jpeg",.94)
    }
  }""")
  for i in [9,0,2,99]:
   open('/tmp/cite%d.jpg'%i,'wb').write(base64.b64decode(page.evaluate('vue(%d)'%i).split(',')[1]))
  print(page.evaluate("""()=>{
    for(const c of cites){
      visite(c,0);visite(c,6-c.lim);
      if(!royaumes.agir())throw Error(c.nom);
      souvenirs.fin();
      for(let i=0;i<3;i++)royaumes.clic("suite");
      const m=s.cites[c.nom];if(!m.actif)throw Error('offre '+c.nom);
      m.r=8;m.k='casque';METEO.nuit=false;
      royaumes.chasse(c);if(m.n)throw Error('jour');
      METEO.nuit=true;for(let i=0;i<90;i++)royaumes.chasse(c);
      if(m.n!==90)throw Error('nuit '+c.nom);
      s.equip.casque={k:'casque',r:1,u:0};s.inv=Array(SAC_ARMURES).fill(s.equip.casque);
      royaumes.agir();fermer(true);if(m.fin)throw Error('plein');
      s.inv=[];royaumes.agir();fermer(true);royaumes.agir();fermer(true);
      if(!m.fin||s.inv.length!==1||s.inv[0].r!==8)throw Error('gain '+c.nom);
    }return 'OK';
  }"""))
  assert not erreurs,erreurs
