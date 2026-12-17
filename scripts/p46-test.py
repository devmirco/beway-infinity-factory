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
 for width in [320,360,375,390,412,768,1024,1440]:
  p=b.new_page(viewport={'width':width,'height':750},has_touch=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(5000)
  url=f'http://127.0.0.1:{s.server_port}/366/#oggi'
  p.goto(url)
  dlg=p.locator('#bw17[open]')
  def tool(name):
   btn=p.locator('[data-tool='+name+']')
   btn.wait_for(state='attached')
   if not btn.is_visible():p.locator('#bw17-entry summary').click()
   btn.tap()
   dlg.wait_for()
  def close():
   p.keyboard.press('Escape')
   dlg.wait_for(state='hidden')
  def unlock(create=False,passwd='test account fixture'):
   dlg.locator('[name=secret]').fill(passwd)
   if create:dlg.locator('[name=repeat]').fill(passwd)
   dlg.locator('[type=submit]').click()
  def fits():
   assert dlg.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,dlg.inner_text()[:100])
  tool('tappe')
  dlg.locator('.bw21').wait_for()
  fits();close()
  tool('preferenze')
  dlg.locator('input').first.uncheck()
  dlg.locator('form button').first.click()
  close()
  p.reload()
  p.locator('#bw17-entry').wait_for()
  assert not p.locator('[data-tool=tappe]').is_visible()
  tool('spazio');fits();unlock(True)
  panel=dlg.locator('.bw30')
  panel.locator('[type=text]').fill('Nota privata test')
  panel.locator('textarea').fill('Solo locale')
  panel.get_by_text('Salva',exact=True).click()
  panel.locator('h4').wait_for()
  fits()
  with p.expect_download() as dl:dlg.get_by_text('Scarica copia cifrata').click()
  backup=dl.value.path()
  assert 'Nota privata test' not in backup.read_text()
  close()
  tool('spazio');unlock(False,'wrong phrase test')
  dlg.locator('[role=alert]').get_by_text('Verifica la frase',exact=False).wait_for()
  dlg.locator('[name=alias]').fill('restored')
  dlg.locator('[name=copy]').set_input_files(backup)
  unlock()
  assert panel.locator('h4').inner_text()=='Nota privata test'
  close()
  for name,selector in [('studio','.bw36'),('incontri','.bw40'),('volumi','.bw24'),('account','.p43')]:
   tool(name)
   if name!='account':unlock()
   dlg.locator(selector).wait_for()
   fits();close()
  p.wait_for_function('!!navigator.serviceWorker.controller')
  p.context.set_offline(True)
  p.reload()
  tool('spazio');unlock()
  assert panel.locator('h4').inner_text()=='Nota privata test'
  close()
  p.goto(url+'/apri/tappe')
  dlg.locator('.bw21').wait_for()
  assert not errors,errors
  print(width,'PASS · panels, preferences, backup, restore, offline, deep link')
  p.close()
 b.close()
s.shutdown()
