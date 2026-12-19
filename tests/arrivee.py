"""Depuis la racine du dépôt, sur un stockage isolé."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    for lang, width, height in [('fr',844,390), ('en',1280,720), ('es',740,360)]:
        page = browser.new_page(viewport=dict(width=width, height=height))
        page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
        page.add_init_script(f"localStorage.setItem('hunter-langue','{lang}');window.requestAnimationFrame=()=>0")
        page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
        page.goto('https://test.invalid/')
        result = page.evaluate("""() => {
          s=neuf();s.nom="Louve";s.personnageValide=true;
          const viewport=()=>rendu.getViewport(new THREE.Vector4()).toArray().join();
          const avant=viewport();
          ouvrirArrivee(false);
          const images=Object.values(intro.photos).filter(i=>i instanceof HTMLCanvasElement);
          const ok=images.length===1+Object.keys(LIEUX).length&&images.every(c=>c.width===c.height&&c.width>0)&&avant===viewport();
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
          const canvas=document.createElement("canvas");
          canvas.width=840;canvas.height=384;
          const g=canvas.getContext("2d"), sons=[];
          for(const P of ARRIVEE){
            Anime.oublier();
            const d=[],vus=new Set();
            let fin=P.avant;
            for(const ligne of P.repliques){d.push(fin);fin+=dureeReplique(...ligne)}
            for(let t=0;t<fin;t+=.125){
              const k=d.findLastIndex(x=>x<=t);
              const S={P,d,k,t,tl:k<0?0:t-d[k],voix:0,
                camera(x,y,z){g.setTransform(.6*z,0,0,.6*z,420-x*.6*z,192-y*.6*z)},
                ecran(){g.setTransform(.6,0,0,.6,420,192)},
                une(n){if(vus.has(n))return false;vus.add(n);return true},
                bruit(n){sons.push(n)}};
              Anime.debut(g,t,.04,{l:700,h:320});
              g.save();SCENES[P.decor](S);g.restore();
            }
          }
          if(sons.filter(n=>n==="vitre").length!==1||sons.filter(n=>n==="impact").length!==2)
            throw Error("Synchronisation des chocs "+sons);
          if(!await decoder("bruit|vitre"))throw Error("Vitre muette");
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
