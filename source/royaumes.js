const royaumes=(()=>{
  const {bloc:B,groupe:G,reunir}=villages,insigne=villages.insigne();
  const histoires=[
    ["Yrsa","Nous avons tendu une corde de cloche en cloche pendant l’exode. Même aveugles de neige, les enfants ont retrouvé le chemin.","La dernière cloche a sonné hier. Personne ne vit plus là-haut."],
    ["Borin","Nos tailleurs ont gravé dans la craie les noms des disparus de Karhûn.","Ce matin, quelqu’un a barré celui de la princesse."],
    ["Edda","Une source chaude coule sous nos enclumes. Sa vapeur nous a cachés aux prédateurs pendant trois hivers.","Depuis la secousse, le brouillard se lève à la tombée du jour."],
    ["Solvi","Le soleil ne touchait jamais nos fenêtres. Nous avons hissé des miroirs sur la crête.","Un éclat rouge revient de la vallée chaque fois que nous les orientons au sud."],
    ["Mira","Sous la glace repose notre premier village. Les pêcheurs voient encore ses toits.","Une lumière se déplace de maison en maison, même la nuit."],
    ["Thorin","Nous avons fermé le col sur ordre du roi. Mon frère montait la garde de l’autre côté.","Trois coups ont résonné sous la porte. C’était son signal."],
    ["Liv","Cent familles ont offert chacune une lampe pour guider les rescapés.","Une inconnue en a allumé une cent unième et a disparu vers les mines."],
    ["Orvik","Nos mineurs ont percé un filon de pierre noire encore chaud après la chute du ciel.","La poussière sur cette étoffe rouge vient de nos galeries."],
    ["Sigrid","Nos bateaux ont gelé dans le port. Leurs coques ont abrité les derniers arrivants.","Un enfant a dessiné sur le pont une couronne et une route vers le sud."],
    ["Vhaëron, roi des démons","Quand le ciel a brûlé, les hommes ont scellé les portes de leurs cités. Nous, les démons, avons ouvert les nôtres.","Les neuf clans ont livré une parcelle de leur âme à la Fournaise. Tant que mon cœur brûlera, aucun exilé ne sera chassé de Varkhéria."],
    ["Nara","Nous avons semé les dernières graines de la vallée dans les cendres.","Les premières fleurs ont poussé sur les traces des réfugiés."],
    ["Khor","Nos forges ont fondu les chaînes du vieux péage.","Nous en avons fait les arches qui portent la route impériale."],
    ["Sélène","Quand la cendre a voilé le ciel, nos verriers ont enfermé le jour dans des perles d’ambre.","La plus ancienne vient de s’éteindre."],
    ["Rakh","Notre clan a ouvert la faille pour détourner la lave loin de la capitale.","Nos maisons ont brûlé cette nuit-là. Nous avons rebâti sur la coulée."],
    ["Ilyan","Les voyageurs suivaient le reflet de la ville et mouraient de soif.","Nous avons dressé des lanternes pour que les enfants puissent guider les caravanes."],
    ["Asha","Neuf rois condamnèrent le puits pour en garder l’eau. Une enfant en trouva la source.","Depuis, la première coupe est offerte à tout étranger."],
    ["Tarek","Du haut de la tour, ma mère signalait les éruptions avec un drap blanc.","Le jour où la toile a noirci, tout le quartier était déjà à l’abri."],
    ["Veya","La chaleur a changé le sable en verre autour de nos vergers.","Sous les racines vitrifiées, nous avons trouvé un tunnel qui souffle un air glacial."]
  ];
  let proche,plan;
  const camera=new THREE.PerspectiveCamera(48,1,.05,300);
  const braise=lueurMat(0xff9a34),glace=lueurMat(0x9feaff);
  // Un modèle partagé par caste. Les ailes et les jambes restent articulées.
  const modeles=new Map(),facette=new THREE.SphereGeometry(1,14,10),pointe=new THREE.OctahedronGeometry(1);
  const iris=lueurMat(0xffed86),lave=lueurMat(0xff3715),spectre=lueurMat(0xea8bff);
  function demon(parent,j){
    const type=j===0?0:1+Math.floor((j-1)/2)%3;
    const roi=!type,nom=["Vhaëron","Sentinelle de la Fournaise","Succube des cendres","Oni de basalte"][type];
    if(!modeles.has(type)){
      const racine=new THREE.Group(),b=G(racine,0,0,0);
      const noir=0x191320,acier=0x36253e,or=0xf49b36,ivoire=0xffdb9c;
      const peau=[0xb61521,0x73223a,0x7d418c,0x472934][type],feu=type===2?spectre:lave;
      const forme=(m,x,y,z,w,h,d)=>piece(b,facette,m,w,h,d,x,y,z);
      function trait(o,m,u,v,r,t){
        const a=new THREE.Vector3(...u),d=new THREE.Vector3(...v).sub(a);
        const mesh=piece(o,new THREE.CylinderGeometry(t,r,d.length(),7),m,1,1,1,...a.addScaledVector(d,.5).toArray());
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      }
      forme(noir,0,.81,0,.39,.39,.26);
      forme(peau,0,1.22,0,.57,.53,.31);
      forme(noir,0,1.87,0,.37,.41,.31);
      forme(peau,0,1.82,.095,.336,.32,.282);
      forme(noir,0,1.735,.348,.174,.059,.038);
      for(const k of [-1,1]){
        const ligne=(m,x,y,z,X,Y,Z,r,t)=>trait(b,m,[k*x,y,z],[k*X,Y,Z],r,t);
        const jambe=G(racine,k*.21,.72,0);
        piece(jambe,facette,noir,.187,.36,.19,0,-.29,0);
        piece(jambe,facette,acier,.195,.2,.26,0,-.56,.057);
        B(jambe,or,0,-.45,.16,.22,.05,.06);
        reunir(jambe);
        forme(acier,k*.28,1.32,.16,.33,.23,.21);
        ligne(or,.04,1.18,.34,.53,1.46,.27,.026,.046);
        for(let i=0;i<3;i++)ligne(roi?or:acier,.025,.79+i*.118,.255,.34,.91+i*.118,.21,.019,.036);
        forme(roi?noir:acier,k*.59,1.43,0,.33,.247,.32);
        ligne(or,.42,1.51,.23,.82,1.42,.19,.04,.019);
        ligne(peau,.57,1.37,0,.72,1.04,.04,.19,.137);
        ligne(noir,.72,1.08,.04,.78,.76,.14,.196,.127);
        forme(peau,k*.78,.69,.14,.142,.156,.13);
        for(let i=0;i<3;i++)ligne(ivoire,.7+i*.08,.66,.19,.73+i*.07,.51,.25,.034,0);
        for(let i=0;i<(roi?3:1);i++)ligne(noir,.51+i*.12,1.51,0,.66+i*.21,1.96-i*.13,-.08,.118,0);
        ligne(peau,.24,1.86,.03,.55,2,.02,.092,0);
        ligne(noir,.028,1.875,.359,.295,1.977,.256,.052,.079);
        ligne(iris,.045,1.856,.369,.247,1.918,.31,.027,.049);
        ligne(ivoire,.098,1.765,.38,.085,1.669,.395,.03,0);
        ligne(noir,.2,2,.015,.48,2.18,0,.151,.117);
        ligne(roi?or:noir,.48,2.18,0,.55,2.32,-.02,.12,.095);
        ligne(type===3?ivoire:noir,.55,2.32,-.02,type===3?.85:.43,roi?2.77:2.55,.09,.102,0);
        if(roi){
          ligne(or,.17,2.04,.22,.26,2.53,.1,.092,0);
          ligne(or,.04,2.04,.26,.34,2.2,.1,.038,.06);
        }
      }
      piece(b,pointe,feu,.119,.23,.098,0,1.31,.37);
      piece(b,pointe,roi?iris:feu,.057,.127,.046,0,2.043,.317);
      if(roi)piece(b,pointe,or,.115,.34,.084,0,2.28,.19);
      reunir(b);
      if(roi||type===2)for(const k of [-1,1]){
        const aile=G(racine,k*.26,1.42,-.25);
        const points=[[0,0],[.64,.72],[1.12,1.25],[1.99,1.58],[1.78,1.18],[2.25,.25],[1.8,.47],[1.66,-.28],[1.24,.09],[1,-.58],[.72,-.18],[.41,-.8]];
        const contour=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(k*x,y)));
        piece(aile,new THREE.ExtrudeGeometry(contour,{depth:.045,bevelEnabled:false}),type===2?0x671a69:0x9a1022,1,1,1,0,0,0);
        const pt=i=>[k*points[i][0],points[i][1],.06];
        for(let i=0;i<5;i++)trait(aile,noir,pt(i),pt(i+1),.093,.062);
        for(let i of [5,7,9,11]){
          trait(aile,noir,pt(2),pt(i),.068,.022);
          trait(aile,feu,pt(i-1),pt(i),.022,.008);
        }
        reunir(aile);
        if(!roi)aile.scale.setScalar(.43);
      }
      modeles.set(type,racine);
    }
    const g=modeles.get(type).clone();parent.add(g);
    g.scale.setScalar([1.98,1.04,.81,.94][type]);
    if(type===3)g.scale.x*=1.24;
    return {g,nom,pieds:g.children.slice(1,3),ailes:g.children.slice(3),roi};
  }
  function souffle(p,t){
    p.g.children[0].position.y=.019*Math.sin(t*2);
    p.ailes.forEach((a,i)=>a.rotation.y=(i?-1:1)*(.33+.14*Math.sin(t*1.6)));
  }
  function empire(g,blocage){
    const basalte=0x291e32,rouge=0x972d28,or=0xe99938,obsidienne=0x452a40;
    const gemme=new THREE.OctahedronGeometry(1),rng=semence(172,9);
    // Pont du Couronnement, bassins décoratifs protégés par des parapets.
    B(g,basalte,0,0,45.55,10,.24,23);
    for(const k of [-1,1]){
      B(g,braise,k*18,.1,45,26,.21,16);
      for(let j=0;j<90;j++)B(g,j%3?rouge:basalte,k*rng(6,30),.22,rng(38,52),rng(.4,2),.12,rng(.3,1.3));
      for(const x of [5,31]){
        B(g,obsidienne,k*x,.68,45,1.1,1.45,17);
        B(g,or,k*x,1.43,45,1.17,.15,17);
        for(let z=37;z<=53;z+=1.5)blocage(k*x,z,.87);
      }
      for(const z of [37,53]){
        B(g,basalte,k*18,.64,z,27,1.38,1);
        for(let x=5;x<=31;x+=1.5)blocage(k*x,z,.87);
        piece(g,gCyl,or,1.15,.8,1.15,k*5,2,z);
        piece(g,gemme,braise,.8,2,.8,k*5,3.8,z);
      }
      for(let i=0;i<4;i++){
        const x=k*(7+i*9),h=37-i*6,z=-43-i*2;
        piece(g,gCyl,basalte,5,h,5,x,h/2,z);blocage(x,z,5);
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5;
          B(g,j%2?braise:rouge,x+4.94*Math.sin(a),h*.58,z+4.94*Math.cos(a),.8,h*.46,.46).rotation.y=a;
        }
        for(const y of [2,h*.31,h*.88,h])piece(g,gCyl,or,5.4,.74,5.4,x,y,z);
        piece(g,gCone,rouge,5.8,11,5.8,x,h+5.5,z);
        piece(g,gemme,braise,1,3,1,x,h+11,z);
      }
      for(const z of [33,-29]){
        B(g,basalte,k*6,7,z,3.8,14,4);blocage(k*6,z,2.4);
        for(const y of [1,11,14])B(g,or,k*6,y,z,4.2,.46,4.4);
        B(g,rouge,k*6,7,z+2.1,2.4,8,.2);
        piece(g,gemme,braise,1,2,1,k*6,8,z+2.3);
        B(g,or,k*3,14,z,7,.6,2).rotation.z=-k*.48;
      }
    }
    B(g,obsidienne,0,12,-53,73,25,5);
    for(let x=-36;x<=36;x+=2)blocage(x,-52,1.6);
    B(g,rouge,0,14,-48,10,28,4);
    // Dossier en retrait et nervures en relief séparées de la tenture.
    B(g,or,0,2,-44,3.6,4,.65);
    for(const k of [-1,1]){
      B(g,or,k*1.76,3.1,-43.32,.19,6.2,.26);
      piece(g,gemme,braise,.34,.86,.34,k*1.76,6.44,-43.32);
      B(g,or,k*.93,5.77,-43.32,2.52,.16,.28).rotation.z=-k*.67;
    }
    B(g,rouge,0,4.2,-43.74,3.35,2.1,.2);
    piece(g,gemme,or,.64,1,.28,0,5,-43.3);
    B(g,rouge,0,2,-43.35,3,3.5,.4);
    blocage(0,-45,1.65);
    const soleil=new THREE.TorusGeometry(3,.33,8,36);
    piece(g,soleil,braise,1,1,1,0,17,-37);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      piece(g,gemme,or,.48,i%2?1.2:2,.48,4.3*Math.sin(a),17+4.3*Math.cos(a),-37).rotation.z=-a;
    }
  }
  function creer(c){
    const feu=c.feu,cap=feu&&!c.i,g=c.g=G(scene,c.x,c.y,c.z),d=G(g,0,0,0);
    const mur=feu?0x532d35:0x91adbf,toit=feu?0x271e30:0x234462,
      or=feu?0xf9aa41:0xf2da9c,l=feu?braise:glace;
    const rng=semence(c.id,702),lim=cap?45:feu?27:21;
    const blocage=(x,z,r)=>bloquer(c.x+x,c.z+z,r);
    for(let i=-lim;i<=lim;i+=2){
      B(d,toit,0,.055,i,7,.09,1.96);
      for(const k of [-1,1])B(d,or,k*3,.135,i,.12,.04,2);
    }
    const cote=c.i%2?1:-1;
    const rangs=cap?4:feu?3:2;
    for(const k of [-1,1])for(let j=0;j<rangs;j++){
      const x=k*(10+j*10),n=cap?7:feu?5:4;
      for(let m=0;m<n;m++){
        const z=(m-(n-1)/2)*10+rng(-1.5,1.5)+k*(c.i%3);
        if(cap&&j===0&&Math.abs(z)>25||Math.hypot(x,z)>c.r-6||Math.abs(z)<9&&(j===0&&k===cote||j>0&&c.i%2))continue;
        const h=rng(4,6)+(feu&&m%2?3:0),a=G(d,x,0,z,-k*Math.PI/2);
        B(a,mur,0,h/2,0,7,h,6);
        for(const u of [-1,1]){
          B(a,toit,u*3.25,h/2,3,.44,h,.4);
          B(a,l,u*2,2,3.04,1.15,1.55,.12);
          B(a,toit,u*2,2,3.15,.12,1.6,.12);
          if(h>6)B(a,l,u*2,5,3.04,1.15,1.55,.12);
          if(!feu)B(a,0xf4fcff,u*1.94,h+1.23,0,5,.44,7).rotation.z=-u*.59;
          for(const v of [-1,1])blocage(x+u*1.4,z+v*1.7,2);
        }
        B(a,toit,0,1.45,3.1,1.85,2.9,.25);
        B(a,or,0,h,0,7.6,.26,6.6);
        if(feu){
          piece(a,gCyl,toit,3.2,.9,3.2,0,h+.5,0);
          piece(a,gCone,c.i%2?0xa63727:toit,3.26,4,3.26,0,h+2.9,0);
          piece(a,gCone,or,.45,2,.45,0,h+5,0);
        }else for(let t=0;t<6;t++)B(a,toit,0,h+t*.44,0,7-t*1.14,.46,6);
      }
    }
    if(cap)empire(d,blocage);
    else{
    // Portique du conseil et tours de l'empire.
    // Une place latérale ouverte sur la rue centrale, hors des trajets des passants.
    const place=G(d,cote*10,0,0),theme=c.i%3;
    B(place,mur,0,.03,0,11,.12,12);
    for(const k of [-1,1])B(place,or,0,.1,k*5.7,11,.08,.19);
    blocage(cote*10,0,3.35);
    const roche=new THREE.OctahedronGeometry(1);
    if(theme===0){
      // Fontaine gelée ou brasier impérial
      for(let j=0;j<3;j++)piece(place,gCyl,j===1?or:toit,3.4-j*.26,.4,3.4-j*.26,0,.22+j*.38,0);
      piece(place,gCyl,l,2.65,.18,2.65,0,1.21,0);
      for(let j=-2;j<=2;j++){
        const h=(3-Math.abs(j))*(cap?2.3:1.24);
        piece(place,roche,j%2?or:l,.74,h,.74,j*.97,1+h*.65,0).rotation.z=-j*.19;
      }
    }else if(theme===1){
      for(const k of [-1,1]){
        B(place,toit,2*k,4,0,.7,8,.7);
        B(place,or,2*k,6,0,1,.6,1);
      }
      B(place,toit,0,8,0,5.8,.7,1.5);
      piece(place,gCone,or,1.64,3,1.64,0,6,0);
      piece(place,roche,l,.53,.74,.53,0,4.4,0);
    }else{
      for(let j=0;j<3;j++)B(place,j===1?or:toit,0,.35+j*.7,0,6-j,.7,6-j);
      const statue=karhun.nain(place,0,true).g;
      statue.position.y=2.1;statue.rotation.y=-cote*1.1;statue.scale.setScalar(3.2);
    }
    for(const k of [-1,1]){
      const h=cap?23:9+c.i%5;
      B(d,mur,5*k,h/2,-lim,3.8,h,4);
      blocage(5*k,-lim,2.3);
      for(const y of [1,h*.65,h])B(d,or,5*k,y,-lim,4.2,.41,4.4);
      B(d,l,5*k,h*.47,-lim+2.03,.56,h*.31,.18);
      piece(d,gCone,toit,3.1,6,3.1,k*5,h+3,-lim);
      piece(d,gCone,l,.62,3,.62,k*5,h+6,-lim);
      for(let z=-lim+8;z<lim;z+=10){
        B(d,toit,k*4,1.3,z,.32,2.6,.32);B(d,l,k*4,2.8,z,.8,1,.8);
        blocage(k*4,z,.35);
      }
    }
    B(d,toit,0,7,-lim,9,2,2);
    B(d,or,0,8,-lim,10,.3,2.4);
    B(d,l,0,7,-lim+1.15,1.8,1.8,.34).rotation.z=Math.PI/4;
    }
    reunir(d);patine.decor(d,toit,mur,feu);
    c.gens=[];
    for(let j=0;j<=(cap?52:feu?26:16);j++){
      const p=feu?demon(g,cap?j:j+1):karhun.nain(g,j||c.i+13);
      if(!j){p.g.position.set(0,.115,-lim+4);if(!cap)p.g.scale.multiplyScalar(1.15)}
      c.gens.push(p);
    }
    c.info=new THREE.Sprite(insigne);g.add(c.info);c.info.position.set(0,3.8,-lim+4);
    c.lim=lim;
  }
  function maj(dt){
    proche=null;
    for(const c of cites){
      const x=J.x-c.x,z=J.z-c.z,r=Math.hypot(x,z);
      if(r>115||dedans||passage||chroniques.dedans){if(c.g)c.g.visible=false;continue}
      if(!c.g)creer(c);
      c.g.visible=true;c.t=(c.t||0)+dt;
      if(r<c.r&&!s.cites?.[c.nom]){
        (s.cites??={})[c.nom]={};dire(c.nom+" · "+(c.feu?"Empire des Cendrés":"Royaume des nains"),3);sauver();
      }
      c.info.visible=!s.cites?.[c.nom]?.fin;
      c.info.position.y=(c.gens[0].roi?6.6:3.8)+.14*Math.sin(c.t*3);
      c.gens.forEach((p,j)=>{
        if(p.ailes)souffle(p,c.t+j);
        if(c.feu&&!c.i&&j&&j<=6){
          const rang=Math.floor((j-1)/2),k=j%2?1:-1;
          p.g.position.set(k*(3.25+rang*.36),.1,-38.5+rang*3.4);
          p.g.rotation.y=-k*.42;
        }else if(j){
          const a=c.t*.09+2.4*j;
          p.g.position.set((j%2?1:-1)*[2,5.1,15,2.6,feuRue(c)][Math.floor(j/2)%5],.09,(c.feu&&!c.i?25:c.lim-4)*Math.sin(a));
          p.g.rotation.y=Math.cos(a)>0?0:Math.PI;
          p.bras?.forEach((f,i)=>f.rotation.x=-p.pieds[i].rotation.x*.66);
          p.pieds.forEach((f,i)=>f.rotation.x=(i?1:-1)*Math.sin(c.t*7+j)*.5*Math.abs(Math.cos(a)));
        }
        if(Math.hypot(x-p.g.position.x,z-p.g.position.z)<(j?1.9:3.3)&&!proche)
          proche={c,p,j,texte:"Parler à "+(j?p.nom||"un habitant":histoires[c.id][0])};
      });
    }
  }
  const feuRue=c=>c.feu?25:15;
  const proximite=()=>!enPause&&proche;
  const besoin=m=>[3,5,8,12,16,22,32,55,90][m.r];
  const objectif=(c,m)=>RARETES[m.r].nom+" · Vaincre "+besoin(m)+" créatures en "+(c.feu?"zone de feu":"zone de glace")+(m.r>=7?" de nuit":"")+" ("+m.n+"/"+besoin(m)+"). Récompense : "+PIECES[m.k].nom+" "+RARETES[m.r].nom+".";
  function afficher(){
    const {c,j,n,texte}=plan;
    ouvrir('<strong>'+c.nom+" · "+(j?plan.p.nom||"Habitant":histoires[c.id][0])+'</strong><p>'+texte[n]+'</p>'+bouton("cite:suite",n+1<texte.length?"Suite":plan.offre?"Accepter":"Terminer",false,"go")+bouton("fermer","Retour"));
    if(!j&&c.feu&&!c.i)contenu.insertAdjacentHTML("beforeend",bouton("revoir:feu","Revoir le souvenir"));
    contenu.className="conteKar";$("jeu").classList.add("dialogueVillage");
    plan.debut=performance.now();taire();
  }
  function agir(){
    if(!proximite())return false;
    const {c,p,j}=proche,[nom,a,b]=histoires[c.id],m=s.cites[c.nom];
    plan={c,p,j,n:0,texte:j?["Pour entendre l’histoire de "+c.nom+", rejoins "+nom+" au bout de la grande avenue."]:[a,b]};
    if(j&&p.nom&&!c.i)plan.texte=[[
      "Le roi sent chaque pas sur le pont. Approche sans crainte si tu viens demander asile.",
      "Mes ailes portent la cendre des neuf clans. À chaque battement, je me souviens de leur serment.",
      "Le basalte a pris ma peau. Il n’a pas pris ma mémoire. J’ai vu le roi ouvrir les portes aux mortels."
    ][Math.floor((j-1)/2)%3]];
    if(!j&&!m.fin){
      if(m.r===undefined){m.r=tirerRarete();m.n=0;m.k=Object.keys(PIECES)[Math.floor(Math.random()*4)];sauver()}
      if(m.actif)plan.texte=[];
      if(m.n>=besoin(m)){
        if(s.equip[m.k]&&s.inv.length>=SAC_ARMURES)plan.texte.push("Libère une place dans ton sac d’armures avant de revenir.");
        else{
          m.fin=true;const note=recevoirPiece(m.k,m.r);sauver();
          plan.texte.push("Tu as protégé nos routes. Voici ta récompense : "+PIECES[m.k].nom+" "+RARETES[m.r].nom+note);
        }
      }else{plan.texte.push(objectif(c,m));plan.offre=!m.actif}
    }
    afficher();
    if(!j&&c.feu&&!c.i&&!m.souvenir){m.souvenir=true;sauver();souvenirs.lancer(true)}
    return true;
  }
  function clic(v){
    if(!plan||v!=="suite")return;
    if(++plan.n<plan.texte.length)return afficher();
    if(plan.offre){s.cites[plan.c.nom].actif=true;sauver()}
    fermer();
  }
  function fin(){if(plan){plan=null;$("jeu").classList.remove("dialogueVillage")}}
  function cinema(t){
    if(!plan)return false;
    if(!enPause||panneau.hidden||contenu.className!=="conteKar"||auMenu){fin();return false}
    const {c,p,n,debut}=plan,{x,y,z}=p.g.position;
    const k=matchMedia("(prefers-reduced-motion: reduce)").matches?1:doux(0,4,(t-debut)/1000);
    camera.aspect=cam.aspect;camera.updateProjectionMatrix();
    if(p.ailes)souffle(p,c.t+(t-debut)/1000);
    if(p.roi&&n!==1){
      camera.position.set(c.x+1.4-2*k,c.y+2.55,c.z+z+(9-.9*k)*Math.max(1,1.06/cam.aspect));
      camera.lookAt(c.x,c.y+2.55,c.z+z);
    }else if(n===1){
      camera.position.set(c.x+3-6*k,c.y+7,c.z+c.lim-5*k);camera.lookAt(c.x,c.y+4,c.z-c.lim);
    }else{
      camera.position.set(c.x+x+.5-k,c.y+y+1.6*p.g.scale.y,c.z+z+(p.nom?3.9:3)*p.g.scale.y*Math.cos(p.g.rotation.y));
      camera.lookAt(c.x+x,c.y+y+(p.nom?1.32:1.1)*p.g.scale.y,c.z+z);
    }
    const caches=[arsenal,avatarVue,c.info,...(n===1?[]:c.gens.filter((q,i)=>q!==p&&(!p.roi||i>2)).map(q=>q.g))].filter(o=>o?.visible);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{caches.forEach(o=>o.visible=true)}
    return true;
  }
  function chasse(monstre){
    for(const c of cites){
      const m=s.cites?.[c.nom];
      if(m?.actif&&!m.fin&&m.n<besoin(m)&&regionDe(monstre.x,monstre.z)===(c.feu?2:1)&&(m.r<7||METEO.nuit))m.n++;
    }
  }
  function journal(){
    return cites.filter(c=>s.cites?.[c.nom]?.actif&&!s.cites[c.nom].fin)
      .sort((a,b)=>s.cites[b.nom].r-s.cites[a.nom].r)
      .map(c=>{const m=s.cites[c.nom];return ligne(c.nom,m.n>=besoin(m)?"Retourne voir "+histoires[c.id][0]+" au bout de la grande avenue.":objectif(c,m),"")}).join("");
  }
  return {demon,souffle,maj,proximite,agir,clic,fin,cinema,chasse,journal};
})();
