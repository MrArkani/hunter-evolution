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
    s.niv=100;fermer(true);
    function trajet(x,z,v,w,largeur,collision){
      const l=Math.hypot(v,w),a=v/l,b=w/l;
      for(const sens of [-1,1])for(const cote of [-largeur,0,largeur]){
        const o={x:x-b*cote+(sens<0?v:0),z:z+a*cote+(sens<0?w:0)};
        for(let d=0;d<l;d+=.2){
          const pas=Math.min(.2,l-d)*sens,dx=a*pas,dz=b*pas,X=o.x+dx,Z=o.z+dz;
          const g=Math.hypot(...pente(o.x,o.z));
          if(g>PENTE_GLISSE&&!surPont(o.x,o.z)&&!voiePraticable(o.x,o.z,g))throw Error("glisse "+[o.x,o.z,g]);
          if(collision)deplacer(o,dx,dz,.5);
          else{const [u,t]=brider(o,dx,dz);o.x+=u;o.z+=t}
          if(Math.hypot(o.x-X,o.z-Z)>.001)throw Error("blocage "+[X,Z,g]);
        }
      }
    }
    for(const p of PONTS)trajet(p.x,p.z-13,0,26,1.5,true);
    for(const t of TRONCONS)trajet(...t.slice(0,4),1.4,false);
    for(const i of [1,2,6,7,10,11])trajet(...TRONCONS[i].slice(0,4),1.4,true);
    for(const m of MESAS)trajet(m.x,m.z,m.cx*(m.r+m.L+3),m.cz*(m.r+m.L+3),1.2,false);
    return [PONTS.length,TRONCONS.length,MESAS.length];
  }"""))
  assert not erreurs, erreurs
 b.close()
