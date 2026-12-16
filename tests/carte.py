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
  page.goto('https://test.invalid/',timeout=120000)
  assert not erreurs, erreurs
  print(page.evaluate("""()=>{
    s=neuf();fermer(true);ouvrirCarte();
    return [PORTES.map(a=>a.length),CAMPS.map(p=>regionDe(p.x,p.z))]
  }"""),flush=True)
  def cli(id):
   page.evaluate('id=>contenu.querySelector(\'[data-a="\'+id+\'"]\').click()',id)
  page.screenshot(path='/tmp/carte'+str(w)+'.png')
  rect=page.locator('#grandeCarte').bounding_box()
  x,y=rect['x']+rect['width']*.75,rect['y']+rect['height']*.28
  if mobile:page.touchscreen.tap(x,y)
  else:page.mouse.click(x,y)
  page.locator('#nomPoint').fill('Ma cachette')
  cli('atlas:type-2');cli('atlas:suivre')
  assert page.evaluate('s.guidage===1&&lirePartie(localStorage.getItem(CLE)).balises[0].nom==="Ma cachette"')
  cli('atlas:plus');cli('atlas:plantes');cli('atlas:moins');cli('cm:monde')
  page.screenshot(path='/tmp/monde'+str(w)+'.png')
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-50,y+30,steps=4);page.mouse.up()
  assert page.evaluate('atlas.cx>0')
  cli('atlas:voir-1');cli('atlas:effacer')
  assert page.evaluate('!s.guidage&&!balises().length')
  page.evaluate("""()=>{
    s=neuf();s.niv=8;quetes.marchand();
    const ligne=contenu.querySelector('[data-mission="chien8"]');
    if(!ligne.textContent.includes("Zone non débloquée")||!ligne.querySelector('button').disabled)throw Error(ligne.innerText);
    s.niv=20;quetes.marchand();
    for(const id of ["chien8","salam6","porte15"])quetes.clic("prendre:"+id);
    quetes.ouvrir();
    if(contenu.textContent.includes("Zone non débloquée")||s.quetes.act.length!==3)throw Error("niveau 20");
  }""")
  page.screenshot(path='/tmp/q158-'+str(w)+'.png')
  cli("quete:carte:porte15")
  assert page.evaluate('!!atlas.choix&&atlas.choix.nom==="Explorateur des profondeurs"')
  cli("atlas:suivre")
  page.evaluate("""()=>{
    fermer(true);minicarte();
    if($("capPlan").hidden)throw Error("cap");
    if(PORTES_TOUTES.length!==15)throw Error("entrées");
    for(const [i,p] of PORTES_TOUTES.entries()){
      J.x=p.x;J.z=p.z;quetes.maj(.35);quetes.maj(.35);
      if(Object.keys(s.quetes.vus.porte15).length!==i+1)throw Error("entrée "+i);
    }
    quetes.evenement("tue","chienbraise",8);quetes.evenement("tue","salamandre",6);
    quetes.ouvrir();
    if(contenu.querySelectorAll('[data-a^="quete:rendre:"]').length!==3)throw Error("objectifs");
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
