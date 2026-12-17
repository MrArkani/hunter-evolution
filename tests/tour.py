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
  import subprocess,base64
  print(page.evaluate("""()=>{
    s=neuf();s.niv=60;s.arrive=1;fermer(true);R.troisieme=false;
    let total=0;
    for(const c of [...bourgs,...cites]){
      J.x=c.x;J.z=c.z;
      villages.maj(.01);royaumes.maj(.01);
      for(const p of c.gens){
        if(!p.g||p.g.children.length<3)throw Error(c.nom);
        if(c.feu&&!p.nom)throw Error(c.nom+" démon absent");
        if(!c.feu&&!(p.bras&&p.bras.length===2))throw Error(c.nom+" bras");
        total++;
      }
    }
    return [bourgs.length,cites.length,total];
  }"""),flush=True)
  page.evaluate("""()=>{
    const sc=new THREE.Scene(),v=new THREE.PerspectiveCamera(36,16/9,.05,30);
    rendu.setPixelRatio(1);rendu.setSize(800,450,false);
    sc.add(new THREE.HemisphereLight(0xffeed9,0xc0cffa,.92));
    const key=new THREE.DirectionalLight(0xffe6c6,1.3);key.position.set(-4,6,6);sc.add(key);
    const rim=new THREE.DirectionalLight(0x9abaff,1.4);rim.position.set(1,3,-4);sc.add(rim);
    const noms=["PRAIRIES","MONTAGNES GLACÉES","TERRES DE FEU"];
    const couleurs=[0x153530,0x163252,0x3c1826];
    const groupes=noms.map((_,i)=>[0,1,2].map(j=>{
      const p=i===2?royaumes.demon(sc,1+j*2):peuples.acteur(sc,(i===1?[6,4,11]:[3,1,8])[j],i===1);
      const x=(j-1)*(i===2?2.36:1.55);
      p.g.position.set(x,0,0);
      const socle=piece(sc,gCyl,0x313242,i===2?1.09:.72,.13,i===2?1.09:.72,x,-.075,0);
      const bord=piece(sc,gCyl,0xb47b42,i===2?1.11:.74,.04,i===2?1.11:.74,x,-.13,0);
      return {p,socle,bord};
    }));
    const toile=document.createElement("canvas");toile.width=800;toile.height=450;
    const ctx=toile.getContext("2d");
    window.tour=t=>{
      const n=Math.floor(t/5),a=t%5;
      sc.background=new THREE.Color(couleurs[n]);
      groupes.forEach((g,i)=>g.forEach(({p,socle,bord},j)=>{
        socle.visible=bord.visible=p.g.visible=i===n;
        if(i!==n)return;
        p.g.rotation.y=.72*Math.sin(a*1.25)-.13*(j-1);
        if(p.nom)royaumes.souffle(p,t+j);
        else p.tete.rotation.y=Math.sin(t+j)*.12;
        p.pieds.forEach((o,k)=>o.rotation.x=(k?1:-1)*.34*Math.sin(6*t+j));
        p.bras?.forEach((o,k)=>o.rotation.x=-p.pieds[k].rotation.x);
      }));
      v.position.set(.32*Math.sin(a),n===2?1.68:1.37,(n===2?6.95:4.85)+.22*Math.cos(a*1.25));
      v.lookAt(0,n===2?1.26:1,0);rendu.render(sc,v);
      ctx.drawImage(rendu.domElement,0,0);ctx.textAlign='center';ctx.fillStyle='#ffdc96';ctx.font='bold 17px sans-serif';ctx.fillText(noms[n],400,32);
      return toile.toDataURL('image/jpeg',.94).split(',')[1];
    }
  }""")
  proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','16','-vcodec','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart','/workspace/shared/PNJ.mp4'],stdin=subprocess.PIPE)
  for i in range(240):
   data=base64.b64decode(page.evaluate('tour(%s)'%(i/16)))
   if i%80==0:open('/workspace/shared/groupe%d.jpg'%(i//80),'wb').write(data)
   proc.stdin.write(data)
  proc.stdin.close()
  assert proc.wait()==0 and not erreurs,erreurs
  print('OK')
