/* Le dessin animé de l'introduction : personnages manga articulés, décors et monstres, dessinés en direct.
   Repère : (0,0) au milieu de l'écran, le sol vers y=260. On voit au moins 1400 x 640 unités. */
const Anime=(()=>{
"use strict";
let g,T=0,dt=0,V={l:700,h:320};
const ENCRE="#1c1118",TAU=Math.PI*2;
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const doux=(a,b,v)=>{const k=borne((v-a)/(b-a));return k*k*(3-2*k)};
const mel=(a,b,k)=>a+(b-a)*k;
const alea=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- traits et aplats ---------- */
function forme(c,trace,trait=5,ferme=true){g.beginPath();trace();if(ferme)g.closePath();if(c){g.fillStyle=c;g.fill()}if(trait){g.lineWidth=trait;g.strokeStyle=ENCRE;g.lineJoin=g.lineCap="round";g.stroke()}}
const poly=(c,p,trait=5)=>forme(c,()=>p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)),trait);
const rond=(c,x,y,rx,ry=rx,trait=4,a=0)=>forme(c,()=>g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU),trait);
const ligne=(p,l=4,c=ENCRE)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=l;g.strokeStyle=c;g.lineCap=g.lineJoin="round";g.stroke()};
const courbe=(x1,y1,cx,cy,x2,y2,l=4,c=ENCRE)=>{g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);g.lineWidth=l;g.strokeStyle=c;g.lineCap="round";g.stroke()};
/* un bras, une jambe : deux bouts ronds reliés, plus larges à la racine */
function membre(a,b,r1,r2,c,ombre){
  const an=Math.atan2(b[1]-a[1],b[0]-a[0]),trace=()=>{g.arc(a[0],a[1],r1,an+Math.PI/2,an-Math.PI/2);g.arc(b[0],b[1],r2,an-Math.PI/2,an+Math.PI/2)};
  forme(c,trace,5);
  if(ombre){g.save();g.beginPath();trace();g.clip();ligne([[a[0]+r1*.7,a[1]+r1*.2],[b[0]+r2*.7,b[1]+r2*.2]],r2*1.1,ombre);g.restore();forme(null,trace,5)}
}
const degrade=(y1,y2,...c)=>{const d=g.createLinearGradient(0,y1,0,y2);c.forEach((k,i)=>d.addColorStop(i/(c.length-1),k));return d};
function halo(x,y,r,c,a=1){const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,"rgba(0,0,0,0)");g.save();g.globalAlpha*=a;g.globalCompositeOperation="lighter";g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const plein=c=>{g.fillStyle=c;g.fillRect(-3000,-2000,6000,4000)};

/* ---------- les personnages ---------- */
const QUI={
  gaspard:{peau:"#f0b98f",peauO:"#d18f69",cheveux:"#8a7560",cheveuxO:"#66543f",habit:"#3f7a58",habitO:"#2a5640",bas:"#5a4030",botte:"#33231a",oeil:"#5b3a1e",large:1.28,haut:1},
  marcel:{peau:"#e3ad86",peauO:"#c08664",cheveux:"#e9e6da",cheveuxO:"#bdb8a8",habit:"#667a42",habitO:"#47572c",bas:"#453a2e",botte:"#2c2018",oeil:"#4a6a7a",large:1.06,haut:.97},
  brunhild:{peau:"#eeb48c",peauO:"#cd8862",cheveux:"#d5521f",cheveuxO:"#9d3512",habit:"#8a2f2a",habitO:"#5e1c1b",bas:"#4a3426",botte:"#2f2018",oeil:"#2f8a4a",large:1.04,haut:1.03},
  passeur:{peau:"#d9d4c6",peauO:"#a8a294",cheveux:"#241c38",cheveuxO:"#140f22",habit:"#2a2140",habitO:"#171127",bas:"#171127",botte:"#0c0814",oeil:"#bfe8ff",large:1.02,haut:1.08},
  mireille:{peau:"#f7cbab",peauO:"#dc9f83",cheveux:"#b9b6cc",cheveuxO:"#8c88a6",habit:"#3a68a8",habitO:"#284a7c",bas:"#284a7c",botte:"#2a2230",oeil:"#6a48b0",large:.9,haut:.96}
};
/* angles des bras : 0 = le long du corps, positif = vers l'extérieur ; [épaule, coude] */
const POSES={
  repos:{g:[.14,.12],d:[.14,.12]},
  hanches:{g:[.72,-1.9],d:[.72,-1.9]},
  croises:{g:[.22,-1.95],d:[.3,-2.05]},
  explique:{g:[.75,1.25],d:[.75,1.25]},
  parle:{g:[.65,-1.8],d:[.55,1.75]},
  montre:{g:[.2,.2],d:[1.75,.12]},
  ciel:{g:[.5,.4],d:[2.55,.22]},
  surpris:{g:[1.35,1.2],d:[1.35,1.2]},
  peur:{g:[.55,2.55],d:[.55,2.55]},
  poing:{g:[.7,-1.9],d:[1.35,1.9]},
  leve:{g:[.3,.4],d:[2.45,.55]},
  hausse:{g:[.95,1.55],d:[.95,1.55]},
  chut:{g:[.2,.2],d:[.55,2.75]},
  tend:{g:[.7,-1.8],d:[1.15,.3]},
  brandit:{g:[2.55,.45],d:[2.55,.45]},
  lance:{g:[.7,.9],d:[1.55,-.1]},
  court:{g:[.9,1.7],d:[.9,1.7]},
  salut:{g:[.14,.12],d:[2.25,.75]},
  volant:{g:[.75,1.5],d:[.75,1.5]}
};
const EMO={
  calme:{sourcil:0,yeux:1,bouche:"sourire"},joie:{sourcil:.1,yeux:0,bouche:"rire"},surpris:{sourcil:.55,yeux:1.35,bouche:"o"},
  peur:{sourcil:.5,yeux:1.3,bouche:"crispe",goutte:1},colere:{sourcil:-.75,yeux:.85,bouche:"dents"},serieux:{sourcil:-.35,yeux:.72,bouche:"plat"},
  decide:{sourcil:-.45,yeux:1,bouche:"sourire"},malin:{sourcil:-.2,yeux:.7,bouche:"sourire",clin:1},triste:{sourcil:.35,yeux:.8,bouche:"plat"}
};
const acteurs={};
/* chaque valeur rejoint sa cible comme un ressort : les gestes claquent puis se posent, comme dans un animé */
function ressort(e,cle,cible,raideur=150,frein=17){
  if(e[cle]===undefined){e[cle]=cible;e[cle+"v"]=0}
  for(let i=0;i<3;i++){const h=Math.min(dt,.05)/3;e[cle+"v"]+=((cible-e[cle])*raideur-e[cle+"v"]*frein)*h;e[cle]+=e[cle+"v"]*h}
  return e[cle];
}
/* a = {x, y, e(échelle), pose, emo, bouche 0..1, regard -1..1, marche (vitesse), penche, saut, tenir, id} */
function perso(nom,a){
  const d=QUI[nom],id=a.id||nom,e=acteurs[id]||(acteurs[id]={}),P=POSES[a.pose||"repos"],E=EMO[a.emo||"calme"],ph=alea(nom.length*7)*6;
  const x=ressort(e,"x",a.x,a.vif||60,15),y=ressort(e,"y",a.y===undefined?260:a.y,90,16),ech=(a.e||1)*d.haut;
  const marche=a.marche||(Math.abs(e.xv||0)>60?1:0),cyc=T*11+ph;
  const souffle=Math.sin(T*2.4+ph),rebond=marche?Math.abs(Math.sin(cyc))*9:0;
  const penche=ressort(e,"penche",(a.penche||0)+(marche?borne((e.xv||0)/900,-.16,.16):0),120,13);
  const br={};
  for(const c of["g","d"]){
    let s=P[c][0],co=P[c][1];
    if(a.pose==="salut"&&c==="d"){co+=Math.sin(T*11)*.45}else if(a.bouche>.02&&c==="d"){s+=Math.sin(T*7+ph)*.16;co+=Math.sin(T*9.5+ph)*.26}else{s+=souffle*.025}
    if(a.agite){s+=Math.sin(T*16+(c==="g"?0:2))*.3;co+=Math.cos(T*14+(c==="g"?1:0))*.35}
    if(a.pose==="court"){s+=Math.sin(cyc+(c==="g"?0:Math.PI))*.7}
    br[c]=[ressort(e,"s"+c,s,190,17),ressort(e,"c"+c,co,190,15)];
  }
  const tour=ressort(e,"tour",a.regard||0,110,16),tete=ressort(e,"tete",(a.tete||0)+(a.bouche>.05?Math.sin(T*8+ph)*.05:Math.sin(T*1.3+ph)*.025),130,13);
  const vent=Math.sin(T*3+ph)*4+(a.vent||0)*40-(e.xv||0)*.05;
  g.save();
  /* l'ombre reste au sol */
  g.save();g.globalAlpha*=.3*(a.ombre??1);rond("#000",x,a.sol===undefined?262:a.sol,78*ech*d.large*(1-borne((260-y)/500)),13*ech,0);g.restore();
  g.translate(x,y-(a.saut||0));g.scale(ech*(a.miroir||1),ech);g.rotate(penche);g.translate(0,-rebond);
  const L=d.large,hy=-168,ey=-292+souffle*2.2,ty=-362+souffle*3;
  /* cheveux de dos */
  if(nom==="brunhild"){const b=Math.sin(T*2.6)*8+vent;forme(d.cheveuxO,()=>{g.moveTo(-52,ty);g.quadraticCurveTo(-92,ty+60,-66+b,ty+130);g.quadraticCurveTo(-30,ty+100,0,ty+40);g.quadraticCurveTo(40,ty+90,62+b*.6,ty+112);g.quadraticCurveTo(80,ty+40,50,ty)});}
  if(nom==="marcel"){forme(d.habitO,()=>{g.moveTo(-44,ey);g.quadraticCurveTo(-104-vent,hy,-86-vent*1.6,-40);g.lineTo(-40-vent,-70);g.lineTo(-10,-40);g.lineTo(44,-66);g.lineTo(76-vent*.6,-46);g.quadraticCurveTo(84,hy,44,ey)})}
  /* jambes */
  for(const s of[-1,1]){
    const lev=marche?Math.max(0,Math.sin(cyc+(s>0?0:Math.PI))):0,av=marche?Math.sin(cyc+(s>0?0:Math.PI)):0;
    const h=[s*26*L,hy],ge=[s*(30*L+(a.ecart||0)*.4)+av*14,hy+84-lev*22],pi=[s*(34*L+(a.ecart||0))+av*30,-12-lev*46];
    membre(h,ge,23*L,17,d.bas,"rgba(0,0,0,.25)");membre(ge,pi,17,13,d.bas,"rgba(0,0,0,.25)");
    forme(d.botte,()=>{g.moveTo(pi[0]-17,pi[1]-20);g.lineTo(pi[0]+17,pi[1]-20);g.lineTo(pi[0]+18,pi[1]+4);g.quadraticCurveTo(pi[0]+s*40,pi[1]+2,pi[0]+s*30,pi[1]+14);g.lineTo(pi[0]-18,pi[1]+14)});
  }
  /* torse */
  const torse=()=>{g.moveTo(-50*L,ey-6);g.quadraticCurveTo(0,ey-24,50*L,ey-6);g.quadraticCurveTo(42*L,ey+66,(nom==="gaspard"?54:38)*L,hy+8);g.quadraticCurveTo(0,hy+22,-(nom==="gaspard"?54:38)*L,hy+8);g.quadraticCurveTo(-42*L,ey+66,-50*L,ey-6)};
  forme(d.habit,torse);
  g.save();g.beginPath();torse();g.clip();g.fillStyle=d.habitO;g.fillRect(16*L,ey-30,80,170);
  if(nom==="gaspard"){poly("#cbb592",[[-20,ey-20],[20,ey-20],[0,ey+44]],4);poly("#7a4a28",[[-34,ey+54],[34,ey+54],[40,hy+40],[-40,hy+40]],4)}
  if(nom==="brunhild"){poly("#6a4226",[[-30,ey+26],[30,ey+26],[44,hy+40],[-44,hy+40]],4);ligne([[-30,ey+26],[-40,ey-20]],7);ligne([[30,ey+26],[40,ey-20]],7)}
  if(nom==="marcel"){poly("#8a6a44",[[-46,ey-14],[-32,ey-20],[34,hy+10],[18,hy+16]],4);ligne([[0,ey+10],[0,hy]],3,d.habitO)}
  if(nom==="mireille"){poly("#f2e6c8",[[-22,ey+34],[22,ey+34],[34,hy+40],[-34,hy+40]],4);poly("#f2e6c8",[[-26,ey-16],[0,ey+18],[26,ey-16],[0,ey-6]],3)}
  g.restore();forme(null,torse,5);
  /* ceinture */
  forme("#3a2416",()=>{g.moveTo(-44*L,hy-20);g.quadraticCurveTo(0,hy-10,44*L,hy-20);g.lineTo(45*L,hy-4);g.quadraticCurveTo(0,hy+8,-45*L,hy-4)},4);
  poly("#f2c14e",[[-11,hy-18],[11,hy-18],[11,hy],[-11,hy]],3);
  if(nom==="mireille")forme(d.habit,()=>{g.moveTo(-40,hy);g.lineTo(40,hy);g.quadraticCurveTo(76+vent*.4,-80,86+vent,-34);g.quadraticCurveTo(0,-14,-86+vent,-34);g.quadraticCurveTo(-76+vent*.4,-80,-40,hy)});
  if(nom==="mireille")poly("#f2e6c8",[[-24,hy],[24,hy],[42+vent*.5,-42],[-42+vent*.5,-42]],4);
  if(nom==="passeur"){ /* la grande robe en lambeaux */
    forme(d.habit,()=>{g.moveTo(-42,hy-12);g.lineTo(42,hy-12);g.quadraticCurveTo(68+vent*.4,-90,84+vent,4);for(let i=5;i>=-5;i--)g.lineTo(i*16+vent*.6+Math.sin(T*4+i)*5,(i&1)?-24:6);g.quadraticCurveTo(-68+vent*.4,-90,-42,hy-12)});
    courbe(-16,hy,-30+vent*.3,-90,-34+vent*.6,-20,5,d.habitO);courbe(20,hy,30+vent*.3,-90,40+vent*.6,-22,5,d.habitO);
    ligne([[-44,hy-12],[44,hy-12]],11,"#6a5a3a");ligne([[20,hy-10],[26+vent*.2,hy+56]],6,"#6a5a3a");
  }
  /* cou */
  membre([0,ey-8],[tour*3,ty+40],15,14,d.peau,d.peauO);
  /* bras */
  const mains={};
  for(const[c,s]of[["g",-1],["d",1]]){
    const[sh,co]=br[c],ep=[s*46*L,ey+10],coude=[ep[0]+s*Math.sin(sh)*66,ep[1]+Math.cos(sh)*66],main=[coude[0]+s*Math.sin(sh+co)*62,coude[1]+Math.cos(sh+co)*62];
    const gros=nom==="brunhild"?1.18:nom==="mireille"?.86:1;
    membre(ep,coude,20*gros,15*gros,d.habit,d.habitO);
    if(nom==="brunhild"){membre(coude,main,16,11,d.peau,d.peauO);membre(coude,[mel(coude[0],main[0],.22),mel(coude[1],main[1],.22)],18,17,"#5a3a24")}
    else{membre(coude,main,15*gros,11*gros,d.habit,d.habitO);membre([mel(coude[0],main[0],.74),mel(coude[1],main[1],.74)],[mel(coude[0],main[0],.9),mel(coude[1],main[1],.9)],13,13,nom==="mireille"?"#f2e6c8":"#3a2416")}
    const an=Math.atan2(main[1]-coude[1],main[0]-coude[0]);
    mains[c]=[main[0]+Math.cos(an)*10,main[1]+Math.sin(an)*10,an];
  }
  for(const c of["g","d"]){
    const[mx,my,an]=mains[c],tenu=a.tenir&&a.tenir[c];
    if(tenu){g.save();g.translate(mx,my);objet(tenu,an,c==="g"?-1:1);g.restore()}
    rond(d.peau,mx,my,13,14,4,an);
    if((a.pose==="montre"||a.pose==="chut"||a.pose==="ciel")&&c==="d")membre([mx,my],[mx+Math.cos(a.pose==="chut"?-1.57:an)*24,my+Math.sin(a.pose==="chut"?-1.57:an)*24],6,5,d.peau);
    else ligne([[mx+Math.cos(an+.5)*9,my+Math.sin(an+.5)*9],[mx+Math.cos(an+.5)*14,my+Math.sin(an+.5)*14]],3);
  }
  /* épaulettes et cols par-dessus les bras */
  if(nom==="marcel")forme(d.habit,()=>{g.moveTo(-62,ey+14);g.quadraticCurveTo(-58,ey-22,-6,ey-12);g.quadraticCurveTo(-30,ey+2,-62,ey+14)});
  if(nom==="gaspard")for(const s of[-1,1])poly(d.habitO,[[s*8,ey-14],[s*48,ey-4],[s*20,ey+28]],4);
  g.translate(tour*5,ty);g.rotate(tete);tetePerso(nom,d,E,tour,a.bouche||0,vent,e);
  g.restore();
}
function tetePerso(nom,d,E,tour,bouche,vent,e){
  const tx=tour*15,vieux=nom==="marcel";
  if(nom==="passeur"){ /* rien qu'une capuche, l'ombre et deux lueurs */
    forme(d.habit,()=>{g.moveTo(-72,40);g.bezierCurveTo(-92,-60,-40,-92,6+vent*.3,-118);g.bezierCurveTo(30,-86,92,-60,72,40);g.quadraticCurveTo(0,72,-72,40)});
    forme("#07040e",()=>{g.moveTo(-50+tx,28);g.bezierCurveTo(-64+tx,-62,64+tx,-62,50+tx,28);g.quadraticCurveTo(tx,66,-50+tx,28)},5);
    forme(d.peauO,()=>{g.moveTo(-23+tx,26);g.quadraticCurveTo(tx,30,23+tx,26);g.lineTo(13+tx,45+bouche*9);g.quadraticCurveTo(tx,52+bouche*11,-13+tx,45+bouche*9)},3);
    if(bouche>.06)rond("#07040e",tx,37+bouche*4,11,2+bouche*9,0);else ligne([[-13+tx,37],[13+tx,37]],2.5);
    for(const k of[-7,0,7])ligne([[tx+k,31],[tx+k,35]],2);
    const vif=E.yeux<.5?.25:Math.max(.55,Math.min(1.3,E.yeux));
    for(const s of[-1,1]){halo(s*20+tx,-6,46,"rgba(150,215,255,.85)",.8+Math.sin(T*3)*.2);forme("#eafaff",()=>g.ellipse(s*20+tx,-6,11,4.5*vif,s*.3,0,TAU),0)}
    courbe(-60,-30,-30,-78,4,-92,4,d.habitO);
    return;
  }
  /* oreilles */
  for(const s of[-1,1])rond(d.peau,s*49-tour*6,6,9,14,4);
  const visage=()=>{g.moveTo(-50,-8);g.bezierCurveTo(-52,-62,52,-62,50,-8);g.bezierCurveTo(50,24,34+tx*.4,46,tx*.6,nom==="mireille"||nom==="brunhild"?57:55);g.bezierCurveTo(-34+tx*.4,46,-50,24,-50,-8)};
  forme(d.peau,visage);
  g.save();g.beginPath();visage();g.clip();g.fillStyle=d.peauO;g.beginPath();g.ellipse(58-tour*30,6,26,62,0,0,TAU);g.fill();g.beginPath();g.ellipse(0,-42,56,22,0,0,TAU);g.fill();g.restore();
  /* clignements */
  if(e.cligne===undefined)e.cligne=1+Math.random()*3;e.cligne-=dt;if(e.cligne<-.13)e.cligne=1.6+Math.random()*3.5;
  const ferme=e.cligne<0,ouvert=ressort(e,"yeux",E.yeux,200,20),sc=ressort(e,"sourcil",E.sourcil,200,18);
  for(const s of[-1,1]){
    const ox=s*21+tx,oy=2,clin=E.clin&&s>0;
    if(ferme||ouvert<.15||clin){courbe(ox-13,oy+2,ox,oy+(ouvert<.15||clin?-11:8),ox+13,oy+2,5)}
    else{
      const h=13.5*Math.min(1.35,ouvert),petit=E.yeux>1.2?.62:1;
      forme("#fff",()=>{g.moveTo(ox-14,oy-h*.35);g.quadraticCurveTo(ox,oy-h*1.25,ox+14,oy-h*.35);g.quadraticCurveTo(ox+12,oy+h,ox,oy+h);g.quadraticCurveTo(ox-12,oy+h,ox-14,oy-h*.35)},2.5);
      g.save();g.beginPath();g.ellipse(ox,oy,15,h*1.02,0,0,TAU);g.clip();
      const ix=ox+tour*3.5;rond(d.oeil,ix,oy+1,9.5*petit,12.5*petit,2);rond(ENCRE,ix,oy+2,4.5*petit,6.5*petit,0);
      rond("#fff",ix-3.5,oy-5,3.6,4.2,0);rond("rgba(255,255,255,.8)",ix+3,oy+6,1.8,1.8,0);g.restore();
      courbe(ox-15,oy-h*.34,ox,oy-h*1.34,ox+15,oy-h*.34,6);
      if(nom==="mireille"||nom==="brunhild")ligne([[ox+s*13,oy-h*.45],[ox+s*19,oy-h*.75]],3.5);
    }
    /* sourcils : ils font toute l'expression */
    const by=-22-Math.max(0,sc)*14-(ouvert>1.2?5:0);
    forme(vieux?d.cheveux:nom==="mireille"?d.cheveuxO:d.cheveuxO,()=>{g.moveTo(ox-s*13,by-sc*11);g.quadraticCurveTo(ox,by-7,ox+s*17,by+sc*5);g.lineTo(ox+s*16,by+6+sc*5);g.quadraticCurveTo(ox,by+1,ox-s*13,by+7-sc*11)},vieux||nom==="gaspard"?3.5:2.5);
  }
  ligne([[tx+2,12],[tx+6,21],[tx,23]],3);
  if(vieux){ligne([[-34+tx,-16],[-25+tx,22]],3.5,"#9a5a4a");ligne([[-34+tx,24],[-24+tx,30]],2,d.peauO);ligne([[26+tx,26],[35+tx,21]],2,d.peauO)}
  if(nom==="mireille"||nom==="brunhild")for(const s of[-1,1])for(let i=0;i<3;i++)ligne([[s*(27+i*6)+tx*.7,19],[s*(24+i*6)+tx*.7,25]],1.8,"#e2786a");
  if(nom==="brunhild")rond("rgba(60,40,30,.35)",-28+tx,24,8,4,0,-.4);
  /* barbe et moustache avant la bouche */
  if(nom==="gaspard"){forme(d.cheveux,()=>{g.moveTo(-50,4);g.quadraticCurveTo(-62,52,-34+tx*.4,68);g.lineTo(-16+tx*.6,62);g.lineTo(tx*.7,84+bouche*8);g.lineTo(17+tx*.6,62);g.lineTo(35+tx*.4,69);g.quadraticCurveTo(62,50,50,4);g.quadraticCurveTo(38,32,tx,30);g.quadraticCurveTo(-38,32,-50,4)})}
  const mx=tx*.9,my=nom==="gaspard"?41:36;
  if(bouche>.06){
    const w=(E.bouche==="dents"||E.bouche==="crispe"||E.bouche==="rire"?17:11)+bouche*4,h=3+bouche*(E.bouche==="o"?20:15);
    forme("#5a1620",()=>{g.moveTo(mx-w,my-2);g.quadraticCurveTo(mx,my-5,mx+w,my-2);g.quadraticCurveTo(mx+w*.7,my+h*1.5,mx,my+h*1.5);g.quadraticCurveTo(mx-w*.7,my+h*1.5,mx-w,my-2)},3.5);
    if(h>8){rond("#e86a72",mx,my+h*1.05,w*.5,h*.3,0);poly("#fff",[[mx-w*.78,my-1],[mx+w*.78,my-1],[mx+w*.6,my+3],[mx-w*.6,my+3]],0)}
  }else if(E.bouche==="o")rond("#5a1620",mx,my+4,8,11,3.5);
  else if(E.bouche==="dents"||E.bouche==="crispe"){const t=E.bouche==="crispe"?Math.sin(T*40):0;poly("#fff",[[mx-17,my-1+t],[mx+17,my-1-t],[mx+13,my+11],[mx-13,my+11]],3.5);ligne([[mx-15,my+5],[mx+15,my+5]],2)}
  else if(E.bouche==="rire")forme("#5a1620",()=>{g.moveTo(mx-18,my-3);g.lineTo(mx+18,my-3);g.quadraticCurveTo(mx,my+27,mx-18,my-3)},3.5);
  else if(E.bouche==="plat")ligne([[mx-10,my+3],[mx+10,my+3]],4);
  else courbe(mx-13,my,mx,my+11,mx+13,my-1,4);
  if(nom==="gaspard"||vieux)forme(d.cheveux,()=>{g.moveTo(mx,my-12);g.quadraticCurveTo(mx-20,my-18,mx-(vieux?34:40),my+(vieux?10:2));g.quadraticCurveTo(mx-18,my+2,mx,my-4);g.quadraticCurveTo(mx+18,my+2,mx+(vieux?34:40),my+(vieux?10:2));g.quadraticCurveTo(mx+20,my-18,mx,my-12)},3.5);
  /* coiffures */
  if(nom==="gaspard"){
    const b=Math.sin(T*3.3)*5+vent;
    forme("#c8402f",()=>{g.moveTo(30,-54);g.quadraticCurveTo(62+b,-138,104+b,-126);g.quadraticCurveTo(72+b*.6,-100,50,-48)},4);
    rond("#4a3628",0,-42,86,19,5,-.05);
    forme("#5c4432",()=>{g.moveTo(-48,-44);g.bezierCurveTo(-52,-122,52,-122,48,-46);g.quadraticCurveTo(0,-32,-48,-44)});
    forme("#c8402f",()=>{g.moveTo(-48,-56);g.quadraticCurveTo(0,-44,49,-58);g.lineTo(48,-46);g.quadraticCurveTo(0,-32,-48,-44)},3.5);
    for(const s of[-1,1])forme(d.cheveux,()=>{g.moveTo(s*46,-36);g.quadraticCurveTo(s*64,-6,s*52,18);g.lineTo(s*44,-6)},4);
  }else if(vieux){
    forme(d.cheveux,()=>{g.moveTo(-52,8);g.quadraticCurveTo(-72,-34,-46,-58);g.lineTo(-58-vent*.3,-70);g.quadraticCurveTo(-20,-94,4,-72);g.quadraticCurveTo(28,-94,58,-66);g.lineTo(46,-58);g.quadraticCurveTo(70,-34,52,8);g.quadraticCurveTo(50,-34,28,-44);g.quadraticCurveTo(16,-24,6,-42);g.quadraticCurveTo(-10,-26,-22,-44);g.quadraticCurveTo(-48,-36,-52,8)});
    courbe(-30,-66,-8,-76,4,-66,3,d.cheveuxO);courbe(14,-72,34,-72,44,-58,3,d.cheveuxO);
  }else if(nom==="brunhild"){
    const b=Math.sin(T*3)*6+vent*.7;
    forme(d.cheveux,()=>{g.moveTo(-54,14);g.quadraticCurveTo(-72,-76,0,-70);g.quadraticCurveTo(74,-72,54,14);g.lineTo(44,-20);g.quadraticCurveTo(38,-30,30,-20);g.quadraticCurveTo(24,-48,8,-36);g.quadraticCurveTo(2,-48,-8,-20);g.quadraticCurveTo(-20,-44,-30,-18);g.quadraticCurveTo(-40,-34,-44,-4)});
    courbe(-36,-52,-6,-66,30,-54,4,"#f08a48");
    for(let i=0;i<6;i++){const k=i/5;rond(i%2?d.cheveux:d.cheveuxO,52+k*16+b*k*1.6,8+i*25,18-i*1.6,17-i,4,.5)}
    rond("#f2c14e",70+b*1.6,156,10,8,3);
    forme("#3a2416",()=>{g.moveTo(-52,-32);g.quadraticCurveTo(0,-56,52,-32);g.lineTo(51,-20);g.quadraticCurveTo(0,-42,-51,-20)},3.5);
  }else{
    rond(d.cheveux,0,-72,30,27,5);ligne([[-42,-92],[40,-56]],6,"#f2c14e");rond("#c8402f",-42,-92,7,7,3);
    forme(d.cheveux,()=>{g.moveTo(-53,30);g.quadraticCurveTo(-68,-66,0,-60);g.quadraticCurveTo(70,-64,53,30);g.quadraticCurveTo(40,6,44,-18);g.quadraticCurveTo(14,-22,-6,-44);g.quadraticCurveTo(-10,-20,-44,-10);g.quadraticCurveTo(-42,12,-53,30)});
    courbe(-34,-44,-8,-56,22,-46,3.5,"#dedcf0");
    for(const s of[-1,1]){g.beginPath();g.arc(s*21+tx,4,21,0,TAU);g.lineWidth=3;g.strokeStyle="#c89a3a";g.stroke()}ligne([[tx-4,2],[tx+4,2]],3,"#c89a3a");
  }
  /* signes manga */
  if(E.goutte){const y=((T*40)%26);forme("#9fdcff",()=>{g.moveTo(56,-42+y);g.quadraticCurveTo(70,-18+y,58,-14+y);g.quadraticCurveTo(44,-18+y,56,-42+y)},3)}
  if(E===EMO.colere){g.save();g.translate(44,-66);const k=1+Math.sin(T*12)*.15;g.scale(k,k);for(let i=0;i<4;i++){g.rotate(TAU/4);courbe(5,-16,6,-6,16,-5,5,"#d8362c")}g.restore()}
  if(E===EMO.surpris)for(let i=0;i<3;i++)ligne([[-70-i*5,-60+i*16],[-90-i*7,-74+i*22]],5);
}
/* ce qu'on tient dans la main */
function objet(q,an,s){
  if(q==="pistolet"){g.scale(s,1);poly("#8a96a8",[[-6,-26],[62,-26],[62,-6],[12,-6],[6,18],[-12,18]],4);ligne([[16,-18],[54,-18]],3,"#d6dde6");poly("#5a3a24",[[-8,-6],[10,-6],[4,26],[-14,26]],4)}
  else if(q==="marteau"){g.rotate(an);membre([-14,0],[74,0],7,7,"#7a5230");poly("#8a909c",[[68,-34],[104,-34],[104,34],[68,34]],5);poly("#c4cad4",[[72,-30],[82,-30],[82,30],[72,30]],0)}
  else if(q==="lanterne"){const b=Math.sin(T*3)*.18;g.rotate(b);ligne([[0,0],[0,22]],5);halo(0,52,130,"rgba(255,190,80,.75)",.85);poly("#3a2a18",[[-17,22],[17,22],[13,30],[-13,30]],4);poly("#ffd878",[[-15,30],[15,30],[18,72],[-18,72]],4);poly("#3a2a18",[[-20,72],[20,72],[16,82],[-16,82]],4)}
  else if(q==="torche"){membre([0,30],[0,-58],7,8,"#6a4426");flamme(0,-62,.75);halo(0,-90,190,"rgba(255,150,50,.7)",.8)}
  else if(q==="fourche"){ligne([[0,60],[0,-90]],8,"#6a4426");for(const dx of[-18,0,18])ligne([[dx,-90],[dx,-128]],6,"#b8c0cc");ligne([[-20,-90],[20,-90]],6,"#b8c0cc")}
}
function flamme(x,y,e=1){
  for(const[c,k,v]of[["#e8481c",1,9],["#ff9a24",.68,13],["#ffe27a",.38,17]]){
    const s=Math.sin(T*v+x),s2=Math.cos(T*v*1.3+x);
    forme(c,()=>{g.moveTo(x-34*k*e,y);g.bezierCurveTo(x-52*k*e,y-40*k*e,x-10*e+s*10,y-48*k*e,x+s2*14*k*e,y-(112+s*14)*k*e);g.bezierCurveTo(x+8*e,y-58*k*e,x+52*k*e,y-44*k*e,x+34*k*e,y);g.quadraticCurveTo(x,y+14*k*e,x-34*k*e,y)},k===1?4:0);
  }
}

/* ---------- les décors ---------- */
function ciel(c1,c2,c3){g.fillStyle=degrade(-620,240,c1,c2,c3);g.fillRect(-3000,-2000,6000,2300)}
function etoiles(n=90){for(let i=0;i<n;i++){const s=1+alea(i)*2.4;g.globalAlpha=.4+.6*Math.abs(Math.sin(T*(1+alea(i+3))+i));rond("#fff",-1100+alea(i+1)*2200,-640+alea(i+2)*620,s,s,0)}g.globalAlpha=1}
function lune(x,y,r=70,c="#fdf3cf"){halo(x,y,r*3.4,"rgba(200,220,255,.45)");rond(c,x,y,r,r,0);rond("rgba(150,140,120,.22)",x-r*.3,y-r*.2,r*.22,r*.18,0);rond("rgba(150,140,120,.22)",x+r*.25,y+r*.3,r*.3,r*.24,0)}
function nuages(y,c,v=12){for(let i=0;i<5;i++){const x=((alea(i)*2600+T*v*(1+alea(i+9)))%2600)-1300,yy=y+alea(i+4)*130;g.fillStyle=c;g.beginPath();for(let j=0;j<6;j++)g.ellipse(x+j*46,yy-Math.sin(j*.63)*26,52,26,0,0,TAU);g.fill()}}
function collines(y,c,amp,f,dec=0){forme(c,()=>{g.moveTo(-2000,900);for(let x=-2000;x<=2000;x+=80)g.lineTo(x,y-Math.abs(Math.sin((x+dec)*f))*amp-Math.sin((x+dec)*f*2.7)*amp*.3);g.lineTo(2000,900)},0)}
function sapins(y,c,pas,h,dec=0){for(let i=0;i<Math.ceil(3200/pas);i++){const x=-1600+i*pas+alea(i+dec)*pas*.6,hh=h*(.7+alea(i*3+dec)*.6),b=Math.sin(T*1.1+i)*3;poly(c,[[x-hh*.3,y],[x-hh*.12,y-hh*.36],[x-hh*.22,y-hh*.36],[x-hh*.07,y-hh*.66],[x-hh*.14,y-hh*.66],[x+b,y-hh],[x+hh*.14,y-hh*.66],[x+hh*.07,y-hh*.66],[x+hh*.22,y-hh*.36],[x+hh*.12,y-hh*.36],[x+hh*.3,y]],0)}}
function maison(x,y,l,h,mur,toit,allume=true){
  poly(mur,[[x-l/2,y],[x+l/2,y],[x+l/2,y-h],[x-l/2,y-h]],4);poly("rgba(0,0,0,.22)",[[x+l*.18,y],[x+l/2,y],[x+l/2,y-h],[x+l*.18,y-h]],0);
  poly(toit,[[x-l*.66,y-h+6],[x,y-h-h*.72],[x+l*.66,y-h+6]],5);ligne([[x-l*.66,y-h+6],[x+l*.66,y-h+6]],9);
  for(const dx of[-.26,.26]){if(allume)halo(x+l*dx,y-h*.55,58,"rgba(255,190,80,.45)");poly(allume?"#ffd878":"#2a2a3a",[[x+l*dx-19,y-h*.72],[x+l*dx+19,y-h*.72],[x+l*dx+19,y-h*.4],[x+l*dx-19,y-h*.4]],4);ligne([[x+l*dx,y-h*.72],[x+l*dx,y-h*.4]],3);ligne([[x+l*dx-19,y-h*.56],[x+l*dx+19,y-h*.56]],3)}
  poly("#4a2a1a",[[x-20,y],[x+20,y],[x+20,y-h*.34],[x,y-h*.42],[x-20,y-h*.34]],4);
}
function village(nuit,casse){
  ciel(...(nuit?["#070a24","#1b2257","#4a3b7a"]:["#4a9ae0","#9ad4f4","#ffe2b0"]));
  if(nuit){etoiles();lune(470,-330)}else nuages(-400,"rgba(255,255,255,.85)");
  collines(70,nuit?"#171a42":"#7ab0c8",180,.0032);sapins(110,nuit?"#10163a":"#3f7a6a",90,190,3);
  const m=nuit?["#4a3c64","#3c4a68","#5a3a52"]:["#f0d8a8","#cfe0e8","#e8c0a0"],t=nuit?["#3a1c3c","#1c2a48","#44202a"]:["#c8503a","#3a6a8a","#8a4a6a"];
  maison(-600,170,230,150,m[0],t[0],nuit);maison(610,160,250,170,m[1],t[1],nuit&&!casse);maison(-230,120,170,110,m[2],t[2],nuit);maison(270,115,180,105,m[0],t[1],nuit&&!casse);
  if(casse){poly(t[0],[[-650,40],[-540,-30],[-505,60]],4);for(let i=0;i<8;i++)ligne([[560+i*22,20-alea(i)*130],[600+i*16,60-alea(i+2)*90]],9,"#3a2418")}
  g.fillStyle=degrade(100,700,nuit?"#2c2b52":"#a8c466",nuit?"#141230":"#5a7a34");g.fillRect(-2000,108,4000,900);
  forme(nuit?"#453a5c":"#e0b878",()=>{g.moveTo(-90,108);g.lineTo(90,108);g.quadraticCurveTo(300,320,620,800);g.lineTo(-620,800);g.quadraticCurveTo(-300,320,-90,108)},0);
  for(let i=0;i<60;i++){const x=-1100+alea(i+40)*2200,y=170+alea(i+41)*300,b=Math.sin(T*2+i)*4;courbe(x,y,x+b*.5,y-12,x+b,y-20,3,nuit?"#4a4a82":"#6a9a3a")}
}
function feu(x=0,y=300,e=1){
  halo(x,y-60,460*e,"rgba(255,140,50,.55)",.8+Math.sin(T*13)*.12);
  membre([x-62*e,y+8],[x+52*e,y-16*e],13*e,13*e,"#5a3420");membre([x+62*e,y+8],[x-52*e,y-16*e],13*e,13*e,"#4a2a18");
  flamme(x,y-8,1.15*e);
  for(let i=0;i<9;i++)rond("#7a7890",x-84*e+i*21*e,y+16+Math.sin(i*2)*4,15*e,11*e,4);
  for(let i=0;i<14;i++){const k=(T*(.35+alea(i)*.4)+alea(i+5))%1;g.globalAlpha=1-k;rond("#ffd060",x+Math.sin(i*7+T*2)*(20+k*60),y-60-k*330,3.5,3.5,0);g.globalAlpha=1}
}

/* ---------- les monstres ---------- */
const lueurs=(x,y,c,r=7,ecart=18,incl=.3)=>{for(const s of[-1,1]){halo(x+s*ecart,y,r*5,c);forme("#fff",()=>g.ellipse(x+s*ecart,y,r*1.3,r*.62,s*incl,0,TAU),0);rond(c,x+s*ecart,y,r*.6,r*.6,0)}};
/* loup mutant : court, bondit ou reste à l'affût */
function loup(x,y,e,ph,o={}){
  g.save();g.translate(x,y);g.scale(e*(o.sens||1),e);if(o.angle)g.rotate(o.angle);
  const c=o.c||"#241a34",c2="#171022",run=o.court?Math.sin(ph):Math.sin(ph*.25)*.12,run2=o.court?Math.sin(ph+2.2):-run;
  membre([-60,-70],[-86+run2*46,-4],19,7,c2);membre([42,-78],[66+run2*-46,-4],17,7,c2);
  forme(c,()=>{g.moveTo(-92,-74);g.quadraticCurveTo(-150,-90+run*20,-170,-140+run*26);g.quadraticCurveTo(-120,-112,-84,-104);
    g.lineTo(-58,-134);g.lineTo(-40,-112);g.lineTo(-14,-148);g.lineTo(4,-118);g.lineTo(34,-156);g.lineTo(46,-124);g.lineTo(72,-168);g.lineTo(84,-136);
    g.lineTo(104,-176);g.lineTo(116,-138);g.lineTo(168,-112);g.lineTo(162,-94);g.lineTo(122,-90);g.lineTo(150,-70);g.lineTo(112,-66);g.quadraticCurveTo(80,-40,30,-54);g.quadraticCurveTo(-30,-40,-92,-74)});
  poly("#e8e0d0",[[122,-90],[130,-76],[138,-90],[146,-80],[152,-92]],2);
  membre([-48,-62],[-34+run*52,-2],23,8,c);membre([54,-72],[40+run*-52,-2],20,8,c);
  for(const px of[-34+run*52,40+run*-52])for(let i=0;i<3;i++)ligne([[px+i*7-4,0],[px+i*7+4,9]],3,"#e8e0d0");
  lueurs(124,-118,o.oeil||"#ff3a2a",5,9,.4);
  g.restore();
}
function scorpion(x,y,e,frappe){
  g.save();g.translate(x,y);g.scale(e,e);const c="#4a1c10",c2="#6a2a14";
  for(const s of[-1,1])for(let i=0;i<3;i++){const k=Math.sin(T*6+i*2+s)*8;ligne([[s*(40+i*26),-50],[s*(130+i*40),-104+k],[s*(170+i*46),0]],17);ligne([[s*(40+i*26),-50],[s*(130+i*40),-104+k],[s*(170+i*46),0]],10,c)}
  let px=0,py=-80;const k=frappe;
  for(let i=0;i<8;i++){const u=i/7,nx=Math.sin(u*2.6)*(90-k*40)+Math.sin(T*2+u*3)*10,ny=-90-u*230+Math.pow(u,3)*k*200;membre([px,py],[nx,ny],30-i*2.2,28-i*2.2,i%2?c:c2);px=nx;py=ny}
  forme("#1c0c08",()=>{g.moveTo(px-22,py);g.quadraticCurveTo(px+8,py+22,px-14,py+74+k*60);g.quadraticCurveTo(px+34,py+20,px+20,py-12)});
  halo(px-12,py+70+k*60,60,"rgba(130,255,70,.9)");
  rond(c2,0,-62,104,56,6);rond(c,0,-84,70,34,4);
  for(const s of[-1,1]){const o=.25+Math.abs(Math.sin(T*3+s))*.35;membre([s*84,-60],[s*190,-118],24,20,c);g.save();g.translate(s*216,-140);g.scale(s,1);
    for(const q of[-1,1])forme(c2,()=>{g.moveTo(-24,0);g.quadraticCurveTo(36,q*-72,92,q*-8*o*3);g.quadraticCurveTo(40,q*-20*o,-10,q*10)},5);g.restore()}
  lueurs(0,-70,"#8aff30",9,26,-.3);
  g.restore();
}
function yeti(x,y,e,leve){
  g.save();g.translate(x,y);g.scale(e,e);const c="#dfeaf6",o="#9fb4cc",s=Math.sin(T*2)*6;
  for(const q of[-1,1])membre([q*60,-110],[q*96,0],46,36,o);
  forme(c,()=>{g.moveTo(-100,-90);g.quadraticCurveTo(-190,-230,-110,-310+s);for(let i=0;i<7;i++){g.lineTo(-90+i*30,-330-((i+1)%2)*26+s)}g.quadraticCurveTo(190,-230,100,-90);for(let i=0;i<6;i++)g.lineTo(80-i*32,-70-(i%2)*24);g.closePath()});
  for(const q of[-1,1]){const coude=[q*(180+leve*20),-190-leve*130],main=[q*(190+leve*-40),-40-leve*350];membre([q*104,-260+s],coude,54,38,c,o);membre(coude,main,38,50,c,o);for(let i=-1;i<=1;i++)poly("#38404e",[[main[0]+i*24-9,main[1]+40],[main[0]+i*24,main[1]+80],[main[0]+i*24+9,main[1]+40]],4)}
  rond("#7a90b0",0,-300+s,70,62,5);
  forme("#2a1420",()=>g.ellipse(0,-272+s,34,20+leve*26,0,0,TAU));
  for(const q of[-1,1]){poly("#fff",[[q*24-7,-288+s],[q*24,-262+s],[q*24+7,-288+s]],3);forme("#e8d8b0",()=>{g.moveTo(q*52,-340+s);g.quadraticCurveTo(q*140,-372,q*118,-448);g.quadraticCurveTo(q*102,-384,q*34,-366+s)})}
  lueurs(0,-322+s,"#40c8ff",9,26,.45);
  g.restore();
}
function golem(x,y,e,leve){
  g.save();g.translate(x,y);g.scale(e,e);const c="#2a1a1a",s=Math.sin(T*1.7)*6,l=.7+Math.sin(T*5)*.25;
  halo(0,-220,420,"rgba(255,90,20,.6)",l);
  for(const q of[-1,1])poly(c,[[q*36,-130],[q*100,-140],[q*128,0],[q*44,0]],6);
  poly(c,[[-90,-120],[-160,-290+s],[-90,-350+s],[0,-330+s],[100,-360+s],[164,-282+s],[88,-118]],6);
  for(const q of[-1,1]){const coude=[q*230,-240-leve*90],m=[q*(240-leve*40),-90-leve*300];poly(c,[[q*130,-300+s],[q*170,-340+s],[coude[0]+q*30,coude[1]],[coude[0]-q*30,coude[1]+40]],6);membre(coude,m,40,66,c);
    for(let i=0;i<3;i++)ligne([[m[0]-30+i*26,m[1]-30],[m[0]-20+i*24,m[1]+34]],7,"#ff8a1a")}
  for(const p of[[[-90,-300],[-40,-240],[-70,-180],[-20,-130]],[[80,-320],[30,-250],[62,-200],[40,-140]],[[-40,-240],[30,-250]]]){ligne(p,13,"#ff6a10");ligne(p,5,"#ffd860")}
  poly(c,[[-52,-330+s],[-44,-412+s],[0,-430+s],[48,-408+s],[54,-330+s]],6);lueurs(0,-380+s,"#ffb020",9,22,.35);
  forme("#ff8a1a",()=>{g.moveTo(-26,-352+s);g.lineTo(-10,-340+s);g.lineTo(2,-354+s);g.lineTo(14,-340+s);g.lineTo(28,-354+s);g.lineTo(18,-330+s);g.lineTo(-18,-330+s)},0);
  g.restore();
}
/* griffe qui jaillit du sol */
function griffe(x,y,e,sortie){
  if(sortie<=0)return;g.save();g.translate(x,y);g.scale(e,e);
  g.beginPath();g.rect(-200,-600,400,600);g.clip();g.translate(0,(1-sortie)*190);g.rotate(Math.sin(T*9+x)*.08);
  membre([0,60],[0,-70],30,23,"#2a1c3c");
  for(let i=-2;i<=2;i++){const a=i*.42+Math.sin(T*7+i)*.06,bx=Math.sin(a)*76,by=-70-Math.cos(a)*76;membre([0,-70],[bx,by],13,9,"#2a1c3c");poly("#f0e8d8",[[bx-9,by],[bx+Math.sin(a)*48+Math.cos(a)*10,by-Math.cos(a)*44],[bx+9,by]],3)}
  g.restore();
}
function fissure(x,y,l,a,k,c="#7dff5a"){
  if(k<=0)return;const p=[[x,y]];let px=x,py=y;
  for(let i=1;i<=7*borne(k);i++){px+=Math.cos(a)*l/7+(alea(i+x)-.5)*44;py+=Math.sin(a)*l/7*.35+(alea(i*3+x)-.5)*22;p.push([px,py])}
  ligne(p,17,ENCRE);ligne(p,8,c);ligne(p,3,"#fff");
}
function debris(x,y,k,n=16,c="#6a5040",force=520){
  if(k<=0||k>2)return;for(let i=0;i<n;i++){const a=-Math.PI*(.12+alea(i+x)*.76),v=force*(.45+alea(i*2+x)),px=x+Math.cos(a)*v*k,py=y+Math.sin(a)*v*k+620*k*k,r=7+alea(i+7)*17;
    g.save();g.translate(px,py);g.rotate(k*9*(alea(i)-.5));poly(c,[[-r,-r*.4],[0,-r],[r,0],[r*.3,r*.8]],3.5);g.restore()}
}

/* ---------- effets de manga ---------- */
function concentration(a=1,c="#fff",cx=0,cy=0){
  g.save();g.globalAlpha=a;const im=Math.floor(T*14);
  for(let i=0;i<72;i++){const an=i/72*TAU+alea(i+im)*.08,r=Math.max(V.l,V.h*1.6)*(.55+alea(i*3+im)*.3),R=2400,w=.006+alea(i+2+im)*.012;poly(c,[[cx+Math.cos(an)*r,cy+Math.sin(an)*r*.7],[cx+Math.cos(an-w)*R,cy+Math.sin(an-w)*R],[cx+Math.cos(an+w)*R,cy+Math.sin(an+w)*R]],0)}
  g.restore();
}
function vitesse(c="rgba(255,255,255,.5)",n=40,sens=-1){for(let i=0;i<n;i++){const y=-600+alea(i)*1200,x=((alea(i+1)*2800+T*sens*(1900+alea(i+2)*1500))%2800+2800)%2800-1400;ligne([[x,y],[x+170+alea(i+3)*260,y]],2+alea(i+4)*5,c)}}
function cri(txt,x,y,taille,k,c="#ffe04a",a=-.08){
  if(k<=0)return;const e=k<.18?mel(2.6,1,k/.18):1+Math.sin(T*30)*.015;
  g.save();g.font=`900 ${taille}px "Teko","Chakra Petch",sans-serif`;
  const m=g.getTransform();if(Math.abs(m.e-g.canvas.width/2)<1){ /* à l'écran : le mot reste entier, même sur un téléphone */
    const demi=g.canvas.width/2/m.a*.94,l=g.measureText(txt).width/2+taille*.15;if(l>demi){taille*=demi/l;x=0}else x=borne(x,l-demi,demi-l)}
  g.translate(x,y);g.rotate(a);g.scale(e,e);g.globalAlpha=borne(k*9);g.font=`900 ${taille}px "Teko","Chakra Petch",sans-serif`;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
  g.lineWidth=taille*.22;g.strokeStyle=ENCRE;g.strokeText(txt,0,0);g.lineWidth=taille*.09;g.strokeStyle="#fff";g.strokeText(txt,0,0);g.fillStyle=c;g.fillText(txt,0,0);g.restore();
}

/* le dragon de la citadelle : bat (0 ailes repliées .. 1 déployées), yeux (0..1), gueule (0..1) */
function dragon(x,y,e,bat,yeux,gueule){
  g.save();g.translate(x,y);g.scale(e,e);const c="#541c2a",c2="#7a2a34",m="#a02c30",s=Math.sin(T*2.2),f=Math.sin(T*3.4)*bat;
  for(const q of[-1,1]){g.save();g.scale(q,1);g.translate(90,-270);g.rotate(-.15-f*.3+(1-bat)*1.25);const L=.35+.65*bat;g.scale(L,L);
    const p=[[0,0],[210,-250],[560,-290],[520,-150],[470,-10],[380,-70],[310,70],[220,-10],[120,100],[20,70]];poly(m,p,7);
    for(const b of[p[2],p[4],p[6],p[8]])ligne([p[1],b],11,c2);ligne([[0,0],p[1],p[2]],26,ENCRE);ligne([[0,0],p[1],p[2]],17,c2);poly("#f0e2c8",[[200,-250],[214,-308],[232,-254]],4);g.restore()}
  forme(c,()=>{g.moveTo(-60,-60);g.quadraticCurveTo(-330,40,-400,-90+s*30);g.quadraticCurveTo(-290,-10,-110,-150)});
  for(const q of[-1,1]){membre([q*90,-170],[q*150,-20],62,34,c);for(let i=-1;i<=1;i++)poly("#f0e2c8",[[q*150+i*30-12,0],[q*150+i*34,42],[q*150+i*30+12,0]],4)}
  rond(c,0,-200,150,170,7);
  for(let i=0;i<6;i++)courbe(-84+i*3,-260+i*42,0,-232+i*42,84-i*3,-260+i*42,9,m);
  const hy=-520+s*14-gueule*20;membre([0,-300],[0,hy+40],74,52,c,c2);
  for(const q of[-1,1]){forme("#e8d4b0",()=>{g.moveTo(q*52,hy-40);g.quadraticCurveTo(q*170,hy-90,q*150,hy-220);g.quadraticCurveTo(q*120,hy-110,q*24,hy-78)});poly(c2,[[q*70,hy],[q*150,hy-20],[q*84,hy+34]],5)}
  forme("#1a060c",()=>{g.moveTo(-70,hy+40);g.quadraticCurveTo(0,hy+90+gueule*190,70,hy+40)});
  if(gueule>.05){halo(0,hy+90+gueule*50,220*gueule,"rgba(255,120,30,.95)");for(let i=-2;i<=2;i++)poly("#fff",[[i*26-9,hy+56],[i*26,hy+84],[i*26+9,hy+56]],3)}
  forme(c,()=>{g.moveTo(-96,hy-30);g.quadraticCurveTo(-60,hy-106,0,hy-84);g.quadraticCurveTo(60,hy-106,96,hy-30);g.lineTo(58,hy+22);g.lineTo(44,hy+62);g.quadraticCurveTo(0,hy+80,-44,hy+62);g.lineTo(-58,hy+22)});
  for(const q of[-1,1]){rond("#1a060c",q*20,hy+48,8,6,0);poly(c2,[[q*14,hy-66],[q*86,hy-42],[q*70,hy-24],[q*16,hy-44]],4);
    if(yeux>.02){halo(q*44,hy-14,90,"rgba(255,170,30,.9)",yeux);forme("#ffd030",()=>g.ellipse(q*44,hy-14,25,Math.max(1,13*yeux),q*.35,0,TAU),4);rond(ENCRE,q*44,hy-14,4,12*yeux,0)}else courbe(q*22,hy-18,q*44,hy-6,q*68,hy-20,6,"#000")}
  g.restore();
}
/* toi : le chasseur, vu de dos ; levé 0 (à genoux) .. 1 (debout) */
function chasseur(x,y,e,leve=1,bras=0){
  g.save();g.translate(x,y);g.scale(e,e);const h=(1-leve)*110,v=Math.sin(T*2.6)*14;
  for(const q of[-1,1]){membre([q*30,-170+h],[q*(48+(1-leve)*46),-84+h*.45],26,19,"#2c2620");membre([q*(48+(1-leve)*46),-84+h*.45],[q*46,-8],19,15,"#2c2620");poly("#1c140e",[[q*46-20,-30],[q*46+20,-30],[q*46+24,8],[q*46-24,8]],4)}
  membre([60,-300+h],[104+bras*30,-214+h-bras*150],23,16,"#3a4a5a");rond("#e8b08a",108+bras*34,-198+h-bras*166,16,16,4);
  forme("#3a4a5a",()=>{g.moveTo(-74,-318+h);g.quadraticCurveTo(0,-342+h,74,-318+h);g.lineTo(58,-164+h);g.lineTo(-58,-164+h)});
  forme("#7a2430",()=>{g.moveTo(-66,-318+h);g.quadraticCurveTo(0,-296+h,66,-318+h);g.quadraticCurveTo(96+v,-190+h,104+v*1.6,-70+h*.5);g.quadraticCurveTo(40,-104+h*.5,0,-70+h*.5);g.quadraticCurveTo(-44,-106+h*.5,-100+v*.5,-72+h*.5);g.quadraticCurveTo(-92,-196+h,-66,-318+h)});
  courbe(-20,-290+h,-34+v*.4,-190+h,-40+v,-100+h*.6,5,"#541620");courbe(26,-290+h,30+v*.6,-190+h,48+v,-96+h*.6,5,"#541620");
  membre([-60,-300+h],[-104,-200+h],23,16,"#3a4a5a");rond("#e8b08a",-109,-184+h,16,16,4);
  forme("#54402c",()=>g.ellipse(0,-372+h,56,62,0,0,TAU));forme("#3a2a1c",()=>{g.moveTo(-56,-376+h);g.quadraticCurveTo(-30,-318+h,0,-340+h);g.quadraticCurveTo(30,-316+h,56,-376+h);g.quadraticCurveTo(50,-300+h,0,-306+h);g.quadraticCurveTo(-50,-300+h,-56,-376+h)},4);
  ligne([[-52,-396+h],[52,-396+h]],12,"#7a2430");
  g.restore();
}

/* la vieille voiture noire du Passeur, vue de côté (sol en y) ; roule : angle des roues ; dedans() dessine derrière les vitres */
function voiture(x,y,e,roule,phares,dedans){
  g.save();g.translate(x,y);g.scale(e,e);
  g.globalAlpha=.35;rond("#000",0,6,340,22,0);g.globalAlpha=1;
  if(phares>0){g.save();g.globalAlpha=phares*.5;const d=g.createLinearGradient(300,0,900,0);d.addColorStop(0,"rgba(255,240,180,.95)");d.addColorStop(1,"rgba(255,240,180,0)");g.fillStyle=d;g.beginPath();g.moveTo(300,-118);g.lineTo(940,-190);g.lineTo(940,40);g.lineTo(300,-82);g.closePath();g.fill();g.restore()}
  const caisse=()=>{g.moveTo(-320,-44);g.lineTo(-326,-132);g.quadraticCurveTo(-316,-278,-200,-288);g.lineTo(46,-286);g.quadraticCurveTo(100,-280,130,-168);g.lineTo(262,-150);g.quadraticCurveTo(326,-138,322,-44)};
  forme("#1a1424",caisse,7);
  /* les vitres, et ce qu'on voit derrière */
  const vitres=()=>{g.moveTo(-286,-158);g.quadraticCurveTo(-274,-260,-194,-262);g.lineTo(38,-262);g.quadraticCurveTo(76,-252,102,-164);g.closePath()};
  forme("#3a4a6a",vitres,0);g.save();g.beginPath();vitres();g.clip();if(dedans)dedans();g.fillStyle="rgba(150,190,255,.13)";g.beginPath();g.moveTo(-180,-262);g.lineTo(-110,-262);g.lineTo(-200,-158);g.lineTo(-270,-158);g.fill();g.restore();
  forme(null,vitres,7);ligne([[-104,-262],[-104,-158]],13,"#1a1424");ligne([[-104,-262],[-104,-158]],4);
  ligne([[-300,-138],[122,-146],[300,-124]],5,"#8a7a9a");ligne([[-96,-140],[-96,-52]],4,"#000");ligne([[104,-148],[100,-52]],4,"#000");rond("#c8b060",-74,-116,14,5,3);
  halo(312,-100,90,"rgba(255,230,150,.9)",phares);rond("#ffefb0",310,-100,17,22,5);rond("#d8362c",-320,-104,9,18,4);
  poly("#8a8a9a",[[268,-62],[340,-62],[340,-40],[268,-40]],5);poly("#8a8a9a",[[-342,-62],[-290,-62],[-290,-40],[-342,-40]],5);
  for(const rx of[-212,212]){forme("#0c0810",()=>{g.arc(rx,-44,84,Math.PI,0)},6);rond("#14101c",rx,-44,64,64,7);rond("#9a96aa",rx,-44,36,36,5);for(let i=0;i<6;i++){const a=roule+i*TAU/6;ligne([[rx,-44],[rx+Math.cos(a)*34,-44+Math.sin(a)*34]],6)}rond("#c8b060",rx,-44,10,10,4)}
  g.restore();
}

return{
  /* à appeler au début de chaque image ; renvoie le pinceau */
  debut(ctx,temps,pas,demi){g=ctx;T=temps;dt=pas;V=demi},
  demi:()=>V,
  oublier(){for(const k in acteurs)delete acteurs[k]},
  ctx:()=>g,T:()=>T,borne,doux,mel,alea,TAU,
  forme,poly,rond,ligne,courbe,membre,degrade,halo,plein,flamme,
  perso,ciel,etoiles,lune,nuages,collines,sapins,maison,village,feu,
  lueurs,loup,scorpion,yeti,golem,griffe,fissure,debris,concentration,vitesse,cri,dragon,chasseur,objet,voiture
};
})();
