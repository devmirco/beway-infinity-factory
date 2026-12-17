"""Declared API fixtures only. Chromium cannot reach any external address."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
base=Path('local/366')
user={'ok':True,'user':{'id':'qa','role_id':'admin'},'csrf_token':'fixture-only','server_verified':True,'entitlement':{'server_verified':True,'entitlement':'BEWAY366_FULL_ACCESS','product_id':'BEWAY366_INFINITY','status':'active','has_full_access':True}}
options=[dict(currency='EUR',billing_option=key,amount_minor_units=amount,interval=interval,interval_count=1,recurring=True) for key,amount,interval in [('MONTHLY',3600,'MONTH'),('YEARLY',36600,'YEAR')]]
plans={'ok':True,'catalog':{'currency':'EUR','product_id':'BEWAY366_INFINITY','entitlement':'BEWAY366_FULL_ACCESS','billing_options':options}}
status=401
post=[]
def route(r):
 req=r.request
 path=req.url.split('https://localhost/366/')[-1]
 if path=='':return r.fulfill(body='<main></main>',content_type='text/html')
 if path in ['p43-account.mjs','p15-billing-presentation.mjs','p16-admin-guard.mjs']:
  return r.fulfill(body=(base/path).read_text(),content_type='text/javascript')
 assert req.headers.get('cache-control') in ['no-cache','no-store',None]
 if path=='api/v1/me':return r.fulfill(json=user if status==200 else {'ok':False},status=status)
 if path=='api/v1/catalog':return r.fulfill(json=plans)
 assert req.method=='POST' and req.headers['x-csrf-token']=='fixture-only'
 data=req.post_data_json
 post.append(data)
 if path=='api/v1/assistant/consent':
  assert data['allow_diary_context'] is False
  return r.fulfill(json=dict(ok=True,**data))
 assert path=='api/v1/assistant/chat'
 return r.fulfill(json=dict(ok=True,guidance='<img src=x onerror=alert()>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/workspace/scratch/9161c61556d9/chrome'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':750})
 p.set_default_timeout(3000)
 p.route('**/*',route)
 p.goto('https://localhost/366/')
 p.evaluate("async()=>{const {mount}=await import('./p43-account.mjs');window.dispose=mount(document.querySelector('main'))}")
 def wait(s):p.get_by_text(s,exact=False).first.wait_for()
 def click(s):p.get_by_text(s,exact=True).click()
 wait('Accedi per verificare')
 wait('432,00')
 click('Annuale')
 wait('366,00')
 wait('15,28%')
 assert p.locator('[data-user] details').count()==0
 status=200
 click('Aggiorna dati')
 wait('Accesso completo attivo')
 click('Diagnostica amministratore')
 wait('Ruolo confermato')
 click('Guida e consenso Digital Twin')
 assert p.locator('option[value=digital_twin]').evaluate('o=>o.disabled')
 assert p.get_by_role('button',name='Attiva').is_disabled()
 p.locator('input').check()
 click('Attiva')
 wait('Consenso confermato')
 p.locator('select').select_option('digital_twin')
 p.locator('textarea').fill('prova')
 click('Invia domanda')
 wait('<img')
 assert not p.locator('img').count()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 click('Revoca')
 wait('Revoca confermata')
 assert p.locator('option[value=digital_twin]').evaluate('o=>o.disabled')
 assert post==[{'twin_enabled':True,'allow_diary_context':False},{'mode':'digital_twin','query':'prova'},{'twin_enabled':False,'allow_diary_context':False}]
 user['server_verified']=False
 options[0]['amount_minor_units']=1
 click('Aggiorna dati')
 wait('Prezzi non verificabili')
 wait('Accesso completo attivo')
 assert p.get_by_text('Diagnostica amministratore').count()==0
 click('Guida e consenso Digital Twin')
 user['user']['id']='different'
 click('Revoca')
 wait('Sessione non verificabile')
 assert len(post)==3
 p.evaluate('dispose()')
 assert p.locator('main').inner_text()==''
 assert p.evaluate('!localStorage.length && !sessionStorage.length')
 b.close()
print('PASS P42-45 guest, prices, invalid catalog, verified entitlement, role, consent, revoke, diary exclusion, XSS, identity switch, cleanup, 320px. Fixtures only.')
