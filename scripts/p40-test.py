"""Branco browser checks. Vault, system share and clipboard are local fixtures."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':320,'height':700},timezone_id='Europe/Rome')
    p.set_default_timeout(2500)
    def serve(route):
        path=route.request.url.split('/')[-1]
        if path=='': return route.fulfill(content_type='text/html',body='<textarea id="p5-branco-draft">Originale</textarea><main></main>')
        if path=='p47-vault.mjs':
            return route.fulfill(content_type='text/javascript',body="""let rows=[]; export const vault={get:()=>rows,set:async(k,v)=>{if(window.failure)throw Error(); rows=v}}""")
        if path in ['p40-branco.mjs','p13-voluntary-share.mjs']:
            return route.fulfill(content_type='text/javascript',body=Path('local/366',path).read_text())
        route.abort()
    p.route('**/*',serve)
    p.goto('https://localhost/')
    p.evaluate("""async()=>{
    navigator.share=async ({text})=>{if(window.cancel)throw new DOMException('','AbortError');window.shared=text};
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}});
    window.mod=await import('./p40-branco.mjs');window.stop40=mod.mount(document.querySelector('main'))
    }""")
    b=lambda label:p.get_by_role('button',name=label,exact=True)
    click=lambda label:b(label).click()
    consent=p.get_by_role('checkbox')
    area=p.locator('main textarea')
    def width(): assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    click('Importa bozza dal Branco')
    assert area.input_value()=='Originale' and b('Copia').is_disabled()
    consent.check()
    area.fill('<img src=x>')
    assert not consent.is_checked() and not p.locator('img').count()
    consent.check();click('Copia')
    assert p.evaluate('window.copied')=='<img src=x>' and not consent.is_checked()
    consent.check();click('Condividi…')
    assert p.evaluate('window.shared')=='<img src=x>'
    p.evaluate('window.cancel=true')
    consent.check();click('Condividi…')
    assert 'annullata' in p.get_by_role('status').inner_text()
    width();click('Cancella');assert not area.input_value()
    click('Segnalazione');area.fill('Descrizione')
    p.locator('select').select_option(label='Spam')
    p.get_by_label('Riferimento facoltativo').fill('Fonte')
    consent.check()
    with p.expect_download() as dl: click('Scarica testo')
    assert dl.value.path().read_text()=='Segnalazione · Spam\nRiferimento: Fonte\n\nDescrizione'
    width();click('Agenda')
    title=p.locator('[name=title]');start=p.locator('[name=start]')
    title.fill('caffè;, '+('è'*80));start.fill('2030-01-03T10:00')
    p.evaluate('window.failure=true');click('Salva incontro')
    assert 'non riuscito' in p.get_by_role('status').inner_text() and title.input_value()
    p.evaluate('window.failure=false');click('Salva incontro')
    width()
    with p.expect_download() as dl: click('Esporta .ics')
    raw=dl.value.path().read_bytes()
    assert b'DTSTART:20300103T090000Z' in raw and b'DTEND:20300103T100000Z' in raw and b'\\;\\,' in raw
    assert max(map(len,raw.split(b'\r\n')))<=75
    click('Modifica');title.fill('Aggiornato');click('Aggiorna incontro')
    title.fill('Secondo');start.fill('2030-01-03T10:30');click('Salva incontro')
    assert 'sovrappone' in p.get_by_role('status').inner_text()
    title.fill('Passato');start.fill('2000-01-01T10:30');click('Salva incontro')
    with p.expect_download() as dl: click('Esporta prossimi incontri (.ics)')
    data=dl.value.path().read_text()
    assert 'Passato' not in data and data.count('BEGIN:VEVENT')==2 and 'Aggiornato' in data
    p.once('dialog',lambda dialog:dialog.accept())
    b('Elimina').first.click()
    assert p.locator('article').count()==2
    click('Messaggio');assert not area.input_value()
    p.evaluate('stop40()')
    assert not p.locator('.bw40').count()
    print('PASS P40–42 Chromium 320px with vault, share and clipboard fixtures')
    browser.close()
