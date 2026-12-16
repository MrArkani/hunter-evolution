from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
 page=b.new_page()
 erreurs=[]
 page.on('pageerror',lambda e:erreurs.append(str(e)))
 page.add_init_script('''window.requestAnimationFrame=()=>0;
 window.lanceur={suivre:f=>f({phase:"pret",progression:1,nouveautes:[]}),jouer:()=>window.lance=true};
 sessionStorage.setItem("hunter-sans-ouverture","1");localStorage.setItem("hunter-intro","1")''')
 page.route('https://**',lambda r:r.abort())
 for fichier in ['lanceur.html','jeu.html']:
  page.route('https://test.invalid/'+fichier,lambda r:r.fulfill(path=r.request.url.split('/')[-1].split('#')[0]))
 page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
 page.goto('https://test.invalid/lanceur.html',timeout=120000)
 page.wait_for_function('document.querySelector("audio").currentTime>.15',polling=100,timeout=10000)
 page.evaluate('document.querySelector("#son").click()')
 assert page.evaluate('document.querySelector("audio").paused')
 page.reload(timeout=120000)
 assert page.evaluate('document.querySelector("audio").paused')
 page.evaluate('document.querySelector("#son").click()')
 page.wait_for_function('document.querySelector("audio").currentTime>.1',polling=100,timeout=10000)
 page.evaluate('document.querySelector("#jouer").click()')
 assert page.evaluate('window.lance&&document.querySelector("audio").paused')
 print('Mode-Avion OK',erreurs,flush=True)
 page.goto('https://test.invalid/jeu.html',timeout=120000)
 page.evaluate('ongletR="son";reglages()')
 page.evaluate('document.querySelector("[data-a=musiqueSuivante]").click()')
 assert page.evaluate('document.querySelector("#titreMusique").textContent===partitions[pisteSon][0]')
 print(page.evaluate('''()=>{
 fileSon=[];musiqueSuivante();const ordre=[pisteSon];
 for(let i=1;i<40;i++){musiqueSuivante();ordre.push(pisteSon)}
 if(new Set(ordre.slice(0,20)).size!==20||new Set(ordre.slice(20)).size!==20||ordre[19]===ordre[20])throw Error(ordre);
 return ordre
 }'''))
 print(erreurs)
 assert not erreurs
