"""Depuis la racine, python tests/chroniques.py. Profil Chromium temporaire, réseau simulé."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    for phone in [False, True]:
        page = browser.new_page(viewport=dict(width=812,height=375) if phone else dict(width=1280,height=800),
                                has_touch=phone, is_mobile=phone)
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*',lambda r:r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
        page.route('**/acces.json*',lambda r:r.fulfill(json={'ouvert':True,'zones':10},headers={'access-control-allow-origin':'*'}))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        page.add_init_script('try{localStorage.setItem("hunter-intro","1")}catch(e){}')
        page.add_init_script("window.WebSocket = class { constructor(){ throw Error('Relais désactivés pendant les tests') } }")
        page.goto('https://test.invalid/')
        assert not errors,errors
        page.evaluate("""() => {
          window.check=(ok,name)=>{if(!ok)throw Error(name)};
          window.click51=id=>{
            const b=contenu.querySelector('[data-a="journal:'+id+'"]');
            check(b&&!b.disabled,id);b.click();
          };
          auMenu=false;s.nom="V50";s.vus={gaspard:1};sauver();parler("gaspard");click51("gaspard");
          check(contenu.scrollWidth<=contenu.clientWidth+1,"débordement");
          for(const q of [...s.chroniques.jour.contrats,...s.chroniques.semaine.contrats])click51(q.id);
        }""")
        print('Journal',phone,page.evaluate('[MOBILE,contenu.clientHeight,contenu.lastChild.clientHeight]'),flush=True)
        page.evaluate("""() => {
          const c=s.chroniques,[chasse,collecte,boss]=c.jour.contrats;
          check(c.semaine.contrats[0].cible>chasse.cible,"hebdo");
          for(let i=0;i<chasse.cible;i++)frapperMonstre(monstres[0],1e9);
          check(chasse.fait===chasse.cible&&c.semaine.contrats[0].fait===chasse.fait,"chasse");
          chroniques.clic("pause");click51(chasse.id);const argent=s.argent;
          chroniques.clic(chasse.id);check(s.argent===argent&&argent===chasse.or,"double paiement");
          for(let i=0;i<collecte.cible;i++)lacherButin(0,J.x,J.z);
          for(let k=0;k<40;k++){J.invu=9;J.vie=vieMax();maj(.05)}check(collecte.fait===collecte.cible,"collecte");
          s.sac[0]=capacite();chroniques.clic(collecte.id);
          check(c.primes.length===1,"réserve");
          s.sac.fill(0);s.sac[0]=1;s.orSac=1.6;click51("livrer");check(s.sac[4]===1&&s.orSac===1.6,"livraison");
          window.entree51=()=>{
            const p=chroniques.porte.position;
            check(Math.hypot(p.x,p.z)>35,"position");
            J.x=p.x;J.z=p.z;chroniques.avancer(.01);click51("entrer");
            check(chroniques.dedans&&monstres.length===2,"crypte");
          };
          window.vaincre51=()=>{
            for(let i=0;i<3;i++){
              maj(.016);check(monstres.every(m=>m.special),"intrus");
              for(const m of [...monstres])frapperMonstre(m,m.pv);
              chroniques.avancer(2.1);
            }
            J.x=0;J.z=ARENE.z;chroniques.avancer(.01);
            check(!chroniques.dedans,"coffre");
          };
          const avant=monstres;
          entree51();vaincre51();
          check(monstres===avant&&s.chapitre===0&&boss.fait===1&&c.compte.cryptes===1,"retour");
          chroniques.clic(boss.id);check(boss.paye,"boss");
          const t=Date.now,jour=c.jour;
          Date.now=()=>t()+8*86400000;chroniques.clic("pause");
          check(c.jour!==jour&&!c.jour.contrats[0].actif&&!c.semaine.contrats[0].actif,"dates");
          Date.now=t;
        }""")
        print("Contrats et crypte OK",flush=True)
        page.evaluate("""() => {
          const c=s.chroniques;
          J.x=70;J.z=0;
          for(let i=0;i<4;i++){
            chroniques.apparition(i);
            const groupe=chroniques.rencontre.groupe;
            check(groupe.length>0,"apparition");
            chroniques.avancer(3.1);
            if(i){
              const m=groupe[0];
              check(m.piege,"attaque");
              J.x=m.piege.x;J.z=m.piege.z;J.invu=0;J.h=0;
              const vie=J.vie;chroniques.avancer(1.6);check(J.vie<vie,"impact");
              J.vie=vieMax();
            }
            for(const m of groupe)frapperMonstre(m,m.pv);
            check(!chroniques.rencontre&&s.chapitre===0,"boss hors campagne");
          }
          check(c.sceaux===6&&c.compte.legendes===1,"sceaux");
          chroniques.clic("page1");click51("sceaux");check(c.sceaux===3&&s.eclats[1]===1,"échange");
          chroniques.apparition(0);chroniques.avancer(130);
          check(!monstres.some(m=>m.special)&&c.sceaux===3,"expiration");
          chroniques.clic("page2");click51("succes2");chroniques.clic("succes2");
          check(c.titre==="Régicide"&&c.obtenus.length===1,"succès");
          personnage();check(contenu.textContent.includes(c.titre),"profil");
          chroniques.clic("prestige");check(!c.rang,"prestige bloqué");
          s.chapitre=10;s.niv=100;voyager(9);
          const vie=vieMax(),deg=arme().deg,inv=JSON.stringify(s.equip);
          chroniques.clic("page3");click51("confirmer");click51("page3");
          check(!c.rang,"annulation");
          click51("confirmer");click51("prestige");
          check(c.rang===1&&s.niv===100&&s.chapitre===10&&vieMax()>vie&&arme().deg>deg&&JSON.stringify(s.equip)===inv,"prestige");
          frapperMonstre(monstres[0],1e12);check(c.renom===1,"renom");
          sauver();
        }""")
        print("Rencontres et prestige OK",flush=True)
        if not phone:
            page.evaluate("""async () => {
              limite=10;estEditeur=async()=>true; /* le mode test est réservé à l’éditeur */
              const c=s.chroniques;
              for(let i=0;i<10;i++){
                voyager(i);entree51();vaincre51();
                check(s.chapitre===10&&c.compte.cryptes===i+2,"crypte "+i);
              }
              voyager(0);entree51();mourir();cimetiere.dessiner(performance.now()+38001);
              check(!chroniques.dedans&&J.x===0&&J.z===6,"défaite");
              voyager(3);entree51();chroniques.clic("pause");click51("page1");click51("sortir");
              check(!chroniques.dedans&&!monstres.some(m=>m.special),"abandon");
              voyager(4);entree51();voyager(5);
              check(!chroniques.dedans&&s.ici===0&&J.x===0&&J.z===6&&!monstres.some(m=>m.special),"retour sur la carte commune");
              const avant=localStorage.getItem(CLE);
              await basculerTest();chroniques.compter("invocations",200);sauver();
              check(localStorage.getItem(CLE)===avant,"mode test");
              await basculerTest();
              check(s.chroniques.compte.invocations<200,"sortie mode test");
            }""")
            print("Dix cryptes et transitions OK",flush=True)
        page.reload()
        page.evaluate("""() => {
          if(s.chroniques.rang!==1||s.nom!=="V50")throw Error("sauvegarde");
        }""")
        assert not errors,errors
        page.close()
