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
  p=b.new_page(viewport={'width':width,'height':820},locale='it-IT',permissions=[],service_workers='block')
  p.set_default_timeout(6000)
  for route in ['suggerimenti','voce','tutor','missioni','abbonamento']:
   p.goto(f'http://127.0.0.1:{s.server_port}/366/#oggi/apri/{route}')
   box=p.locator('#bw17[open]')
   box.wait_for()
   if route=='tutor':
    import secrets
    secret=secrets.token_urlsafe(24)
    box.locator('[name=secret]').fill(secret)
    box.locator('[name=repeat]').fill(secret)
    box.locator('[type=submit]').click()
    box.locator('.bw70').wait_for()
   if route in ['missioni','abbonamento']:box.locator('button[data-reload],.bw69 button').first.wait_for()
   p.wait_for_timeout(240)
   assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,route)
   if width==390:p.screenshot(path=f'logs75/{route}.png')
   print('PASS local layout',width,route)
  p.close()
 b.close()
s.shutdown()
