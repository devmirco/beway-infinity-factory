"""P58 browser contract checks. All API traffic is intercepted, no staging writes."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/workspace/scratch/9161c61556d9/chrome'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':320,'height':660})
    p.set_default_timeout(3000)
    p.on('dialog',lambda d:d.accept())
    routes={'life-wheel':('scores','salute relazioni lavoro denaro crescita ambiente svago senso'.split()),'maslow':('levels','fisiologici sicurezza appartenenza stima autorealizzazione'.split())}
    saved={k:None for k in routes}
    calls=[]
    posts=[]
    mode='ok'
    def actual(r):
        req=r.request
        file=req.url.split('/')[-1]
        if not file:return r.fulfill(body='''<main></main><script type=module>
        import {mount} from "./p30-personal.mjs"
        window.dispose=mount(document.querySelector("main"))
        </script>''',content_type='text/html')
        if file=='favicon.ico':return r.abort()
        if file=='p47-vault.mjs':
            return r.fulfill(body="export const vault={get:(k,d)=>d,set:()=>{throw Error('unexpected local write')}}",content_type='text/javascript')
        if file.endswith('.mjs'):return r.fulfill(body=Path('local/366',file).read_text(),content_type='text/javascript')
        assert req.url.startswith('https://localhost/366/api/v1/')
        calls.append((file,req.method))
        if file=='me':
            if mode=='guest':return r.fulfill(status=401,json={'ok':False})
            return r.fulfill(json={'ok':True,'user':{'id':2 if mode=='switch' else 1},'csrf_token':'' if mode=='csrf' else 'fixture-only'})
        field,keys=routes[file]
        if req.method=='POST':
            assert req.headers['x-csrf-token']=='fixture-only'
            assert list(req.post_data_json)==[field]
            body=req.post_data_json[field]
            assert list(body)==keys
            assert all(type(v)==int and 0<=v<=10 for v in body.values())
            posts.append(body)
            if mode!='stale':saved[file]=body
            return r.fulfill(json={'ok':True,field:body})
        values=saved[file]
        if mode=='invalid':values={keys[0]:11}
        if mode=='conflict':values={k:2 for k in keys}
        return r.fulfill(json={'ok':True,field:values})
    p.route('**/*',actual)
    p.goto('https://localhost/')
    menu=p.locator('select').first
    menu.select_option('5')
    box=p.locator('.bw30 section')
    status=box.locator('[role=status]')
    load=box.get_by_text('Carica dal server')
    save=box.get_by_text('Salva sul server')
    assert not calls
    for mode,message in [('guest','Sessione'),('csrf','Sessione'),('invalid','dati non validi')]:
        load.click()
        expect(status).to_contain_text(message)
        assert not box.locator('select').count()
    mode='ok'
    for i,(path,(field,keys)) in enumerate(routes.items()):
        menu.select_option(str(5+i))
        load.click()
        expect(status).to_contain_text('Nessuna valutazione')
        selectors=box.locator('select')
        expect(selectors).to_have_count(len(keys))
        for j in range(len(keys)):
            expect(save).to_be_disabled()
            selectors.nth(j).select_option('10' if j else '0')
        save.click()
        expect(status).to_contain_text('salvati e riletti')
        assert posts[-1][keys[0]]==0 and posts[-1][keys[-1]]==10
        assert calls[-2:]==[(path,'GET'),('me','GET')]
        expect(save).to_be_disabled()
        load.click()
        expect(status).to_contain_text('Valori letti')
        expect(selectors.first).to_have_value('0')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    selectors.first.select_option('3')
    mode='conflict'
    save.click()
    expect(status).to_contain_text('cambiati')
    mode='switch'
    save.click()
    expect(status).to_contain_text('Account cambiato')
    expect(selectors).to_have_count(0)
    assert len(posts)==2
    mode='stale'
    load.click()
    expect(status).to_contain_text('Valori letti')
    selectors.first.select_option('8')
    save.click()
    expect(status).to_contain_text('non verificato')
    assert len(posts)==3
    assert p.evaluate('localStorage.length+sessionStorage.length')==0
    p.evaluate('dispose()')
    print('PASS P58 wheel + Maslow API fixtures, explicit load, CSRF, no defaults, exact payload, readback, guest, malformed response, stale data, conflict, identity switch, mobile')
    browser.close()
