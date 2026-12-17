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
  import base64,os,subprocess
  page.set_default_timeout(120000)
  page.evaluate("""()=>{
    s=neuf();s.niv=60;s.arrive=1;fermer(true);
    rendu.setPixelRatio(1);rendu.setSize(800,450,false);
    const v=document.createElement('canvas');v.width=800;v.height=450;
    const c=v.getContext("2d");
    window.frame=(f,t)=>{
      const texte=souvenirs.dessiner(f,t,16/9);
      c.drawImage(rendu.domElement,0,0);
      c.fillStyle="#060814";c.fillRect(0,0,800,32);c.fillRect(0,393,800,57);
      c.textAlign="center";c.font="bold 14px sans-serif";c.fillStyle=f?"#ffb265":"#92dcff";
      c.fillText(f?"VHAËRON    /    LE PACTE DES NEUF":"DURGAN    /    LA DERNIÈRE PORTE",400,22);
      c.font="19px sans-serif";c.fillStyle="#fff";c.fillText(texte,400,429,764);
      return v.toDataURL("image/jpeg",.92).split(",")[1]
    }
  }""")
  for f in [1]:
   for i in range(6):
    open('/tmp/shot%d%d.jpg'%(f,i),'wb').write(base64.b64decode(page.evaluate('frame(%d,%s)'%(f,i*5+3))))
  print('shots',erreurs,flush=True)
  for f,nom in enumerate(['Durgan','Vhaeron']):
   if not f:continue
   proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','15','-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','/workspace/shared/'+nom+'.mp4'],stdin=subprocess.PIPE)
   for i in range(450):
    proc.stdin.write(base64.b64decode(page.evaluate('frame(%d,%s)'%(f,i/15))))
    if i%75==0:print(f,i,flush=True)
   proc.stdin.close()
   assert proc.wait()==0
  assert not erreurs,erreurs
