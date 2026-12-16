"""Run from repository root with Playwright and system Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

source = Path('apps/beway366/staging/p11-tools.mjs').read_text()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':320,'height':650}, reduced_motion='reduce')
    page.route('https://localhost/**', lambda r: r.fulfill(body='<main></main>',content_type='text/html'))
    page.goto('https://localhost/')
    requests = []
    page.on('request',lambda r: requests.append(r.url))
    page.add_script_tag(type='module', content=source+"\nwindow.dispose=mount(document.querySelector('main'))")
    page.get_by_text('Avvia', exact=True).click()
    page.wait_for_selector('text="Inspira"', timeout=1500)
    page.wait_for_selector('text="Espira"', timeout=6000)
    page.get_by_text('Pausa',exact=True).click()
    assert page.get_by_role('timer').inner_text().startswith('0:04')
    page.get_by_text('Riprendi',exact=True).click()
    page.get_by_text('Azzera',exact=True).click()
    assert page.get_by_role('timer').inner_text()=='0:00 · 0 cicli'
    fields = page.get_by_role('textbox')
    fields.nth(0).fill('   ')
    fields.nth(1).fill('oggi')
    page.get_by_text('Aggiungi').click()
    assert not page.locator('li').count()
    fields.nth(0).fill('<svg onload=alert(1)>'+'X'*100)
    page.get_by_role('checkbox').check()
    page.get_by_text('Aggiungi').click()
    assert 'Abitudine' in page.locator('li').inner_text() and not page.locator('svg').count()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('li input').check()
    assert '1 su 1' in page.locator('p[role=status]').inner_text()
    page.get_by_text('Rimuovi').click()
    assert not page.locator('li').count()
    page.evaluate('dispose()')
    assert not page.locator('section').count() and not requests
    assert page.evaluate('localStorage.length + sessionStorage.length') == 0
    print('PASS P11 breathing, private habit, counter, removal, XSS, 320px, storage, network, cleanup')
    browser.close()
