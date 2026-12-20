"""Run from repo root with Playwright and optional CHROMIUM executable path."""
import os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=s.serve_forever,daemon=True).start()

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox'])
    p = browser.new_page(viewport={'width':320, 'height':720})
    p.set_default_timeout(1800)
    p.goto(f'http://127.0.0.1:{s.server_port}'+'/apps/beway366/staging/')
    p.evaluate("""async () => {
      window.mod = await import('./privacy-tools.mjs');
      window.cleanup = mod.mountBranco(document.body);
    }""")
    requests = []
    p.on('request', lambda req: requests.append(req.url))
    btn = lambda name: p.get_by_role('button', name=name)
    t = p.locator('textarea')
    check = p.locator('input')
    t.fill('   ')
    check.check()
    assert btn('Anteprima privata').is_disabled()
    msg = '<img src=x onerror=alert(1)>' + 'a'*3972
    t.fill(msg)
    btn('Anteprima privata').click()
    assert p.locator('[data-text]').text_content() == msg and p.locator('img').count() == 0
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    btn('Modifica').click()
    assert t.input_value() == msg and not check.is_checked()
    btn('Cancella bozza').click()
    assert not t.input_value() and not p.locator('[data-text]').text_content()
    t.fill('private')
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    assert not t.input_value()
    p.evaluate('() => { cleanup(); window.cleanup = mod.mountConsent(document.body); }')
    assert btn('Simula consenso').is_disabled() and btn('Simula revoca').is_disabled()
    check.check()
    btn('Simula consenso').click()
    assert btn('Simula consenso').is_disabled() and 'disattivati' in p.get_by_role('status').text_content()
    btn('Simula revoca').click()
    assert btn('Simula revoca').is_disabled() and not check.is_checked()
    btn('Azzera prova').click()
    assert 'Nessuna' in p.get_by_role('status').text_content()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.evaluate('cleanup()')
    assert not requests and p.evaluate('localStorage.length + sessionStorage.length') == 0
    print('PASS P13 + P14 Chromium 320px')
    browser.close()
