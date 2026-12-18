from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
 for mobile,w,h in [(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
  import re
  from pathlib import Path
  film=Path("source/films/karhun.mp4").read_bytes()
  def servir_film(r):
   total=len(film)
   m=re.fullmatch(r"bytes=(\d+)-(\d*)",r.request.headers.get("range",""))
   headers={"Content-Type":"application/octet-stream","Accept-Ranges":"bytes","Access-Control-Allow-Origin":"*"}
   if not m:
    return r.fulfill(body=film,headers=headers)
   debut=int(m[1])
   fin=min(total-1,int(m[2])) if m[2] else total-1
   if debut>fin:
    return r.fulfill(status=416,headers={**headers,"Content-Range":f"bytes */{total}"})
   return r.fulfill(status=206,body=film[debut:fin+1],headers={**headers,"Content-Range":f"bytes {debut}-{fin}/{total}"})
  page.route("**/source/films/karhun.mp4*",servir_film)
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
  import base64
  page.evaluate("""()=>{
    s=neuf();s.niv=15;s.argent=250;R.voix=true;R.general=1;muet=false;window.voixTest=[];const AudioNatif=window.Audio;window.Audio=class extends AudioNatif{constructor(src){super(src);if(src?.startsWith("data:audio/mpeg"))voixTest.push(this)}};s.arrive=1;fermer(true);R.troisieme=false;
    Object.assign(J,{x:KAR.x,z:KAR.z+35,y:KAR.y,yaw:Math.PI,pitch:0});
    for(let i=0;i<22;i++)majMonde(J.x,J.z);
    avancerMeteo(.02);karhun.maj(.02);dessiner(.02);
    rendu.setPixelRatio(1);rendu.setSize(1280,720,false);
    const c=new THREE.PerspectiveCamera(54,16/9,.1,260);
    window.vue=(x,y,z,tx,ty,tz)=>{J.x=KAR.x+x;J.z=KAR.z+z;karhun.maj(.02);c.position.set(KAR.x+x,KAR.y+y,KAR.z+z);c.lookAt(KAR.x+tx,KAR.y+ty,KAR.z+tz);ciel.position.copy(c.position);const masque=arsenal.visible;arsenal.visible=false;rendu.render(scene,c);arsenal.visible=masque;return rendu.domElement.toDataURL("image/jpeg",.94)}
  }""")
  assert page.evaluate("""()=>{
    const poser=(x,z)=>Object.assign(J,{x:KAR.x+x,z:KAR.z+z});
    const porte=KAR.porte;
    const verrouille=()=>{
      poser(0,porte+5);
      deplacer(J,0,-12,.5);
      return J.z===KAR.z+porte+5;
    };
    if(!verrouille())throw Error("La porte n’est pas fermée au départ");
    s.niv=9;karhun.maj(.02);
    if(!karhun.bulle()?.texte.includes("Stop")||!karhun.agir()||s.kar.rechercheCarte)throw Error("Le contrôle de niveau est absent");
    s.niv=15;J.x=KAR.x;J.z=-560;karhun.maj(.02);
    if(!s.kar.rechercheCarte||karhun.guide()?.x!==148)throw Error("La piste depuis le Camp du Nord est absente");
    J.x=148;J.z=-555;karhun.maj(.02);
    if(!karhun.proximite()?.carte||!karhun.agir()||!s.kar.laissezPasser)throw Error("La carte ne se ramasse pas");
    if(!verrouille())throw Error("Le laissez-passer ouvre la porte sans contrôle");
    karhun.maj(.02);
    if(!karhun.proximite()?.controle||!karhun.agir()||!enPause)throw Error("Le garde ne lance pas l’ouverture");
    const debut=performance.now();
    const sentinelles=[];scene.traverse(o=>{if(o.name==="Sentinelle de Karhûn")sentinelles.push(o)});
    const positions=sentinelles.map(p=>p.position.z);
    if(!karhun.cinema(debut+1800)||sentinelles.some((p,i)=>p.position.z>=positions[i]))throw Error("Les deux gardes n’avancent pas");
    if(!enPause||s.kar.admis||document.querySelector("#contenu video"))throw Error("L’animation a autorisé l’entrée ou lancé le film trop tôt");
    fermer(true);
    if(!enPause||!karhun.sequenceActive()||contenu.querySelector("button"))throw Error("La scène de la porte peut être sautée");
    karhun.cinema(debut+5700);
    if(enPause||!s.kar.admis||!s.kar.porte)throw Error("La porte n’est pas remise au joueur après l’ouverture");
    deplacer(J,0,-12,.5);
    if(J.z>=KAR.z+porte)return false;
    karhun.maj(.02,KAR.x,KAR.z+porte+5);
    if(!enPause||!document.querySelector("#contenu video"))throw Error("Le franchissement ne lance pas le générique");
    return true;
  }""")
  page.wait_for_function('document.querySelector("#contenu video")?.currentTime>.08',polling=80,timeout=30000)
  page.keyboard.press("Escape")
  page.keyboard.press("KeyP")
  assert page.evaluate("""()=>{
    const video=contenu.querySelector("video");
    if(!video||video.duration<220||video.duration>230)throw Error("La vidéo intégrée est incomplète");
    const cadre=video.getBoundingClientRect();
    if(video.controls||contenu.querySelector("button")||cadre.width<innerWidth-1||cadre.height<innerHeight-1)
      throw Error("Le générique ne couvre pas l’écran ou affiche des commandes");
    fermer(true);
    if(!enPause||s.kar.generiqueVu||!audioGenerique)throw Error("Le générique a été interrompu par une commande");
    video.currentTime=video.duration-.25;
    return true;
  }""")
  page.wait_for_function('!enPause&&s.kar.generiqueVu&&!audioGenerique',polling=80,timeout=30000)
  page.evaluate('initAudio()')
  page.wait_for_function('ac?.state==="running"&&cris["pas-pierre"]?.length===7&&cris["pas-neige"]?.length===6',polling=80)
  page.evaluate("""()=>{
    const solCite=scene.getObjectByName("Sol de Karhûn");
    const terrain=[...tuiles.values()].filter(t=>t.sol).map(t=>t.sol.m);
    if(!solCite||!terrain.length||!gMaitre.gain.value)throw Error("Sol ou son absent à la fin du film");
    scene.updateMatrixWorld(true);
    const origine={x:J.x,z:J.z},creer=ac.createBufferSource;
    let dernier,source;
    ac.createBufferSource=function(){return source=creer.call(ac)};
    try{
      for(const [type,points] of [
        ["Pierre",[[8.95,54.45],[-8.95,54.45],[.3,35],[.3,21],[.3,19.1],[8.95,14],[-8.95,14],
                   [.3,-4],[52,-35],[34,-96.23],[-79,-115],[79,-212]]],
        ["Neige",[[9.05,14],[-9.05,14],[12,-10],[34,-96.27],[83.6,-212]]]
      ])for(const [x,z] of points){
        J.x=KAR.x+x;J.z=KAR.z+z;
        const rayon=new THREE.Raycaster(new THREE.Vector3(J.x,KAR.y+.3,J.z),new THREE.Vector3(0,-1,0),0,.4);
        const sol=rayon.intersectObject(solCite,true);
        const neige=sol.filter(h=>Math.abs(h.point.y-KAR.y)<.001);
        if(!sol.length||neige.length!==(type==="Neige"?1:0)||typeSol()!==type)throw Error("Dallage ou neige incorrects "+[x,z]);
        const monde=rayon.intersectObjects(terrain);
        if(z<KAR.porte&&monde.length)throw Error("Neige du terrain sous la cité "+[x,z]);
        if(z>25&&(!monde.length||monde[0].point.y>sol[0].point.y-.05))throw Error("Parvis recouvert "+[x,z]);
        for(const court of [false,true]){
          source=null;jouerPas(court);
          if(!source||!cris["pas-"+type.toLowerCase()].includes(source.buffer)||dernier===source.buffer)
            throw Error("Pas absent, synthétique ou répété "+[type,x,z]);
          dernier=source.buffer;
        }
      }
    }finally{ac.createBufferSource=creer;Object.assign(J,origine)}
  }""")
  assert page.evaluate("""()=>{
    karhun.maj(.02,KAR.x,KAR.z+KAR.porte+5);
    if(enPause||contenu.querySelector("video"))throw Error("Le générique est encore actif après l’avoir passé");
    const porte=KAR.porte,poser=(x,z)=>Object.assign(J,{x:KAR.x+x,z:KAR.z+z});
    const verrouille=()=>{
      poser(0,porte+5);
      deplacer(J,0,-12,.5);
      return J.z===KAR.z+porte+5;
    };
    deplacer(J,0,-213,.5);
    if(Math.hypot(J.x,J.z)<=RAYON||Math.abs(sol(J.x,J.z)-KAR.y)>.01)return false;
    for(const [a,b,c,d] of [
      [KAR.demi-9,-145,KAR.demi+9,-145],[-KAR.demi+9,-145,-KAR.demi-9,-145],
      [80,KAR.nord+8,80,KAR.nord-8],[64,porte+9,64,porte-9],
    ]){
      if(karhun.trajetLibre(KAR.x+a,KAR.z+b,KAR.x+c,KAR.z+d,.5,true))return false;
    }
    poser(28,-44);deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-53||!karhun.coucherSousToit(J.x,J.z))return false;
    deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-53)return false;
    poser(132,-44);deplacer(J,0,-9,.5);
    if(J.z!==KAR.z-44)return false;
    poser(0,-195);deplacer(J,0,KAR.roi+197,.5);
    if(J.z!==KAR.z+KAR.roi+2)return false;
    ouvrirCarte();
    if(atlas.vue!=="karhun"||!contenu.querySelector('[data-a="cm:karhun"]'))return false;
    fermer(true);
    poser(0,porte-5);karhun.maj(.02);
    if(!karhun.agir())return false;
    for(let i=0;i<100;i++)karhun.maj(.02);
    if(!verrouille())return false;
    karhun.maj(.02);
    if(!karhun.proximite()?.porte||!karhun.agir()||enPause||!s.kar.porte)throw Error("Le joueur ne peut pas rouvrir la porte seul");
    return true;
  }""")
  assert page.evaluate("""()=>{
    const poser=(x,z)=>Object.assign(J,{x:KAR.x+x,z:KAR.z+z,y:KAR.y});
    const mesurer=(x,z)=>{
      const rayon=new THREE.Raycaster(new THREE.Vector3(KAR.x+x,KAR.y+.24,KAR.z+z),new THREE.Vector3(0,-1,0),0,.19);
      const dalle=scene.getObjectByName("Dalles du palais");
      return rayon.intersectObject(dalle,false).length>0;
    };
    poser(0,-229);karhun.maj(.02);scene.updateMatrixWorld(true);
    for(let x=-30;x<=30;x+=3)for(let z=-260;z<=-205;z+=2)if(!mesurer(x,z))throw Error("Dalle manquante");
    const cour=scene.getObjectByName("Cour de Durgan");
    const nom=n=>cour.children.filter(e=>e.name===n);
    if(nom("Lancier royal").length!==16||nom("Garde céleste").length!==2||nom("Serviteur de la cour").length!==6)throw Error("Effectif incomplet dans la salle du trône");
    const serveur=nom("Serviteur de la cour")[0],avant=serveur.position.z;
    karhun.maj(.3);
    if(avant===serveur.position.z)throw Error("Le serviteur ne se déplace pas");
    for(const k of [-1,1]){
      if(!karhun.trajetLibre(KAR.x+k*13.9,KAR.z-207,KAR.x+k*13.9,KAR.z-254,.5))throw Error("L’allée de service est bloquée");
      if(karhun.trajetLibre(KAR.x+k*18,KAR.z-217,KAR.x+k*24,KAR.z-217,.5))throw Error("On traverse la table");
    }
    poser(32,-2.15);karhun.maj(.02);if(!karhun.proximite()?.magasin||!karhun.agir())throw Error("Le comptoir des mineurs est inaccessible");
    const monnaie=s.argent,mine=s.sac[11];
    contenu.querySelector('[data-a="kar:achat11"]').click();
    if(s.argent!==monnaie-Math.ceil(RESS[11][1]*1.3)||s.sac[11]!==mine+1)throw Error("La vente n’a pas débité son prix ou ajouté le minerai");
    karhun.clic('achat14');
    if(s.sac[11]!==mine+1)throw Error("Une offre étrangère au comptoir a été acceptée");
    fermer(true);
    poser(27,-19);deplacer(J,0,-8,.5);
    if(J.z!==KAR.z-27||!karhun.coucherSousToit(J.x,J.z))throw Error("La maison à droite de l’entrée est inaccessible");
    const sombre=cites.find(c=>c.nom==="Sombreroche");
    if(!sombre||karhun.dedansCite(sombre.x,sombre.z,sombre.r+12))throw Error("Sombreroche empiète sur le rempart");
    poser(135,13);deplacer(J,0,-8,.5);
    if(J.z!==KAR.z+5||!karhun.coucherSousToit(J.x,J.z))throw Error("Les maisons qui remplacent Sombreroche sont inaccessibles");
    poser(121,-17);karhun.maj(.02);
    const lutteurs=[];scene.traverse(o=>{if(o.name==="Combattant à l’entraînement")lutteurs.push(o)});
    const postures=lutteurs.map(p=>p.position.clone());karhun.maj(.6);
    if(lutteurs.length!==2||lutteurs.every((p,i)=>p.position.distanceTo(postures[i])<.001))throw Error("Les combattants ne s’animent pas");
    const publics=scene.getObjectByName("Public du duel").children;
    if(publics.length<12)throw Error("Les gradins du duel sont vides");
    let cri=false;
    for(let i=0;i<36;i++){karhun.maj(.11);cri||=karhun.bulle()?.nom==="Spectateur"}
    if(!cri)throw Error("Le public n’encourage pas les combattants");
    poser(14,-235);if(typeSol()!=="Pierre")throw Error("Le sol du palais joue un bruit de neige");
    poser(135,5);if(typeSol()!=="Bois")throw Error("Le plancher de la maison joue un bruit de neige");
    poser(12,35);if(typeSol()!=="Neige"||ENREGISTREMENTS["pas-neige"].length!==6)throw Error("Les sons enregistrés de la neige manquent");
    const niveau=s.niv;
    s.niv=25;Object.assign(J,{x:0,z:222,h:1});afficherFrontiereFeu();
    const panneaux=scene.getObjectByName("Frontière des Terres de feu")?.children||[];
    if(panneaux.length<44||panneaux[0].position.x> -600||panneaux.at(-1).position.x<600)throw Error("La frontière n’est pas balisée sur toute sa largeur");
    for(const x of [-500,0,500]){
      const limite=panneaux.find(o=>Math.abs(o.position.x-x)<15);
      Object.assign(J,{x:limite.position.x,z:limite.position.z-4});
      const z=J.z;deplacer(J,0,16,.5);
      if(J.z!==z)throw Error("Une entrée vers les Terres de feu reste ouverte");
    }
    s.niv=niveau;J.h=0;
    poser(16,-101);karhun.maj(.02);
    const personnages=[];scene.traverseVisible(o=>{if(o.name==="Habitant de Karhûn")personnages.push(o)});
    const positions=personnages.map(o=>o.position.clone());karhun.maj(.32);
    const vitesses=personnages.filter(o=>o.visible).map(o=>o.position.distanceTo(positions[personnages.indexOf(o)])/.32);
    return vitesses.some(v=>v>2.3)&&vitesses.some(v=>v>.85&&v<1.6);
  }""")
  for nom,pose in [('Cour','0,3.8,-209,0,2.1,-248'),
                   ('Services','14,2.6,-230,21,1.1,-232'),
                   ('Roi','0,2.8,-239,0,2.2,-248'),
                   ('Marché','39,3.5,8,39,1.2,-7'),
                   ('Entraînement','121,3.5,-11,121,1,-25'),
                   ('Forge','-69,2.7,-23,-69,1.2,-29')]:
   open('/workspace/shared/'+nom+'-Karhun-v177.jpg','wb').write(base64.b64decode(page.evaluate('vue('+pose+')').split(',')[1]))
  assert page.evaluate("""()=>{
    J.x=KAR.x;J.z=KAR.z+KAR.roi+2;karhun.maj(.016);
    const lancement=performance.now()+1600;
    if(!actionLieu()||!contenu.querySelector('[data-a="kar:suivant"]')||
      souvenirs.cinema(lancement)||karhun.cinema(lancement)||voixTest.length)return false;
    contenu.querySelector('[data-a="revoir:glace"]').click();
    return souvenirs.cinema(lancement);
  }""")
  page.wait_for_function('voixTest.length&&voixTest.at(-1).currentTime>0.1',polling=80,timeout=30000)
  assert page.evaluate('voixTest.at(-1).duration>144')
  assert page.evaluate('voixTest.at(-1).currentTime=72;true')
  page.wait_for_function('!voixTest.at(-1).seeking',polling=50)
  page.evaluate('souvenirs.cinema(performance.now())')
  page.screenshot(path='/workspace/shared/Recit-Karhun.png')
  assert page.evaluate("""()=>{
    contenu.querySelector('[data-a="souvenir"]').click();
    if(!voixTest.at(-1).paused)return false;
    contenu.querySelector('[data-a="revoir:glace"]').click();
    if(voixTest.length<2)return false;
    souvenirs.fin();
    for(let i=0;i<4;i++)karhun.clic('suivant');
    if(!karhun.guide())return false;
    const avant=s.argent;
    for(const [x,z] of [[5,33],[0,KAR.roi+2],[0,KAR.roi+2]]){
      J.x=KAR.x+x;J.z=KAR.z+z;karhun.maj(.02);karhun.agir();fermer(true)
    }
    return s.kar.etape===3&&s.argent===avant+120
  }""")
  assert not erreurs,erreurs
  print('OK')
