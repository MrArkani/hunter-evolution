from playwright.sync_api import sync_playwright


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"]
    )
    for tactile, largeur, hauteur in [(False, 1280, 720), (True, 390, 844)]:
        page = browser.new_page(viewport={"width": largeur, "height": hauteur}, has_touch=tactile)
        page.route("**/*", lambda route: route.fulfill(path="jeu.html") if
                   route.request.url == "https://test.invalid/" else route.abort())
        page.route("**/acces.json*", lambda route: route.fulfill(
            json={"ouvert": True, "zones": 10}, headers={"access-control-allow-origin": "*"}
        ))
        page.add_init_script('''
          window.requestAnimationFrame=()=>0;
          sessionStorage.setItem("hunter-sans-ouverture","1");
          localStorage.setItem("hunter-intro","1");
          window.WebSocket=class{constructor(){throw Error("Relais désactivé pendant le test")}};
        ''')
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append(str(e)))
        page.goto("https://test.invalid/", timeout=120000)
        page.wait_for_function("!barriere")
        page.evaluate('''
          s=neuf();s.niv=49;s.chapitre=4;s.argent=1000000;s.eclats[0]=1;
          onglet="invoc";boutique();
        ''')
        assert page.locator(".verrou-eclats").is_visible()
        assert page.locator('[data-a^="achat:"]:disabled').count() == 6
        assert page.evaluate('acheterEclats(0,1);s.eclats[0]===1&&s.argent===1000000')
        assert page.evaluate('''
          async()=>{
            const icones=[...contenu.querySelectorAll(".icone-eclat")];
            const positions=icones.map(o=>getComputedStyle(o).backgroundPositionX);
            const url=getComputedStyle(icones[0]).backgroundImage.slice(5,-2);
            const image=new Image();image.src=url;await image.decode();
            return positions.join()==="0%,50%,100%"&&image.naturalWidth===576;
          }
        ''')
        page.evaluate('sacEclats()')
        assert page.locator(".icone-eclat").count() == 3
        assert page.locator('[data-a="inv:0:1"]').is_enabled()

        page.evaluate('s.niv=50;boutique()')
        assert page.locator(".verrou-eclats").count() == 0
        assert page.locator('[data-a^="achat:"]:enabled').count() == 6
        assert page.evaluate('''
          [0,1,2].every((r)=>prixEclat(r)===[6000,24000,90000][r])&&
          (s.chapitre=7,prixEclat(2)===90000)
        ''')
        page.locator('[data-a="achat:2:10"]').evaluate("b=>b.click()")
        assert page.evaluate('s.eclats[2]===10&&s.argent===100000')
        assert page.locator('[data-a="achat:2:10"]').is_disabled()
        assert page.evaluate('acheterEclats(2,-1);s.eclats[2]===10&&s.argent===100000')
        assert page.evaluate("""
          INVOCATIONS_LANCEMENT.every((liste,rang)=>
            liste.length===[20,10,5][rang]&&liste.every(id=>ALLIES[id].rang===rang))&&
          CATALOGUE_INVOCATION.size===35&&
          CHANCES.every((t,r)=>Math.abs(t.reduce((a,b)=>a+b,0)-100)<1e-10&&t[2]===[.2,1,5][r])
        """)
        page.evaluate("""
          ()=>{
            const ancienne=neuf();
            delete ancienne.essenceInvocation;
            ancienne.invoc={kitsuma:4};
            s=lirePartie(JSON.stringify(ancienne));
            ongletColl="creatures";collection();
          }
        """)
        assert page.locator("#listeAllies button:disabled").count() == 35
        assert page.locator('[data-a="voir:kitsuma"]').is_visible()
        assert page.locator(".essence-invocation strong").inner_text() == "0"
        assert page.evaluate("""
          ()=>{
            s.eclats[0]=4;s.argent=1000;
            const hasard=Math.random;
            try{
              Math.random=()=>0;
              invoquer(0,3);
              const {lots}=invocation;
              return lots[0].nouveau&&lots.slice(1).every(l=>!l.nouveau&&l.id===lots[0].id)&&
                s.invoc.flambichou===1&&s.invoc.kitsuma===4&&s.essenceInvocation===2&&
                s.argent===1000&&s.eclats[0]===1&&
                lirePartie(localStorage.getItem(CLE)).essenceInvocation===2;
            }finally{Math.random=hasard}
          }
        """)
        page.evaluate("passerInvocation();dessinerInvocation(0)")
        assert page.locator("#invoResultats .carte-r", has_text="+1 essence").count() == 2
        assert page.evaluate("""
          ()=>{
            s.invoc.flambichou=5;
            const hasard=Math.random;
            try{Math.random=()=>0;invoquer(0)}finally{Math.random=hasard}
            return s.invoc.flambichou===5&&s.essenceInvocation===3&&s.argent===1000;
          }
        """)
        page.evaluate("passerInvocation();dessinerInvocation(0)")
        assert "Doublon · +1 essence d’invocation" in page.locator("#invoFiche").inner_text()
        page.evaluate("quitterInvocation();sacEclats()")
        assert page.locator(".essence-invocation strong").inner_text() == "3"
        page.evaluate("""()=>{
          window.verifierRelique=(rang,n)=>{
            const id=LISTE_ALLIES.find(id=>ALLIES[id].rang===2);
            jouerInvocation(rang,Array.from({length:n},()=>({id,rang:2,note:"",court:""})));
            invocation.t=3.2;
            dessinerInvocation(0);
            const visibles=sceneInvo.eclats.filter(o=>o.visible);
            return visibles.length===n&&visibles.every(o=>{
              const relique=o.userData.relique;
              return relique.isSprite&&relique.material.map===sceneInvo.texturesReliques[rang];
            });
          };
        }""")
        assert page.evaluate("verifierRelique(0,1)")
        page.wait_for_function("sceneInvo.texturesReliques.every(t=>t.image?.width===576)")
        assert page.evaluate("""
          invocation.t=3.95;dessinerInvocation(0);
          sceneInvo.eclats[0].userData.relique.material.map===sceneInvo.texturesReliques[0]
        """)
        assert page.evaluate("verifierRelique(1,1)")
        assert page.evaluate("""
          ()=>{
            invocation.t=4.95;dessinerInvocation(0);
            const creature=invocation.g,depart=creature.position.z;
            if(!sceneInvo.passageInvo.visible||!creature.visible||!sceneInvo.ombreAllie.visible)return false;
            invocation.t=5.85;dessinerInvocation(0);
            return creature.position.z>depart&&creature.scale.x===invocation.ech&&
              sceneInvo.jambesInvo.length===2;
          }
        """)
        page.evaluate("passerInvocation();dessinerInvocation(0)")
        assert page.locator("#invoFiche").is_visible()
        assert page.evaluate("verifierRelique(2,10)")
        assert page.evaluate("""
          invocation.t=4.8;dessinerInvocation(0);
          sceneInvo.eclats.every(o=>!o.visible)&&sceneInvo.debris.some(o=>o.visible)
        """)
        page.reload(timeout=120000)
        page.wait_for_function("!barriere")
        assert page.evaluate("s.essenceInvocation===3&&s.invoc.kitsuma===4&&s.invoc.flambichou===5")
        assert not erreurs, erreurs
        print(f"{largeur}px OK", flush=True)
        page.close()
    browser.close()
