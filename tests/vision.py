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
  page.goto('https://test.invalid/')
  page.evaluate("""()=>{
    window.cli=v=>contenu.querySelector('[data-a="'+v+'"]').click();
    reglages();cli("t:vision");
    for(const id of ["deutan","tritan","contraste","protan"]){
      cli("profilVue:"+id);
      if(!paletteVue||R.vision!==id||$("corps").scrollWidth>$("corps").clientWidth)throw Error(id);
      minicarte();
    }
    for(const n of [0,75]){
      $("filtreVue").value=n;
      $("filtreVue").dispatchEvent(new Event('input',{bubbles:true}));
      if(R.filtreVue!==n)throw Error("filtre");
    }
  }""")
  page.screenshot(path="/tmp/menu"+str(w)+".png")
  page.evaluate("""()=>{
    cli("roleVue:3");cli("teinteVue:2");
    if(JSON.parse(localStorage.getItem("hunter-reglages")).teintes[3]!==nuancierVue[2])throw Error("palette");
    cli("vueReset");if(paletteVue)throw Error("reset");
    for(const a of ["tout","tvtout","mixte"]){
      s=neuf();s.sac[0]=capacite();onglet="vendre";
      if(a==="mixte"){s.sac[DE_CHASSE]=3}
      if(a==="tvtout")boutiqueTroc();else boutique();
      if(!$("hSac").parentNode.classList.contains("plein"))throw Error("plein");
      cli(a==="mixte"?"tout":a);
      const n=a==="mixte"?3:0;
      if(remplissage()!==n||$("hSac").textContent!== "0/"+capacite()||$("bSac").style.width!=="0%"||$("hSac").parentNode.classList.contains("plein"))throw Error(a);
    }
    fermer(true);auMenu=false;modeNuit=false;
    monstres.slice().forEach(retirer);
    J.x=50;J.z=0;J.y=sol(50,0);
    const m=ajouter("loup",50+17*difficulte().portee*(.5+.5*douceur())*1.12,0);
    for(const nuit of [false,true,false]){
      METEO.heure=nuit?0:.5;appliquerMeteo([1,0,0]);
      m.attaque=1;maj(.01);
      if(!!m.alerte!==nuit||Math.abs(m.attaque-(nuit?.988:.99))>.00001)throw Error([nuit,m.alerte,m.attaque,METEO.nuit]);
      if(allureFaune({boss:true})!==calmeFaune||allureFaune({special:true})!==calmeFaune)throw Error("boss");
    }
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
