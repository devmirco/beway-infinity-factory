"""Local ciphertext adapter stub isolates Academy behavior from real user data."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'), args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':650})
 p.set_default_timeout(2200)
 def route(r):
  name=r.request.url.split('/366/')[1]
  if not name:return r.fulfill(body='<main></main>',content_type='text/html')
  if name=='p47-vault.mjs':
   return r.fulfill(body="""let store={};export const vault={get:(k,d)=>store[k]??d,set:async(k,v)=>{if(window.fail)throw Error();store[k]=structuredClone(v)}}""",content_type='text/javascript')
  assert name in ['p36-academy.mjs','p12-quiz-preview.mjs','data/VOLUMES_70_CATALOG_v3.mjs']
  r.fulfill(body=Path('local/366',name).read_text(),content_type='text/javascript')
 p.route('https://localhost/366/**',route)
 p.goto('https://localhost/366/')
 start="""async()=>{const {mount}=await import('./p36-academy.mjs');window.dispose=mount(document.querySelector('main'))}"""
 p.evaluate(start)
 def click(label): p.get_by_role('button',name=label,exact=True).click()
 def fill(label,value): p.get_by_label(label,exact=True).fill(value)
 def check(t): assert t in p.locator('main').inner_text(),t
 check('prima scheda')
 for i in range(4):
  click('Nuova scheda')
  fill('Domanda',f'<img src=x> test {i}')
  fill('Risposta breve',f'Test {i}')
  p.locator('select').select_option(str(1+i*10))
  if not i:
   p.evaluate('window.fail=true')
   click('Salva scheda')
   check('Salvataggio non riuscito')
   p.evaluate('window.fail=false')
  click('Salva scheda')
 assert not p.locator('img').count()
 p.evaluate('dispose()');p.evaluate(start)
 check('4 schede')
 p.locator('select').select_option('1');check('1 scheda')
 p.locator('select').select_option('0')
 fill('Cerca nelle schede','test 3');check('1 scheda')
 fill('Cerca nelle schede','')
 p.locator('details summary').first.click()
 fill('Obiettivo giornaliero','1');click('Aggiorna obiettivo')
 click('Ripassa ora');click('Mostra risposta');click('Ricordo · domani')
 click('Mostra risposta');click('Da rivedere oggi');click('Torna alle schede')
 check('2 su 1');check('3 da ripassare')
 click('Quiz personale')
 for i in range(4):
  fill('La tua risposta',f'  TEST  {i if i<3 else 9}  ')
  click('Verifica risposta')
  click('Prossima scheda' if i<3 else 'Vedi esito')
 check('3/4');check('75% raggiunta')
 click('Salva esito');click('Ripeti solo gli errori');check('1 di 1')
 click('Torna alle schede');check('Esiti recenti · 1')
 p.get_by_text('Esiti recenti · 1').click()
 click('Cancella esiti');click('Conferma cancellazione')
 p.locator('details summary').last.click();click('Modifica')
 fill('Domanda','Nuova');click('Salva scheda')
 p.locator('details summary').last.click();click('Elimina');click('Elimina definitivamente');check('3 schede')
 assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
 p.evaluate('dispose()')
 assert not p.locator('main *').count()
 b.close()
 print('PASS Academy 320px · authoring, encrypted vault interface stub, filters, intervals, goal, quiz 75%, errors, history, editing, delete, XSS, cleanup')
