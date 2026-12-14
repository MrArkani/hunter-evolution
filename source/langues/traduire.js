/* Entoure les textes affichés d'un appel TR(...) : usage  node traduire.js <dico.json> < code.js > sortie.js
   Seuls les textes présents dans le dictionnaire sont touchés (clés de gabarit : « ` » puis {0}, {1}…).
   --liste : affiche les textes entourés qui servent aussi de clé ou de comparaison (à vérifier). */
const fs=require("fs"),acorn=require("./acorn.js");
const dico=JSON.parse(fs.readFileSync(process.argv[2],"utf8")).textes,liste=process.argv.includes("--liste");
const code=fs.readFileSync(0,"utf8"),ajouts=[],suspects=[];
const cle=n=>"`"+n.quasis.map((q,i)=>(i?"{"+(i-1)+"}":"")+q.value.cooked).join("");
const connu=k=>Object.prototype.hasOwnProperty.call(dico,k);
(function visiter(n,parent,champ){
  if(!n||typeof n.type!=="string")return;
  const estCle=(parent&&(parent.type==="Property"||parent.type==="MethodDefinition"||parent.type==="PropertyDefinition")&&champ==="key"&&!parent.computed)
    ||(parent&&parent.type==="MemberExpression"&&champ==="property");
  const t=n.type==="Literal"&&typeof n.value==="string"?n.value:n.type==="TemplateLiteral"&&!(parent&&parent.type==="TaggedTemplateExpression")?cle(n):null;
  if(t!==null&&!estCle&&connu(t)){
    if(parent&&(parent.type==="BinaryExpression"&&parent.operator!=="+"||parent.type==="SwitchCase"))suspects.push(t);
    if(n.type==="Literal")ajouts.push([n.start," TR("],[n.end,")"]);else ajouts.push([n.start," TR"]);
  }
  for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(x=>visiter(x,n,k));else if(v&&typeof v.type==="string")visiter(v,n,k)}
})(acorn.parse(code,{ecmaVersion:"latest"}));
if(liste){process.stdout.write(suspects.join("\n"));process.exit()}
ajouts.sort((a,b)=>a[0]-b[0]);
let s="",p=0;for(const[i,t]of ajouts){s+=code.slice(p,i)+t;p=i}
process.stdout.write(s+code.slice(p));
