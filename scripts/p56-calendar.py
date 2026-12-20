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
 # Fixture derived from local draft. Runtime also checks the pinned v090 ranges hash.
 p=b.new_page(viewport={'width':320,'height':650})
 p.set_default_timeout(3000)
 p.goto(f'http://127.0.0.1:{s.server_port}/366/data/')
 p.evaluate("""async()=>{
  document.body.innerHTML='<div></div>';
  const {mount}=await import('/366/p21-month.mjs');
  const plan=(await import('/366/data/JOURNEY_366_PLAN_v3.mjs')).default;
  const raw={ok:true,contract_baseline:'1.0.0',schema_version:'1.2.0-draft',days:plan.days.map(d=>({...d,title:d.day_number===366?'IL MARE':d.title}))};
  const cases=[null, {...raw,days:raw.days.slice(1)}, {...raw,contract_baseline:'2'}, structuredClone(raw), raw];
  cases[3].days[187].volume_id=41;
  window.fetch=async (url,options)=>{
   if(url!=='/366/api/v1/journey'||options.cache!=='no-store'||options.credentials!=='same-origin')throw Error();
   const test=cases.shift();
   return new Response(JSON.stringify(test),{status:test?200:401});
  };
  window.start=()=>{window.cleanup=mount(document.querySelector('div'))};
  start();
 }""")
 p.locator('summary').click()
 p.locator('[name=month]').select_option('')
 p.locator('[name=volume]').select_option('?')
 a=p.locator('.bw21 a')
 check=p.locator('.bw21-check')
 assert a.count()==15
 for _ in range(4):
  check.click()
  p.wait_for_function("!document.querySelector('.bw21-check').disabled")
  assert a.count()==15 and 'Confronto non disponibile' in p.locator('.bw21-source').inner_text()
 check.click()
 check.wait_for(state='hidden')
 assert p.locator('[name=volume] option[value="?"]').count()==0
 for _ in range(11):p.locator('.bw21-more').click()
 assert a.count()==366
 assert [i+1 for i,t in enumerate(a.all_inner_texts()) if 'Percorso online' in t]==[188,194,200,206,212,218,219,224,225,230,231,237,311,317,323]
 assert 'V42' in a.nth(187).inner_text() and 'Ascoltare davvero' in a.nth(187).inner_text()
 p.locator('[name=volume]').select_option('V42')
 assert p.locator('a[href="#giorno/188"]').count()==1
 p.evaluate('cleanup();start()')
 assert p.locator('[name=volume] option[value="?"]').count()==1
 print('P56 fixture PASS 401, missing day, contract drift, volume drift, v090 SHA match, 15 resolutions, filter, disposal')
 b.close()
s.shutdown()
