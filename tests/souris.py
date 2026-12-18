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
  page.evaluate('()=>{s.arrive=1;fermer(true);ignorerSouris=0}')
  def verrouille(ok):
    page.wait_for_function('document.pointerLockElement===toile&&verrou' if ok else '!document.pointerLockElement&&!verrou',polling=50,timeout=4000)
  def gauche():
    return page.evaluate("""()=>{
      const y=J.yaw;ignorerSouris=0;
      for(let i=0;i<100;i++)toile.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:-70,bubbles:true}));
      return J.yaw!==y;
    }""")
  assert not gauche()
  page.mouse.click(640,360)
  verrouille(True)
  assert gauche() and not page.evaluate('feu')
  print("capture OK",flush=True)
  page.keyboard.press("p")
  verrouille(False)
  assert not gauche()
  page.locator('[data-a="fermer"]').first.click(timeout=4000)
  verrouille(True)
  page.evaluate("window.dispatchEvent(new Event('blur'))")
  verrouille(False)
  assert page.evaluate('enPause')
  page.locator('[data-a="fermer"]').first.click(timeout=4000)
  verrouille(True)
  page.evaluate("document.exitPointerLock()")
  page.wait_for_function('enPause',polling=50,timeout=4000)
  assert not gauche()
  assert not erreurs, erreurs
  page.locator('[data-a="fermer"]').first.click(timeout=4000)
  verrouille(True)
  page.evaluate("""() => {
    const id=Object.keys(ALLIES)[0];
    jouerInvocation(0,[{id,rang:ALLIES[id].rang,note:""}]);
    finInvocation();
  }""")
  verrouille(False)
  page.get_by_role("button",name="Reprendre la partie").click(timeout=4000)
  verrouille(True)
  assert page.evaluate('!invocation&&!enPause&&!feu')
  assert gauche() and not erreurs, erreurs
  print("pause, invocation et reprise OK")
 b.close()
