from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844, height=390))
    page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.on('pageerror', lambda e: print(str(e)[:120]))
    page.goto('https://test.invalid/')
    assert page.evaluate("""() => {
      const clic=a=>contenu.querySelector('[data-a="'+a+'"]').click();
      accueil();clic("jouer");
      contenu.querySelector("#champNom").value="Louve";
      clic("nom:jouer");
      if(!contenu.querySelector(".createur")||intro||s.nom!=="Louve")return false;
      clic("cr:annuler");
      clic("jouer");
      clic("cr:set:sexe:2");
      clic("cr:fini");
      return intro?.arrivee && s.look.sexe===2 && s.personnageValide;
    }""")
    page.reload()
    assert page.evaluate("""() => {
      if(s.nom!=="Louve"||s.look.sexe!==2||creationInitiale())return false;
      s=neuf();s.arrive=1;if(creationInitiale())return false;
      s=neuf();s.perso=4;if(creationInitiale())return false;
      s=neuf();s.look.tenue=32;if(creationInitiale())return false;
      s=neuf();s.nom="Loup";suiteNom("jouer");
      actionCreateur('fini');
      return intro?.arrivee && !creationInitiale();
    }""")
    page.unroute_all(behavior="wait")
    browser.close()
    print("OK")
