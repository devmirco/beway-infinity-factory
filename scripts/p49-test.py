"""P49, real vault, isolated fixtures, Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/workspace/scratch/9161c61556d9/chrome'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':320,'height':660},timezone_id='America/Los_Angeles')
    p.set_default_timeout(4000)
    def actual(r):
        file=r.request.url.split('/')[-1]
        if not file:return r.fulfill(body='''<main></main><script type=module>
        import {mount} from "./p49-dashboard.mjs"
        import {unlock,vault} from "./p47-vault.mjs"
        window.vault=vault
        unlock(document.querySelector("main"),root=>window.dispose=mount(root,k=>window.dest=k))
        </script>''',content_type='text/html')
        if file=='favicon.ico':return r.abort()
        r.fulfill(body=Path('local/366',file).read_text(),content_type='text/javascript')
    p.route('https://localhost/**',actual)
    p.goto('https://localhost/')
    p.locator('[name=secret]').fill('browser test only')
    p.locator('[name=repeat]').fill('browser test only')
    p.get_by_role('button',name='Crea archivio').click()
    panel=p.locator('.bw49')
    assert 'Nessuna abitudine' in panel.inner_text()
    p.clock.set_fixed_time('2026-12-16T23:30:00Z')
    p.evaluate('''async()=>{
      await vault.set('personal.v1.0',[{title:'HiddenText',days:['2026-12-16','2026-12-10','2026-12-09']},{days:[]}])
      await vault.set('personal.v1.2',[{due:'2026-12-16'},{due:'2026-12-15',done:true}])
      await vault.set('personal.v1.3',[{date:'2026-12-16',seconds:125},{date:'2026-12-17',seconds:30}])
      await vault.set('personal.v1.4',[{date:'2026-12-15',detail:'HiddenText'}])
      await vault.set('library24',{A:{saved:true,note:'HiddenText',marks:[1,2]},B:{saved:true}})
      await vault.set('branco.agenda.v1',[{start:Date.now()-400,end:Date.now()-300},{start:Date.now()-200,end:Date.now()+200,title:'HiddenText'}])
      await vault.set('academy36',{day:'2026-12-17',goal:5,done:2,cards:[{due:'2026-12-17'},{due:'2026-12-18'}],tests:[{correct:3,total:4,day:'2026-12-17'},{correct:2,total:2,day:'2026-12-16'}]})
    }''')
    panel.get_by_text('Aggiorna riepilogo').click()
    text=panel.inner_text()
    for expected in ['Completate oggi · 1 su 2','ultimi 7 giorni · 2','entro oggi · 1','2 min 5 s','Riflessioni · 1 · ultima voce 15/12/2026','In corso fino','Preferiti · 2','Note · 1','Segnalibri · 2','Ripassi oggi · 2 su 5','Schede da ripassare · 1 su 2','salvate · 5 su 6']:
        assert expected in text,(expected,text)
    assert 'HiddenText' not in panel.inner_html()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    for label,key in [('Apri giornata','giornata'),('Apri biblioteca','volumi'),('Apri agenda','incontri'),('Apri studio','studio'),('Apri strumenti personali','spazio')]:
        panel.get_by_role('button',name=label,exact=True).click()
        assert p.evaluate('dest')==key
    p.evaluate('dispose()')
    assert not panel.count()
    print('PASS P49 real vault, fixtures, private summaries, Rome/local midnight, 5 destinations, mobile, cleanup')
    browser.close()
