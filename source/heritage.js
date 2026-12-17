// Les mêmes édifices sont placés dans Karhûn et sur le plateau du récit.
const heritage=(()=>{
  const piste=HERITAGE_TIMING,sourceAudio="HERITAGE_VOIX";
  const {bloc:B,groupe:G,reunir}=villages;
  const nuit=0x172038,acier=0x3e516b,or=0xe6a652,brun=0x683629;
  const ambre=lueurMat(0xff912e),soleil=lueurMat(0xffea9e),azur=lueurMat(0x56deff),violet=lueurMat(0xc456ff);
  const roc=new THREE.DodecahedronGeometry(1),pic=new THREE.OctahedronGeometry(1),boule=new THREE.SphereGeometry(1,12,9);
  function pilier(g,m,x,y,z,r,h){return piece(g,gCyl,m,r,h,r,x,y,z)}
  function cristal(g,x,y,z,h,m,angle=0){return piece(g,pic,m,h*.21,h,h*.21,x,y,z).rotation.z=angle}
  function arche(g,x,z,e,m){
    const a=G(g,x,0,z);a.scale.setScalar(e);
    for(const k of [-1,1]){
      B(a,acier,3.8*k,4,0,1.95,8,2.1);
      B(a,m,3.8*k,4,1.08,.14,5.3,.1);
      for(const y of [.5,7.5])B(a,or,3.8*k,y,0,2.35,.46,2.45);
      B(a,nuit,k*2.15,8.52,0,5.54,1.7,2.1).rotation.z=-k*.5;
      B(a,or,k*2.15,8.52,1.11,5.54,.21,.17).rotation.z=-k*.5;
      cristal(a,k*3.8,8.65,0,1.37,m);
    }
    cristal(a,0,9.3,1.34,1.42,m);
  }
  function forge(g,x,z,a=0){
    const f=G(g,x,0,z,a);
    for(let i=0;i<7;i++)pilier(f,i%2?nuit:acier,0,.39+i*.74,0,2.48-i*.21,.76);
    for(let y of [2.4,4.4,5.3])pilier(f,or,0,y,0,2.76-y*.277,.22);
    pilier(f,brun,0,6.6,0,1.13,2.9);pilier(f,or,0,8,0,1.32,.37);
    for(let k of [-1,1]){
      B(f,or,k*1.16,1.25,2.12,.22,2.5,.4);
      B(f,or,k*.61,2.72,2.25,1.55,.27,.39).rotation.z=-k*.54;
      pilier(f,acier,k*2.15,.66,2,.62,1.35);
      pilier(f,ambre,k*2.15,1.35,2,.58,.06);
    }
    B(f,nuit,0,1.26,2.23,2.2,2.55,.45);
    B(f,ambre,0,.94,2.49,1.87,1.85,.13);
    for(let i=-3;i<=3;i++)cristal(f,i*.267,.45,2.6,.68+.58*Math.cos(i),soleil,i*.14);
    for(let j=0;j<3;j++)B(f,acier,0,.39+j*.62,2.72,2.29,.108,.16);
  }
  function mine(g,x,z,mal){
    const f=G(g,x,0,z);
    for(let i=-3;i<=3;i++){
      const h=4.8-Math.abs(i)+Math.cos(i*3)*.65;
      piece(f,roc,mal?0x351b49:acier,1.6,1.1,1.45,i*.94,.23,Math.sin(i));
      cristal(f,i*.94,h*.41,0,h,mal?violet:azur,-i*.25);
      cristal(f,i*.7,h*.14,1.14,h*.57,mal?0x75318f:0x317da0,i*.16);
    }
  }
  function quartier(g,obstacle){
    // Marché des fondeurs à l'ouest, mine condamnée à l'est.
    for(let k of [-1,1]){
      const x=29*k;
      arche(g,x,-21,1,k<0?ambre:violet);
      for(let d of [-3.8,3.8])obstacle(x+d,-21,1.37);
      if(k<0)forge(g,x,-27);else mine(g,x,-26,true);
      obstacle(x,-26,3.35);
      for(let j=0;j<8;j++){
        B(g,nuit,x,.03,-18+j*2,4.6,.08,1.93);
        for(let l of [-1,1])B(g,k<0?ambre:violet,x+l*1.94,.09,-18+j*2,.09,.04,1.91);
      }
      for(let j=0;j<3;j++){
        mine(g,k*43,-49+14*j,k>0);
        obstacle(k*43,-49+14*j,3.45);
      }
      for(let i=0;i<3;i++){
        const z=5-i*16;
        B(g,or,k*10,8,z+1.23,3.8,.22,.28);
        B(g,k<0?0x812d16:0x41205e,k*10,5.66,z+1.22,3.25,4.48,.13);
        cristal(g,k*10,5.66,z+1.35,1.69,k<0?ambre:violet);
      }
    }
    arche(g,0,-18,1.24,azur);
    for(let k of [-1,1])obstacle(4.71*k,-18,1.64);
  }
  let plateau;
  function construire(){
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(43,1,.05,135);
    const rng=semence(273,73),fixe=G(sc,0,0,0);
    sc.background=new THREE.Color(0x122243);sc.fog=new THREE.FogExp2(0x334363,.022);
    const ciel=new THREE.HemisphereLight(0xfff0da,0xb5b6ec,.85);
    const face=new THREE.DirectionalLight(0xffedd4,.88);face.position.set(-5,9,7);
    const halo=new THREE.PointLight(0xff8731,2.7,11);sc.add(ciel,face,halo);
    const etoiles=new THREE.BufferGeometry(),pts=[];
    for(let j=0;j<1800;j++)pts.push(rng(-66,66),rng(1,52),-54);
    etoiles.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    sc.add(new THREE.Points(etoiles,new THREE.PointsMaterial({color:0xffffff,size:.11,fog:false})));
    piece(fixe, boule,lueurMat(0xffecc4),4,4,4,-15,17,-48);
    B(fixe,acier,0,-.52,0,120,1,118);
    for(let i=0;i<34;i++){
      const x=rng(-48,48),z=rng(-44,-27),h=rng(5,16);
      piece(fixe,roc,nuit,7,h,7,x,0,z);
      piece(fixe,gCone,0xacc5e4,5,h*.75,5,x,h*.9,z);
    }
    const ville=G(sc,0,0,0);
    arche(ville,0,-12,1.31,azur);
    for(const k of [-1,1]){
      for(let j=0;j<5;j++){
        const x=k*(7+j*3.14),h=18-j*2;
        B(ville,nuit,x,h/2,-15,3.3,h,6);
        for(let e=1;e<h;e+=3)for(let l of [-.65,.65])B(ville,j%2?soleil:azur,x+l,e,-11.92,.36,1.27,.14);
        for(let e of [.5,h-1])B(ville,or,x,e,-15,3.51,.46,6.37);
        piece(ville,gCone,acier,2.43,5,2.43,x,h+2.5,-15);
      }
      for(let z=-7;z<17;z+=5){
        pilier(ville,acier,k*5,10,z,1.04,20);
        for(const y of [.5,6,14])pilier(ville,or,k*5,y,z,1.29,.35);
        cristal(ville,k*5,4,z+1.15,1.42,azur);
        pilier(ville,nuit,k*3,1,z,.35,2);
        cristal(ville,k*3,2.18,z,.73,ambre);
      }
      B(ville,or,k*2.4,.04,0,.1,.04,42);
    }
    B(ville,nuit,0,22,-3,58,4,57);
    for(let i=0;i<32;i++)cristal(ville,rng(-20,20),19,rng(-17,10),rng(2,6),i%4?acier:azur);
    B(ville,0x17406b,0,.008,0,4.68,.04,42);
    const four=G(sc,0,0,0);forge(four,0,-4);
    const galerie=G(sc,0,0,0);arche(galerie,0,-9,1,azur);
    for(let k of [-1,1])for(let i=0;i<5;i++){
      piece(galerie,roc,0x322c47,3,7,3,k*6,2,-10+i*4);
      const amas=G(galerie,k*4.92,0,-10+i*4,k*Math.PI/2);amas.scale.setScalar(.52);mine(amas,0,0,i%2===0);
    }
    const corruption=G(sc,0,0,0);mine(corruption,0,-2,true);
    const minerai=G(sc,0,0,0);mine(minerai,0,-3,false);
    for(const o of [fixe,ville,four,galerie,corruption,minerai])reunir(o);
    const meteor=G(sc,0,0,0);
    for(let i=0;i<19;i++){
      const e=1-i/20;
      piece(meteor,roc,i<5?soleil:ambre,e,e,e,i*.67,i*.47,0);
    }
    reunir(meteor);
    const coeur=G(sc,0,0,0);
    cristal(coeur,0,0,0,.63,azur);
    for(let i=0;i<3;i++)piece(coeur,new THREE.TorusGeometry(.8+i*.115,.023,6,36),i===2?soleil:azur,1,1,1,0,0,0).rotation.x=i;
    const ombre=G(sc,0,0,0);
    for(let k of [-1,1]){
      piece(ombre,boule,violet,.65,.13,.11,k*1.17,2,0).rotation.z=k*.27;
      piece(ombre,boule,nuit,.06,.147,.05,k*1.17,2,.101);
    }
    const bete=G(sc,0,0,0),cornes=G(bete,0,0,0);
    const pelage=new THREE.MeshPhongMaterial(),yeux=new THREE.MeshBasicMaterial();
    piece(bete,boule,pelage,.64,.68,1.23,0,1.13,0);
    piece(bete,boule,pelage,.5,.56,.58,0,1.83,.77);
    piece(bete,boule,pelage,.34,.26,.38,0,1.69,1.17);
    piece(bete,boule,nuit,.15,.113,.09,0,1.73,1.51);
    for(let k of [-1,1]){
      piece(bete,boule,yeux,.091,.068,.07,k*.235,1.97,1.246);
      piece(bete,boule,pelage,.128,.31,.11,k*.405,2.22,.73).rotation.z=-k*.74;
      for(let l of [-1,1])pilier(bete,pelage,k*.37,.585,l*.69,.144,1.19);
      cristal(cornes,k*.35,2.6,.64,.75,violet,-k*.43);
      for(let i=0;i<5;i++)cristal(cornes,k*.4,1.77,-1+i*.36,.54,violet,-k*.35);
      piece(cornes,gCone,soleil,.082,.39,.082,k*.197,1.41,1.37).rotation.z=Math.PI;
    }
    const peuple=Array.from({length:7},(_,i)=>peuples.acteur(sc,i,true));
    const poussiere=new THREE.BufferGeometry(),p=[];
    for(let i=0;i<730;i++)p.push(rng(-10,10),rng(-8,14),rng(-11,9));
    poussiere.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    const vent=new THREE.Points(poussiere,new THREE.PointsMaterial({size:.048,color:0xffffff}));sc.add(vent);
    return {sc,cam,ville,four,galerie,corruption,minerai,meteor,coeur,ombre,bete,cornes,pelage,yeux,peuple,vent,halo,face};
  }
  function dessiner(t,aspect){
    plateau??=construire();
    const {sc,cam,ville,four,galerie,corruption,minerai,meteor,coeur,ombre,bete,cornes,pelage,yeux,peuple,vent,halo,face}=plateau;
    const a=piste.plans;
    let n=0;while(n+1<a.length&&a[n+1][0]<=t)n++;
    const progression=(i,j=i)=>doux(a[i][0],a[j+1]?.[0]??piste.duree,t);
    const v=progression(n),dans=(...l)=>l.includes(n);
    cam.aspect=aspect;cam.updateProjectionMatrix();
    function plan(x,y,z,X,Y,Z){
      const recul=Math.max(1,1.12/aspect);
      cam.position.set(X+(x-X)*recul,Y+(y-Y)*recul,Z+(z-Z)*recul);cam.lookAt(X,Y,Z);
    }
    const mal=n>=15&&n<25;
    sc.fog.color.setHex(mal?0x2e163c:0x334363);
    sc.background.setHex(mal?0x180f26:0x102046);
    ville.visible=dans(2,4,5,14,22,23,24,25,26,28,34);
    four.visible=dans(3,13,32);galerie.visible=dans(10,11,15,16,17,18,19,20,21,27,29,30,31);
    corruption.visible=dans(16,17,19,20,21,22);
    corruption.scale.setScalar(n===16?.07+.29*v:n===17?.36+.64*v:1);
    minerai.visible=dans(9,11,12,27,31);
    minerai.scale.setScalar(n===9?.03+.74*v:1);
    vent.position.set(Math.sin(t*.4),-((t*.84)%8),0);
    vent.material.color.setHex(mal?0xd593ff:four.visible?0xffab43:0xd9f4ff);
    face.intensity=mal?.55:.94;
    const chute=progression(7,8);
    meteor.visible=dans(7,8);meteor.position.set(13-13*chute,21-20*chute*chute,-16+12*chute);
    coeur.visible=dans(12,13,15,20,21,27,29,30,33);
    coeur.rotation.set(.28*Math.cos(t),t*.93,.24);
    coeur.position.set(0,1.56+.157*Math.sin(t*2),0);
    coeur.scale.setScalar(n===13?.44:n===33?.3+v:1);
    ombre.visible=dans(21,29,30);ombre.position.set(0,.33,-4);ombre.scale.y=.25+.75*v;
    bete.visible=n===18;const m=doux(.3,.78,v);
    bete.position.set(0,.01,0);bete.rotation.y=.6-.94*v;bete.scale.setScalar(.78+m*.54);
    cornes.visible=m>.04;cornes.scale.setScalar(m);
    pelage.color.setHex(0xad6843).lerp(new THREE.Color(0x261533),m);yeux.color.setHex(m>.4?0xff1a51:0x231411);
    halo.color.setHex(mal?0xb52eff:four.visible||meteor.visible?0xff7020:0x50caff);
    halo.position.set(0,2,1.35);halo.intensity=1.6;
    if(n===9){halo.intensity=3+18*(1-v)**6;face.intensity+=6*(1-v)**7}
    if(four.visible)halo.intensity=2.7+.53*Math.cos(21*t);
    peuple.forEach((p,i)=>{
      const groupe=dans(5,10,11,14,23,24,25,26,28,34);
      p.g.visible=groupe||(i===0&&dans(2,3,13,31,32));
      const k=i%2?1:-1;
      p.g.position.set(i?k*(1.34+.48*Math.sin(i)):0,.06,i?-1.35-Math.floor((i-1)/2)*1.76:0);
      p.g.rotation.y=i?-k*.28:0;
      const marche=dans(5,10,11,23,25,28);
      if(marche)p.g.position.z+=n===23?8*v:-1+3*v;
      if(n===11||n===10){p.g.position.x+=i?0:1.55;p.g.position.z+=1.2}
      if(four.visible){p.g.position.x=-1.24;p.g.rotation.y=.78}
      if(n===31){p.g.position.x=1.43;p.g.rotation.y=-.83}
      p.tete.rotation.set(.05*Math.cos(t*2+i),.13*Math.sin(t+i),0);
      p.pieds.forEach((o,j)=>o.rotation.x=marche?(j?1:-1)*.52*Math.sin(t*7+i):0);
      p.bras.forEach((o,j)=>o.rotation.x=-p.pieds[j].rotation.x*.65);
      if(four.visible)p.bras[1].rotation.x=-1.14-.73*Math.sin(5.5*t);
      if(n===24||n===26)p.bras[1].rotation.x=-1.92*v;
    });
    switch(n){
      case 0:case 1:case 6:case 33:{
        const w=n<2?progression(0,1):v;
        plan(7-13*w,4+4*w,15-7*w,0,n===33?5:12,-25);break;
      }
      case 2:case 4:case 14:case 22:case 34:
        plan(1-2*v,4+2*v,7-5*v,0,n===34?3:6,-10);break;
      case 3:case 13:case 32:
        plan(2.5-2*v,1.42+.63*v,4.6-.6*v,-.45,1.5,-1);break;
      case 5:case 23:case 25:case 28:
        plan(-1+1.6*v,1.5+.66*v,(n===23?8*v:1.9*v)+5.4,0,1,n===23?8*v:0);break;
      case 7:case 8:
        plan(-4+4*chute,2.4,12,meteor.position.x,meteor.position.y,meteor.position.z);break;
      case 9:
        plan(3-4*v+Math.sin(50*t)*.2*(1-v),2.7,7,0,1.5,-3);break;
      case 10:case 11:
        plan(1.7-3*v,2.8,7.8,0,1.65,-2);break;
      case 12:case 15:case 20:case 21:case 27:case 29:case 30:
        plan(1.84*Math.sin(t*.51),1.69+.38*v,5.6-2.36*v,0,1.53,0);break;
      case 16:case 17:case 19:
        plan(1.7-3.4*v,1.52+v,6.6,0,2.3,-2);break;
      case 18:plan(1.46-2.6*v,1.36,5.2+1.86*m,0,1.54,0);break;
      case 24:case 26:case 31:
        plan(.85-1.42*v,1.08,4.1-1.29*v,n===31?1.31:0,1.04,0);break;
    }
    rendu.render(sc,cam);
    return a[n][1];
  }
  function voix(){
    if(!R.voix||muet||!R.general)return null;
    const audio=new Audio(sourceAudio);audio.volume=Math.min(1,R.general);
    audio.play().catch(()=>{audio.dataset.echec="1"});
    return audio;
  }
  return {dessiner,quartier,voix,piste};
})();
