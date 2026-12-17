"""Ephemeral fixtures only; no external access."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
base=Path('local/366')
user={'ok':True,'user':{'id':'qa'},'csrf_token':'test-only'}
entries={1:'<img src=x>',2:'TEST'}
status=401
post=[]
def route(r):
 req=r.request
 path=req.url.split('https://localhost/366/')[-1]
 if path=='':return r.fulfill(body='<main></main>',content_type='text/html')
 if path in ['p50-journal.mjs','p9-journey-calendar-check.mjs']:
  return r.fulfill(body=(base/path).read_text(),content_type='text/javascript')
 if path=='api/v1/me':return r.fulfill(json=user if status==200 else {'ok':False},status=status)
 assert path=='api/v1/journal'
 if req.method=='GET':return r.fulfill(json={'ok':True,'entries':[{'day_number':k,'content_text':v} for k,v in entries.items()]})
 assert req.method=='POST' and req.headers['x-csrf-token']=='test-only'
 data=req.post_data_json
 post.append(data)
 entries[data['day_number']]=data['content_text']
 return r.fulfill(json={'ok':True},status=201)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/workspace/scratch/9161c61556d9/chrome'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':750})
 p.set_default_timeout(3000)
 p.route('**/*',route)
 p.goto('https://localhost/366/')
 p.evaluate("async()=>{const {mount}=await import('./p50-journal.mjs');window.dispose=mount(document.querySelector('main'))}")
 def wait(s):p.locator('span,p,a').filter(has_text=s).first.wait_for()
 def click(s):p.get_by_text(s,exact=True).click()
 wait('Accedi al diario online')
 status=200
 click('Aggiorna pagine')
 wait('Giorno 2')
 editor=p.locator('textarea')
 dates=p.locator('input[type=date]')
 search=p.locator('input[type=search]')
 search.fill('01/01/2027')
 assert p.locator('option').count()==2
 p.locator('select').select_option('1')
 assert editor.input_value()=='<img src=x>' and p.locator('img').count()==0
 search.fill('test')
 assert p.locator('option').count()==2
 dates.fill('2028-01-01')
 wait('Giorno 366')
 editor.fill('  Test 366  ')
 assert dates.is_disabled()
 click('Salva online')
 wait('Pagina salvata')
 assert post==[{'day_number':366,'content_text':'Test 366'}]
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 editor.fill('modifica')
 click('Salva online')
 wait('Pagina salvata')
 assert entries[366]=='modifica'
 entries[366]='altra sessione'
 editor.fill('bozza')
 click('Salva online')
 wait('Pagina cambiata')
 assert len(post)==2 and editor.input_value()=='bozza'
 click('Annulla modifiche')
 wait('Giorno 366')
 assert editor.input_value()=='altra sessione'
 user['user']['id']='b'
 editor.fill('riservato')
 click('Salva online')
 wait('Sessione assente')
 assert len(post)==2 and editor.input_value()==''
 p.evaluate('dispose()')
 assert p.locator('main').inner_text()==''
 assert p.evaluate('!localStorage.length && !sessionStorage.length')
 b.close()
print('PASS P50 320px guest, date and text search, safe display, day 366 creation/edit, re-read, conflicting remote draft, session change, no web storage. Fixtures only.')
