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
 for width in [320,1440]:
  p=b.new_page(viewport={'width':width,'height':750})
  p.set_default_timeout(5000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  url=f'http://127.0.0.1:{s.server_port}/366/'
  p.goto(url+'#oggi/apri/giornata')
  dlg=p.locator('#bw17[open]')
  dlg.locator('[name=secret]').fill('fixture phrase 2026')
  dlg.locator('[name=repeat]').fill('fixture phrase 2026')
  dlg.locator('[type=submit]').click()
  dlg.locator('[data-yes]').click()
  dlg.locator('[data-yes][aria-pressed=true]').wait_for()
  for slug,num in [('riepilogo',49),('spazio',30),('studio',36),('volumi',24),('lettura',52),('esercizi',51),('incontri',40),('cerchi',53),('giornata',48)]:
   dlg.locator('.bw-switch').select_option(slug)
   dlg.locator('.bw'+str(num)).wait_for()
   if num==49:assert 'Giorni annotati' in dlg.inner_text()
   assert dlg.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),slug
  dlg.get_by_text('Blocca',exact=True).click()
  assert not p.locator('.bw48').count()
  assert not errors,errors
  print(width,'PASS shared unlock, nine modules, check-in to dashboard, lock')
  p.close()
 p=b.new_page(service_workers='block')
 p.set_default_timeout(4000)
 p.goto(url+'#oggi')
 p.evaluate("""async()=>{const {attach}=await import('./p54-confirm.mjs');window.show54=(ok)=>{let h=document.createElement('section');h.id='test54';document.querySelector('#test54')?.remove();h.innerHTML='<div class="p2-card"></div>';document.body.append(h);h.p2Data={route:'giorno',arg:'1',day:{day_number:1,status:'available',action_satisfied:true,challenge_satisfied:true,media_satisfied:ok,media_integrity_status:ok?'verificato':'pending_hash',evening_sign:'NON_FATTO'},me:{user:{id:5}},csrf:'test'};attach(h)};show54(false)}""")
 btn=p.locator('#test54 button')
 assert btn.is_disabled()
 requests=[]
 def mock(r):
  path=r.request.url.split('/')[-1]
  data={'ok':True}
  if path=='me':data.update(user={'id':5},csrf_token='test')
  if path=='1':data.update(day_number=1,status='completed' if len(requests)>1 else 'in_progress',server_confirmed=len(requests)>1,action_satisfied=True,challenge_satisfied=True,media_satisfied=True,media_integrity_status='verificato',evening_sign='NON_FATTO')
  if path=='complete':
   assert r.request.headers['x-csrf-token']=='test'
   requests.append(r.request.headers['idempotency-key'])
   if len(requests)==1:return r.abort()
   data.update(receipt_id='rcp_fixture',server_verified=True,day_number=1,next_day_unlocked=True)
  if path=='journey':data.update(days=[{'day_number':2,'status':'available'}])
  r.fulfill(json=data)
 p.route('**/api/v1/**',mock)
 p.evaluate('show54(true)')
 btn.click()
 p.locator('#test54').get_by_text('Riprova',exact=True).wait_for()
 btn.click()
 p.locator('#test54 a[href="#giorno/2"]').wait_for()
 assert len(requests)==2 and requests[0]==requests[1]
 print('PASS P54 fixture only · blocked media, retry same key after failed request, receipt and next day')
 b.close()
s.shutdown()
