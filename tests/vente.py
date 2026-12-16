from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(True,844,390),(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
  page.add_init_script('window.requestAnimationFrame=()=>0;sessionStorage.setItem("hunter-sans-ouverture","1")')
  page.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
  erreurs=[]
  page.on('pageerror',lambda e:erreurs.append(str(e)))
  page.add_init_script('localStorage.setItem("hunter-intro","1")')
  page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
  page.goto('https://test.invalid/',timeout=120000)
  page.evaluate("""()=>{
    s=neuf();s.sac[2]=10;s.reserves=[0,0,10];onglet="vendre";boutique()
  }""")
  garder=page.locator('[data-index="2"] [data-quantite="garde"]')
  vente=page.locator('[data-index="2"] [data-quantite="vente"]')
  prix=page.locator('[data-a="v:2"]')
  assert prix.is_disabled()
  garder.fill("4")
  assert vente.input_value()=="6" and prix.is_enabled()
  assert page.locator('[data-a="tout"]').is_enabled()
  prix.evaluate("b=>b.click()")
  assert page.evaluate('s.sac[2]===4&&s.argent===6*prixRess(2)')
  page.evaluate('s=neuf();s.sac.fill(10);onglet="vendre";boutique()')
  vente.fill("3")
  assert garder.input_value()=="7"
  page.screenshot(path='/tmp/vente155-'+str(w)+'.png')
  page.evaluate('boutiqueTroc()')
  assert page.locator('.iconeRess').count()==13
  vente.fill("11")
  assert page.locator('[data-a="tvtout"]').is_disabled()
  vente.fill("1")
  page.evaluate('contenu.querySelector(\'[data-a="tvtout"]\').click()')
  assert page.evaluate('s.sac[2]===9&&remplissage()===9')
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
