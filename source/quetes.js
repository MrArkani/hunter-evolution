/* Les quêtes : des objectifs à accepter, suivis à l'écran. Le mode aide éclaire les cibles (arbres, rochers, plantes,
   coffres, monstres, lieux) dans le monde et sur les cartes. L'état est dans s.quetes (sauvegardé avec la partie). */
const quetes=(()=>{
  const I=Math.max(0,["fr","en","es"].indexOf(LANGUE)),t3=a=>a[I];
  const MAX_ACTIVES=4;
  /* les phrases d'objectif, dans les trois langues */
  const PH={
    bois:["Couper {n} arbres","Chop down {n} trees","Talar {n} árboles"],
    pierre:["Casser {n} rochers","Break {n} rocks","Romper {n} rocas"],
    fleur:["Cueillir {n} fleurs","Pick {n} flowers","Recoger {n} flores"],
    champignon:["Cueillir {n} champignons","Pick {n} mushrooms","Recoger {n} setas"],
    plante:["Cueillir {n} plantes","Pick {n} plants","Recoger {n} plantas"],
    coffre:["Ouvrir {n} coffres","Open {n} chests","Abrir {n} cofres"],
    collecte:["Ramasser {n} butins au sol","Pick up {n} loot drops","Recoger {n} botines del suelo"],
    tue:["Vaincre {n} × {m}","Defeat {n} × {m}","Vencer {n} × {m}"],
    tueAny:["Vaincre {n} monstres","Defeat {n} monsters","Vencer {n} monstruos"],
    tueR:["Vaincre {n} monstres : {m}","Defeat {n} monsters: {m}","Vencer {n} monstruos: {m}"],
    boss:["Vaincre {n} chef(s)","Defeat {n} boss(es)","Vencer {n} jefe(s)"],
    lieu:["Rejoindre : {m}","Reach: {m}","Llegar a: {m}"],
    mesa:["Grimper sur {n} plateaux différents","Climb {n} different plateaus","Subir a {n} mesetas distintas"],
    porte:["Trouver {n} grottes ou donjons différents","Find {n} different caves or dungeons","Encontrar {n} cuevas o mazmorras distintas"],
    nage:["Nager {n} secondes","Swim for {n} seconds","Nadar {n} segundos"],
    invoc:["Faire {n} invocations","Perform {n} summons","Hacer {n} invocaciones"],
    armures:["Obtenir {n} pièces d'armure","Get {n} armor pieces","Conseguir {n} piezas de armadura"]
  };
  const UI={
    titre:["Quêtes","Quests","Misiones"],
    aideOn:["Mode aide : activé","Help mode: on","Modo ayuda: activado"],
    aideOff:["Mode aide : désactivé","Help mode: off","Modo ayuda: desactivado"],
    aideInfo:["Les cibles des quêtes en cours s'illuminent dans le monde et sur la carte.","The targets of your active quests light up in the world and on the map.","Los objetivos de tus misiones activas se iluminan en el mundo y en el mapa."],
    accepter:["Accepter","Accept","Aceptar"],abandonner:["Abandonner","Abandon","Abandonar"],reclamer:["Réclamer","Claim","Reclamar"],
    fait:["Terminée","Completed","Completada"],niveau:["Niveau {n} requis","Level {n} required","Nivel {n} requerido"],
    pleines:["4 quêtes en cours au maximum : termine ou abandonne l'une d'elles.","Up to 4 active quests: finish or abandon one first.","Máximo 4 misiones activas: termina o abandona una."],
    retour:["Retour","Back","Volver"],
    en_cours:["En cours","In progress","En curso"],dispo:["Disponibles","Available","Disponibles"],finies:["Terminées","Completed","Completadas"],
    ou:["Où : {m}","Where: {m}","Dónde: {m}"],
    gain:["Récompense","Reward","Recompensa"],
    nouvelle:["Nouvelle quête : {m}","New quest: {m}","Nueva misión: {m}"],
    complete:["Quête terminée : {m}","Quest complete: {m}","Misión completada: {m}"],
    payee:["Quête rendue : {m}","Quest turned in: {m}","Misión entregada: {m}"],
    eclat:["éclat","shard","fragmento"],
    kInfo:["Ici : tes quêtes en cours. Pour en accepter ou en abandonner, va voir Aldric, le chef des quêtes, au village.","Here: your active quests. To accept or abandon quests, visit Aldric, the quest master, in the village.","Aquí: tus misiones en curso. Para aceptar o abandonar misiones, visita a Aldric, el maestro de misiones, en el pueblo."],
    aucune:["Aucune quête en cours. Va voir Aldric, au village.","No active quest. Go and see Aldric in the village.","Ninguna misión en curso. Ve a ver a Aldric, en el pueblo."],
    bientot:["Bientôt disponible : de nouvelles quêtes !","Coming soon: new quests!","¡Próximamente: nuevas misiones!"],
    bientotSous:["Aldric prépare d'autres missions, pour des chasseurs de plus haut niveau.","Aldric is preparing more missions, for higher-level hunters.","Aldric prepara más misiones, para cazadores de mayor nivel."],
    aldric:["Les Quêtes d'Aldric","Aldric's Quests","Las Misiones de Aldric"],
    mot:["Un chasseur sans but n'est qu'un promeneur.","A hunter without a goal is just a wanderer.","Un cazador sin meta es solo un paseante."],
    parler:["Parler à Aldric","Talk to Aldric","Hablar con Aldric"],
    ongDispo:["Quêtes disponibles","Available quests","Misiones disponibles"],ongCours:["En cours","In progress","En curso"],ongFinies:["Terminées","Completed","Completadas"],
    niveaux:["Niveaux 0 à 30","Levels 0 to 30","Niveles 0 a 30"]
  };
  const f=(a,o={})=>t3(a).replace(/\{(\w+)\}/g,(_,k)=>o[k]);
  /* la liste des quêtes : id, évènement, cible, nombre, niveau mini, valeur de la récompense, titre */
  const Q=[],par={};
  const q=(id,ev,c,n,niv,v,titre)=>{const o={id,ev,c,n,niv,v,t:titre};Q.push(o);par[id]=o};
  q("bois10","bois",null,10,1,1,["Bûcheron débutant","Novice lumberjack","Leñador novato"]);
  q("bois30","bois",null,30,5,3,["Grand bûcheron","Master lumberjack","Gran leñador"]);
  q("bois80","bois",null,80,15,6,["Fléau des forêts","Scourge of the forests","Azote de los bosques"]);
  q("pierre8","pierre",null,8,1,1,["Casseur de cailloux","Rock breaker","Rompe-rocas"]);
  q("pierre25","pierre",null,25,8,3,["Carrier","Quarryman","Cantero"]);
  q("pierre60","pierre",null,60,18,5,["Maître carrier","Master quarryman","Maestro cantero"]);
  q("fleur8","fleur",null,8,1,1,["Bouquet du chasseur","Hunter's bouquet","Ramo del cazador"]);
  q("fleur25","fleur",null,25,6,3,["Herboriste","Herbalist","Herborista"]);
  q("champ8","champignon",null,8,1,1,["Cueilleur de champignons","Mushroom picker","Recolector de setas"]);
  q("champ25","champignon",null,25,6,3,["Cueillette d'automne","Autumn harvest","Cosecha de otoño"]);
  q("plante50","plante",null,50,12,4,["Jardin sauvage","Wild garden","Jardín salvaje"]);
  q("coffre3","coffre",null,3,1,2,["Chasseur de trésors","Treasure hunter","Cazador de tesoros"]);
  q("coffre10","coffre",null,10,8,4,["Pilleur de coffres","Chest looter","Saqueador de cofres"]);
  q("coffre25","coffre",null,25,15,6,["Maître des trésors","Treasure master","Maestro de tesoros"]);
  q("butin30","collecte",null,30,1,1,["Ramasseur","Gatherer","Recolector"]);
  q("butin150","collecte",null,150,10,4,["Sac sans fond","Bottomless bag","Bolsa sin fondo"]);
  q("sanglier5","tue","sanglier",5,1,1,["Sangliers en colère","Angry boars","Jabalíes furiosos"]);
  q("sanglier50","tue","sanglier",50,12,6,["Fléau des sangliers","Boar scourge","Azote de los jabalíes"]);
  q("loup5","tue","loup",5,1,1,["Meute de loups","Wolf pack","Manada de lobos"]);
  q("loup25","tue","loup",25,8,3,["Chasseur de loups","Wolf hunter","Cazador de lobos"]);
  q("araignee6","tue","araignee",6,2,1,["Toiles à nettoyer","Webs to clear","Telarañas por limpiar"]);
  q("araignee30","tue","araignee",30,10,4,["Fléau des araignées","Spider bane","Azote de arañas"]);
  q("grizzly4","tue","grizzly",4,4,2,["Chasse à l'ours","Bear hunt","Caza del oso"]);
  q("grizzly15","tue","grizzly",15,12,4,["Terreur des grizzlys","Grizzly terror","Terror de los grizzlis"]);
  q("foret30","tueR",0,30,1,3,["Maître de la forêt","Forest master","Maestro del bosque"]);
  q("loupneige8","tue","loupneige",8,10,3,["Loups des neiges","Snow wolves","Lobos de las nieves"]);
  q("yeti5","tue","yeti",5,10,3,["Chasse au yéti","Yeti hunt","Caza del yeti"]);
  q("ours8","tue","ours",8,12,4,["Ours polaires","Polar bears","Osos polares"]);
  q("glace20","tueR",1,20,10,5,["Conquête des glaces","Conquering the ice","Conquista del hielo"]);
  q("chien8","tue","chienbraise",8,20,4,["Chiens de braise","Ember hounds","Perros de brasa"]);
  q("salam6","tue","salamandre",6,20,4,["Chasse aux salamandres","Salamander hunt","Caza de salamandras"]);
  q("golem4","tue","golemlave",4,22,5,["Briseur de golems","Golem breaker","Rompegolems"]);
  q("feu20","tueR",2,20,20,6,["Conquête du feu","Conquering the fire","Conquista del fuego"]);
  q("tue20","tueAny",null,20,1,2,["Premier tableau de chasse","First hunting tally","Primer registro de caza"]);
  q("tue100","tueAny",null,100,8,4,["Chasseur confirmé","Seasoned hunter","Cazador experimentado"]);
  q("tue300","tueAny",null,300,18,6,["Légende de la chasse","Hunting legend","Leyenda de la caza"]);
  q("boss1","boss",null,1,3,3,["Tête couronnée","Crowned head","Cabeza coronada"]);
  q("boss3","boss",null,3,15,6,["Briseur de trônes","Throne breaker","Rompe-tronos"]);
  q("lieuEst","lieu","est",1,1,2,["Voyage vers l'Est","Journey East","Viaje al Este"]);
  q("lieuOuest","lieu","ouest",1,1,2,["Cap à l'Ouest","Heading West","Rumbo al Oeste"]);
  q("lieuNord","lieu","nord",1,10,3,["Expédition au Nord","Expedition North","Expedición al Norte"]);
  q("lieuSud","lieu","sud",1,20,3,["Expédition au Sud","Expedition South","Expedición al Sur"]);
  q("lieuLac","lieu","lac",1,1,1,["Au bord de l'eau","By the water","A orillas del agua"]);
  q("lieuRuines","lieu","ruines",1,1,1,["Vieilles pierres","Old stones","Piedras viejas"]);
  q("lieuGrotte","lieu","grotte",1,1,1,["Le trou du chasseur","The hunter's hollow","La cueva del cazador"]);
  q("lieuArene","lieu","arene",1,3,2,["L'arène du chef","The chief's arena","La arena del jefe"]);
  q("lieuPic","lieu","pic",1,1,1,["Sur le Pic du Guet","On Lookout Peak","En el Pico del Vigía"]);
  q("mesa3","mesa",null,3,1,3,["Roi des plateaux","King of the plateaus","Rey de las mesetas"]);
  q("mesa8","mesa",null,8,10,5,["Alpiniste","Mountaineer","Alpinista"]);
  q("porte5","porte",null,5,5,3,["Chercheur de grottes","Cave seeker","Buscador de cuevas"]);
  q("porte15","porte",null,15,20,6,["Explorateur des profondeurs","Depths explorer","Explorador de profundidades"]);
  q("nage60","nage",null,60,1,1,["Premier bain","First swim","Primer baño"]);
  q("nage300","nage",null,300,8,3,["Nageur olympique","Olympic swimmer","Nadador olímpico"]);
  q("invoc3","invoc",null,3,5,2,["Premiers liens","First bonds","Primeros lazos"]);
  q("invoc15","invoc",null,15,15,5,["Grande meute","Big pack","Gran manada"]);
  q("armure3","armures",null,3,3,2,["Garde-robe","Wardrobe","Armario"]);
  q("armure10","armures",null,10,12,5,["Panoplie","Panoply","Panoplia"]);

  const E=()=>{if(!s.quetes)s.quetes={act:[],fait:[],prog:{},vus:{},aide:true};const e=s.quetes;e.vus=e.vus||{};e.prog=e.prog||{};return e};
  const recompense=o=>({or:Math.round(45*VENTE[Math.min(9,Math.floor((o.niv-1)/10))]*o.v),xp:Math.round((40+30*o.niv)*.5*o.v),eclat:o.v>=4});
  const regionType=t=>{for(let r=0;r<REGIONS.length;r++)if(ZONES[REGIONS[r]].monstres.includes(t))return r;return -1};
  /* les lieux à rejoindre */
  const LIEUX_Q=()=>({est:[CAMPS[0].x,CAMPS[0].z,CAMPS[0].n,16],sud:[CAMPS[1].x,CAMPS[1].z,CAMPS[1].n,16],ouest:[CAMPS[2].x,CAMPS[2].z,CAMPS[2].n,16],nord:[CAMPS[3].x,CAMPS[3].z,CAMPS[3].n,16],
    lac:[LAC.x,LAC.z,"Lac",LAC.r+4],ruines:[RUINES.x,RUINES.z,"Ruines",14],grotte:[GROTTE.x,GROTTE.z,"Grotte",12],arene:[ARENE.x,ARENE.z,"Arène du chef",14],pic:[PICS[0].x,PICS[0].z,"Pic du Guet",12]});
  const nom=o=>t3(o.t);
  const objectif=o=>{
    let m="";
    if(o.ev==="tue")m=TYPES[o.c].nom;else if(o.ev==="tueR")m=NOMS_REGION[o.c];else if(o.ev==="lieu")m=LIEUX_Q()[o.c][2];
    return f(PH[o.ev],{n:o.n,m});
  };
  const dit=(a,o)=>f(UI[a],o);
  const prog=o=>{const e=E();return o.ev==="mesa"||o.ev==="porte"?Object.keys(e.vus[o.id]||{}).length:Math.min(o.n,Math.floor(e.prog[o.id]||0))};
  const active=o=>E().act.includes(o.id),faite=o=>E().fait.includes(o.id),prete=o=>active(o)&&prog(o)>=o.n;

  /* ---- le suivi à l'écran ---- */
  function hud(){
    const el=$("quete");if(!el)return;
    const l=E().act.map(id=>par[id]).filter(Boolean);
    el.hidden=!l.length;
    el.innerHTML=l.map(o=>`<div class="${prete(o)?"ok":""}">${prete(o)?"✔":"•"} ${objectif(o)} <b>${prog(o)}/${o.n}</b></div>`).join("");
  }
  /* une petite notification sur le côté : la progression à chaque étape, sans rien ouvrir */
  let toast=null,toastT=0;
  function notifier(html,fini){
    if(!toast){toast=document.createElement("div");toast.id="qnotif";$("jeu").appendChild(toast)}
    toast.innerHTML=html;toast.className=fini?"ok":"";void toast.offsetWidth;toast.classList.add("on");
    clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove("on"),fini?3500:2200);
  }
  function progres(o,id){
    if(prog(o)>=o.n)notifier("✔ "+dit("complete",{m:nom(o)}),true);
    else if(o.ev!=="nage"||prog(o)%10===0)notifier(`${objectif(o)} <b>${prog(o)}/${o.n}</b>`);
  }
  /* la fenêtre n'est remise à jour que si elle est vraiment ouverte (fermée, elle reste dans la page mais cachée) */
  const panneauOuvert=()=>{const f=$("quetesFiche");return !!f&&f.getClientRects().length>0};
  /* ---- les évènements du jeu ---- */
  function evenement(ev,cle,n=1,m){
    const e=E();let touche=false;
    for(const id of e.act){
      const o=par[id];if(!o||prog(o)>=o.n)continue;
      let ok=false;
      if(o.ev===ev)ok=o.ev==="tue"?o.c===cle:o.ev==="tueR"?(m&&m.reg===o.c):true;
      else if(ev==="tue"&&o.ev==="tueR")ok=!!m&&m.reg===o.c;
      else if(ev==="tue"&&o.ev==="tueAny")ok=true;
      else if(ev==="tue"&&o.ev==="boss")ok=!!m&&!!m.boss&&!m.special;
      else if((ev==="fleur"||ev==="champignon")&&o.ev==="plante")ok=true;
      if(!ok)continue;
      e.prog[id]=Math.min(o.n,(e.prog[id]||0)+n);touche=true;
      progres(o,id);
    }
    if(touche){hud();if(panneauOuvert())rafraichir()}
  }
  function unique(ev,cle){
    const e=E();
    for(const id of e.act){const o=par[id];if(!o||o.ev!==ev||prog(o)>=o.n)continue;
      const v=e.vus[id]||(e.vus[id]={});if(v[cle])continue;v[cle]=1;
      progres(o,id);hud()}
  }
  /* ---- les cibles (pour l'aide) ---- */
  function cibles(o,tout){
    const out=[],R=tout?1e9:130;
    const pousse=(liste,col,h,filtre,kind)=>{for(const c of liste){
      if(filtre&&!filtre(c))continue;
      if(!tout&&(Math.abs(c.x-J.x)>R||Math.abs(c.z-J.z)>R))continue;
      out.push({x:c.x,z:c.z,y:c.y!==undefined?c.y:sol(c.x,c.z),col,h,src:c,kind})}};
    const libre=c=>!(c.attente>0);
    switch(o.ev){
      case"bois":pousse(arbres,0xffe36a,16,libre,"arbre");break;
      case"pierre":pousse(pierres,0xbfe6ff,12,libre,"roche");break;
      case"fleur":pousse(plantes,0xff9ad0,9,c=>libre(c)&&c.ressource!==10,"plante");break;
      case"champignon":pousse(plantes,0xff8a6a,9,c=>libre(c)&&c.ressource===10,"plante");break;
      case"plante":pousse(plantes,0xc6ff8a,9,libre,"plante");break;
      case"coffre":pousse(coffres,0xffd24a,18,c=>c.ouvert<=0,"coffre");pousse(coffresArmure,0xc58bff,18,c=>c.attente<=0,"coffre");break;
      case"tue":pousse(monstres,0xff5a4a,20,m=>m.type===o.c,"monstre");break;
      case"tueR":pousse(monstres,0xff5a4a,20,m=>m.reg===o.c,"monstre");break;
      case"tueAny":pousse(monstres,0xff5a4a,14,null,"monstre");break;
      case"boss":pousse(monstres,0xff5a4a,30,m=>m.boss,"monstre");break;
      case"lieu":{const l=LIEUX_Q()[o.c];out.push({x:l[0],z:l[1],y:sol(l[0],l[1]),col:0x6cf0ff,h:70,grand:1,nom:l[2]});break}
      case"mesa":{const v=E().vus[o.id]||{};MESAS.forEach((m,i)=>{if(!v[i])out.push({x:m.x,z:m.z,y:sol(m.x,m.z),col:0x6cf0ff,h:60,grand:1,nom:""})});break}
      case"porte":{const v=E().vus[o.id]||{};PORTES.flat().forEach((p,i)=>{if(!v[i]&&(test||s.niv>=NIVEAU_REGION[p.reg]))out.push({x:p.x,z:p.z,y:p.y,col:0x6cf0ff,h:40,grand:1,nom:""})});break}
    }
    return out;
  }
  /* quête en cours -> toutes ses cibles proches ; sert aux faisceaux et à la minicarte */
  let proches=[],tempsAide=0,anim=0;
  function recalculer(){
    const e=E();proches=[];
    if(e.aide)for(const id of e.act){const o=par[id];if(o&&prog(o)<o.n)proches.push(...cibles(o,false))}
    proches.sort((a,b)=>Math.hypot(a.x-J.x,a.z-J.z)-Math.hypot(b.x-J.x,b.z-J.z));
    if(proches.length>MAX_FX)proches.length=MAX_FX;
    placer();
  }
  /* L'aide allume les cibles quand on s'en approche : une coque lumineuse épouse l'arbre ou le rocher, un halo entoure les plantes,
     coffres et monstres, et un faisceau marque les lieux. Rien ne se voit à travers les murs ou le relief. */
  const MAX_FX=160,PROCHE=45,MAX_COQUES=26,MAX_HALOS=70;
  const geoFx=new THREE.CylinderGeometry(.11,.11,1,6,1,true);geoFx.translate(0,.5,0);
  const matFx=new THREE.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const fx=new THREE.InstancedMesh(geoFx,matFx,MAX_FX);fx.frustumCulled=false;fx.count=0;fx.renderOrder=5;scene.add(fx);
  const geoAn=new THREE.RingGeometry(.6,.85,24);geoAn.rotateX(-Math.PI/2);
  const matAn=new THREE.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const an=new THREE.InstancedMesh(geoAn,matAn,MAX_FX);an.frustumCulled=false;an.count=0;an.renderOrder=5;scene.add(an);
  /* les halos (plantes, coffres, monstres) */
  const matHalo=new THREE.MeshBasicMaterial({transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false});
  const halos=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),matHalo,MAX_HALOS);halos.frustumCulled=false;halos.count=0;halos.renderOrder=4;scene.add(halos);
  /* les coques : une copie lumineuse, un peu plus grosse, de chaque morceau de l'arbre ou du rocher */
  const coques=new Map(),matsCol=new Map(),grossi=new THREE.Matrix4().makeScale(1.07,1.035,1.07);
  const matCoque=col=>{let m=matsCol.get(col);if(!m){m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});matsCol.set(col,m)}return m};
  const visibleInst=k=>{for(let o=k.im;o;o=o.parent)if(!o.visible)return false;return true};
  const o_=new THREE.Object3D(),col_=new THREE.Color();
  let blocs=[];
  function placer(){
    /* 1. faisceaux : seulement les lieux */
    const grands=proches.filter(c=>c.grand),n=grands.length;fx.count=an.count=n;
    for(let i=0;i<n;i++){
      const c=grands[i];
      o_.position.set(c.x,c.y,c.z);o_.rotation.set(0,0,0);o_.scale.set(6,c.h,6);o_.updateMatrix();fx.setMatrixAt(i,o_.matrix);
      o_.position.y=c.y+.1;o_.scale.set(8,1,8);o_.updateMatrix();an.setMatrixAt(i,o_.matrix);
      col_.setHex(c.col);fx.setColorAt(i,col_);an.setColorAt(i,col_);
    }
    fx.instanceMatrix.needsUpdate=an.instanceMatrix.needsUpdate=true;
    if(fx.instanceColor)fx.instanceColor.needsUpdate=true;if(an.instanceColor)an.instanceColor.needsUpdate=true;
    fx.visible=an.visible=n>0;
    /* 2. coques sur les arbres et rochers proches, halos sur le reste, points pour les lointains */
    const voulus=new Set();blocs=[];let nc=0,nh=0;
    for(const c of proches){
      if(c.grand)continue;
      const d=Math.hypot(c.x-J.x,c.z-J.z),inst=c.src&&c.src.p&&c.src.p.inst,vus=inst&&d<PROCHE?inst.filter(visibleInst):null;
      if(vus&&vus.length&&nc<MAX_COQUES){
        nc++;for(const k of vus){voulus.add(k);if(!coques.has(k)){const m=new THREE.Mesh(k.geo,matCoque(c.col));m.matrixAutoUpdate=false;m.matrix.copy(k.m).multiply(grossi);m.matrixWorldNeedsUpdate=true;m.renderOrder=4;scene.add(m);coques.set(k,m)}}
      }else if(!inst&&d<PROCHE&&nh<MAX_HALOS){blocs.push(c);nh++}
    }
    for(const[k,m]of coques)if(!voulus.has(k)){scene.remove(m);coques.delete(k)}
    placerHalos();
  }
  /* les halos suivent leur cible (les monstres bougent) : remis en place à chaque image */
  function placerHalos(){
    const n=blocs.length;halos.count=n;
    for(let i=0;i<n;i++){
      const c=blocs[i],s=c.src,x=s.x!==undefined?s.x:c.x,z=s.z!==undefined?s.z:c.z,y=(c.kind==="monstre"&&s.y!==undefined?s.y:c.y);
      const r=c.kind==="monstre"?Math.max(1,c.h*.09):c.kind==="coffre"?1.5:.8;
      o_.position.set(x,y+(c.kind==="monstre"?r*.9:c.kind==="coffre"?.8:.4),z);o_.rotation.set(0,0,0);o_.scale.set(r,r,r);o_.updateMatrix();halos.setMatrixAt(i,o_.matrix);
      col_.setHex(c.col);halos.setColorAt(i,col_);
    }
    halos.instanceMatrix.needsUpdate=true;if(halos.instanceColor)halos.instanceColor.needsUpdate=true;halos.visible=n>0;
  }
  function cacher(){fx.visible=an.visible=halos.visible=false;for(const m of coques.values())m.visible=false}
  /* ---- à chaque image ---- */
  let verif=0;
  function maj(dt,nageAvant=false){
    if(auMenu||chroniques.dedans||dedans||passage){cacher();return}
    const e=E();
    for(const m of coques.values())m.visible=true;
    anim+=dt;matFx.opacity=.55+.2*Math.sin(anim*4);matAn.opacity=.6+.25*Math.sin(anim*4+1);
    const pulse=.5+.5*Math.sin(anim*3.2);for(const m of matsCol.values())m.opacity=.35+.3*pulse;matHalo.opacity=.2+.22*pulse;
    if(blocs.length)placerHalos();
    if(!e.act.length){if(coques.size||halos.visible||fx.visible){proches=[];placer()}return}
    // Chaque contrat conserve ses fractions de seconde entre deux longueurs.
    if(nageAvant&&J.nage&&!enPause){
      for(const id of e.act){
        const o=par[id];
        if(o?.ev!=="nage"||prete(o))continue;
        const avant=prog(o);
        const secondes=(e.prog[id]||0)+dt;
        e.prog[id]=Math.min(o.n,Math.abs(secondes-Math.round(secondes))<1e-8?Math.round(secondes):secondes);
        if(prog(o)>avant){progres(o,id);hud()}
      }
    }
    verif-=dt;tempsAide-=dt;
    if(verif<=0){
      verif=.3;
      const L=LIEUX_Q();
      for(const id of e.act){const o=par[id];if(!o||prog(o)>=o.n)continue;
        if(o.ev==="lieu"){const l=L[o.c];if(Math.hypot(J.x-l[0],J.z-l[1])<l[3]){e.prog[id]=1;progres(o,id);hud()}}
        else if(o.ev==="mesa"){MESAS.forEach((m,i)=>{if(Math.hypot(J.x-m.x,J.z-m.z)<m.r*.7&&(J.y||0)>=m.h*.8+1&&!(J.h>3))unique("mesa",i)})}
        else if(o.ev==="porte"){PORTES.flat().forEach((p,i)=>{if((test||s.niv>=NIVEAU_REGION[p.reg])&&Math.hypot(J.x-p.x,J.z-p.z)<7)unique("porte",i)})}}
    }
    if(tempsAide<=0&&e.aide){tempsAide=.35;recalculer()}
    else if(!e.aide&&(fx.visible||halos.visible||coques.size)){proches=[];placer()}
  }
  /* ---- les cartes ---- */
  function surCarte(g,X,Y,dedans,k){
    const e=E();if(!e.aide)return;
    g.save();
    for(const id of e.act){const o=par[id];if(!o||prog(o)>=o.n)continue;
      const l=cibles(o,true);
      for(const c of l){
        if(!dedans(c.x,c.z))continue;
        const x=X(c.x),y=Y(c.z),col=paletteVue?.[5]||"#"+c.col.toString(16).padStart(6,"0");
        if(o.ev==="tue"||o.ev==="tueR"||o.ev==="tueAny"||o.ev==="boss"){g.fillStyle=col+"33";g.beginPath();g.arc(x,y,45*k,0,6.283);g.fill()}
        g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;g.beginPath();g.arc(x,y,c.grand?14:8,0,6.283);g.stroke();
        g.beginPath();g.arc(x,y,3,0,6.283);g.fill();
      }}
    g.restore();
  }
  /* les monstres demandés par une quête sortent plus souvent dans leur région */
  function favori(reg){
    const e=E();let r=null;
    for(const id of e.act){const o=par[id];if(o&&o.ev==="tue"&&prog(o)<o.n&&regionType(o.c)===reg)r=o.c}
    return r;
  }
  function regionQuete(o){
    if(o.ev==="tue")return regionType(o.c);
    if(o.ev==="tueR")return o.c;
    if(o.ev==="lieu"){const [x,z]=LIEUX_Q()[o.c];return regionDe(x,z)}
    return o.id==="porte15"?2:0;
  }
  const niveauZone=o=>NIVEAU_REGION[regionQuete(o)]||0;
  const zoneFermee=o=>!test&&s.niv<niveauZone(o);
  function details(o){
    const r=regionQuete(o),lignes=[];
    if(zoneFermee(o))lignes.push("🔒 "+t3(["Zone non débloquée","Zone locked","Zona bloqueada"])+" · "+NOMS_REGION[r]+" · "+dit("niveau",{n:niveauZone(o)}));
    if(o.ev==="porte"){
      lignes.push(t3(["Approche à moins de 7 m de chaque entrée de grotte ou de donjon. Inutile d’entrer. Chaque entrée compte une seule fois.","Get within 7 m of each cave or dungeon entrance. No need to enter. Each counts once.","Acércate a menos de 7 m de cada entrada de cueva o mazmorra. No hace falta entrar. Cada una cuenta una vez."]));
      const vus=E().vus[o.id]||{};
      lignes.push(PORTES.map((portes,i)=>NOMS_REGION[i]+" "+portes.filter(p=>vus[PORTES_TOUTES.indexOf(p)]).length+"/"+portes.length+(!test&&s.niv<NIVEAU_REGION[i]?" 🔒 "+dit("niveau",{n:NIVEAU_REGION[i]}):"")).join(" · "));
    }else if(o.ev==="nage")lignes.push(t3(["Nage en eau profonde dans le lac au nord-ouest du village. Avance droit ou en diagonale. Les mouvements latéraux seuls ne comptent pas. Le chrono s’arrête dans la lave ou si tu brûles.","Swim in deep water in the lake northwest of the village. Swim forward or diagonally. Floating, sideways movement, lava and burning do not count.","Nada en aguas profundas en el lago al noroeste de la aldea. Avanza de frente o en diagonal. Flotar, moverte de lado, la lava y las quemaduras no cuentan."]));
    else if(o.ev==="tue"||o.ev==="tueR"){
      lignes.push([t3(["Forêt autour du village","Forest around the village","Bosque alrededor de la aldea"]),t3(["Au nord, près du camp des Terres glacées.","To the north near the ice camp.","Al norte, cerca del campamento helado."]),t3(["Au sud, aux alentours du camp des Terres de feu.","To the south around the fire camp.","Al sur, cerca del campamento de fuego."])][r]);
      if(o.id==="chien8")lignes.push(t3(["Cherche les quadrupèdes sombres à crête orange. Les loups de la forêt ne comptent pas.","Look for dark hounds with orange crests. Forest wolves do not count.","Busca perros oscuros con cresta naranja. Los lobos del bosque no cuentan."]));
      if(o.id==="salam6")lignes.push(t3(["Repère les reptiles rouge orangé au corps bas et à longue queue. Seules les salamandres vaincues comptent.","Look for low orange-red reptiles with long tails. Only defeated salamanders count.","Busca reptiles bajos de color rojo anaranjado y cola larga. Solo cuentan las salamandras derrotadas."]));
    }else if(o.ev==="mesa")lignes.push(t3(["Grimpe jusqu’au centre de chaque sommet par la rampe.","Follow the ramp to the centre of each summit.","Sube por la rampa hasta el centro de cada cima."]));
    else if(o.ev==="lieu"){
      const [x,z,,rayon]=LIEUX_Q()[o.c];
      lignes.push(t3(["Approche à moins de ","Get within ","Acércate a menos de "])+rayon+" m · "+distanceCarte({x,z})+" m");
    }else if(o.ev==="boss")lignes.push(t3(["Défie le chef en arène tous les dix niveaux. En cas de défaite, réessaie depuis Pause.","Fight the arena boss every ten levels. Retry from Pause after defeat.","Desafía al jefe de arena cada diez niveles. Si pierdes, reinténtalo desde Pausa."]));
    else if(["fleur","champignon","plante"].includes(o.ev))lignes.push(t3(["Approche d’une plante dans la forêt et utilise Cueillir. Active le filtre Plantes sur la carte.","Use Pick near a forest plant. Enable the plant filter on the map.","Usa Recoger junto a una planta en el bosque. Activa el filtro de plantas en el mapa."]));
    return lignes.join("<br>");
  }
  function destination(o){
    if(zoneFermee(o)||prete(o))return null;
    if(o.ev==="nage")return LAC;
    if(o.ev==="lieu"){const [x,z]=LIEUX_Q()[o.c];return{x,z}}
    if(o.ev==="porte")return PORTES_TOUTES.filter((p,i)=>!E().vus[o.id]?.[i]&&(test||s.niv>=NIVEAU_REGION[p.reg])).sort((a,b)=>distanceCarte(a)-distanceCarte(b))[0];
    if(o.ev==="tue"||o.ev==="tueR"){
      const r=regionQuete(o);
      return monstres.filter(m=>o.ev==="tue"?m.type===o.c:m.reg===r).sort((a,b)=>distanceCarte(a)-distanceCarte(b))[0]||(r===2?CAMPS[1]:r===1?CAMPS[3]:null);
    }
    return null;
  }
  /* ---- la fenêtre des quêtes ---- */
  const barre=(v,m)=>`<progress value="${v}" max="${m}"></progress>`;
  function fiche(o,marchand){
    const a=active(o),fini=faite(o),pret=prete(o),lock=(s.niv<o.niv||zoneFermee(o))&&!a&&!fini,rec=recompense(o);
    const v=prog(o);
    let ou=fini?"":details(o);
    const gain=`${argent(rec.or)} · ${rec.xp} XP${rec.eclat?" · 1 "+t3(UI.eclat):""}`;
    let btn="";
    if(fini)btn=`<button type="button" disabled>${t3(UI.fait)}</button>`;
    else if(pret)btn=bouton("quete:rendre:"+o.id,t3(UI.reclamer),false,"go");
    else if(a)btn=marchand?bouton("quete:quitter:"+o.id,t3(UI.abandonner)):"";
    else btn=marchand?bouton("quete:prendre:"+o.id,lock?dit("niveau",{n:o.niv}):t3(UI.accepter),lock):"";
    const cible=a&&!pret&&destination(o);
    const carte=cible?bouton("quete:carte:"+o.id,t3(["Voir sur la carte","Show on map","Ver en el mapa"])+" · "+distanceCarte(cible)+" m"):"";
    return `<article data-mission="${o.id}"${fini?' style="opacity:.55"':""}><div><strong>${nom(o)}${a?" · "+v+" / "+o.n:""}</strong><small>${objectif(o)}${ou?"<br>"+ou:""}<br>${t3(UI.gain)} : ${gain}</small>${a?barre(v,o.n):""}${carte}</div>${btn}</article>`;
  }
  /* ---- la touche K : seulement les quêtes en cours (pour en accepter, il faut aller voir Aldric) ---- */
  let vue="k",ongletQ="dispo";
  function ouvrirPanneau(garder){
    vue="k";
    const e=E(),pos=garder&&contenu.querySelector(".feuillets")?contenu.querySelector(".feuillets").scrollTop:0;
    const enCours=Q.filter(active);
    let h=campagne.boutonJournal()+`<p>${t3(UI.aideInfo)}</p>${bouton("quete:aide",t3(e.aide?UI.aideOn:UI.aideOff),false,e.aide?"go":"")}<small>${t3(UI.kInfo)}</small>`;
    h+=royaumes.journal()+karhun.journal()+villages.journal();
    if(s.missionLiora){
      const mission=elixirs[rangLiora()+1];
      if(mission){
        const liste=Object.entries(mission.demande).map(([k,q])=>RESS[k][0]+" · "+s.sac[k]+"/"+q).join("<br>");
        h+=`<article><div><strong>🌿 Liora · ${rangLiora()+1}/10 ${enStock(mission.demande)?"✓":""}</strong><small>${liste}</small></div>${bouton("livreLiora:0",t3(["Herbier","Herbarium","Herbario"]))}</article>`;
      }
    }
    h+=`<h3>${t3(UI.en_cours)} (${enCours.length}/${MAX_ACTIVES})</h3>`+(enCours.length?enCours.map(o=>fiche(o,false)).join(""):`<p>${t3(UI.aucune)}</p>`);
    ouvrir(`<header><h2>${t3(UI.titre)}</h2>${bouton("fermer",t3(UI.retour))}</header><div class="feuillets" id="quetesFiche">${h}</div>`);
    contenu.className="journal";
    const fe=contenu.querySelector(".feuillets");if(fe)fe.scrollTop=pos;
  }
  /* ---- chez Aldric : on accepte et on abandonne les quêtes (niveaux 0 à 30 pour l'instant) ---- */
  function ouvrirMarchand(garder){
    vue="marchand";
    const e=E(),corps=$("salleCorps"),pos=garder&&corps?corps.scrollTop:0;
    const ok=Q.filter(o=>o.niv<=30);
    const enCours=ok.filter(active),dispo=ok.filter(o=>!active(o)&&!faite(o)).sort((a,b)=>(s.niv<a.niv)-(s.niv<b.niv)||a.niv-b.niv),finies=ok.filter(faite);
    const rail=railArtisan("oq",[["dispo","📜",t3(UI.ongDispo),dispo.length||""],["cours","🧭",t3(UI.ongCours),enCours.length||""],["finies","🏆",t3(UI.ongFinies),finies.length||""]],ongletQ,"aldric",t3(UI.parler));
    let h=`<small class="q-niveaux">${t3(UI.niveaux)} · ${enCours.length}/${MAX_ACTIVES} ${t3(UI.en_cours).toLowerCase()}</small><div id="quetesFiche" class="q-liste">`;
    const liste=ongletQ==="cours"?enCours:ongletQ==="finies"?finies:dispo;
    h+=liste.length?liste.map(o=>fiche(o,true)).join(""):`<p>${ongletQ==="cours"?t3(UI.aucune):"…"}</p>`;
    h+=`</div><div class="q-bientot"><b>🔒 ${t3(UI.bientot)}</b><small>${t3(UI.bientotSous)}</small></div>`;
    salle({o:"q-"+ongletQ,cls:"quetes"},teteArtisan("aldric",t3(UI.aldric),t3(UI.mot)),rail,h);
    const c2=$("salleCorps");if(c2)c2.scrollTop=pos;
  }
  const rafraichir=()=>{if(vue==="marchand")ouvrirMarchand(true);else ouvrirPanneau(true)};
  function onglet(k){ongletQ=k;ouvrirMarchand(false)}
  function clic(v){
    const e=E(),[act,id]=v.split(":");
    if(v==="ouvrir"){ouvrirPanneau(false);return}
    if(v==="aide"){e.aide=!e.aide;if(!e.aide){proches=[];placer()}else{tempsAide=0}sauver();rafraichir();return}
    const o=par[id];if(!o)return;
    if(act==="carte"&&active(o)){
      const p=destination(o);if(!p)return;
      ouvrirCarte("monde");atlas.cx=p.x;atlas.cz=p.z;atlas.demi=100;
      choisirPoint({x:Math.round(p.x),z:Math.round(p.z),nom:nom(o),type:o.ev==="tue"?3:0});return;
    }
    if(act==="prendre"&&!active(o)&&!faite(o)&&s.niv>=o.niv&&!zoneFermee(o)){
      if(e.act.length>=MAX_ACTIVES){dire(t3(UI.pleines),3);return}
      e.act.push(o.id);e.prog[o.id]=0;e.vus[o.id]={};tempsAide=0;dire(dit("nouvelle",{m:nom(o)}),3);
    }else if(act==="quitter"&&active(o)){e.act=e.act.filter(x=>x!==o.id);delete e.prog[o.id];delete e.vus[o.id];tempsAide=0}
    else if(act==="rendre"&&prete(o)){
      const r=recompense(o);e.act=e.act.filter(x=>x!==o.id);e.fait.push(o.id);
      s.argent+=r.or;gagnerXp(r.xp);if(r.eclat)s.eclats[Math.floor(Math.random()*3)]++;
      son("vente",.35);dire(dit("payee",{m:nom(o)}),3.5);
    }
    sauver();hud();rafraichir();
  }
  setTimeout(hud,0);
  return{clic,evenement,hud,maj,surCarte,favori,ouvrir:()=>ouvrirPanneau(false),marchand:()=>ouvrirMarchand(false),onglet,get cibles(){return proches}};
})();
