from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--autoplay-policy=no-user-gesture-required'])
 page=b.new_page(viewport=dict(width=1000,height=600),user_agent="Electron HunterLiens")
 page.route('**/*',lambda r:r.fulfill(path='lanceur.html') if r.request.url=='https://test.invalid/' else r.abort())
 page.add_init_script('window.lanceur={suivre:f=>f({phase:"pret",version:157,progression:1,nouveautes:[]}),jouer:()=>window.lance=true}')
 page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
 page.goto('https://test.invalid/',timeout=120000)
 def titre():
  page.wait_for_function('document.querySelector("audio").currentTime>.08')
  return page.locator('#titrePiste').inner_text()
 premier=titre()
 page.locator('summary').click()
 page.screenshot(path='/tmp/playlist157.png')
 page.locator('#credit').click()
 assert page.locator('#urlArtiste').input_value()==page.locator('#credit').get_attribute('href')
 page.locator('#fermerArtiste').click()
 cycle=[premier]
 for i in range(7):
  if i%2: page.locator('#suivante').click()
  else: page.evaluate('document.querySelector("audio").currentTime=document.querySelector("audio").duration-.05')
  page.wait_for_function('(t)=>document.querySelector("#titrePiste").textContent!==t',arg=cycle[-1])
  cycle.append(titre())
 print(cycle,flush=True)
 assert len(set(cycle[:4]))==len(set(cycle[4:]))==4
 page.reload(timeout=120000)
 assert titre()!=premier
 page.locator("summary").click()
 page.get_by_text("Pas des mots",exact=True).last.click()
 assert titre()=="Pas des mots"
 page.locator("#son").click()
 assert page.evaluate('document.querySelector("audio").paused')
 page.locator("#son").click()
 page.locator("#jouer").click()
 assert page.evaluate('window.lance&&document.querySelector("audio").paused')
 print("OK")
