import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import path from "node:path";

const lire = nom => readFile(new URL("../annonces/"+nom,import.meta.url),"utf8");
const modele = JSON.parse(await lire("v168.json"));
const source = await lire("bot/hunterAnnouncements.js");
const recus = {};
let annonce, etat = {lastVersion:167};
class EmbedBuilder {
  setTitle(t){this.titre=t;return this}
  setDescription(d){this.texte=d;return this}
  setColor(){return this}
  setThumbnail(){return this}
  addFields(){return this}
  setFooter(){return this}
  setImage(){return this}
}
const verifier = vm.runInNewContext(source.replace(/^import .*$/gm,"").replace("export function","function")+"\ncheck", {
  path, EmbedBuilder, process:{env:{HUNTER_FR_CHANNEL_ID:"fr",HUNTER_EN_CHANNEL_ID:"en",HUNTER_ES_CHANNEL_ID:"es"}},
  readFile:async()=>JSON.stringify(etat),mkdir:async()=>{},writeFile:async(_,s)=>{etat=JSON.parse(s)},
  fetch:async url=>({ok:true,json:async()=>url.endsWith("version.json")?{version:168,nouveautes:["Français"]}:annonce})
});
const client={channels:{fetch:async id=>({send:async m=>{recus[id]=m.embeds[0]}})}};
annonce={version:167,...modele};
await verifier(client);
for(const texte of [["🔸 Français"],modele.texte.slice(0,2),[modele.texte[0],"🇬🇧 "+modele.texte[0].slice(4),modele.texte[2]]]){
  annonce={version:168,...modele,texte};
  await assert.rejects(verifier(client));
}
assert.deepEqual(recus,{});
assert.equal(etat.lastVersion,167);
annonce={version:168,...modele};
await verifier(client);
for(const [i,id] of ["fr","en","es"].entries()){
  assert.equal(recus[id].titre,modele.titre.split(" · ")[i]);
  assert.equal(recus[id].texte,modele.texte[i].slice(4).trim());
}
assert.equal(etat.lastVersion,168);
console.log("Discord simulé OK");
