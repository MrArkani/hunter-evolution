/* Les scènes de l'introduction, dans l'ordre de HISTOIRE. S : t (temps de la scène), fin (durée), k (réplique en cours, -1 avant),
   tl (temps depuis son début), d[] (début de chaque réplique), q (qui parle), voix (ouverture de la bouche 0..1),
   camera(x,y,zoom,nom), ecran(), bruit(nom,volume), une(nom) (vrai une seule fois), secousse, flash. */
const SCENES=(()=>{
"use strict";
const A=Anime,{doux,mel,borne,alea,TAU}=A;
/* un personnage : sa bouche bouge quand c'est lui qui parle */
const P=(S,n,o)=>A.perso(n,{...o,bouche:S.q===n&&o.id===undefined?S.voix:o.bouche||0});
/* gros plan sur la tête d'un personnage posé en x, à l'échelle e */
const gros=(S,x,e,nom,z=1.9,dx=0)=>S.camera(x+dx,260-350*e+44,z,nom);
const large=(S,nom,x=0,y=95,z=1)=>S.camera(x,y,z,nom);
const sur=(S,c)=>{const g=A.ctx();S.ecran();g.fillStyle=c;g.fillRect(-3000,-2000,6000,4000)};
const depuis=(S,i)=>S.t-S.d[i]; /* secondes depuis le début de la réplique i (négatif avant) */

function soir(S){
  const k=S.k,g=A.ctx();if(S.t>9&&S.une("nuit2"))S.bruit("nuit",.6);
  const X={gaspard:-330,marcel:-130,mireille:150,brunhild:340},e=.8;
  if(k<0)large(S,"ouv",0,mel(-330,60,doux(0,S.fin*.09,S.t)),.92);
  else if(k===0)large(S,"pano",0,mel(-60,75,doux(0,5,depuis(S,0))),.95);
  else if(k===1)gros(S,X.gaspard,e,"g1",1.45,60);
  else if(k===2)gros(S,X.marcel,e,"m1",1.9);
  else if(k===3)gros(S,X.mireille,e,"mi1",2.15);
  else if(k===4)gros(S,X.gaspard,e,"g2",1.6,30);
  else if(k===5)gros(S,X.mireille,e,"mi2",2.5);
  else if(S.tl<1.5)gros(S,X.brunhild,e,"b1",1.7,-20);
  else S.camera(40,mel(40,-260,doux(1.5,3,S.tl)),.8,"haut");
  A.village(true,false);
  const haut=k>=6,peur=k>=5;
  if(haut){const q=borne(depuis(S,6)/4);A.halo(330-q*120,-560+q*90,60+q*240,"rgba(255,220,150,.95)");A.rond("#fff",330-q*120,-560+q*90,5+q*16,5+q*16,0);A.ligne([[330-q*120,-560+q*90],[420-q*60,-640+q*60]],4+q*9,"rgba(255,230,170,.7)")}
  A.feu(20,292,.75);
  const rit=k===2,enVoie=S.t<2.4;
  P(S,"gaspard",{x:enVoie?mel(-820,X.gaspard,S.t/2.4):X.gaspard,e,marche:enVoie,tenir:{g:"lanterne"},
    pose:enVoie?"repos":haut?"surpris":k===1?"explique":k===4?"hausse":k===2?"hanches":"repos",
    emo:haut?"peur":k===1?"surpris":rit&&S.tl>2?"joie":peur?"surpris":"calme",regard:k===4?Math.sin(S.t*4):haut?.5:.6,tete:haut?-.22:0});
  P(S,"marcel",{x:X.marcel,e,pose:haut?"surpris":rit?(S.tl<1.6?"explique":"hanches"):"croises",emo:haut?"surpris":rit?(S.tl>1.6?"joie":"malin"):peur?"serieux":k===1?"surpris":"calme",regard:rit||k===1?-.7:haut?.3:.3,tete:haut?-.2:0,saut:rit&&S.tl>2?Math.abs(Math.sin(S.t*12))*5:0});
  P(S,"mireille",{x:X.mireille,e,pose:k===3?"chut":haut?"peur":k===5?"parle":"repos",emo:haut?"peur":k===3?"serieux":k===5?"serieux":"calme",regard:k===3||k===5?0:haut?.4:-.5,tete:haut?-.2:0});
  const saut=haut?Math.max(0,Math.sin(borne(S.tl/.55)*Math.PI))*130:0;
  P(S,"brunhild",{x:enVoie?mel(830,X.brunhild,S.t/2.4):X.brunhild,e,marche:enVoie,saut,pose:haut?"ciel":enVoie?"repos":"croises",emo:haut?"surpris":peur?"serieux":rit?"joie":"calme",regard:haut?.5:-.5,tete:haut?-.25:0,ecart:haut?18:0});
  S.ecran();
  if(k===3&&S.tl<1.1)A.cri("chut…",230,-170,90,S.tl,"#bfe0ff");
  if(k===5){g.save();g.globalAlpha=doux(0,1,S.tl)*.5;const d=g.createRadialGradient(0,0,120,0,0,700);d.addColorStop(0,"rgba(0,0,20,0)");d.addColorStop(1,"#000016");g.fillStyle=d;g.fillRect(-1500,-1000,3000,2000);g.restore()}
  if(haut&&S.tl<1.5){A.concentration(.9);A.cri("!!",260,-140,170,S.tl)}
}

function chute(S){
  const g=A.ctx(),impact=S.fin-5.2,d=S.t-impact;
  if(S.t>impact-5&&S.une("siffle"))S.bruit("chute",.9);
  if(d>=0&&S.une("boum"))S.bruit("impact",1.2);
  const vol=borne((S.t-.3)/(impact-.3)),q=vol*vol*.45+vol*.55,mx=mel(720,-330,q),my=mel(-760,20,q*q);
  const k=S.k;
  if(d>=0){large(S,"boum",mel(-200,-60,doux(0,3,d)),mel(20,60,doux(0,4,d)),mel(1.15,.85,doux(0,4,d)));S.secousse=Math.max(0,30-d*9);S.flash=Math.max(0,1-d/.9)}
  else if(k<0)S.camera(mx*.6,my*.55-40,.85,"ciel");
  else if(k===0)gros(S,-260,.8,"g",1.8);
  else if(S.tl<1.4)gros(S,-60,.8,"m",1.6);
  else S.camera(0,mel(20,-120,doux(1.4,3,S.tl)),.85,"sol");
  A.village(true,false);
  const couche=k>=1&&S.tl>.9,lueur=borne(vol*1.2);
  if(d<0){ /* la boule de feu et sa traînée */
    for(let i=26;i>0;i--){const u=Math.max(0,q-i*.011),x=mel(720,-330,u),y=mel(-760,20,u*u),r=(58-i*1.8)*(1+vol);A.halo(x+Math.sin(i*5+S.t*30)*6,y,r*1.9,i<10?"rgba(255,170,40,.8)":"rgba(200,70,30,.5)")}
    A.halo(mx,my,150+vol*260,"rgba(255,220,150,.95)");A.rond("#fff4d0",mx,my,26+vol*34,26+vol*34,0);A.poly("#ff9a30",[0,1,2,3,4,5,6].map(i=>{const a=i*.9+S.t*3,r=(14+vol*18)*(.7+alea(i)*.6);return[mx+Math.cos(a)*r,my+Math.sin(a)*r]}),0);
  }else{
    const h=Math.min(520,d*300);A.halo(-330,40,420+d*200,"rgba(255,140,50,.9)",Math.max(.25,1-d/6));
    for(let i=0;i<26;i++){const u=i/26,r=40+alea(i)*70+(u>.7?70:0),x=-330+Math.sin(i*4.3+d)*(30+(u>.7?150*Math.min(1,d):40)),y=60-u*h;A.rond(u>.7?(i%2?"#ff9a30":"#c84a20"):(i%2?"#7a3a30":"#a85028"),x,y,r*Math.min(1,d*2),r*.8*Math.min(1,d*2),5)}
    g.save();g.globalAlpha=Math.max(0,1-d/2.4);g.beginPath();g.ellipse(-330,120,d*900,d*240,0,0,TAU);g.lineWidth=34;g.strokeStyle="#ffe0b0";g.stroke();g.restore();
    A.debris(-330,90,d*.8,22,"#4a3040",900);
  }
  const terre=(n,x,o)=>P(S,n,{x,e:.8,...o,...(couche?{penche:(x<0?-1:1)*1.38,pose:"peur",emo:"peur",y:232,sol:240,saut:Math.max(0,Math.sin(borne((S.tl-.9)/.45)*Math.PI))*90}:{})});
  const eff={pose:"surpris",emo:"peur",regard:.4,tete:-.18};
  terre("gaspard",-260,{...eff,agite:k===0,tenir:{g:"lanterne"}});
  terre("marcel",-60,k===1?{pose:"montre",emo:"colere",regard:.1}:eff);
  terre("mireille",170,{...eff,pose:"peur"});
  terre("brunhild",360,{...eff,pose:"poing"});
  if(d<0&&lueur>0){g.save();g.globalCompositeOperation="lighter";g.globalAlpha=lueur*.16;A.plein("#ff8020");g.restore()}
  S.ecran();
  if(k===0&&d<0){A.concentration(.85);}
  if(k===1&&d<0&&S.tl<1.6)A.cri("À TERRE !",0,-180,140,S.tl,"#ff5a3a");
  if(d>=0&&d<2.6)A.cri("BOUUUM !!",0,-90,230,d,"#ffb020");
}

function cratere(S){
  const g=A.ctx(),k=S.k;if(S.une("g"))S.bruit("grondement",.7);
  const perce=doux(1,S.d[1]||6,S.t),prof=k<1?mel(-60,760,doux(.5,S.fin*.55,S.t)):mel(760,1080,doux(0,3,S.tl));
  S.camera(0,prof,k<1?.85:mel(.8,.66,doux(0,4,S.tl)),k<1?"a":"a");
  A.ciel("#060818","#1a1440","#3a2a50");A.etoiles(60);A.collines(170,"#141030",150,.004);
  /* la coupe du terrain */
  ["#3a2440","#2e1c38","#241630","#1a1026","#100a1c"].forEach((c,i)=>A.forme(c,()=>{const y=200+i*260;g.moveTo(-2000,2400);for(let x=-2000;x<=2000;x+=100)g.lineTo(x,y+Math.sin(x*.01+i*2)*22);g.lineTo(2000,2400)},6));
  A.forme("#1c1028",()=>{g.moveTo(-330,200);g.quadraticCurveTo(-190,190,-150,300);g.quadraticCurveTo(0,400,150,300);g.quadraticCurveTo(190,190,330,200);g.quadraticCurveTo(160,240,0,236);g.quadraticCurveTo(-160,240,-330,200)},6);
  for(let i=0;i<14;i++){const x=(i<7?-1:1)*(190+alea(i)*190);A.poly("#2a1a30",[[x-34,210],[x-4,160-alea(i+3)*60],[x+30,212]],5)}
  const fond=mel(340,1300,perce),pts=[[0,330]];for(let y=420;y<fond;y+=90)pts.push([Math.sin(y*.031)*46,y]);pts.push([Math.sin(fond*.031)*46,fond]);
  A.ligne(pts,52,"#120820");A.ligne(pts,24,"#60d850");A.ligne(pts,9,"#e8ffd0");
  const bat=1+Math.sin(S.t*3.4)*.08;A.halo(0,300,420*bat,"rgba(110,255,90,.6)");A.poly("#8dff6a",[[-80*bat,320],[-40,240*bat],[34,252],[84*bat,310],[30,372*bat],[-48,360]],7);A.poly("#e8ffd0",[[-36,300],[-6,266],[30,296],[2,330]],0);
  for(let i=0;i<26;i++){const u=(S.t*.18+alea(i))%1;A.rond(i%3?"#a0ff80":"#c890ff",Math.sin(i*7+S.t)*(60+u*200),290-u*520,5*(1-u),5*(1-u),0)}
  A.halo(Math.sin(fond*.031)*46,fond,200,"rgba(110,255,90,.9)");
  /* ce qui dormait là-dessous */
  const eveil=k>=1?S.tl:-1;
  [[-430,900,1.1,"loup"],[420,1010,1,"loup"],[-300,1220,.9,"scorpion"],[330,1290,.8,"yeti"],[0,1420,.9,"golem"]].forEach(([x,y,e,t],i)=>{
    g.save();A.rond("#07040e",x,y-90*e,260*e,170*e,6);g.beginPath();g.ellipse(x,y-90*e,256*e,166*e,0,0,TAU);g.clip();g.globalAlpha=.55;
    if(t==="loup")A.loup(x,y,e,S.t,{c:"#2c2044",sens:x>0?-1:1,oeil:"rgba(0,0,0,0)"});else if(t==="scorpion")A.scorpion(x,y+40,e*.6,0);else if(t==="yeti")A.yeti(x,y+90,e*.5,0);else A.golem(x,y+80,e*.5,0);g.restore();
    if(eveil>i*.55)A.lueurs(x+(t==="loup"?(x>0?-120:120)*e:0),y-(t==="loup"?118*e:150*e),i%2?"#ffb020":"#ff3020",11*e,26*e,.4)});
  S.ecran();
  if(k===1&&S.tl>3){S.secousse=6;A.cri("GRRRR…",0,120,110,S.tl-3,"#ff5a3a")}
}

function terre(S){
  const g=A.ctx(),k=S.k;if(S.une("g"))S.bruit("grondement",.9);
  const X={brunhild:-240,mireille:220,gaspard:380,marcel:-40},e=.8;
  const feu=k>=4;
  if(k<0)S.camera(0,mel(200,75,doux(0,S.d[0],S.t)),mel(1.4,1,doux(0,S.d[0],S.t)),"av");
  else if(k===0)gros(S,X.brunhild,e,"b",1.5,40);
  else if(k===1)large(S,"mi",0,75,.92);
  else if(k===2)S.camera(mel(380,-200,doux(0,2.4,S.tl)),20,1.4,"g");
  else if(k===3)gros(S,X.brunhild,e,"b2",1.45,50);
  else if(S.tl<1.7)gros(S,-40,e,"m",1.8);
  else large(S,"f",0,mel(20,75,doux(1.7,3,S.tl)),mel(1.35,.9,doux(1.7,3.5,S.tl)));
  S.secousse=k<2?5:k===3&&S.tl>1&&S.tl<1.4?20:2;
  A.village(true,false);
  for(let i=0;i<5;i++)A.fissure(-520+i*260,200+alea(i)*120,300,alea(i+2)*.8-.4,doux(i*.35,i*.35+1.6,S.t));
  /* les loups sortent de terre */
  const trous=[[-500,215],[-90,190],[190,205],[520,225],[-330,180],[370,175]];
  trous.forEach(([x,y],i)=>{const t0=(S.d[1]||5)-1+i*.5,q=borne((S.t-t0)/.7);if(q<=0){return}
    A.rond("#0e0818",x,y,100,24,5);g.save();g.beginPath();g.rect(x-600,y-600,1200,600);g.clip();
    const fuit=feu?doux(1.2,3,S.tl):0,sens=x<0?1:-1,saute=Math.sin(q*Math.PI)*70,av=Math.sin(S.t*2.2+i)*16;
    g.globalAlpha=1-fuit*.35;A.loup(x+av*sens-sens*fuit*140,y+(1-q)*170-saute,.72,S.t*3+i,{sens,c:"#55387a",angle:q<1?-.5:fuit*-.18});g.restore();
    A.debris(x,y,(S.t-t0)*.9,9,"#4a3650",380)});
  const t0=depuis(S,0),g1=k<0?0:doux(0,.35,t0)*(1-doux(2.2,2.8,t0));
  A.griffe(X.brunhild-120,262,.9,g1);A.griffe(X.brunhild+140,270,.75,k<0?0:doux(.25,.6,t0)*(1-doux(2,2.6,t0)));
  if(k<0)A.griffe(60,230,.6,doux(S.d[0]-1.2,S.d[0]-.6,S.t)*(1-doux(S.d[0]-.3,S.d[0],S.t)));
  if(feu){A.feu(60,295,mel(.7,1.35,doux(0,2,S.tl)));}
  const vers=(n,x)=>feu?mel(x,{marcel:-150,brunhild:-340,mireille:250,gaspard:390}[n],doux(.3,1.6,S.tl)):x;
  const court=feu&&S.tl>.3&&S.tl<1.6;
  const frappe=k===3?S.tl:-1,sautB=k===0?Math.max(0,Math.sin(borne(S.tl/.6)*Math.PI))*150:0;
  P(S,"brunhild",{x:vers("brunhild",X.brunhild),e,saut:sautB+(frappe>0&&frappe<1.1?Math.sin(borne(frappe/1.1)*Math.PI)*170:0),tenir:{d:"marteau"},marche:court,
    pose:k===0?"surpris":k===3?(frappe<.9?"brandit":"lance"):feu?"poing":"repos",emo:k===0?"surpris":k===3?"colere":k<0?"serieux":"decide",ecart:k===3?24:0,penche:k===3&&frappe>1?.22:0,regard:k===3?.7:0});
  if(frappe>1&&frappe<2.2)A.debris(X.brunhild+130,250,frappe-1,14,"#6a4a5a",520);
  const fm=k===1;
  P(S,"mireille",{x:k<1?X.mireille:fm?X.mireille+Math.sin(S.tl*2.6)*110:vers("mireille",X.mireille),e,pose:fm?"surpris":"peur",agite:fm,marche:fm||court,emo:"peur",regard:Math.sin(S.t*3)*.8});
  const fg=k===2;
  P(S,"gaspard",{x:k<2?X.gaspard:fg?mel(X.gaspard,-200,doux(0,2.4,S.tl)):vers("gaspard",X.gaspard),e,pose:fg?"court":"peur",agite:fg,marche:fg||court,penche:fg&&S.tl<2.2?-.22:0,emo:"peur",regard:fg?-.8:0});
  P(S,"marcel",{x:vers("marcel",X.marcel),e,tenir:{d:"torche"},pose:feu?(S.tl<1.7?"leve":"lance"):"poing",emo:feu?"colere":"serieux",penche:feu&&S.tl>2.2?.1:0,marche:court,regard:feu&&S.tl>2?.7:0});
  S.ecran();
  if(k===0&&S.tl<1.4){A.concentration(.6);A.cri("CRAC !",240,120,110,S.tl,"#8dff6a")}
  if(k===3&&frappe>1&&frappe<2.4)A.cri("BAM !",230,-60,170,frappe-1,"#ffd030");
  if(feu&&S.tl<1.5){A.concentration(.8,"#ffd890");A.cri("AU FEU !",0,-170,140,S.tl,"#ff7a20")}
}

function terres(S){
  const g=A.ctx(),z=S.zone,leve=doux(.1,1.5,S.t),cri=S.t-1.3;
  if(cri>0&&S.une("c")){S.bruit("grondement",1)}
  const rugit=cri>0?Math.exp(-cri*.7):0;
  S.camera(mel(z===1?-120:z===4?120:0,0,doux(0,S.fin,S.t)),mel(150,z===1?40:z===4?-40:-20,doux(.2,2,S.t)),mel(1.2,z===1?.95:.8,doux(0,S.fin,S.t)),"t");
  S.secousse=rugit*16;
  const bras=cri>0?Math.min(1,cri*3):0;
  if(z===1){
    A.ciel("#3a1030","#c84a28","#ffc050");A.rond("#ffe8a0",260,-90,150,150,0);
    A.collines(110,"#a0502c",150,.0035);A.collines(190,"#7a3420",90,.006,200);g.fillStyle="#5a2418";g.fillRect(-2000,195,4000,900);
    for(const[x,y,r]of[[-420,290,150],[380,330,190],[-60,390,120]]){A.rond("#5aaa30",x,y,r,r*.2,5);A.rond("#b0f060",x-r*.2,y-4,r*.4,r*.07,0);for(let i=0;i<4;i++){const u=(S.t*.6+alea(i+x))%1;g.globalAlpha=1-u;A.rond("#b0f060",x+(alea(i)-.5)*r,y-u*110,8*(1-u)+2,8*(1-u)+2,3);g.globalAlpha=1}}
    A.scorpion(0,230+(1-leve)*420,1.2,bras*.15+Math.max(0,Math.sin(S.t*4))*.1);A.debris(0,270,(S.t-.2)*.8,26,"#c8803a",760);
  }else if(z===4){
    A.ciel("#14060c","#7a1810","#ff7a20");
    A.poly("#2a0e12",[[-700,230],[-200,-300],[-60,-260],[60,-310],[520,230]],7);A.halo(-60,-300,240,"rgba(255,120,30,.9)");
    for(const p of[[[-90,-272],[-150,-90],[-120,40],[-190,220]],[[20,-285],[90,-60],[60,80],[150,230]]]){A.ligne(p,30,"#ff5a10");A.ligne(p,12,"#ffd060")}
    for(let i=0;i<50;i++){const u=(S.t*.3+alea(i))%1;A.rond(i%2?"#ffb030":"#ff5a20",-700+alea(i+4)*1400+Math.sin(i+S.t)*30,420-u*900,6*(1-u),6*(1-u),0)}
    g.fillStyle="#1c0a0c";g.fillRect(-2000,215,4000,900);for(let i=0;i<9;i++)A.fissure(-800+i*190,250+alea(i)*170,220,alea(i+1)-.5,1,"#ff7a10");
    A.golem(0,280+(1-leve)*560,1.12,bras);A.debris(0,280,(S.t-.2)*.8,26,"#5a2418",800);
  }else{
    A.ciel("#0a1440","#2a5aa0","#c0e8ff");A.lune(-430,-260,60,"#eaf6ff");
    A.collines(80,"#7aa0d0",330,.0028);A.collines(160,"#a8c8e8",170,.005,300);g.fillStyle="#d8ecfa";g.fillRect(-2000,170,4000,900);A.sapins(190,"#2a4a70",150,220,5);
    A.yeti(0,290+(1-leve)*520,1.05,bras);A.debris(0,290,(S.t-.2)*.8,30,"#f0f8ff",720);
    for(let i=0;i<140;i++){const x=((alea(i)*2000-S.t*(260+alea(i+2)*220))%2000+2000)%2000-1000,y=((alea(i+1)*900+S.t*(120+alea(i+3)*90))%900)-500;A.rond("#fff",x,y,2+alea(i+5)*5,2+alea(i+5)*5,0)}
  }
  S.ecran();
  if(cri>0&&cri<2.2){A.concentration(.75*rugit+.1,z===4?"#ffc060":"#fff",0,-60);A.cri(z===1?"SKRIIII !":z===4?"GROOOM !":"RAAAOUH !",z===1?-250:250,-160,130,cri,z===1?"#b0ff50":z===4?"#ff8020":"#8ae0ff",z===1?-.14:.12)}
}

function matin(S){
  const g=A.ctx(),k=S.k,e=.82,X={gaspard:-270,marcel:30,brunhild:330,mireille:-460};
  if(k<0)S.camera(mel(-260,0,doux(0,S.d[0],S.t)),mel(-90,75,doux(0,S.d[0],S.t)),.95,"av");
  else if(k===0)gros(S,X.marcel,e,"m1",1.75);
  else if(k===1)gros(S,X.gaspard,e,"g",1.6,40);
  else if(k===2)gros(S,X.marcel,e,"m2",1.35,-60);
  else if(k===3)gros(S,X.marcel,e,"m3",S.tl<.5?2:mel(2.3,2.6,doux(.5,2,S.tl)));
  else gros(S,X.marcel,e,"m4",2.1,30);
  A.village(false,true);
  for(let i=0;i<14;i++){const u=(S.t*.12+alea(i))%1;g.globalAlpha=.35*(1-u);A.rond("#8a8a98",(i%2?-590:560)+Math.sin(u*5+i)*30,-10-u*380,24+u*60,20+u*46,0);g.globalAlpha=1}
  P(S,"mireille",{x:X.mireille,e:.76,pose:"parle",emo:"triste",regard:.7});
  P(S,"gaspard",{x:X.gaspard,e,pose:k===1?"hausse":k>=2?"repos":"croises",emo:k===1?"peur":k>=3?"surpris":"triste",regard:.7});
  P(S,"brunhild",{x:X.brunhild,e:.8,tenir:{d:"marteau"},pose:"hanches",emo:k>=3?"malin":"serieux",regard:-.7});
  P(S,"marcel",{x:X.marcel,e,pose:k===0?(S.tl>1.6?"explique":"croises"):k===2?"poing":k===3?(S.tl<.45?"croises":"repos"):k===4?"hanches":"croises",
    emo:k===0?"serieux":k===2?"decide":k===3?"decide":k===4?"malin":"triste",regard:k===1?-.8:0,tete:k===4?.08:0});
  S.ecran();
  if(k===3&&S.tl>.45){ /* « Toi. » : le doigt pointé droit sur nous */
    const q=doux(.45,.75,S.tl),r=mel(30,120,q);A.concentration(.8*q,"#fff",0,0);
    A.membre([-330,240],[mel(-200,200,q),mel(160,120,q)],70,r*.82,"#667a42","#47572c");
    const hx=mel(-160,240,q),hy=mel(140,110,q);A.rond("#e3ad86",hx,hy,r,r*.94,9);for(let i=0;i<3;i++)A.rond("#c08664",hx-r*.42+i*r*.42,hy+r*.56,r*.21,r*.25,7);
    A.rond("#e3ad86",hx-r*.1,hy-r*.22,r*.36,r*.36,9);A.rond("#f4d0b8",hx-r*.1,hy-r*.2,r*.17,r*.2,4);
    if(S.tl<2)A.cri("TOI !",-330,-130,170,S.tl-.45,"#ffd030");
  }
}

function etal(S){ /* l'intérieur de la boutique */
  const g=A.ctx();A.plein("#3a2418");
  for(let i=-16;i<16;i++){g.fillStyle=i%2?"#46291a":"#402516";g.fillRect(i*100,-900,100,1600);A.ligne([[i*100,-900],[i*100,700]],4)}
  A.poly("#5a3a24",[[-2000,240],[2000,240],[2000,900],[-2000,900]],6);
  for(const y of[-150,40])A.poly("#6a4428",[[-60,y],[660,y],[660,y+22],[-60,y+22]],5);
}
/* les armes : la première en vrai, les autres en ombres */
function arme(n,x,y,e,ombre){
  const g=A.ctx();g.save();g.translate(x,y);g.scale(e,e);
  const c=ombre?"#0c1420":"#8a96a8",b=ombre?"#0c1420":"#6a4228";
  const L=[[170,0],[200,1],[230,1],[250,2],[240,0],[210,2]][n%6][0];
  A.poly(c,[[-20,-18],[L,-18],[L,4],[-20,8]],5);A.poly(b,[[-20,-10],[-110,-4],[-118,46],[-70,42],[-10,14]],5);A.poly(b,[[0,6],[34,6],[24,54],[-10,52]],5);
  if(n%2)A.poly(c,[[60,4],[96,4],[104,62],[72,66]],5);if(n>2)A.poly(c,[[30,-40],[130,-40],[130,-20],[30,-20]],5);if(n%3===2)A.poly(b,[[100,0],[170,0],[170,22],[100,22]],5);
  if(ombre)A.halo(L/2,0,150,"rgba(90,190,255,.45)");g.restore();
}
function armes(S){
  const g=A.ctx(),k=S.k,sac=document.getElementById("iSac");
  if(sac)sac.classList.toggle("visible",k>=1);
  if(k<1)gros(S,-200,.95,"g",mel(1.05,1.2,doux(0,4,S.t)),130);else large(S,"mur",mel(-20,110,doux(0,3,S.tl)),20,1.08);
  etal(S);
  const revele=k>=1?S.tl:-1;
  for(let i=0;i<5;i++){const a=doux(1+i*.35,1.6+i*.35,revele);if(a<=0)continue;const x=80+(i%2)*330,y=-200+Math.floor(i/2)*190;g.globalAlpha=a;arme(i+1,x,y+(1-a)*-30,.9,true);A.cri("?",x+70,y-4,70,a,"#8ad0ff",0);g.globalAlpha=1}
  P(S,"gaspard",{x:-260,e:.95,y:290,sol:292,pose:k<1?(S.tl>1.2?"tend":"explique"):"montre",emo:k<1?"joie":"malin",regard:k<1?0:.7,miroir:1,
    tenir:k===0&&S.tl>1.2&&S.tl<4.4?{d:"pistolet"}:undefined});
  /* le pistolet lancé vers nous */
  const t=k===0?S.tl-4.4:-1;
  if(t>0){const q=doux(0,.9,t);g.save();g.translate(mel(-70,170,q),mel(-30,-70,q)-Math.sin(q*Math.PI)*120);g.rotate((1-q)*TAU*2);const e=mel(1,3.2,q);g.scale(e,e);g.translate(-24,4);A.objet("pistolet",0,1);g.restore();if(q>=1){A.halo(200,-90,330,"rgba(255,230,150,.7)",.6+Math.sin(S.t*6)*.2)}}
  S.ecran();
  if(t>0&&t<.9)A.vitesse("rgba(255,255,255,.6)",26,1);
  if(t>.9&&t<2.4)A.cri("À TOI !",-230,-190,110,t-.9);
}

function armure(S){
  const g=A.ctx(),k=S.k,mi=k===1,e=.9;
  if(!mi)gros(S,-190,e,"b",mel(1.25,1.4,doux(0,4,S.t)),130);else gros(S,190,e,"m",mel(1.25,1.4,doux(0,4,S.tl)),-110);
  A.plein("#2a161a");for(let y=-12;y<6;y++)for(let x=-12;x<12;x++){g.fillStyle=(x+y)%3?"#3e2226":"#4a282a";g.fillRect(x*130+(y%2)*65,y*70,124,64)}
  A.rond("#0e0608",-430,90,150,150,9);A.halo(-430,110,520,"rgba(255,120,30,.6)",.8+Math.sin(S.t*9)*.15);A.flamme(-430,210,1.7);
  g.fillStyle="#3a2620";g.fillRect(-2000,255,4000,900);A.ligne([[-2000,255],[2000,255]],7);
  /* l'enclume et les coups de marteau */
  const cyc=(S.t*1.35)%1,haut=!mi&&S.q!=="brunhild"?cyc<.62:false;
  A.poly("#4a4e5a",[[-70,130],[110,130],[150,112],[110,170],[60,176],[50,230],[90,258],[-40,258],[-8,230],[-16,176],[-70,160]],7);A.poly("#ff9a30",[[-20,118],[50,118],[50,132],[-20,132]],4);
  const coup=!mi&&!haut&&S.q!=="brunhild";
  if(coup){const q=(cyc-.62)/.38;for(let i=0;i<16;i++){const a=-Math.PI*alea(i+Math.floor(S.t*1.35)*3),r=40+q*(140+alea(i)*160);A.ligne([[15+Math.cos(a)*r,118+Math.sin(a)*r*.8+q*q*120],[15+Math.cos(a)*(r+26*(1-q)),118+Math.sin(a)*(r+26*(1-q))*.8+q*q*120]],6*(1-q)+1,"#ffd060")}}
  P(S,"brunhild",{x:-200,e,tenir:{d:"marteau"},pose:S.q==="brunhild"?(S.tl>1.8?"montre":"hanches"):mi?"croises":haut?"leve":"lance",emo:mi?"joie":S.q==="brunhild"?"malin":haut?"decide":"colere",regard:mi?.7:haut?.6:0,penche:coup?.14:0});
  if(mi||k>1){const piece=(i,x,y)=>{const a=doux(.2+i*.3,.7+i*.3,S.tl);if(a<=0)return;g.save();g.translate(x,y+Math.sin(S.t*2.4+i*2)*12);g.scale(a*1.1,a*1.1);A.halo(0,0,110,"rgba(255,220,140,.55)");
      if(i===0){A.forme("#c4cedc",()=>{g.moveTo(-48,26);g.bezierCurveTo(-56,-64,56,-64,48,26);g.lineTo(22,26);g.lineTo(16,-4);g.lineTo(-16,-4);g.lineTo(-22,26)},6);A.poly("#c8402f",[[-8,-44],[0,-84],[30,-78],[8,-42]],4)}
      else if(i===1){A.poly("#7a5230",[[-52,-50],[-18,-60],[0,-40],[18,-60],[52,-50],[40,56],[-40,56]],6);A.poly("#f2c14e",[[-40,22],[40,22],[40,36],[-40,36]],4);A.ligne([[0,-40],[0,54]],4)}
      else{A.poly("#4a6a8a",[[-34,-40],[22,-40],[24,6],[44,-6],[54,10],[24,40],[-30,40]],6);A.poly("#f2e6c8",[[-34,24],[24,24],[22,44],[-30,44]],4)}g.restore()};
    piece(0,-10,-125);piece(1,35,5);piece(2,385,-80)}
  P(S,"mireille",{x:mi?190:mel(900,210,doux(S.d[1]-1.2,S.d[1],S.t)),e,marche:!mi&&S.t>S.d[1]-1.2,pose:mi?(S.tl>2.4?"chut":"explique"):"repos",emo:mi?(S.tl>2.4?"malin":"joie"):"calme",regard:-.4});
  S.ecran();
  if(coup&&(cyc-.62)<.25)A.cri("KLANG !",300,-160,100,(cyc-.62)*3,"#ffd060",.1);
}

function allie(S){
  const g=A.ctx(),q=doux(2,4.2,S.t);
  S.camera(mel(-220,60,doux(1,3.6,S.t)),mel(20,30,q),mel(1.35,.95,doux(1,5,S.t)),"a");
  A.ciel("#050a20","#10264a","#2a4a6a");A.etoiles(110);A.lune(-440,-270,66);A.collines(180,"#0c1830",120,.004);A.sapins(220,"#08101e",130,330,9);
  g.fillStyle="#101c2c";g.fillRect(-2000,215,4000,900);
  /* le cercle d'appel */
  const c=doux(1.4,2.6,S.t);g.save();g.globalAlpha=c;g.translate(130,285);g.scale(1,.26);for(const[r,l]of[[250,14],[205,6],[120,9]]){g.beginPath();g.arc(0,0,r*c,0,TAU);g.lineWidth=l;g.strokeStyle="#70e0ff";g.stroke()}g.rotate(S.t*.6);for(let i=0;i<8;i++){g.rotate(TAU/8);g.fillStyle="#c0f0ff";g.fillRect(150,-7,46,14)}g.restore();
  A.halo(130,230,380*c,"rgba(80,200,255,.7)");
  for(let i=0;i<46;i++){const u=(S.t*.4+alea(i))%1,a=alea(i+2)*TAU+S.t*2;g.globalAlpha=c*(1-u);A.rond(i%3?"#80e0ff":"#d0b0ff",130+Math.cos(a)*(220-u*130),280+Math.sin(a)*40-u*420,7,7,0);g.globalAlpha=1}
  if(q>0){g.save();g.translate(130,270);const e=mel(.2,1.35,q)*(1+Math.sin(S.t*2)*.015);g.scale(e,e);g.globalAlpha=q;A.loup(0,(1-q)*60-20,1.1,S.t*2,{c:"#1c5a7a",sens:-1,oeil:"#e0ffff"});g.restore();A.halo(130,120,280,"rgba(100,220,255,.35)",q)}
  P(S,"marcel",{x:-290,e:.82,pose:S.t<2.6?"explique":S.q?"montre":"surpris",emo:S.t<2.8?"serieux":S.q?"malin":"surpris",regard:.8});
  A.chasseur(400,300,.82,1,doux(1.2,2.2,S.t));
  S.ecran();
  if(S.t>3.2&&S.t<5)A.cri("AOUUUH !",250,-200,100,S.t-3.2,"#80e0ff",.1);
}

function citadelle(S){
  const g=A.ctx(),k=S.k,fin=S.fin-4.4,cri=S.t-fin;
  if(cri>0&&S.une("r"))S.bruit("impact",.6);
  const ouvre=k>=1?doux(1.1,1.5,S.tl):0,deploie=doux(fin-1,fin+.4,S.t);
  if(k<1&&cri<0)S.camera(0,mel(-20,-330,doux(S.fin*.18,S.d[1]-.4,S.t)),mel(.62,1.35,doux(S.fin*.18,S.d[1]-.4,S.t)),"a");
  else if(cri<0)S.camera(0,-330,mel(1.35,1.7,doux(0,4,S.tl)),"y");
  else S.camera(0,-190,mel(.95,.7,doux(0,3,cri)),"r");
  A.ciel("#0c0208","#3a0812","#8a1c1c");A.lune(380,-500,120,"#e8503a");nuagesRouges();
  function nuagesRouges(){A.nuages(-620,"rgba(30,4,14,.85)",30);A.nuages(-420,"rgba(60,8,20,.6)",55)}
  for(const[x,h,l]of[[-640,620,150],[-440,420,200],[450,470,190],[660,660,140]]){A.poly("#14040c",[[x-l/2,260],[x-l/2,260-h],[x+l/2,260-h],[x+l/2,260]],6);A.poly("#1e0610",[[x-l*.62,262-h],[x,150-h],[x+l*.62,262-h]],6);for(let i=0;i<4;i++)A.poly("#ff6a30",[[x-12,300-h+i*90],[x,278-h+i*90],[x+12,300-h+i*90],[x+12,332-h+i*90],[x-12,332-h+i*90]],3)}
  A.poly("#14040c",[[-700,260],[-700,120],[700,120],[700,260]],6);for(let x=-700;x<700;x+=90)A.poly("#14040c",[[x,122],[x,70],[x+46,70],[x+46,122]],5);
  g.fillStyle="#0c0208";g.fillRect(-2000,250,4000,900);
  const gueule=cri>0?doux(0,.3,cri)*(1-doux(3.4,4.4,cri)):0;
  g.save();if(cri<0&&k<1){}A.dragon(0,220,1.05,deploie,ouvre,gueule);g.restore();
  if(cri<0){g.save();g.globalAlpha=(1-ouvre*.45)*(1-deploie);const d=g.createRadialGradient(0,-300,60,0,-300,900);d.addColorStop(0,"rgba(8,0,6,.22)");d.addColorStop(1,"rgba(8,0,6,.78)");g.fillStyle=d;g.fillRect(-2000,-1600,4000,2800);g.restore();if(ouvre>0)for(const q of[-1,1])A.halo(q*46,-314,110,"rgba(255,170,30,.9)",ouvre)}
  if(gueule>.2)for(let i=0;i<60;i++){const u=(S.t*1.6+alea(i))%1,a=Math.PI*(.1+alea(i+3)*.8);A.halo(Math.cos(a)*u*900,-250+Math.sin(a)*u*640,20+u*90,"rgba(255,"+(90+alea(i)*120|0)+",20,.9)",gueule*(1-u))}
  S.secousse=cri>0?Math.max(0,22-cri*5):0;
  for(let i=0;i<60;i++){const u=(S.t*.16+alea(i))%1;A.rond(i%2?"#ff8030":"#c03020",-800+alea(i+1)*1600+Math.sin(S.t+i)*40,300-u*1000,5*(1-u),5*(1-u),0)}
  S.ecran();
  if(cri>0&&cri<3){A.concentration(Math.max(0,.9-cri*.25),"#ff9050",0,-30);A.cri("GRAAAAAH !!",0,150,160,cri,"#ff4020")}
}

function depart(S){
  const g=A.ctx(),leve=doux(.6,1.9,S.final?99:S.t),t=S.final?99:S.t;
  S.camera(mel(30,0,doux(0,4,t)),mel(120,30,doux(.6,3,t)),mel(1.3,1,doux(.6,4,t)),"d");
  A.ciel("#2a2a70","#e87860","#ffe0a0");
  g.save();g.translate(0,110);g.rotate(S.t*.05);for(let i=0;i<22;i++){g.rotate(TAU/22);A.poly("rgba(255,240,180,.2)",[[0,0],[1800,-90],[1800,90]],0)}g.restore();
  A.halo(0,110,500,"rgba(255,220,130,.8)");A.rond("#fff0c0",0,130,130,130,0);
  A.collines(150,"#7a4a70",170,.0034);A.sapins(195,"#3a2448",120,210,2);g.fillStyle="#2a1a34";g.fillRect(-2000,190,4000,900);
  P(S,"marcel",{x:S.final?-390:-220,e:.82,y:265,pose:"tend",emo:S.t>3&&!S.final?"malin":"decide",regard:.6,tenir:{g:"torche"}});
  A.chasseur(S.final?mel(150,390,doux(0,1.2,S.t)):150,330,.95,leve,0);
  if(leve>0&&leve<1)A.debris(150,320,leve*.6,10,"#4a2a48",300);
}

/* ---------- l'arrivée : le Passeur et sa voiture ---------- */
const crie=(txt,x,y,t,k,c,a)=>A.cri(txt,x,y,t,k,c,a);
/* le chasseur de la partie : la photo de ton vrai personnage (vu de dos), ou le dessin si elle manque */
function moi(x,y,e,leve=1,bras=0){
  const im=typeof intro==="object"&&intro&&intro.photos&&intro.photos.moi,g=A.ctx();
  if(im&&im.complete&&im.naturalWidth){const h=470*e,w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,x-w/2,y-h+10*e,w,h)}
  else A.chasseur(x,y,e,leve,bras);
}
/* la forêt qui défile : trois plans, le plus proche va le plus vite */
function foret(S,v){
  const g=A.ctx();A.ciel("#03040f","#0e1236","#2a2450");A.etoiles(80);A.lune(330,-290,78);
  const bande=(y,c,pas,h,vit,dec)=>{g.save();g.translate(-((S.t*vit)%(pas*8)),0);A.sapins(y,c,pas,h,dec);g.restore()};
  A.collines(100,"#10122e",170,.003,S.t*30);bande(200,"#0c0f26",120,300,90*v,4);bande(230,"#070918",200,470,260*v,11);
  g.fillStyle="#1c1830";g.fillRect(-2000,225,4000,900);A.ligne([[-2000,228],[2000,228]],7);
  for(let i=0;i<16;i++){const x=((i*260-S.t*900*v)%4160+4160)%4160-2080;A.ligne([[x,330],[x+110,330]],13,"#8a84a8")}
}
/* Reflets des animaux : paupières indépendantes, pupille dans la lumière des phares. */
function regardBois(x,y,e,t,i){
  const g=A.ctx(),phase=(t+alea(i+12)*4)%4.8,ouvert=1-.98*Math.exp(-((phase-.4)**2)/.003);
  g.save();g.translate(x,y+e*3*Math.sin(2*t+i));g.rotate(.09*Math.sin(t+i));g.scale(e,e);
  for(const s of [-1,1]){
    g.save();g.translate(s*19,0);g.rotate(-s*.27);
    A.halo(0,0,31,"#db3710",.45*ouvert);
    g.scale(1,ouvert);
    A.forme("#100c14",()=>{g.moveTo(-16,-4);g.quadraticCurveTo(0,-11,16,-3);g.quadraticCurveTo(1,16,-16,-4)},0);
    g.beginPath();g.moveTo(-12,-2);g.quadraticCurveTo(-2,-5,12,-2);g.quadraticCurveTo(0,12,-12,-2);g.clip();
    g.fillStyle=A.degrade(-5,7,"#ff401e","#ffbd46","#fff2b0");g.fillRect(-14,-8,28,16);
    const dx=Math.sin(t*.8+i)*3;
    A.rond("#270806",dx,0,1.9,6,0);A.rond("#fffde0",dx-3,-1,1.6,1.4,0);
    g.restore();
  }
  g.restore();
}
/* Tête de trois quarts à l'approche du pare-brise. */
function beteDuBois(t,pression){
  const g=A.ctx(),poil=A.degrade(-140,35,"#697198","#353950","#111225");
  const levre=9+13*doux(.08,.38,t)+5*pression;
  A.poly("#141322",[[-70,-40],[-99,-114],[-41,-83],[-6,-79],[68,-132],[57,-56],[91,-5],[53,-15],[64,27],[26,13],[1,48],[-49,29]],4);
  A.poly("#805665",[[-78,-92],[-46,-68],[-64,-60]],0);
  A.poly("#ad6c67",[[52,-107],[37,-47],[5,-67]],0);
  A.poly(poil,[[-88,-42],[-60,-78],[-47,-71],[-33,-89],[-24,-77],[0,-92],[-5,-78],[36,-70],[66,-34],[42,-43],[74,-4],[38,-14],[40,9],[7,-4],[-34,10],[-76,-12]],2);
  for(const [x,y,e,s] of [[-71,-42,.7,-1],[-13,-42,1,1]]){
    g.save();g.translate(x,y);g.scale(s*e,e);
    A.poly("#0c0a19",[[-12,-5],[32,-20],[21,0],[4,9]],0);
    A.halo(7,0,45,"#e22b07",.79);
    A.poly("#ffbd4f",[[-8,-1],[23,-10],[12,3],[2,4]],0);
    A.rond("#270b0a",6,-2,2,6,0);A.rond("#fff9d6",1,-3,2,2,0);
    A.poly("#9196bf",[[-15,-10],[20,-28],[5,-16]],0);g.restore();
  }
  g.save();g.translate(-62,0);
  A.poly("#0d0915",[[-28,2],[49,-10],[27,27+levre],[-13,26+levre]],3);
  A.poly("#913e56",[[-10,22+levre],[13,13+levre],[33,11+levre],[19,24+levre]],0);
  for(const x of[-17,-5,9,24,35])A.poly("#fff1cc",[[x-5,1],[x+5,0],[x-3,x===24||x===-17?21:10]],1);
  A.poly("#9293aa",[[-33,-18],[-3,-39],[14,-30],[21,-16],[49,-6],[5,4],[-28,4]],2);
  A.poly("#151423",[[-36,-17],[-31,-25],[-3,-23],[5,-14],[-20,-2],[-31,-5]],2);
  A.ligne([[-30,-20],[-13,-19]],3,"#62677d");
  g.restore();
}
function chocVitre(S,d){
  const g=A.ctx();
  // Le loup prend appui sur le capot et glisse sur la gauche après le contact.
  if(d<1.12){
    const bond=borne((d+.58)/.58),glisse=doux(.08,1.12,d),pression=Math.exp(-((d-.04)**2)/.006);
    const e=.34+1.23*bond*bond-.35*glisse;
    g.save();g.translate(765-560*bond-1170*glisse,120-132*Math.sin(bond*Math.PI)+220*glisse);
    g.rotate(-.16+.2*bond-.5*glisse);
    g.save();g.scale(e,e);
    A.poly("#232237",[[0,-93],[71,-168],[74,-146],[150,-168],[203,-115],[265,-147],[224,-78],[113,-39],[35,-24]],4);
    A.membre([106,-103],[158,-12-40*glisse],27,14,"#39384c");
    A.membre([42,-87],[93,-25-42*bond],21,16,"#494359");
    g.translate(-34,-78+pression*9);g.rotate(-.07+.22*glisse);
    beteDuBois(bond-.6,pression);g.restore();
    // Patte avant tendue vers le point de contact.
    g.translate(-63*e,-100*e);g.scale(e,e);
    A.membre([0,0],[-15,47],16,22,"#49425a");
    g.translate(-15,47);g.scale(1+.22*pression,1-.23*pression);
    for(let i=-1;i<=1;i++){
      const x=i*15,y=10-Math.abs(i)*4;
      A.rond("#2e293b",x,y,9,13,2);
      A.poly("#efdfbf",[[x-5,y+5],[x+5,y+5],[x-8,y+28]],1.5);
    }
    g.restore();
  }
  if(d<0)return;
  if(S.une("parebrise"))S.bruit("vitre",.7);
  const x=83,y=55;
  A.halo(x,y,165,"#e0eaff",.46*Math.exp(-14*d));
  g.save();g.translate(x,y);
  for(let i=0;i<13;i++){
    const a=TAU*(i+.48*alea(i))/13,r=(40+alea(i+23)*151)*doux(0,.05+.1*alea(i+7),d);
    g.save();g.rotate(a);
    const seg=[[0,0]];
    for(let j=1;j<=6;j++)seg.push([r*j/6,(alea(i*11+j)-.5)*Math.min(16,r*.13)]);
    A.ligne(seg,3,"#17253799");A.ligne(seg,1.35,"#d1ebffbf");
    const [u,v]=seg[3];
    A.ligne([[u,v],[u+r*.07,v+r*.11],[u+r*.25,v+r*.18]],1,"#e5faff9c");
    g.restore();
  }
  g.restore();
}
function route(S){
  const g=A.ctx(),k=S.k;if(S.une("m"))S.bruit("moteur",.8);
  const x=k<0?A.mel(-1000,-40,doux(0,S.d[0],S.t)):-40+Math.sin(S.t*.7)*30,saut=Math.abs(Math.sin(S.t*13))*4;
  if(k<0)S.camera(0,90,.9,"r0");else if(k===0)S.camera(x-60,150,A.mel(1.35,1.65,doux(0,3,S.tl)),"r1");else S.camera(0,90,A.mel(1.05,.85,doux(0,4,S.tl)),"r2");
  foret(S,1);
  if(k>=1){
    g.save();
    for(let i=0;i<6;i++){
      const u=(S.t*.32+alea(13+i))%1;
      g.globalAlpha=doux(.55,1.4,S.tl)*Math.sin(Math.PI*u);
      regardBois(940-1880*u,30+alea(i)*60,.58+alea(i+5)*.4,S.t,i);
    }
    g.restore();
  }

  A.voiture(x,300-saut,1.05,S.t*14,1,()=>{
    g.save();g.translate(-10,0);A.perso("passeur",{x:0,y:-20,e:.5,id:"vitre",pose:"volant",regard:k===0?-.8:.5,bouche:S.q==="passeur"?S.voix:0,sol:-600});g.restore();
    moi(-200,-22,.5,1,0)});
  S.ecran();A.vitesse("rgba(190,200,255,.18)",18);
}
/* à bord : la route arrive sur nous, le Passeur au volant */
function volant(S){
  const g=A.ctx(),k=S.k;if(S.une("m"))S.bruit("moteur",.55);
  const loup=k===2?S.tl-2.04:-10,onde=loup<0?0:Math.exp(-4.3*loup);
  const cahot=Math.sin(S.t*11)*2+onde*32*Math.sin(loup*36);
  if(k===0)S.camera(-110,A.mel(60,45,doux(0,5,S.tl)),A.mel(1,1.15,doux(0,6,S.tl)),"v0");else if(k===1)S.camera(0,50,A.mel(.98,1.04,doux(0,4,S.tl)),"v1");else S.camera(0,45,.96,"v2");
  A.plein("#05040c");g.save();g.translate(-onde*21*Math.sin(loup*24),cahot);g.rotate(.043*onde*Math.sin(loup*17));
  /* le pare-brise */
  const vitre=()=>{g.moveTo(-620,-300);g.quadraticCurveTo(0,-350,620,-300);g.lineTo(700,150);g.quadraticCurveTo(0,190,-700,150);g.closePath()};
  g.save();g.beginPath();vitre();g.clip();
  A.ciel("#03040f","#111640","#342a5a");A.etoiles(40);A.lune(200,-240,46);
  g.fillStyle="#0c0e22";g.fillRect(-900,-30,1800,400);A.forme("#231e3a",()=>{g.moveTo(-26,-30);g.lineTo(26,-30);g.lineTo(520,200);g.lineTo(-520,200)},0);
  for(let i=0;i<7;i++){const u=((S.t*.9+i/7)%1),p=u*u;A.ligne([[0,-28+p*230],[0,-28+p*230+6+p*60]],3+p*22,"#a8a2c8")}
  for(let i=0;i<16;i++){const u=((S.t*.42+A.alea(i))%1),p=u*u*u,s=i%2?1:-1,x=s*(50+p*900+A.alea(i+3)*40),y=-20+p*240,h=40+p*560;A.poly(u<.4?"#10142c":"#060818",[[x-h*.22,y],[x,y-h],[x+h*.22,y]],0)}
  A.halo(0,120,420,"rgba(255,240,180,.28)");
  if(k>=1&&loup<0){
    g.save();
    for(let i=0;i<6;i++){
      const u=(S.t*.42+alea(i+1))%1,p=u*u*u;
      g.globalAlpha=(k===1?doux(.25,1.15,S.tl):1)*doux(.1,.34,u)*(1-doux(.88,1,u))*(1-doux(-.75,0,loup));
      regardBois((i%2?1:-1)*(96+p*720+alea(i)*44),-32+p*120,.24+1.5*p,S.t,i);
    }
    g.restore();
  }
  if(loup>=-.58)chocVitre(S,loup);
  A.ligne([[-500,-260],[-260,-60]],26,"rgba(180,200,255,.06)");g.restore();
  A.forme(null,vitre,22);A.forme(null,vitre,6);
  /* le tableau de bord */
  A.forme("#171024",()=>{g.moveTo(-900,170);g.quadraticCurveTo(0,120,900,170);g.lineTo(900,700);g.lineTo(-900,700)},8);
  for(const x of[-110,20]){A.rond("#0a0614",x,235,48,48,6);A.halo(x,235,70,"rgba(120,255,190,.35)");const a=-2.4+Math.sin(S.t*2+x)*.3+1;A.ligne([[x,235],[x+Math.cos(a)*36,235+Math.sin(a)*36]],5,"#a0ffd0")}
  /* assis : ce qui est sous le tableau de bord ne se voit pas */
  g.save();g.beginPath();g.rect(-900,-700,1800,990);g.clip();
  P(S,"passeur",{x:-330,y:470,sol:2000,e:1.15,pose:"volant",regard:k===0?.8:k===2&&S.tl<1.4?.9:.2,tete:k===2&&S.tl<1.6?.06:0});g.restore();
  g.save();g.translate(-330,235);g.rotate(Math.sin(S.t*1.7)*.12+(loup>=0?-.5*doux(0,.2,loup)*(1-doux(.8,1.6,loup)):0));g.beginPath();g.ellipse(0,0,150,96,0,0,TAU);g.lineWidth=30;g.strokeStyle="#1c1118";g.stroke();g.lineWidth=18;g.strokeStyle="#6a4a30";g.stroke();g.lineWidth=13;g.strokeStyle="#3a2a20";g.beginPath();g.moveTo(-145,0);g.lineTo(145,0);g.moveTo(0,0);g.lineTo(0,94);g.stroke();A.rond("#c8b060",0,0,24,19,5);g.restore();
  for(const q of[-1,1])A.rond("#d9d4c6",-330+q*128,190,22,18,5);
  /* toi, côté passager, de dos */
  g.save();g.beginPath();g.rect(-900,-700,1800,1060);g.clip();moi(390+(loup>=0?doux(0,.2,loup)*60:0),680,1.2,1,loup>=0?.7:0);g.restore();
  g.restore();S.ecran();

}
/* les maisons du village, dessinées pour le tuto : chacune a sa couleur et son enseigne */
const MAISONS=[
 {id:"fontaine",nom:"La fontaine",c:"#9ad0ff",mur:"#7a7a86",toit:"#4a4a58",sous:["Marcel veille","sur la place."],x:0,z:0},
 {id:"boutique",nom:"L'Échoppe",c:"#f2c14e",mur:"#c9a26a",toit:"#8a3a2a",sous:["Gaspard : armes","et munitions."],x:-22,z:4},
 {id:"armurerie",nom:"L'Armurerie",c:"#7fc4ff",mur:"#8a95a8",toit:"#3a4a7a",sous:["Mireille : armures","contre les coups."],x:13,z:20},
 {id:"forge",nom:"La Forge",c:"#ff8a3a",mur:"#6a5a52",toit:"#4a2a22",sous:["Brunhild répare","tout ce qui casse."],x:-17,z:-13},
 {id:"atelier",nom:"L'Atelier",c:"#ff7ab8",mur:"#c98ab0",toit:"#6a3a7a",sous:["Zélie : change","l'apparence des armes."],x:23,z:-12},
 {id:"troc",nom:"Le Troc",c:"#7ae0c8",mur:"#6aa898",toit:"#3a6a5a",sous:["Ysolde : échange","tes trouvailles."],x:23,z:11},
 {id:"quetes",nom:"Les Quêtes",c:"#ffb14a",mur:"#b08a5a",toit:"#7a4a2a",sous:["Aldric : missions","contre or et expérience."],x:-13,z:19}];
const PLAN_V=MAISONS.slice(1).map(m=>[m.x,m.z,m.c]);
function maisonCarte(g,M,t){
  if(M.nom==="La fontaine"){A.poly("#5a5a66",[[-50,40],[50,40],[44,-2],[-44,-2]],5);A.rond("#1c2a48",0,-2,44,12,4);A.poly("#4a3020",[[-52,-70],[52,-70],[0,-110]],5);A.ligne([[-44,-2],[-44,-70]],8,"#4a3020");A.ligne([[44,-2],[44,-70]],8,"#4a3020");A.ligne([[0,-70],[0,-26]],3,"#d8c8a0");A.rond("#6a4a2a",0,-22,10,8,3);return}
  A.poly(M.mur,[[-70,50],[70,50],[70,-30],[-70,-30]],5);A.poly(M.toit,[[-86,-28],[86,-28],[56,-84],[-56,-84]],5);
  A.poly("#2a1a12",[[-14,50],[14,50],[14,6],[-14,6]],4);A.rond("#f2c14e",8,30,2.5,2.5,0);
  for(const x of[-48,48]){A.poly("#ffd878",[[x-14,-6],[x+14,-6],[x+14,22],[x-14,22]],4);A.ligne([[x,-6],[x,22]],2,"#4a3020")}
  A.poly(M.c,[[-34,-30],[34,-30],[34,-50],[-34,-50]],4);
  if(M.nom==="La Forge"){A.poly("#4a3a34",[[36,-70],[54,-70],[54,-100],[36,-100]],4);A.halo(45,-104+Math.sin(t*5)*3,22,"rgba(255,140,60,.8)");A.halo(-48,14,34,"rgba(255,120,40,.55)")}
  if(M.nom==="L'Armurerie"){A.poly("#cfd6e6",[[-8,-60],[8,-60],[8,-70],[-8,-70]],3)}
  if(M.nom==="L'Échoppe"){for(let i=0;i<6;i++)A.poly(i%2?"#f6efe0":"#c0392b",[[-78+i*26,-6],[-52+i*26,-6],[-52+i*26,-20+4],[-78+i*26,-16]],0)}
  if(M.nom==="L'Atelier"){A.rond("#ff9ad0",-48,-48,7,7,2);A.rond("#7ad0ff",-34,-60,7,7,2);A.rond("#fff27a",-60,-60,7,7,2)}
  if(M.nom==="Le Troc"){A.poly("#8a6a3a",[[52,50],[70,50],[70,30],[52,30]],3);A.poly("#8a6a3a",[[-70,50],[-52,50],[-52,34],[-70,34]],3)}
  if(M.nom==="Les Quêtes"){A.poly("#f2e6c0",[[-70,50],[-52,50],[-52,24],[-70,24]],3);A.ligne([[-66,32],[-56,32]],2,"#6a4a2a");A.ligne([[-66,40],[-56,40]],2,"#6a4a2a")}
}
/* on arrive : la voiture s'arrête devant le village, puis le Passeur s'efface */
/* Le récit du Passeur. Les repères sont relatifs à la durée des prises audio. */
function etoileFilante(t){
  const g=A.ctx(),vol=borne(t/.65),d=t-.65;
  const x=mel(520,-85,vol**1.5),y=mel(-285,74,vol**2);
  if(d<0){
    g.save();g.translate(x,y);g.rotate(-.63);g.scale(.23+.77*vol,.23+.77*vol);
    for(let i=0;i<20;i++){
      const longueur=150+alea(i)*380,dy=(alea(i+32)-.5)*55;
      const flamme=g.createLinearGradient(0,0,longueur,0);
      flamme.addColorStop(0,"#ffec93");flamme.addColorStop(.24,"#ff6e19ba");flamme.addColorStop(1,"#ff273000");
      A.poly(flamme,[[0,-35],[longueur+40*Math.sin(t*90+i),dy],[0,35]],0);
    }
    A.halo(0,0,240,"#ff6015",.8);A.halo(0,0,100,"#fff696");
    A.rond("#fff7d1",0,0,42,42,0);
    g.rotate(t*10);A.poly("#75291e",[[-28,-8],[-15,-31],[11,-24],[32,-4],[17,24],[-14,29]],0);
    A.poly("#ff7b32",[[-28,-8],[9,-4],[17,24],[0,3]],0);g.restore();
  }else{
    const r=d*2000;
    A.halo(x,y,440+520*d,"#ff6921",1-.9*d);A.halo(x,y,280,"#ffe7a4",1-d*2);
    g.save();g.globalAlpha=1-doux(0,.35,d);
    g.strokeStyle="#ffe8be";g.lineWidth=9;g.beginPath();g.ellipse(x,y,r,r*.18,0,0,TAU);g.stroke();g.restore();
    A.debris(x,y,d*3.2,21,"#48243a",750);
    for(let i=0;i<18;i++){
      const h=doux(0,.32,d)*alea(i+1);
      A.halo(x+Math.sin(i*53)*h*180,y-h*275,20+h*95,"#ff5425",.54);
    }
  }
}
function sceau(t){
  const g=A.ctx(),bris=doux(.58,.98,t);
  g.save();g.translate(0,-29);g.rotate(.15*t);
  A.halo(0,0,380,"#5634cb",.85);
  for(let i=0;i<12;i++){
    g.save();g.rotate(i*TAU/12);
    g.translate(bris*(65+alea(i)*155),0);g.rotate(bris*(alea(i+3)-.5));
    const or=i%2?"#ffe298":"#be853e";
    g.beginPath();g.arc(0,0,199,-.256,.256);g.lineTo(0,0);g.closePath();
    g.fillStyle="#191532";g.fill();g.strokeStyle="#674792";g.lineWidth=2;g.stroke();
    for(const r of[119,150,185,196]){
      g.beginPath();g.arc(0,0,r,-.254,.254);g.strokeStyle=or;g.lineWidth=3;g.stroke();
    }
    A.ligne([[134,-32],[159,0],[134,32]],3,or);
    A.poly(or,[[165,-10],[177,0],[165,10],[161,0]],0);
    A.ligne([[54,0],[90,-21],[112,0],[90,21],[54,0]],3,or);
    g.restore();
  }
  A.halo(0,0,80+bris*205,"#d394ff",.7+bris*.3);
  A.poly("#fff6e3",[[0,-68],[19,0],[0,68],[-19,0]],0);g.restore();
}
function cite(t){
  const g=A.ctx(),or="#ffca78";
  A.halo(0,-35,530,"#7743be",.8);
  // Les tours lointaines se déplacent plus lentement que les premières arches.
  for(let plan=0;plan<3;plan++){
    const c=["#383063","#211937","#110f23"][plan];
    for(let i=-9;i<=9;i++){
      const x=i*106+(plan-1)*32*(1-t),y=100+plan*42,w=22+8*plan;
      const h=65+alea(38+plan*20+i)*148+(i===0?122:0);
      g.fillStyle=c;g.fillRect(x-w,y-h,w*2,h+380);
      A.poly(c,[[x-w-8,y-h],[x,y-h-w*1.9],[x+w+8,y-h]],0);
      for(let j=0;j<4;j++)for(let s=-1;s<=1;s++){
        if(alea(i*151+s*7+j+plan)<.36)continue;
        const u=x+s*w*.56,v=y-h+20+j*24;
        A.poly(or,[[u-3,v],[u,v-7],[u+3,v],[u+3,v+10],[u-3,v+10]],0);
      }
    }
  }
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    A.poly("#080818",[[260,275],[486,30],[665,-65],[770,-460],[1700,-450],[1700,600],[220,600]],0);
    for(let i=0;i<20;i++){
      const x=i*68,y=-270+alea(i+8)*65;
      A.poly("#090918",[[x-120,-600],[x-40,y-55],[x,y+alea(i)*112],[x+56,y-42],[x+125,-600]],0);
    }
    g.restore();
  }
  A.halo(0,101,168,"#e48836",.92);
  A.forme("#ffdf9a",()=>{g.moveTo(-26,140);g.lineTo(-26,89);g.quadraticCurveTo(-26,62,0,40);g.quadraticCurveTo(26,62,26,89);g.lineTo(26,140)},0);
  A.poly("#382946",[[-26,140],[26,140],[310,360],[-310,360]],0);
  for(let i=0;i<14;i++){const y=144+i*i*1.12;A.ligne([[-30-i*i*1.4,y],[30+i*i*1.4,y]],2,"#916260")}
}
function souvenir(S){
  const g=A.ctx(),k=S.k,temps=S.tl,duree=S.d[k+1]-S.d[k],t=borne(temps/duree);
  const {l,h}=A.demi();
  S.ecran();g.save();g.fillStyle="#070718";g.fillRect(-l,-h,2*l,2*h);
  g.scale(1+.045*t,1+.045*t);
  if(k<=9){
    g.translate(0,40);A.village(true,k===9&&t>.65);
    if(k===8){moi(-69,150,.49)}
    else{
      etoileFilante(t);
      if(t>=.65&&S.une("meteorite"))S.bruit("impact",.23);
    }
  }else if(k<=11){
    A.ciel("#0b0a23","#251838","#5c2231");
    A.collines(65,"#170e22",145,.006,0);
    A.rond("#0a0817",0,152,640,104,0);
    for(let i=0;i<12;i++)A.fissure(0,141,245+alea(i)*360,i*TAU/12,.6+.4*t,"#ff7041");
    if(k===10){
      A.halo(0,110,440,"#ff431e",.6);
      A.griffe(-398,145,1.3,doux(.15,.55,t));A.griffe(349,156,1.6,doux(.32,.68,t));
      A.golem(0,mel(510,148,doux(.04,.77,t)),.82,doux(.45,.94,t));
      if(t<.68)A.debris(0,117,t*2,22,"#562630",620);
    }else sceau(t);
  }else if(k<=13){
    cite(k===12?t:1);
    if(k===12){
      const eveil=doux(.46,.79,t);
      for(const s of [-1,1])A.golem(s*431,204,.68,eveil);
    }else{
      const u=doux(0,.68,t);
      A.halo(0,64-145*u,250,"#6afafa",u);
      g.save();g.translate(0,64-145*u);g.scale(.15+u,.15+u);
      A.poly("#84eaff",[[0,-77],[43,0],[0,77],[-43,0]],2);
      A.poly("#268dcc",[[0,-77],[43,0],[0,19],[0,77],[-20,0]],0);
      A.poly("#ecffff",[[0,-77],[-20,0],[-43,0]],0);g.restore();
      moi(-220,200,.62);
    }
  }else if(k===14){
    A.village(false,false);
    if(t<.44){
      g.save();g.translate(420-430*t,137);g.scale(1,1-.94*doux(.29,.44,t));
      A.loup(0,0,.83,temps*7,{sens:-1,court:true});g.restore();
    }
    if(t>.34&&t<.67){
      const u=doux(.42,.66,t),x=mel(230,-266,u),y=125-Math.sin(u*Math.PI)*180;
      A.halo(x,y,82,"#81ffdc",.7);
      A.poly("#81ffe5",[[x-17,y],[x,y-26],[x+17,y],[x,y+21]],2);
    }
    moi(-330,174,.77);
    const q=doux(.57,.71,t);
    if(q>0){
      A.perso("gaspard",{x:175,y:174,sol:175,e:.73*q,id:"recitGaspard",pose:"montre"});
      for(let i=0;i<5;i++){
        const u=borne((t-.67-i*.032)*5);
        if(u>0&&u<1){const x=mel(140,-275,u),y=8-Math.sin(u*Math.PI)*130;
          A.halo(x,y,46,"#ffcc58",.6);A.rond("#ffdb62",x,y,6+Math.abs(Math.cos(u*10))*11,18,3)}
      }
    }
  }else{
    const v=doux(.15,.94,t);
    A.ciel("#121535","#565997","#feb16f");A.lune(-395,-136,53);
    for(const s of[-1,1]){
      g.save();g.scale(s,1);
      for(let i=0;i<5;i++){
        const x=210+i*180,y=-60-alea(i+2)*155;
        A.poly(s<0?"#416283":"#762e38",[[x-260,300],[x,y],[x+280,300]],0);
        A.poly(s<0?"#d3efff":"#ff8141",[[x-68,y+108],[x,y],[x+64,y+110],[x+6,y+58],[x-12,y+88]],0);
      }g.restore();
    }
    A.collines(205,"#141327",75,.005,0);
    A.dragon(70,127,.38+.065*v,v,doux(.4,.6,t),doux(.65,.94,t));
    moi(-286,193,.63);
  }
  g.restore();
  // Fermer brièvement le plan entre deux souvenirs sans toucher aux sous-titres.
  const ombre=g.createRadialGradient(0,0,160,0,0,Math.max(650,l));
  ombre.addColorStop(0,"#07051800");ombre.addColorStop(1,"#050311de");
  g.fillStyle=ombre;g.fillRect(-l,-h,2*l,2*h);
  for(let i=0;i<36;i++){
    const y=295-((S.t*(15+alea(i)*20)+alea(i+4)*615)%615);
    A.rond("#ffd395ac",(alea(20+i)-.5)*1430+10*Math.sin(i+S.t),y,1+alea(i)*2,2,0);
  }
  g.save();g.globalAlpha=1-doux(0,.26,Math.min(temps,duree-temps));A.plein("#080719");g.restore();
}
function portes(S){
  const g=A.ctx(),k=S.k,arrive=doux(0,S.d[0]-.2,S.t),x=A.mel(-1150,-300,1-(1-arrive)*(1-arrive)),roule=arrive<1;
  if(S.une("m"))S.bruit("moteur",.5);if(S.t>S.d[0]-.4&&S.une("p"))S.bruit("impact",.12);
  const fin=S.P.repliques.length-1;
  if(k>=8&&k<fin-1){souvenir(S);return}
  if(k<0)S.camera(A.mel(-260,0,arrive),90,.95,"p0");else if(k===0)S.camera(A.mel(60,110,doux(0,4,S.tl)),95,1,"p1");else if(k<fin)S.camera(k%2?110:60,k%2?85:100,A.mel(1.05,1.12,doux(0,4,S.tl)),k%2?"p2":"p1b");
  else if(k===fin)S.camera(A.mel(60,20,doux(.4,3.5,S.tl)),A.mel(90,-330,doux(.6,3.8,S.tl)),A.mel(1.05,.8,doux(.6,3.8,S.tl)),"pfin");else S.camera(A.mel(110,0,doux(0,3,S.tl)),90,A.mel(1.05,.88,doux(0,4,S.tl)),"p3");
  A.village(true,false);
  for(const s of[-1,1]){const px=A.mel(0,0,0)+s*640;A.poly("#3a2a22",[[px-22,330],[px+22,330],[px+18,-90],[px-18,-90]],6);A.halo(px,-110,170,"rgba(255,190,80,.6)");A.rond("#ffd878",px,-110,22,28,6)}
  const mont=k===fin?doux(1.6,4.95,S.tl):0,absorption=k===fin?doux(3.55,4.95,S.tl):0;
  const fondu=1-doux(.6,1,absorption);
  if(k===fin){const tx=document.getElementById("iTexte");if(tx)tx.classList.add("loin");if(S.tl>.6&&S.une("lointain")&&typeof sonLointain==="function")sonLointain()}else{const tx=document.getElementById("iTexte");if(tx)tx.classList.remove("loin")}
  if(k===fin&&S.tl>.9&&S.tl<6.3){const q=doux(.9,2.6,S.tl)*(1-doux(5.1,6.3,S.tl)),cy=-430,boum=doux(4.6,5.1,S.tl)*(1-doux(5.1,5.8,S.tl));
    g.save();g.globalCompositeOperation="source-over";
    for(let i=0;i<3;i++){g.save();g.globalAlpha=q*(.5-i*.12);g.strokeStyle=i?"#6a4aff":"#b49bff";g.lineWidth=5-i;g.beginPath();g.ellipse(20,cy,(64+i*18+Math.sin(S.t*3+i)*4)*q+2,(64+i*18)*q+2,S.t*.6*(i%2?1:-1),0,TAU);g.stroke();g.restore()}
    A.halo(20,cy,300*q+4,"rgba(110,60,255,.6)");A.rond("#04010a",20,cy,56*q,56*q,0);
    if(boum>0)A.halo(20,cy,500*boum+10,"rgba(220,200,255,.9)");
    g.restore()}
  g.globalAlpha=1;A.voiture(x,335-(roule?Math.abs(Math.sin(S.t*13))*4:0),.95,x/40,fondu,roule?()=>A.perso("passeur",{x:-10,y:-20,e:.5,id:"vitre2",pose:"volant",regard:.6,sol:-600}):null);
  if(!roule){
    const sorti=doux(S.d[0]-.1,S.d[0]+.9,S.t);
    // Centrer le corps dans l'orbe sans que le ressort des pieds retarde sa disparition.
    if(absorption<1){
      const taille=(1-.45*mont)*(1-absorption);
      g.save();
      g.globalAlpha=fondu;
      g.translate(20,A.mel(162,-430,mont));
      g.scale(taille,taille);
      g.translate(-20,-162);
      P(S,"passeur",{x:A.mel(-280,20,sorti),y:322,sol:324,ombre:1-doux(0,.15,mont),e:.86,pose:k===fin?(S.tl<.9?"salut":"montre"):k%2?"explique":"montre",regard:k===0?.7:0,marche:sorti<1});
      g.restore();
    }
    moi(A.mel(-40,330,doux(S.d[0]-.1,S.d[0]+1,S.t)),345+(S.t<S.d[0]+1.8?Math.abs(Math.sin(S.t*9))*-8:0),.78,1,0);
  }
  for(let i=0;i<14;i++){const u=(A.alea(i)*2400+S.t*(20+A.alea(i+1)*40))%2400-1200;g.globalAlpha=.1+(k===2?doux(2,3.4,S.tl)*.25:0);A.rond("#b8b0e0",u,300+A.alea(i+2)*90,190,42,0)}g.globalAlpha=1;
  S.ecran();

  if(k>=1&&k<=7){const M=MAISONS[k-1],q=doux(0,.45,S.tl),L=A.demi().l,H=A.demi().h,cx=Math.min(380,L-300),cy=-H*.31;
    g.save();g.globalAlpha=q;g.translate(cx,cy+(1-q)*-10);g.scale(1.34,1.34);
    A.poly("#1a1430",[[-210,-100],[210,-100],[210,100],[-210,100]],6);
    g.strokeStyle=M.c;g.lineWidth=4;g.strokeRect(-205,-95,410,190);
    const ph=typeof intro==="object"&&intro&&intro.photos&&intro.photos[M.id];
    if(ph){g.save();g.beginPath();g.rect(-198,-88,176,176);g.clip();g.drawImage(ph,-198,-88,176,176);g.restore();g.strokeStyle=M.c;g.lineWidth=2;g.strokeRect(-198,-88,176,176)}
    else{g.save();g.translate(-110,20);maisonCarte(g,M,S.t);g.restore()}
    g.textAlign="center";g.textBaseline="middle";g.fillStyle=M.c;g.font='700 30px "Teko",sans-serif';g.fillText(M.nom,95,-72,200);
    g.fillStyle="#e8e0ff";g.font='600 17px "Chakra Petch",sans-serif';M.sous.forEach((l,i)=>g.fillText(l,95,-44+i*20,200));
    /* le plan du village : un point montre où est la maison */
    g.fillStyle="#0c0a1c";g.beginPath();g.arc(110,38,52,0,TAU);g.fill();g.strokeStyle="#5a4a8a";g.lineWidth=2;g.stroke();
    for(const[x,z,c]of PLAN_V){g.fillStyle=c===M.c?M.c:"#5d5578";g.beginPath();g.arc(110+x*1.9,38+z*1.9,c===M.c?6+Math.sin(S.t*6)*1.5:3,0,TAU);g.fill()}
    g.fillStyle="#f2c14e";g.beginPath();g.arc(110,38,2.5,0,TAU);g.fill();g.restore()}
  if(k===fin-1){const q=doux(.8,1.3,S.tl),L=A.demi().l,H=A.demi().h,cx=Math.min(330,L-250),cy=-H*.56;g.save();g.globalAlpha=q;g.translate(cx,cy+(1-q)*-30);
    A.poly("#1a1430",[[-230,-70],[230,-70],[230,76],[-230,76]],6);g.textAlign="center";g.textBaseline="middle";g.fillStyle="#f2c14e";g.font='700 34px "Teko",sans-serif';g.fillText("PREMIÈRE MISSION",0,-42);
    g.fillStyle="#fff";g.font='600 27px "Chakra Petch",sans-serif';g.fillText("Abattre 3 monstres",0,8);g.fillText("Voir Aldric à la maison des quêtes",0,45,430);g.restore()}
}

return{soir,chute,cratere,terre,terres,matin,armes,armure,allie,citadelle,depart,route,volant,portes};
})();
