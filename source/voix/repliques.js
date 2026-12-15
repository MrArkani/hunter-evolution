// Liste toutes les répliques fixes des habitants (discussion, présentations, salutations, histoires).
// Usage : node repliques.js  ->  JSON [[personnage, texte], …] sur la sortie standard.
const fs=require("fs"),path=require("path"),acorn=require("../langues/acorn.js");
const ici=__dirname,src=fs.readFileSync(path.join(ici,"..","jeu-source.html"),"utf8");
const code=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n;\n");
const ast=acorn.parse(code,{ecmaVersion:"latest"});
const PNJ=["gaspard","brunhild","mireille","marcel","zelie","ysolde","aldric"];
const txt=n=>n&&n.type==="Literal"&&typeof n.value==="string"?n.value:null;
const chaines=n=>{const o=[];(function v(x){if(!x||typeof x.type!=="string")return;const t=txt(x);if(t!==null)o.push(t);else for(const k in x){const y=x[k];if(Array.isArray(y))y.forEach(v);else if(y&&typeof y.type==="string")v(y)}})(n);return o};
const decl={};
(function v(n){if(!n||typeof n.type!=="string")return;
  if(n.type==="VariableDeclarator"&&n.id.type==="Identifier")decl[n.id.name]=n.init;
  for(const k in n){const y=n[k];if(Array.isArray(y))y.forEach(v);else if(y&&typeof y.type==="string")v(y)}})(ast);
const prop=(o,nom)=>o.properties.find(p=>(p.key.name||p.key.value)===nom);
const sortie=[];const dit=(p,t)=>{if(t&&t.trim())sortie.push([p,t])};
// présentations, salutations
for(const nom of["PRESENTATIONS","SALUTS"])for(const p of decl[nom].properties)chaines(p.value).forEach(t=>dit(p.key.name,t));
// histoires
for(const p of decl.CONTES.properties)for(const e of p.value.elements)chaines(prop(e,"dit").value).forEach(t=>dit(p.key.name,t));
// fiches : accueil, présentation de soi, salut
for(const p of decl.PNJ.properties){
  for(const c of["accueil","soi"])dit(p.key.name,txt(prop(p.value,c).value));
  const s=txt(prop(p.value,"salut").value);if(s)dit(p.key.name,s.replace(/^[^«]*« (.*) »$/,"$1"));
}
dit("gaspard","Salut, chasseur ! Montre-moi ton butin.");
// bavardage : « tous » pour chacun, « par » pour un seul
for(const e of decl.BAVARDAGE.elements){
  const tous=prop(e,"tous"),par=prop(e,"par");
  if(tous)for(const t of chaines(tous.value))PNJ.forEach(p=>dit(p,t));
  if(par)for(const q of par.value.properties)chaines(q.value).forEach(t=>dit(q.key.name,t));
}
// réponses de sécurité
for(const q of decl.REPONSES_INTERDITES.properties)for(const t of chaines(q.value))PNJ.forEach(p=>dit(p,t));
// toutes les réponses écrites en dur dans comprendre() : r("texte"…) ou r(["a","b"][…])
const fn=ast.body.find(n=>n.type==="FunctionDeclaration"&&n.id.name==="comprendre");
(function v(n){if(!n||typeof n.type!=="string")return;
  if(n.type==="CallExpression"&&n.callee.name==="r"&&n.arguments[0]){const a=n.arguments[0];
    const t=txt(a);if(t!==null)PNJ.forEach(p=>dit(p,t));
    else if(a.type==="MemberExpression"&&a.object.type==="ArrayExpression")chaines(a.object).forEach(t=>PNJ.forEach(p=>dit(p,t)));
    else if(a.type==="ArrayExpression")chaines(a).forEach(t=>PNJ.forEach(p=>dit(p,t)));
    else if(a.type==="BinaryExpression"&&a.operator==="+"){const g=txt(a.left);if(g!==null&&g.length>20)PNJ.forEach(p=>dit(p,g.trim()))}}
  for(const k in n){const y=n[k];if(Array.isArray(y))y.forEach(v);else if(y&&typeof y.type==="string")v(y)}})(fn);
// réponses calculées (fiches des monstres, chefs) relevées dans le jeu : dynamiques.json ; et les conseils écrits en dur
if(fs.existsSync(path.join(ici,"dynamiques.json")))for(const t of JSON.parse(fs.readFileSync(path.join(ici,"dynamiques.json"),"utf8")))PNJ.forEach(p=>dit(p,t));
const cf=ast.body.find(n=>n.type==="FunctionDeclaration"&&n.id.name==="conseil");
if(cf)chaines(cf).filter(t=>t.length>25).forEach(t=>PNJ.forEach(p=>dit(p,t)));
// l'histoire de l'« histoire » (tableau dans return r([...]) géré ci-dessus) ; les moqueries et blagues
const vu=new Set(),res=sortie.filter(([p,t])=>{const k=p+"|"+t;if(vu.has(k))return false;vu.add(k);return true});
process.stdout.write(JSON.stringify(res));
