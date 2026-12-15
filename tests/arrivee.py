"""Depuis la racine du dépôt, sur un stockage isolé."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    for lang, width, height in [('fr',844,390), ('en',1280,720), ('es',740,360)]:
        page = browser.new_page(viewport=dict(width=width, height=height))
        page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
        page.add_init_script(f"localStorage.setItem('hunter-langue','{lang}');window.requestAnimationFrame=()=>0")
        page.goto('https://test.invalid/')
        result = page.evaluate("""() => {
          s=neuf();s.nom="Louve";s.personnageValide=true;
          const viewport=()=>rendu.getViewport(new THREE.Vector4()).toArray().join();
          const avant=viewport();
          ouvrirArrivee(false);
          const images=Object.values(intro.photos).filter(i=>i instanceof HTMLCanvasElement);
          const ok=images.length===7&&images.every(c=>c.width===c.height&&c.width>0)&&avant===viewport();
          const g=intro.toile.getContext("2d"), textes=[];
          g.fillText=t=>textes.push(t);
          Anime.debut(g,1,.016,{l:700,h:320});
          const P=ARRIVEE.find(p=>p.decor==="portes");
          const S={t:80,tl:2,P,d:[2],camera(){},ecran(){},une(){return false},voix:0};
          for(const k of [1,2,3,4,5,6,7,P.repliques.length-2])SCENES.portes({...S,k});
          finirIntro();
          const depart=s.argent;
          missionVictoire();missionVictoire();
          entrer('quetes');pieds.z=-1;majDedans(.016);
          if(!s.mission||s.argent!==depart)throw Error('prime prématurée');
          sortir();missionVictoire();missionVictoire();
          entrer('boutique');pieds.z=-1;majDedans(.016);
          if(!s.mission||s.mission.n!==3||s.argent!==depart)throw Error('Gaspard');
          sortir();entrer('quetes');pieds.z=-1;majDedans(.016);majDedans(.016);
          return [ok,textes.at(-1),s.argent-depart,s.mission,s.argent]
        }""")
        print(lang,result,flush=True)
        assert result[:4]==[True,{'fr':'Voir Aldric à la maison des quêtes','en':'See Aldric at the quest house','es':'Visita a Aldric en la casa de misiones'}[lang],150,None]
        voices = page.evaluate("""async () => {
          const keys=new Set();
          for(const [who,text] of ARRIVEE.flatMap(plan=>plan.repliques)){
            if(who!=="passeur")continue;
            const key=cleVoix(who,text), audio=await decoder(key);
            if(!audio||!audio.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error(key);
            if(Math.abs(audio.duration-REPLIQUES[key][0])>.15)throw Error("Durée "+key);
            if(dureeReplique(who,text)<audio.duration)throw Error("Coupure "+key);
            parlerVoix(text,who);
            await new Promise(resolve=>setTimeout(resolve,0));
            if(voixSource?.buffer!==audio)throw Error("Lecture "+key);
            taire();
            keys.add(key);
          }
          return keys.size;
        }""")
        assert voices==23, voices
        print(lang,voices,"voix OK",flush=True)
        page.reload()
        assert page.evaluate('() => [s.nom,s.argent,s.mission]')==['Louve',result[4],None]
        page.close()
    browser.close()
