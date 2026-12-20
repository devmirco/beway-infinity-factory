from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROME','/usr/bin/chromium'), args=['--no-sandbox'])
 for zone in ['America/Los_Angeles','Europe/Rome']:
  p=b.new_page(timezone_id=zone,viewport={'width':320,'height':650})
  p.goto(f'http://127.0.0.1:{s.server_port}/apps/beway366/staging/')
  p.evaluate("""async()=>{const {mount}=await import('./p9-navigator.mjs');window.unmount=mount(document.body)}""")
  assert p.evaluate("document.body.scrollWidth <= document.body.clientWidth")
  assert p.locator('time').get_attribute('datetime')=='2027-01-01'
  assert p.get_by_text('Precedente').is_disabled()
  assert p.locator('.bw9-branch').text_content()=='AMA'
  p.get_by_text('Successivo').click()
  assert p.locator('.bw9-branch').text_content()=='COSTRUISCI'
  p.get_by_label('Data del percorso').fill('2028-01-01')
  p.get_by_text('Vai al giorno').click()
  assert p.get_by_text('IL MARE').count()==1
  assert p.get_by_text('Successivo').is_disabled()
  p.get_by_text('Precedente').click()
  assert p.locator('time').get_attribute('datetime')=='2027-12-31'
  n=p.get_by_role('spinbutton')
  for bad in ['0','367','3.5','']:
   n.fill(bad); n.press('Enter');assert p.locator('time').get_attribute('datetime')=='2027-12-31'
  n.fill('4');n.press('Enter')
  assert p.locator('.bw9-branch').text_content()=='SENTI'
  assert p.evaluate("""() => {for(let n=1;n<=366;n++){let input=document.querySelector('[type=number]'); input.value=n;input.dispatchEvent(new Event('input'));input.form.requestSubmit(); if(Date.parse(document.querySelector('time').dateTime)!==Date.UTC(2027,0,n))return false;}return true;}""")
  p.evaluate('unmount()')
  assert p.locator('section').count()==0
  print(zone,'PASS')
 b.close()
s.shutdown()
