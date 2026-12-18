from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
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
    s=neuf();s.niv=15;R.voix=true;R.general=1;muet=false;window.voixTest=[];const AudioNatif=window.Audio;window.Audio=class extends AudioNatif{constructor(src){super(src);if(src?.startsWith("data:audio/mpeg"))voixTest.push(this)}};s.arrive=1;fermer(true);R.troisieme=false;
    Object.assign(J,{x:KAR.x,z:KAR.z+35,y:KAR.y,yaw:Math.PI,pitch:0});
    for(let i=0;i<22;i++)majMonde(J.x,J.z);
    avancerMeteo(.02);karhun.maj(.02);dessiner(.02);
    rendu.setPixelRatio(1);rendu.setSize(1280,720,false);
    const c=new THREE.PerspectiveCamera(54,16/9,.1,260);
    window.vue=(x,y,z,tx,ty,tz)=>{c.position.set(KAR.x+x,KAR.y+y,KAR.z+z);c.lookAt(KAR.x+tx,KAR.y+ty,KAR.z+tz);ciel.position.copy(c.position);const masque=arsenal.visible;arsenal.visible=false;rendu.render(scene,c);arsenal.visible=masque;return rendu.domElement.toDataURL("image/jpeg",.94)}
  }""")
  assert page.evaluate("""()=>{
    const poser=(x,z)=>Object.assign(J,{x:KAR.x+x,z:KAR.z+z});
    const porte=KAR.porte;
    const verrouille=()=>{
      poser(0,porte+5);
      deplacer(J,0,-12,.5);
      return J.z===KAR.z+porte+5;
    };
    if(!verrouille())return false;
    karhun.maj(.02);
    if(!karhun.proximite()?.porte||!karhun.agir())return false;
    for(let i=0;i<100;i++)karhun.maj(.02);
    deplacer(J,0,-12,.5);
    if(J.z>=KAR.z+porte)return false;
    deplacer(J,0,-213,.5);
    if(Math.hypot(J.x,J.z)<=RAYON||Math.abs(sol(J.x,J.z)-KAR.y)>.01)return false;
    for(const [a,b,c,d] of [
      [KAR.demi-9,-145,KAR.demi+9,-145],[-KAR.demi+9,-145,-KAR.demi-9,-145],
      [80,KAR.nord+8,80,KAR.nord-8],[64,porte+9,64,porte-9],
    ]){
      if(karhun.trajetLibre(KAR.x+a,KAR.z+b,KAR.x+c,KAR.z+d,.5,true))return false;
    }
    poser(28,-44);deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-53||!karhun.coucherSousToit(J.x,J.z))return false;
    deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-53)return false;
    poser(132,-44);deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-44)return false;
    poser(0,-195);deplacer(J,0,KAR.roi+197,.5);
    if(J.z!==KAR.z+KAR.roi+2)return false;
    ouvrirCarte();
    if(atlas.vue!=="karhun"||!contenu.querySelector('[data-a="cm:karhun"]'))return false;
    fermer(true);
    poser(0,porte-5);karhun.maj(.02);
    if(!karhun.agir())return false;
    for(let i=0;i<100;i++)karhun.maj(.02);
    return verrouille();
  }""")
  for nom,pose in [('Entree','0,3.8,73,0,15,20'),
                   ('Karhun','0,10,9,0,12,-121'),
                   ('Maison','28,2.1,-48,28,2,-56'),
                   ('Palais','0,4,-177,0,17,-229'),
                   ('Roi','0,2.2,-243,0,2.5,-248')]:
   open('/workspace/shared/'+nom+'-Karhun.jpg','wb').write(base64.b64decode(page.evaluate('vue('+pose+')').split(',')[1]))
  assert page.evaluate('J.z=KAR.z+KAR.roi+2;karhun.maj(.016);actionLieu();souvenirs.cinema(performance.now()+1600)')
  page.wait_for_function('voixTest.length&&voixTest.at(-1).currentTime>0.1',polling=80,timeout=30000)
  assert page.evaluate('voixTest.at(-1).duration>144')
  assert page.evaluate('voixTest.at(-1).currentTime=72;true')
  page.wait_for_function('!voixTest.at(-1).seeking',polling=50)
  page.evaluate('souvenirs.cinema(performance.now())')
  page.screenshot(path='/workspace/shared/Recit-Karhun.png')
  assert page.evaluate("""()=>{
    contenu.querySelector('[data-a="souvenir"]').click();
    if(!voixTest.at(-1).paused)return false;
    contenu.querySelector('[data-a="revoir:glace"]').click();
    if(voixTest.length<2)return false;
    souvenirs.fin();
    for(let i=0;i<4;i++)karhun.clic('suivant');
    if(!karhun.guide())return false;
    const avant=s.argent;
    for(const [x,z] of [[5,33],[0,KAR.roi+2],[0,KAR.roi+2]]){
      J.x=KAR.x+x;J.z=KAR.z+z;karhun.maj(.02);karhun.agir();fermer(true)
    }
    return s.kar.etape===3&&s.argent===avant+120
  }""")
  assert not erreurs,erreurs
  print('OK')
