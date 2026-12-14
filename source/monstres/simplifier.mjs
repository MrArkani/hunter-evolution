import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dequantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptSimplifier.ready;
let deps={'draco3d.decoder':await draco3d.createDecoderModule()};
try{const {MeshoptDecoder}=await import('meshoptimizer');await MeshoptDecoder.ready;deps['meshopt.decoder']=MeshoptDecoder}catch(e){}
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies(deps);
for(const f of fs.readdirSync('../glb')){
  const n=f.replace('.glb','');
  try{
    const doc=await io.read('../glb/'+f),root=doc.getRoot();
    await doc.transform(dequantize(),weld());
    const tous=()=>root.listNodes().filter(x=>x.getMesh()).flatMap(x=>x.getMesh().listPrimitives().map(p=>[x,p]));
    const n0=tous().reduce((a,[,p])=>a+p.getIndices().getCount()/3,0);
    await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,7500/n0),error:.02}));
    const pos=[],uv=[],idx=[];
    for(const[x,p]of tous()){
      const m=x.getWorldMatrix(),P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),base=pos.length/3,vus=new Map();
      for(const i of p.getIndices().getArray()){
        if(!vus.has(i)){vus.set(i,pos.length/3);const e=P.getElement(i,[]);for(let c=0;c<3;c++)pos.push(m[c]*e[0]+m[4+c]*e[1]+m[8+c]*e[2]+m[12+c]);uv.push(...(U?U.getElement(i,[]):[0,0]))}
        idx.push(vus.get(i));
      }
    }
    fs.writeFileSync('../st/'+n+'.json',JSON.stringify({pos,uv,idx}));
    const t=tous()[0][1].getMaterial().getBaseColorTexture();
    await sharp(Buffer.from(t.getImage())).resize(768,768).jpeg({quality:82}).toFile('../st/'+n+'.jpg');
    console.log(n,n0,'->',idx.length/3,pos.length/3,root.listTextures().length);
  }catch(e){console.log(n,'ERR',e.message.slice(0,200))}
}
