"""Tester les coordonnées physiques en orientation verrouillée, sans changer iOS."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.add_init_script('try{localStorage.setItem("hunter-intro","1")}catch(e){}')
    erreurs=[]
    page.on("pageerror",lambda e: erreurs.append(str(e)))
    # Simuler un navigateur sans rotation ni plein écran natifs. Figer les combats.
    page.add_init_script("""Object.defineProperty(document,'fullscreenEnabled',{value:false});
        if(screen.orientation)screen.orientation.lock=()=>Promise.reject(Error("orientation verrouillée"));
        if(window!==top)window.requestAnimationFrame=()=>0""")
    def serveur(route):
        url=route.request.url.split('?')[0]
        if url=='https://test.invalid/':
            route.fulfill(path='mobile/index.html')
        elif url.endswith('version.json'):
            route.fulfill(json=json.loads(Path('version.json').read_text()),headers={'access-control-allow-origin':'*'})
        elif url.endswith('jeu.html'):
            route.fulfill(path='jeu.html',headers={'access-control-allow-origin':'*'})
        else:
            route.abort()
    page.route('**/*',serveur)
    page.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
    page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
    page.goto('https://test.invalid/')
    page.frame_locator('#cadre').locator('[data-a="jouer"]').wait_for(state="attached",timeout=60000)
    f=page.frames[1]
    def dimensions(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(600)
        geom=f.evaluate("""[innerWidth,innerHeight,cam.aspect,getComputedStyle($('tourne')).display]""")
        print(w,h,geom,flush=True)
        assert geom[:2]==[max(w,h),min(w,h)] and abs(geom[2]-max(w,h)/min(w,h))<.001 and geom[3]=='none'
    dimensions(390,844)
    page.evaluate("""document.querySelector('#marges').style.padding='47px 0 34px 0';dispatchEvent(new Event('resize'))""")
    page.wait_for_timeout(500)
    f.evaluate("s.argent=456;sauver()")
    f.locator('[data-a="jouer"]').tap()
    page.wait_for_timeout(400)
    clavier=f.locator("#clavierHunter")
    assert clavier.is_visible() and f.evaluate("$('champNom').readOnly && document.activeElement!==$('champNom')")
    def touche(t):
        clavier.get_by_role('button',name=t,exact=True).tap(timeout=4000)
    for t in ["H","u","n","t","e","r","123","1","⌫","2"]:
        touche(t)
    assert clavier.locator("output").text_content()=="Hunter2"
    palette=clavier.locator('[data-action="couleur"]')
    tons=set()
    for _ in range(8):
        tons.add(clavier.evaluate("el=>getComputedStyle(el).backgroundImage"))
        palette.tap()
    assert len(tons)==8 and "Forêt" in palette.text_content()
    palette.tap()
    assert clavier.locator("output").text_content()=="Hunter2"
    assert page.evaluate("localStorage.getItem('hunter-clavier-theme')")=="Rubis"
    touche("Valider")
    # nouveau joueur : la scène de la voiture démarre, on la passe
    f.locator('#intro [data-i="fin"]').tap()
    page.wait_for_timeout(350)  # délai de reprise de la caméra après fermeture du panneau
    assert f.evaluate("!enPause && s.nom==='Hunter2' && JSON.parse(localStorage.getItem(CLE)).nom===s.nom")
    assert f.evaluate("""$('stick').getBoundingClientRect().left>=47 && $('feu').getBoundingClientRect().right<=810""")
    cdp=page.context.new_cdp_session(page)
    def toucher(t,points):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[dict(x=390-y,y=x,id=i+1) for i,(x,y) in enumerate(points)]))
    x,y=f.evaluate("""()=>{const r=$('stick').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}""")
    yaw=f.evaluate('J.yaw')
    toucher('Start',[(x,y)])
    toucher('Move',[(x,y-40)])
    assert f.evaluate('stickY<-.6 && Math.abs(stickX)<.2')
    toucher('Start',[(x,y-40),(400,165)])
    toucher('Move',[(x,y-40),(440,165)])
    page.wait_for_timeout(250)
    assert f.evaluate('J.yaw')<yaw and f.evaluate('stickY<-.6')
    pitch=f.evaluate("J.pitch")
    toucher("Move",[(x,y-40),(440,195)])
    page.wait_for_timeout(250)
    assert f.evaluate("J.pitch")<pitch and f.evaluate("stickY<-.6")
    toucher('End',[])
    assert f.evaluate('stickY===0')
    x,y=f.evaluate("""()=>{const r=$("feu").getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}""")
    toucher("Start",[(x,y)])
    assert f.evaluate("feu")
    toucher("End",[])
    assert not f.evaluate("feu")
    f.locator('#bPause').tap()
    assert f.evaluate('enPause')
    f.evaluate("s.vus={gaspard:1};parler('gaspard')")
    f.locator("#champDial").tap()
    assert clavier.is_visible()
    assert "Rubis" in palette.text_content()
    touche("a")
    touche("Retour")
    assert f.locator("#champDial").input_value()==""
    f.locator("#champDial").tap()
    touche("123")
    touche("é")
    touche("Envoyer")
    assert f.evaluate("fils.gaspard.at(-1).q==='é'")
    page.evaluate("document.querySelector('#marges').style.padding='0'")
    for w,h in [(844,390),(320,568),(375,667),(390,844)]:
        dimensions(w,h)
        f.locator("#champDial").tap()
        assert palette.is_visible() and "Couleur" in palette.text_content()
        assert "Rubis" in palette.text_content()
        touche("Retour")
    assert f.evaluate("JSON.parse(localStorage.getItem(CLE)).argent===456")
    assert not erreurs,erreurs
