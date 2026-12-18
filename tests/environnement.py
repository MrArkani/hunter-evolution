from pathlib import Path

from playwright.sync_api import sync_playwright

RACINE = Path(__file__).resolve().parents[1]

with sync_playwright() as pw:
    navigateur = pw.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"]
    )
    page = navigateur.new_page(viewport={"width": 1280, "height": 720})
    erreurs = []
    page.on("pageerror", lambda erreur: erreurs.append(str(erreur)))

    def surveiller_rendu(message):
        if "THREE.WebGLProgram:" in message.text:
            erreurs.append(message.text)

    def servir_jeu(route):
        if route.request.url == "https://test.invalid/":
            route.fulfill(path=RACINE / "jeu.html")
        else:
            route.abort()

    page.on("console", surveiller_rendu)
    page.route("**/*", servir_jeu)
    page.route("**/acces.json*", lambda route: route.fulfill(
        json={"ouvert": True, "zones": 10},
        headers={"access-control-allow-origin": "*"},
    ))
    page.add_init_script("""
        window.requestAnimationFrame = () => 0;
        sessionStorage.setItem("hunter-sans-ouverture", "1");
        localStorage.setItem("hunter-intro", "1");
        window.WebSocket = class {
            constructor() { throw Error("Relais désactivé pendant le test"); }
        };
    """)
    page.goto("https://test.invalid/", timeout=120000)
    page.wait_for_function("!barriere", polling=50)
    page.evaluate("""()=>{
   s=neuf();s.niv=25;s.chapitre=2;s.arrive=1;fermer(true);qualite(2);
   ouvrirCarte();if(atlas.vue!=="monde"||atlas.demi!==RAYON+20)throw Error("ouverture");
 }""")
    page.wait_for_function("atlas.fond!==null",polling=50)
    page.evaluate("""()=>{
   fermer(true);
   const renduMonde=dessiner,renduSalle=dessinerSalle;
   try{
     // Vérifier aussi les images du portail et le premier rendu après la bascule.
     dessiner=dessinerSalle=()=>{
       const {id,entree,t,hauteur}=passage,L=LIEUX[id],S=salles[id];
       if(L.vantail.visible!==entree||S.porte.visible===entree)throw Error("Deuxième battant "+[id,entree,t]);
       if(t>=1.55&&t<=1.65&&Math.abs(hauteur-SALLE.oeil)>.001)throw Error("Saut de caméra "+id);
     };
     const verifierRepos=id=>{
       const L=LIEUX[id],S=salles[id];
       if(passage||!L.vantail.visible||L.vantail.rotation.y||!S.porte.visible||S.porte.rotation.y||
          !S.devant.visible||!S.jour.visible||S.jour.material!==S.ciel||L.seuil.material!==seuil)
         throw Error("Porte ou portail mal réinitialisé "+id);
     };
     for(const [id,L] of Object.entries(LIEUX)){
       const devant=auVillage(L,.38,L.p/2+1.6);
       Object.assign(J,devant,{yaw:L.ry+Math.PI,pitch:.03});
       franchirEntree(id);
       majPassage(.72);
       if(L.vantail.rotation.y>-.6)throw Error("ouverture "+id);
       for(let i=0;i<120&&passage;i++)majPassage(1/60);
       verifierRepos(id);
       if(dedans!==id)throw Error("entrée "+id);
       pieds={x:.25,z:5.25};
       franchirSortie();
       majPassage(.72);
       if(salles[id].porte.rotation.y<.6)throw Error("ouverture intérieure "+id);
       for(let i=0;i<120&&passage;i++)majPassage(1/60);
       verifierRepos(id);
       if(dedans)throw Error("sortie "+id);
       franchirEntree(id);majPassage(1.4);annulerPassage();verifierRepos(id);
     }
   }finally{dessiner=renduMonde;dessinerSalle=renduSalle;taire()}
   const v=bourgs[0], [x,z,a]=v.maisons[0];
   const place=(u,w)=>{
     J.h=0;
     [J.x,J.z]=[v.x+x+1.09*(u*Math.cos(a)+w*Math.sin(a)),v.z+z+1.09*(w*Math.cos(a)-u*Math.sin(a))];
   };
   const marche=(du,dw,n)=>{
     for(let i=0;i<n;i++){
       deplacer(J,du*Math.cos(a)+dw*Math.sin(a),dw*Math.cos(a)-du*Math.sin(a),.34);
       maj(.025);
     }
     return J.hauteurMaison;
   };
   place(0,2.4);
   if(marche(0,-.08,30)!==0)throw Error("entrée maison");
   place(1.38,-1.47);
   const haut=marche(0,.085,35);
   if(haut<2.8)throw Error("montée "+haut);
   const gauche=marche(-.058,0,30);
   if(gauche<2.8)throw Error("plancher "+gauche);
   marche(.058,0,30);
   const bas=marche(0,-.075,43);
   if(bas>.38)throw Error("descente "+bas);
   J.y=v.y+bas;
   dessiner(.016);
   Object.assign(J,{x:0,z:7,h:0,vh:0});maj(.04);
   Object.assign(J,{x:LAC.x,z:LAC.z});maj(.04);dessiner(.016);
   if(!J.nage||J.contactLiquide!=="eau"||!ondesContact.some(o=>o.m.visible))throw Error("entrée eau");
   let atteintRive=false;
   for(let x=LAC.x;x<0;x+=.25){
     J.x=x;maj(.032);
     if(!J.contactLiquide&&sol(J.x,J.z)>=EAU+.032){
       atteintRive=true;break;
     }
   }
   if(!atteintRive||J.nage||ondesContact.length<2)throw Error("sortie eau");
   let lave;
   for(let z=360;z<650&&!lave;z+=2)for(let x=-250;x<250;x+=2){
     if(profond(x,z)&&regionDe(x,z)===2){lave={x,z};break}
   }
   if(!lave)throw Error("lac de lave absent");
   Object.assign(J,lave,{h:0,vh:0});maj(.032);
   if(!J.lave||J.contactLiquide!=="lave"||!$("jeu").classList.contains("dansLave"))throw Error("entrée lave");
   let eauGlaciale;
   for(let z=-640;z<-295&&!eauGlaciale;z+=2)for(let x=-260;x<260;x+=3){
     if(profond(x,z)&&regionDe(x,z)===1){eauGlaciale={x,z};break}
   }
   if(!eauGlaciale)throw Error("eau glaciale absente");
   for(const m of [...monstres])retirer(m);
   Object.assign(J,eauGlaciale,{h:0,vh:0,vie:vieMax()});s.stats.regen=0;
   for(let i=0;i<59;i++)maj(.05);
   if(!J.eauGlaciale||Math.abs(J.vie/vieMax()-1)>.0001)throw Error("exposition au froid");
   maj(.05);maj(.05);
   if(!atteint("gel")||Math.abs(J.vie/vieMax()-.90)>.0001)throw Error("dégâts de l’eau glaciale");
   Object.assign(J,{x:0,z:0});maj(.05);
   if(J.expositionFroid||J.eauGlaciale)throw Error("sortie de l’eau glaciale");
   for(const [type,def] of Object.entries(TYPES)){
     const m=ajouter(type,5,20,def);
     Object.assign(m,{dt:.032,etat:"tourne",avance:0,temps:.5,frappe:.05,choc:1,sensChoc:1,sens:1});
     for(let i=0;i<24;i++){
       m.anim+=m.dt;
       if(m.g.userData.dragon)animerDragon(m,m.dt,0);
       else animer(m,i<6?0:i<14?1.8:4.7);
       m.g.traverse(o=>{if(!Number.isFinite(o.position.lengthSq()+o.quaternion.lengthSq()))throw Error("animation "+type)});
     }
     retirer(m);
   }
   const sons=["meteo-tonnerre","pas-sable","nage-brasse","rive-entree","rive-sortie","magma-entree"];
   if(sons.some(k=>!ENREGISTREMENTS[k]?.length))throw Error("enregistrements");
   Object.assign(J,{x:0,z:-500,y:sol(0,-500),h:0,vh:0});ventU.value=61;dessiner(.016);
   if(!neige.visible||neige.material.map!==txFlocon)throw Error("neige");
   Object.assign(J,{x:0,z:525,y:sol(0,525),h:0,vh:0});dessiner(.016);
   if(!neige.visible||neige.material.map!==txBraise)throw Error("braises");
   for(const feu of [false,true]){
     tornadeLocale=null;delaiTourbillon=.01;
     avancerTourbillon(.05,feu,.9);
     if(!tornadeLocale||tornadeLocale.feu!==feu)throw Error("apparition du tourbillon");
     const x=tornadeLocale.x;
     avancerTourbillon(.5,feu,.9);
     if(Math.abs(x-tornadeLocale.x)+Math.abs(tornadeLocale.dz)<.1)throw Error("trajectoire du tourbillon");
     avancerTourbillon(23,feu,.9);
     if(tornadeLocale)throw Error("fin du tourbillon");
   }
   for(const z of [-295,-275,-245,245,275,295]){
     J.x=25;J.z=z;ambianceRegion();
     if(!herbeLoin.visible)throw Error("limite d’herbe "+z);
     for(let i=0;i<8;i++){semerHerbe(25,z);semerLoin(25,z)}
     if(!herbeLoin.instanceMatrix.array.every(Number.isFinite))throw Error("mise à jour herbe "+z);
   }
 }""")
    tailles = page.evaluate('''async () => {
    const ac = new OfflineAudioContext(1, 20000, 44100);
    return await Promise.all(["meteo-tonnerre","pas-sable","nage-brasse","rive-entree","rive-sortie","magma-entree"].map(async k=>{
      const bytes=Uint8Array.from(atob(ENREGISTREMENTS[k][0]),c=>c.charCodeAt(0));
      return (await ac.decodeAudioData(bytes.buffer)).duration;
    }));
 }''')
    assert len(tailles) == 6 and all(0.1 < t < 10 for t in tailles), tailles
    assert not erreurs, erreurs
    print("Carte, étages, eau, lave, météo, monstres et sons OK")
    navigateur.close()
