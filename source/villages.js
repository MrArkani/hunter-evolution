// Les identifiants de village, résident et contrat sont stables dans les sauvegardes.
const villages=(()=>{
  const noms=("Éloi Lise Robin Alba Maël Oria Côme Agathe Marin Liv Basileia Aude Noé Flora Abel Irène Paul Lucie Colin Ninon Jules Yara Rémi Zora Hugo Jade Simon Aline Émile Iris Tom Lune Gildas Alix Sacha Emma Max Rose Malo Azur Loïc Zoé Axel Mia Yann Nola Félix Alma Nils Faye").split(" ");
  const gens=[],perdus=new Map();
  const etat=()=>s.hameaux??={vus:{},missions:{}};
  const couleurs=[0x216c66,0xbd4d38,0x555491,0x984664,0x417044,0xcc832d];
  const bois=0x613720,pierre=0x867971,or=0xffc25a;
  const bloc=(g,c,x,y,z,w,h,d)=>piece(g,gBoite,c,w,h,d,x,y,z);
  const groupe=(parent,x,y,z,a=0)=>{
    const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=a;return g;
  };
  // Regrouper les surfaces fixes par matériau pour limiter les appels WebGL.
  function reunir(g){
    g.updateWorldMatrix(true,true);
    const inverse=g.matrixWorld.clone().invert(),lots=new Map();
    g.traverse(o=>{
      if(!o.isMesh)return;
      if(!lots.has(o.material))lots.set(o.material,[]);
      lots.get(o.material).push(o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld)));
    });
    g.clear();
    for(const [m,l] of lots){
      const o=new THREE.Mesh(fusion(l),m);o.castShadow=o.receiveShadow=true;g.add(o);
    }
  }
  function toit(g,c,y,w,d){
    for(const k of [-1,1]){
      const pan=bloc(g,c,k*w*.25,y,0,w*.61,.21,d);pan.rotation.z=-k*.55;
      bloc(g,bois,k*w*.5,y-w*.15,0,.15,.19,d);
    }
    bloc(g,bois,0,y+w*.15,0,.23,.22,d+.12);
  }
  // Chaque case de dix mètres donne sur une rue. X et Z sont en mètres.
  // Les jardins, les placettes et les croisements restent libres de maisons.
  function tracer(v){
    const petit=v.n===4;
    const plans=[
      [[-5,5],[5,5],[5,-5],[-14,-5]],
      [[-5,5],[5,-5],[14,-5],[-5,14]],
      [[-5,5],[5,5],[-14,5],[5,14]],
      [[5,-5],[-5,5],[5,5],[5,-14]],
      [[5,-5],[-5,5],[5,5],[14,5],[-14,5],[-5,-14],[5,-14]],
      [[5,-5],[-5,5],[5,5],[14,-5],[14,5],[-5,14],[5,14]],
      [[5,-5],[-5,5],[5,5],[-14,-5],[-14,5],[5,-14],[14,5]],
      [[5,-5],[-5,5],[5,5],[15,-5],[15,5],[-15,5],
       [-5,-15],[5,-15],[-5,15],[5,15],[-14,14],[14,-14]],
      [[5,-5],[-5,5],[5,5],[15,-5],[-15,-5],[15,5],
       [-5,-15],[5,-15],[-5,15],[5,15],[-14,-14],[14,14]]
    ];
    const variante=[0,4,1,7,2,5,3,6,0,4,8,1][v.id];
    const signe=v.id%3===0?-1:1,rotation=[0,.19,-.12,.08,-.28,1.42,.09,-.18,1.23,.27,-.23,-.33][v.id];
    function point(x,z){
      x*=signe;
      return [x*Math.cos(rotation)+z*Math.sin(rotation),z*Math.cos(rotation)-x*Math.sin(rotation)];
    }
    const rng=semence(786,v.id);
    v.fontaine=[1,3,5,8,10].includes(v.id);
    v.place=point(-5,-5);
    // L'étal occupe un bord de la place, à l'écart de la fontaine.
    v.etal=petit?null:point(-8,-5);
    v.rotation=rotation;v.signe=signe;
    v.maisons=plans[variante].map(([x,z],i)=>{
      const versX=Math.abs(x)>10&&Math.abs(z)<10&&i%2===0;
      const a=versX?-Math.sign(x)*Math.PI/2:z<0?0:Math.PI;
      const [X,Z]=point(x+rng(-.32,.32),z+rng(-.32,.32));
      return [X,Z,rotation+a*signe+rng(-.075,.075)];
    });
    const noeuds=new Map();v.rues=[];
    function carrefour(x,z){
      const cle=x+","+z;
      if(!noeuds.has(cle)){
        const [X,Z]=point(x,z);
        noeuds.set(cle,{x:X,z:Z,voisins:[]});
      }
      return noeuds.get(cle);
    }
    function rue(x,z,u,w,l){
      const a=carrefour(x,z),b=carrefour(u,w);
      a.voisins.push(b);b.voisins.push(a);v.rues.push({a,b,l});
    }
    const bout=20;
    for(const k of [-1,1]){
      rue(0,0,k*10,0,3.8);rue(k*10,0,k*bout,0,3.1);
      rue(0,0,0,k*10,2.85);rue(0,k*10,0,k*bout,2.45);
      for(const j of [-1,1]){

        rue(0,j*10,k*10,j*10,1.95);
        rue(k*10,0,k*10,j*10,2.2);
        rue(k*10,j*10,k*20,j*10,2.5);
        rue(k*10,j*10,k*10,j*20,2.2);
      }
    }
    // Faubourgs et quais. Laisser des trouées différentes dans chaque bourg.
    for(const k of [-1,1]){
      rue(0,20*k,0,31*k,3);
      rue(20*k,0,31*k,0,3);
      for(const j of [-1,1]){
        rue(k*10,j*20,0,j*20,2.4);
        rue(-20*k,j*10,-30*k,j*10,2.5);
        if(k<0)rue(-20,j*10,-20,0,2.4);
        rue(k*10,j*20,k*10,j*30,2.1);
      }
    }
    let libres=0;
    for(const x of [-25,-15,-5,5,15,25])for(const z of [-25,-15,-5,5,15,25]){
      const [X,Z]=point(x,z);
      if(Math.hypot(x,z)>29.5||Math.hypot(X-v.place[0],Z-v.place[1])<6||
         v.maisons.some(([u,w])=>Math.hypot(u-X,w-Z)<6))continue;
      if(rng(0,1)<.25&&libres<5){libres++;continue}
      const a=x===25?Math.PI/2:Math.abs(x)===25?-Math.sign(x)*Math.PI/2:z<0?0:Math.PI;
      v.maisons.push([...point(x+rng(-.46,.46),z+rng(-.46,.46)),rotation+a*signe+rng(-.14,.14)]);
    }
    // Vergers et potagers dans les parcelles libres, sans empiéter sur les rues.
    const jardins=v.jardins=[];
    for(const u of [-15,-5,5,15])for(const w of [-15,-5,5,15]){
      const [x,z]=point(u,w);
      if(Math.hypot(x,z)>v.r-2.7||Math.hypot(x-v.place[0],z-v.place[1])<6||
         v.maisons.some(([u,w])=>Math.hypot(u-x,w-z)<6))continue;
      jardins.push([x,z]);
    }
    for(const [x,z] of v.jardins)bloquer(v.x+x-1.36*Math.cos(v.rotation),v.z+z+1.36*Math.sin(v.rotation),.28);
    v.cachettes=v.rues.filter(r=>r.b.voisins.length===1).slice(0,4).map(r=>r.b);
  }
  function solVillage(v,g){
    // Une seule couche pour les pavés, sans scintillement aux intersections.
    const rayon=v.r+1;
    const tx=texture(512,(c,n)=>{
      const rng=semence(v.id,267);
      c.translate(n/2,n/2);c.scale(n/(rayon*2),n/(rayon*2));
      c.lineCap="round";
      for(const {a,b,l} of v.rues){
        c.beginPath();c.moveTo(a.x,a.z);
        const virage=rng(-.47,.47);
        c.quadraticCurveTo((a.x+b.x)/2+virage,(a.z+b.z)/2-virage,b.x,b.z);
        c.strokeStyle="#af9164";c.lineWidth=l+.28;c.stroke();
        c.strokeStyle="#dbc290";c.lineWidth=l;c.stroke();
      }
      // Les sorties en terre se fondent progressivement dans la prairie.
      c.globalCompositeOperation="destination-out";
      for(const {a,b} of v.rues)if(b.voisins.length===1){
        const f=c.createRadialGradient(b.x,b.z,1,b.x,b.z,5.6);
        f.addColorStop(0,"#000");f.addColorStop(1,"#0000");
        c.fillStyle=f;c.fillRect(b.x-6,b.z-6,12,12);
      }
      c.globalCompositeOperation="source-over";
      c.save();c.translate(...v.place);c.rotate(-v.rotation);
      c.fillStyle="#a08b75";c.fillRect(-4.3,-4.3,8.6,8.6);
      for(let j=0;j<13;j++)for(let i=0;i<10;i++){
        c.fillStyle=["#d9c6a9","#c4ac92","#ecd9bc","#cebca5"][Math.floor(rng(0,4))];
        c.fillRect(-4.2+i*.84,-4.2+j*.65,.78,.59);
      }
      c.restore();c.globalCompositeOperation="source-atop";
      for(let i=0;i<4400;i++){
        c.fillStyle=i%2?"#74533325":"#fff7ce38";
        c.fillRect(rng(-rayon,rayon),rng(-rayon,rayon),rng(.08,.38),.09);
      }
    });
    const plan=new THREE.PlaneGeometry(2*rayon,2*rayon);
    plan.rotateX(-Math.PI/2);plan.translate(0,.044,0);
    const m=new THREE.Mesh(plan,new THREE.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false}));
    m.receiveShadow=true;g.add(m);
  }
  function place(v,g){
    const [x,z]=v.place,h=groupe(g,x,0,z,v.rotation);
    if(v.fontaine){
      for(const [r,y,e,c] of [[2,.14,.26,pierre],[1.81,.32,.28,0xcac1ab],[1.58,.48,.06,0x369cba],[.34,1,.98,pierre],[.91,1.48,.21,0xe7d2ab],[.78,1.6,.05,0x68cddd],[.18,1.93,.7,0xb19872]]){
        piece(h,gCyl,c,r,e,r,0,y,0);
      }
      piece(h,gBoule,or,.27,.27,.27,0,2.32,0);
      // Filets d'eau en arcs et éclaboussures mobiles.
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,chemin=[];
        for(let i=0;i<=10;i++){
          const t=i/10,r=.76+.62*t;
          chemin.push(new THREE.Vector3(Math.cos(a)*r,1.6+.6*t-1.67*t*t,Math.sin(a)*r));
        }
        h.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chemin),12,.046,5,false),mat(0x9fe5f5)));
      }
    }else{
      piece(h,gCyl,pierre,1.22,.91,1.22,0,.46,0);
      piece(h,gCyl,0x317d92,1,.04,1,0,.93,0);
      for(const k of [-1,1])bloc(h,bois,k,1.6,0,.15,2.3,.15);
      toit(h,v.toit,2.85,3,2.4);
    }
    for(const k of [-1,1]){
      bloc(h,bois,0,.54,k*3.35,2.9,.16,.66);
      bloc(h,bois,0,1.04,k*3.63,2.9,.35,.13);
      for(const j of [-1,1])bloc(h,bois,j,.52,k*3.59,.18,1,.18);
    }
    if(v.etal){
      const [X,Z]=v.etal,stand=groupe(g,X,0,Z,v.rotation+v.signe*Math.PI/2);
      bloc(stand,bois,0,.45,0,3,.9,1.2);
      for(const k of [-1,1])bloc(stand,bois,k*1.36,1.4,0,.1,2.8,.1);
      for(let i=-3;i<=3;i++){
        bloc(stand,i%2?0xffe6b4:v.toit,i*.48,2.51,0,.48,.12,2.1).rotation.x=.22;
        piece(stand,gBoule,i%2?0xbc3c22:0x84aa42,.21,.23,.22,i*.4,1.05,.1);
      }
    }
  }
  // Chaque habitant chemine de carrefour en carrefour sur le réseau dessiné au sol.
  function avancer(p,dt){
    const g=p.g;
    if(!p.route){
      const {a,b}=p.v.rues[(p.j*5+p.v.id)%p.v.rues.length];
      p.route={a,b,k:.28+.095*(p.j%5),pause:0,vitesse:1.04+.095*(p.id%6),pas:0,tour:0};
    }
    const r=p.route;
    const interpelle=p.place&&Math.hypot(g.position.x-J.x,g.position.z-J.z)<2.75;
    r.pause=Math.max(0,r.pause-dt);
    const marche=!interpelle&&!r.pause;
    if(marche){
      r.k+=dt*r.vitesse/Math.hypot(r.b.x-r.a.x,r.b.z-r.a.z);
      r.pas+=dt*r.vitesse*4.9;
      if(r.k>=1){
        const suite=r.b.voisins.filter(n=>n!==r.a);
        r.tour++;
        const cible=suite.length?suite[(p.id+r.tour)%suite.length]:r.a;
        if(!suite.length||r.tour%3===1)r.pause=1.6+(p.id%4)*.68;
        r.a=r.b;r.b=cible;r.k=0;
      }
    }
    const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,angle=Math.atan2(dx,dz);
    const voie=.48*Math.sin(Math.PI*r.k);
    const x=r.a.x+dx*r.k+voie*Math.cos(angle),z=r.a.z+dz*r.k-voie*Math.sin(angle);
    const pas=marche?Math.sin(r.pas):0;
    g.position.set(p.v.x+x,p.v.y+.05+.043*Math.abs(pas),p.v.z+z);
    const cible=interpelle?Math.atan2(J.x-g.position.x,J.z-g.position.z):angle;
    g.rotation.y=p.place?g.rotation.y+angleCourt(cible-g.rotation.y)*Math.min(1,dt*9):cible;
    p.place=true;
    p.tete.rotation.y=.13*Math.sin(temps*1.6+p.id);
    if(p.v.id===5){
      g.position.y+=.4+.064*Math.sin(temps*3+p.id);
      for(const k of [0,1])g.children[6+k].rotation.y=(k?1:-1)*(.49+.43*Math.sin(temps*10+p.id));
    }
    if(p.v.id===9)for(const k of [0,1])g.children[6+k].rotation.x=(k?-1:1)*pas*.39;
    p.jambes.forEach((j,i)=>{
      const sens=i?1:-1;
      j.rotation.x=sens*pas*.43;p.bras[i].rotation.x=-sens*pas*.34;
    });
  }
  // Repères des quartiers. Le pied du bâtiment reste dans son emprise de collision.
  function couronner(h,v,i,y){
    const c=v.toit,style=v.id,tour=i%6===0;
    const rond=(m,x,z,t,r,H)=>piece(h,gCyl,m,r,H,r,x,t,z);
    const fleche=(m,t,r,H)=>piece(h,gCone,m,r,H,r,0,t,0);
    const courbe=[1,3,4,5,7,9,10].includes(style);
    if(courbe){
      bloc(h,bois,0,y,0,5.25,.25,4.96);
      const H=style===4?1.7:style===9?3:2.35;
      if([3,7,10].includes(style)){
        rond(pierre,0,0,y+.34,2.38,.68);
        piece(h,gBoule,i%3===0?or:c,2.56,H,2.56,0,y+.61,0);
        rond(or,0,0,y+.62,2.62,.16);
      }else{
        fleche(c,y+H/2,3.8,H);
        fleche(style===5?0xd586bc:c,y+H*.79,2.8,H*.82);
        if(style===1||style===5)for(let k=0;k<8;k++){
          const a=k*Math.PI/4,f=groupe(h,0,y,0,a);
          piece(f,gBoule,k%2?c:style===1?0x569b54:0xbb87cc,.79,.24,1.98,0,1.06,1.52).rotation.x=.55;
        }
      }
      rond(or,0,0,y+H+.74,.075,1.28);
      piece(h,gBoule,or,.225,.32,.225,0,y+H+1.24,0);
    }else{
      for(let j=0;j<6;j++)bloc(h,bois,0,y+j*.21,0,4.8-j*.68,.23,4.38);
      toit(h,c,y+.69,5.7,5.32);
      for(const k of [-1,1]){
        for(let l=1;l<5;l++)bloc(h,style===8?0x512327:bois,k*l*.596,y+1.58-l*.364,0,.066,.071,5.37);
        if(style===6||style===11)bloc(h,bois,k*1.14,y+.91,2.72,4.39,.19,.16).rotation.z=-k*.55;
        if(style===8)bloc(h,0xab2822,k*1.96,y*.5,2.55,.18,y,.2);
      }
      if(style===8)toit(h,0x443446,y+1.79,4.38,4.39);
      else{
        bloc(h,pierre,1.52,y+1.12,-1,.64,2.1,.64);
        bloc(h,bois,1.52,y+2.16,-1,.8,.2,.8);
      }
    }
    if(tour){
      const t=y+3.45;
      rond(style===1?bois:pierre,0,0,y+1.7,1.26,3.4);
      rond(bois,0,0,t,1.58,.22);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        rond(bois,Math.sin(a)*1.24,Math.cos(a)*1.24,t+.8,.094,1.66);
      }
      piece(h,gBoule,or,.72,.74,.72,0,t+.82,0);
      fleche(c,t+2.95,2.09,2.96);
      rond(or,0,0,t+4.43,.07,1.5);
      bloc(h,c,.58,t+4.91,0,1.18,.61,.09);
      if(style===0||style===4){
        for(let j=0;j<4;j++){
          const a=groupe(h,0,y+2.78,2.95);a.rotation.z=j*Math.PI/2+.48;
          bloc(a,bois,0,1.86,0,.15,3.72,.15);
          bloc(a,0xffe6b4,.37,2.31,0,.65,2.68,.1);
        }
      }
    }
  }
  const LARGEUR_MAISON=1.09,ETAGE_MAISON=2.84,DEBUT_ESCALIER=-1.62,FIN_ESCALIER=1.04;
  const maisonsAEtage=i=>i<20&&i%5!==4;
  function localMaison(x,z,centreX,centreZ,a){
    const dx=x-centreX,dz=z-centreZ,cos=Math.cos(a),sin=Math.sin(a);
    return [(dx*cos-dz*sin)/LARGEUR_MAISON,(dx*sin+dz*cos)/LARGEUR_MAISON];
  }
  function hauteurMaison(x,z,precedente){
    if(chroniques.dedans||dedans)return 0;
    const v=bourgProche(x,z);
    if(!v?.maisons)return 0;
    for(const [i,[mx,mz,a]] of v.maisons.entries()){
      if(!maisonsAEtage(i)||Math.abs(x-v.x-mx)>4||Math.abs(z-v.z-mz)>4)continue;
      const [u,w]=localMaison(x,z,v.x+mx,v.z+mz,a);
      if(Math.abs(u)>2.10||Math.abs(w)>1.99)continue;
      const escalier=u>.61&&w<FIN_ESCALIER;
      if(escalier)return ETAGE_MAISON*Math.max(0,(w-DEBUT_ESCALIER)/(FIN_ESCALIER-DEBUT_ESCALIER));
      if(precedente>=ETAGE_MAISON-.68)return ETAGE_MAISON;
    }
    return 0;
  }
  function passageEtage(x0,z0,x,z,hauteur){
    const v=bourgProche(x0,z0);
    if(!v?.maisons)return true;
    for(const [i,[mx,mz,a]] of v.maisons.entries()){
      const cx=v.x+mx,cz=v.z+mz;
      if(!maisonsAEtage(i)||Math.abs(x0-cx)>3.5||Math.abs(z0-cz)>3.5)continue;
      const [u0,w0]=localMaison(x0,z0,cx,cz,a);
      if(Math.abs(u0)>2.18||Math.abs(w0)>2.01)continue;
      const [u,w]=localMaison(x,z,cx,cz,a);
      const degagement=.28;
      const changeDeCote=(u0>.61)!==(u>.61);
      if(hauteur>.47&&(Math.abs(u)>2.08||Math.abs(w)>1.96))return false;
      if(changeDeCote&&Math.max(w0,w)>DEBUT_ESCALIER+.45&&Math.min(w0,w)<FIN_ESCALIER-degagement)return false;
      return true;
    }
    return true;
  }
  function amenagerEtage(h,v){
    for(let i=0;i<14;i++){
      const longueur=(FIN_ESCALIER-DEBUT_ESCALIER)/14;
      const y=ETAGE_MAISON*(i+1)/14;
      bloc(h,i%3===0?0x976441:0xa8724b,1.39,y-.099,DEBUT_ESCALIER+(i+.5)*longueur,1.5,.20,longueur+.015);
    }
    bloc(h,bois,-.85,ETAGE_MAISON-.09,0,2.96,.18,4.23);
    bloc(h,bois,1.39,ETAGE_MAISON-.09,(2.11+FIN_ESCALIER)/2,1.5,.18,2.11-FIN_ESCALIER);
    for(let i=0;i<8;i++){
      const w=-1.91+i*.49;
      bloc(h,i%2?0xa56d44:0x9b623b,-.85,ETAGE_MAISON+.015,w,2.94,.035,.47);
      if(w<FIN_ESCALIER-.33)bloc(h,bois,.62,ETAGE_MAISON+.43,w,.088,.86,.09);
    }
    bloc(h,bois,.62,ETAGE_MAISON+.88,(FIN_ESCALIER-.32-2.02)/2,.12,.12,FIN_ESCALIER-.32+2.02);
    bloc(h,v.toit,-.82,ETAGE_MAISON+.046,.31,1.43,.017,1.94);
    bloc(h,bois,-1.67,ETAGE_MAISON+.34,-1.51,.84,.68,.78);
    bloc(h,or,-1.67,ETAGE_MAISON+.68,-1.49,.62,.045,.055);
    // Fenêtres hautes et poutre de l’étage, visibles depuis la rue.
    for(const k of [-1,1]){
      bloc(h,bois,k*1.25,ETAGE_MAISON+1.18,2.23,.84,1.38,.13);
      bloc(h,0xffd798,k*1.25,ETAGE_MAISON+1.18,2.32,.62,1.15,.048);
      bloc(h,bois,k*1.25,ETAGE_MAISON+1.18,2.35,.072,1.15,.035);
      bloc(h,bois,k*1.25,ETAGE_MAISON+1.18,2.35,.63,.064,.035);
    }
    bloc(h,bois,0,ETAGE_MAISON-.09,2.24,4.8,.22,.21);
  }
  function positionVerger(v,x,z,a){
    for(const k of [1,-1]){
      const tx=x-k*4.05*Math.cos(a)-1.12*Math.sin(a),tz=z+k*4.05*Math.sin(a)-1.12*Math.cos(a);
      if(Math.hypot(tx,tz)>v.r-1)continue;
      if(v.maisons.some(([mx,mz,ma])=>{
        const [u,w]=localMaison(tx,tz,mx,mz,ma);
        return Math.hypot(Math.max(0,Math.abs(u)-2.65),Math.max(0,Math.abs(w)-2.55))<1.46;
      }))continue;
      if(v.rues.some(({a,b,l})=>{
        const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((tx-a.x)*dx+(tz-a.z)*dz)/(dx*dx+dz*dz)));
        return Math.hypot(tx-a.x-dx*t,tz-a.z-dz*t)<Math.max(1.05,l*.38);
      }))continue;
      if(v.verger.some(([vx,vz])=>Math.hypot(tx-vx,tz-vz)<2.8))continue;
      return [tx,tz,a];
    }
  }
  function batir(v){
    const g=v.decor=groupe(scene,v.x,v.y,v.z),verger=v.verger;
    const quai=groupe(g,20*v.signe*Math.cos(v.rotation),0,-20*v.signe*Math.sin(v.rotation),v.rotation);
    bloc(quai,eauxClaires.lit,0,.051,0,3.8,.01,28);
    piece(quai,new THREE.PlaneGeometry(3.8,28).rotateX(-Math.PI/2),eauxClaires.canal,1,1,1,0,.077,0);
    for(const k of [-1,1]){
      bloc(quai,pierre,k*2,.09,0,.3,.16,28);

    }
    for(const z of [-10,0,10]){
      const pont=groupe(quai,0,0,z);
      for(let t=-7;t<=7;t++)bloc(pont,t%2?bois:0x98603c,t*.36,.08,0,.35,.08,3.5);
      for(const k of [-1,1]){
        for(let t=-2;t<=2;t++){
          bloc(pont,bois,t*1.24,.54,k*1.69,.16,1.08,.16);
          bloc(pont,or,t*1.24,1.08,k*1.69,.2,.1,.2);
        }
        for(const y of [.5,.94])bloc(pont,bois,0,y,k*1.69,5.1,.11,.14);
      }
    }
    for(let i=0;i<v.maisons.length;i++){
      const [x,z,a]=v.maisons[i];
      const h=groupe(g,x,0,z,a),mur=[0xffe6b4,0xe6bc91,0xf1d4ad][(v.id+i)%3];
      h.scale.set(LARGEUR_MAISON,1,LARGEUR_MAISON);
      const etage=maisonsAEtage(i),y=(etage?5.4:3.1)+((i*7+v.id)%5)*.21+(i%6===0?1.35:0);
      if(i<20){
        bloc(h,bois,0,.036,0,4.8,.07,4.4);
        bloc(h,mur,0,y/2,-2.13,4.8,y,.14);
        for(const k of [-1,1]){
          bloc(h,mur,k*2.33,y/2,0,.14,y,4.4);
          bloc(h,mur,k*1.68,y/2,2.13,1.44,y,.14);
          bloc(h,bois,k*.95,1.25,2.14,.13,2.5,.24);
          if(k<0||!etage){
            bloc(h,bois,k*1.4,.51,-1.47,1.32,1,.84);
            for(let t=0;t<4;t++)piece(h,gCyl,t%2?or:v.toit,.1,.3,.1,k*(1+t*.25),1.17,-1.44);
          }
          bloc(h,bois,k*2.23,.13,0,.08,.23,4.09);
        }
        bloc(h,mur,0,(y+2.5)/2,2.13,2,y-2.5,.14);
        bloc(h,v.toit,-.26,.08,.19,1.5,.02,2.83);
        for(let l=0;l<11;l++){
          const x=-2.21+l*.44;
          bloc(h,l%3?0xa16a44:0x9c623e,x,.068,0,.426,.022,4.12);
        }
        bloc(h,or,0,(etage?ETAGE_MAISON:y)-.36,0,.26,.34,.26);
        if(etage)amenagerEtage(h,v);
      }else{
      bloc(h,pierre,0,.23,0,5,.46,4.6);
      bloc(h,mur,0,y/2,0,4.8,y,4.4);
      }
      couronner(h,v,i,y);
      for(const k of [-1,1]){
        for(const t of [-1,1])bloc(h,bois,k*2.35,y/2,t*2.18,.2,y,.2);
        bloc(h,bois,0,y-.14,k*2.21,4.8,.22,.14);
        bloc(h,bois,k*1.52,1.78,2.24,1.12,1.4,.15);
        bloc(h,or,k*1.52,1.78,2.33,.92,1.2,.06);
        bloc(h,bois,k*1.52,1.78,2.38,.08,1.2,.06);
        bloc(h,bois,k*1.52,1.78,2.38,.95,.08,.06);
        bloc(h,v.toit,k*1.52,1.06,2.4,1.32,.2,.42);
        bloc(h,bois,k*2.41,1.66,0,.09,1.5,1.3);
        bloc(h,or,k*2.47,1.66,0,.06,1.27,1.06);
        bloc(h,bois,k*2.52,1.66,0,.06,1.29,.1);
      }
      if(i>=20){
      bloc(h,bois,0,1.2,2.24,1.53,2.4,.19);
      bloc(h,v.toit,0,1.14,2.36,1.23,2.27,.1);
      bloc(h,or,.4,1.15,2.45,.14,.14,.1);
      bloc(h,pierre,0,.12,2.58,1.9,.24,.8);
      }
      bloc(h,0xc79962,0,.022,4.4,1.8,.035,3.8);
      // Jardinières et volets sur les façades, colombages au dos.
      for(const k of [-1,1]){
        bloc(h,bois,k*1.1,y*.55,-2.25,.15,y*.96,.14).rotation.z=k*.49;
        bloc(h,bois,k*2.23,1.8,2.29,.21,1.36,.1);
        for(let t=-1;t<=1;t++)bloc(h,t===0?0xffdc62:0xd54a64,k*1.52+t*.29,1.26,2.54,.18,.22,.15);
      }
      if(i%3===1){
        for(let t=-3;t<=3;t++)bloc(h,t%2?mur:v.toit,t*.43,2.67,2.87,.43,.09,1.45).rotation.x=.26;
      }
      if(i%2===0){
        bloc(h,bois,2.57,1.48,3,.12,2.96,.12);
        bloc(h,or,2.57,2.76,3,.41,.62,.41);
        piece(h,gCone,v.toit,.44,.49,.44,2.57,3.29,3);
      }
    }
    const rng=semence(v.id,5527);
    for(const [x,z] of v.jardins){
      const h=groupe(g,x,0,z,v.rotation);
      for(const k of [-1,1]){
        bloc(h,bois,k*1.6,.41,-2.62,.13,.82,.13);
        bloc(h,bois,0,k*.16+.47,-2.62,3.55,.09,.08);
      }
      for(let j=0;j<3;j++){
        bloc(h,0x765034,1.1+j*.72,.066,.58,.55,.09,3.43);
        for(let l=0;l<5;l++){
          const taille=rng(.19,.35);
          piece(h,gBoule,j===1?0x76953c:0x427638,taille,taille,taille,1.1+j*.72,.24,l*.64-.65);
          if(j!==1)piece(h,gBoule,0xe89e35,.16,.13,.16,1.1+j*.72,.41,l*.64-.65);
        }
      }
      verger.push([x-1.36*Math.cos(v.rotation),z+1.36*Math.sin(v.rotation),v.rotation]);
    }
    place(v,g);
    for(const z of [-10,0,10])for(const side of [-1,1]){
      for(let i=0;i<4;i++)for(const k of [-1,1])bloc(quai,bois,-1.86+i*1.24,.704,z+side*1.69,1.26,.075,.09).rotation.z=k*.34;
      for(const x of [-2.47,2.47]){
        const f=groupe(quai,x,1.08,z+side*1.69);
        piece(f,gCyl,bois,.076,.61,.076,0,.305,0);
        piece(f,gCyl,patine.lampe,.113,.265,.113,0,.738,0);
        piece(f,gCone,bois,.186,.19,.186,0,.956,0);
      }
    }
    reunir(g);solVillage(v,g);patine.decor(g,v.toit);
    const A=ARBRES(0)[[1,2,0,2,1,2,0,1,2,1,2,0][v.id]];
    for(const [geo,m] of [[A.tronc,A.mt],[A.cime,A.mc]]){
      if(!verger.length)continue;
      // Three r128 garde la variante avec couleur d’instance sur le matériau.
      // Les arbres du bois partagent A.mc, mais ne portent pas cet attribut.
      const mat=m.clone();mat.onBeforeCompile=m.onBeforeCompile;mat.customProgramCacheKey=m.customProgramCacheKey;
      const o=new THREE.InstancedMesh(geo,mat,verger.length),u=new THREE.Object3D();
      verger.forEach(([x,z,a],i)=>{
        u.position.set(x,0,z);u.rotation.y=a+i*1.7;u.scale.setScalar(.71+.08*(i%4));u.updateMatrix();o.setMatrixAt(i,u.matrix);
        if(geo===A.cime)o.setColorAt(i,new THREE.Color([0xffffff,0x81ffc3,0xbed0fc,0xffbb60,0xffe691,0xffb7e0,0x89ac77,0x87fcb3,0xff9689,0xffc48a,0xb5b7ff,0xaacccd][v.id]))
      });
      o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o)
    }
    if(v.fontaine){
      v.gouttes=Array.from({length:18},(_,i)=>{
        const a=i*Math.PI/3-v.rotation;
        return piece(g,gBoule,0xbaf5ff,.055,.085,.055,v.place[0]+1.38*Math.cos(a),.6,v.place[1]+1.38*Math.sin(a));
      });
    }
  }
  function insigne(){
    const t=texture(128,c=>{
      c.fillStyle="#182333";c.strokeStyle="#ffe28a";c.lineWidth=7;
      c.beginPath();c.arc(64,64,55,0,7);c.fill();c.stroke();
      c.fillStyle="#ffe28a";c.font="bold italic 94px Georgia";c.textAlign="center";c.fillText("i",63,95);
    });
    return new THREE.SpriteMaterial({map:t,depthWrite:false});
  }
  const icone=insigne();
  function creer(p){
    const {g,bras,pieds,tete}=peuples.acteur(scene,p.j,false,p.v.id);
    // Garder les accessoires et les couleurs individuels, patiner le cuir et le métal.
    g.traverse(o=>{
      if(!o.isMesh)return;
      if(o.material===mat(0x472934))o.material=mat(0x995c36,patine.maps.weathered);
      else if(o.material===mat(0xf4af44))o.material=mat(0xd29b50,null,.28);
    });
    p.tete=tete;
    p.g=g;p.bras=bras;p.jambes=pieds;
    const taille=[1,1.08,1.01,1.17,.71,.64,1.12,.93,.91,1.12,1.07,1.08][p.v.id];
    g.scale.setScalar(taille*(.97+(p.j%5)*.021));
    g.scale.x*=.95+(p.j%4)*.04;
    tete.scale.multiplyScalar(.87);
    tete.position.y-=.036;
    if(p.donneur){p.info=new THREE.Sprite(icone);p.info.scale.setScalar(.66);g.add(p.info)}
  }
  for(const v of bourgs){
    tracer(v);v.gens=[];v.verger=[];
    const obstacle=([x,z],r)=>bloquer(v.x+x,v.z+z,r);
    // Laisser les trois tabliers libres, protéger uniquement les garde-corps.
    for(const z of [-10,0,10])for(const k of [-1,1])for(let t=-4;t<=4;t++){
      const u=20*v.signe+t*.61,w=z+k*1.69;
      obstacle([u*Math.cos(v.rotation)+w*Math.sin(v.rotation),w*Math.cos(v.rotation)-u*Math.sin(v.rotation)],.13);
    }
    obstacle(v.place,v.fontaine?1.99:1.25);
    for(const k of [-1,1]){
      const ax=Math.sin(v.rotation),az=Math.cos(v.rotation);
      for(const j of [-.9,0,.9]){
        obstacle([v.place[0]+k*3.4*ax+j*az,v.place[1]+k*3.4*az-j*ax],.5);
        if(v.etal)obstacle([v.etal[0]+j*ax,v.etal[1]+j*az],.71);
      }
    }
    for(const [i,[x,z,a]] of v.maisons.entries()){
      if(i%3!==1){
        const arbre=positionVerger(v,x,z,a);
        if(arbre){v.verger.push(arbre);obstacle(arbre,.23)}
      }
      if(i<20){
        const mur=(u,w,r=.31)=>obstacle([x+LARGEUR_MAISON*(Math.sin(a)*w+Math.cos(a)*u),z+LARGEUR_MAISON*(Math.cos(a)*w-Math.sin(a)*u)],r);
        for(let t=-4;t<=4;t++){
          mur(t*.54,-2.13);
          for(const k of [-1,1])mur(k*2.33,t*.51);
          if(Math.abs(t)>=2)mur(t*.54,2.13);
        }
        mur(-1.4,-1.47,.69);if(!maisonsAEtage(i))mur(1.4,-1.47,.69);
        continue;
      }
      for(const dx of [-1.22,1.22])for(const dz of [-1,1]){
        obstacle([x+LARGEUR_MAISON*(Math.sin(a)*dz+Math.cos(a)*dx),z+LARGEUR_MAISON*(Math.cos(a)*dz-Math.sin(a)*dx)],1.59);
      }
    }
    for(let j=0;j<v.n+2;j++){
      const id=gens.length,p={v,id,j,nom:noms[id%50]+" "+["des Prés","du Bois"][Math.floor(id/50)],donneur:j<4};
      gens.push(p);v.gens.push(p);
    }
  }
  // Un tirage sans remise parmi 50 histoires. L'ordre fait partie de la sauvegarde.
  const catalogue=[];
  for(const [titre,phrase,i,q] of [
    ["Le manteau déchiré","Les nuits sont fraîches. Il manque la doublure du manteau de mon fils.",0,5],
    ["Les dents du loup","Je taille des fermoirs pour les sacs des voyageurs.",1,4],
    ["Peignes de poche","Ma sœur m’a appris à sculpter les griffes. Je veux lui offrir un peigne.",2,3],
    ["Le dé du tavernier","Un joueur a emporté tous les dés. Je vais en tailler de nouveaux.",3,1],
    ["La charrette","Une roue a cédé sur la route du moulin.",7,12],
    ["Pierre après pierre","La margelle de notre puits s’effrite.",8,9],
    ["Couronne de printemps","Ce soir, on fête les premières pousses.",9,6],
    ["Soupe du soir","J’ai promis une soupe à tout le village. La marmite est vide !",10,5],
    ["Les gonds du grenier","Il faut du fer pour empêcher les rats d’entrer.",11,2],
    ["Au chevet de grand-mère","Une infusion de menthe lui rendrait le sourire.",13,3],
    ["Douce nuit","Les enfants font des cauchemars. Préparons une tisane.",14,3],
    ["Le châle écarlate","Ma dernière teinture manque de rouge.",15,2],
    ["La barque trouée","Le passeur cherche des planches pour sa barque.",7,18],
    ["Un four à pain","On bâtit un four pour partager le pain du dimanche.",8,15],
    ["Les bottes du messager","Ses semelles ne tiendront pas une journée de plus.",0,3],
    ["Parfum des prés","Je veux garder l’odeur du printemps dans un flacon.",9,9]
  ])catalogue.push({type:"sac",titre,phrase,i,q});
  for(const objet of ["la clé du grenier","le collier de maman","la boussole de cuivre","le coffre du meunier","la bague du maire","le carnet du berger","le ruban de soie","le sceau de cire","la cloche des brebis","la flûte en sureau","le panier du marché","la montre de poche","la carte du puits","le médaillon de lune"]){
    catalogue.push({type:"perdu",titre:objet[0].toUpperCase()+objet.slice(1),objet,phrase:"J’ai perdu "+objet+" en longeant les dernières maisons. Tu veux bien chercher près du village ?"});
  }
  ["Le chemin des écoliers","Les rôdeurs","La peur du troupeau","Les crocs dans la brume","La relève","Le guet de minuit","Hurlements sous la lune","La ronde des ombres","Le feu de veille","Jusqu’à l’aube"].forEach((titre,i)=>{
    catalogue.push({type:"chasse",titre,q:3+i%5,nuit:i>=5,phrase:["On n’ose plus emmener les enfants en forêt.","Des traces tournent autour des fermes.","Nos bêtes refusent de sortir des étables.","Le brouillard a ramené les prédateurs.","Nos gardes ont besoin de repos."][i%5]});
  });
  for(const colis of ["une lettre","un remède","une cape brodée","des graines","une partition","un acte de vente","une lanterne","une miche de pain","un paquet de thé","un portrait"]){
    catalogue.push({type:"livraison",titre:"Livraison · "+colis,phrase:"J’ai promis de faire porter "+colis+" au village voisin. Tu peux t’en charger ?"});
  }
  function proposer(p){
    const missions=etat().missions;
    if(missions[p.id])return missions[p.id];
    const pris=new Set(Object.values(missions).map(m=>m.index));
    const disponibles=catalogue.map((_,i)=>i).filter(i=>!pris.has(i));
    const index=disponibles[Math.floor(Math.random()*disponibles.length)];
    const m=missions[p.id]={index,phase:"offre",n:0};
    const v=p.v;
    if(catalogue[index].type==="livraison"){
      const voisin=bourgs[v.id%6===5?v.id-1:v.id+1];
      m.dest=voisin.gens[4].id;
    }
    if(catalogue[index].type==="perdu"){
      const lieu=v.cachettes[p.j];
      m.x=v.x+lieu.x;m.z=v.z+lieu.z;
    }
    sauver();return m;
  }
  const pret=m=>{
    const c=catalogue[m.index];
    return c.type==="sac"?s.sac[c.i]>=c.q:m.n>=(c.q||1);
  };
  const gain=m=>({xp:45+(m.index%5)*10,lunes:55+(m.index%7)*10});
  const actifs=()=>Object.entries(s.hameaux?.missions||{}).filter(([,m])=>m.phase==="active");
  function objectif(p,m){
    const c=catalogue[m.index],d=gens[m.dest];
    if(m.phase==="active"&&pret(m))return "Retourne voir "+p.nom+" · "+p.v.nom;
    if(c.type==="sac")return "À remettre · "+RESS[c.i][0]+" ("+s.sac[c.i]+"/"+c.q+")";
    if(c.type==="chasse")return "Élimine des monstres en forêt"+(c.nuit?" de nuit":"")+" · "+m.n+"/"+c.q;
    if(d)return "Porte le colis à "+d.nom+" · "+d.v.nom;
    return "Retrouve "+c.objet+" · "+p.v.nom;
  }
  function cible(p,m){
    if(pret(m))return p;
    if(m.dest!==undefined)return gens[m.dest];
    if(catalogue[m.index].type==="perdu")return m;
  }
  function guide(){
    if(!(s.guidage<0))return;
    const id=-s.guidage-1,m=s.hameaux?.missions[id];
    if(m?.phase!=="active")return;
    const c=cible(gens[id],m);
    if(c)return {x:c.g?.position.x??c.x??c.v.x,z:c.g?.position.z??c.z??c.v.z,nom:c.nom||catalogue[m.index].titre,type:0};
  }
  function journal(){
    if(!s.hameaux)return "";
    const fini=Object.values(etat().missions).filter(m=>m.phase==="fin").length;
    return `<h3>Villages · ${Object.keys(etat().vus).length}/12　Quêtes uniques · ${fini}/48</h3>`+actifs().map(([id,m])=>{
      const p=gens[id],c=catalogue[m.index];
      return `<article><div><strong>${c.titre}</strong><small>${p.nom} · ${p.v.nom}<br>${objectif(p,m)}</small></div>${bouton("bourg:suivre:"+id,"Guider",false,"go")}</article>`;
    }).join("");
  }
  function chasse(){
    if(chroniques.dedans||regionDe(J.x,J.z)!==0)return;
    for(const [,m] of actifs()){
      const c=catalogue[m.index];
      if(c.type==="chasse"&&m.n<c.q&&(!c.nuit||METEO.nuit)){
        m.n++;if(pret(m))dire(c.titre+" · Objectif atteint",3);sauver();
      }
    }
  }
  let temps=0,proche=null,plan=null;
  function maj(dt){
    temps+=dt;proche=null;
    let distance=2.9;
    const dehors=!dedans&&!chroniques.dedans&&!passage&&!auMenu;
    for(const v of bourgs){
      const d=dehors?Math.hypot(J.x-v.x,J.z-v.z):Infinity;
      if(d<112&&!v.decor)batir(v);
      if(v.decor)v.decor.visible=d<112;
      if(d<48&&v.gouttes)v.gouttes.forEach((o,i)=>{
        const k=(temps*1.7+i*.37)%1;
        o.position.y=.51+1.1*k*(1-k);
      });
      if(d<=v.r&&!etat().vus[v.id]){
        etat().vus[v.id]=true;dire("Village découvert · "+v.nom,4);sauver();
      }
      for(const p of v.gens){
        if(d>45){if(p.g)p.g.visible=false;continue}
        if(!p.g)creer(p);
        const g=p.g;g.visible=true;
        avancer(p,dt);
      }
      if(d>45)continue;
      // Sur les croisements, laisser à chacun assez de place pour être abordé.
      for(let passe=0;passe<3;passe++)for(const p of v.gens){
        const a=p.g.position;
        for(let i=0;i<p.j;i++){
          const b=v.gens[i].g.position,dx=a.x-b.x,dz=a.z-b.z;
          if(Math.abs(dx)>=1||Math.abs(dz)>=1)continue;
          const l=Math.hypot(dx,dz);if(l>=1)continue;
          const k=(1-l)*.5,px=l?k*dx/l:k,pz=l?k*dz/l:0;
          a.x+=px;a.z+=pz;b.x-=px;b.z-=pz;
        }
      }
      for(const p of v.gens){
        const g=p.g;
        const t=temps+p.id*2.7;
        const dd=Math.hypot(g.position.x-J.x,g.position.z-J.z);
        if(p.info){
          const m=s.hameaux?.missions[p.id];
          p.info.visible=m?.phase!=="fin";
          p.info.position.y=2.72+Math.sin(t*2)*.11;
        }
        if(dd<distance){distance=dd;proche={p,texte:"Parler à "+p.nom}}
      }
    }
    for(const g of perdus.values())g.visible=false;
    for(const [id,m] of actifs()){
      if(!dehors||m.n||catalogue[m.index].type!=="perdu"||distanceCarte(m)>50)continue;
      if(!perdus.has(id)){
        const g=groupe(scene,0,0,0);
        bloc(g,bois,0,0,0,.68,.44,.47);bloc(g,or,0,.19,0,.71,.09,.5);
        bloc(g,or,0,0,.25,.13,.15,.06);g.add(halo(0xffcc66,1.8,true));perdus.set(id,g);
      }
      const g=perdus.get(id);g.visible=true;g.position.set(m.x,sol(m.x,m.z)+.36+.07*Math.sin(temps*3),m.z);
      if(distanceCarte(m)<3)proche={id,texte:"Récupérer · "+catalogue[m.index].titre};
    }
  }
  function proximite(){return !dedans&&!passage&&!chroniques.dedans&&!enPause&&proche}
  function agir(){
    const a=proximite();if(!a)return false;
    if(a.p)conversation(a.p);
    else{
      const m=etat().missions[a.id];m.n=1;s.guidage=-Number(a.id)-1;proche=null;
      dire("Objet retrouvé · Retourne voir "+gens[a.id].nom,3);sauver();
    }
    return true;
  }
  function conversation(p,merci=""){
    taire();
    if(plan?.p!==p){
      const {a,b}=p.route;
      const axe=Math.atan2(b.x-a.x,b.z-a.z);
      plan={p,debut:performance.now(),angle:axe+(p.route.k>.5?Math.PI:0)};
    }
    const livraison=actifs().find(([,m])=>m.dest===p.id&&!m.n);
    let titre="Au village",texte=["Le puits du village ne tarit jamais, même en été.","On se retrouve ici après le marché. Tu as fait bonne route ?","Les sentiers sont bien plus calmes avant la nuit.","Regarde les toits. Chaque village a sa couleur !"][p.id%4],detail="",actions="";
    if(merci){texte=merci;titre="Merci !"}
    else if(livraison){
      const [id,m]=livraison;titre=catalogue[m.index].titre;
      texte="C’est de la part de "+gens[id].nom+" ? J’attendais ce colis !";
      actions=bouton("bourg:livrer:"+id,"Remettre le colis",false,"go");
    }else if(p.donneur){
      const m=proposer(p),c=catalogue[m.index],g=gain(m);
      titre=c.titre;
      if(m.phase==="fin")texte="Je me souviens de ton aide. Tu seras toujours chez toi à "+p.v.nom+" !";
      else{
        texte=c.phrase;
        detail=objectif(p,m)+"<br>✦ "+g.xp+" XP　◉ "+g.lunes+" Lunes　+ 1 potion de vie";
        if(m.phase==="offre")actions=bouton("bourg:accepter:"+p.id,"Accepter",false,"go");
        else if(pret(m)){
          texte=c.type==="sac"?"Tu peux me confier ces ressources ?":"Tu as réussi ! Voilà ce que je t’avais promis.";
          detail=(c.type==="sac"?"Remettre "+c.q+" × "+RESS[c.i][0]+"<br>":"")+detail.split("<br>")[1];
          actions=bouton("bourg:fin:"+p.id,"Terminer",false,"go");
        }else actions=bouton("bourg:suivre:"+p.id,"Suivre",false,"go");
      }
    }
    ouvrir(`<section class="replique"><small>${p.v.nom}　 /　 ${titre}</small><h2>${p.nom}</h2><p>${texte}</p>${detail?"<div>"+detail+"</div>":""}<footer>${actions}${bouton("fermer",actions?"Plus tard":"Au revoir")}</footer></section>`);
    contenu.className="bulleVillage";$("jeu").classList.add("dialogueVillage");
  }
  function clic(action,id){
    const p=gens[id],m=etat().missions[id];if(!p||!m)return;
    if(action==="suivre"&&m.phase==="active"){
      s.guidage=-id-1;sauver();fermer();dire(objectif(p,m),4);return;
    }
    if(!plan||contenu.className!=="bulleVillage"||panneau.hidden)return;
    if(action==="livrer"&&m.phase==="active"&&m.dest===plan.p.id&&!m.n){
      m.n=1;s.guidage=-id-1;sauver();conversation(plan.p,"Merci pour la livraison ! Préviens "+p.nom+" de ton passage.");return;
    }
    if(p!==plan.p)return;
    if(action==="accepter"&&m.phase==="offre"){
      m.phase="active";s.guidage=-id-1;sauver();fermer();dire(objectif(p,m),4);
    }else if(action==="fin"&&m.phase==="active"&&pret(m)){
      const c=catalogue[m.index],g=gain(m);
      if(c.type==="sac")s.sac[c.i]-=c.q;
      m.phase="fin";if(s.guidage===-id-1)delete s.guidage;
      s.argent+=g.lunes;gagnerXp(g.xp);
      const plein=nbSoins()>=SOIN.max;
      if(plein)s.argent+=25;else s.potions++;
      p.info.visible=false;majSacHud();sauver();
      conversation(p,"Merci pour ton aide ! Tu gagnes "+g.xp+" XP, "+g.lunes+" Lunes et "+(plein?"25 Lunes de plus, car ta ceinture est pleine.":"une potion de vie."));
    }
  }
  const camera=new THREE.PerspectiveCamera(42,1,.05,160);
  const portrait=new THREE.DirectionalLight(0xffeed9,1.25);
  function fin(){
    if(!plan)return;
    plan.p.g.scale.y=plan.p.g.scale.z;plan=null;$("jeu").classList.remove("dialogueVillage");
  }
  function cinema(t){
    if(!plan)return false;
    if(!enPause||panneau.hidden||contenu.className!=="bulleVillage"||auMenu){fin();return false}
    const {p,debut}=plan,g=p.g,dt=Math.max(0,(t-debut)/1000);
    const k=matchMedia("(prefers-reduced-motion: reduce)").matches?1:doux(0,1.1,dt);
    const cap=plan.angle+.19*(1-k);
    const vertical=cam.aspect<.94,d=2.88+(1-k)*.9+(vertical?.8:0);
    g.rotation.y=cap;g.scale.y=g.scale.z*(1+.012*Math.sin(5*dt));
    camera.aspect=cam.aspect;
    camera.position.set(g.position.x+d*Math.sin(cap),g.position.y+1.6+.3*(1-k),g.position.z+d*Math.cos(cap));
    camera.lookAt(g.position.x,g.position.y+g.scale.z*(vertical?.83:1.26),g.position.z);
    camera.setViewOffset(innerWidth,innerHeight,vertical?0:innerWidth*.26,vertical?-innerHeight*.09:0,innerWidth,innerHeight);
    const caches=[arsenal,p.info,avatarVue,...p.v.gens.filter(q=>q!==p).map(q=>q.g)].filter(o=>o?.visible);
    portrait.position.copy(camera.position);portrait.position.y+=1;
    portrait.target=g;scene.add(portrait);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{scene.remove(portrait);caches.forEach(o=>o.visible=true)}
    return true;
  }
  return {maj,proximite,agir,clic,guide,journal,chasse,cinema,fin,gens,catalogue,bloc,groupe,reunir,insigne,hauteurMaison,passageEtage};
})();
