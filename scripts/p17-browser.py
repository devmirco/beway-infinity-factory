from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import os
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory="local"))
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'), args=['--no-sandbox'])
 for width in [320,390,1280]:
  p=b.new_page(viewport={'width':width,'height':800},has_touch=True)
  p.set_default_timeout(4500)
  p.on('pageerror',lambda e: print('error',e))
  p.goto(f'http://127.0.0.1:{s.server_port}/366/#oggi')
  p.wait_for_selector('#bw17-entry')
  print(width,p.locator('#app').inner_text()[:100])
  p.locator('.skip-link').focus()
  p.keyboard.press('Enter')
  assert p.url.endswith('#oggi')
  p.locator('#bw17-entry summary').click()
  for i in range(8):
   p.locator('[data-tool='+['date','passi','soglia','bozza','consenso-prova','prezzi','ruolo','media'][i]+']').tap()
   dlg=p.locator('#bw17[open]')
   dlg.wait_for()
   if i==0:
    dlg.locator('[data-step="1"]').click()
    assert dlg.locator('time').get_attribute('datetime')=='2027-01-02'
   if i==2:
    dlg.locator('[name=total]').fill('8')
    for n,result in [('5','Manca una'),('6','75%'),('8','100%')]:
     dlg.locator('[name=right]').fill(n)
     dlg.get_by_text('Calcola',exact=True).click()
     assert result in dlg.inner_text()
   if i>=5:dlg.get_by_text('Riprova').wait_for()
   assert dlg.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),i
   p.keyboard.press('Escape')
   assert p.locator('#bw17[open]').count()==0
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  p.context.set_offline(True)
  p.reload()
  p.locator("#bw17-entry summary").click()
  p.locator("[data-tool=date]").click()
  assert p.locator("#bw17 time").get_attribute("datetime")=="2027-01-01"
  assert p.evaluate("caches.keys().then(async names=>(await Promise.all(names.map(async n=>(await (await caches.open(n)).keys()).every(r=>!r.url.includes('/api/'))))).every(Boolean))")
  print("offline PASS")
  print('8 panels PASS',p.evaluate('navigator.serviceWorker.controller?.state'))
  p.close()
 b.close()
s.shutdown()
