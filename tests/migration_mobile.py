"""Depuis la racine, python tests/migration_mobile.py. Nécessite le commit V50 a1511c7 et le tag v51."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,json
old=subprocess.check_output(['git','show','a1511c7:jeu.html'])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.add_init_script('try{localStorage.setItem("hunter-intro","1")}catch(e){}')
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    v=50
    def server(route):
        url=route.request.url.split('?')[0]
        headers={'access-control-allow-origin':'*'}
        if url=='https://test.invalid/':
            route.fulfill(path='mobile/index.html')
        elif url.endswith('logo-v52.jpg'):
            route.fulfill(path='mobile/logo-v52.jpg')
        elif url.endswith('version.json'):
            route.fulfill(json=json.loads(subprocess.check_output(['git','show','a1511c7:version.json']) if v==50 else subprocess.check_output(['git','show','v51:version.json']) if v==51 else Path('version.json').read_bytes()),headers=headers)
        elif url.endswith('jeu.html'):
            route.fulfill(body=old if v==50 else subprocess.check_output(['git','show','v51:jeu.html']) if v==51 else Path('jeu.html').read_bytes(),headers=headers)
        else:
            route.abort()
    page.route('**/*',server)
    page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
    page.goto('https://test.invalid/')
    def game():
        page.frame_locator('#cadre').locator('[data-a="jouer"]').wait_for(state="attached",timeout=60000)
        return page.frames[1]
    partie=game().evaluate("""() => {
      Object.assign(s,{nom:"Test V50",chapitre:4,ici:3,niv:43,xp:523,argent:8350,points:3,boss:true,
      inv:[{k:"torse",r:4,u:3}],eclats:[6,5,4],allie:LISTE_ALLIES[0],personnalise:{inconnu:true}});
      s.invoc[s.allie]=3;s.sac[3]=2;s.stats.force=20;sauver();return JSON.parse(localStorage.getItem(CLE))
    }""")
    v=51
    page.reload()
    apres=game().evaluate("""() => {
      chroniques.clic("pause");chroniques.clic(s.chroniques.jour.contrats[0].id);
      return JSON.parse(localStorage.getItem(CLE))
    }""")
    assert apres.pop('chroniques')['jour']['contrats'][0]['actif']
    assert partie==apres and not errors,errors
    print("V50 → V51 mobile : jeu complet, cache, sauvegarde et champs inconnus OK")
    saved=page.frames[1].evaluate("""() => {
      chroniques.compter('chasse',2);
      s.chroniques.sceaux=3;s.chroniques.titre='Pisteur';sauver();
      return JSON.parse(localStorage.getItem(CLE))
    }""")
    v=99  # la version publiée aujourd'hui
    page.reload()
    frame=game()
    assert frame.evaluate("""async() => {
      const img=document.querySelector('.logo img');await img.decode();
      return img.naturalWidth===800 && !document.getElementById('demarrage');
    }""")
    assert frame.evaluate("() => {sauver();return JSON.parse(localStorage.getItem(CLE))}")==saved
    assert page.evaluate("""async()=> (await (await caches.open("hunter-evolution")).match("https://hunter.invalid/jeu")).headers.get("x-version")""")==str(json.loads(Path("version.json").read_text())["version"])
    assert not errors,errors
    print("V51 → V52 mobile : logo, cache, progression, journal et sauvegarde OK")
