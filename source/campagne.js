/* La 101ᵉ Lanterne. Les étapes sont enregistrées avec le chasseur.
   Le chapitre de combat (s.chapitre) et le journal d’Aldric restent indépendants. */
const campagne=(()=>{
  const t=(fr,en,es)=>LANGUE==="en"?en:LANGUE==="es"?es:fr;
  const SUIVI=-187, roman=["I","II","III","IV","V","VI","VII","VIII","IX","X"];
  const titre=t("La 101ᵉ Lanterne","The 101st Lantern","El farol 101");
  const journal=t("Quêtes principales","Main quests","Misiones principales");
  const ch=t("Chapitre","Chapter","Capítulo");
  const chapitres=[
    t("Le silence des oiseaux","The silence of the birds","El silencio de las aves"),
    t("La caravane de verre","The glass caravan","La caravana de cristal"),
    t("La moufle rouge","The red mitten","La manopla roja"),
    t("Le dernier bac","The last ferry","La última barca"),
    t("Le pacte des Neuf","The pact of the Nine","El pacto de los Nueve"),
    t("Le royaume effacé","The erased kingdom","El reino borrado"),
    t("Le chant du cristal","The song of crystal","El canto del cristal"),
    t("La nuit d’Aubin","Aubin’s night","La noche de Aubin"),
    t("Les portes d’en bas","The gates below","Las puertas de abajo"),
    t("Le retour des oiseaux","The return of the birds","El regreso de las aves")];
  const lanterne=t("Lanterne d’Aubin","Aubin’s lantern","Farol de Aubin");
  const pouvoir=t("Révèle les empreintes des bêtes à moins de 28 m, même dans les fourrés.","Reveals animal tracks within 28 m, even in the brush.","Revela los rastros de animales a 28 m, incluso entre los arbustos.");
  const est=t("Camp de l’Est","East camp","Campamento del este");
  const rdv=t("Rejoins Marcel à la fontaine","Meet Marcel by the fountain","Busca a Marcel junto a la fuente");
  const pres=t("Approche du comptoir","Walk up to the counter","Acércate al mostrador");
  const pas=t("Empreintes","Tracks","Huellas");
  const tour=t("Vieille tour","Old tower","Torre vieja");
  const feu=t("Rallumer le brasier","Light the beacon","Enciende la hoguera");
  const rives=t("Pont de l’est","East bridge","Puente del este");
  const garde=t("Poste de garde","Guard post","Puesto de guardia");
  const piste=t("Piste de la meute","Pack trail","Rastro de la manada");
  const sceau=t("Sceau du guet","Watch seal","Sello de la guardia");
  const clef=t("Lune, pic, étoile","Moon, peak, star","Luna, pico, estrella");
  const prochain=t("À venir","Coming soon","Próximamente");
  const expedition=t("Route des crêtes","Ridge path","Senda de las cumbres");
  const retour=t("Route des berges","River path","Senda del río");
  const aVoir=t("Observer","Examine","Observar");
  const aParler=t("Parler","Talk","Hablar");
  const point=(x,z,nom,rayon=5)=>({x,z,nom,rayon});
  const maison=(id,nom)=>({...LIEUX[id].porte,maison:id,nom});
  const ancien=()=>({x:marcel.position.x,z:marcel.position.z,nom:"Marcel",marcel:true});
  const dialogue=(lieu,but,qui,texte,action=aVoir,options={})=>({lieu,but,qui,texte,action,...options});
  const choix=(reponses,bonne,indice)=>({reponses,bonne,indice});
  const bataille=(lieu,but,nombre)=>({lieu,but,nombre});
  const quetesI=[
    {nom:t("La dernière route","The last road","El último camino"),or:MISSION_PRIME,xp:0,etapes:[]},
    {nom:t("Une place vide","An empty seat","Un sitio vacío"),or:50,xp:35,etapes:[
      dialogue(ancien,rdv,"Marcel",
        t("Aubin et moi, on se retrouvait ici à l’aube. Depuis sa disparition, je viens seul. Va voir sous l’auvent de sa cabane, à l’entrée de la grotte. Il dessinait tout.","Aubin and I used to meet here at dawn. Since he vanished, I’ve come alone. Try his shelter by the cave. He drew everything.","Aubin y yo nos veíamos aquí al amanecer. Desde que desapareció, vengo solo. Busca en su refugio junto a la cueva. Lo dibujaba todo."),aParler),
      dialogue(point(85,-56,t("Refuge d’Aubin","Aubin’s shelter","Refugio de Aubin")),t("Cherche le carnet près de la grotte","Find the notebook by the cave","Busca el cuaderno junto a la cueva"),"Aubin",
        t("Dernière page du carnet. « Quand les oiseaux se taisent, regarde au sol. Des plumes grises indiquent la route. Le premier arbre se trouve à la sortie ouest. »","The last page reads, “When the birds go quiet, look down. Grey feathers mark the way. The first tree is by the west exit.”","La última página dice «Cuando las aves callen, mira al suelo. Las plumas grises marcan la ruta. El primer árbol está en la salida oeste»."),t("Lire le carnet","Read notebook","Leer el cuaderno"))]},
    {nom:t("Le sentier muet","The silent path","El sendero mudo"),or:65,xp:55,etapes:[
      dialogue(point(-35,24,t("Plumes grises","Grey feathers","Plumas grises")),t("Inspecte la sortie ouest","Inspect the west exit","Inspecciona la salida oeste"),pas,
        t("Une plume est restée collée à la résine. L’écorce porte trois entailles. Un fil de laine pend vers le pont de l’ouest.","A feather is stuck in resin. Three cuts mark the bark. A wool thread points to the west bridge.","Una pluma se ha pegado a la resina. Hay tres cortes en la corteza. Un hilo de lana señala el puente oeste.")),
      dialogue(point(-58,PONTS[0].z,t("Pont de l’ouest","West bridge","Puente del oeste")),t("Compare les traces sur le pont","Compare the tracks on the bridge","Compara las huellas en el puente"),pas,
        t("Le carnet montre une patte fendue entre deux griffes. Dans la boue, trois traces se croisent. Laquelle suivre ?","The sketch shows a paw split between two claws. Three trails cross in the mud. Which one is it?","El dibujo muestra una pata partida entre dos garras. Hay tres rastros en el barro. ¿Cuál sigues?"),aVoir,
        choix([t("Un sabot","A hoof","Una pezuña"),t("Deux griffes écartées","Two splayed claws","Dos garras separadas"),t("Une botte","A boot","Una bota")],1,t("Cherche la marque de la patte blessée.","Look for the injured paw.","Busca la marca de la pata herida.")))]},
    {nom:t("La fumée du guet","Signal smoke","El humo de la guardia"),or:75,xp:65,etapes:[
      dialogue(point(97,20,t("Pic du Guet","Watch Peak","Pico de la Guardia"),5),t("Rallume le brasier au Pic du Guet","Light the beacon on Watch Peak","Enciende la hoguera del pico"),feu,
        t("La piste s’arrête au brasier. Trois symboles sur la pierre indiquent comment ouvrir le coffre des guetteurs. Mémorise leur ordre.","The trail ends at the beacon. Three symbols on a stone show how to open the watchers’ chest. Remember their order.","El rastro acaba en la hoguera. Tres símbolos en la piedra abren el cofre de los vigías. Recuerda el orden.")+" "+clef+".",feu),
      dialogue(point(97,20,t("Pic du Guet","Watch Peak","Pico de la Guardia"),5),t("Identifie le camp silencieux","Identify the silent camp","Identifica el campamento silencioso"),garde,
        t("Au nord, une colonne bleue. Au sud, un feu rouge. À l’ouest, deux étincelles. Les quatre camps devaient répondre. Lequel manque ?","Blue smoke in the north. A red fire in the south. Two sparks in the west. All four camps should have replied. Which is missing?","Humo azul al norte. Fuego rojo al sur. Dos chispas al oeste. Debían responder cuatro campamentos. ¿Cuál falta?"),aVoir,
        choix([t("Nord","North","Norte"),t("Ouest","West","Oeste"),t("Est","East","Este")],2,t("Trois signaux sont visibles. Cherche le point cardinal absent.","Three signals are visible. Find the missing direction.","Hay tres señales. Busca la dirección que falta.")))]},
    {nom:t("La ronde perdue","The lost patrol","La patrulla perdida"),or:110,xp:105,etapes:[
      dialogue(point(543,-39,est,6),t("Retrouve les patrouilleurs à l’est","Find the eastern patrol","Busca la patrulla del este"),t("Éclaireuse","Scout","Exploradora"),
        t("Il respire encore. Les hauteurs grouillent de loups. Par les berges, on devra rétablir les deux relais du pont. Choisis notre chemin de retour.","He’s still breathing. The ridge is crawling with wolves. On the river path we’d need to repair both bridge signals. Lead the way.","Aún respira. Las cumbres están llenas de lobos. Por el río hay que reparar las dos señales del puente. Elige la ruta."),aParler,{routes:[expedition,retour]}),
      c=>c.voie===1?bataille(point(300,-20,expedition,26),t("Dégage la crête des loups","Clear the ridge of wolves","Elimina a los lobos de la cumbre"),3):
        dialogue(point(72,PONTS[2].z+11,rives,6),t("Répare le relais sud du pont est","Fix the east bridge’s south signal","Repara la señal sur del puente este"),rives,t("Le câble est tendu. Le second relais doit être aligné depuis la rive nord.","The cable is taut. Align the second signal on the north bank.","El cable está tenso. Alinea la otra señal desde la orilla norte.")),
      c=>c.voie===1?dialogue(point(97,20,expedition,5),t("Signale la voie libre au sommet","Signal the all-clear at the summit","Da la señal en la cima"),garde,t("Les brancardiers ont vu ton feu. La colonne te suit jusqu’au village.","The stretcher bearers saw the fire. They’re following you home.","Los camilleros han visto el fuego. Te siguen hasta la aldea.")):
        dialogue(point(72,PONTS[2].z-11,rives,6),t("Aligne le relais nord du pont est","Align the east bridge’s north signal","Alinea la señal norte del puente este"),rives,t("Une barque répond. Les blessés sont en route pour le village.","A boat answers. The wounded are on their way home.","Una barca responde. Los heridos van camino de la aldea.")),
      dialogue(point(28,0,garde),t("Accueille les blessés à l’est du village","Meet the wounded east of the village","Recibe a los heridos al este de la aldea"),garde,
        t("Un pisteur serre une poignée de plumes noires. Ses mains sont glacées. Liora connaît peut-être un remède.","A tracker clutches black feathers. His hands are freezing. Liora may know a cure.","Un rastreador aprieta plumas negras. Tiene las manos heladas. Quizá Liora sepa cómo curarlo."))]},
    {nom:t("Le remède de Liora","Liora’s remedy","El remedio de Liora"),or:90,xp:75,etapes:[
      dialogue(maison("herboriste","Liora"),t("Consulte Liora à la boutique de potions","Consult Liora at the potion shop","Consulta a Liora en la tienda de pociones"),"Liora",
        t("Le mal vient du lac. Cherche sur sa rive est une feuille qui repousse l’eau. La rosée doit rouler dessus, comme sur une plume.","The sickness comes from the lake. On its east bank, find a leaf that repels water. Dew should roll off it like a feather.","El mal viene del lago. Busca en la orilla este una hoja que repela el agua. El rocío debe resbalar como en una pluma."),aParler),
      dialogue(point(-55,-35,t("Rive du lac","Lakeshore","Orilla del lago"),6),t("Trouve la feuille qui repousse l’eau","Find the water-repellent leaf","Encuentra la hoja que repele el agua"),"Liora",
        t("Trois plantes poussent au bord de l’eau. Verse une goutte sur chacune et choisis celle du remède.","Three plants grow near the water. Drip water on each and choose the cure.","Tres plantas crecen en la orilla. Vierte una gota sobre cada una y elige el remedio."),aVoir,
        choix([t("La goutte glisse","The drop rolls off","La gota resbala"),t("La feuille absorbe l’eau","The leaf absorbs water","La hoja absorbe el agua"),t("La tige noircit","The stem turns black","El tallo se oscurece")],0,t("La feuille doit rester sèche.","The leaf must stay dry.","La hoja debe quedar seca."))),
      dialogue(maison("herboriste","Liora"),t("Prépare le remède avec Liora","Brew the remedy with Liora","Prepara la cura con Liora"),"Liora",
        t("Écrase les nervures, ajoute deux gouttes d’eau de lune. Vite, va le faire boire au blessé.","Crush the veins and add two drops of moonwater. Hurry, get this to the wounded man.","Machaca las nervaduras y añade dos gotas de agua lunar. Rápido, lleva esto al herido."),aParler),
      dialogue(point(28,0,garde),t("Soigne le pisteur au poste de garde","Treat the tracker at the guard post","Cura al rastreador en el puesto"),t("Pisteur","Tracker","Rastreador"),
        t("Le froid se dissipe… J’ai caché la lanterne d’Aubin dans la vieille tour en ruine. Le sceau du guet l’a gardée pour toi.","The cold is fading… I hid Aubin’s lantern in the ruined tower. The watch seal kept it safe.","El frío desaparece… Escondí el farol de Aubin en la torre en ruinas. El sello de la guardia lo protegió."),t("Donner le remède","Give remedy","Dar la cura"))]},
    {nom:t("Sous la vieille tour","Under the old tower","Bajo la torre vieja"),or:100,xp:85,etapes:[
      dialogue(point(-74,-98.5,tour,4),t("Ouvre le sceau des ruines","Open the seal in the ruins","Abre el sello de las ruinas"),sceau,
        t("Le coffre des guetteurs attend le signal du brasier. Appuie sur les trois symboles dans l’ordre.","The watchers’ chest awaits the beacon signal. Press the three symbols in order.","El cofre espera la señal de la hoguera. Pulsa los tres símbolos en orden."),aVoir,{code:[2,0,1]}),
      dialogue(point(-67,-111,tour,4),t("Prends la lanterne près du coffre","Take the lantern by the chest","Toma el farol junto al cofre"),"Aubin",
        t("À l’intérieur, une mèche froide et un billet. « Marcel, si tu trouves ceci, ferme les accès au village. La meute sait où nous dormons. »","Inside are a cold wick and a note. “Marcel, if you find this, seal the village approaches. The pack knows where we sleep.”","Dentro hay una mecha fría y una nota. «Marcel, si lees esto, cierra las entradas de la aldea. La manada sabe dónde dormimos»."),
        t("Prendre la lanterne","Take lantern","Tomar el farol"))]},
    {nom:t("Une nuit de garde","A night on watch","Una noche de guardia"),or:130,xp:115,etapes:[
      dialogue(maison("forge","Brunhild"),t("Préviens Brunhild à la forge","Warn Brunhild at the forge","Avisa a Brunhild en la forja"),"Brunhild",
        t("Prends ces pieux. Barricade les routes de l’ouest et du sud. Au nord, tu seras notre dernière défense.","Take these stakes. Barricade the west and south roads. In the north, you’re our last defence.","Toma estas estacas. Cierra los caminos oeste y sur. Al norte, tú serás nuestra última defensa."),aParler),
      dialogue(point(-30,20,t("Ouest","West","Oeste")),t("Barricade la route ouest","Block the west road","Cierra el camino oeste"),"Brunhild",t("Cale les pieux entre les racines. Un hurlement traverse la rivière.","Wedge the stakes between the roots. A howl crosses the river.","Encaja las estacas entre las raíces. Se oye un aullido al otro lado del río."),t("Barricader","Barricade","Bloquear")),
      dialogue(point(0,32,t("Sud","South","Sur")),t("Barricade la route sud","Block the south road","Cierra el camino sur"),"Brunhild",t("La dernière traverse est en place. Les gardes du nord donnent l’alerte !","The crossbeam is in. The northern guards sound the alarm!","El último travesaño está listo. ¡Los guardias del norte dan la alarma!"),t("Barricader","Barricade","Bloquear")),
      bataille(point(2,-40,t("Route du nord","North road","Camino norte"),18),t("Repousse la meute au nord","Repel the pack in the north","Rechaza la manada al norte"),4)]},
    {nom:t("L’appât","The bait","El cebo"),or:140,xp:130,etapes:[
      dialogue(point(-4,-76,piste),t("Remonte la piste vers l’arène","Follow the trail to the arena","Sigue el rastro hasta la arena"),pas,
        t("Deux griffes écartées. Le même loup qu’au pont. Le vent souffle vers le nord. Où déposer le leurre pour éloigner la meute du village ?","Two splayed claws. The wolf from the bridge. The wind blows north. Where should the bait go to draw them away from the village?","Dos garras separadas. El lobo del puente. El viento sopla hacia el norte. ¿Dónde dejas el cebo para alejarlos de la aldea?"),aVoir,
        choix([t("À la fontaine","By the fountain","En la fuente"),t("Près de l’arène, au nord","By the arena, north","Al norte, junto a la arena")],1,t("Suis le vent, loin des maisons.","Follow the wind away from the houses.","Sigue el viento, lejos de las casas."))),
      dialogue(point(0,-95,piste),t("Dépose le leurre devant l’arène","Set the bait by the arena","Deja el cebo junto a la arena"),piste,
        t("La mèche de la lanterne se met à vibrer. Trois loups s’avancent dans la clairière.","The lantern wick starts to tremble. Three wolves step into the clearing.","La mecha del farol tiembla. Tres lobos entran en el claro."),t("Poser le leurre","Place bait","Colocar el cebo")),
      bataille(point(0,-104,piste,19),t("Élimine les gardiens de la meute","Defeat the pack guards","Derrota a los guardianes de la manada"),3)]},
    {nom:t("Les yeux du premier loup","Eyes of the first wolf","Los ojos del primer lobo"),or:200,xp:0,etapes:[
      dialogue(ancien,t("Porte la plaque du Loup alpha à Marcel","Bring the Alpha Wolf’s tag to Marcel","Lleva la placa del lobo alfa a Marcel"),"Marcel",
        t("Ce cuivre vient d’une caravane de verriers. Regarde les cent lampes dessinées au dos… et cette dernière, gravée à la main. Garde la lanterne d’Aubin. Elle t’aidera à voir les bêtes, comme lui autrefois.","That copper is from a glassmakers’ caravan. See the hundred lamps on the back… and the last one, carved by hand. Keep Aubin’s lantern. It’ll help you spot the beasts as it did for him.","Ese cobre viene de una caravana de vidrieros. Mira las cien lámparas del reverso… y la última, grabada a mano. Quédate con el farol de Aubin. Te ayudará a ver las bestias igual que a él."),aParler)]}
  ];
  // Les anciennes parties ont déjà reçu la prime lorsqu’Aldric a effacé s.mission.
  // Une partie neuve ne commence qu’à la fin de l’arrivée du Passeur.
  const termine=()=>s.chapitre>0||test&&battus.has(0);
  function etat(){
    const c=s.campagne;
    if(c&&Number.isInteger(c.q)&&c.q>=1&&c.q<=10&&Number.isInteger(c.i)&&c.i>=0&&
       (c.q===10?c.i===0:c.i<quetesI[c.q].etapes.length))return c;
    return {q:s.mission||!s.arrive&&!test?0:1,i:0,n:0,voie:0};
  }
  function objectif(c){
    if(c.q===10)return {but:t("Chapitre terminé","Chapter complete","Capítulo completado")};
    if(c.q===0){
      const n=s.mission?.n||0;
      return n<MISSION_BUT?{but:t("Chasse trois bêtes","Hunt three beasts","Caza tres bestias")+" · "+n+"/"+MISSION_BUT}:
        {lieu:maison("quetes","Aldric"),but:t("Rapporte ta chasse à Aldric","Return to Aldric","Regresa con Aldric")};
    }
    if(c.q===9&&!termine())return {but:s.niv<10?t("Atteins le niveau 10","Reach level 10","Alcanza el nivel 10")+" · "+s.niv+"/10":
      t("Bats le Loup alpha dans l’arène","Defeat the Alpha Wolf in the arena","Vence al lobo alfa en la arena"),boss:true};
    const e=quetesI[c.q].etapes[c.i];
    return typeof e==="function"?e(c):e;
  }
  function cible(o){
    const p=typeof o.lieu==="function"?o.lieu():o.lieu;
    if(!p)return null;
    if(o.nombre){
      const m=monstres.find(m=>m.patrouille===etat().q);
      if(m)return {x:m.x,z:m.z,nom:pas};
    }
    return p;
  }
  function guide(){
    if(s.guidage!==SUIVI||chroniques.dedans)return;
    const p=cible(objectif(etat()));
    if(p)return {...p,id:SUIVI,type:0};
  }
  function detail(c,o){
    if(o.lieu?.maison&&dedans===o.lieu.maison&&!presComptoir())return pres+" · "+o.lieu.nom;
    return o.but+(o.nombre?" · "+(c.n||0)+"/"+o.nombre:"");
  }
  function aldric(){
    if(s.campagne?.q)return;
    s.campagne={q:1,i:0,n:0,voie:0};
    if(s.guidage==null)s.guidage=SUIVI;
  }
  function avancer(c,voie){
    const q=quetesI[c.q];
    c.i++;c.n=0;
    if(voie)c.voie=voie;
    const fini=c.i===q.etapes.length;
    if(fini){
      c.q++;c.i=0;
      s.argent+=q.or;
      if(q.xp)gagnerXp(q.xp);
      if(c.q===10&&s.guidage===SUIVI)s.guidage=null;
      son("niveau",.28);
    }else son("vente",.2);
    s.campagne=c;
    sauver();hud();
    if(c.q===10){ouvrirJournal();return}
    const o=objectif(c);
    dire((fini?"✓ "+q.nom+" · +"+argent(q.or)+(q.xp?" · +"+q.xp+" XP":"")+"\n":"")+detail(c,o),4);
  }
  /* Les meutes ne sont présentes que pendant leur étape, dans la forêt.
     Après un retour au village ou un rechargement, seules les bêtes restantes reviennent. */
  function meute(c,o){
    const p=o.lieu,d=Math.hypot(J.x-p.x,J.z-p.z);
    const loups=monstres.filter(m=>m.patrouille===c.q);
    for(const m of loups)if(Math.hypot(m.x-p.x,m.z-p.z)>55||d>65)retirer(m);
    if(d>p.rayon||loups.length)return;
    const reste=o.nombre-(c.n||0);
    for(let i=0;i<Math.min(reste,2);i++){
      const x=p.x+(i?4:-4),z=p.z-10;
      const m=ajouter("loup",x,z);
      m.g.position.y=m.y=sol(x,z);m.patrouille=c.q;m.colere=true;
      crier(m);
    }
  }
  function victoire(m){
    if(!m.patrouille||chroniques.dedans)return;
    const c=etat(),o=objectif(c);
    if(!o.nombre||m.patrouille!==c.q)return;
    c.n=(c.n||0)+1;
    if(c.n>=o.nombre)avancer(c);
    else{s.campagne=c;dire(detail(c,o),2)}
  }
  // Un seul repère 3D réutilisé. Il n’occupe aucune des balises personnelles.
  const borne=new THREE.Group(),or=lueurMat(0xffcb58);
  const diamant=new THREE.Mesh(new THREE.OctahedronGeometry(.2),or);
  diamant.scale.set(1,1.8,1);borne.add(diamant);
  const nimbe=halo(0xffbe41,1.3,true);borne.add(nimbe);
  const cercleSol=new THREE.Mesh(new THREE.RingGeometry(.72,.79,32),new THREE.MeshBasicMaterial({color:0xffda73,side:THREE.DoubleSide}));
  cercleSol.rotation.x=-Math.PI/2;borne.add(cercleSol);
  borne.visible=false;scene.add(borne);
  const palissades=[[ -30,20,.58 ],[0,32,0]].map(([x,z,a])=>{
    const g=new THREE.Group(),bois=mat(0x926138);
    for(let i=-3;i<=3;i++){
      const y=sol(x+i*.55*Math.cos(a),z-i*.55*Math.sin(a))-sol(x,z);
      piece(g,gCyl,bois,.15,1.12,.15,i*.55,.51+y,0);
      piece(g,gCone,bois,.15,.3,.15,i*.55,1.21+y,0);
    }
    piece(g,gBoite,bois,3.8,.26,.18,0,.7,-.12);
    g.position.set(x,sol(x,z),z);g.rotation.y=a;g.visible=false;scene.add(g);return g;
  });
  // Les accessoires sont construits une seule fois, sans créer de collision sur les chemins.
  const indices=new Map();
  function indice(nom,construire){
    const g=new THREE.Group();
    construire(g);g.visible=false;scene.add(g);indices.set(nom,g);
  }
  const bois=mat(0x865337),fer=mat(0x465059),cuivre=mat(0xd79842);
  indice("1.1",g=>{
    for(const x of [-1.25,1.25]){
      piece(g,gCyl,bois,.08,2.4,.08,x,1,0);
      piece(g,gBoite,bois,.12,1,.12,x*.77,1.76,0).rotation.z=Math.sign(x)*-.68;
    }
    piece(g,gBoite,bois,3,.18,2,0,2.18,0).rotation.x=.18;
    piece(g,gBoite,bois,1.1,.58,.67,0,.26,0);
    piece(g,gBoite,fer,.62,.06,.47,0,.58,0);
    for(const i of [-1,1])piece(g,gBoite,0xffe6ba,.28,.05,.43,i*.145,.64,0).rotation.z=i*.13;
  });
  indice("2.0",g=>{
    for(let i=0;i<5;i++){
      const a=i*1.9;
      piece(g,gBoule,0xe3e1cf,.058,.027,.24,Math.sin(a)*.37,.04,Math.cos(a)*.37).rotation.y=a;
    }
  });
  indice("3.0",g=>{
    piece(g,gCyl,fer,.22,.77,.22,0,.32,0);
    piece(g,gCyl,cuivre,.48,.18,.48,0,.75,0);
    for(let i=-1;i<=1;i++)piece(g,gBoite,bois,.13,.14,.76,.1*i,.89,0).rotation.y=i*1.15;
    const flamme=new THREE.Group();g.add(flamme);g.userData.flamme=flamme;
    piece(flamme,gCone,or,.27,.68,.27,0,1.16,0);
    const l=halo(0xff9f28,2.3,true);l.position.y=1.2;flamme.add(l);
  });
  indice("5.1",g=>{
    for(let i=0;i<7;i++){
      const a=Math.PI*2*i/7;
      piece(g,gBoule,0x6bb78a,.09,.04,.32,.2*Math.sin(a),.19,.2*Math.cos(a)).rotation.set(-.58,a,0,"YXZ");
    }
    piece(g,gBoule,0xe5f9ea,.14,.15,.14,0,.38,0);
  });
  indice("6.0",g=>{
    piece(g,gCyl,fer,.48,.85,.48,0,.39,0);
    for(let i=0;i<3;i++)piece(g,gBoite,cuivre,.52,.21,.25,0,.9,0).rotation.y=i*2.094;
    piece(g,gBoule,or,.11,.11,.11,0,1,0);
  });
  indice("6.1",g=>{
    piece(g,gCyl,fer,.3,.22,.3,0,.08,0);
    piece(g,gCyl,or,.22,.41,.22,0,.4,0);
    piece(g,gCone,cuivre,.34,.33,.34,0,.76,0);
    for(const x of [-.18,.18])for(const z of [-.18,.18])piece(g,gCyl,fer,.025,.5,.025,x,.4,z);
  });
  let visible=null;
  const traces=[];
  function marquerPistes(actif){
    let n=0;
    if(actif){
      for(const m of monstres){
        if(m.boss||m.special||m.t.vole||Math.hypot(J.x-m.x,J.z-m.z)>28)continue;
        if(!traces[n]){
          if(!traces.length){
            const toile=document.createElement("canvas");toile.width=toile.height=64;
            const g=toile.getContext("2d");g.fillStyle="#ffe19c";g.strokeStyle="#452e14";g.lineWidth=3;
            for(const [x,y,r] of [[32,43,15],[10,27,6],[24,14,7],[41,14,7],[54,27,6]]){
              g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke();
            }
            const empreinte=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(toile),sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true});
            traces.push(new THREE.Sprite(empreinte));
          }else traces.push(traces[0].clone());
          traces[n].scale.setScalar(.032);traces[n].renderOrder=12;scene.add(traces[n]);
        }
        const tr=traces[n++];tr.visible=true;tr.position.set(m.x,m.y+.18,m.z);
        if(n===12)break;
      }
    }
    while(n<traces.length)traces[n++].visible=false;
  }
  function maj(){
    const c=etat(),o=objectif(c);
    const libre=!chroniques.dedans&&!dedans&&!passage&&!auMenu&&!intro;
    if(libre&&o.nombre)meute(c,o);
    marquerPistes(libre&&c.q===10&&!c.eteinte);
    palissades.forEach((g,i)=>g.visible=libre&&c.q===7&&c.i>i+1);
    const p=libre&&o.texte&&cible(o);
    const d=p?Math.hypot(J.x-p.x,J.z-p.z):Infinity;
    const obj=d<64&&indices.get(c.q+"."+(c.q===3?0:c.i));
    if(visible!==obj){
      if(visible)visible.visible=false;
      visible=obj;
      if(obj){obj.visible=true;obj.position.set(p.x,sol(p.x,p.z),p.z)}
    }
    if(obj&&obj.userData.flamme)obj.userData.flamme.visible=c.i===1;
    borne.visible=d<10||s.guidage===SUIVI&&d<80;
    if(!borne.visible)return;
    const temps=performance.now()*.002;
    borne.position.set(p.x,sol(p.x,p.z)+.09,p.z);
    cercleSol.visible=!p.marcel&&!p.maison;
    diamant.position.y=nimbe.position.y=(p.marcel||p.maison?2.45:1.55)+Math.sin(temps)*.15;
    diamant.rotation.y=temps;
  }
  function aPortee(o){
    if(!o.texte||auMenu||intro||passage||chroniques.dedans||J.vie<=0||cimetiere.actif)return false;
    const p=cible(o);
    if(p.maison)return dedans===p.maison&&presComptoir();
    return !dedans&&(p.marcel?presMarcel():Math.hypot(p.x-J.x,p.z-J.z)<p.rayon);
  }
  function proximite(){
    if(dedans||enPause)return;
    const o=objectif(etat());
    if(aPortee(o))return {texte:"◇ "+o.action+(o.action===aParler?" · "+o.qui:"")};
  }
  function comptoir(){
    if(dedans)hud();
    const b=$("bRecit"),o=dedans&&objectif(etat());
    b.hidden=!(o&&!enPause&&aPortee(o));
    if(!b.hidden)b.textContent="◇ "+o.qui+(MOBILE?"":" ("+R.touches.marchand[1]+")");
  }
  let sequence=[];
  const btn=(v,texte,cls="")=>bouton("camp:"+v,texte,false,cls);
  const quitter=()=>bouton("fermer",t("Retour au jeu","Back to game","Volver al juego"),false,"cpRetour");
  const continuer=t("Continuer","Continue","Continuar");
  const symboles=[t("▲ Pic","▲ Peak","▲ Pico"),t("✦ Étoile","✦ Star","✦ Estrella"),t("☾ Lune","☾ Moon","☾ Luna")];
  const conseil=t("Relis la note du guet dans ton journal.","Read the watch note in your journal.","Lee la nota de la guardia en tu diario.");
  function interaction(c,o,erreur=""){
    const reponses=o.routes||o.reponses||(o.code?symboles:[continuer]);
    const options=reponses.map((v,k)=>btn("rep:"+c.q+":"+c.i+":"+k,v,reponses.length===1?"go":"")).join("");
    const runes=o.code?'<div class="cpRunes">'+o.code.map((_,i)=>symboles[sequence[i]]||"◇").join("　")+'</div>':"";
    ouvrir('<div class="cpEntete"><span>◇ '+quetesI[c.q].nom+'</span>'+quitter()+'</div><div class="cpTexte"><h2>'+o.qui+'</h2><p>'+o.texte+'</p>'+runes+
      (erreur?'<p role="status">'+erreur+'</p>':"")+'<div class="cpChoix">'+options+'</div></div>');
    contenu.className="recitCamp";
  }
  function agir(){
    const c=etat(),o=objectif(c);
    if(enPause||!aPortee(o))return false;
    sequence=[];interaction(c,o);return true;
  }
  function repondre(q,i,k){
    const c=etat(),o=objectif(c);
    if(!enPause||contenu.className!=="recitCamp"||q!==c.q||i!==c.i||!aPortee(o))return;
    if(o.reponses&&k!==o.bonne){interaction(c,o,o.indice);return}
    if(o.code){
      if(o.code[sequence.length]!==k){sequence=[];interaction(c,o,conseil);return}
      sequence.push(k);son("vente",.2);
      if(sequence.length<o.code.length){interaction(c,o);return}
    }
    avancer(c,o.routes?k+1:0);
    if(c.q!==10)fermer();
  }
  const touchePrise=()=>Object.values(R.touches).some(t=>t[0]==="KeyL");
  const raccourci=()=>MOBILE||touchePrise()?"":" (L)";
  const livre='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M6 8l2 1m-2 3 2 1m8-3 2-1"/></svg>';
  const boutonJournal=()=>btn("ouvrir",journal+raccourci());
  let dernierHud="";
  function hud(){
    const b=$("bCampagne");
    b.hidden=!!(auMenu||intro||!s.arrive&&!s.mission&&!test);
    if(b.hidden)return;
    const c=etat(),o=objectif(c);
    const nom=c.q===10?chapitres[0]:quetesI[c.q].nom;
    const texte=detail(c,o),suivi=s.guidage===SUIVI?"◆ ":"";
    const cle=nom+texte+suivi+raccourci();
    if(cle===dernierHud)return;
    dernierHud=cle;
    b.innerHTML=livre+'<span><small>'+journal+raccourci()+'</small><b>'+suivi+nom+'</b><span>'+texte+'</span></span>';
    b.setAttribute("aria-label",journal+raccourci()+" · "+nom+" · "+texte);
  }
  const badgeFini=t("Terminée","Completed","Completada");
  const guideOn=t("Suivre la quête","Track quest","Seguir misión");
  const guideOff=t("Arrêter le suivi","Stop tracking","Dejar de seguir");
  const fin=t("Chapitre terminé","Chapter complete","Capítulo completado");
  const puce=(n,max)=>n<max?"✓":n===max?"◆":"◇";
  const ornement='<svg class="cpBois" aria-hidden="true" viewBox="0 0 480 120" preserveAspectRatio="xMaxYMid slice">'+
    '<defs><radialGradient id="luneCamp"><stop stop-color="#fff5c3" stop-opacity=".8"/><stop offset="1" stop-color="#edce88" stop-opacity="0"/></radialGradient></defs>'+
    '<circle cx="338" cy="50" r="92" fill="url(#luneCamp)"/><circle cx="338" cy="50" r="30" fill="#ffefbc"/>'+
    '<path fill="#f3cd77" d="M178 51l108-43-101 45-9 2zM269 25l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM405 15h2v2h-2zM123 28h3v3h-3z"/>'+
    '<path fill="#395961" d="M0 94L155 43L190 66L243 31L299 79L329 63L358 83L421 31L480 69V120H0Z"/>'+
    '<path fill="#8cafaa" d="M203 58L243 31L281 64L250 45L253 54L235 43ZM377 67L421 31L456 54L425 43L419 48L413 45Z"/>'+
    '<path fill="#142e34" d="M0 66L164 90L268 58L334 86L437 45L480 55V120H0Z"/>'+
    Array.from({length:34},(_,i)=>{
      const x=i*15,h=22+(i*29%36)+Math.max(0,Math.abs(325-x)-72)*.32;
      return '<path transform="translate('+x+' 120) scale('+(h/100)+')" fill="'+(i%2?"#0b2022":"#0b181b")+'" d="M0-100L-13-64L-6-68L-21-38L-12-43L-32 0H32L12-43L21-38L6-68L13-64Z"/>';
    }).join("")+'</svg>';
  function commandes(c,o){
    let h="";
    if(c.q===10)return btn("lampe",c.eteinte?t("Allumer","Light","Encender"):t("Éteindre","Extinguish","Apagar"),"go");
    if(o.boss&&!test&&chefAttendu()&&!dedans&&!chroniques.dedans)h+=boutonArene();
    if(aPortee(o))h+=btn("action",o.action,"go");
    const p=cible(o);
    if(p){
      const suivi=s.guidage===SUIVI;
      h+=btn("suivi",suivi?guideOff:guideOn,suivi||h?"":"go");
      if(!dedans&&!chroniques.dedans)h+=btn("carte",t("Carte","Map","Mapa")+" · "+distanceCarte(p)+" m");
    }
    return h;
  }
  function fiche(c,n){
    const q=quetesI[n],fini=n<c.q,courante=n===c.q;
    const titreQ='<span class="cpNo">'+puce(n,c.q)+'</span><span>'+q.nom+'</span>';
    if(!courante&&!fini)return '<div class="cpEtape cpFermee">'+titreQ+'</div>';
    const r=argent(q.or)+(q.xp?" · "+q.xp+" XP":"");
    if(fini){
      const recit=n===0?[t("Chasse trois bêtes et retourne voir Aldric.","Hunt three beasts and return to Aldric.","Caza tres bestias y regresa con Aldric.")]:
        q.etapes.map(e=>(typeof e==="function"?e(c):e).but);
      if(n===9)recit.unshift(t("Vaincs le Loup alpha","Defeat the Alpha Wolf","Derrota al lobo alfa"));
      return '<details><summary class="cpEtape cpFaite">'+titreQ+'<small>'+badgeFini+' ⌄</small></summary><div class="cpMemo">'+
        recit.map(but=>'<div>✓ '+but+'</div>').join("")+'<strong>'+(n===3?clef+" · ":n===4?(c.voie===1?expedition:retour)+" · ":"")+r+'</strong></div></details>';
    }
    const o=objectif(c);
    let info="";
    if(o.boss)info=termine()?"":t("Au niveau 10, ouvre Pause pour défier le chef. Une victoire passée compte aussi.","At level 10, open Pause to face the boss. Previous wins count too.","En el nivel 10, abre Pausa para desafiar al jefe. Las victorias anteriores cuentan.");
    if(c.q===0)info=t("Après la chasse, entre dans la maison des quêtes et approche du comptoir d’Aldric.","After hunting, enter the quest house and walk up to Aldric’s counter.","Tras la caza, entra en la casa de misiones y acércate al mostrador de Aldric.");
    if(o.lieu?.maison&&c.q!==0)info=t("Entre dans la boutique et approche du comptoir.","Enter the shop and approach the counter.","Entra en la tienda y acércate al mostrador.");
    if(o.code)info=sceau+" · "+clef;
    if(c.q===4&&c.voie)info=c.voie===1?expedition:retour;
    if(c.q===9&&termine())info=t("La plaque de cuivre porte la marque d’une caravane.","The copper tag bears a caravan mark.","La placa de cobre lleva la marca de una caravana.");
    const etapes=q.etapes.length>1?t("Étape","Step","Paso")+" "+(c.i+1)+"/"+q.etapes.length+" · ":"";
    return '<div class="cpActuelle"><div class="cpEtape">'+titreQ+'</div><p>'+detail(c,o)+'</p>'+
      (info?'<small>'+info+'</small>':"")+'<div class="cpPrime">'+etapes+r+'</div><div class="cpChoix">'+commandes(c,o)+'</div></div>';
  }
  function ouvrirJournal(id=0){
    if(auMenu||intro||passage||cimetiere.actif||karhun.sequenceActive())return;
    const c=etat(),fini=c.q===10;
    const entete='<div class="cpEntete">'+ornement+'<div><span>'+livre+journal+'</span><h2>'+titre+'</h2></div>'+quitter()+'</div>';
    const nav=chapitres.map((nom,i)=>'<button type="button" class="cpChap" data-a="camp:ch:'+i+'" aria-pressed="'+(i===id)+'"><b>'+roman[i]+'</b><span>'+nom+'</span><small>'+(i?"◇":fini?"✓":"◆")+'</small></button>').join("");
    const encart='<div class="cpTitre"><span>'+ch+' '+roman[id]+'</span><span>'+(id?prochain:fini?fin:c.q+' / 10')+'</span></div><h3>'+chapitres[id]+'</h3>';
    const gain='<div class="cpGain"><div><strong>✧ '+lanterne+'</strong><small>'+pouvoir+'</small></div>'+(fini?commandes(c,objectif(c)):"")+'</div>';
    const corps=id?'<div class="cpFutur"><span>◇</span><strong>'+prochain+'</strong><p>'+t("Ce chapitre sera disponible lors d’une prochaine mise à jour.","This chapter will be available in a future update.","Este capítulo estará disponible en una próxima actualización.")+'</p>'+btn("ch:0",chapitres[0],"go")+'</div>':
      '<p class="cpIntro">'+(fini?t("Sur la plaque de cuivre, une cent unième lampe a été gravée à la main.","A hundred and first lamp was carved by hand on the copper tag.","Alguien grabó a mano el farol número 101 en la placa."):t("La nuit de la chute, les oiseaux se sont tus. Ce matin, le même silence a gagné la forêt.","The birds fell silent the night of the impact. This morning the forest is silent again.","La noche de la caída, las aves callaron. Esta mañana el bosque vuelve a estar en silencio."))+'</p>'+
      (fini?gain:"")+quetesI.map((_,n)=>fiche(c,n)).join("")+(fini?"":gain);
    ouvrir(entete+'<div class="cpPages"><div class="cpIndex"><div class="cpTitre"><span>'+t("Campagne","Campaign","Campaña")+'</span><span>'+(fini?1:0)+' / 10</span></div>'+nav+'</div><div class="cpLecture">'+encart+corps+'</div></div>');
    contenu.className="campagne";
    const p=contenu.querySelector(".cpLecture"),q=contenu.querySelector(".cpActuelle");
    if(q&&q.getBoundingClientRect().bottom>p.getBoundingClientRect().bottom)
      p.scrollTop=q.getBoundingClientRect().top-p.getBoundingClientRect().top-10;
    const index=contenu.querySelector(".cpIndex"),choisi=index.querySelector('[aria-pressed="true"]');
    index.scrollTop=choisi.offsetTop-index.offsetTop-index.clientHeight/2;
    index.scrollLeft=choisi.offsetLeft-index.offsetLeft-index.clientWidth/2;
  }
  function clic(v){
    const [act,a,b,k]=v.split(":");
    if(act==="ouvrir"){ouvrirJournal();return}
    if(act==="rep"){repondre(+a,+b,+k);return}
    if(contenu.className!=="campagne"||!enPause)return;
    const c=etat(),o=objectif(c),p=cible(o);
    if(act==="ch"&&chapitres[+a])ouvrirJournal(+a);
    if(act==="action"&&aPortee(o)){sequence=[];interaction(c,o)}
    if(act==="lampe"&&c.q===10){c.eteinte=!c.eteinte;sauver();ouvrirJournal()}
    if((act==="suivi"||act==="carte")&&p){
      s.guidage=act==="suivi"&&s.guidage===SUIVI?null:SUIVI;
      sauver();hud();
      if(act==="carte"){
        ouvrirCarte("monde");atlas.cx=(J.x+p.x)/2;atlas.cz=(J.z+p.z)/2;
        atlas.demi=Math.max(55,distanceCarte(p)*.64);rafraichirPlan();
      }else fermer();
    }
  }
  $("bCampagne").onclick=()=>{if(!enPause)ouvrirJournal()};
  $("bRecit").onclick=()=>agir();
  return {ouvrir:ouvrirJournal,clic,hud,guide,maj,agir,proximite,comptoir,victoire,aldric,boutonJournal,touchePrise,idSuivi:SUIVI};
})();
