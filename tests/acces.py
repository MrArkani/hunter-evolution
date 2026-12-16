from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(True,844,390),(False,1280,720)]:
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
  page.evaluate('fermer(true);s.argent=1234')
  acces.update(ouvert=False,message='Maintenance')
  page.wait_for_function('document.getElementById("bMessage")?.textContent==="Maintenance"',polling=50,timeout=5000)
  assert page.evaluate('JSON.parse(localStorage.getItem(CLE)).argent===1234')
  acces.update(ouvert=True)
  page.evaluate('document.dispatchEvent(new Event("visibilitychange"))')
  page.wait_for_function('!barriere',polling=50)
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
