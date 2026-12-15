from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844, height=390))
    page.route('**/*', lambda r: r.fulfill(path='jeu.html') if r.request.url=='https://test.invalid/' else r.abort())
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.on('pageerror', lambda e: print(str(e)[:120]))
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
    assert page.evaluate("()=>{actionCreateur('fini');return s.perso===MOI&&s.look.dos===1}")
    page.reload()
    assert page.evaluate("s.perso===MOI&&s.look.dos===1")
    print('OK')
