"""Private circles on actual local vault with a synthetic P40 agenda."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':320,'height':700})
    p.set_default_timeout(3500)
    def serve(route):
        path=route.request.url.split('/')[-1]
        if path=='': return route.fulfill(content_type='text/html',body='<main></main>')
        if path in ['p53-circles.mjs','p47-vault.mjs']:
            return route.fulfill(content_type='text/javascript',body=Path('local/366',path).read_text())
        route.abort()
    p.route('**/*',serve)
    def unlock(create):
        p.goto('https://localhost/')
        p.evaluate("""async()=>{
        window.v=await import('./p47-vault.mjs');window.m=await import('./p53-circles.mjs');
        v.unlock(document.querySelector('main'),async root=>{
          if(!v.vault.get('branco.agenda.v1',null))await v.vault.set('branco.agenda.v1',[{id:'a',title:'Evento',start:1932323254000,place:'Privato'}]);
          window.dispose=m.mount(root);
        });
        }""")
        p.locator('[name=secret]').fill('fixture-only-123')
        if create:p.locator('[name=repeat]').fill('fixture-only-123')
        p.locator('form button').first.click()
        p.locator('.bw53').wait_for()
    unlock(True)
    def click(name):p.get_by_role('button',name=name,exact=True).click()
    p.locator('[name=title]').fill('Cerchio Uno')
    p.locator('[name=meeting]').select_option('a')
    click('Salva cerchio')
    p.locator('[name=task]').fill('<img src=x>')
    p.locator('[name=owner]').fill('Facilitatore')
    click('Aggiungi attività')
    click('Modifica')
    assert not p.locator('img').count()
    p.locator('[name=task]').fill('Azione')
    click('Aggiorna attività')
    click('Concludi')
    p.get_by_text('Riapri').wait_for()
    assert 'Azione' not in p.locator('pre').inner_text()
    click('Riapri')
    p.get_by_text('Concludi').wait_for()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert 'Cerchio Uno' not in p.evaluate('JSON.stringify(localStorage)')
    unlock(False)
    with p.expect_download() as dl:click('Scarica bozza TXT')
    data=dl.value.path().read_text()
    assert 'Azione' in data and 'Evento' in data and 'Privato' not in data and 'Facilitatore' in data
    p.once('dialog',lambda dialog:dialog.accept())
    click('Elimina cerchio')
    p.locator('[data-plan]').wait_for(state='hidden')
    assert p.evaluate("v.vault.get('branco.agenda.v1',[]).length")==1
    p.evaluate('dispose()')
    assert not p.locator('.bw53').count()
    print('PASS P53 Chromium 320px with real vault and synthetic meeting')
    browser.close()
