// Karhûn. Les coordonnées du décor sont relatives à la grande avenue.
const karhun=(()=>{
  const {x:X,y:Y,z:Z}=KAR,{bloc:B,groupe:G,reunir}=villages;
  const nuit=0x172b45,granit=0x475975,ardoise=0x263e60,neige=0xe3f6ff,cuivre=0xbd7332,
    or=0xf5bd60,bleu=0x144c98,bois=0x653a2a,pierre=0x839bb0;
  const cristal=lueurMat(0x74edff),lampe=lueurMat(0xffc15a),feu=lueurMat(0xffe6a8);
  const facette=new THREE.DodecahedronGeometry(1,0),prisme=new THREE.OctahedronGeometry(1);
  const habitants=[],flammes=[],lieux=[],ic=()=>s.kar??={vu:true,etape:0};
  let ville,roi,indice,plan,action,horloge=0,icone;
  function cyl(g,c,x,y,z,r,h){return piece(g,gCyl,c,r,h,r,x,y,z)}
  function obstacle(x,z,r){bloquer(X+x,Z+z,r)}
  function diamant(g,c,x,y,z,r,h){return piece(g,prisme,c,r,h,r,x,y,z)}
  function embleme(g,x,y,z,e){
    const h=G(g,x,y,z);h.scale.setScalar(e);
    for(const k of [-1,1])for(const j of [-1,1])B(h,or,k*.48,j*.63,0,.14,1.72,.18).rotation.z=k*j*.65;
    diamant(h,cristal,0,0,.1,.4,.85);
  }
  function brasier(g,x,z){
    cyl(g,granit,x,.88,z,.48,1.76);cyl(g,cuivre,x,1.65,z,.75,.32);
    for(let i=-1;i<=1;i++)diamant(g,i?lampe:feu,x+i*.32,2.1,z,.35,i?.65:1.04);
    flammes.push([x,z]);
  }
  function banniere(g,x,y,z){
    B(g,cuivre,x,y+2.55,z,3.8,.17,.22);B(g,bleu,x,y,z,3,5,.11);
    for(const k of [-1,1])B(g,or,x+k*1.35,y,z+.08,.085,5,.07);
    B(g,or,x,y-2.28,z+.08,2.8,.12,.07);embleme(g,x,y,z+.15,1);
  }
  function maison(g,x,z,k,i){
    const h=G(g,x,0,z,-k*Math.PI/2),haut=3.55+i%3*.49;
    lieux.push({x,z});
    for(const dx of [-1.4,1.4])for(const dz of [-1.6,1.6])obstacle(x+dx,z+dz,1.98);
    B(h,granit,0,.44,0,7,.88,6.2);
    B(h,i%2?0xa47656:0x91644c,0,haut/2,0,6.6,haut,5.8);
    for(let m=0;m<9;m++)B(h,bois,0,haut+m*.4,0,6.6-m*.71,.42,5.8);
    for(const s of [-1,1]){
      const pan=B(h,i%2?bleu:ardoise,s*1.96,haut+1.35,0,5.97,.34,7.35);
      pan.rotation.z=-s*.85;
      if(z>15)B(h,neige,s*1.96,haut+1.7,0,5.97,.33,7.3).rotation.z=pan.rotation.z;
      B(h,cuivre,s*1.96,haut+1.35,3.72,6.3,.25,.19).rotation.z=pan.rotation.z;
      for(const d of [-1,1]){
        B(h,bois,s*3.23,haut/2,d*2.85,.3,haut,.32);
        B(h,bois,s*3.32,2,d*1.22,.19,1.84,1.63);
        B(h,lampe,s*3.44,2,d*1.22,.08,1.35,1.22);
        B(h,bois,s*3.51,2,d*1.22,.07,1.54,.12);
      }
      B(h,nuit,s*2.02,2,2.98,1.48,1.72,.2);
      B(h,lampe,s*2.02,2,3.1,1.1,1.38,.1);
      B(h,bois,s*2.02,2,3.18,.12,1.46,.11);
      B(h,bois,s*2.02,2,3.18,1.29,.12,.11);
      B(h,cuivre,s*.92,1.46,3.02,.16,2.92,.17);
    }
    B(h,nuit,0,1.45,3,1.63,2.9,.14);embleme(h,0,haut+.85,3.28,.82);
    B(h,or,0,2.91,3.11,2.2,.2,.17);B(h,pierre,0,.14,3.33,2.42,.3,.85);
    B(h,granit,2,haut+1.53,-1.7,.93,4,.85);
    if(i%3===0)banniere(h,0,3,-3);
  }
  function nain(parent,id,statue=false){
    if(!statue)return peuples.acteur(parent,id,true);
    const royal=id===0,g=G(parent,0,0,0),corps=G(g,0,0,0);
    const teint=statue?pierre:[0xe2a273,0xbe704a,0xffcb98,0xb87e59][id%4],
      cheveux=statue?granit:[0xf4eee2,0x96401d,0x6a371c,0xbdb6a4,0xdf9030][id%5],
      habit=statue?ardoise:[bleu,0x843737,0x255e68,0x603c68,0x356145][id%5];
    B(corps,habit,0,.69,0,.89,.73,.58);B(corps,nuit,0,.54,0,.93,.14,.62);
    B(corps,or,0,.54,.32,.2,.17,.07);
    B(corps,teint,0,1.29,0,.72,.56,.63);
    B(corps,cheveux,0,1.56,0,.79,.22,.71);
    B(corps,teint,0,1.22,.36,.15,.13,.14);
    for(const k of [-1,1]){
      B(corps,cheveux,k*.35,1.27,.09,.13,.46,.54);
      B(corps,statue?cristal:nuit,k*.17,1.31,.324,.09,.075,.035);
      B(corps,cheveux,k*.19,1.4,.34,.22,.056,.055).rotation.z=k*.16;
      B(corps,royal?neige:cuivre,k*.45,1.01,0,.35,.22,.63);
      B(corps,habit,k*.509,.764,0,.24,.39,.39);
      B(corps,teint,k*.508,.575,.09,.22,.21,.23);
      if(id%3===1&&!statue){
        B(corps,cheveux,k*.36,1,.29,.12,.65,.16);
        B(corps,or,k*.36,.8,.29,.14,.08,.2);
      }else{
        B(corps,cheveux,k*.15,1.105,.409,.32,.125,.18).rotation.z=-k*.22;
        diamant(corps,cheveux,k*.14,.917,.337,.216,.33);
      }
    }
    if(id%3!==1||statue){
      diamant(corps,cheveux,0,.87,.39,.24,.444);
      B(corps,or,0,.666,.444,.22,.083,.15);
    }
    if(royal||statue){
      B(corps,or,0,1.65,0,.93,.17,.79);
      for(let j=-2;j<=2;j++)diamant(corps,or,j*.18,1.749,.3,.126,j?.196:.32);
      diamant(corps,cristal,0,1.713,.42,.069,.14);
      B(corps,bleu,0,.644,-.37,1.2,1.23,.15);
    }else{
      B(corps,habit,0,1.69,0,.74,.18,.63);B(corps,cuivre,0,1.588,.02,.82,.08,.72);
    }
    if(!statue)reunir(corps);
    const pieds=[-1,1].map(k=>B(g,statue?granit:bois,k*.23,.21,0,.36,.42,.47));
    return {g,pieds,corps};
  }
  function effigie(g){
    const statue=peuples.acteur(g,0,true).g;
    statue.traverse(o=>{
      if(!o.isMesh)return;
      o.material=o.material===mat(0xe3aa52)?mat(or):o.material===mat(0x59e5fc)?cristal:
        o.material===mat(0x21395e)?mat(ardoise):mat(pierre);
    });
    return statue;
  }
  function montagne(g){
    const rng=semence(172,100);
    // Enveloppe continue, tunnel au sud et salle de 100 mètres.
    B(g,nuit,0,45,-20,112,9,90);
    B(g,nuit,0,20,-62,112,49,6);
    B(g,ardoise,0,-.085,-19,101,.19,80);
    for(let x=-50;x<=50;x+=2)obstacle(x,-59,1.3);
    for(const k of [-1,1]){
      B(g,nuit,k*53,20,-20,6,49,86);
      B(g,nuit,k*28,20,20,46,49,5);
      B(g,granit,k*8,5,32,5,14,24);
      B(g,ardoise,0,12,32,16,5,24);
      for(let z=-60;z<=22;z+=2)obstacle(k*50,z,1.35);
      for(let x=6;x<=51;x+=2)obstacle(k*x,20,2.4);
      for(let z=20;z<=44;z+=2){
        obstacle(k*6,z,1.5);
        piece(g,facette,ardoise,3,rng(6,10),3,k*7,4,z);
        if(z%6===0){
          diamant(g,cristal,k*4.6,2,z,.45,2.3);
          piece(g,facette,nuit,4,3,4,k*3,11,z);
        }
      }
      for(let z=-58;z<=22;z+=8){
        piece(g,facette,granit,12,rng(22,39),12,k*59,12,z);
        piece(g,facette,ardoise,11,12,10,k*48,37,z);
      }
      for(let x=1;x<=53;x+=6){
        const h=rng(14,32);
        piece(g,facette,granit,10,h,12,k*x,35,17);
        piece(g,gCone,neige,9,17,10,k*x,33+h,17);
        piece(g,facette,ardoise,8,22,10,k*(x+11),6,26);
      }
      for(let z of [4,-12,-28]){
        B(g,granit,k*10,17,z,3.8,36,4);
        for(let y of [1,11,29])B(g,cuivre,k*10,y,z,4.5,1,4.5);
        B(g,ardoise,k*6,30,z,3,15,4).rotation.z=k*.75;
        banniere(g,k*10,16,z+2.2);obstacle(k*10,z,2.45);
      }
    }
    for(let i=0;i<145;i++){
      const x=rng(-48,48),z=rng(-58,17);
      piece(g,facette,i%2?ardoise:nuit,8,rng(3,8),8,x,41,z);
      diamant(g,i%5?0x356387:cristal,x,35,z,.88,rng(3,10));
    }
  }
  function palais(g){
    B(g,nuit,0,14,-56,48,29,6);
    for(let x=-23;x<=23;x+=2)obstacle(x,-54,1.6);
    for(const k of [-1,1]){
      for(let i=0;i<3;i++){
        const x=k*(7+i*8),h=29-i*6,z=-46-i*3;
        B(g,ardoise,x,h/2,z,7,h,8);
        for(let dx=-2;dx<=2;dx+=2)B(g,cristal,x+dx,h*.56,z+4.05,.43,h*.5,.18);
        for(let y of [1,h*.26,h-1])B(g,or,x,y,z,7.6,.65,8.5);
        B(g,granit,x,h+1,z,5,3,6);diamant(g,cristal,x,h+3,z,1.5,3.2);
        banniere(g,x,7,z+4.3);
        for(let j of [-2,2])for(let t of [-2,2])obstacle(x+j,z+t,2.65);
      }
      const statue=effigie(g);
      statue.position.set(k*7,1,-37);statue.scale.setScalar(5);
      B(g,cuivre,k*7,.55,-37,6,1.1,5);obstacle(k*7,-37,3.2);
    }
    B(g,granit,0,16,-46,10,9,7);embleme(g,0,16,-42.25,2.7);
    for(const k of [-1,1])B(g,or,k*2.7,21,-42.4,7,.55,.65).rotation.z=-k*.6;
  }
  function porte(g){
    for(const k of [-1,1]){
      for(const z of [8.8,16]){
        B(g,granit,k*10,8.5,z,12,17,3);
        for(let i=0;i<4;i++)B(g,i===2?or:pierre,k*(4.4+i*.52),7.3,z+1.56,.33,14.6,.6);
      }
      B(g,nuit,k*10,7,12,12,14,7);
      B(g,pierre,k*3.66,11.87,17.4,1.3,6,1).rotation.z=-k*.77;
      B(g,granit,k*10,1.3,20,6.6,2.6,5.6);B(g,cuivre,k*10,2.7,20,6.8,.3,5.9);
      const gardien=effigie(g);gardien.scale.setScalar(5.2);gardien.position.set(k*10,2.87,20);
      for(let x=8;x<=12;x+=2)for(let z=18;z<=22;z+=2)obstacle(k*x,z,1.47);
      banniere(g,k*6.4,8.3,18.3);
      brasier(g,k*4.85,21);obstacle(k*4.85,21,.78);
      for(let i=0;i<3;i++)B(g,i===1?cuivre:pierre,k*6.9,17.2,17.7+i*.24,17,1.25-i*.34,.5).rotation.z=-k*.43;
    }
    B(g,nuit,0,14.6,13,16,6.3,9.3);
    embleme(g,0,14.3,17.99,2.06);
    for(let i=-2;i<=2;i++)diamant(g,cristal,i*1.24,10.98,16,.22,.7);
  }
  function batir(){
    ville=G(scene,X,Y,Z);
    const g=G(ville,0,0,0);
    montagne(g);porte(g);palais(g);heritage.quartier(g,obstacle);
    for(let i=0;i<51;i++){
      const z=49-i*2;
      for(let j=-1;j<=1;j++)B(g,(i+j)%2?granit:ardoise,j*2.35,.03,z,2.32,.08,1.97);
      for(const k of [-1,1])B(g,cuivre,k*3.35,.09,z,.12,.026,2);
    }
    B(g,bleu,0,.111,-25,3,.054,47);
    for(const k of [-1,1]){
      for(const x of [17,29,41])for(const z of [-36,-24,-12,0,12])if((z!==12||x===41)&&!(x===29&&z<=0)&&!(x===41&&z===-36))maison(g,k*x,z,k,lieux.length);
      for(const z of [-24,-8]){
        const x=k*6;
        B(g,ardoise,x,8,z,2.4,16,2.4);
        for(const y of [.6,2,12,14])B(g,y===2?or:pierre,x,y,z,3.2,1,3.2);
        banniere(g,x,8,z+1.4);brasier(g,x,z+2.3);obstacle(x,z,1.9);obstacle(x,z+2.3,.8);
      }
      for(let i=0;i<5;i++)diamant(g,cristal,k*(4+i*1.6),2,-52,.97,9-i);
      banniere(g,k*3.4,7,-51);
      B(g,or,k*1.5,.16,-25,.08,.04,47);
    }
    B(g,nuit,0,4,-52,6,8,2);embleme(g,0,6,-50.74,1.94);
    for(const k of [-1,1]){
      B(g,or,k*1.39,2.07,-49.42,.16,4.14,.2);
      diamant(g,cristal,k*1.39,4.27,-49.42,.24,.63);
    }
    B(g,cuivre,0,1.9,-50,2.7,3.8,.7);B(g,bleu,0,1.8,-49.48,2.3,3.4,.2);
    obstacle(0,-51,2.1);
    for(const z of [-32,-16,0]){
      B(g,cuivre,0,24,z,.16,29,.16);
      for(let j=0;j<8;j++){
        const x=1.6*Math.cos(j*Math.PI/4),a=z+1.6*Math.sin(j*Math.PI/4);
        B(g,or,x/2,9.5,(a+z)/2,.1,.14,1.7).rotation.y=Math.PI/2-j*Math.PI/4;
        diamant(g,lampe,x,9.65,a,.21,.56);
      }
      diamant(g,cristal,0,9,z,.61,1.5);
    }
    reunir(g);patine.decor(g,ardoise,granit);
    roi=nain(ville,0);roi.g.position.set(0,.14,-48);roi.g.scale.setScalar(1.45);
    icone=new THREE.Sprite(villages.insigne());icone.position.set(0,3.6,-48);ville.add(icone);
    indice=G(ville,5,0,33);
    diamant(indice,cristal,0,.52,0,.65,.95);
    B(indice,0xcb1427,0,1.12,.47,.45,.6,.28);
    B(indice,0xcb1427,.27,1.1,.47,.18,.26,.23);
    B(indice,neige,0,.83,.47,.48,.12,.31);
    const i=new THREE.Sprite(icone.material);i.position.y=2;indice.add(i);
    for(let id=1;id<=36;id++){
      const p=nain(ville,id),j=id-1;
      p.x=(j%2?1:-1)*[2.45,12.9,23,35][Math.floor(j/2)%4];
      p.min=j<16?-33:-19;p.phase=j*2.37;
      habitants.push(p);
    }
  }
  function maj(dt){
    action=null;
    const x=J.x-X,z=J.z-Z,d=Math.hypot(x,z);
    if(d>160||dedans||passage||chroniques.dedans){if(ville)ville.visible=false;return}
    if(!ville)batir();
    ville.visible=true;horloge+=dt;
    if(d<57&&!s.kar){ic();dire("Karhûn · Royaume des nains",4);sauver()}
    indice.visible=s.kar?.etape===1;
    icone.visible=s.kar?.etape!==3;
    icone.position.y=3.55+.12*Math.sin(horloge*3);
    let distance=2.3;
    for(const p of habitants){
      const t=horloge*.123+p.phase,b=Math.sin(t),a=Math.cos(t);
      p.g.position.set(p.x,.08,p.min+(b+1)*12);
      p.g.rotation.y=a>0?0:Math.PI;
      p.pieds.forEach((f,i)=>f.rotation.x=(i?1:-1)*Math.sin(horloge*8+p.phase)*.58*Math.abs(a));
      p.bras.forEach((f,i)=>f.rotation.x=-p.pieds[i].rotation.x*.7);
      const r=Math.hypot(x-p.x,z-p.g.position.z);
      if(r<distance){distance=r;action={p,texte:"Parler à un habitant"}}
    }
    if(Math.hypot(x,z+48)<3.7)action={p:roi,texte:"Parler au roi Durgan"};
    if(indice.visible&&Math.hypot(x-5,z-33)<2.6)action={texte:"Ramasser la moufle rouge"};
  }
  function proximite(){return !enPause&&!dedans&&!passage&&!chroniques.dedans&&action}
  const memoire=[
    "Tu viens d’entendre la voix de mon ancêtre. Sa promesse est gravée sur cette porte. Je dois maintenant te raconter ce qu’elle nous a coûté.",
    "Des générations après la chute de la météorite, la corruption a atteint nos galeries. Vingt mille nains ont fui.",
    "Trois mille ont franchi le seuil. J’ai donné l’ordre de fermer les portes. Puis j’ai cherché ma fille parmi les survivants.",
    "Elle portait deux moufles rouges. Un guetteur a vu une tache écarlate dans la glace, à gauche de la route en sortant vers le sud. Va voir pour moi."
  ];
  function parler(p,lignes,n=0){
    taire();
    ouvrir('<strong>'+(p===roi?'Durgan Brise-Givre · Roi de Karhûn':'Habitant de Karhûn')+'</strong><p>'+lignes[n]+'</p><div>'+bouton("kar:suivant",n+1<lignes.length?"Suite":lignes===memoire?"Chercher la princesse":"Terminer",false,"go")+bouton("fermer","Retour")+'</div>');
    if(p===roi)contenu.insertAdjacentHTML("beforeend",bouton("revoir:glace","Revoir le souvenir"));
    contenu.className="conteKar";$("jeu").classList.add("dialogueVillage");
    plan={p,lignes,n,debut:performance.now()};
  }
  function agir(){
    const a=proximite();if(!a)return false;
    const m=ic();action=null;
    if(!a.p){
      if(m.etape===1){m.etape=2;s.guidage=-172;indice.visible=false;dire("Moufle retrouvée · Retourne voir Durgan",4);sauver()}
    }else if(a.p!==roi){
      parler(a.p,[[ "À l’ouest, le feu des fondeurs brûle encore. À l’est, la mine est rongée par les cristaux violets.",
        "On entend parfois trois coups sous la glace. C’était le signal des mineurs perdus.",
        "Le roi t’attend au nord, au bout du tapis bleu." ][habitants.indexOf(a.p)%3]]);
    }else if(m.etape===2){
      m.etape=3;if(s.guidage===-172)s.guidage=null;
      s.argent+=120;gagnerXp(100);sauver();
      parler(roi,["Cette couture… Je l’ai faite moi-même. Et cette poussière noire vient des mines de l’Est. Elle a donc quitté la route ! Merci, chasseur. · +120 lunes, +100 XP"]);
    }else parler(roi,m.etape===0?memoire:m.etape===1?[memoire[3]]:["Je garde sa moufle près du trône. Un jour, je la lui rendrai."]);
    if(a.p===roi&&!m.souvenir){m.souvenir=true;sauver();souvenirs.lancer(false)}
    return true;
  }
  function clic(v){
    if(v!=="suivant"||!plan)return;
    const {p,lignes,n}=plan;
    if(n+1<lignes.length)return parler(p,lignes,n+1);
    if(lignes===memoire){ic().etape=1;s.guidage=-172;sauver()}
    fermer();
  }
  function fin(){if(plan){plan=null;$("jeu").classList.remove("dialogueVillage")}}
  const camera=new THREE.PerspectiveCamera(48,1,.05,300);
  function cinema(t){
    if(!plan)return false;
    if(!enPause||panneau.hidden||contenu.className!=="conteKar"||auMenu){fin();return false}
    const {p,lignes,n,debut}=plan;
    const k=matchMedia("(prefers-reduced-motion: reduce)").matches?1:doux(0,4,(t-debut)/1000);
    camera.aspect=cam.aspect;camera.updateProjectionMatrix();
    const {x,y,z}=p.g.position;
    if(lignes===memoire&&(n===1||n===2)){
      camera.position.set(X+2-k*3,Y+6-k*2,Z+(n===1?53:6)-4*k);
      camera.lookAt(X,Y+(n===1?7:10),Z+(n===1?14:-48));
    }else{
      const e=p.g.scale.x,dir=Math.cos(p.g.rotation.y);
      camera.position.set(X+x+(.75-k)*e,Y+y+1.55*e,Z+z+dir*(2.86+.6*(1-k))*e);
      camera.lookAt(X+x,Y+y+1.12*e,Z+z);
    }
    const caches=[arsenal,icone,avatarVue,...habitants.filter(q=>q!==p&&n===0).map(q=>q.g)].filter(o=>o?.visible);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{caches.forEach(o=>o.visible=true)}
    return true;
  }
  function guide(){
    if(s.guidage!==-172)return null;
    if(s.kar?.etape===1)return {x:X+5,z:Z+33,type:0,nom:"Moufle rouge"};
    if(s.kar?.etape===2)return {x:X,z:Z-48,type:0,nom:"Roi Durgan"};
  }
  function journal(){
    return s.kar?ligne("La princesse disparue",["Parle au roi de Karhûn, au nord du Camp du Nord.","Cherche la moufle rouge à l’est de l’avenue enneigée, au sud de la porte.","Rapporte la moufle au roi Durgan.","Premier indice remis au roi · Chapitre terminé"][s.kar.etape],""):"";
  }
  return {nain,maj,proximite,agir,fin,clic,cinema,guide,journal};
})();
