/* Chroniques du chasseur. L'état de la partie suit s, y compris lors du passage en mode test.
   Les rencontres et leurs objets 3D ne sont jamais sérialisés. */
const chroniques=(()=>{
  const noms=["Chasse","Collecte","Boss"];
  const clefs=["chasse","collecte","boss"];
  const rangs=["Chasseur","Veilleur","Pisteur royal","Sentinelle","Fléau des ombres","Éternel"];
  const exploits=[
    ["chasse",25,"Première traque","Pisteur"],
    ["chasse",500,"Cinq cents proies","Fléau des bêtes"],
    ["boss",3,"Têtes couronnées","Régicide"],
    ["boss",30,"Le dernier mot","Briseur de trônes"],
    ["invocations",10,"Premiers liens","Invocateur"],
    ["invocations",100,"La grande meute","Maître des liens"],
    ["armures",8,"Garde-robe","Collectionneur"],
    ["armures",50,"Arsenal complet","Maître armurier"],
    ["cryptes",10,"Sous la terre","Explorateur des profondeurs"],
    ["legendes",5,"Mirages","Chasseur de mythes"]
  ];
  const mesures={chasse:"monstres",boss:"boss",invocations:"invocations",armures:"pièces obtenues",cryptes:"cryptes",legendes:"créatures légendaires"};
  function carnet(){
    if(!s.chroniques){
      const compte=Object.values(s.invoc).reduce((a,b)=>a+b,s.essenceInvocation);
      s.chroniques={rang:0,renom:0,titre:"",obtenus:[],primes:[],sceaux:0,
        compte:{chasse:0,collecte:0,boss:s.chapitre,invocations:compte,
          armures:s.inv.length+Object.values(s.equip).filter(Boolean).length,cryptes:0,legendes:0}};
    }
    return s.chroniques;
  }
  // Jour civil local et semaine du lundi au dimanche, comme les offres de l'armurerie.
  function missions(j=jourDe()){
    const c=carnet(),liste=[];
    for(const hebdo of [0,1]){
      const periode=hebdo?Math.floor((j+3)/7):j,champ=hebdo?"semaine":"jour";
      if(c[champ]?.periode!==periode){
        const n=s.niv,coef=hebdo?4:1;
        const contrats=[6+Math.floor(n/5),8+Math.floor(n/4),1+Math.floor(n/50)].map((base,i)=>{
          const cible=base*coef+(i===2?0:Math.abs(periode+i)%4);
          const valeur=(i===2?2:1)*coef;
          return {id:champ+periode+"-"+i,i,cible,n,fait:0,actif:false,paye:false,
            or:Math.round(45*VENTE[Math.min(9,Math.floor((n-1)/10))]*valeur),
            xp:Math.round((40+30*n)*.22*valeur),objet:hebdo||i===2?Math.min(6,1+Math.floor(n/24)+hebdo):0};
        });
        c[champ]={periode,contrats};
      }
      liste.push(...c[champ].contrats);
    }
    return liste;
  }
  function compter(k,n=1){
    const c=carnet(),avant=c.compte[k];
    c.compte[k]+=n;
    quetes.evenement(k==="invocations"?"invoc":k,null,n);
    if(clefs.includes(k))for(const q of missions()){
      if(q.actif&&clefs[q.i]===k&&q.fait<q.cible){
        q.fait=Math.min(q.cible,q.fait+n);
        if(q.fait===q.cible)dire("Contrat rempli · "+noms[q.i]+" — ouvre le journal",4);
      }
    }
    for(const [type,seuil,nom] of exploits)
      if(type===k&&avant<seuil&&avant+n>=seuil)dire("Succès · "+nom,4);
  }
  // Les lots restent à retirer si une poche est pleine. Ne jamais provoquer de revente automatique.
  function livrer(){
    const c=carnet();
    c.primes=c.primes.filter(p=>{
      if(p.k){
        if(s.equip[p.k]&&s.inv.length>=SAC_ARMURES)return true;
        recevoirPiece(p.k,p.r);
      }else{
        if(!placePour(p.ress))return true;
        if(!remplissage())s.orSac=1;
        s.sac[p.ress]++;
      }
      return false;
    });
  }
  function prime(or,xp,r,ress){
    const c=carnet();
    s.argent+=or;gagnerXp(xp);
    if(r)c.primes.push({k:Object.keys(PIECES)[Math.floor(Math.random()*Object.keys(PIECES).length)],r});
    if(ress)c.primes.push({ress});
    livrer();son("vente",.35);
  }
  const cout=c=>c.rang===0?0:40*c.rang;
  const onglets=["Contrats","Expéditions","Succès","Prestige"];
  const action=(id,t,off=false,style="")=>bouton("journal:"+id,t,off,style);
  const jauge=(v,max)=>`<progress value="${v}" max="${max}"></progress>`;
  const fiche=(nom,desc,btn,barre="")=>`<article><div><strong>${nom}</strong><small>${desc}</small>${barre}</div>${btn}</article>`;
  let page=0,retour="pause";
  function journal(note=""){
    const c=carnet(),qs=missions();
    let h="";
    if(page===0){
      h="<p>Gaspard · « Choisis tes contrats avant de partir. Les compagnons comptent aussi ! »</p>";
      for(let i=0;i<qs.length;i++){
        const q=qs[i],pret=q.fait===q.cible;
        if(i%3===0)h+="<h3>"+(i?"Semaine · lundi à minuit":"Aujourd’hui · jusqu’à minuit")+"</h3>";
        const objectif=["Éliminer des monstres","Ramasser du butin au sol","Vaincre des boss, cryptes incluses"][q.i];
        h+=fiche(noms[q.i]+" · "+q.fait+" / "+q.cible,
          objectif+" · niv. "+q.n+"<br>"+argent(q.or)+" · "+q.xp+" XP · "+RESS[q.i+3][0]+(q.objet?" · Armure "+RARETES[q.objet].nom:""),
          action(q.id,q.paye?"Reçu":pret?"Réclamer":q.actif?"En cours":"Accepter",q.paye||q.actif&&!pret,pret&&!q.paye?"go":""),jauge(q.fait,q.cible));
      }
      h+="<p>Réclame les gains avant le renouvellement, à l’heure locale.</p>";
    }else if(page===1){
      h=expeditions();
    }else if(page===2){
      h="<p>Titre affiché · "+propre(c.titre||"Aucun")+" "+action("aucun","Masquer",!c.titre)+"</p>";
      exploits.forEach(([k,n,nom,titre],i)=>{
        const v=c.compte[k],acquis=c.obtenus.includes(i);
        h+=fiche(nom+" · "+Math.min(n,v)+" / "+n+" "+mesures[k],
          "« "+titre+" » · 1 éclat "+RANGS[i%2].nom,
          action("succes"+i,acquis?(c.titre===titre?"Affiché":"Afficher"):v<n?"Verrouillé":"Réclamer",v<n||c.titre===titre),jauge(v,n));
      });
    }else{
      h=fiche(rangs[c.rang]+" · "+c.rang+" / 5","Bonus permanents · +"+c.rang*3+" % de vie et +"+c.rang*2+" % de dégâts","")+
        "<p>Après le dixième boss, gagne du renom en chassant. Une victoire rapporte 1 point, un boss 8. Chaque rang donne un titre exclusif et un éclat "+RANGS[2].nom+".</p>";
      if(c.rang<5)h+=fiche("Prochain rang · "+rangs[c.rang+1],s.chapitre<10?"Termine les dix zones":c.renom+" de renom · coût "+cout(c),
        action("confirmer","Progresser",s.chapitre<10||c.renom<cout(c),"go"),jauge(c.renom,cout(c)||1));
      for(let i=1;i<=c.rang;i++)h+=fiche(rangs[i],"Titre de prestige",action("rang"+i,"Afficher",c.titre===rangs[i]));
    }
    const pos=contenu.querySelector(".feuillets")?.scrollTop||0;
    ouvrir(`<header><h2>Journal du chasseur</h2>${action("retour","Retour")}</header>
      <nav>${onglets.map((o,i)=>action("page"+i,o,false,page===i?"go":"")).join("")}</nav>
      ${note?"<b role='status'>"+note+"</b>":""}
      ${c.primes.length?fiche("Réserve · "+c.primes.length,"Libère de la place dans le sac ou l’inventaire.",action("livrer","Retirer")):""}
      <div class="feuillets">${h}</div>`);
    contenu.className="journal";
    contenu.querySelector(".feuillets").scrollTop=pos;
  }
  function clic(v){
    const c=carnet();
    if(["pause","profil","gaspard","boutique"].includes(v)){retour=v;page=0;journal();if(v==="gaspard")parlerVoix("Choisis tes contrats avant de partir. Les compagnons comptent aussi !","gaspard");return}
    if(v==="retour"){
      if(retour==="profil")personnage();else if(retour==="gaspard")parler("gaspard");
      else if(retour==="boutique")boutique();else pause();
      return;
    }
    if(/^page[0-3]$/.test(v)){page=+v.slice(-1);journal();contenu.querySelector(".feuillets").scrollTop=0;return}
    if(v==="sortir"&&crypte){sortie();fermer();return}
    if(v==="entrer"&&!crypte&&!evenement&&distance(entree.position)<5){entrer();fermer();return}
    if(v==="ignorer"){fermer();return}
    let note="";
    const q=missions().find(q=>q.id===v);
    if(q&&!q.paye){
      if(!q.actif)q.actif=true;
      else if(q.fait===q.cible){q.paye=true;prime(q.or,q.xp,q.objet,q.i+3);note="Contrat payé · "+argent(q.or)+" et "+q.xp+" XP"}
    }else if(v==="livrer")livrer();
    else if(v==="aucun")c.titre="";
    else if(/^succes\d+$/.test(v)){
      const i=+v.slice(6),[k,n,,titre]=exploits[i];
      if(c.compte[k]>=n){
        if(!c.obtenus.includes(i)){c.obtenus.push(i);s.eclats[i%2]++}
        c.titre=titre;
      }
    }else if(/^rang[1-5]$/.test(v)&&+v[4]<=c.rang)c.titre=rangs[+v[4]];
    else if(v==="sceaux"&&c.sceaux>=3){c.sceaux-=3;s.eclats[1]++;note="Éclat "+RANGS[1].nom+" obtenu"}
    else if(["confirmer","prestige"].includes(v)&&s.chapitre===10&&c.rang<5&&c.renom>=cout(c)){
      if(v==="confirmer"){
        ouvrir("<h2>"+rangs[c.rang+1]+"</h2><p>Dépenser "+cout(c)+" de renom ? Tu gardes tes zones, ton niveau, tes équipements et tes compagnons.</p>"+action("prestige","Confirmer",false,"go")+action("page3","Annuler"));return;
      }
      c.renom-=cout(c);c.rang++;c.titre=rangs[c.rang];s.eclats[2]++;note="Rang obtenu · "+c.titre;
    }
    sauver();journal(note);
  }

  const gardiens=["Sylve, le Loup noir","Silex, roi des sables","Givre, le Sans-Visage","Nacre des eaux mortes","Basalte, le Dévoreur","Le Juge de cuivre","Iris, reine éclatée","Le Sonneur de minuit","Morne, le Geôlier","Le Dernier Rempart"];
  const teintes=[0x65f7cc,0xffcf66,0x83ceff,0xa9ef68,0xff7250,0xffcc88,0xe29fff,0x89ffe6,0xc098ff,0xff8961];
  const distance=p=>Math.hypot(J.x-p.x,J.z-p.z);
  const lieu=p=>(p.z<0?"nord":"sud")+(p.x<0?"-ouest":"-est");
  const libre=(x,z)=>sol(x,z)>EAU+.2&&Math.hypot(x,z)<155&&Math.hypot(x,z)>BASE+8&&
    !voisins(x,z).some(b=>Math.hypot(x-b.x,z-b.z)<b.r+2);
  let crypte=null,evenement=null,delai=hasard(90,180),proche=false,hud=0;
  // Géométrie partagée, sans éclairage dynamique ni textures supplémentaires.
  const entree=new THREE.Group(),salle=new THREE.Group(),coffre=new THREE.Group();
  scene.add(entree,salle);salle.add(coffre);
  salle.visible=coffre.visible=false;
  salle.position.set(ARENE.x,sol(ARENE.x,ARENE.z),ARENE.z);
  const rune=lueurMat(teintes[0]),or=lueurMat(0xffcd6c);
  const anneau=new THREE.TorusGeometry(1,.065,6,24);
  piece(entree,anneau,rune,1.65,1.95,1,0,1.8,0);
  for(const cote of [-1,1]){
    piece(entree,gBoite,0x273333,.7,3.8,.8,2*cote,1.9,0);
    piece(entree,gCone,rune,.38,.95,.38,2*cote,4.2,0);
  }
  piece(entree,gBoite,0x222634,5,.65,1,0,3.9,0);
  const mur=new THREE.CylinderGeometry(21,21,17,24,1,true);
  // Deux textures calculées une seule fois à la première visite, y compris sur téléphone.
  let dallage;
  function decorer(){
    if(dallage)return;
    const solGrave=texture(MOBILE?512:1024,(g,t)=>{
      g.scale(t/1024,t/1024);
      g.fillStyle="#101520";g.fillRect(0,0,1024,1024);
      for(let y=0;y<16;y++)for(let x=0;x<16;x++){
        g.fillStyle=["#252c3b","#212834","#2c3240"][(x*13+y*y)%3];
        g.fillRect(x*64+1,y*64+1,62,62);
      }
      g.translate(512,512);
      for(const r of [62,90,232,240,380,409]){
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle="#bca578";g.lineWidth=r===380?6:2;g.stroke();
      }
      for(let i=0;i<24;i++){
        g.rotate(Math.PI/12);g.fillStyle="#79cbbb";
        g.beginPath();g.moveTo(0,384);g.lineTo(9,395);g.lineTo(0,405);g.lineTo(-9,395);g.fill();
        if(i%3===0){
          g.strokeStyle="#daba79";g.beginPath();g.moveTo(-25,58);g.lineTo(0,205);g.lineTo(25,58);g.stroke();
        }
      }
    });
    dallage=piece(salle,gPlan,new THREE.MeshBasicMaterial({map:solGrave,fog:false}),44,44,1,0,.045,0);
    dallage.rotation.x=-Math.PI/2;
    const arches=texture(256,(g,t)=>{
      g.fillStyle="#101320";g.fillRect(0,0,t,t);
      for(let y=0;y<16;y++)for(let x=-1;x<4;x++){
        g.fillStyle=y%2?"#272937":"#222432";g.fillRect(x*64+y%2*32,y*16,63,15);
      }
      g.beginPath();g.moveTo(44,256);g.lineTo(44,142);g.quadraticCurveTo(44,102,128,73);
      g.quadraticCurveTo(212,102,212,142);g.lineTo(212,256);
      g.fillStyle="#10121f";g.fill();g.lineWidth=4;g.strokeStyle="#6e635b";g.stroke();
      g.translate(128,140);g.rotate(Math.PI/4);g.strokeStyle="#e0b766";g.strokeRect(-15,-15,30,30);
    });
    arches.wrapS=THREE.RepeatWrapping;arches.repeat.x=12;
    piece(salle,mur,new THREE.MeshBasicMaterial({map:arches,side:THREE.BackSide,fog:false}),1,1,1,0,7,0);
  }

  piece(salle,gCyl,0x15162b,22,.5,22,0,15,0);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=19*Math.sin(a),z=19*Math.cos(a);
    piece(salle,gCyl,0x343448,1,14,1,x,6,z);
    piece(salle,gBoite,rune,.3,4,.3,x*.94,3,z*.94);
  }
  piece(coffre,gBoite,0x422718,2.4,1.4,1.6,0,.7,0);
  piece(coffre,gBoite,or,2.5,.18,1.7,0,1,0);
  piece(coffre,gCone,or,.4,1,.4,0,2.4,0);
  function placer(){
    for(let i=0;i<180;i++){
      const a=s.ici*2.4+i*.21,r=74+(i*17+s.ici*5)%58,x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(!libre(x,z))continue;
      entree.position.set(x,sol(x,z),z);entree.rotation.y=Math.atan2(-x,-z);break;
    }
    rune.color.setHex(teintes[s.ici]);entree.visible=false;proche=false;
  }
  // Variante locale : les matériaux sont partagés par teinte, les statistiques
  // du bestiaire et des monstres déjà présents restent intactes.
  function variante(type,x,z,taille,peau,lueur){
    const t=TYPES[type];
    return ajouter(type,x,z,{...t,peau,lueur,ech:t.ech*taille,r:t.r*taille,haut:t.haut*taille});
  }
  function marque(m,nom,coef,boss,pouvoir){
    m.special=true;m.boss=boss;m.t={...m.t,nom};m.pv=m.max=m.max*coef;
    m.colere=true;m.y=sol(m.x,m.z);m.g.position.y=m.y;
    m.jauge.material.color.setHex(boss?0xffc15c:teintes[s.ici]);
    if(boss){m.barre.scale.set(3,1.6,1);m.sort=pouvoir;m.delaiSort=3}
    const halo_=piece(m.barre,anneau,boss?or:rune,.14,.24,.1,0,.4,0);
    halo_.rotation.z=.785;
    return m;
  }
  function typeSol(i){
    const l=zone().monstres.filter(k=>!TYPES[k].vole);
    return l[i%l.length]||"loup";
  }
  const formesGardiens=["loupspectre","scorpion","yeti","croco","golemlave","gardienpierre","aracristal","goule","demon","cerbere"];
  function vague(){
    const etape=++crypte.etape,chef=etape===3,n=chef?1:etape+1;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*6,type=chef?formesGardiens[s.ici]:typeSol(i+etape);
      const m=variante(type,x,ARENE.z-9,chef?1.65:etape===1?.9:1.15,
        chef?teintes[s.ici]:etape===1?0x493961:0x466284,chef?0x493257:0x193050);
      const nom=chef?gardiens[s.ici]:["","Ombre","Sentinelle"][etape]+" · "+m.t.nom;
      marque(m,nom,chef?(220+32*s.ici)/m.t.pv:1+etape*.2,chef,s.ici%3);
      m.t.vit*=etape===1?1.18:.93;m.deg*=chef?16/m.t.deg:.72;
      if(etape===2){m.sort=2;m.delaiSort=4+i*2}
    }
    dire(chef?gardiens[s.ici]:"Crypte · vague "+etape+" / 3",3);
  }
  function purgerTirs(){
    guerir();while(boules.length)eteindre(0);
    jets.splice(0).forEach(j=>{scene.remove(j.s);reserve.push(j.s)});
    effetsDon.splice(0).forEach(oublierDon);annulerMonture();
  }
  function defier(){
    if(test||crypte||dedans||!chefAttendu()||J.vie<=0)return;
    effacer();
    s.essaiBoss=s.chapitre+1;
    entrer(true);sauver();
  }
  const aura=new THREE.Group(),eclat=lueurMat(0x55ccff);
  salle.add(aura);aura.visible=false;
  const cercle=new THREE.TorusGeometry(1,.012,5,48);
  for(const a of [-.6,.6]){
    const o=piece(aura,cercle,eclat,1,1,1,0,0,0);
    o.rotation.x=Math.PI/2+a;
  }
  function garde(m,dt){
    m.repit-=dt;
    if(m.repit<=0){
      m.repit=16;m.garde=6;
      m.ecu=s.chapitre%2?0:Math.ceil(m.max*.12);
      gerbe(m.x,m.y+1,m.z,m.ecu?0x55ccff:0xffb050,32,4,.4);
    }
    m.garde=Math.max(0,m.garde-dt);
    if(!m.garde)m.ecu=0;
    aura.visible=m.garde>0;
    if(aura.visible){
      eclat.color.setHex(m.ecu?0x55ccff:0xffb050);
      aura.position.set(m.x,m.y-salle.position.y+m.t.haut*.45,m.z-ARENE.z);
      aura.rotation.y+=dt*1.6;aura.scale.setScalar(m.t.r*1.24);
    }
    $("duelNom").textContent=m.t.nom+" · "+Math.ceil(m.pv)+" / "+m.max;
    $("duelPv").style.width=100*m.pv/m.max+"%";
    $("duelEtat").textContent=m.garde?(m.ecu?"Bouclier · "+Math.ceil(m.ecu):"Défense +60 %")+" · "+Math.ceil(m.garde)+" s":
      (s.chapitre%2?"Défense":"Bouclier")+" · "+Math.ceil(m.repit)+" s";
  }
  function entrer(duel=false){
    purgerTirs();
    decorer();
    const exterieur=[secteursDecor,herbe,fleurs,neige,decorFlaques,...coffresArmure.map(c=>c.g)].filter(o=>o.visible);
    for(const o of exterieur)o.visible=false;
    crypte={duel,exterieur,etape:0,x:J.x,z:J.z,monstres,alpha,butins,attente:0};
    for(const m of monstres)scene.remove(m.g,m.barre);
    for(const b of butins)scene.remove(b.m);
    monstres=[];alpha=null;butins=[];
    salle.visible=true;entree.visible=false;
    Object.assign(J,{x:0,z:ARENE.z+10,y:sol(0,ARENE.z),yaw:Math.PI,pitch:0});
    if(compagnon)faireVenir(compagnon);
    if(!duel){vague();return}
    Object.assign(J,{h:0,vh:0,invu:2,end:endMax(),nage:false});
    $("jeu").classList.remove("nage");
    rune.color.setHex(teintes[s.chapitre]);
    alpha=ajouter(ZONES[s.chapitre].chef,0,ARENE.z-8);
    alpha.max=alpha.pv=Math.round(alpha.max*(s.chapitre<2?4:3));
    alpha.y=sol(alpha.x,alpha.z)+(alpha.t.vole||0);
    alpha.g.position.y=alpha.y;alpha.colere=true;alpha.repit=5;alpha.garde=0;
    $("duelHud").hidden=false;garde(alpha,0);
    dire("Arène · "+alpha.t.nom,3);
  }
  function sortie(){
    if(!crypte)return;
    const gains=crypte.duel&&!alpha?butins.map(b=>b.i):[];
    aura.visible=false;$("duelHud").hidden=true;rune.color.setHex(teintes[s.ici]);
    purgerTirs();
    monstres.slice().forEach(retirer);
    for(const b of butins)scene.remove(b.m);
    for(const o of crypte.exterieur)o.visible=true;
    ({monstres,alpha,butins}=crypte);
    for(const m of monstres)scene.add(m.g,m.barre);
    for(const b of butins)scene.add(b.m);
    Object.assign(J,{x:crypte.x,z:crypte.z,y:sol(crypte.x,crypte.z),invu:2});
    if(compagnon)faireVenir(compagnon);
    for(const i of gains)lacherButin(i,J.x+hasard(-1,1),J.z+hasard(-1,1));
    coffre.visible=salle.visible=false;crypte=null;proche=true;
  }
  function limiter(o){
    if(!crypte)return;
    const d=Math.hypot(o.x,o.z-ARENE.z);
    if(d>16){o.x*=16/d;o.z=ARENE.z+(o.z-ARENE.z)*16/d}
  }
  function effacer(){
    sortie();
    if(evenement){
      for(const m of evenement.groupe)if(monstres.includes(m))retirer(m);
      evenement=null;delai=hasard(150,300);
    }
    $("suivi51").textContent="";
  }
  function apparition(genre){
    if(evenement||crypte)return;
    const invasion=genre===0,legende=genre===1,n=invasion?(MOBILE?4:6):1;
    const nom=["Invasion des cendres","La Bête d’or","Le Dévoreur d’aube","La Veuve céleste"][genre];
    const groupe=[];
    for(let i=0;i<72&&groupe.length<n;i++){
      const a=i*2.4,r=22+i%9,x=J.x+r*Math.cos(a),z=J.z+r*Math.sin(a);
      if(!libre(x,z))continue;
      const type=invasion?typeSol(groupe.length):["","loupneige","garde","araignee"][genre];
      const m=variante(type,x,z,invasion?1:1.6,legende?0xffd45e:0xf29381,legende?0x995512:0x560812);
      marque(m,nom,invasion?.75:(legende?130:240)/m.t.pv,!invasion,genre%3);
      m.deg*=invasion?.58:14/m.t.deg;groupe.push(m);
    }
    if(!groupe.length){delai=10;return}
    evenement={genre,nom,groupe,n:groupe.length,temps:invasion?90:legende?65:120};
    dire(nom+" · suis les points dorés sur la minicarte !",5);
  }
  // Trois attaques annoncées. Le joueur peut esquiver avant la résolution.
  function pouvoir(m,dt){
    if(m.sort===undefined)return;
    if(m.piege){
      const p=m.piege;
      if((p.t-=dt)>0)return;
      m.piege=null;
      gerbe(p.x,sol(p.x,p.z)+.4,p.z,0xff9554,14,4,.4);
      if(distance(p)<p.r&&Math.hypot(J.x,J.z)>BASE&&J.invu<=0&&(J.h||0)<2){
        blesser(m.deg*.7,1);degatsFlash=.6;J.invu=.45;
        if(m.sort===0)m.pv=Math.min(m.max,m.pv+m.max*.06);
        if(m.sort===1)J.end=Math.max(0,J.end-35);
        if(m.sort===2)J.vh=7;
      }
    }else if(distance(m)<26&&(m.delaiSort-=dt)<=0){
      const x=m.sort===2?m.x:J.x,z=m.sort===2?m.z:J.z,r=[4,5,7][m.sort];
      m.piege={x,z,r,t:1.45};m.delaiSort=7;
      cercle_(x,z,r,0xff7554,1.45);
      dire(["Siphon · quitte le cercle !","Éclipse · protège ton endurance !","Séisme · éloigne-toi !"][m.sort],1.4);
    }
  }
  function victoire(m){
    const c=carnet();
    compter("chasse");if(m.boss)compter("boss");
    if(s.chapitre===10)c.renom+=m.boss?8:1;
    if(!m.special)return;
    if(crypte){crypte.attente=2;return}
    if(!evenement)return;
    const e=evenement;
    e.groupe=e.groupe.filter(n=>n!==m);
    if(e.groupe.length)return;
    if(e.genre===1)compter("legendes");
    const nb=e.genre<2?1:2;
    c.sceaux+=nb;
    prime(Math.round(95*VENTE[s.ici]),0,0,e.genre===1?5:3);
    dire(e.nom+" · +"+(nb===1?"1 sceau astral":"2 sceaux astraux")+" · "+argent(Math.round(95*VENTE[s.ici])),5);
    effacer();
  }
  function expeditions(){
    const c=carnet();
    if(crypte?.duel)return fiche("Arène · "+alpha?.t.nom,"",action("sortir","Abandonner"));
    let h=fiche("Crypte · "+zone().court,"Cherche l’arche lumineuse au "+lieu(entree.position)+" du village, à environ "+Math.round(Math.hypot(entree.position.x,entree.position.z)/10)*10+" m. Trois vagues puis un coffre.",
      crypte?action("sortir","Abandonner"):"");
    h+=fiche(evenement?evenement.nom:"Rencontres sauvages",evenement?etat():"Chasse hors du village pour attirer une invasion, une créature légendaire ou un boss errant. Évite les cercles rouges. Une rencontre se termine au changement de zone ou à la mort.","");
    return h+fiche("Sceaux astraux · "+c.sceaux,"Butin exclusif des rencontres. Trois sceaux contre un éclat épique.",action("sceaux","Échanger",c.sceaux<3));
  }
  function etat(){
    if(crypte?.duel)return "Arène · "+(alpha?.t.nom||"");
    if(crypte)return coffre.visible?"Rejoins le coffre au centre":(monstres[0]?.t.nom||"Accalmie")+" · "+crypte.etape+"/3";
    if(evenement){
      const m=evenement.groupe[0],d=Math.ceil(distance(m));
      return evenement.nom+" × "+evenement.groupe.length+" · "+Math.ceil(evenement.temps)+" s"+(d>40?" · "+d+" m":"");
    }
    if(entree.visible)return "Crypte · "+Math.ceil(distance(entree.position))+" m";
    const q=missions().find(q=>q.actif&&!q.paye&&q.fait<q.cible);
    return q?noms[q.i]+" · "+q.fait+"/"+q.cible:"";
  }
  function avancer(dt){
    if(crypte?.duel){
      if(!alpha){sortie();return}
      garde(alpha,dt);if($("suivi51").textContent)$("suivi51").textContent="";return;
    }
    if(!test&&!crypte&&!enPause&&!auMenu&&!dedans&&!passage&&!intro&&chefAttendu()&&s.essaiBoss!==s.chapitre+1){
      defier();return;
    }
    if(crypte){
      for(const m of monstres)pouvoir(m,dt);
      if(!monstres.length&&!coffre.visible&&(crypte.attente-=dt)<=0){
        if(crypte.etape<3)vague();
        else{coffre.visible=true;dire("La crypte est libérée ! Rejoins le coffre doré au centre.",5)}
      }
      if(coffre.visible&&distance(ARENE)<2.6){
        const r=Math.min(6,2+Math.floor(s.ici/2)),gain=Math.round(160*VENTE[s.ici]);
        compter("cryptes");prime(gain,0,r,4);s.eclats[0]++;
        sortie();sauver();dire("Crypte · "+argent(gain)+" · armure "+RARETES[r].nom+" · cristal et éclat rare",6);
      }
    }else{
      const d=distance(entree.position);entree.visible=d<34;
      if(d>7)proche=false;
      if(evenement){
        for(const m of evenement.groupe)pouvoir(m,dt);
        if((evenement.temps-=dt)<=0){effacer();dire("La rencontre a pris fin.",3)}
      }else if(d<4&&!proche){
        proche=true;retour="pause";page=1;
        ouvrir("<h2>Crypte de "+zone().court+"</h2><p>"+gardiens[s.ici]+" garde le coffre. Survis à trois vagues et rejoins le centre. Tu peux te replier depuis le journal.</p>"+action("entrer","Franchir le seuil",false,"go")+action("ignorer","Continuer la chasse"));
      }else if(d>7&&Math.hypot(J.x,J.z)>BASE+6&&(delai-=dt)<=0)apparition(Math.floor(Math.random()*4));
    }
    if((hud-=dt)<=0){hud=.35;$("suivi51").textContent=etat()}
  }
  return {defier,get duel(){return !!crypte?.duel},clic,compter,victoire,avancer,limiter,placer,effacer,apparition,
    get dedans(){return !!crypte},get porte(){return entree},get rencontre(){return evenement}};
})();
