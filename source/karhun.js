// Karhûn. Les coordonnées du décor sont relatives à la grande avenue.
const karhun=(()=>{
  const {x:X,y:Y,z:Z}=KAR,{bloc:B,groupe:G,reunir}=villages;
  const nuit=0x172b45,granit=0x475975,ardoise=0x263e60,neige=0xe3f6ff,cuivre=0xbd7332,
    or=0xf5bd60,bleu=0x144c98,bois=0x653a2a,pierre=0x839bb0;
  const cristal=lueurMat(0x74edff),lampe=lueurMat(0xffc15a),feu=lueurMat(0xffe6a8);
  const facette=new THREE.DodecahedronGeometry(1,0),prisme=new THREE.OctahedronGeometry(1);
  const habitants=[],ic=()=>s.kar??={vu:true,etape:0,admis:false};
  let ville,roi,indice,plan,action,horloge=0,icone,cour,magasinOuvert;
  const solPalais=.16,ivoire=mat(0xdbe7f0),glaceRoyale=lueurMat(0x93dfff);
  const anneauRoyal=new THREE.TorusGeometry(1,.058,6,24);
  const gardeRoyale=[],service=[],magasins=[],metiers=[],duellistes=[],spectateurs=[];
  let gradins,etincellesDuel,paroleGradins,phaseImpact=-1;
  const centreDuel={x:121,z:-25};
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
  function abri(x,z){
    return abris.find(a=>Math.abs(x-X-a.x)<a.w&&Math.abs(z-Z-a.z)<a.d);
  }
  function coucherSousToit(x,z){return !!abri(x,z)}
  // Les mêmes limites servent à bâtir les rues et à choisir les pas, seuil compris.
  const longitudinales=[[0,solKarhun.largeurAvenue],[-79,9],[79,9]].map(([x,w])=>({x,w,debut:arriere+2,fin:avant-2}));
  const transversales=[-35,-92,-145,-199].map(z=>({x:0,w:demi*2-4,debut:z-4.25,fin:z+4.25}));
  const parvis={x:0,w:solKarhun.largeurAvenue,debut:longitudinales[0].fin,fin:solKarhun.finParvis};
  const rues=[...longitudinales,...transversales,parvis];
  function surface(x,z){
    const px=x-X,pz=z-Z;
    if(Math.abs(px)>demi||pz<arriere||pz>parvis.fin)return "";
    const couverture=abri(x,z);
    if(couverture)return couverture.sol;
    if(rues.some(r=>pz>=r.debut&&pz<=r.fin&&Math.abs(px-r.x)<=r.w/2))return "Pie"+"rre";
    return "";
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
    for(const m of magasins)bloc(m.x,m.z,7,4,"#e8bc83");
    bloc(-69,-29,11,7,"#b06143");bloc(121,-25,22,16,"#ad8b65");
    if(!petit){
      g.save();g.textAlign="center";g.font="600 15px Inter,sans-serif";g.fillStyle="#fff0cc";
      g.fillText("Château de Durgan",x(0),z(-222));
      g.fillText("Grande porte",x(0),z(avant+10));
      g.fillText("Marché",x(0),z(-10));
      g.fillText("Forge",x(-69),z(-35));
      g.fillText("Entraînement",x(121),z(-35));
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
      abris.push({x,z,w:w/2-.25,d:d/2-.25,sol:"Bo"+"is"});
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
  function animerPas(p,phase,amplitude){
    p.pieds.forEach((f,i)=>f.rotation.x=(i?1:-1)*Math.sin(phase)*amplitude);
    p.bras.forEach((f,i)=>f.rotation.x=-p.pieds[i].rotation.x*.74);
  }
  function ajouterItineraires(){
    // Les trajets relient des rues libres et ne traversent ni les étals ni les maisons.
    const rues=[];
    const libre=(a,b)=>{
      if(!trajetLibre(X+a[0],Z+a[1],X+b[0],Z+b[1],.58))return false;
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
      for(let j=0;j<=n;j++){
        const x=X+a[0]+(b[0]-a[0])*j/n,z=Z+a[1]+(b[1]-a[1])*j/n;
        if(voisins(x,z).some(v=>Math.hypot(v.x-x,v.z-z)<v.r+.58))return false;
      }
      return true;
    };
    for(const k of [-1,1])for(const x of [15.5,17,75.5,77.5,80.5,82.5,114,116,146,148]){
      for(const [a,b] of [[-43,-87],[-94,-142],[-148,-193]]){
        const z0=[k*x,a],z1=[k*x,b];
        if(libre(z0,z1))rues.push([z0,z1]);
      }
    }
    for(const k of [-1,1])for(const z of [-88,-90,-143,-144.5,-196,-197.5]){
      const arrets=[15,46,78,111,146].map(x=>[k*x,z]);
      for(let i=1;i<arrets.length;i++)if(libre(arrets[i-1],arrets[i]))rues.push([arrets[i-1],arrets[i]]);
    }
    for(const z of [1,3.8,9,13])for(const k of [-1,1]){
      const arrets=[15,37,63,86,104,144].map(x=>[k*x,z]);
      for(let i=1;i<arrets.length;i++)if(libre(arrets[i-1],arrets[i]))rues.unshift([arrets[i-1],arrets[i]]);
    }
    for(let i=0;i<84&&rues.length;i++){
      const [a,b]=rues[i%rues.length],longueur=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const vitesse=[1.15,1.35,1.63,2.1,2.55,3.05][i%6];
      habitants.push({id:i+1,a,b,longueur,vitesse,phase:i*8.371,p:null});
    }
  }
  function placeSculptee(g,x,z){
    const base=G(g,x,0,z);
    B(base,soubassement,0,.37,0,4.7,.74,4.7);
    B(base,dalleClaire,0,.77,0,4.2,.19,4.2);
    const p=effigie(base);
    p.position.y=.87;p.scale.setScalar(2.9);
    embleme(base,0,.49,2.38,.36);
    mur(x,z,4.7,4.7);
  }
  function marteau(p,metal){
    const arme=G(p.bras[1],.055,-.43,.2);
    cyl(arme,bois,0,.31,0,.045,.63);
    B(arme,metal,0,.59,0,.45,.21,.23);
  }
  function forgeVivante(g){
    const forge=G(g,-69,0,-29);
    B(forge,soubassement,0,.14,0,11,.27,7);
    B(forge,pierreTaille,0,1.65,-2.8,11,3.3,.55);
    for(const k of [-1,1]){
      B(forge,bois,k*5.1,1.72,.87,.45,3.45,.46);
      mur(-69+k*5.1,-28.13,.52,.52);
    }
    B(forge,ardoise,0,3.49,-.55,11.4,.28,5.9).rotation.x=.1;
    B(forge,soubassement,0,.62,0,1.8,1.24,1.02);
    B(forge,acier,0,1.26,0,2.3,.25,.89);
    B(forge,feu,0,1.4,.05,.91,.048,.17);
    for(let i=0;i<4;i++)piece(forge,prisme,i%2?feu:lampe,.24,.55,.18,-4+i*.28,.69,-1.7);
    B(forge,bois,3.4,.62,-.38,2.5,1.24,1.24);
    for(let i=0;i<3;i++)B(forge,acier,2.8+i*.58,1.29,-.4,.11,.08,.91);
    mur(-69,-29,2.25,1.01);mur(-65.6,-29.38,2.5,1.24);mur(-69,-31.8,11,.55);
    const p=nain(ville,7);
    p.g.position.set(-69,.27,-27.8);p.g.rotation.y=Math.PI;p.g.name="Forgeron";
    marteau(p,acier);
    const apprenti=nain(ville,10);
    apprenti.g.position.set(-66.2,.27,-28);apprenti.g.rotation.y=Math.PI;
    const etincelles=G(ville,-69,1.42,-29);
    for(let i=0;i<8;i++)piece(etincelles,prisme,i%2?feu:lampe,.045,.09,.045,0,0,0);
    metiers.push({forge,p,apprenti,etincelles});
  }
  function terrainExercice(g){
    const {x,z}=centreDuel,terrain=G(g,x,0,z);
    B(terrain,0x806c56,0,.062,0,22,.12,16);
    for(const k of [-1,1]){
      B(terrain,bois,k*10.8,.6,0,.27,.25,16);
      mur(x+k*10.8,z,.4,16);
      B(terrain,bois,k*7.7,.6,7.8,6.2,.25,.27);
      mur(x+k*7.7,z+7.8,6.2,.4);
      for(const a of [-1,1])for(const u of [4.4,10.8]){
        B(terrain,pierreTaille,k*u,.82,a*7.8,.53,1.64,.53);
        lanterne(terrain,k*u,1.64,a*7.8,.69);
      }
    }
    B(terrain,bois,0,.6,-7.8,22,.25,.27);
    mur(x,z-7.8,22,.4);
    for(const k of [-1,1]){
      const p=nain(ville,k>0?8:4);
      p.g.name="Combattant à l’entraînement";
      p.g.position.set(x+k*1.65,.12,z);
      p.g.rotation.y=-k*Math.PI/2;
      const epee=G(p.bras[1],.06,-.43,.17);
      B(epee,bois,0,.19,0,.073,.38,.07);
      B(epee,cuivre,0,.38,0,.31,.069,.10);
      B(epee,dalleClaire,0,.71,0,.15,.65,.085);
      B(p.bras[0],acier,-.06,-.29,.21,.43,.48,.13);
      duellistes.push({p,k});
    }
    gradins=G(ville,x,0,z);gradins.name="Public du duel";
    for(const k of [-1,1]){
      for(let j=0;j<7;j++){
        const d=j<5?k*(12.1+(j%2)*.73):k*(4+2.7*(j-4)),a=j<5?-6+j*2.85:9.6;
        const p=nain(gradins,1+spectateurs.length);
        p.g.name="Spectateur du duel";
        p.g.position.set(d,.05,a);
        p.g.rotation.y=Math.atan2(-d,-a);p.g.scale.setScalar(.91+.03*(j%3));
        spectateurs.push(p);
      }
    }
    etincellesDuel=G(ville,x,1,z);etincellesDuel.visible=false;
    for(let i=0;i<5;i++)diamant(etincellesDuel,lampe,0,0,0,.041,.09);
  }
  function vieDuQuartier(x,z){
    for(const {p,apprenti,etincelles} of metiers){
      p.g.visible=apprenti.g.visible=Math.hypot(x+69,z+29)<75;
      const frappe=(horloge%2.1)/2.1;
      p.bras[1].rotation.x=-.45-1.6*Math.sin(Math.PI*Math.min(1,frappe/.57));
      p.bras[1].rotation.z=-.12;
      p.tete.rotation.x=.16+.10*Math.sin(horloge*3);
      apprenti.bras[0].rotation.x=-.47+.28*Math.sin(horloge*2.7);
      apprenti.tete.rotation.y=.27*Math.sin(horloge*1.15);
      etincelles.visible=p.g.visible&&frappe>.53&&frappe<.76;
      if(etincelles.visible){
        const t=(frappe-.53)/.23;
        etincelles.children.forEach((e,i)=>e.position.set(Math.cos(i*2.1)*t*.96,Math.sin(t*Math.PI)*(.25+i*.06),Math.sin(i*2.1)*t*.72));
      }
    }
    animerDuel(x,z);
  }
  function animerDuel(x,z){
    const {x:cx,z:cz}=centreDuel,distance=Math.hypot(x-cx,z-cz);
    const visible=distance<66,manche=Math.floor(horloge/2.5),t=horloge%2.5;
    const frappe=manche%3!==2,contact=doux(.77,1.04,t)*(1-doux(1.04,1.19,t));
    const engagem=doux(.39,1.03,t)*(1-doux(1.17,1.98,t));
    const repli=doux(1,1.24,t)*(1-doux(1.32,2.17,t));
    const somme=Math.sin(horloge*1.35);
    const attaquant=manche%2?1:-1;
    for(const {p,k} of duellistes){
      p.g.visible=visible;
      if(!visible)continue;
      const attaque=k===attaquant;
      const armement=doux(.25,.55,t)*(1-doux(.61,.92,t));
      const garde=doux(.6,.94,t)*(1-doux(1.05,1.45,t));
      const ecart=attaque?1.88-.98*engagem:1.88-.79*engagem+(frappe?.48:.93)*repli;
      p.g.position.set(cx+k*ecart,.12-.11*(attaque?contact:repli),cz+somme*.53+k*.20+(attaque?0:repli*.46));
      p.g.rotation.y=-k*Math.PI/2+k*.18*somme+(attaque?.23*contact:-k*.34*repli);
      animerPas(p,horloge*7,.16+.52*Math.max(engagem,repli));
      p.corps.rotation.y=attaque?k*(.43*armement-.55*contact):k*.28*repli;
      p.corps.rotation.z=-k*.20*(attaque?contact:-repli);
      p.bras[1].rotation.x=attaque?-.64-1.42*armement+.53*contact:-.74-.32*garde;
      p.bras[1].rotation.z=attaque?-.24-.69*armement+.84*contact:-.24;
      p.bras[0].rotation.x=attaque?-.75:-.7-(frappe?.97:.47)*garde;
      p.bras[0].rotation.z=.22+(!attaque&&frappe?.27*garde:0);
    }
    gradins.visible=visible;
    const acclamation=doux(.94,1.20,t)*(1-doux(1.43,2.27,t));
    for(const [i,p] of spectateurs.entries()){
      if(!visible)break;
      const bras=Math.sin(t*21+i*.68);
      p.g.position.y=.05+.13*Math.abs(bras)*acclamation;
      p.tete.rotation.y=.19*Math.sin(horloge*2.3+i);
      p.bras[0].rotation.x=-.31-(i%3?1.49:2.13)*acclamation;
      p.bras[1].rotation.x=-.29-(i%4?1.2:1.95)*acclamation;
      p.bras[0].rotation.z=-.20+acclamation*(.28+.18*bras);
      p.bras[1].rotation.z=.20-acclamation*(.28+.18*bras);
    }
    etincellesDuel.visible=visible&&frappe&&t>1.015&&t<1.17;
    if(etincellesDuel.visible){
      const p=(t-1.015)/.155;
      etincellesDuel.position.set(cx+attaquant*.32,1.06,cz+somme*.53);
      etincellesDuel.children.forEach((s,i)=>s.position.set(Math.cos(i*2.1)*p*.42,p*(.25-i*.12),Math.sin(i*2.1)*p*.45));
    }
    if(t>=1.02&&phaseImpact!==manche){
      phaseImpact=manche;
      if(frappe&&distance<30)son("impact",.36*(1-distance/30),{ton:1.23,varie:.14});
      if(distance<24&&manche%2===0)jouerCri("duel-public",X+cx+(x<cx?-10:10),Z+cz,.21,1,.05);
    }
    paroleGradins=null;
    if(distance<18&&t>1.16&&t<2.22){
      const p=spectateurs[(x<cx?0:7)+(manche%5)];
      const texte=frappe?(manche%2?"Bien paré !":"Allez !"):"Riposte !";
      paroleGradins={objet:p.g,nom:"Spectateur",texte,aide:""};
    }
  }

  function boutiques(g){
    const offres=[
      [-53,"Comptoir du bois",[7,8],0x83573d],
      [-32,"Herboristerie du givre",[14,17],0x3e775e],
      [32,"Étal des mineurs",[11,12],0x555589],
      [53,"Marché des provisions",[9,10],0x8c4d42],
    ];
    for(const [x,nom,produits,couleur] of offres){
      const z=-5,t=G(g,x,0,z);
      B(t,soubassement,0,.1,0,7.6,.2,4.3);
      B(t,bois,0,.66,1.1,6.7,1.29,1.23);
      B(t,cuivre,0,1.37,1.09,6.9,.15,1.43);
      for(const k of [-1,1]){
        for(const a of [-1,1])B(t,bois,k*3.35,1.55,a*1.72,.19,3.1,.19);
        B(t,bois,k*2.58,.37,-1.35,.85,.7,.76);
      }
      for(let j=-4;j<=4;j++)B(t,j%2?couleur:0xd9c7a8,j*.76,3.18,0,.76,.14,4.25).rotation.x=.19;
      B(t,couleur,0,2.73,2.07,6.9,.44,.15);
      for(let j=0;j<4;j++)diamant(t,RESS[produits[j%2]][4],(j-1.5)*1.12,1.63,1.13,.29,.45);
      mur(x,z+1.1,6.7,1.23);
      const p=nain(ville,3+magasins.length);
      p.g.position.set(x,.2,z-.25);
      magasins.push({x,z,nom,produits,p});
    }
  }
  function commerce(m,message=""){
    ouvrir("<h2>"+m.nom+"</h2><p>"+argent(s.argent)+"</p>"+
      m.produits.map(i=>{
        const prix=Math.ceil(RESS[i][1]*1.3);
        return ligne(RESS[i][0],argent(prix),bouton("kar:achat"+i,"Acheter",s.argent<prix||!placePour(i)));
      }).join("")+(message?"<p role=\"status\">"+message+"</p>":"")+bouton("fermer","Fermer"));
    magasinOuvert=m;
  }
  // Le terrain doit rester complet même quand les bâtiments lointains sont masqués.
  function tracerSol(){
    const solCite=G(scene,X,Y,Z),poudreuse=mat(0xf4faff,txNeige);
    solCite.name="Sol de Karhûn";
    // Dans chaque bande, combler de neige uniquement les espaces entre les rues.
    const limites=[...new Set([solKarhun.arriere,solKarhun.avant,...rues.flatMap(r=>[r.debut,r.fin])])].sort((a,b)=>a-b);
    for(let i=1;i<limites.length&&limites[i]<=solKarhun.avant;i++){
      const z=(limites[i-1]+limites[i])/2,d=limites[i]-limites[i-1];
      let bord=-solKarhun.demi;
      function enneiger(fin){
        if(fin<=bord)return;
        const dalle=new THREE.PlaneGeometry(fin-bord,d);
        dalle.rotateX(-Math.PI/2).translate((bord+fin)/2,0,z);
        // Même grain de neige de part et d’autre des raccords, sans étirer la texture.
        const {position,uv}=dalle.attributes;
        for(let k=0;k<uv.count;k++)uv.setXY(k,position.getX(k)/5,position.getZ(k)/5);
        piece(solCite,dalle,poudreuse,1,1,1,0,0,0);
      }
      for(const r of rues.filter(r=>z>r.debut&&z<r.fin).sort((a,b)=>(a.x-a.w/2)-(b.x-b.w/2))){
        enneiger(r.x-r.w/2);
        bord=Math.max(bord,r.x+r.w/2);
      }
      enneiger(solKarhun.demi);
    }
    for(const {x,w,debut,fin} of longitudinales){
      const z=(debut+fin)/2;
      B(solCite,soubassement,x,.018,z,w,.053,fin-debut);
      for(const k of [-1,1])B(solCite,cuivre,x+k*(w/2-.25),.049,z,.19,.028,fin-debut-1);
    }
    for(const {x,w,debut,fin} of transversales){
      const z=(debut+fin)/2;
      B(solCite,pierreTaille,x,.018,z,w,.08,fin-debut);
      for(const k of [-1,1])B(solCite,dalleClaire,x,.062,z+k*3.8,w-2,.022,.28);
    }
    const centre=(parvis.debut+parvis.fin)/2,profondeur=parvis.fin-parvis.debut;
    B(solCite,dalleClaire,0,.044,centre,parvis.w,.12,profondeur);
    for(const k of [-1,1])B(solCite,cuivre,k*8.3,.12,centre,.15,.035,profondeur);
    reunir(solCite);
  }
  tracerSol();
  function avenues(){
    let i=0;
    for(const k of [-1,1])for(const x0 of [28,59,101,132]){
      const x=k*x0,quartier=G(ville,0,0,0);
      for(const [ligne,z] of [-53,-76,-110,-130,-161,-185].entries()){
        maisonNaine(quartier,x,z,i++,ligne%2===0&&x0!==132);
      }
      const z=-20;
      if(k<0&&(x0===59||x0===101))placePublique(quartier,x,z);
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
    heritage.quartier(seuil,obstacle);
    for(const x of [27,48,70,91])maisonNaine(seuil,x,-27,i++,x!==70);
    for(const x of [108,135])maisonNaine(seuil,x,5,i++,true);
    for(const [x,z] of [[-15,-55],[15,-76],[-119,-90],[120,-147],[-48,-193],[48,-192]])placeSculptee(seuil,x,z);
    boutiques(seuil);forgeVivante(seuil);terrainExercice(seuil);
    reunir(seuil);
  }
  function dallesPalais(g,w,z0,profondeur){
    // De grandes dalles mates et des joints doux évitent le scintillement à ras du sol.
    const motif=texture(128,ctx=>{
      ctx.fillStyle="#72767d";ctx.fillRect(0,0,128,128);
      for(let j=0;j<2;j++)for(let i=-1;i<2;i++){
        const x=i*64+(j%2)*32,y=j*64,teinte=122+((i+2)*3+j*5)%9;
        ctx.fillStyle=`rgb(${teinte},${teinte+3},${teinte+8})`;
        ctx.fillRect(x+1,y+1,62,62);
      }
    },1);
    const pierreTamisee=mat(0xb3b6bc,motif);
    pierreTamisee.emissive.set(0x17181c);
    const surface=new THREE.PlaneGeometry(2*w,profondeur);
    const uv=surface.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*7);
    surface.rotateX(-Math.PI/2);
    const plancher=piece(g,surface,pierreTamisee,1,1,1,0,solPalais,z0);
    plancher.castShadow=false;plancher.name="Dalles du palais";
    const tapis=mat(0x742630);
    tapis.emissive.set(0x24080b);
    B(g,tapis,0,solPalais+.022,z0,6.4,.023,profondeur-2).name="Tapis royal";
    for(const k of [-1,1]){
      B(g,0x896a45,k*3.06,solPalais+.039,z0,.12,.012,profondeur-2.2);
    }
  }
  function lance(g,x,elite){
    const l=G(g,x,0,.37);
    const metal=elite?or:acier,lum=elite?ivoire:acier;
    const h=elite?2.45:2.08;
    cyl(l,bois,0,h/2,0,elite?.043:.034,h);
    for(const y of [.14,.58,h-.16])cyl(l,metal,0,y,0,.055,.14);
    piece(l,prisme,lum,elite?.16:.11,.43,.075,0,h+.16,0);
    if(elite)diamant(l,glaceRoyale,0,h+.09,.08,.075,.17);
  }
  function gardePalais(x,z,elite){
    const k=Math.sign(x),p=nain(cour,elite?6:9);
    p.g.position.set(x,solPalais,z);
    p.g.rotation.y=elite?k*-.18:k*-Math.PI/2;
    p.g.scale.setScalar(elite?1.52:1.13);
    const metal=elite?ivoire:acier,finition=elite?or:cuivre;
    for(const a of [-1,1]){
      B(p.corps,metal,a*.47,.88,.045,.30,.23,.54).rotation.z=a*.19;
      B(p.corps,finition,a*.48,.98,.054,.31,.069,.55).rotation.z=a*.19;
      B(p.corps,metal,a*.24,.64,.27,.25,.32,.13).rotation.z=-a*.16;
      B(p.corps,finition,a*.25,.56,.34,.16,.046,.066).rotation.z=-a*.16;
    }
    diamant(p.corps,elite?glaceRoyale:cristal,0,.82,.39,.115,.21);
    p.bras[k>0?1:0].rotation.x=-.72;
    lance(p.g,k*.68,elite);
    if(elite){
      B(p.corps,0x366580,0,.65,-.35,.86,1.08,.085);
      const aur=piece(p.tete,anneauRoyal,or,.40,.48,.40,0,.28,-.24);
      aur.rotation.x=.12;
      for(const a of [-1,1]){
        piece(p.tete,prisme,ivoire,.093,.43,.08,a*.38,.44,-.055).rotation.z=-a*.37;
        diamant(p.tete,glaceRoyale,a*.31,.40,-.22,.047,.10);
      }
      diamant(p.tete,glaceRoyale,0,.75,-.24,.081,.19);
    }
    // Garder uniquement la tête articulée pour regrouper l’armure et la lance.
    p.g.remove(p.tete);
    reunir(p.g);
    reunir(p.tete);
    p.g.add(p.tete);
    p.g.name=elite?"Garde céleste":"Lancier royal";
    mur(x,z,elite?1.5:1.13,elite?1.4:1.1);
    gardeRoyale.push(p);
  }
  function salleDeService(g){
    for(const k of [-1,1]){
      for(let i=0;i<8;i++)gardePalais(k*4.85,-210-i*4.55,false);
      gardePalais(k*4.65,roiZ+.4,true);
      for(const [i,z] of [-217,-232,-248].entries()){
        const x=k*(i%2?23:21);
        const t=G(g,x,solPalais,z);
        B(t,bois,0,1.15,0,5.2,.23,2.1);
        B(t,0x9a7046,0,1.267,0,5.12,.025,2.02);
        B(t,i%2?etoffe:rouge,0,1.286,0,1.15,.019,1.98);
        mur(x,z,5.2,2.1);
        for(const a of [-1,1]){
          for(const d of [-1,1])B(t,bois,a*2.33,.55,d*.78,.25,1.1,.25);
          B(t,bois,0,.62,a*1.94,4.7,.14,.56);
          for(const p of [-1,1])B(t,bois,p*2,.31,a*1.94,.26,.62,.48);
          mur(x,z+a*1.94,4.7,.56);
          cyl(t,cuivre,a*1.75,1.31,a*.49,.25,.07);
          cyl(t,acier,a*.82,1.43,a*.41,.12,.27);
        }
        cyl(t,cuivre,0,1.36,0,.37,.11);
        cyl(t,bois,0,1.55,0,.19,.32);
        lanterne(t,2,1.28,-.08,.68);
        const p=nain(cour,i+1+(k+1)*2);
        p.g.name="Serviteur de la cour";
        B(p.corps,i%2?etoffe:0x968573,0,.66,.307,.52,.62,.06);
        const plateau=G(p.bras[1],.06,-.44,.2);
        cyl(plateau,cuivre,0,0,0,.29,.05);
        cyl(plateau,acier,-.13,.14,0,.087,.23);
        cyl(plateau,cuivre,.11,.08,.04,.095,.13);
        p.g.position.set(k*16,solPalais,z);
        service.push({p,x:k*16,z,phase:i*2.1+(k>0?1.4:0)});
      }
      for(const z of [-211,-225,-240,-255]){
        B(g,cuivre,k*30.6,3.8,z,.85,.39,1.45);
        lanterne(g,k*30.4,4,z,1.7);
      }
    }
  }
  function animerCour(x,z){
    cour.visible=Math.abs(x)<52&&z<-178;
    if(!cour.visible)return;
    for(const [i,p] of gardeRoyale.entries()){
      p.tete.rotation.y=Math.sin(horloge*.64+i)*.075;
      p.tete.rotation.x=Math.sin(horloge*.95+i*2)*.022;
    }
    for(const {p,x,z,phase} of service){
      const temps=horloge*.42+phase,b=Math.sin(temps),v=Math.cos(temps);
      p.g.position.z=z+3.3*b;
      p.g.rotation.y=v>=0?0:Math.PI;
      animerPas(p,horloge*7+phase,.44*Math.abs(v));
      p.bras[1].rotation.x=-1.05;
      p.tete.rotation.y=.18*Math.sin(horloge+phase)*Math.sign(x);
    }
  }
  function palais(){
    const g=G(ville,0,0,0),entree=-204,fond=-262,w=32;
    const z0=(entree+fond)/2,profondeur=entree-fond;
    const sol=G(ville,0,0,0);
    dallesPalais(sol,w,z0,profondeur);
    const pierreSol=mat(0x7d838d);
    B(sol,pierreSol,0,solPalais-.036,entree+.50,12,.07,1);
    cour=G(ville,0,0,0);
    cour.name="Cour de Durgan";cour.visible=false;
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
      B(g,cuivre,k*1.9,2.3,roiZ-.7,.47,4.6,.63);
      diamant(g,cristal,k*1.9,4.7,roiZ-.7,.42,1.02);
      lanterne(g,k*4,0,roiZ+2.6,2.05);
    }
    abris.push({x:0,z:z0,w:w-1,d:profondeur/2-1,sol:"Pie"+"rre"});
    B(g,pierreTaille,0,16.3,entree,15,7.5,3);
    B(g,cuivre,0,18,entree+1.62,24,.43,.42);
    B(g,ardoise,0,23,z0-7,29,12,29);
    B(g,dalleClaire,0,29,z0-7,31,1.15,31);
    for(let i=-5;i<=5;i++)B(g,dalleClaire,i*2.65,30.3,z0+8,1.5,2.2,1.3);
    embleme(g,0,16.8,entree+1.72,2.5);
    salleDeService(g);
    for(let i=0;i<3;i++){
      const largeur=7.4-i*.82,profondeur=6.1-i*.45,z=roiZ+2.55-i*.42,h=(i+1)*.15;
      B(g,pierreSol,0,solPalais+h/2,z,largeur,h,profondeur);
      B(g,0x896a45,0,solPalais+h-.04,z+profondeur/2+.011,largeur-.18,.024,.026);
    }
    B(g,soubassement,0,2.6,roiZ-1.42,3.3,4.9,.54);
    B(g,bleu,0,2.37,roiZ-1.09,2.84,4.08,.22);
    embleme(g,0,3.89,roiZ-.95,1.13);
    B(g,cuivre,0,1.5,roiZ-.43,2.55,.43,2.04);
    B(g,rouge,0,1.76,roiZ-.37,2.27,.13,1.82);
    for(const k of [-1,1])B(g,cuivre,k*1.17,1.95,roiZ-.2,.32,.49,1.61);
    mur(0,roiZ-1.1,3.9,1.0);
    const lum=new THREE.PointLight(0xffc692,1.25,24,1.35);
    lum.position.set(0,5.2,roiZ+3);cour.add(lum);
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
  // La carte et l’autorisation sont distinctes : le garde doit encore vérifier le sceau.
  const campNord=CAMPS.find(c=>c.x===KAR.x&&c.z===-560);
  const depotCarte={x:148,z:-555};
  const generiqueKarhun="__GENERIQUE_KARHUN__";
  const niveauKarhun=NIVEAU_REGION[1];
  let cacheCarte,paroleGarde,ouvertureRoyale,filmEntree,videoEnAttente;

  function lancerRecherche(m){
    if(m.laissezPasser||m.admis)return;
    const nouvelle=!m.rechercheCarte;
    m.rechercheCarte=true;s.guidage=-173;sauver();
    if(nouvelle)dire("Le laissez-passer de Karhûn · Retrouve la carte de l’éclaireur.",5);
  }
  function montrerCarte(){
    if(!cacheCarte){
      const g=G(scene,depotCarte.x,sol(depotCarte.x,depotCarte.z),depotCarte.z);
      g.name="Cache de l’éclaireur";
      B(g,bois,0,.25,0,1.15,.5,.75);
      for(const x of [-.42,.42])B(g,fer,x,.29,0,.09,.55,.77);
      const carte=B(g,0xffd691,0,.57,.11,.73,.041,.5);
      carte.rotation.y=.22;
      B(g,rouge,.14,.608,.17,.14,.05,.13);
      const i=new THREE.Sprite(villages.insigne());i.position.y=1.44;g.add(i);
      cacheCarte=g;
    }
    cacheCarte.visible=true;
  }
  function bulle(){
    if(enPause||auMenu)return null;
    if(!paroleGarde)return paroleGradins;
    return {
      objet:gardes[0].g,nom:"Garde de Karhûn",texte:paroleGarde,
      aide:MOBILE?"Touche le bouton d’interaction":R.touches.marchand[1]+" · "+"Interagir"
    };
  }
  function poserSentinelle(p){
    p.g.position.set(p.cote*5.2,.10,avant+6.7);
    p.g.rotation.y=-p.cote*.16;p.lance.visible=true;
    p.bras.forEach(a=>{a.rotation.x=0;a.rotation.z=0});
    animerPas(p,0,0);
  }
  function tournerBattants(){
    for(const {g,k} of battants)g.rotation.y=-k*1.5*doux(0,1,ouverturePorte);
  }
  function commencerOuverture(){
    preparerGenerique("auto");
    annulerMonture();
    ouvrir("<strong>"+"Garde de Karhûn"+"</strong><p>"+"Le sceau est intact. Ouvrons la porte."+"</p>");
    contenu.className="conteKar";$("jeu").classList.add("dialogueVillage");
    ouvertureRoyale={debut:performance.now(),bruit:false};
    paroleGarde=null;
  }
  function terminerOuverture(){
    ouvertureRoyale=null;
    const m=ic();m.admis=true;m.porte=true;
    porteOuverte=true;ouverturePorte=1;tournerBattants();
    gardes.forEach(poserSentinelle);
    if(s.guidage===-173)s.guidage=null;
    $("jeu").classList.remove("dialogueVillage");
    sauver();
  }
  function filmerOuverture(t){
    const sec=Math.max(0,(t-ouvertureRoyale.debut)/1000);
    if(sec>=5.25){terminerOuverture();fermer();return false}
    const marche=doux(0,1.45,sec),pousse=doux(1.45,3.55,sec),retour=doux(3.55,5.25,sec);
    const reduit=matchMedia("(prefers-reduced-motion: reduce)").matches;
    ouverturePorte=pousse;tournerBattants();
    if(pousse>0&&!ouvertureRoyale.bruit){
      ouvertureRoyale.bruit=true;jouerCri("porte-ouvre",X,Z+avant,.85,.67);
    }
    for(const p of gardes){
      const k=p.cote;
      p.lance.visible=sec<.52||sec>4.75;
      const x=5.2-.75*marche+3.15*pousse-2.4*retour;
      p.g.position.set(k*x,.10,avant+6.7-5.8*marche-2.4*pousse+8.2*retour);
      p.g.rotation.y=Math.PI-k*.16-doux(3.72,4.2,sec)*Math.PI;
      animerPas(p,sec*9,.52*(sec<1.38||sec>3.7?1:.27));
      if(sec>=1.28&&sec<=3.75)p.bras.forEach((a,i)=>{
        a.rotation.x=-1.42+.1*Math.sin(sec*7+i);a.rotation.z=(i?1:-1)*.12;
      });
    }
    camera.aspect=cam.aspect;camera.updateProjectionMatrix();
    camera.position.set(X+(reduit?0:4-6*doux(0,5,sec)),Y+(reduit?5:3.8+1.6*marche),Z+avant+23-3*marche);
    camera.lookAt(X,Y+6.4,Z+avant-2);
    const caches=[arsenal,avatarVue].filter(o=>o?.visible);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{caches.forEach(o=>o.visible=true)}
    return true;
  }
  function preparerGenerique(chargement){
    if(!generiqueKarhun||filmEntree||s.kar?.generiqueVu)return null;
    if(!videoEnAttente||videoEnAttente.error){
      videoEnAttente=document.createElement("video");
      videoEnAttente.playsInline=true;
      videoEnAttente.disablePictureInPicture=true;
      videoEnAttente.disableRemotePlayback=true;
      videoEnAttente.setAttribute("aria-label",KAR.nom);
      videoEnAttente.preload=chargement;
      videoEnAttente.src=generiqueKarhun;
    }else if(chargement==="auto"&&videoEnAttente.preload!=="auto"){
      videoEnAttente.preload="auto";
    }
    return videoEnAttente;
  }
  function franchir(x0,z0){
    if(!generiqueKarhun||filmEntree||!s.kar?.admis||s.kar.generiqueVu||enPause)return;
    const seuil=Z+avant-3.1;
    if(!Number.isFinite(x0)||!Number.isFinite(z0)||z0<seuil||J.z>=seuil)return;
    const q=(z0-seuil)/(z0-J.z),x=x0+(J.x-x0)*q;
    if(Math.abs(x-X)>=portail.demi||!dedansCite(J.x,J.z))return;
    const video=preparerGenerique("auto");
    videoEnAttente=null;
    ouvrir('<p class="lectureKar" role="status" hidden></p>');
    contenu.className="generiqueKar";$("jeu").classList.add("generiqueKarActif");
    contenu.prepend(video);
    const message=contenu.querySelector(".lectureKar");
    filmEntree={video,message};
    taire();audioGenerique=true;reglerVolumes();
    video.volume=Math.max(0,Math.min(1,R.general));
    video.muted=muet;
    video.onplaying=()=>{
      if(filmEntree?.video!==video)return;
      clearTimeout(filmEntree.delai);filmEntree.delai=null;
      message.hidden=true;
    };
    video.onwaiting=attendreGenerique;
    video.onended=()=>terminerGenerique(true);
    video.onerror=()=>terminerGenerique(false);
    video.onpause=()=>{
      if(!video.ended&&document.visibilityState==="visible")lireGenerique();
    };
    contenu.onpointerup=reprendreGenerique;
    lireGenerique();
    if(!document.fullscreenElement&&navigator.userActivation?.isActive&&document.fullscreenEnabled){
      panneau.requestFullscreen?.().catch(()=>{});
    }
  }
  function attendreGenerique(){
    if(!filmEntree||filmEntree.delai||document.hidden)return;
    const film=filmEntree;
    film.delai=setTimeout(()=>{
      film.delai=null;
      if(filmEntree===film&&!document.hidden)terminerGenerique(false);
    },35000);
  }
  function lireGenerique(){
    if(!filmEntree)return;
    attendreGenerique();
    const {video,message}=filmEntree;
    video.play().catch(e=>{
      if(filmEntree?.video!==video||e.name==="AbortError")return;
      if(e.name!=="NotAllowedError"){terminerGenerique(false);return}
      if(!video.muted){video.muted=true;lireGenerique();return}
      clearTimeout(filmEntree.delai);filmEntree.delai=null;
      message.textContent="Touche l’écran pour lancer la lecture.";
      message.hidden=false;
    });
  }
  function reprendreGenerique(){
    if(filmEntree&&!filmEntree.message.hidden)lireGenerique();
  }
  function terminerGenerique(termine){
    if(!filmEntree)return;
    const {video,delai}=filmEntree;filmEntree=null;
    clearTimeout(delai);contenu.onpointerup=null;
    $("jeu").classList.remove("generiqueKarActif");
    video.onended=video.onerror=video.onplaying=video.onpause=video.onwaiting=null;
    video.pause();video.removeAttribute("src");video.load();video.remove();
    audioGenerique=false;reglerVolumes();
    if(termine){ic().generiqueVu=true;sauver()}
    if(document.fullscreenElement===panneau)document.exitFullscreen()?.catch(()=>{});
    fermer();
    if(!termine)dire("Le générique de Karhûn est indisponible.",4);
  }
  function sequenceActive(){return !!(filmEntree||ouvertureRoyale)}
  document.addEventListener("visibilitychange",()=>{
    if(document.visibilityState==="visible"&&filmEntree?.video.paused&&!filmEntree.video.ended)lireGenerique();
  });

  function guerrier(id,k){
    const p=nain(ville,id);
    p.g.position.set(k*5.2,.10,avant+6.7);p.g.scale.setScalar(1.22);
    p.g.rotation.y=-k*.16;
    const arme=G(p.g,k*.68,.03,.13);p.lance=arme;p.cote=k;
    cyl(arme,bois,0,1.02,0,.037,2.04);
    piece(arme,prisme,acier,.125,.53,.105,0,2.03,0);
    cyl(arme,cuivre,0,1.65,0,.062,.1);
    B(p.g,acier,-k*.63,.68,.22,.52,.76,.14);
    embleme(p.g,-k*.63,.69,.31,.16);
    p.g.name="Sentinelle de Karhûn";gardes.push(p);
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
    ajouterItineraires();
  }
  function maj(dt,x0,z0){
    action=null;paroleGarde=null;paroleGradins=null;
    const x=J.x-X,z=J.z-Z,enVue=dedansCite(J.x,J.z,155);
    const dehors=!dedans&&!passage&&!chroniques.dedans&&!auMenu;
    if(dehors&&s.niv>=niveauKarhun&&Math.hypot(J.x-campNord.x,J.z-campNord.z)<24&&!s.kar?.rechercheCarte&&!s.kar?.admis){
      lancerRecherche(ic());
    }
    if(dehors&&s.kar?.rechercheCarte&&!s.kar.laissezPasser&&!s.kar.admis&&Math.hypot(J.x-depotCarte.x,J.z-depotCarte.z)<45)montrerCarte();
    else if(cacheCarte)cacheCarte.visible=false;
    if(!enVue||!dehors){if(ville)ville.visible=false;return}
    if(!ville)batir();
    ville.visible=true;horloge+=dt;animerCour(x,z);vieDuQuartier(x,z);
    if(!s.kar&&(dedansCite(J.x,J.z)||Math.hypot(x,z-avant)<48)){
      ic();dire("Karhûn · Royaume des nains",4);sauver();
    }
    const m=s.kar;
    // Une ancienne sauvegarde peut déjà avoir ouvert la porte ou rencontré Durgan.
    if(m&&m.admis===undefined&&(m.porte||m.etape>0||dedansCite(J.x,J.z))){
      m.admis=true;sauver();
    }
    porteOuverte=!!(m?.admis&&m.porte);
    ouverturePorte=Math.max(0,Math.min(1,ouverturePorte+(porteOuverte?1:-1)*dt*.68));
    tournerBattants();
    indice.visible=s.kar?.etape===1;
    icone.visible=s.kar?.etape!==3;
    icone.position.y=3.78+.12*Math.sin(horloge*3);
    let distance=2.3;
    for(const h of habitants){
      const {a,b,longueur,vitesse,phase}=h;
      const trajet=(horloge*vitesse+phase)%(2*longueur);
      const aller=trajet<longueur,t=(aller?trajet:2*longueur-trajet)/longueur;
      const px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t;
      const r=Math.hypot(x-px,z-pz);
      if(r>63){if(h.p)h.p.g.visible=false;continue}
      const angle=Math.atan2(b[0]-a[0],b[1]-a[1])+(aller?0:Math.PI);
      if(!h.p){
        h.p=nain(ville,h.id);h.p.habitant=h;h.p.g.rotation.y=angle;
        h.p.g.name="Habitant de Karhûn";
      }
      const p=h.p;
      p.g.visible=true;p.g.position.set(px,.095,pz);
      const delta=angle-p.g.rotation.y;
      p.g.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*11);
      p.g.position.y+=Math.abs(Math.sin(trajet*6))*(vitesse>2.3?.064:.028);
      animerPas(p,trajet*5.8,vitesse>2.3?.76:.32+vitesse*.125);
      if(r<distance){distance=r;action={p,texte:"Parler à un habitant"}}
    }
    for(const [i,m] of magasins.entries()){
      m.p.g.visible=Math.hypot(x-m.x,z-m.z)<70;
      m.p.tete.rotation.y=.18*Math.sin(horloge*.87+i);
      m.p.bras[0].rotation.x=-.35+.19*Math.sin(horloge*2+i);
      if(Math.hypot(x-m.x,z-m.z-2.85)<2.7)action={magasin:m,texte:m.nom};
    }
    for(const [i,p] of gardes.entries()){
      p.tete.rotation.y=Math.sin(horloge*.67+i)*.11;
      if(Math.hypot(x-p.g.position.x,z-p.g.position.z)<2.7)action={p,texte:"Parler au garde"};
    }
    if(Math.hypot(x,z-roiZ)<4.4)action={p:roi,texte:"Parler au roi Durgan"};
    if(indice.visible&&Math.hypot(x-5,z-33)<2.6)action={texte:"Ramasser la moufle rouge"};
    const devant=z>avant+2.1&&z<avant+16&&Math.abs(x)<9.2;
    if(devant&&m?.admis&&!m.generiqueVu&&!videoEnAttente)preparerGenerique("auto");
    if(!m?.admis&&devant){
      paroleGarde="Stop. Est-ce que vous avez le laissez-passer ?";
      action={controle:true,texte:m?.laissezPasser?"Présenter le laissez-passer":"Parler au garde"};
    }else if(m?.admis&&Math.abs(x)<4.2&&Math.abs(z-avant)<8.6&&Math.abs(z-avant)>2.1){
      action={porte:true,texte:porteOuverte?"Fermer la grande porte":"Ouvrir la grande porte"};
    }
    if(cacheCarte?.visible&&Math.hypot(J.x-depotCarte.x,J.z-depotCarte.z)<2.6)action={carte:true,texte:"Ramasser le laissez-passer"};
    franchir(x0,z0);
  }
  function proximite(){return !enPause&&!dedans&&!passage&&!chroniques.dedans&&action}
  const memoire=[
    "La promesse de mon ancêtre est gravée sur la grande porte. Je dois te raconter ce qu’elle nous a coûté.",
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
    if(a.controle){
      if(s.niv<niveauKarhun){
        paroleGarde="Il faut atteindre le niveau 10 pour entrer à Karhûn.";
        dire(paroleGarde,4);
      }else if(m.laissezPasser)commencerOuverture();
      else{
        lancerRecherche(m);
        dire("Retrouve la carte cachetée à l’est du Camp du Nord.",5);
      }
    }else if(a.carte){
      preparerGenerique("metadata");
      m.laissezPasser=true;cacheCarte.visible=false;s.guidage=-173;
      dire("Laissez-passer obtenu · Présente-le au garde de Karhûn.",5);sauver();
    }else if(a.magasin)commerce(a.magasin);
    else if(a.porte){
      m.porte=!m.porte;porteOuverte=m.porte;
      jouerCri(m.porte?"porte-ouvre":"porte-ferme",X,Z+avant,.85,.67);sauver();
    }else if(!a.p){
      if(m.etape===1){m.etape=2;s.guidage=-172;indice.visible=false;dire("Moufle retrouvée · Retourne voir Durgan",4);sauver()}
    }else if(a.p!==roi){
      parler(a.p,[gardes.includes(a.p)
        ?"Bienvenue à Karhûn. La grande porte est le seul passage. Le château se trouve au bout de l’avenue."
        :["Les forgerons travaillent à l’ouest. Si tu cherches du minerai, passe au marché près de la grande porte.",
          "On entend parfois trois coups sous la glace. C’était le signal des mineurs perdus.",
          "Traverse les quartiers vers le nord : Durgan siège dans la grande salle du château."][a.p.habitant.id%3]]);
    }else if(m.etape===2){
      m.etape=3;if(s.guidage===-172)s.guidage=null;
      s.argent+=120;gagnerXp(100);sauver();
      parler(roi,["Cette couture… Je l’ai faite moi-même. Et cette poussière noire vient des mines de l’Est. Elle a donc quitté la route ! Merci, chasseur. · +120 lunes, +100 XP"]);
    }else parler(roi,m.etape===0?memoire:m.etape===1?[memoire[3]]:["Je garde sa moufle près du trône. Un jour, je la lui rendrai."]);
    return true;
  }
  function clic(v){
    if(v==="suivreCarte"&&s.niv>=niveauKarhun&&!s.kar?.admis){s.guidage=-173;sauver();return fermer()}
    if(magasinOuvert&&/^achat\d+$/.test(v)){
      const i=Number(v.slice(5));
      if(!magasinOuvert.produits.includes(i))return;
      const prix=Math.ceil(RESS[i][1]*1.3);
      if(s.argent<prix||!placePour(i))return;
      s.argent-=prix;s.sac[i]++;
      majSacHud();sauver();
      return commerce(magasinOuvert,"Achat effectué");
    }
    if(v!=="suivant"||!plan)return;
    const {p,lignes,n}=plan;
    if(n+1<lignes.length)return parler(p,lignes,n+1);
    if(lignes===memoire){ic().etape=1;s.guidage=-172;sauver()}
    fermer();
  }
  function fin(){
    magasinOuvert=null;
    if(plan){plan=null;$("jeu").classList.remove("dialogueVillage")}
  }
  const camera=new THREE.PerspectiveCamera(48,1,.05,300);
  function cinema(t){
    if(filmEntree)return true;
    if(ouvertureRoyale)return filmerOuverture(t);
    if(!plan||plan.p===roi)return false;
    if(!enPause||panneau.hidden||contenu.className!=="conteKar"||auMenu){fin();return false}
    const {p,n,debut}=plan;
    const k=matchMedia("(prefers-reduced-motion: reduce)").matches?1:doux(0,4,(t-debut)/1000);
    camera.aspect=cam.aspect;camera.updateProjectionMatrix();
    const {x,y,z}=p.g.position;
    const e=p.g.scale.x,dir=Math.cos(p.g.rotation.y);
    camera.position.set(X+x+(.75-k)*e,Y+y+1.55*e,Z+z+dir*(2.86+.6*(1-k))*e);
    camera.lookAt(X+x,Y+y+1.12*e,Z+z);
    const caches=[arsenal,icone,avatarVue,...habitants.filter(q=>q.p!==p&&n===0).map(q=>q.g)].filter(o=>o?.visible);
    caches.forEach(o=>o.visible=false);
    try{rendu.render(scene,camera)}finally{caches.forEach(o=>o.visible=true)}
    return true;
  }
  function guide(){
    if(s.guidage===-173&&!s.kar?.admis){
      if(!s.kar?.rechercheCarte)return {x:campNord.x,z:campNord.z,type:0,nom:"Camp du Nord"};
      if(s.kar.laissezPasser)return {x:X,z:Z+avant+7,type:0,nom:"Garde de Karhûn"};
      return {...depotCarte,type:0,nom:"Laissez-passer de Karhûn"};
    }
    if(s.guidage!==-172)return null;
    if(s.kar?.etape===1)return {x:X+5,z:Z+33,type:0,nom:"Moufle rouge"};
    if(s.kar?.etape===2)return {x:X,z:Z+roiZ,type:0,nom:"Roi Durgan"};
  }
  function journal(){
    if(!s.kar?.admis&&!s.kar?.etape&&!s.kar?.porte){
      if(s.niv<niveauKarhun)return "";
      const etape=s.kar?.laissezPasser?"Présente la carte au garde de la grande porte.":
        s.kar?.rechercheCarte?"Retrouve la carte de l’éclaireur à l’est du Camp du Nord.":
        "Va au Camp du Nord pour retrouver la piste du laissez-passer.";
      return ligne("Le laissez-passer de Karhûn",etape,bouton("kar:suivreCarte","Suivre"));
    }
    return ligne("La princesse disparue",["Parle à Durgan dans le château, au bout de la grande avenue de Karhûn.","Cherche la moufle rouge à l’est de l’avenue enneigée, au sud de la porte.","Rapporte la moufle au roi Durgan.","Premier indice remis au roi · Chapitre terminé"][s.kar.etape],"");
  }
  return {nain,maj,proximite,bulle,agir,sequenceActive,reprendreGenerique,fin,clic,cinema,guide,journal,dedansCite,limiterTrajet,trajetLibre,coucherSousToit,surface,planCarte};
})();
