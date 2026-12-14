/* La tête du loup vue de face, peinte avec les codes du logo (mèches acérées, liserés de braise).
   Exécuté dans une page vide par titre/peindre_face.py. */
const W=1000,H=1040,CX=500,c=document.createElement("canvas");c.width=W;c.height=H;document.body.append(c);
const x=c.getContext("2d");
let graine=11;const h=(a=0,b=1)=>(graine=(graine*16807)%2147483647,a+(b-a)*(graine/2147483647));
const M=(p,s)=>[CX+s*p[0],p[1]];
/* une mèche : base large, pointe effilée, courbée ; reflets acier et parfois une arête de braise */
function meche(px,py,ang,L,l,courbe,fond,clair,braise=0){
  const dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx;
  const P=(t,o)=>[px+dx*L*t+nx*o,py+dy*L*t+ny*o];
  const tip=P(1,courbe*L*.45),a=P(0,l/2),b=P(0,-l/2),ca=P(.5,l*.5+courbe*L*.12),cb=P(.55,-l*.22+courbe*L*.12);
  const g=x.createLinearGradient(px,py,tip[0],tip[1]);g.addColorStop(0,fond);g.addColorStop(.55,clair);g.addColorStop(1,braise?"#ff2a14":fond);
  x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...ca,...tip);x.quadraticCurveTo(...cb,...b);x.closePath();x.fillStyle=g;x.fill();
  x.save();x.clip();
  for(let i=0;i<5;i++){const o=h(-.4,.4)*l;x.beginPath();x.moveTo(...P(h(0,.3),o));x.quadraticCurveTo(...P(.6,o*.7+courbe*L*.14),...P(h(.75,1),o*.15+courbe*L*.4));
    x.strokeStyle=i<3?`rgba(150,168,192,${h(.12,.5)})`:`rgba(0,0,0,${h(.4,.8)})`;x.lineWidth=h(.7,2.4);x.stroke()}
  x.restore();
  if(braise){x.save();x.globalCompositeOperation="lighter";x.shadowColor="#ff1500";x.shadowBlur=14;
    x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...ca,...tip);x.strokeStyle=`rgba(255,${h(20,70)|0},15,${h(.45,.95)*braise})`;x.lineWidth=h(1.2,3.4);x.stroke();
    x.restore()}
}
function forme(pts,style){x.beginPath();x.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)x.lineTo(...pts[i]);x.closePath();x.fillStyle=style;x.fill()}
const sym=d=>d.map(p=>M(p,1)).concat(d.slice().reverse().map(p=>M(p,-1)));
function lueur(px,py,r,coul){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,coul);g.addColorStop(1,"rgba(255,0,0,0)");
  x.save();x.globalCompositeOperation="lighter";x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r);x.restore()}

/* ---- la crinière en brasier, derrière ---- */
for(const[n,r0,L0,L1,larg,fond,clair,br]of[[90,230,190,300,62,"#1a0204","#5c070b",1],[120,200,160,250,56,"#07070b","#20222e",.75],[130,150,130,210,48,"#08090d","#313947",.35]]){
  for(let i=0;i<n;i++){
    const a=h(-1.12,1.12)*Math.PI+Math.PI/2,s=Math.cos(a)<0?-1:1;
    const px=CX+Math.cos(a)*r0*h(.6,1.05),py=540+Math.sin(a)*r0*h(.6,1.05);
    let dir=Math.atan2((py-560)*.8,px-CX);dir+=h(-.18,.18);
    const bas=Math.max(0,Math.sin(dir));
    meche(px,py,dir,h(L0,L1)*(1-bas*.22),h(.6,1.2)*larg,s*h(-.34,.06),fond,clair,h()<.55?br:0);
  }
}
/* ---- les oreilles ---- */
for(const s of[1,-1]){
  forme([M([70,300],s),M([180,190],s),M([318,22],s),M([312,180],s),M([292,300],s),M([250,420],s)],"#090a10");
  for(let i=0;i<46;i++){const t=h();const p=M([95+t*190+h(-12,12),300-t*200+h(-10,40)],s),q=M([318,22],s);
    meche(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])+h(-.12,.12),h(45,105),h(14,28),s*h(-.1,.12),"#07080c","#3c4556",0)}
  for(let i=0;i<22;i++){const t=h();const p=M([262+t*42+h(-8,8),400-t*300],s),q=M([320,20],s);
    meche(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])+h(-.1,.2)*s,h(50,100),h(12,22),s*h(.02,.16),"#14060a","#7a0c10",1)}
  forme([M([150,286],s),M([282,92],s),M([258,260],s),M([218,340],s)],"#0d0305");
  for(let i=0;i<16;i++){const p=M([h(150,235),h(280,345)],s),q=M([285,90],s);
    meche(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])+h(-.15,.15),h(50,115),h(8,16),h(-.1,.1),"#0b0b10","#59647a",h()<.2?.7:0)}
}
/* ---- le masque ---- */
forme(sym([[0,215],[105,250],[215,340],[245,470],[330,590],[210,640],[150,760],[60,720]]),"#0a0b11");
{const L=[];
 for(let i=0;i<620;i++){const u=h(-1,1),v=h();const py=235+v*480,demi=v<.5?110+v*290:300-(v-.5)*330;L.push([CX+u*demi,py])}
 L.sort((a,b)=>Math.hypot(b[0]-CX,b[1]-560)-Math.hypot(a[0]-CX,a[1]-560));
 for(const[px,py]of L){
   const s=px<CX?-1:1,d=Math.hypot(px-CX,py-560);
   const dir=Math.atan2(py-600,(px-CX)*1.15)+h(-.14,.14);
   const ton=h()<.16?"#77859d":h()<.5?"#3d4659":"#232936";
   meche(px,py,dir,h(34,72)+d*.12,h(12,26),s*h(-.16,.08),"#090a0f",ton,(d>210&&h()<.28)?.8:0);
 }}
/* ---- les yeux dans leurs orbites ---- */
for(const s of[1,-1]){
  forme([M([38,478],s),M([90,392],s),M([238,338],s),M([214,448],s),M([120,500],s)],"#030204");
  lueur(...M([130,437],s),125,"rgba(255,22,6,.55)");
  const o=()=>{x.beginPath();x.moveTo(...M([56,470],s));x.quadraticCurveTo(...M([108,400],s),...M([214,384],s));x.quadraticCurveTo(...M([186,458],s),...M([56,470],s));x.closePath()};
  x.save();x.shadowColor="#ff1500";x.shadowBlur=34;o();
  const g=x.createRadialGradient(...M([128,432],s),2,...M([130,432],s),78);g.addColorStop(0,"#fffdf2");g.addColorStop(.3,"#ffd2a0");g.addColorStop(.55,"#ff2408");g.addColorStop(1,"#8c0000");
  x.fillStyle=g;x.fill();x.fill();x.restore();
  x.save();o();x.clip();x.beginPath();x.ellipse(...M([124,434],s),6,30,s*.3,0,7);x.fillStyle="#1a0000";x.fill();x.restore();
  /* l'arcade : de lourdes mèches en V qui rendent le regard mauvais */
  forme([M([22,452],s),M([90,372],s),M([250,300],s),M([232,378],s),M([120,412],s),M([60,462],s)],"#07080c");
  for(let i=0;i<34;i++){const t=h();const p=M([30+t*150+h(-8,8),452-t*100+h(-22,6)],s),q=M([290,285-t*40],s);
    meche(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])+h(-.12,.12),h(55,120),h(13,26),s*h(-.12,.04),"#090a10",h()<.3?"#6f7c94":"#2b3242",h()<.12?.8:0)}
  x.save();x.globalCompositeOperation="lighter";x.shadowColor="#ff1500";x.shadowBlur=10;x.beginPath();x.moveTo(...M([50,468],s));x.quadraticCurveTo(...M([105,397],s),...M([232,377],s));x.strokeStyle="rgba(255,40,20,.8)";x.lineWidth=2.5;x.stroke();x.restore();
  /* la traînée de braise au coin de l'œil */
  meche(...M([205,388],s),s>0?-.3:Math.PI+.3,135,13,s*-.2,"#5a0505","#ff3418",1);
}
/* ---- la gueule ---- */
{ /* l'intérieur */
  x.beginPath();x.moveTo(...M([-138,690],1));x.quadraticCurveTo(CX,628,...M([138,690],1));x.quadraticCurveTo(...M([128,850],1),CX,892);x.quadraticCurveTo(...M([-128,850],1),...M([-138,690],1));
  const g=x.createRadialGradient(CX,775,10,CX,775,150);g.addColorStop(0,"#050001");g.addColorStop(.55,"#3a0306");g.addColorStop(1,"#8e1016");x.fillStyle=g;x.fill();
  /* la langue */
  const t=x.createLinearGradient(CX,760,CX,870);t.addColorStop(0,"#3a0308");t.addColorStop(1,"#a3202a");
  x.beginPath();x.moveTo(CX-62,852);x.bezierCurveTo(CX-70,770,CX+70,770,CX+62,852);x.quadraticCurveTo(CX,892,CX-62,852);x.fillStyle=t;x.fill();
  x.beginPath();x.moveTo(CX,790);x.lineTo(CX,862);x.strokeStyle="rgba(30,0,4,.8)";x.lineWidth=3;x.stroke();
}
function dent(px,py,tx,ty,l){
  const g=x.createLinearGradient(px-l/2,py,px+l/2,py);g.addColorStop(0,"#7d6f73");g.addColorStop(.45,"#f4eeea");g.addColorStop(1,"#8d7f85");
  x.beginPath();x.moveTo(px-l/2,py);x.quadraticCurveTo(px-l*.28,(py+ty)/2,tx,ty);x.quadraticCurveTo(px+l*.42,(py+ty)/2,px+l/2,py);x.closePath();x.fillStyle=g;x.fill();
  x.strokeStyle="rgba(40,0,0,.55)";x.lineWidth=1.3;x.stroke();
}
for(const s of[1,-1]){
  for(let i=0;i<4;i++){const u=10+i*17;dent(CX+s*u,663+u*u/1100,CX+s*u,690+u*u/1100+h(-3,6),13)}
  for(let i=0;i<4;i++){const u=9+i*15;dent(CX+s*u,872-u*u/420,CX+s*u,848-u*u/420+h(-5,3),12)}
  dent(CX+s*94,672,CX+s*78,800,34);dent(CX+s*121,686,CX+s*122,742,18);
  dent(CX+s*84,842,CX+s*97,752,27);dent(CX+s*112,802,CX+s*124,748,14);
}
/* ---- la mâchoire du bas et le menton ---- */
forme(sym([[0,880],[70,858],[128,800],[175,712],[190,800],[120,920],[40,965]]),"#0a0b11");
for(let i=0;i<170;i++){const u=h(-1,1),px=CX+u*165,py=h(880,925)-Math.abs(u)**1.6*165;
  meche(px,py,Math.atan2(1,u*1.3)+h(-.2,.2),h(30,80),h(10,22),h(-.12,.12),"#08090d",h()<.2?"#677389":"#242a38",h()<.16?.9:0)}
/* ---- le museau ---- */
{ const f=sym([[0,452],[52,470],[66,545],[118,605],[152,690],[88,668],[40,655]]);
  const g=x.createLinearGradient(CX-150,0,CX+150,0);g.addColorStop(0,"#0a0b10");g.addColorStop(.5,"#2c3343");g.addColorStop(1,"#0a0b10");forme(f,g);
  for(let i=0;i<420;i++){const v=h(),demi=36+v*v*100,u=h(-1,1),px=CX+u*demi,py=452+v*200+Math.abs(u)*18;
    meche(px,py,Math.atan2(.9,u*1.25+h(-.15,.15)),h(16,38),h(5,11),h(-.1,.1),"#0b0c12",Math.abs(u)<.3&&h()<.5?"#8b98b0":h()<.4?"#4b556b":"#1e2330",0)}
  /* les plis du grondement */
  for(const s of[1,-1])for(let i=0;i<4;i++){x.beginPath();x.moveTo(...M([20+i*9,478+i*27],s));x.quadraticCurveTo(...M([62+i*16,474+i*30],s),...M([88+i*19,520+i*34],s));
    x.strokeStyle="rgba(0,0,0,.85)";x.lineWidth=7-i;x.lineCap="round";x.stroke();x.beginPath();x.moveTo(...M([24+i*9,471+i*27],s));x.quadraticCurveTo(...M([64+i*16,466+i*30],s),...M([90+i*19,510+i*34],s));x.strokeStyle="rgba(160,175,200,.4)";x.lineWidth=1.6;x.stroke()}
  /* les babines retroussées */
  for(const s of[1,-1]){x.beginPath();x.moveTo(...M([4,660],s));x.quadraticCurveTo(...M([70,648],s),...M([152,700],s));x.strokeStyle="#050307";x.lineWidth=13;x.stroke();
    x.beginPath();x.moveTo(...M([10,668],s));x.quadraticCurveTo(...M([70,658],s),...M([140,700],s));x.strokeStyle="rgba(190,30,40,.75)";x.lineWidth=3;x.stroke()}
}
/* ---- la truffe ---- */
{ x.beginPath();x.moveTo(CX-70,578);x.quadraticCurveTo(CX,552,CX+70,578);x.quadraticCurveTo(CX+66,622,CX+14,644);x.lineTo(CX,658);x.lineTo(CX-14,644);x.quadraticCurveTo(CX-66,622,CX-70,578);
  const g=x.createRadialGradient(CX,570,5,CX,600,85);g.addColorStop(0,"#4a4f60");g.addColorStop(.45,"#15161d");g.addColorStop(1,"#030304");x.fillStyle=g;x.fill();
  for(const s of[1,-1]){x.beginPath();x.ellipse(CX+s*35,602,19,12,s*.5,0,7);x.fillStyle="#000";x.fill();
    x.beginPath();x.ellipse(CX+s*36,610,15,4,s*.5,0,7);x.fillStyle="rgba(255,40,20,.35)";x.fill()}
  x.beginPath();x.moveTo(CX-46,574);x.quadraticCurveTo(CX,560,CX+46,574);x.strokeStyle="rgba(190,200,220,.55)";x.lineWidth=3;x.stroke();
  for(let i=0;i<260;i++){x.fillStyle=`rgba(170,180,200,${h(.05,.3)})`;x.fillRect(CX+h(-55,55),h(568,626),1.6,1.6)}
}
/* la braise qui monte de la gueule et du front */
lueur(CX,790,170,"rgba(255,20,5,.28)");
for(const s of[1,-1])meche(CX+s*14,300,-Math.PI/2+s*.5,120,13,s*.15,"#3a0406","#c01812",1);
/* grain */
for(let i=0;i<9000;i++){x.globalCompositeOperation="source-atop";x.fillStyle=h()<.5?"rgba(0,0,0,.35)":"rgba(180,190,215,.12)";x.fillRect(h(0,W),h(0,H),h(1,2.5),h(1,2.5))}
x.globalCompositeOperation="source-over";
