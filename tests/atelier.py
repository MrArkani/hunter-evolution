from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844, height=390))
    page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.on('pageerror', lambda e: print(str(e)[:120]))
    page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
    page.goto('https://test.invalid/')
    assert page.evaluate("""() => {
      if(monChasseur()!==MOI||s.look.sexe!==0)return false;
      s.perso=7;s.look=null;ongletP='perso';personnage();
      if(contenu.querySelector('[data-a^="perso:"]'))return false;
      actionCreateur('ouvrir');
      if(crEssai.sexe!==0)return false;
      actionCreateur('annuler');
      if(s.perso!==7||s.look!==null)return false;
      actionCreateur('ouvrir');
      for(const [id,noms] of Object.entries(ATELIER)){
        if(noms.length!==50||new Set(noms).size!==50)throw Error(id);
      }
      return true;
    }""")
    print("Neutre, ancien profil et listes OK")
    import base64
    doublons=[]
    for champ in ['tenue','chaussure','gant','bas','chapeau','extra','dos','barbe','yeux','bouche','sourcil','nez']:
        result=page.evaluate("""champ=>{
          const mode=['tenue','chaussure','gant'].includes(champ);
          const cadre=({chaussure:'pieds',gant:'main',tenue:'corps',bas:'corps',dos:'dos'})[champ]||'tete';
          const canvas=document.createElement('canvas');
          canvas.width=800; canvas.height=400;
          const images=[];
          for(let i=0;i<50;i++){
            const look={...lookNeutre(),[champ]:mode?i*5+2:i};
            const img=new Image();
            img.src=photoLook(look,champ==='extra'&&i===5?'corps':cadre,80,80);
            images.push(img);
          }
          return Promise.all(images.map(i=>i.decode())).then(()=>{
            images.forEach((img,i)=>canvas.getContext('2d').drawImage(img,i%10*80,Math.floor(i/10)*80));
            return [new Set(images.map(i=>i.src)).size,canvas.toDataURL()];
          })
        }""",champ)
        print(champ,result[0],flush=True)
        open('/tmp/'+champ+'.png','wb').write(base64.b64decode(result[1].split(',')[1]))
        if result[0]!=50: doublons.append(champ)
    assert page.evaluate("""()=>{
      actionCreateur('rubrique','tenue');
      actionCreateur('set','tenue','249');
      actionCreateur('set','chaussure','246');
      actionCreateur('set','gant','247');
      actionCreateur('fini');
      return monChasseur()===MOI;
    }""")
    page.reload()
    assert page.evaluate('s.look.tenue===249 && s.look.chaussure===246 && s.look.gant===247')
    page.unroute_all(behavior='wait')
    browser.close()
    assert not doublons,doublons
    print('OK')
