from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1]/'local')
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'), args=['--no-sandbox'])
 p=b.new_page(timezone_id='Europe/Rome',viewport={'width':320,'height':650})
 p.set_default_timeout(4000)
 def start(new=False):
  p.goto(f'http://127.0.0.1:{s.server_port}/366/data/')
  p.evaluate("""async()=>{document.body.innerHTML='<dialog id="bw17"><header><button>Chiudi</button></header><div></div></dialog>';document.querySelector("dialog").showModal();const {mount}=await import('/366/p48-daily.mjs');const {unlock,lock}=await import('/366/p47-vault.mjs');unlock(document.querySelector('dialog div'),root=>{const dispose=mount(root);window.cleanup=()=>{dispose();lock()}})}""")
  p.add_style_tag(url='/366/p17-hub.css')
  p.locator('[name=secret]').fill('test secret 12345678')
  if new:p.locator('[name=repeat]').fill('test secret 12345678')
  p.locator('button[type=submit]').click()
  p.locator('.bw48').wait_for()
 start(True)
 def choose(day):
  p.locator('.bw48 input').fill(day)
 def save(action):
  p.locator('[data-'+action+']').click()
  p.wait_for_function("!document.querySelector('.bw48').hasAttribute('aria-busy')")
 def value(attr):return p.locator('[data-'+attr+']').inner_text()
 choose('2027-01-01');save('yes')
 p.locator('[data-next]').click();save('yes')
 assert '2.' in value('streak')
 p.locator('[data-next]').click();save('no')
 assert value('count')=='2 fatti · 1 non fatti · 0 da annotare'
 assert value('streak').endswith('2.')
 save('yes');assert value('streak').endswith('3.')
 assert p.evaluate("!JSON.stringify(localStorage).includes('checkins366-v1')")
 p.evaluate('cleanup()');start()
 choose('2027-01-02')
 assert value('streak').endswith('3.')
 save('del');assert value('streak').endswith('1.')
 assert value('count')=='2 fatti · 0 non fatti · 1 da annotare'
 choose('2028-01-01')
 assert 'IL MARE' in value('title') and p.locator('[data-link]').get_attribute('href')=='#giorno/366'
 assert p.locator('[data-next]').is_disabled()
 save('no');p.locator('.bw48 summary').click()
 p.locator('.bw48 select').select_option('false')
 assert p.locator('[data-history] button').count()==1
 assert p.evaluate("document.querySelector('.bw48').scrollWidth<=document.querySelector('.bw48').clientWidth")
 p.evaluate("localStorage.setItem(localStorage.key(0),'conflict')")
 save('yes')
 assert 'non salvata' in p.locator('.bw48 [role=alert]').inner_text()
 assert p.locator('[data-no]').get_attribute('aria-pressed')=='true'
 p.evaluate('cleanup()')
 print('P48 PASS Chromium 320px')
 b.close()
s.shutdown()
