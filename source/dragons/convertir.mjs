import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dequantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco3d.createDecoderModule()});
for(const [src,out,tris] of [['../g_dragon.glb','rouge',24000],['../g_wyvern.glb','wyvern',13000]]){
  const doc=await io.read(src);
  await doc.transform(dequantize(),weld());
  const prims=doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives());
  const n0=prims.reduce((a,p)=>a+p.getIndices().getCount()/3,0);
  await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:tris/n0,error:.02}));
  const p=doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const nodes=doc.getRoot().listNodes().filter(n=>n.getMesh());
  console.log(out,doc.getRoot().listMeshes().length,prims.length,n0,p.getIndices().getCount()/3,p.getAttribute('POSITION').getCount(),p.listSemantics(),nodes.map(n=>n.getWorldMatrix()));
  console.log(doc.getRoot().listTextures().map(t=>[t.getName(),t.getSize(),t.getImage().length]), doc.getRoot().listMaterials().map(m=>[!!m.getBaseColorTexture(),!!m.getNormalTexture(),m.getRoughnessFactor(),m.getMetallicFactor()]));
  const m=nodes[0].getWorldMatrix(), P=p.getAttribute('POSITION'), U=p.getAttribute('TEXCOORD_0');
  const pos=[],uv=[],e=[],u=[];
  for(let i=0;i<P.getCount();i++){P.getElement(i,e);pos.push(m[0]*e[0]+m[4]*e[1]+m[8]*e[2]+m[12],m[1]*e[0]+m[5]*e[1]+m[9]*e[2]+m[13],m[2]*e[0]+m[6]*e[1]+m[10]*e[2]+m[14]);U.getElement(i,u);uv.push(u[0],u[1]);}
  const idx=Array.from(p.getIndices().getArray());
  fs.writeFileSync(out+'.json',JSON.stringify({pos,uv,idx}));
  const tex=doc.getRoot().listMaterials()[0].getBaseColorTexture();
  await sharp(Buffer.from(tex.getImage())).resize(1024,1024).jpeg({quality:84}).toFile(out+'.jpg');
}
