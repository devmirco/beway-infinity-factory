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
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [320,390,1024]:
  p=b.new_page(viewport={'width':width,'height':750},has_touch=True,service_workers='block')
  errors=[];sent=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('request',lambda r:sent.append(r.url) if r.method!='GET' else None)
  p.set_default_timeout(4000)
  p.goto(f'http://127.0.0.1:{s.server_port}/366/#branco')
  p.evaluate("async()=>{await import('./p61-community.mjs')}")
  bridge=p.locator('[data-bw61-export]')
  bridge.wait_for()
  def check():
   assert p.locator('#app h1').count()==1
   assert not p.locator('#app [data-tool=bozza],.p5-offline').count()
   assert p.locator('#app [data-tool=incontri]').count()==p.locator('#app [data-tool=cerchi]').count()==1
   assert bridge.is_disabled() and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  check()
  field=p.locator('#p5-branco-draft')
  field.fill('bozza di prova')
  bridge.tap()
  p.locator('#bw17 [name=secret]').fill('fixture-vault-123')
  p.locator('#bw17 [name=repeat]').fill('fixture-vault-123')
  p.locator('#bw17 form button[type=submit]').tap()
  msg=p.locator('#bw17 .bw40 textarea')
  msg.wait_for()
  assert not msg.input_value()
  p.locator('[data-import]').tap()
  assert msg.input_value()=='bozza di prova'
  assert p.locator('#bw17 .bw40 input[type=checkbox]').is_checked()==False
  p.locator('#bw17 header button').tap()
  assert field.input_value()=='bozza di prova'
  p.locator('[data-p5b-action=clear]').tap()
  check()
  p.locator('#app [data-tool=cerchi]').tap()
  p.locator('#bw17 [name=secret]').fill('fixture-vault-123')
  p.locator('#bw17 form button[type=submit]').tap()
  p.locator('#bw17 .bw53').wait_for()
  p.locator('#bw17 header button').tap()
  field.fill('bozza di prova')
  p.evaluate("location.hash='oggi'")
  p.locator('#bw17-entry[data-route=oggi]').wait_for()
  assert not p.locator('[data-bw61-export]').count()
  p.evaluate("location.hash='branco'")
  bridge.wait_for()
  check()
  assert not field.input_value() and not errors,(errors,field.input_value())
  assert 'bozza di prova' not in p.evaluate("JSON.stringify(localStorage)") and not sent,sent
  print('PASS P61',width)
  p.close()
 b.close()
s.shutdown()
