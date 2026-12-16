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
  page.evaluate("""async()=>{
    await identite();s.nom="Phantom";
    if(monChasseur()===SPECTRE)throw Error("pseudo seul");
    moi.code="HRFKYTF7AY";
    if(monChasseur()===SPECTRE||aDroitAuSpectre())throw Error("Phantom 0001");
    moi.code="MY4ZAYXKVS";if(aDroitAuSpectre())throw Error("0002");
    moi.code="48EENS5TGY";
    if(monChasseur()!==SPECTRE||creationInitiale())throw Error("accès");
    s=neuf();s.nom="Autre";if(monChasseur()!==SPECTRE)throw Error("nouvelle partie");
    const m=chasseur3D(monChasseur());m.tout.animerSpectre();
    const salon=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2,2,1.43,-1.43,.1,20);
    const rn=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    rn.outputEncoding=THREE.sRGBEncoding;rn.setSize(1600,1144);
    camera.position.set(0,1.46,7);camera.lookAt(0,1.18,0);
    for(const c of [-1,1]){
      const modele=c<0?m:chasseur3D(monChasseur());
      modele.tout.position.x=c*.95;modele.tout.rotation.y=c<0?.16:Math.PI+.36;salon.add(modele.tout);
      for(const r of [.69,.72]){
        const rond=new THREE.Mesh(new THREE.RingGeometry(r,r+.006,96),new THREE.MeshBasicMaterial({color:lin(0x935cca),side:THREE.DoubleSide}));
        rond.rotation.x=-Math.PI/2;rond.position.set(c*.95,-.01,0);salon.add(rond);
      }
    }
    rn.render(salon,camera);
    window.renduSpectre=rn.domElement.toDataURL();
    rn.dispose();
  }""")
  import base64
  from pathlib import Path
  Path('/tmp/modele164.png').write_bytes(base64.b64decode(page.evaluate('renduSpectre').split(',')[1]))
  page.evaluate("""()=>{
    fermer(true);R.troisieme=true;
    Object.assign(J,{x:0,z:7,h:0,y:sol(0,7),yaw:Math.PI,pitch:-.12});
    dessiner(.016);dessiner(.016);
    if(!avatarVue?.animerSpectre)throw Error("caméra");
  }""")
  page.screenshot(path='/tmp/jeu164.png')
  page.evaluate("""()=>{
    personnage();contenu.querySelector('[data-a="p:perso"]').click();
    const bascule=()=>contenu.querySelector('[data-a="spectre"]').click();
    bascule();if(monChasseur()===SPECTRE)throw Error("retirer");
    bascule();if(monChasseur()!==SPECTRE)throw Error("remettre");
  }""")
  page.screenshot(path='/tmp/profil164.png')
  assert not erreurs, erreurs
  print("Spectre OK")
 b.close()
