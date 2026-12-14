"use strict";
/* ---------- L'écran titre : le loup du logo en 3D ----------
   Un décor à part, qu'on ne visite jamais en jeu : la lune de sang, des aiguilles d'obsidienne,
   des chaînes géantes et une mer de brume rouge. Le loup est celui du logo (titre/preparer.py le détoure) ;
   ici il prend du relief, respire et gronde. Sert au menu principal et au lanceur. */
const LOUP_TITRE={};
const TITRE=(()=>{
  let scene=null,cam,tete,lueurs=[],braises,face,yeuxFace,matFace,matLoup,uRage={value:0},uTemps={value:0},uEclair={value:0},uGueule={value:0},temps=0;
  let graine=7;const h=(a=0,b=1)=>(graine=(graine*16807)%2147483647,a+(b-a)*(graine/2147483647));
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const BRUIT=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*br(p);p*=2.1;a*=.5;}return v;}`;

  /* les aiguilles et les chaînes : aplats sombres avec un liseré rouge côté lune */
  function peau(force=1,plat=false){
    return new THREE.ShaderMaterial({
      uniforms:{uEclair,force:{value:force}},vertexColors:true,side:plat?THREE.DoubleSide:THREE.FrontSide,
      vertexShader:`varying vec3 n,v,c;void main(){c=color;vec4 m=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=cameraPosition-m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
      fragmentShader:`uniform float uEclair;uniform float force;varying vec3 n,v,c;
        void main(){vec3 N=normalize(n),E=normalize(v);if(dot(N,E)<0.)N=-N;
          float l=dot(N,normalize(vec3(-.55,.6,.6)));
          vec3 col=c*(l>.62?1.25:l>.2?.72:l>-.25?.4:.22);
          float bord=pow(1.-max(dot(N,E),0.),1.5)*smoothstep(-.1,.45,dot(N,normalize(vec3(.75,.4,-.5))));
          col=mix(col,vec3(.95,.04,.03),smoothstep(.3,.36,bord)*force);
          col+=vec3(.35,.4,.6)*uEclair*max(N.y,0.);
          gl_FragColor=vec4(col,1.);}`});
  }
  function teinter(g,c){
    const n=g.attributes.position.count,t=new Float32Array(n*3);
    for(let i=0;i<n;i++)t.set(c,i*3);
    g.setAttribute("color",new THREE.BufferAttribute(t,3));return g;
  }
  function halo(couleur,taille){
    const c=document.createElement("canvas");c.width=c.height=64;
    const x=c.getContext("2d"),d=x.createRadialGradient(32,32,0,32,32,32);
    d.addColorStop(0,"rgba(255,230,210,1)");d.addColorStop(.18,couleur);d.addColorStop(1,"rgba(255,0,0,0)");
    x.fillStyle=d;x.fillRect(0,0,64,64);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));
    s.scale.set(taille,taille*.7,1);return s;
  }

  /* ---------- le loup : la peinture du logo, mise en relief et animée ----------
     Les points sont en pixels de la découpe préparée par titre/preparer.py (1140 × 760). */
  const PAS=1/136,MILIEU=[570,380];
  const lieu=(x,y,z=0)=>V((x-MILIEU[0])*PAS,(MILIEU[1]-y)*PAS,z);
  function image(donnee){
    const t=new THREE.Texture(),i=new Image();
    i.onload=()=>{t.image=i;t.needsUpdate=true};i.src="data:image/jpeg;base64,"+donnee;
    t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t;
  }
  function creerTete(){
    tete=new THREE.Group();
    const loup=matLoup=new THREE.ShaderMaterial({
      uniforms:{uArt:{value:image(LOUP_TITRE.art)},uRelief:{value:image(LOUP_TITRE.relief)},uTemps,uEclair,uGueule,uVoir:{value:1},uPivot:{value:lieu(668,478)}},
      transparent:true,side:THREE.DoubleSide,
      vertexShader:`uniform sampler2D uRelief;uniform float uTemps;uniform float uGueule;uniform vec3 uPivot;varying vec2 u;
        void main(){u=uv;vec3 p=position;vec3 d=texture2D(uRelief,uv).rgb;
          p.z+=d.r*1.35;
          /* la mâchoire tourne autour de la commissure */
          float a=-uGueule*d.b,c=cos(a),s=sin(a);vec2 q=p.xy-uPivot.xy;p.xy=uPivot.xy+vec2(c*q.x-s*q.y,s*q.x+c*q.y);
          /* la crinière ondule comme des flammes */
          float vent=smoothstep(.55,.02,uv.x);
          p.x+=sin(uTemps*4.2+uv.y*23.)*.09*vent;p.y+=sin(uTemps*3.3+uv.x*31.+uv.y*9.)*.12*vent;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform sampler2D uArt;uniform sampler2D uRelief;uniform float uTemps;uniform float uEclair;uniform float uGueule;uniform float uVoir;varying vec2 u;${BRUIT}
        void main(){
          /* la crinière coule comme un brasier */
          float brasier=smoothstep(.62,.12,u.x);
          vec2 w=u+vec2(fbm(u*13.+vec2(uTemps*1.7,0.))-.47,fbm(u*13.+vec2(3.,-uTemps*1.9))-.47)*.022*brasier;
          float forme=texture2D(uRelief,w).g;if(forme<.04)discard;
          vec3 c=texture2D(uArt,w).rgb;
          float rouge=max(c.r-max(c.g,c.b),0.);
          float feu=fbm(vec2(u.x*11.+uTemps*.9,u.y*9.-uTemps*1.4));
          c+=vec3(1.,.14,.04)*rouge*(feu-.45)*(1.9+uGueule*3.);
          c*=1.04+.05*sin(uTemps*1.8);
          c+=vec3(.25,.3,.45)*uEclair*smoothstep(.08,.5,c.b)*.7;
          gl_FragColor=vec4(c,forme*uVoir);}`});
    const toile=new THREE.Mesh(new THREE.PlaneGeometry(1140*PAS,760*PAS,285,190),loup);
    toile.renderOrder=1;tete.add(toile);
    const oeil=halo("rgba(255,30,10,.75)",.9);oeil.position.copy(lieu(708,328,1.45));oeil.renderOrder=2;tete.add(oeil);lueurs.push(oeil);
    scene.add(tete);
  }

  /* à la fin, il tourne la tête et nous fixe : la vue de face (peinte par titre/peindre_face.py) */
  const PF=5.1/1040,lieuF=(x,y,z=0)=>V((x-500)*PF,(520-y)*PF,z);
  function creerFace(){
    face=new THREE.Group();yeuxFace=[];
    const t=new THREE.Texture(),i=new Image();
    i.onload=()=>{t.image=i;t.needsUpdate=true};i.src="data:image/webp;base64,"+LOUP_TITRE.face;
    t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
    matFace=new THREE.ShaderMaterial({
      uniforms:{uArt:{value:t},uTemps,uEclair,uRage,uVoir:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`uniform float uTemps;uniform float uRage;varying vec2 u;
        void main(){u=uv;vec3 p=position;vec2 q=(uv-vec2(.5,.4))*vec2(1.,1.04);
          /* le museau avance vers nous */
          p.z+=1.25*exp(-dot(q,q)*13.)+.35*exp(-dot(q,q)*3.);
          /* la mâchoire du bas tombe quand il enrage */
          float m=smoothstep(.27,.14,uv.y)*smoothstep(.3,.13,abs(uv.x-.5));p.y-=uRage*.34*m;
          float vent=smoothstep(.27,.48,length(uv-vec2(.5,.47)));
          p.x+=sin(uTemps*4.+uv.y*27.)*.05*vent;p.y+=sin(uTemps*3.2+uv.x*31.)*.06*vent;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform sampler2D uArt;uniform float uTemps;uniform float uEclair;uniform float uRage;uniform float uVoir;varying vec2 u;${BRUIT}
        void main(){vec4 t=texture2D(uArt,u);if(t.a<.04)discard;vec3 c=t.rgb;
          float rouge=max(c.r-max(c.g,c.b),0.);
          c+=vec3(1.,.14,.04)*rouge*(fbm(vec2(u.x*11.+uTemps*.9,u.y*9.-uTemps*1.6))-.45)*(1.7+uRage*2.);
          c+=vec3(.25,.3,.45)*uEclair*smoothstep(.08,.5,c.b)*.6;
          gl_FragColor=vec4(c,t.a*uVoir);}`});
    const toile=new THREE.Mesh(new THREE.PlaneGeometry(1000*PF,1040*PF,160,166),matFace);
    toile.renderOrder=1;face.add(toile);
    for(const x of[372,628]){const l=halo("rgba(255,30,10,.75)",1);l.position.copy(lieuF(x,432,1));l.renderOrder=2;face.add(l);yeuxFace.push(l)}
    face.visible=false;scene.add(face);
  }

  /* ---------- le décor ---------- */
  const couche=(w,h_,z,ordre,fragment,extra={})=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h_),new THREE.ShaderMaterial({uniforms:{uTemps,uEclair},transparent:true,depthWrite:false,...extra,
      vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float uTemps;uniform float uEclair;varying vec2 u;${BRUIT}void main(){${fragment}}`}));
    m.position.z=z;m.renderOrder=ordre;scene.add(m);return m;
  };
  function creerDecor(){
    couche(110,54,-24,-10,`float y=u.y;vec3 c=mix(vec3(.2,.012,.02),vec3(.008,.006,.018),smoothstep(.34,.72,y));
      float n=fbm(vec2(u.x*9.+uTemps*.03,y*16.));c=mix(c,vec3(.02,.008,.02),smoothstep(.48,.8,n)*.85);
      c+=vec3(.35,.1,.12)*smoothstep(.55,.85,n)*uEclair*2.+vec3(.05,.06,.12)*uEclair;gl_FragColor=vec4(c,1.);`,{transparent:false});
    const lune=couche(17,17,-15,-9,`vec2 p=u*2.-1.;float r=length(p);float d=smoothstep(.63,.62,r);
      float cr=fbm(p*3.2+4.),tache=fbm(p*7.);vec3 sol=mix(vec3(.55,.015,.02),vec3(1.,.11,.07),smoothstep(.3,.72,cr));
      sol*=.82+.3*tache;sol*=.75+.35*smoothstep(.65,-.3,length(p-vec2(-.18,.2))*.9);
      float h_=pow(max(0.,1.-(r-.62)/.38),2.6)*.6*step(.62,r);
      float nu=smoothstep(.5,.75,fbm(vec2(p.x*2.2+uTemps*.02,p.y*9.)))*.8;
      vec3 c=mix(vec3(.75,.02,.04),sol,d);c=mix(c,vec3(.05,.004,.012),nu*d);
      gl_FragColor=vec4(c,max(d,h_*(.9+.1*sin(uTemps*1.3))));`);
    lune.name="lune";
    /* les aiguilles d'obsidienne */
    for(let i=0;i<46;i++){
      const loin=i<30,z=loin?h(-13,-10):h(-8,-5.5),x=h(-17,17),haut=loin?h(2,6.5)*(Math.abs(x-5)<4?.55:1):h(1,3.2),r=h(.25,.9)*(loin?1.2:.8);
      const g=new THREE.ConeGeometry(r,haut,5,4).toNonIndexed(),p=g.attributes.position;
      for(let k=0;k<p.count;k++){const y=p.getY(k),d=Math.sin(y*7.3+i)*.16*r;p.setX(k,p.getX(k)+d);p.setZ(k,p.getZ(k)+d*.5)}
      g.computeVertexNormals();
      const m=new THREE.Mesh(teinter(g,loin?[.045,.012,.035]:[.022,.012,.03]),peau(loin?.45:.8,true));
      m.position.set(x,-6.6+haut/2+(loin?1.2:.6),z);m.rotation.z=h(-.14,.14);m.rotation.y=h(0,6);scene.add(m);
    }
    /* les chaînes géantes, qui pendent dans le vide */
    const maillon=teinter(new THREE.TorusGeometry(.34,.085,7,14),[.09,.07,.11]);
    for(const[a,b,creux,z]of[[V(-13,7,0),V(2,6.4,0),3.4,-7],[V(1,8,0),V(15,1.5,0),2.2,-9]]){
      const N=44;
      for(let i=0;i<=N;i++){
        const t=i/N,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*creux;
        const q=a.clone().lerp(b,t+.01);q.y-=Math.sin((t+.01)*Math.PI)*creux;
        const m=new THREE.Mesh(maillon,peau(.7));m.position.set(p.x,p.y,z);
        m.rotation.z=Math.atan2(q.y-p.y,q.x-p.x);m.rotation.x=i%2?1.45:.1;m.scale.x=1.45;scene.add(m);
      }
    }
    /* la mer de brume */
    const brume=(z,haut,y,fort,vit,ordre)=>{
      const m=couche(60,haut,z,ordre,`float n=fbm(vec2(u.x*14.+uTemps*${vit.toFixed(3)},u.y*3.-uTemps*.05));
        float a=smoothstep(1.,.15,u.y+ (n-.5)*.9)*${fort.toFixed(2)};vec3 c=mix(vec3(.09,.004,.015),vec3(.42,.025,.035),n*u.y*1.6);
        gl_FragColor=vec4(c+vec3(.1,.05,.08)*uEclair,a);`);
      m.position.y=y;
    };
    brume(-9.5,5,-4.2,.95,.11,-5);brume(-4.6,3.6,-3.9,.85,-.16,-4);brume(2.6,2,-3.1,.92,.22,5);
    /* les braises */
    const n=260,pos=new Float32Array(n*3);
    for(let i=0;i<n;i++)pos.set([h(-9,9),h(-4,4),h(-6,3.5)],i*3);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
    braises=new THREE.Points(g,new THREE.PointsMaterial({color:0xff5a1a,size:.045,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
    braises.renderOrder=6;scene.add(braises);
  }

  function construire(){
    scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,16/9,.1,80);
    creerDecor();creerTete();creerFace();
  }
  /* toutes les neuf secondes, il gronde : la gueule s'ouvre, la tête avance, les yeux s'enflamment */
  /* l'ouverture du jeu : le loup au milieu, qui se tourne vite vers nous ; puis il laisse la place au menu */
  let decalage=9.9,depart=0,centre=0,vise=0;
  function ouvrir(){depart=-1;centre=vise=1}
  function liberer(){vise=0}
  function age(){return depart<0?0:temps-depart}
  function dessiner(rendu,instant=performance.now()/1000){
    if(!scene)construire();
    const dt=Math.min(.1,Math.max(0,instant-temps));temps=instant;uTemps.value=temps;
    if(depart<0){depart=instant;decalage=(3.6-depart%11+11)%11}
    const L=rendu.domElement.clientWidth||16,H=rendu.domElement.clientHeight||9,a=L/H;
    if(Math.abs(cam.aspect-a)>.01){cam.aspect=a;cam.updateProjectionMatrix()}
    cam.position.set(Math.sin(temps*.17)*.14,Math.sin(temps*.23)*.07-.12,8);cam.lookAt(0,0,0);
    const c=(temps+decalage)%11,g=c<2.1?Math.sin(Math.min(1,c/.35)*Math.PI/2)*(c<1.45?1:Math.max(0,1-(c-1.45)/.65)):0;
    const tremble=g*Math.sin(temps*61)*.014,souffle=Math.sin(temps*1.8);
    /* à droite de l'écran (le menu est à gauche), le museau près du bord ; au milieu si l'écran est étroit */
    const demi=8*Math.tan(cam.fov*Math.PI/360)*a,bas=a>1.9&&innerHeight<500,taille=a<1?demi/3.4:bas?.82:1;
    centre+=(vise-centre)*Math.min(1,dt*2.5);
    const x=(a<1?-.2:demi-(bas?2.75:3.45))*(1-centre);
    tete.scale.setScalar(taille);
    tete.position.set(x+tremble+g*.1,-.36+souffle*.08+tremble,g*.8);
    tete.rotation.set(souffle*.025,-.12+Math.sin(temps*.55)*.27-g*.08,souffle*.018-g*.06+tremble);
    uGueule.value=.04+Math.max(0,souffle)*.05+g*.24+tremble;
    lueurs.forEach(l=>{const f=1+g*.5+Math.sin(temps*11)*.08;l.scale.set(.9*f,.6*f,1)});
    /* il tourne la tête vers nous, nous fixe en approchant, puis reprend sa pose */
    const doux=(a,b)=>{const k=Math.min(1,Math.max(0,(c-a)/(b-a)));return k*k*(3-2*k)};
    const tour=doux(5,5.6)-doux(9.6,10.2),vu=Math.min(1,Math.max(0,(tour-.35)/.3));
    const rage=doux(6.6,7)-doux(8.3,9),proche=doux(5.4,9);
    tete.rotation.y+=tour*1.25;tete.visible=vu<1;matLoup.uniforms.uVoir.value=1-vu;
    lueurs.forEach(l=>l.material.opacity=1-vu);
    face.visible=vu>0;matFace.uniforms.uVoir.value=vu;
    face.scale.setScalar(taille*(.94+proche*.1+rage*.05)*(1-.05*centre));
    face.position.set(x-.15*taille+Math.sin(temps*47)*.018*rage,-.32+.25*centre+souffle*.05+Math.sin(temps*61)*.015*rage,.2+proche*.35+rage*.35);
    face.rotation.set(.04+rage*.09+souffle*.015,(tour-1)*1.25+Math.sin(temps*.7)*.07*vu,Math.sin(temps*.5)*.02);
    uRage.value=rage*(.85+Math.sin(temps*23)*.08);
    yeuxFace.forEach(l=>{const f=.85+doux(5.5,6.3)*.35+rage*.6+Math.sin(temps*13)*.07;l.scale.set(f,f*.62,1);l.material.opacity=vu});
    /* la lune du logo, juste derrière la tête */
    const lune=scene.getObjectByName("lune"),loin=(8+15)/8;
    lune.scale.setScalar(1.8*taille);lune.position.set((x-.35*taille)*loin,-.2*loin,-15);
    const e=(temps+2)%13;uEclair.value=e<.09||e>.17&&e<.24?1:e<.5&&e>.24?(.5-e)*2:0;
    const p=braises.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      let y=p.getY(i)+dt*(.25+(i%7)*.07);if(y>4)y=-4;
      p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(temps*1.3+i)*dt*.18);
    }
    p.needsUpdate=true;
    uEclair.value=Math.max(uEclair.value,Math.pow(Math.sin(tour*Math.PI),4)*.7);
    rendu.render(scene,cam);
  }
  return{dessiner,ouvrir,liberer,age};
})();
