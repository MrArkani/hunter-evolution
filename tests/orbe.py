"""Contrôle du dernier plan de la visite, sans démarrer le moteur 3D."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={"width": 840, "height": 384})
    page.set_content('<body style="margin:0"><canvas width="840" height="384"></canvas></body>')
    for script in ('source/anime.js','source/scenes.js'):
        page.add_script_tag(path=script)
    page.evaluate("""() => {
      const g=document.querySelector('canvas').getContext('2d');
      const dessiner=Anime.perso;
      let visible;
      Anime.perso=(nom,a)=>{
        if(nom==='passeur')visible=g.globalAlpha;
        dessiner(nom,a);
      };
      window.image=tl=>{
        visible=null;
        const t=100+tl;
        Anime.debut(g,t,1/30,{l:700,h:320});
        g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,840,384);
        g.save();
        SCENES.portes({t,tl,k:17,d:[2],P:{repliques:Array(18)},une:()=>false,
          camera(x,y,z){g.setTransform(.6*z,0,0,.6*z,420-x*.6*z,192-y*.6*z)},
          ecran(){g.setTransform(.6,0,0,.6,420,192)}});
        g.restore();return visible;
      };
    }""")
    for t in (0,1.6,2.4,3.8,4.4,4.7,4.95,5.1,5.8,6.3,7,9):
        alpha=page.evaluate("t=>image(t)",t)
        if t>=4.95:
            assert alpha is None, (t,alpha)
        elif t<=3.8:
            assert alpha==1
        else:
            assert 0<alpha<=1
    browser.close()
    print('Orbe OK')
