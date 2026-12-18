// Géométrie partagée entre les habitants du monde et les souvenirs royaux.
const peuples=(()=>{
  const cache=new Map(),sphere=new THREE.SphereGeometry(1,12,9);
  // Anatomie des clans de Karhûn : bassin bas, thorax en tonneau et tête enchâssée dans la fourrure.
  function montagnard(parent,id,roux=false){
    const type=id%12,roi=id===0,cle=roux?"roiKarhun":roi?"souverain":"clan"+type;
    if(!cache.has(cle)){
      const {groupe:G,reunir}=villages,base=new THREE.Group(),b=G(base,0,0,0),t=G(base,0,1.175,.05);
      const laine=[0x21395e,0x11485b,0x383353,0x18446e][type%4],fer=0x465875,clair=0xaac7d5,
        cuir=0x482c26,or=0xe3aa52,ombre=0x231c2a,gemme=0x59e5fc,
        poil=roux?0x813e2d:[0xe7ded2,0x963c1a,0xc38040,0x49332b,0x773215,0xbbb8b1][type%6],
        peau=[0xe19a70,0xb96945,0xf1ad85,0xc57d59][type%4],tresses=type%3===1;
      const o=(p,m,x,y,z,w,h,d,a=0)=>{const f=piece(p,sphere,m,w,h,d,x,y,z);f.rotation.z=a;return f};
      const cercle=(p,m,x,y,z,w,h,d)=>piece(p,gCyl,m,w,h,d,x,y,z);
      const rubis=(p,x,y,z,e)=>piece(p,new THREE.OctahedronGeometry(1),gemme,e,1.45*e,e*.57,x,y,z);
      o(b,laine,0,.68,0,.409,.394,.296);
      o(b,fer,0,.786,.01,.445,.286,.294);
      cercle(b,cuir,0,.493,0,.393,.143,.274);
      for(const y of [.426,.56])cercle(b,or,0,y,0,.397,.024,.277);
      o(b,or,0,.49,.282,.112,.089,.036);rubis(b,0,.49,.324,.049);
      o(b,laine,0,.698,-.185,.477,.444,.182);
      for(const k of [-1,1]){
        for(let i=0;i<5;i++){
          const a=i*.34;
          o(b,i%2?0xc2cbda:0xedece0,k*(.19+.23*Math.sin(a)),1.016-.096*Math.sin(a),.237*Math.cos(a)-.085,.137,.134,.137);
        }
        o(b,fer,k*.448,.916,.02,.213,.137,.268,-k*.21);
        o(b,or,k*.453,.87,.026,.214,.057,.27,-k*.21);
        o(b,clair,k*.453,.94,.198,.139,.084,.085,-k*.25);
        rubis(b,k*.461,.922,.286,.046);
      }
      o(t,peau,0,.017,0,.305,.288,.259);
      o(t,poil,0,.063,-.133,.325,.302,.211);
      o(t,0x8e4937,0,-.103,.246,.08,.019,.016);
      for(const k of [-1,1]){
        o(t,peau,k*.295,-.01,-.02,.054,.086,.049);
        o(t,0xca7153,k*.185,-.045,.16,.093,.055,.058);
        o(t,0xfff1de,k*.117,.024,.23,.069,.04,.027);
        o(t,0x284465,k*.107,.023,.255,.029,.035,.014);
        o(t,ombre,k*.107,.023,.266,.017,.024,.009);
        o(t,0xffffff,k*.107-.008,.034,.276,.007,.008,.004);
        o(t,poil,k*.133,.089,.23,.12,.038,.045,k*.22);
        o(t,poil,k*.258,.017,.088,.052,.164,.08);
        if(tresses){
          for(let j=0;j<7;j++)o(t,poil,k*(.264+.013*(j%2)),.061-j*.079,.164+j*.023,.068,.084,.064,k*(j%2?.55:-.55));
          for(const j of [2,6])cercle(t,or,k*.266,.061-j*.079,.168+j*.023,.073,.043,.071);
          o(t,or,k*.315,-.081,.061,.03,.048,.03);
        }else{
          for(let j=0;j<5;j++){
            const l=.379-j*.046+(type%3)*.016;
            o(t,poil,k*(.023+j*.048),-.091-l*.54,.193-j*.022,.088,l,.129,-k*j*.069);
          }
          for(let j=0;j<4;j++)o(t,poil,k*(.124-.013*j),-.204-j*.087,.316,.065,.084,.055,k*(j%2?.54:-.54));
          cercle(t,or,k*.086,-.487,.306,.064,.043,.056);
          o(t,poil,k*.135,-.105,.298,.155,.066,.071,-k*.37);
        }
      }
      o(t,0xe68c62,0,-.021,.269,tresses?.065:.095,.075,.088);
      // Casque bombé, nasal, rivets et deux variantes de coiffe.
      const bonnet=type%3===2;
      o(t,bonnet?laine:fer,0,.197,-.027,.357,.257,.324);
      if(bonnet)o(t,laine,.069,.344,-.06,.241,.15,.189,-.45);
      cercle(t,bonnet?0xefead7:or,0,.166,-.019,.369,.084,.337);
      for(let j=-4;j<=4;j++){
        const a=j*.34;
        o(t,bonnet?0xd4d8d8:cuir,.364*Math.sin(a),.166,.33*Math.cos(a)-.014,bonnet?.067:.017,bonnet?.056:.017,bonnet?.057:.017);
      }
      if(roi){
        cercle(t,or,0,.255,-.02,.37,.148,.34);
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5;
          piece(t,gCone,or,.115,j?.288:.39,.11,.292*Math.sin(a),.405,.267*Math.cos(a)-.018);
        }
        rubis(t,0,.287,.346,.099);
      }else if(!bonnet){
        o(t,or,0,.287,-.01,.041,.19,.298);
        o(t,or,0,.18,.316,.082,.107,.04);
        rubis(t,0,.18,.365,.053);
        for(const k of [-1,1]){
          o(t,or,k*.346,.198,-.003,.045,.099,.098);
          o(t,0xffebc6,k*.419,.249,-.004,.065,.141,.064,-k*.77);
          piece(t,gCone,0xffebc6,.064,.219,.061,k*.488,.388,-.004).rotation.z=k*.18;
        }
      }
      reunir(b);reunir(t);
      for(const k of [-1,1]){
        const j=G(base,k*.179,.418,0);
        o(j,laine,0,-.109,0,.167,.174,.179);
        cercle(j,cuir,0,-.259,0,.145,.186,.157);
        cercle(j,or,0,-.2,0,.155,.04,.168);
        o(j,cuir,0,-.307,.073,.165,.112,.232);
        o(j,fer,0,-.307,.191,.167,.105,.13);
        reunir(j);
      }
      for(const k of [-1,1]){
        const a=G(base,k*.471,.895,0);
        o(a,laine,k*.037,-.126,0,.144,.186,.146);
        cercle(a,cuir,k*.067,-.299,.03,.13,.189,.135);
        for(const y of [-.224,-.374])cercle(a,or,k*.067,y,.03,.139,.034,.141);
        o(a,peau,k*.067,-.451,.071,.11,.115,.106);
        o(a,peau,k*.007,-.435,.144,.059,.071,.058);
        reunir(a);
      }
      cache.set(cle,base);
    }
    const g=cache.get(cle).clone();parent.add(g);
    const [corps,tete,a,b,c,d]=g.children;
    return {g,corps,tete,pieds:[a,b],bras:[c,d]};
  }
  function acteur(parent,id,nain=false,race=-1){
    if(nain)return montagnard(parent,id);
    const i=id%12,cle=race<0?"h"+i:"prairie"+race+"/"+id;
    if(!cache.has(cle)){
      const {groupe:G,reunir}=villages,base=new THREE.Group(),b=G(base,0,0,0);
      const or=0xf4af44,brun=0x472934,encre=0x23172a;
      const rond=(p,m,x,y,z,w,h,d)=>piece(p,sphere,m,w,h,d,x,y,z);
      const tube=(p,m,x,y,z,r,R,h,d=1)=>piece(p,new THREE.CylinderGeometry(r,R,h,14),m,1,1,d,x,y,z);
      const bestial=[2,3,7,8,11].includes(race);
      const carnation=[0xffbd88,0xb86a48,0xe39c69,0x985139,0xffcb9a][i%5];
      const peau=[carnation,carnation,0x22263d,0xc17b35,carnation,0x965238,0x6d974e,0x3caca8,0xc54f21,carnation,0xb3a7d6,0x68717f][race]??carnation;
      const baseTissu=[0x22676a,0x953147,0x534483,0x326442,0x963c1b,0x245587][i%6];
      const couleur=[0x703e27,0x196144,0x34336b,0x982322,0xd18c26,0xcd4787,0x55382d,0x265593,0xae2030,0x73432a,0x564184,0x314858][race];
      const tissu=race<0?baseTissu:new THREE.Color(couleur).multiplyScalar(.77).offsetHSL((id%5)*.032,0,(id%3)*.035).getHex();
      const cheveux=[0x512d25,0x321f23,0xba5125,0xf5c05c,0x8c4c26,0xddd2bb][i%6];
      const poil=[id===1?0x913a21:cheveux,id%2?0xe8c271:0xac401e,0x151524,0x712e19,0xc7bcb2,0xb098da,0x291e26,0xff826e,0x973622,cheveux,0xeee9ff,0x34384b][race]??cheveux;
      const large=[1.09,.86,1,1.26,1.12,.8,1.2,1,.92,1.12,.89,1.15][race]??1;
      const barbe=race<0?i%3===0:[0,9].includes(race)&&i%3===0;
      tube(b,tissu,0,.73,0,.224*large,.30*large,.34,.8);
      tube(b,or,0,.58,0,.30*large,.304*large,.032,.8);
      rond(b,tissu,0,1.08,0,.314*large,.375,.216);
      tube(b,brun,0,.88,0,.282*large,.276*large,.116,.81);
      rond(b,or,0,.88,.228*large,.075,.067,.028);
      rond(b,peau,0,1.41,0,.143,.17,.138);
      for(const k of [-1,1]){
        rond(b,or,.115*k,1.28,.165,.025,.19,.034).rotation.z=-k*.6;
        rond(b,brun,k*.275*large,1.33,0,.173,.129,.229);

      }
      const tete=G(base,0,1.63,.02);

      rond(tete,peau,0,.015,0,.237,.282,.219);
      if(!bestial){
      rond(tete,poil,0,.143,-.06,.256,.218,.221);
      rond(tete,poil,0,.024,-.14,.227,.259,.14);
      rond(tete,peau,0,-.045,.213, .044,.056,.055);
      rond(tete,0x843d38,0,-.121,.192,.066,.013,.012);
      for(const k of [-1,1]){
        rond(tete,peau,k*.23,-.025,0,.047,.079,.04);
        rond(tete,0xffedd5,k*.095,.013,.198,.061,.041,.025);
        rond(tete,encre,k*.09,.015,.22,.027,.035,.012);
        rond(tete,0xffffff,k*.09-.008,.029,.231,.009,.009,.005);
        rond(tete,poil,k*.10,.079,.201,.088,barbe?.028:.018,.019).rotation.z=k*(barbe?.24:.12);
        rond(tete,poil,k*.195,.093,.092,.049,.153,.079).rotation.z=k*.22;
        if(barbe){
          for(let j=0;j<3;j++){
            const l=.22+(2-j)*.054;
            rond(tete,poil,k*(.034+.064*j),-.084-l*.65,.105,.093,l,.127).rotation.z=-k*.09;
          }
          rond(tete,poil,k*.099,-.101,.223,.126,.055,.064).rotation.z=-k*.29;
          rond(tete,or,k*.083,-.394,.167,.076,.036,.069);
        }else{
          for(let j=0;j<5;j++)rond(tete,poil,k*(.215+.024*Math.sin(j*2)),-.05-j*.086,.044,.058,.081,.071);
          rond(tete,or,k*.23,-.409,.049,.06,.03,.067);
        }
      }
      if(i%3===0&&(race<0||race===0)){
        rond(tete,tissu,0,.26,-.04,.27,.15,.26);
        tube(tete,or,0,.199,0,.267,.39,.046);
      }else{
        rond(tete,poil,-.054,.218,.131,.189,.084,.093).rotation.z=.34;
        if(i%2)rond(tete,poil,0,.32,-.18,.154,.132,.155);
      }
      }
      const pic=(p,c,x,y,z,r,h,angle=0)=>piece(p,gCone,c,r,h,r,x,y,z).rotation.z=angle;
      const ivoire=0xffebce;
      if(bestial){
        tete.scale.set(1.16,1.07,1.12);
        for(const k of [-1,1]){
          rond(tete,encre,k*.107,.045,.187,.076,.055,.032);
          rond(tete,race===11?0x7be6ff:or,k*.105,.042,.201,.058,.039,.028);
          rond(tete,encre,k*.10,.044,.224,.017,.031,.009);
          rond(tete,ivoire,k*.097,.059,.233,.009,.009,.005);
          rond(tete,poil,k*.116,.113,.184,.102,.03,.032).rotation.z=k*.29;
          if(race===7){
            for(let u=-1;u<=1;u++)rond(tete,poil,k*.303,.02+u*.129,-.022,.141,.049,.043).rotation.z=k*u*.64;
            rond(tete,0xa6e5c4,0,-.093,.138,.191,.099,.098);
            rond(tete,encre,0,-.096,.235,.085,.008,.007);
          }else if(race===2){
            for(let u=0;u<5;u++)rond(tete,u%2?peau:poil,k*(.045+u*.04),.19,-.08,.06,.192,.088).rotation.x=-.64;
          }else{
            pic(tete,peau,k*.175,.254,-.014,.116,.34,-k*.32);
            pic(tete,0x4a2d37,k*.179,.266,.033,.072,.237,-k*.32);
            rond(tete,ivoire,k*.064,-.09,.217,.105,.093,.132);
            for(let u=0;u<3;u++)pic(tete,u===2?ivoire:peau,k*.206,-.02-u*.063,.044,.088,.255,k*2.35);
          }
        }
        if(race===2){
          rond(tete,0x393348,0,-.04,.257,.117,.086,.2).rotation.x=.29;
          pic(tete,encre,0,-.139,.409,.05,.139,Math.PI);
        }else if(race!==7)rond(tete,encre,0,-.053,.345,.065,.044,.038);
        if(race===3)for(let t=0;t<18;t++){
          const a=t*Math.PI/9;
          rond(tete,t%2?poil:0x933e18,.264*Math.sin(a),.28*Math.cos(a)-.024,-.042,.118,.217,.157).rotation.z=-a;
        }
      }
      if(race>=0){
        const gemme=[0x75eecc,0xff685a,0x6ab7ff,0xf8cf52][id%4];
        // Manteau plissé et fermoirs, avec une coupe adaptée au torse.
        if(![5,9].includes(race)&&(id%3!==2||race===10)){
          const drap=new THREE.PlaneGeometry(1,1,24,8),p=drap.attributes.position;
          for(let q=0;q<p.count;q++){
            const t=.5-p.getY(q),u=p.getX(q),a=u*3.35;
            p.setXYZ(q,Math.sin(a)*(.34+t*.18)*large,1.34-t*(.86+.095*(id%4))+.034*t*Math.cos(u*14),-.1-.23*t-.19*Math.cos(a)+.045*Math.sin(u*34));
          }
          drap.computeVertexNormals();
          const cape=mat(race===0?0x22483c:tissu,patine.maps.weathered);cape.side=THREE.DoubleSide;
          piece(b,drap,cape,1,1,1,0,0,0);
          for(const k of [-1,1]){
            rond(b,or,k*.206,1.29,.194,.047,.046,.017);
            rond(b,gemme,k*.206,1.29,.211,.024,.024,.012);
          }
        }
        if([0,1,9].includes(race)&&id%3===1){
          const q=G(b,.29,1.22,-.32);q.rotation.z=-.33;
          tube(q,brun,0,0,0,.112,.085,.626);
          tube(q,or,0,.285,0,.117,.117,.037);
          for(let j=-2;j<=2;j++){
            tube(q,brun,j*.038,.44,0,.007,.007,.38+.035*j);
            rond(q,ivoire,j*.038,.57+j*.018,0,.015,.065,.028);
          }
          const arc=new THREE.CatmullRomCurve3([[-.66,.48,-.07],[-.51,.94,-.35],[-.3,1.35,-.42],[-.17,1.98,-.28]].map(p=>new THREE.Vector3(...p)));
          piece(b,new THREE.TubeGeometry(arc,16,.022,6,false),brun,1,1,1,0,0,0);
        }
        rond(b,gemme,0,1.16,.22,.059,.084,.032);
        if([1,5,6,10].includes(race))for(const k of [-1,1]){
          pic(tete,peau,k*.291,.057,0,.066,.328,-k*1.04);
          rond(tete,or,k*.27,-.048,.035,.026,.047,.03);
          if(race===6)pic(tete,ivoire,k*.077,-.087,.211,.031,.132);
        }
        if([1,4,5,7,8,10].includes(race)){
          const long=race===10||race===7;
          tube(b,tissu,0,long?.55:.72,0,.24,long?.423:.367,long?.74:.46,.84);
          tube(b,or,0,long?.19:.51,0,long?.419:.364,long?.425:.37,.032,.84);
        }
        if([3,10].includes(race)||id%4===2){
          tube(tete,or,0,.215,0,.268,.258,.054);
          for(let u=-2;u<=2;u++)pic(tete,or,u*.098,.296,.232-u*u*.022,.048,.22-.04*Math.abs(u));
          rond(tete,gemme,0,.264,.253,.039,.063,.029);
        }
        if(race===4||id%4===3){
          rond(tete,tissu,0,.261,0,.31,.149,.298);
          tube(tete,or,0,.199,0,.302,.396,.04);
        }
        if(race===9){
          rond(b,0x874329,0,.733,-.416,.354,.359,.754);
          rond(b,brun,0,.591,-1.136,.122,.4,.106).rotation.x=.32;
          tube(b,0x874329,0,.685,-.81,.299,.277,.163);
        }
        if([8,11].includes(race)){
          rond(b,peau,.31,.713,-.32,.154,.165,.438).rotation.y=-.63;
          rond(b,ivoire,.559,.796,-.634,.121,.137,.229).rotation.y=-.63;
        }
      }
      // Fusionner avant de cloner pour limiter le coût des foules.
      reunir(b);reunir(tete);
      for(const k of [-1,1]){
        const j=G(base,k*.139*large,.727,0);
        rond(j,encre,0,-.216,0,.132,.269,.144);
        tube(j,brun,0,-.51,0,.117,.088,.309);
        tube(j,or,0,-.37,0,.126,.126,.038);
        rond(j,brun,0,-.64,.047,.127,.091,.19);
        reunir(j);
      }
      for(const k of [-1,1]){
        const a=G(base,k*.324*large,1.308,0);
        rond(a,tissu,k*.03,-.147,0,.115,.197,.119);
        tube(a,brun,k*.052,-.389,.03,.098,.077,.24);
        tube(a,or,k*.052,-.49,.03,.084,.084,.042);
        rond(a,peau,k*.052,-.565,.047,.082,.107,.079);
        rond(a,peau,k*.015,-.55,.105,.041,.069,.043);
        if(k===1&&race>=0){
          if([2,7,10,11].includes(race)){
            tube(a,brun,.124,-.397,.144,.029,.03,1.7);
            pic(a,or,.124,.543,.144,.081,.29);
            rond(a,0x70deff,.124,.44,.144,.085,.083,.086);
          }else if([0,6].includes(race)){
            tube(a,brun,.103,-.418,.139,.034,.034,.73);
            tube(a,0x677184,.103,-.159,.139,.125,.125,.351).rotation.x=1.57;
          }else if(race===4){
            rond(a,0xa76938,.024,-.628,.259,.198,.148,.221);
            for(let u=-1;u<=1;u++)rond(a,0xfcc46b,.024+u*.097,-.497,.259,.056,.075,.149);
          }else if(race===8){
            for(let u=-3;u<=3;u++)rond(a,u%2?or:tissu,.082+u*.048,-.408,.186,.057,.203,.016).rotation.z=-u*.248;
          }
        }
        if(k<0&&[3,11].includes(race)){
          rond(a,or,-.107,-.362,.151,.117,.354,.342);
          rond(a,tissu,-.137,-.362,.151,.107,.319,.308);
        }
        reunir(a);
      }
      if(race===9)for(let u=0;u<2;u++){
        const patte=base.children[2+u].clone();patte.position.z=-.874;base.add(patte);
      }
      if(race===5)for(const k of [-1,1]){
        const aile=G(base,0,1.19,-.17);
        for(let u=0;u<2;u++){
          rond(aile,u?0xe19fe7:0x94dcef,k*.46,u?-.134:.274,0,.189,u?.383:.555,.041).rotation.z=-k*(u?2.16:.91);
        }
        reunir(aile);
      }
      cache.set(cle,base);
    }
    const g=cache.get(cle).clone();parent.add(g);
    const [corps,tete,a,b,c,d]=g.children;
    return {g,corps,tete,pieds:[a,b],bras:[c,d]};
  }
  return {acteur,roiKarhun:parent=>montagnard(parent,0,true)};
})();
