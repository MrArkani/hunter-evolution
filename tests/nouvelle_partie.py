"""Tester la confirmation, les deux sauvegardes et le suivi après rechargement."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    for mobile in [False, True]:
        page = browser.new_page(has_touch=mobile, is_mobile=mobile,
            viewport=dict(width=844,height=390) if mobile else dict(width=1280,height=720))
        page.set_default_timeout(90000)
        errors=[]
        page.on("pageerror", lambda e: errors.append(str(e)))
        def serve(route):
            url=route.request.url.split('?')[0]
            headers={"access-control-allow-origin":"*"}
            if url=="https://test.invalid/":
                route.fulfill(path="mobile/index.html" if mobile else "jeu.html")
            elif url.endswith("acces.json"):
                route.fulfill(json={"ouvert":True,"zones":10},headers=headers)
            elif url.endswith(("jeu.html","version.json")):
                route.fulfill(path=url.split("/")[-1],headers=headers)
            else:
                route.abort()
        page.route("**/*",serve)
        page.add_init_script("""
          if(!sessionStorage.getItem('test154')){
            localStorage.setItem('hunter-intro','1');
            sessionStorage.setItem('test154','1');
          }
          sessionStorage.setItem('hunter-sans-ouverture','1');
        """)
        page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
        page.goto("https://test.invalid/")
        def game():
            if mobile:
                page.frame_locator("#cadre").locator('[data-a="jouer"]').wait_for(state="attached")
                return page.locator("#cadre").element_handle().content_frame()
            return page
        frame=game()
        code=frame.evaluate("""async()=>{
          const id=await monID();
          s.niv=10;s.argent=200;s.sac[7]=19;s.reserves=[1];s.essaiBoss=1;
          s.mission={n:2};s.arrive=1;s.personnageValide=true;
          s.quetes={act:["bois10"],fait:["pierre8"],prog:{bois10:7},vus:{},aide:true};
          chroniques.compter("chasse");s.chroniques.rang=1;
          R.vision="protan";sauverReglages();sauver();majMission();quetes.hud();
          if(!$("quete").textContent.includes("7/10"))throw Error("suivi initial");
          reglages();
          const b=contenu.querySelector('[data-a="effacer"]');b.click();
          if(s.argent!==200)throw Error("premier clic");
          const original=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,v){if(k===CLE)throw Error("quota");original.call(this,k,v)};
          try{b.click()}finally{Storage.prototype.setItem=original}
          if(s.argent!==200||JSON.parse(localStorage.getItem(CLE)).argent!==200)throw Error("quota");
          b.click();return id;
        }""")
        with page.expect_navigation(wait_until="load"):
            frame.evaluate("""()=>contenu.querySelector('[data-a="effacer"]').click()""")
        frame=game()
        frame.locator("#intro").wait_for(state="attached")
        assert frame.evaluate("""async id=>{
          finirIntro();
          if(!id||await monID()!==id||R.vision!=="protan")throw Error("identité");
          const q=s.quetes;
          if(s.niv!==1||s.argent||s.mission||s.arrive||s.personnageValide||s.essaiBoss||s.reserves||
             remplissage()||s.chroniques?.rang||q?.act.length||q?.fait.length||Object.keys(q?.prog||{}).length)
             throw Error("progression");
          if(!$("quete").hidden||$("quete").textContent||!$("mission").hidden||quetes.cibles.length)throw Error("suivi");
          if(JSON.parse(localStorage.getItem(CLE+".precedente"))?.argent)throw Error("secours");
          return true;
        }""",code)
        assert not errors, errors
        print("Mobile" if mobile else "PC","OK",flush=True)
        page.close()
    browser.close()
