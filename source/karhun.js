// Karhûn. Les coordonnées du décor sont relatives à la grande avenue.
const karhun=(()=>{
  const {x:X,y:Y,z:Z}=KAR,{bloc:B,groupe:G,reunir}=villages;
  const nuit=0x172b45,granit=0x475975,ardoise=0x263e60,neige=0xe3f6ff,cuivre=0xbd7332,
    or=0xf5bd60,bleu=0x144c98,bois=0x653a2a,pierre=0x839bb0;
  const cristal=lueurMat(0x74edff),lampe=lueurMat(0xffc15a),feu=lueurMat(0xffe6a8);
  const facette=new THREE.DodecahedronGeometry(1,0),prisme=new THREE.OctahedronGeometry(1);
  const habitants=[],ic=()=>s.kar??={vu:true,etape:0};
  let ville,roi,indice,plan,action,horloge=0,icone;
  function cyl(g,c,x,y,z,r,h){return piece(g,gCyl,c,r,h,r,x,y,z)}
  function obstacle(x,z,r){bloquer(X+x,Z+z,r)}
  function diamant(g,c,x,y,z,r,h){return piece(g,prisme,c,r,h,r,x,y,z)}
  function embleme(g,x,y,z,e){
    const h=G(g,x,y,z);h.scale.setScalar(e);
    for(const k of [-1,1])for(const j of [-1,1])B(h,or,k*.48,j*.63,0,.14,1.72,.18).rotation.z=k*j*.65;
    diamant(h,cristal,0,0,.1,.4,.85);
  }
  function banniere(g,x,y,z){
    B(g,cuivre,x,y+2.55,z,3.8,.17,.22);B(g,bleu,x,y,z,3,5,.11);
    for(const k of [-1,1])B(g,or,x+k*1.35,y,z+.08,.085,5,.07);
    B(g,or,x,y-2.28,z+.08,2.8,.12,.07);embleme(g,x,y,z+.15,1);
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
    const statue=peuples.acteur(g,3,true).g;
    statue.traverse(o=>{
      if(!o.isMesh)return;
      o.material=o.material===mat(0xe3aa52)||o.material===mat(0x59e5fc)?dalleClaire:
        o.material===mat(0x18446e)?soubassement:pierreTaille;
    });
    return statue;
  }
  // La cité prolonge le monde au-delà de sa frontière nord. Seule sa porte rejoint le chemin.
  const demi=KAR.demi,avant=KAR.porte,arriere=KAR.nord,roiZ=KAR.roi;
  const portail={demi:8.6};
  const pierreTaille=mat(0x67788c,txRoche,.97),soubassement=mat(0x384759,txRoche,.99),
    dalleClaire=mat(0x9ca9b7,txRoche,.98),fer=mat(0x232b34,txRoche,.74),
    acier=mat(0x596875,txRoche,.6),etoffe=0x28466a;
  const murs=[],maisons=[],abris=[],battants=[],gardes=[],creneaux=0x64748a;
  const lumiereTour=lueurMat(0xffbe66),rouge=0x66292d;
  let ouverturePorte=0,porteOuverte=false,nombreMursEnceinte=0;

  function mur(x,z,largeur,longueur){
    murs.push({x0:x-largeur/2,x1:x+largeur/2,z0:z-longueur/2,z1:z+longueur/2});
  }
  function dedansCite(x,z,marge=0){
    return Math.abs(x-X)<demi+marge&&z>Z+arriere-marge&&z<Z+avant+marge;
  }
  function coupeMur(ax,az,bx,bz,m,r){
    const x0=m.x0-r,x1=m.x1+r,z0=m.z0-r,z1=m.z1+r;
    const dx=bx-ax,dz=bz-az;
    if(ax>x0&&ax<x1&&az>z0&&az<z1){
      // Une sauvegarde ancienne ou une poussée peut placer le joueur dans un mur.
      // L’autoriser à se dégager vers la face la plus proche.
      if(bx<=x0||bx>=x1||bz<=z0||bz>=z1)return false;
      const a=Math.min(ax-x0,x1-ax,az-z0,z1-az),b=Math.min(bx-x0,x1-bx,bz-z0,z1-bz);
      return b>=a;
    }
    let entree=0,sortie=1;
    if(Math.abs(dx)<1e-8){if(ax<=x0||ax>=x1)return false}
    else{
      const a=(x0-ax)/dx,b=(x1-ax)/dx;
      entree=Math.max(entree,Math.min(a,b));sortie=Math.min(sortie,Math.max(a,b));
    }
    if(Math.abs(dz)<1e-8){if(az<=z0||az>=z1)return false}
    else{
      const a=(z0-az)/dz,b=(z1-az)/dz;
      entree=Math.max(entree,Math.min(a,b));sortie=Math.min(sortie,Math.max(a,b));
    }
    return sortie>0&&entree<=sortie&&entree<=1;
  }
  function trajetLibre(x0,z0,x,z,r=.5,altitude=false){
    if(Math.min(z0,z)>Z+avant+48||Math.max(z0,z)<Z+arriere-10||
      Math.min(x0,x)>X+demi+16||Math.max(x0,x)<X-demi-16)return true;
    if(!ville)batir();
    const a=x0-X,b=z0-Z,c=x-X,d=z-Z;
    if(ouverturePorte<.88&&coupeMur(a,b,c,d,{
      x0:-portail.demi,x1:portail.demi,z0:avant-.9,z1:avant+.9,
    },r))return false;
    const total=altitude?nombreMursEnceinte:murs.length;
    for(let i=0;i<total;i++)if(coupeMur(a,b,c,d,murs[i],r))return false;
    return true;
  }
  function limiterTrajet(o,x,z,r,altitude=false){
    const a=o.x,b=o.z;
    if(trajetLibre(x,z,a,b,r,altitude))return;
    if(trajetLibre(x,z,a,z,r,altitude))o.z=z;
    else if(trajetLibre(x,z,x,b,r,altitude))o.x=x;
    else{o.x=x;o.z=z}
  }
  function coucherSousToit(x,z){
    return abris.some(a=>Math.abs(x-X-a.x)<a.w&&Math.abs(z-Z-a.z)<a.d);
  }
  function lanterne(g,x,y,z,h=1){
    const l=G(g,x,y,z);l.scale.setScalar(h);
    cyl(l,fer,0,.03,0,.28,.1);
    cyl(l,fer,0,.65,0,.28,.12);
    cyl(l,lumiereTour,0,.35,0,.18,.52);
    for(const i of [-1,1])for(const j of [-1,1])B(l,cuivre,i*.17,.35,j*.17,.048,.6,.048);
    piece(l,gCone,fer,.34,.23,.34,0,.8,0);
  }
  function tour(g,x,z,h,largeur=12,devant=1){
    const t=G(g,x,0,z),l=largeur;
    B(t,pierreTaille,0,h/2,0,l,h,l);
    for(let i=0;i<5;i++){
      const y=1+i*(h-2)/4;
      B(t,soubassement,0,y,0,l+1,.7,l+1);
    }
    for(const k of [-1,1]){
      B(t,dalleClaire,k*(l/2-.2),h/2,0,1.08,h,l+.75);
      for(let y=5;y<h-2;y+=5){
        B(t,nuit,k*l*.19,y,devant*(l/2+.03),.93,2.1,.19);
        B(t,lumiereTour,k*l*.19,y,devant*(l/2+.15),.51,1.5,.1);
      }
    }
    B(t,dalleClaire,0,h,0,l+2,1,l+2);
    for(const k of [-1,1])for(let i=-1;i<=1;i++){
      B(t,creneaux,i*l*.35,h+1.25,k*(l/2+.35),l*.22,2.2,1.1);
      B(t,creneaux,k*(l/2+.35),h+1.25,i*l*.35,1.1,2.2,l*.22);
    }
    lanterne(t,0,h+1,0,2.2);
    return t;
  }
  function courtine(g,x,z,longueur,vertical=false){
    const t=G(g,x,0,z,vertical?Math.PI/2:0),haut=18,ep=5.5;
    B(t,pierreTaille,0,haut/2,0,longueur,haut,ep);
    B(t,soubassement,0,.95,0,longueur,1.9,ep+1.35);
    for(const y of [5,10,15,17.8])B(t,y===17.8?dalleClaire:soubassement,0,y,0,longueur,.54,ep+1);
    const n=Math.ceil(longueur/5);
    for(let i=0;i<n;i++){
      const x0=-longueur/2+(i+.5)*longueur/n;
      for(const k of [-1,1])B(t,creneaux,x0,19,k*2.35,2.65,2.2,1.25);
      if(i%4===0)B(t,soubassement,x0,8,2.75,1.62,16,1.6);
    }
    mur(x,z,vertical?ep:longueur,vertical?longueur:ep);
  }
  function statue(g,k){
    const x=k*25,z=avant+6;
    B(g,soubassement,x,1.4,z,15.2,2.8,13.2);
    B(g,dalleClaire,x,3,z,14.4,.65,12);
    const p=effigie(g);
    p.position.set(x,3.35,z);p.scale.setScalar(17);
    p.rotation.y=-k*.13;
    for(const a of p.children.slice(-2))a.rotation.x=-.44;
    for(const i of [-1,1])B(p,pierre,i*.19,.68,.51,.28,.23,.24);
    B(p,pierre,0,.33,.60,.117,.69,.095);
    B(p,dalleClaire,0,.73,.60,.51,.082,.135);
    cyl(p,soubassement,0,.83,.60,.079,.17);
    diamant(p,dalleClaire,0,.96,.6,.075,.15);
    embleme(g,x,1.5,z+6.7,1.15);
    mur(x,z,15.2,13.2);
  }
  function portailFer(g){
    const z=avant;
    for(const k of [-1,1]){
      const x=k*(demi+portail.demi)/2;
      courtine(g,x,z,demi-portail.demi);
      tour(g,k*13.8,z,31,9.5);
      mur(k*13.8,z,9.5,9.5);
      statue(g,k);
      lanterne(g,k*7,3,z+3.3,1.3);
      banniere(g,k*12.7,11,z+4.9);
      const battant=G(ville,k*portail.demi,0,z);
      battants.push({g:battant,k});
      const w=portail.demi;
      B(battant,fer,-k*w/2,9.25,0,w,18.5,1.12);
      for(let i=0;i<=6;i++){
        const u=-k*(i+.22)*w/6.5;
        B(battant,acier,u,9.25,.62,.22,18.4,.24);
        for(let y=1.5;y<18;y+=2)diamant(battant,cuivre,u,y,.79,.10,.20);
      }
      for(const y of [1.35,4.6,13.6,17.65]){
        B(battant,acier,-k*w/2,y,.66,w,.65,.27);
        B(battant,acier,-k*w/2,y,-.66,w,.65,.27);
      }
      for(const a of [-1,1]){
        B(battant,acier,-k*w/2,9,.69,w*1.16,.47,.29).rotation.z=a*.89;
      }
      embleme(battant,-k*w/2,11.4,.91,1.13);
      reunir(battant);
    }
    B(g,soubassement,0,21.1,z,25,5.25,9);
    B(g,dalleClaire,0,24,z,26.5,1.1,10);
    for(let i=-5;i<=5;i++)B(g,pierreTaille,i*2.4,25.25,z+4.2,1.4,2.1,1.6);
    embleme(g,0,21.25,z+4.62,2.28);
    for(const k of [-1,1])B(g,cuivre,k*4.2,18.94,z+4.68,9.8,.29,.26).rotation.z=k*.43;
  }
  function enceinte(){
    const total=avant-arriere;
    for(const k of [-1,1])for(let i=0;i<5;i++){
      const z=avant-(i+.5)*total/5,secteur=G(ville,0,0,0);
      courtine(secteur,k*demi,z,total/5, true);
      const borne=avant-i*total/5;
      tour(secteur,k*demi,borne,28+(i%2)*4,12);
      mur(k*demi,borne,12,12);
      reunir(secteur);
    }
    for(let i=0;i<6;i++){
      const x=-demi+(i+.5)*demi/3,secteur=G(ville,0,0,0);
      courtine(secteur,x,arriere,demi/3);
      tour(secteur,-demi+i*demi/3,arriere,30,11);
      mur(-demi+i*demi/3,arriere,11,11);
      reunir(secteur);
    }
    const angle=G(ville,0,0,0);
    tour(angle,demi,arriere,30,11);
    mur(demi,arriere,11,11);
    reunir(angle);
  }
  function sommets(){
    const fond=G(ville,0,0,0),rocher=mat(0x46566d,txRoche,1),glace=mat(0xc3d7e6,txRoche,1);
    const pic=(x,z,h,l,d,a)=>{
      piece(fond,facette,rocher,l,h*.65,d,x,h*.29-11,z).rotation.y=a;
      piece(fond,gCone,glace,l*.51,h*.64,d*.5,x-3,h*.75-11,z).rotation.y=a;
    };
    for(const k of [-1,1])for(let i=0;i<6;i++){
      pic(k*(demi+45+(i%3)*15),-24-51*i,64+i%4*13,43,44,i*.8);
    }
    for(let i=0;i<7;i++)pic((i-3)*49,arriere-62-(i%2)*18,92+(i%3)*22,52,61,i*.9);
    reunir(fond);
    fond.traverse(o=>{if(o.isMesh)o.castShadow=false});
  }
  function planCarte(g,X_,Y_,petit){
    if(!ville)batir();
    const x=x=>X_(X+x),z=z=>Y_(Z+z);
    const bloc=(cx,cz,w,d,c)=>{
      g.fillStyle=c;g.fillRect(x(cx-w/2),z(cz-d/2),x(cx+w/2)-x(cx-w/2),z(cz+d/2)-z(cz-d/2));
    };
    const milieu=(avant+arriere)/2,profondeur=avant-arriere;
    bloc(0,milieu,demi*2,profondeur,"#243b4d");
    for(const cx of [0,-79,79])bloc(cx,milieu,cx?9:18,profondeur,"#b3a381");
    for(const cz of [-35,-92,-145,-199])bloc(0,cz,demi*2,8.5,"#7f8583");
    for(const h of maisons)bloc(h.x,h.z,13.4,12.8,h.accessible?"#78adbc":"#456480");
    for(const k of [-1,1]){
      bloc(k*demi,milieu,4,profondeur,"#91a6b8");
      bloc(k*(demi+portail.demi)/2,avant,demi-portail.demi,4,"#91a6b8");
      bloc(k*25,avant+6,10,9,"#839ba9");
    }
    bloc(0,arriere,demi*2+4,4,"#91a6b8");
    bloc(0,avant,portail.demi*2,3,porteOuverte?"#eaca8c":"#627486");
    bloc(0,-233,64,58,"#6b83a3");bloc(0,roiZ,8,7,"#f5c570");
    if(!petit){
      g.save();g.textAlign="center";g.font="600 15px Inter,sans-serif";g.fillStyle="#fff0cc";
      g.fillText("Château de Durgan",x(0),z(-222));
      g.fillText("Grande porte",x(0),z(avant+10));
      g.restore();
    }
  }
  function maisonNaine(g,x,z,i,accessible){
    const h=G(g,x,0,z),w=13.4,d=12.8,toit=i%3===0?0x34506b:i%3===1?0x516071:0x3e4659,
      clair=i%2?dalleClaire:pierreTaille,haut=accessible?7.2:7.8+i%4*1.6;
    const face=z+d/2,demiPorte=1.7;
    B(h,soubassement,0,accessible?-.105:.125,0,w+.34,.25,d+.32);
    if(accessible){
      B(h,0xa77b59,0,.05,0,w-.6,.1,d-.6);
      for(let j=-5;j<=5;j++)B(h,bois,j*1.1,.102,0,.022,.008,d-.62);
      for(const k of [-1,1]){
        B(h,clair,k*(w/4+demiPorte/2),haut/2,d/2,w/2-demiPorte,haut,.48);
        B(h,clair,k*w/2,haut/2,0,.48,haut,d);
        mur(x+k*(w/4+demiPorte/2),face,w/2-demiPorte,.48);
        mur(x+k*w/2,z,.48,d);
      }
      B(h,clair,0,haut/2,-d/2,w,haut,.48);mur(x,z-d/2,w,.48);
      B(h,soubassement,0,(haut+3.25)/2,d/2,3.4,haut-3.25,.48);
      const tapis=i%2?rouge:etoffe;
      B(h,tapis,0,.118,-.25,3.25,.025,7.9);
      for(const k of [-1,1])B(h,cuivre,k*1.52,.136,-.25,.09,.014,7.75);
      for(const k of [-1,1]){
        B(h,bois,k*(w/2-.29),.98,0,.12,.19,d-.62);
        B(h,bois,k*(w/2-.3),1.69,0,.16,.12,d-.62);
      }
      const foyer=G(h,0,0,-5.62);
      B(foyer,soubassement,0,.18,0,3.5,.36,1.45);
      B(foyer,nuit,0,1.06,-.34,2.4,1.66,.35);
      B(foyer,pierreTaille,0,2.15,0,3.48,.57,1.27);
      for(const k of [-1,1]){
        B(foyer,pierreTaille,k*1.43,1.1,0,.52,1.86,1.1);
        B(foyer,bois,k*.35,.46,.12,1.3,.16,.19).rotation.y=k*.45;
      }
      for(let j=-2;j<=2;j++){
        const f=piece(foyer,prisme,j%2?lampe:feu,.16,.49-.07*Math.abs(j),.13,j*.27,.65,.24);
        f.rotation.z=j*.14;
      }
      mur(x,z-5.62,3.5,1.45);
      for(const k of [-1,1]){
        B(h,bois,k*4.52,2.7,-6.11,2.7,.14,.54);
        lanterne(h,k*4.7,2.78,-5.98,.64);
        B(h,tapis,k*5.25,3.55,d/2-.28,1.35,2.28,.07);
      }
      B(h,bois,-4.75,.65,-3.9,2.01,1.3,1.35);mur(x-4.75,z-3.9,2.01,1.35);
      B(h,cuivre,-4.75,1.3,-3.25,1.88,.18,.1);
      B(h,bois,4.7,.58,-3.8,2.3,1.16,1.6);mur(x+4.7,z-3.8,2.3,1.6);
      B(h,etoffe,4.7,1.18,-3.8,2.2,.11,1.55);
      B(h,neige,4.7,1.29,-4.28,1.6,.15,.57);
      B(h,bois,-4.35,.76,.95,1.62,1.52,1.6);mur(x-4.35,z+.95,1.62,1.6);
      lanterne(h,-4.35,1.53,.95,.53);
      for(const k of [-1,1])lanterne(h,k*5.2,2.75,2.5,.66);
      abris.push({x,z,w:w/2-.25,d:d/2-.25});
    }else{
      B(h,clair,0,haut/2,0,w,haut,d);mur(x,z,w,d);
      B(h,bois,0,1.64,d/2+.13,3.1,3.25,.22);
      B(h,cuivre,.91,1.53,d/2+.28,.19,.19,.09);
    }
    for(const k of [-1,1]){
      const pente=B(h,toit,k*3.48,haut+1.26,0,8,.35,d+1.39);
      pente.rotation.z=-k*.39;
      B(h,neige,k*3.51,haut+1.43,0,7.75,.18,d+1.25).rotation.z=pente.rotation.z;
      B(h,soubassement,k*(w/2-.4),haut/2,d/2+.08,.73,haut,.71);
      B(h,acier,k*demiPorte,1.63,d/2+.23,.25,3.26,.3);
      for(const y of [2.4,5.14]){
        B(h,nuit,k*4.45,y,d/2+.29,1.65,1.75,.19);
        B(h,lampe,k*4.45,y,d/2+.43,1.2,1.25,.09);
        B(h,bois,k*4.45,y,d/2+.51,.09,1.31,.07);
        B(h,bois,k*4.45,y,d/2+.51,1.22,.08,.07);
      }
    }
    for(let i=0;i<8;i++)B(h,toit,0,haut+i*.34,0,w-i*1.48,.37,d);
    B(h,pierreTaille,2.8,haut+2,-3.5,1.04,4.15,1.04);
    B(h,dalleClaire,2.8,haut+4.2,-3.5,1.39,.31,1.39);
    embleme(h,0,4.6,d/2+.4,.68);
    B(h,cuivre,0,3.34,d/2+.37,3.7,.22,.52);
    maisons.push({x,z,accessible});
  }
  function placePublique(g,x,z){
    const p=G(g,x,0,z);
    cyl(p,soubassement,0,.3,0,3.4,.6);
    cyl(p,dalleClaire,0,.69,0,3,.32);
    cyl(p,granit,0,1.29,0,1.03,1.3);
    diamant(p,cristal,0,2.55,0,.88,2.6);
    mur(x,z,5.4,5.4);
    for(const k of [-1,1]){
      B(p,bois,k*5.2,1.1,2.25,2.7,.15,3.9);
      for(const d of [-1,1])B(p,bois,k*5.2,.51,2.25+d*1.7,2.6,1,.18);
      B(p,k>0?bleu:rouge,k*5.2,2.89,2.25,3.1,.22,4.5).rotation.x=.17;
      for(const d of [-1,1])for(const e of [-1,1])B(p,bois,k*5.2+d*1.3,1.4,2.25+e*1.92,.17,2.8,.17);
      mur(x+k*5.2,z+2.25,2.7,3.9);
      lanterne(p,k*5.2,2.98,3.95,.49);
    }
  }
  function avenues(){
    const milieu=(avant+arriere)/2;
    const solCite=G(ville,0,0,0);
    B(solCite,neige,0,-.17,milieu,demi*2+9,.34,avant-arriere+10);
    for(const [x,w] of [[0,18],[-79,9],[79,9]]){
      B(solCite,soubassement,x,.018,milieu,w,.053,avant-arriere-4);
      for(const k of [-1,1])B(solCite,cuivre,x+k*(w/2-.25),.049,milieu,.19,.028,avant-arriere-5);
    }
    for(const z of [-35,-92,-145,-199]){
      B(solCite,pierreTaille,0,.031,z,demi*2-4,.054,8.5);
      for(const k of [-1,1])B(solCite,dalleClaire,0,.062,z+k*3.8,demi*2-6,.022,.28);
    }
    reunir(solCite);
    let i=0;
    for(const k of [-1,1])for(const x0 of [28,59,101,132]){
      const x=k*x0,quartier=G(ville,0,0,0);
      for(const [ligne,z] of [-53,-76,-110,-130,-161,-185].entries()){
        maisonNaine(quartier,x,z,i++,ligne%2===0&&x0!==132);
      }
      const z=-20;
      if(x0===59||x0===101)placePublique(quartier,x,z);
      for(const z of [-38,-89,-146,-198])lanterne(quartier,x+6,0,z+4,2.4);
      reunir(quartier);
    }
    const avenue=G(ville,0,0,0);
    for(let i=0;i<66;i++){
      const z=avant-3-i*3.3;
      B(avenue,i%2?granit:ardoise,0,.055,z,15.8,.06,3.24);
      if(i%5===1)for(const k of [-1,1]){
        const x=k*11;
        cyl(avenue,pierreTaille,x,2.0,z,.46,4);
        lanterne(avenue,x,4,z,1.13);
        mur(x,z,.92,.92);
      }
    }
    reunir(avenue);
    const seuil=G(ville,0,0,0);
    B(seuil,dalleClaire,0,.044,avant+18,18,.12,31);
    for(const k of [-1,1])B(seuil,cuivre,k*8.3,.12,avant+18,.15,.035,31);
    heritage.quartier(seuil,obstacle);
    reunir(seuil);
  }
  function palais(){
    const g=G(ville,0,0,0),entree=-204,fond=-262,w=32;
    const z0=(entree+fond)/2,profondeur=entree-fond;
    B(g,soubassement,0,.023,z0,2*w,.07,profondeur);
    B(g,ardoise,0,17,z0,2*w+2,2,profondeur+2);
    B(g,nuit,0,10,fond,2*w,20,2);mur(0,fond,2*w,2);
    for(const k of [-1,1]){
      B(g,pierreTaille,k*w,10,z0,2,20,profondeur);mur(k*w,z0,2,profondeur);
      B(g,pierreTaille,k*19,10,entree,26,20,2);mur(k*19,entree,26,2);
      tour(g,k*33,entree+3,39,12);mur(k*33,entree+3,12,12);
      tour(g,k*33,fond,32,12);mur(k*33,fond,12,12);
      for(let z=entree-8;z>fond+4;z-=8){
        B(g,pierreTaille,k*9.1,7.9,z,2.4,15.8,2.5);
        B(g,cuivre,k*9.1,13.5,z,3.1,.56,3.12);
        B(g,dalleClaire,k*9.1,.48,z,3.12,.96,3.1);
        mur(k*9.1,z,2.4,2.5);
        lanterne(g,k*8.2,6.6,z,1.5);
        for(const y of [4.1,9.1,13.1])B(g,cristal,k*30.9,y,z,.18,2.75,1);
      }
      for(const l of [entree-9,entree-32,fond+3])banniere(g,k*10.6,8.1,l);
      B(g,cuivre,k*3.28,.092,z0,.17,.04,profondeur-2.1);
      B(g,cuivre,k*1.9,2.3,roiZ-.7,.47,4.6,.63);
      diamant(g,cristal,k*1.9,4.7,roiZ-.7,.42,1.02);
      lanterne(g,k*4,0,roiZ+2.6,2.05);
    }
    abris.push({x:0,z:z0,w:w-1,d:profondeur/2-1});
    B(g,pierreTaille,0,16.3,entree,15,7.5,3);
    B(g,cuivre,0,18,entree+1.62,24,.43,.42);
    B(g,ardoise,0,23,z0-7,29,12,29);
    B(g,dalleClaire,0,29,z0-7,31,1.15,31);
    for(let i=-5;i<=5;i++)B(g,dalleClaire,i*2.65,30.3,z0+8,1.5,2.2,1.3);
    embleme(g,0,16.8,entree+1.72,2.5);
    B(g,rouge,0,.077,z0,6.4,.06,profondeur-2);
    for(let i=0;i<3;i++)B(g,dalleClaire,0,(i+1)*.075,roiZ+2.55-i*.42,7.4-i*.82,(i+1)*.15,6.1-i*.45);
    B(g,soubassement,0,2.6,roiZ-1.42,3.3,4.9,.54);
    B(g,bleu,0,2.37,roiZ-1.09,2.84,4.08,.22);
    embleme(g,0,3.89,roiZ-.95,1.13);
    B(g,cuivre,0,1.5,roiZ-.43,2.55,.43,2.04);
    B(g,rouge,0,1.76,roiZ-.37,2.27,.13,1.82);
    for(const k of [-1,1])B(g,cuivre,k*1.17,1.95,roiZ-.2,.32,.49,1.61);
    mur(0,roiZ-1.1,3.9,1.0);
    reunir(g);
    roi=peuples.roiKarhun(ville);
    roi.g.position.set(0,1.12,roiZ);roi.g.scale.setScalar(1.47);
    roi.pieds.forEach((f,i)=>{f.rotation.x=-1.24;f.rotation.z=(i?1:-1)*.14});
    roi.bras.forEach((f,i)=>{f.rotation.x=-.79;f.rotation.z=(i?1:-1)*.23});
    roi.tete.rotation.x=.064;
    // Hache de Durgan à portée de sa main, près de l’accoudoir.
    const hache=G(ville,1.5,.45,roiZ+.51);
    hache.rotation.z=-.23;
    cyl(hache,bois,0,1.5,0,.06,2.98);
    piece(hache,facette,acier,1,.44,.17,0,2.71,0);
    cyl(hache,cuivre,0,2.65,0,.08,.28);
    reunir(hache);
  }
  function guerrier(id,k){
    const p=nain(ville,id);
    p.g.position.set(k*5.2,.10,avant+6.7);p.g.scale.setScalar(1.22);
    p.g.rotation.y=-k*.16;
    const arme=G(p.g,k*.68,.03,.13);
    cyl(arme,bois,0,1.02,0,.037,2.04);
    piece(arme,prisme,acier,.125,.53,.105,0,2.03,0);
    cyl(arme,cuivre,0,1.65,0,.062,.1);
    B(p.g,acier,-k*.63,.68,.22,.52,.76,.14);
    embleme(p.g,-k*.63,.69,.31,.16);
    gardes.push(p);
  }
  function batir(){
    ville=G(scene,X,Y,Z);
    const entree=G(ville,0,0,0);
    portailFer(entree);reunir(entree);enceinte();
    nombreMursEnceinte=murs.length;
    sommets();avenues();palais();
    guerrier(2,-1);guerrier(5,1);
    icone=new THREE.Sprite(villages.insigne());icone.position.set(0,3.78,roiZ);ville.add(icone);
    indice=G(ville,5,0,33);
    diamant(indice,cristal,0,.52,0,.65,.95);
    B(indice,0xcb1427,0,1.12,.47,.45,.6,.28);
    B(indice,0xcb1427,.27,1.1,.47,.18,.26,.23);
    B(indice,neige,0,.83,.47,.48,.12,.31);
    const i=new THREE.Sprite(icone.material);i.position.y=2;indice.add(i);
    for(let j=0;j<84;j++){
      const x=[-118,-79,-45,-16,16,45,79,118][j%8]+(j%3-1)*.95;
      habitants.push({id:j+1,x,z:-12-Math.floor(j/8)*17.1,phase:j*1.73,g:null,p:null});
    }
  }
  function maj(dt){
    action=null;
    const x=J.x-X,z=J.z-Z,enVue=dedansCite(J.x,J.z,155);
    if(!enVue||dedans||passage||chroniques.dedans){if(ville)ville.visible=false;return}
    if(!ville)batir();
    ville.visible=true;horloge+=dt;
    porteOuverte=!!s.kar?.porte;
    ouverturePorte=Math.max(0,Math.min(1,ouverturePorte+(porteOuverte?1:-1)*dt*.68));
    for(const {g,k} of battants)g.rotation.y=-k*1.5*doux(0,1,ouverturePorte);
    if(!s.kar&&(dedansCite(J.x,J.z)||Math.hypot(x,z-avant)<48)){
      ic();dire("Karhûn · Royaume des nains",4);sauver();
    }
    indice.visible=s.kar?.etape===1;
    icone.visible=s.kar?.etape!==3;
    icone.position.y=3.78+.12*Math.sin(horloge*3);
    let distance=2.3;
    for(const h of habitants){
      const t=horloge*.16+h.phase,b=Math.sin(t),a=Math.cos(t),pz=h.z+b*5;
      const r=Math.hypot(x-h.x,z-pz);
      if(r>70){if(h.g)h.g.visible=false;continue}
      if(!h.p){h.p=nain(ville,h.id);h.g=h.p.g;h.p.habitant=h}
      const p=h.p;
      p.g.visible=true;p.g.position.set(h.x,.09,pz);
      p.g.rotation.y=a>0?0:Math.PI;
      p.pieds.forEach((f,i)=>f.rotation.x=(i?1:-1)*Math.sin(horloge*7+h.phase)*.55*Math.abs(a));
      p.bras.forEach((f,i)=>f.rotation.x=-p.pieds[i].rotation.x*.65);
      if(r<distance){distance=r;action={p,texte:"Parler à un habitant"}}
    }
    for(const [i,p] of gardes.entries()){
      p.tete.rotation.y=Math.sin(horloge*.67+i)*.11;
      if(Math.hypot(x-p.g.position.x,z-p.g.position.z)<2.7)action={p,texte:"Parler au garde"};
    }
    if(Math.hypot(x,z-roiZ)<4.4)action={p:roi,texte:"Parler au roi Durgan"};
    if(indice.visible&&Math.hypot(x-5,z-33)<2.6)action={texte:"Ramasser la moufle rouge"};
    if(Math.abs(x)<4.2&&Math.abs(z-avant)<8.6&&Math.abs(z-avant)>2.1){
      action={porte:true,texte:porteOuverte?"Fermer la grande porte":"Ouvrir la grande porte"};
    }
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
    ouvrir('<strong>'+(p===roi?'Durgan Brise-Givre · Roi de Karhûn':gardes.includes(p)?'Garde de Karhûn':'Habitant de Karhûn')+'</strong><p>'+lignes[n]+'</p><div>'+bouton("kar:suivant",n+1<lignes.length?"Suite":lignes===memoire?"Chercher la princesse":"Terminer",false,"go")+bouton("fermer","Retour")+'</div>');
    if(p===roi)contenu.insertAdjacentHTML("beforeend",bouton("revoir:glace","Revoir le souvenir"));
    contenu.className="conteKar";$("jeu").classList.add("dialogueVillage");
    plan={p,lignes,n,debut:performance.now()};
  }
  function agir(){
    const a=proximite();if(!a)return false;
    const m=ic();action=null;
    if(a.porte){
      m.porte=!m.porte;porteOuverte=m.porte;
      jouerCri(m.porte?"porte-ouvre":"porte-ferme",X,Z+avant,.85,.67);sauver();
    }else if(!a.p){
      if(m.etape===1){m.etape=2;s.guidage=-172;indice.visible=false;dire("Moufle retrouvée · Retourne voir Durgan",4);sauver()}
    }else if(a.p!==roi){
      parler(a.p,[gardes.includes(a.p)
        ?"Bienvenue à Karhûn. La grande porte est le seul passage. Le château se trouve au bout de l’avenue."
        :["À l’ouest, le feu des fondeurs brûle encore. À l’est, la mine est rongée par les cristaux violets.",
          "On entend parfois trois coups sous la glace. C’était le signal des mineurs perdus.",
          "Traverse les quartiers vers le nord : Durgan siège dans la grande salle du château."][a.p.habitant.id%3]]);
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
      camera.position.set(X+2-k*3,Y+8-k*2,Z+(n===1?64:-182)-4*k);
      camera.lookAt(X,Y+(n===1?13:14),Z+(n===1?avant:roiZ));
    }else{
      const e=p.g.scale.x,dir=Math.cos(p.g.rotation.y);
      camera.position.set(X+x+(.75-k)*e,Y+y+1.55*e,Z+z+dir*(2.86+.6*(1-k))*e);
      camera.lookAt(X+x,Y+y+1.12*e,Z+z);
    }
    const caches=[arsenal,icone,avatarVue,...habitants.filter(q=>q.p!==p&&n===0).map(q=>q.g)].filter(o=>o?.visible);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{caches.forEach(o=>o.visible=true)}
    return true;
  }
  function guide(){
    if(s.guidage!==-172)return null;
    if(s.kar?.etape===1)return {x:X+5,z:Z+33,type:0,nom:"Moufle rouge"};
    if(s.kar?.etape===2)return {x:X,z:Z+roiZ,type:0,nom:"Roi Durgan"};
  }
  function journal(){
    return s.kar?ligne("La princesse disparue",["Parle à Durgan dans le château, au bout de la grande avenue de Karhûn.","Cherche la moufle rouge à l’est de l’avenue enneigée, au sud de la porte.","Rapporte la moufle au roi Durgan.","Premier indice remis au roi · Chapitre terminé"][s.kar.etape],""):"";
  }
  return {nain,maj,proximite,agir,fin,clic,cinema,guide,journal,dedansCite,limiterTrajet,trajetLibre,coucherSousToit,planCarte};
})();
