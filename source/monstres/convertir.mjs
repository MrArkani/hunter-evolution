// Convertit les modèles animés (avec squelette) pour le jeu.
// Usage : node convertir.mjs <dossier cc0-monsters> <dossier de sortie>   (npm : @gltf-transform/core extensions functions, meshoptimizer, draco3dgltf, sharp)
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dequantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'fs';
const [,,SRC,OUT]=process.argv;
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco3d.createDecoderModule()});
const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const r4=x=>Math.round(x*1e4)/1e4;
for(const [dossier,nom,tris] of [['werewolf','garou',9000],['yeti','yeti',9000],['stone-golem','golem',9000]]){
  const doc=await io.read(`${SRC}/files/grab3d/${dossier}/rigged/${dossier}-rigged.glb`),root=doc.getRoot();
  await doc.transform(dequantize(),weld());
  const p=root.listMeshes()[0].listPrimitives()[0],n0=p.getIndices().getCount()/3;
  await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:tris/n0,error:.03}));
  const skin=root.listSkins()[0],joints=skin.listJoints();
  /* le squelette et tous ses parents, les parents d'abord */
  const noeuds=[],ajoute=n=>{if(noeuds.includes(n))return;const par=n.getParentNode();if(par)ajoute(par);noeuds.push(n)};
  joints.forEach(ajoute);
  const os=noeuds.map(n=>({n:n.getName().replace(/[^A-Za-z0-9_]/g,'_'),p:n.getParentNode()?noeuds.indexOf(n.getParentNode()):-1,t:n.getTranslation().map(r4),r:n.getRotation().map(r4),s:n.getScale().map(r4)}));
  const ibm=skin.getInverseBindMatrices(),inverses=joints.map((j,i)=>ibm.getElement(i,[]));
  /* la pose au repos, pour mesurer la taille et passer les points dans un repère simple */
  const pals=joints.map((j,i)=>mul(j.getWorldMatrix(),inverses[i]));
  const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),J=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0'),nv=P.getCount();
  const idx=p.getIndices().getArray(),utiles=new Map(),ordre=[];
  const I=Array.from(idx,i=>{if(!utiles.has(i)){utiles.set(i,ordre.length);ordre.push(i)}return utiles.get(i)});
  const pos=[],uv=[],si=[],sw=[],min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9],brut=[];
  for(const i of ordre){
    const v=P.getElement(i,[]),j=J.getElement(i,[]),w=W.getElement(i,[]),t=w.reduce((a,b)=>a+b,0)||1,q=[0,0,0];
    for(let k=0;k<4;k++){const m=pals[j[k]],f=w[k]/t;for(let c=0;c<3;c++)q[c]+=f*(m[c]*v[0]+m[4+c]*v[1]+m[8+c]*v[2]+m[12+c])}
    for(let c=0;c<3;c++){min[c]=Math.min(min[c],q[c]);max[c]=Math.max(max[c],q[c])}
    brut.push(v);uv.push(...U.getElement(i,[]));si.push(...j);sw.push(...w.map(x=>Math.round(x/t*255)));
  }
  const borne=Math.max(...brut.flat().map(Math.abs)),ech=32000/borne;
  for(const v of brut)pos.push(...v.map(x=>Math.round(x*ech)));
  const bin=Buffer.concat([Buffer.from(new Uint32Array([ordre.length,I.length]).buffer),Buffer.from(new Int16Array(pos).buffer),
    Buffer.from(new Uint16Array(uv.map(x=>Math.round(Math.max(0,Math.min(1,x))*65535))).buffer),Buffer.from(new Uint16Array(I).buffer),Buffer.from(new Uint8Array(si)),Buffer.from(new Uint8Array(sw))]);
  fs.writeFileSync(`${OUT}/${nom}.bin`,bin);
  const anims={};
  for(const a of root.listAnimations()){
    const pistes=[];let duree=0;
    for(const c of a.listChannels()){
      const b=noeuds.indexOf(c.getTargetNode()),quoi=c.getTargetPath();if(b<0||quoi==='scale')continue;
      const s=c.getSampler(),temps=Array.from(s.getInput().getArray()),val=s.getOutput(),v=[];
      for(let i=0;i<val.getCount();i++)v.push(...val.getElement(i,[]).map(r4));
      duree=Math.max(duree,temps.at(-1));
      /* piste immobile : une seule valeur suffit */
      const d=quoi==='rotation'?4:3,fixe=v.every((x,i)=>Math.abs(x-v[i%d])<.002);
      pistes.push(fixe?{b,q:quoi[0],t:[0],v:v.slice(0,d)}:{b,q:quoi[0],t:temps.map(r4),v});
    }
    anims[a.getName()]={d:r4(duree),p:pistes};
  }
  fs.writeFileSync(`${OUT}/${nom}.os.json`,JSON.stringify({ech:r4(ech),os,joints:joints.map(j=>noeuds.indexOf(j)),inv:inverses.map(m=>m.map(x=>Math.round(x*1e5)/1e5)),min:min.map(r4),max:max.map(r4),anims}));
  const tex=p.getMaterial().getBaseColorTexture();
  await sharp(Buffer.from(tex.getImage())).resize(768,768).jpeg({quality:82}).toFile(`${OUT}/${nom}.jpg`);
  console.log(nom,n0,'->',I.length/3,'triangles',ordre.length,'points; taille',max.map((x,i)=>(x-min[i]).toFixed(2)).join(' x '),'bin',bin.length);
}
