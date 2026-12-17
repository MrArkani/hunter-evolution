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
  import base64,subprocess,math,time,os
  page.set_default_timeout(120000)
  d,plans=page.evaluate("""()=>{
    s=neuf();s.niv=60;s.arrive=1;fermer(true);
    rendu.setPixelRatio(1);rendu.setSize(640,360,false);
    const v=document.createElement('canvas');v.width=960;v.height=540;
    const c=v.getContext("2d",{willReadFrequently:true});
    window.vue=t=>{
      const texte=heritage.dessiner(t,16/9);
      c.drawImage(rendu.domElement,0,0,960,540);
      const grad=c.createLinearGradient(0,400,0,540);
      grad.addColorStop(0,'rgba(3,8,18,0)');grad.addColorStop(1,'#030812');
      c.fillStyle=grad;c.fillRect(0,400,960,140);
      c.fillStyle="#060814";c.fillRect(0,0,960,32);c.fillRect(0,520,960,20);
      c.textAlign="center";c.font="bold 14px sans-serif";c.fillStyle="#eac383";
      c.fillText("H U N T E R   E V O L U T I O N     /     K A R H Û N",480,22);
      const titre=t<3.818||t>=140.381;
      c.font=titre?"bold 32px Georgia, serif":"23px sans-serif";
      c.fillStyle=titre?"#ffe09c":"#fff";c.shadowColor="#000";c.shadowBlur=6;
      const lignes=[""];
      for(const mot of texte.split(" ")){
        if(c.measureText(lignes.at(-1)+mot).width>845)lignes.push("");
        lignes[lignes.length-1]+=mot+" ";
      }
      lignes.forEach((s,i)=>c.fillText(s.trim(),480,492-(lignes.length-1-i)*31));
      c.shadowBlur=0;
      return v.toDataURL("image/jpeg",.92).split(",")[1];
    };
    return [heritage.piste.duree,heritage.piste.plans];
  }""")
  def frame(t):
   return base64.b64decode(page.evaluate('vue(%f)'%t))
  for i,(t,_) in enumerate(plans):
   open('/tmp/h%02d.jpg'%i,'wb').write(frame(t+1.5))
  print('plans',d,erreurs,flush=True)
  assert not erreurs,erreurs
  fps=12
  for i in range(math.ceil(d*fps)):
   dest='/tmp/heritage173/%05d.jpg'%i
   if not os.path.exists(dest):
    data=frame(i/fps)
    open(dest,'wb').write(data)
   if i%100==0:print(i,time.time(),flush=True)
  assert not erreurs,erreurs
  subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(fps),'-i','/tmp/heritage173/%05d.jpg','-i','source/voix/heritage.mp3','-c:a','aac','-b:a','128k','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','-shortest','/workspace/shared/Eveil-des-Nains.mp4'],check=True)
