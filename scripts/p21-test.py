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
 for width,zone in [(320,'Europe/Rome'),(768,'America/Los_Angeles')]:
  p=b.new_page(timezone_id=zone,viewport={'width':width,'height':650})
  p.goto(f'http://127.0.0.1:{s.server_port}/366/data/')
  p.evaluate("""async()=>{document.body.innerHTML='<dialog id="bw17"><div></div></dialog>';document.querySelector("dialog").showModal();const {mount}=await import('/366/p21-month.mjs');window.unmount=mount(document.querySelector('dialog div'))}""")
  p.add_style_tag(url='/366/p17-hub.css')
  a=p.locator('.bw21 a')
  prev=p.get_by_role('button',name='Mese precedente')
  nxt=p.get_by_role('button',name='Mese successivo')
  month=p.locator('[name=month]')
  query=p.locator('input')
  assert prev.is_disabled() and a.count()==31 and month.input_value()=='2027-01'
  assert p.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
  nxt.click();assert a.count()==28
  prev.click();assert a.count()==31
  month.select_option('2028-01')
  assert nxt.is_disabled() and a.count()==1 and 'IL MARE' in a.inner_text()
  assert a.get_attribute('href')=='#giorno/366'
  p.get_by_text('Azzera filtri').click()
  assert query.evaluate("e=>e===document.activeElement")
  more=p.get_by_text('Mostra altre tappe')
  for i in range(11): more.click()
  assert more.is_hidden() and a.evaluate_all("as=>as.every((a,i)=>a.hash==='#giorno/'+(i+1))") and a.count()==366
  assert p.evaluate("document.activeElement.hash==='#giorno/342'")
  query.fill('001');assert a.count()==1 and 'Dove sei dentro' in a.inner_text()
  query.fill('01/01/2028');assert a.count()==1
  query.fill('dóve DENTRO');assert a.count()>1
  query.fill('<img src=x>');assert a.count()==0 and p.locator('img').count()==0
  query.fill('')
  p.locator('[name=weekday]').select_option('0')
  assert all('lunedì' in t for t in a.all_inner_texts()) and '52' in p.get_by_role('status').inner_text()
  p.locator('[name=volume]').select_option('V01')
  assert a.count() and all('V01' in t and 'lunedì' in t for t in a.all_inner_texts())
  p.locator('[name=weekday]').select_option('')
  p.locator('[name=volume]').select_option('?')
  assert a.count()==15 and all('Volume da confermare' in t for t in a.all_inner_texts())
  p.get_by_text('Azzera filtri').click()
  a.first.focus();p.keyboard.press('Enter');assert p.url.endswith('#giorno/1')
  p.evaluate("unmount()");assert p.locator('.bw21').count()==0
  print('P21 P22 PASS',width,zone)
 b.close()
s.shutdown()
