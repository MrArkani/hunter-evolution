/* Le cimetière est un lieu isolé au-delà du monde jouable. Le décor est
   construit au premier décès et réutilisé sans toucher au monde de chasse. */
const cimetiere=(()=>{
  const duree=30000,origine=RAYON+180;
  let debut=null,decor=null;
  function construire(){
    const sc=new THREE.Scene(),vue=new THREE.PerspectiveCamera(43,1,.1,115);
    sc.background=lin(0x263957);sc.fog=new THREE.FogExp2(lin(0x425979),.052);
    const ile=new THREE.Group();ile.position.z=origine;sc.add(ile);
    const lune=new THREE.DirectionalLight(0xb9dbff,1.35);
    lune.position.set(-5,9,-4);sc.add(lune,new THREE.HemisphereLight(0xbdd9ff,0x776b93,.95));
    const disque=new THREE.MeshBasicMaterial({color:0xfff2cd,fog:false});
    piece(ile,gBoule,disque,3,3,3,-21,10,-43);
    const clair=halo(0x9bcfff,20,true),bougies=[];
    clair.material.fog=false;clair.material.opacity=.32;
    clair.position.set(-21,10,-42);ile.add(clair);
    const solGris=mat(0x344653,txRoche),pierre=mat(0x87919b,txRoche);
    piece(ile,gCyl,solGris,37,2,37,0,-1,0);
    const hasard=hasardDe(154),fer=mat(0x181b29),or=lueurMat(0xffb33e);
    for(let i=0;i<60;i++){
      const a=i*2.4,r=14+hasard()*14,h=4+hasard()*9,x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(z<0&&Math.abs(x+.4*(10-z))<7)continue;
      piece(ile,gCone,0x162635,2.4,h,2.4,x,h/2,z);
      piece(ile,gCone,0x1e3341,2,h*.85,2,x,h*.75,z);
    }
    for(let i=0;i<18;i++){
      const p=piece(ile,gCyl,pierre,1.3,.09,.63,hasard()*.25,.015,8-i*.95);
      p.rotation.y=hasard()*.3;
    }
    for(const cote of [-1,1]){
      const x=cote*2.2;
      piece(ile,gBoite,solGris,7,.6,.5,x+cote*3.5,.3,-6);
      for(let i=0;i<20;i++){
        const xx=x+cote*i*.36;
        piece(ile,gCyl,fer,.035,1.75,.035,xx,1.3,-6);
        piece(ile,gCone,fer,.09,.29,.09,xx,2.24,-6);
      }
      piece(ile,gBoite,fer,7,.08,.08,x+cote*3.5,1.7,-6);
      piece(ile,gBoite,pierre,.7,3.8,.7,x,1.9,-6);
      piece(ile,gBoite,solGris,.9,.28,.9,x,3.86,-6);
      piece(ile,gCone,fer,.56,1.7,.56,x,4.8,-6);
      for(let i=0;i<12;i++){
        const t=new THREE.Group();ile.add(t);
        t.position.set(cote*(2.5+Math.floor(i/4)*2+hasard()*.55),0,4.3-(i%4)*2.65);
        t.rotation.y=-cote*(.15+hasard()*.43);t.rotation.z=hasard()*.18-.09;
        t.scale.setScalar(.78+hasard()*.45);
        piece(t,gBoite,solGris,1.23,.25,.68,0,.12,0);
        if(i%3===0){
          piece(t,gBoite,pierre,.29,1.98,.32,0,1,0);
          piece(t,gBoite,pierre,1.06,.27,.32,0,1.48,0);
        }else{
          piece(t,gBoite,pierre,.96,1.2,.35,0,.8,0);
          piece(t,gBoule,pierre,.48,.42,.175,0,1.39,0);
          for(let j=0;j<3;j++)piece(t,gBoite,solGris,.56-j*.09,.045,.02,0,1.14-j*.16,.18);
        }
        if(i<4){
          piece(t,gCyl,0xffcf8a,.085,.28,.085,.36,.38,.26);
          piece(t,gBoule,or,.055,.12,.055,.36,.63,.26);
          const flamme=halo(0xff8126,1.4,true);
          flamme.position.set(.36,.63,.33);t.add(flamme);bougies.push(flamme);
        }
      }
      const feu=new THREE.PointLight(0xff822c,2,4.7);
      feu.position.set(cote*2.1,1.1,3.8);ile.add(feu);
    }
    // Robe ondulée, tête et mains mobiles, éclairage spectral au sol.
    const esprit=new THREE.Group();ile.add(esprit);
    const voile=new THREE.MeshBasicMaterial({color:0x9dfaff,transparent:true,opacity:.76,depthWrite:false,side:THREE.DoubleSide});
    const robe=new THREE.CylinderGeometry(.42,.79,1.6,40,9,true),pos=robe.attributes.position,base=pos.array.slice();
    piece(esprit,robe,voile,1,1,1,0,0,0);
    piece(esprit,gBoule,voile,.55,.65,.52,0,.91,0);
    const brume=halo(0x25cfff,4.6,true);brume.material.opacity=.27;
    brume.position.set(0,.35,-.3);esprit.add(brume);
    const mains=[];
    for(const k of [-1,1]){
      piece(esprit,gBoule,0x142845,.09,.165,.075,k*.19,.98,.475);
      mains.push(piece(esprit,gBoule,voile,.16,.34,.19,k*.64,.22,.21));
    }
    const reflet=new THREE.PointLight(0x49eeff,2.5,6);
    ile.add(reflet);
    const lucioles=new THREE.Group();ile.add(lucioles);
    const lueurs=[];
    for(let i=0;i<80;i++)lueurs.push(hasard()*16-8,hasard()*5,hasard()*12-7);
    lucioles.add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(lueurs,3)),new THREE.PointsMaterial({color:0xaeffff,size:.046})));
    return (t,fin)=>{
      const u=Math.min(1,Math.max(0,(t-.65)/2)),k=u*u*(3-2*u);
      esprit.position.set(Math.sin(t*.58)*.6,-1.7+3.45*k+.18*Math.sin(t*2),1+.8*Math.cos(t*.55));
      esprit.rotation.y=Math.sin(t*.7)*.32;
      mains.forEach((m,i)=>{m.position.y=.35+.16*Math.sin(t*1.6+i);m.rotation.z=(i?1:-1)*.8});
      for(let i=0;i<pos.count;i++){
        const j=i*3,a=Math.atan2(base[j],base[j+2]),v=.5-base[j+1]/1.6;
        pos.setXYZ(i,base[j]+v*v*.18*Math.sin(t*2+v*4),base[j+1]+v*.15*Math.sin(6*a+t*3),base[j+2]+v*v*.12*Math.cos(4*a+t*2));
      }
      pos.needsUpdate=true;reflet.position.copy(esprit.position);reflet.intensity=k*(2.6+.5*Math.sin(t*3));
      bougies.forEach((f,i)=>f.material.opacity=.5+.09*Math.sin(t*7+i)+.04*Math.sin(t*13+i));
      lucioles.rotation.y=t*.06;lucioles.position.y=.24*Math.sin(t*.7);
      vue.aspect=cam.aspect;vue.updateProjectionMatrix();
      vue.position.set(Math.sin(t*.25)*1.25,2.5+2.6*(1-k),origine+9.4+3*(1-k)+fin*3);
      vue.lookAt(0,1.9,origine+.6);
      rendu.render(sc,vue);
    };
  }
  function commencer(){
    if(!decor)decor=construire();
    debut=performance.now();enPause=true;lacher();annulerMonture();
    J.x=0;J.z=origine;J.vie=0;
    $("jeu").classList.add("defunt");
    $("sejour").innerHTML=`<strong>${"Cimetière des âmes"}</strong><div><span>${"Retour au village"}</span><b id="decompte">30 s</b><i id="sablier"></i><small>${"Tu as perdu la moitié de ton sac."}</small></div>`;
  }
  function dessiner(t){
    const passe=Math.max(0,t-debut),reste=Math.max(0,duree-passe);
    if(!reste){
      debut=null;$("jeu").classList.remove("defunt");$("sejour").replaceChildren();
      Object.assign(J,{x:0,z:3,y:sol(0,3),yaw:Math.PI,pitch:-.08,vie:vieMax(),end:endMax(),balles:arme().charg,rech:0,invu:3,nage:false});
      $("jeu").classList.remove("nage");if(compagnon)faireVenir(compagnon);
      degatsFlash=0;lacher();majSacHud();enPause=!panneau.hidden;
      dire(chefAttendu()?"Retour au village · Pause → Affronter le boss":"Retour au village",4);return;
    }
    $("decompte").textContent=Math.ceil(reste/1000)+" s";
    $("sablier").style.transform="scaleX("+reste/duree+")";
    $("sejour").style.setProperty("--fondu",Math.max(0,1-Math.min(passe,reste)/900));
    decor(passe/1000,Math.max(0,1-reste/1200));
  }
  return {commencer,dessiner,get actif(){return debut!==null}};
})();
