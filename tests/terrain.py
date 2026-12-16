from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for mobile,w,h in [(False,1280,720)]:
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile)
  page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
  page.add_init_script('window.requestAnimationFrame=()=>0;sessionStorage.setItem("hunter-sans-ouverture","1")')
  acces={"ouvert":True,"zones":1}
  page.route("**/acces.json*",lambda r:r.fulfill(json=acces,headers={"access-control-allow-origin":"*"}))
  erreurs=[]
  page.on('pageerror',lambda e:erreurs.append(str(e)))
  page.add_init_script('localStorage.setItem("hunter-intro","1")')
  page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
  page.goto('https://test.invalid/',timeout=120000)
  assert not erreurs, erreurs
  page.wait_for_function('!barriere',polling=50)
  print(page.evaluate("""()=>{
    fermer(true);
    const limites=new Map(),textures=new Set();
    let raccords=0,tuilesTestees=0,echantillons=0;
    scene.traverse(o=>{
      for(const m of [].concat(o.material||[]))for(const t of Object.values(m)){
        if(!t?.isTexture||t.isRenderTargetTexture)continue;
        if(!t.image?.width||!t.image?.height)throw Error("texture vide "+o.name+" "+t.type);
        textures.add(t);
      }
    });
    const terrain=carreaux.map(c=>c.m);
    const rayon=new THREE.Raycaster();
    for(const m of terrain)m.updateMatrixWorld();
    for(const p of PONTS)for(let k=-10;k<=10;k++)for(const dx of [-2.29,-1,0,1,2.29])for(const dz of [-.46,0,.46]){
      rayon.set(new THREE.Vector3(p.x+dx,5,p.z+k+dz),new THREE.Vector3(0,-1,0));
      const hit=rayon.intersectObjects(terrain)[0];
      if(!hit||hit.point.y>HAUT_PONT-.06)throw Error("planche masquée "+[p.x,k,dx,dz,hit?.point.y]);
      echantillons++;
    }
    const n=Math.ceil(RAYON/50);
    for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
      const c=carreau(i,j);peindreCarreau(c);tuilesTestees++;
      const {position:p,color,normal,uv}=c.g.attributes;
      for(const a of [p,color,normal,uv])if(!a.array.every(Number.isFinite))throw Error("valeur invalide "+[i,j]);
      for(let k=0;k<p.count;k++){
        if(k%33!==0&&k%33!==32&&k>=33&&k<p.count-33)continue;
        const cle=p.getX(k)+","+p.getZ(k),val=[p.getY(k),color.getX(k),color.getY(k),color.getZ(k),normal.getX(k),normal.getY(k),normal.getZ(k)];
        const voisin=limites.get(cle);
        if(voisin){
          if(voisin.some((x,l)=>Math.abs(x-val[l])>1e-5))throw Error("raccord "+cle);
          raccords++;
        }else limites.set(cle,val);
      }
      scene.remove(c.m);c.g.dispose();
    }
    return {tuilesTestees,raccords,echantillons,textures:textures.size};
  }"""))
  assert not erreurs, erreurs
 b.close()
