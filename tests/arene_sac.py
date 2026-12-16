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
    window.cli=v=>contenu.querySelector('[data-a="'+v+'"]').click();
    s=neuf();s.sac[0]=20;s.sac[7]=20;
    if(placePour(0)||placePour(7)||!placePour(8)||!placePour(9))throw Error("places");
    for(let i=0;i<10;i++){
      s.sacNiv=i;
      for(let j=7;j<RESS.length;j++){
        s.sac[j]=plafondsRecolte[i]-1;
        if(!placePour(j))throw Error("place");
        s.sac[j]++;
        if(placePour(j))throw Error("limite");
      }
    }
    if(s.sac[7]!==100000||inventaireSac().length>50000)throw Error("volume");
    ongletP="equip";personnage();
    cli("triSac:7t");cli("triSac:0t");
    if(gardeSac(7)!==100000)throw Error("réserve");
    onglet="vendre";boutique();
    cli("triSac:0z");
    const saisir=(i,q)=>{const c=contenu.querySelector('[data-index="'+i+'"] input');c.value=q;c.dispatchEvent(new Event("input",{bubbles:true}))};
    saisir(0,8);
    cli("tout");
    if(s.sac[0]!==8||s.argent!==12*prixRess(0)||s.sac[7]!==100000)throw Error("vente");
    boutiqueTroc();
    saisir(8,100000);
    saisir(9,3);
    if(gardeSac(8)!==100000||gardeSac(9)!==3||s.gemmes[3])throw Error("validation groupée");
    cli("triSac:9z");cli("tvgem");
    if(s.sac[8]!==100000||s.sac[9]||s.sac[0]!==8||!s.gemmes[3])throw Error("troc");
    cli("triSac:8z");cli("tvtout");
    if(s.sac[7]!==100000||s.sac[8]||s.sac[0]!==8)throw Error("surplus");
    if(lirePartie(localStorage.getItem(CLE)).reserves[7]!==100000)throw Error("sauvegarde");
  }""")
  page.screenshot(path='/tmp/vente'+str(w)+'.png')
  page.evaluate("""()=>{
    s=neuf();limite=10;fermer(true);gagnerXp(1e8);maj(.016);
    if(!chroniques.duel||alpha.type!=="alpha")throw Error("arène");
    Object.assign(stockLune(),{charge:2,reste:7});
    s.sac[0]=10;mourir();mourir();window.mortTest=performance.now();
    if(!cimetiere.actif||s.sac[0]!==5||J.z<RAYON||chroniques.dedans)throw Error("mort");
    boucle(mortTest+5000);
    if($("decompte").textContent!=="25 s")throw Error("décompte");
  }""")
  page.screenshot(path='/tmp/cimetiere'+str(w)+'.png')
  page.evaluate("""()=>{
    boucle(mortTest+29000);
    if(!cimetiere.actif||$("decompte").textContent!=="1 s")throw Error("attente");
    boucle(mortTest+31000);
    if(!cimetiere.actif||!enPause||J.y<25)throw Error("ciel");
  }""")
  for instant in [31,34,37]:
    page.evaluate('t=>boucle(mortTest+t*1000)',instant)
    page.screenshot(path='/tmp/ciel'+str(w)+'-'+str(instant)+'.png')
  page.evaluate("""()=>{
    if(!cimetiere.actif||Math.abs(J.y-sol(0,6))>.01)throw Error("atterrissage");
    boucle(mortTest+38001);
    if(cimetiere.actif||enPause||J.vie!==vieMax()||J.x!==0||J.z!==6)throw Error("retour");
    if(J.balles!==2||stockLune().reste!==7||J.rech||J.h||J.vh)throw Error("état après le retour");
    maj(.016);
    if(chroniques.dedans||s.niv!==10)throw Error("boucle");
    pause();cli("duel");
    if(!chroniques.duel||alpha.pv!==alpha.max)throw Error("revanche");
    chroniques.avancer(5);maj(.016);dessiner(.016);
  }""")
  page.screenshot(path='/tmp/arene'+str(w)+'.png')
  page.evaluate("""()=>{
    const pv=alpha.pv,protection=alpha.ecu;
    if(!protection)throw Error("bouclier absent");
    frapperMonstre(alpha,protection+10);
    if(alpha.pv!==pv-10||alpha.ecu)throw Error("bouclier brisé");
    frapperMonstre(alpha,pv);fermer(true);maj(.016);
    if(s.niv!==11||chroniques.dedans||butins.length<12)throw Error("sortie");
    for(let n=1;n<=10;n++){
      s=neuf();limite=n;s.chapitre=n-1;s.ici=n-1;s.niv=n*10;
      const points=s.points;
      maj(.016);
      if(!chroniques.duel||alpha.type!==ZONES[n-1].chef)throw Error("duel "+n);
      frapperMonstre(alpha,1e9);fermer(true);maj(.016);
      const d=lirePartie(localStorage.getItem(CLE));
      if(d.chapitre!==n||d.niv!==Math.min(100,n*10+1)||d.points!==points+(n<10?3:0)||chroniques.dedans)throw Error("victoire "+n);
      if(n===10)break;
      const ancienne={...neuf(),niv:n*10,chapitre:n-1,essaiBoss:n,finBeta:true,chefRetour:1};
      const migration=lirePartie(JSON.stringify(ancienne));
      const relue=lirePartie(JSON.stringify(migration));
      if(relue.niv!==d.niv||relue.chapitre!==n||relue.points!==d.points)throw Error("migration "+n);
      if(lirePartie(JSON.stringify({...ancienne,finBeta:false})).niv!==n*10)throw Error("défaite");
    }
  }""")
  assert not erreurs, erreurs
  print(w,'OK',flush=True)
  page.close()
 b.close()
