// Les deux chroniques utilisent la même horloge en jeu et à la capture.
const souvenirs=(()=>{
  const recits=[
    ["La nuit où la montagne a tremblé, ma fille a vu une étoile tomber.",
     "Je lui ai promis que les portes de Karhûn nous protégeraient.",
     "Nous étions vingt mille à fuir. La neige a effacé la route.",
     "Sous la montagne, j’ai caché les survivants. Ils étaient trois mille.",
     "Entre les battants, j’ai aperçu sa moufle. J’ai crié son nom.",
     "La porte s’est refermée. Depuis, je n’ai plus entendu sa voix."],
    ["Quand le ciel s’est ouvert, les neuf clans m’ont cru mort.",
     "Je me cachais sous la citadelle. J’avais peur de ce que je devenais.",
     "Sur le pont, des familles fuyaient le fleuve de feu.",
     "J’ai quitté l’ombre. Pour la première fois, ils ont vu mes ailes.",
     "J’ai arraché une braise à mon cœur pour rallumer la Fournaise.",
     "J’ai ouvert les portes. Cette nuit-là, les exilés ont fait de moi leur roi."]
  ];
  let film=null;
  const mondes=[];
  function decor(feu){
    const monde=new THREE.Scene(),cam=new THREE.PerspectiveCamera(43,1,.04,115);
    const {bloc:B,groupe:G,reunir}=villages,r=semence(173,feu?1:0);
    const fixe=G(monde,0,0,0),ciel=feu?0x5b1928:0x263953,pierre=feu?0x301b31:0x354968,
      metal=feu?0xe3843c:0xb99052,sol=feu?0x241527:0xbad2e8;
    const lumiere=lueurMat(feu?0xff8229:0x89dcff),blanc=lueurMat(0xffdf96);
    monde.background=new THREE.Color(ciel);monde.fog=new THREE.FogExp2(ciel,.027);
    monde.add(new THREE.HemisphereLight(feu?0xffc7ba:0xd9ecff,0x877495,1.04));
    const cle=new THREE.DirectionalLight(0xffecd4,1.14);cle.position.set(-5,9,6);monde.add(cle);
    const halo=new THREE.PointLight(feu?0xff5019:0x66ccff,2,12);
    monde.add(halo);
    const rocher=new THREE.DodecahedronGeometry(1),globe=new THREE.SphereGeometry(1,14,10);
    B(fixe,sol,0,-.31,0,110,.6,110);
    piece(fixe,globe,lueurMat(feu?0xffab77:0xe9f9ff),5,5,5,-12,14,-42);
    for(let i=0;i<34;i++){
      const x=r(-43,43),h=r(6,19),z=r(-40,-24);
      piece(fixe,rocher,pierre,7,h,7,x,0,z);
      piece(fixe,gCone,sol,6,h*.68,6,x,h*.91,z);
    }
    for(const k of [-1,1]){
      B(fixe,pierre,k*9,5,-6,12,11,3);
      B(fixe,metal,k*3.4,4,-4.3,.52,8.5,.65);
      for(let j=0;j<4;j++){
        const x=k*(4.4+j*3);
        B(fixe,0x1d1b32,x,5,-4.34,1.82,11,.59);
        B(fixe,lumiere,x,4.7,-4,.16,7,.14);
        piece(fixe,gCone,metal,1.36,4,1.36,x,12,-6);
      }
      for(let z=-2;z<20;z+=4){
        B(fixe,pierre,k*3.3,.8,z,.49,1.75,.49);
        piece(fixe,globe,blanc,.19,.38,.19,k*3.3,1.9,z);
        if(feu)B(fixe,lumiere,k*6,.003,z,5.5,.04,4);
        else piece(fixe,rocher,sol,2,r(.5,1.5),2,k*6,0,z);
      }
    }
    B(fixe,pierre,0,9,-6,8,3,3);
    for(let i=0;i<3;i++)B(fixe,i===1?lumiere:metal,0,7.6+i*.32,-4.31,7,.18,.3);
    piece(fixe,new THREE.TorusGeometry(.92,.08,6,36),lumiere,1,1,1,0,9.6,-4.31);
    reunir(fixe);
    const portes=[-1,1].map(k=>{
      const g=G(monde,0,0,-5);
      B(g,0x291e32,0,3.8,0,3,7.6,.5);
      for(let i of [-1,1])B(g,metal,i*1.35,3.8,.29,.12,7.58,.1);
      for(let i=0;i<4;i++)B(g,metal,0,1+i*1.9,.3,2.9,.14,.12);
      B(g,lumiere,0,3.8,.34,.18,2,.15).rotation.z=k*.45;
      reunir(g);return g;
    });
    const roi=feu?royaumes.demon(monde,0):peuples.acteur(monde,0,true);
    roi.g.scale.setScalar(feu?1.32:1.41);
    const foule=Array.from({length:10},(_,i)=>peuples.acteur(monde,i+1,!feu));
    const astre=G(monde,0,0,0);
    for(let i=0;i<16;i++)piece(astre,rocher,i?lueurMat(i<6?0xffad48:0xff5523):blanc,1-i*.058,1-i*.058,1-i*.058,i*.69,i*.44,0);
    const onde=G(monde,0,0,0);
    for(let i=0;i<21;i++)piece(onde,rocher,feu?lumiere:sol,2.2,r(1,4),2,r(-8,8),0,r(-2,2));
    reunir(onde);
    const signe=G(monde,0,0,0);
    if(feu){
      piece(signe,rocher,blanc,.23,.35,.23,0,0,0);
      for(let i=0;i<3;i++)piece(signe,new THREE.TorusGeometry(.55,.024,6,30),lumiere,1,1,1,0,0,0).rotation.x=i;
    }else{
      piece(signe,globe,0xca1024,.23,.35,.14,0,0,0);
      piece(signe,globe,0xca1024,.108,.18,.096,.2,-.01,0).rotation.z=-.48;
      piece(signe,globe,0xffeee0,.25,.081,.15,0,-.273,0);
    }
    const flocons=new THREE.BufferGeometry(),pts=[];
    for(let i=0;i<1300;i++)pts.push(r(-15,15),r(-12,18),r(-15,18));
    flocons.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    const particules=new THREE.Points(flocons,new THREE.PointsMaterial({color:feu?0xff913c:0xffffff,size:.048}));
    monde.add(particules);
    return {monde,cam,roi,foule,astre,onde,signe,portes,particules,halo};
  }
  function dessiner(feu,t,aspect){
    if(!feu)return heritage.dessiner(t,aspect);
    const {monde,cam,roi,foule,astre,onde,signe,portes,particules,halo}=mondes[+feu]??=decor(feu);
    const n=Math.min(5,Math.floor(t/5)),u=t/5-n,v=doux(0,1,u);
    cam.aspect=aspect;cam.updateProjectionMatrix();
    function cadre(x,y,z,a,b,c){
      const recul=Math.max(1,1.36/aspect);
      cam.position.set(a+(x-a)*recul,b+(y-b)*recul,c+(z-c)*recul);cam.lookAt(a,b,c);
    }
    const marche=(p,d)=>{
      p.pieds.forEach((f,i)=>f.rotation.x=(i?1:-1)*d*.57);
      p.bras?.forEach((f,i)=>f.rotation.x=(i?-1:1)*d*.48);
    };
    const ouverture=feu?(n===5?doux(0,.62,u):0):n<3?1:n===3?1-.87*v:n===4?.13:0;
    portes.forEach((p,i)=>p.position.x=(i?1:-1)*(1.5+ouverture*3));
    particules.position.set(Math.sin(t*.7),((feu?1:-1)*t*.81)%10,0);
    astre.visible=n===0;astre.position.set(13-20*u,19-14*u*u,-20);
    onde.visible=n===2;onde.position.set(0,0,-4+8*u);
    roi.g.visible=n!==0&&n!==2;
    roi.g.position.set(0,.02,n===3?-3+4*v:0);
    roi.g.rotation.y=n===1?-.7+.8*v:n===3?.16:0;
    marche(roi,n===3?Math.sin(u*19):0);
    if(feu){
      royaumes.souffle(roi,t);
      roi.ailes.forEach((a,i)=>a.rotation.y=(i?-1:1)*(n===1?-1.31:n===3?-1.31+1.6*v:.24+.12*Math.sin(t*2)));
    }else{
      roi.tete.rotation.x=n===5?.26*v:-.1;
      if(n===3)roi.bras[0].rotation.x=-1.55*v;
    }
    foule.forEach((p,i)=>{
      const fuite=n===2,fin=n===5&&feu;
      p.g.visible=fuite||fin||(!feu&&n===1&&i===0);
      p.g.scale.setScalar(i===0?.65:.86);
      p.g.position.set((i%2?1:-1)*(fin?2.45:1.1)+Math.sin(i)*.45,.02,3+u*7+Math.floor(i/2)*1.5);
      if(fin){p.g.position.z=6-i*.65-v*6;p.g.rotation.y=Math.PI}
      else p.g.rotation.y=0;
      if(n===1){p.g.position.set(-1.04,0,.53);p.g.rotation.y=1.2}
      marche(p,n===1?0:Math.sin(t*9+i));
    });
    signe.visible=n===4||(!feu&&n===1);
    signe.position.set(feu?Math.sin(v*Math.PI)*.63:n===1?-.79:.1,feu?1.72+1.56*v:n===1?.83:.15+1.68*(1-Math.min(1,u*1.52)**2),feu?.6+v:n===1?.72:1);
    signe.rotation.set(feu?t:1.51*v,feu?t*2:0,feu?t:.6+u*2);
    halo.position.copy(n===0?astre.position:signe.position);halo.intensity=n===4?4:1.3;
    if(n===0)cadre(2-4*v,4,19,0,10-3*v,-12);
    if(n===1)cadre(2-3*v,1.75,feu?5:4.7,-.35,feu?2.2:1.55,0);
    if(n===2)cadre(-2+3*v,2.35,12+6*u,0,1,5+6*u);
    if(n===3)cadre(-1+2*v,1.08,8,0,feu?2:1.57,-1);
    if(n===4)cadre(.67-v*.9,feu?2.4:1.45-v,feu?4.7:3.35,0,feu?2.24:1.42-1.11*v,.95);
    if(n===5)cadre(1.42-1.5*v,feu?2.1:1.93,feu?7+4*v:4.8-2.8*v,0,feu?2.1:1.72,0);
    rendu.render(monde,cam);
    return recits[+feu][n];
  }
  function lancer(feu){
    film={feu,audio:feu?null:heritage.voix(),debut:performance.now(),suite:contenu.innerHTML};
    contenu.innerHTML='<strong>'+(feu?'Vhaëron · Le pacte des neuf':'Karhûn · La voix de l’ancêtre')+'</strong><p></p>'+bouton("souvenir","Passer");
  }
  function fin(){
    if(!film)return;
    if(contenu.querySelector('[data-a="souvenir"]'))contenu.innerHTML=film.suite;
    film.audio?.pause();film=null;
  }
  function cinema(t){
    if(!film)return false;
    if(film.audio)film.audio.volume=muet||!R.voix?0:Math.min(1,R.general);
    const sec=film.audio&&!film.audio.error&&!film.audio.dataset.echec&&!film.audio.ended?
      film.audio.currentTime:Math.max(0,(t-film.debut)/1000);
    if(!enPause||panneau.hidden||contenu.className!=="conteKar"||sec>=(film.feu?30:heritage.piste.duree)){fin();return false}
    const texte=dessiner(film.feu,sec,cam.aspect),p=contenu.querySelector("p");
    if(p&&p.textContent!==texte)p.textContent=texte;
    return true;
  }
  return {cinema,lancer,fin,dessiner};
})();
