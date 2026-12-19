"""V187 — parcours du chapitre I dans le client livré. Profil et réseau isolés."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    for lang, width, height, route in [("fr", 1280, 800, 1), ("en", 844, 390, 2), ("es", 640, 320, 1)]:
        phone = width < 1000
        pg = browser.new_page(viewport=dict(width=width, height=height), has_touch=phone, is_mobile=phone)
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.route("**/*", lambda r: r.fulfill(path="jeu.html") if r.request.url == "https://test.invalid/" else r.abort())
        pg.add_init_script(f"localStorage.setItem('hunter-langue','{lang}')")
        pg.add_init_script("""
          window.requestAnimationFrame=()=>0;
          sessionStorage.setItem('hunter-sans-ouverture','1');localStorage.setItem('hunter-intro','1');
          window.WebSocket=class {constructor(){throw Error('offline')}};
          window.fetch=async url=>String(url).includes('acces.json')?Response.json({ouvert:true,zones:1}):Response.error();
        """)
        pg.goto("https://test.invalid/", timeout=120000)
        assert not errors, errors
        pg.wait_for_function("!barriere", polling=50)
        pg.evaluate("""()=>{
          window.check=(ok,nom)=>{if(!ok)throw Error(nom+" "+JSON.stringify(s.campagne))};
          window.clic=v=>{
            const b=contenu.querySelector('[data-a="camp:'+v+'"]');
            check(b&&!b.disabled,"bouton "+v);b.click();
          };
          window.pose=(x,z)=>Object.assign(J,{x,z,y:sol(x,z),vie:vieMax()});
          window.suite=(q,i)=>check(s.campagne?.q===q&&s.campagne.i===i,'étape attendue '+q+'.'+i);
          window.retour=()=>{s=Object.assign(neuf(),lirePartie(localStorage.getItem(CLE)))};
          window.lire=()=>{
            check(!enPause,'pause');
            const p=campagne.guide();
            check(p&&Number.isFinite(p.x)&&Number.isFinite(p.z),'guidage');
            if(!p.marcel&&!p.maison)check(!voisins(p.x,p.z).some(b=>Math.hypot(p.x-b.x,p.z-b.z)<b.r+.1),'indice dans un obstacle '+p.nom);
            pose(p.x,p.z);campagne.maj();boutonsLieu();
            if(p.maison){
              entrer(p.maison);check(!campagne.agir(),'loin du comptoir');
              pieds.z=-1;majDedans(.016);check(!$("bRecit").hidden,'service de campagne');
              if(!MOBILE)check(!$('bService').textContent.includes('('+R.touches.marchand[1]+')'),'touche de service en double');
              $("bRecit").click();
            }else if(MOBILE){
              check(!$("bEntrer").hidden,'bouton action');$("bEntrer").click();
            }else actionLieu();
            check(contenu.className==='recitCamp'&&enPause,'dialogue '+contenu.className);
            check(contenu.scrollWidth<=contenu.clientWidth+1&&contenu.offsetHeight<=innerHeight,'taille dialogue');
          };
          window.repondre=(k=0)=>clic('rep:'+s.campagne.q+':'+s.campagne.i+':'+k);
          window.etape=(k=0)=>{lire();repondre(k);if(dedans)sortir()};
          window.defense=(n)=>{
            const p=campagne.guide();pose(p.x,p.z);
            for(let j=0;j<n;j++){
              campagne.maj();campagne.maj();
              const ennemis=monstres.filter(m=>m.patrouille===s.campagne.q);
              check(ennemis.length>0&&ennemis.length<=2,'meute');
              check(ennemis.every(m=>m.y>EAU),'mauvais terrain');
              tuer(ennemis[0]);
              if(!j){monstres.filter(m=>m.patrouille).forEach(retirer);retour();check(s.campagne.n===1,'reprise de vague')}
            }
            check(!monstres.some(m=>m.patrouille),'vague finie');
          };
          s=neuf();s.nom="Aude";s.arrive=1;s.mission={n:1};muet=true;R.voix=false;
          fermer(true);pose(1,12);campagne.hud();
          check($('bCampagne').textContent.includes('1/3'),'reprise');
          s.quetes={act:['bois10','bois30','bois80','pierre8'],prog:{},vus:{},fait:[]};
          missionVictoire();missionVictoire();missionVictoire();
          entrer('quetes');pieds.z=-1;majDedans(.016);majDedans(.016);
          check($('bCampagne').textContent.includes('Marcel'),'suivi dans la maison');
          sortir();
          check(s.argent===150&&!s.mission&&s.quetes.act.length===4,'prime unique');
          suite(1,0);check(campagne.guide().marcel,'succession des objectifs');
          quetes.hud();check($('quete').children.length===4,'quatre emplacements');
          pose(300,0);check(!campagne.agir(),'action à distance');
          campagne.hud();
          if(MOBILE)$('bCampagne').click();
          else window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));
          check(contenu.className==='campagne','raccourci');
          check(contenu.querySelectorAll('.cpChap').length===10&&contenu.querySelectorAll('.cpEtape').length===10,'chapitres et quêtes');
          for(let i=9;i>=0;i--){
            clic('ch:'+i);
            check(!!contenu.querySelector('.cpFutur')===!!i,'chapitre verrouillé');
            check(contenu.scrollWidth<=contenu.clientWidth+1&&contenu.offsetHeight<=innerHeight,'taille journal');
          }
          clic('suivi');check(!campagne.guide(),'suivi désactivé');
          campagne.ouvrir();clic('carte');
          check(contenu.className==='atlas'&&campagne.guide(),'atlas');fermer(true);
          check(!balises().length,'aucune balise ajoutée');
          etape();suite(1,1);etape();suite(2,0);
          etape();lire();repondre(0);suite(2,1);check(enPause,'mauvaise empreinte');repondre(1);
          etape();etape(2);suite(4,0);
        }""")
        assert not errors, errors
        pg.evaluate("""route=>{
          etape(route-1);retour();suite(4,1);check(s.campagne.voie===route,'itinéraire');
          if(route===1)defense(3);else etape();
          etape();etape();suite(5,0);
          etape();etape();etape();etape();suite(6,0);
          lire();repondre(1);suite(6,0);repondre(2);repondre(0);repondre(1);suite(6,1);
          etape();suite(7,0);etape();etape();etape();suite(7,3);
          defense(4);suite(8,0);
          etape(1);etape();defense(3);suite(9,0);
          if(route===2){s.chapitre=1;s.boss=true;s.niv=11}
          else{
            check(!campagne.agir(),'chef requis');
            s.niv=10;campagne.ouvrir();contenu.querySelector('[data-a=duel]').click();
            check(chroniques.duel&&alpha.type==='alpha','duel');
            tuer(alpha);fermer(true);chroniques.avancer(.05);
            check(s.chapitre===1&&!chroniques.dedans,'sortie du duel');
          }
          const argentAvant=s.argent;
          etape();suite(10,0);
          check(s.argent===argentAvant+200&&s.chapitre===1&&s.campagne.voie===route,'récompense');
          clic('lampe');retour();check(s.campagne.eteinte,'lanterne éteinte');
          clic('lampe');fermer(true);retour();
          check(!s.campagne.eteinte&&!campagne.guide()&&!campagne.agir(),'terminé');
          const proche=ajouter('loup',45,-10);proche.y=sol(45,-10);pose(44,-10);campagne.maj();
          check(scene.children.some(o=>o.isSprite&&o.visible&&o.position.x===45&&o.position.z===-10),'empreinte');
          quetes.ouvrir();check(contenu.querySelector('#quetesFiche'),'journal K');clic('ouvrir');suite(10,0);
          check(s.argent===argentAvant+200,'aucune seconde prime');
          s=neuf();s.arrive=1;s.chapitre=1;s.niv=11;fermer(true);campagne.ouvrir();
          check(contenu.querySelectorAll('.cpFaite').length===1&&!s.argent,'ancienne partie V186');
          fermer(true);s=neuf();campagne.hud();check($('bCampagne').hidden&&!campagne.guide(),'nouvelle partie');
        }""", route)
        assert not errors, errors
        print(lang, width, 'OK — 10 quêtes, route', route, flush=True)
        pg.close()
    browser.close()
