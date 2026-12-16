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
      const initial=JSON.stringify([s.perso,s.look]);
      actionCreateur('ouvrir');
      actionCreateur('hasard');
      actionCreateur('annuler');
      if(initial!==JSON.stringify([s.perso,s.look]))return false;
      actionCreateur('ouvrir');
      actionCreateur('rubrique','dos');
      actionCreateur('set','dos','1');
      return crAngle>3 && document.querySelector('.apercu img').src.startsWith('data:');
    }""")
    page.wait_for_selector('img[data-vig^="dos|1|"][src]', state='attached',timeout=12000)
    assert page.evaluate("""() => {
      const grille=document.querySelector('.createur .options');
      const image=document.querySelector('.createur .apercu img'), avant=image.src;
      actionCreateur('tourner','1');
      return grille.isConnected && image.src!==avant;
    }""")
    assert page.evaluate("""() => {
      actionCreateur('rubrique','coiffe');
      actionCreateur('set','cheveux','6');
      return COIFFES.length===50 && document.querySelectorAll('img[data-vig^="coiffe|"]').length===50;
    }""")
    page.wait_for_function("""() => [...document.querySelectorAll('img[data-vig^="coiffe|"]')]
        .every(i=>i.naturalWidth>0)""", polling=250, timeout=180000)
    assert page.evaluate("""() => {
      const images=[...document.querySelectorAll('img[data-vig^="coiffe|"]')];
      const canvas=document.createElement('canvas');
      canvas.width=800; canvas.height=400;
      images.forEach((img,i)=>canvas.getContext('2d').drawImage(img,i%10*80,Math.floor(i/10)*80,80,80));
      window.planche=canvas.toDataURL();
      return new Set(images.map(i=>i.src)).size;
    }""")==50
    import base64
    open('/tmp/coupes.png','wb').write(base64.b64decode(page.evaluate("window.planche.split(',')[1]")))
    assert page.evaluate("""()=>{
      actionCreateur('set','coiffe','49');
      const avant=document.querySelector('.apercu img').src;
      actionCreateur('set','cheveux','10');
      return avant!==document.querySelector('.apercu img').src;
    }""")
    assert page.evaluate("()=>{actionCreateur('fini');return s.perso===MOI&&s.look.dos===1}")
    page.reload()
    assert page.evaluate("s.perso===MOI&&s.look.dos===1&&s.look.coiffe===49&&s.look.cheveux===10")
    page.unroute_all(behavior='wait')
    browser.close()
    print('OK')
