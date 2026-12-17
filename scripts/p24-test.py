"""Mount real metadata and use an isolated in-memory vault fixture for UI checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path('local/366')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':320,'height':650})
 page.set_default_timeout(2500)
 failures=[]
 fixture=True
 def mock(route):
  path=route.request.url.split('/366/')[-1]
  if not path:return route.fulfill(body='<main></main>',content_type='text/html')
  if path=='p47-vault.mjs' and fixture:
   return route.fulfill(body='export const vault={get:()=>window.record||{},set:async(k,v)=>{if(window.fail)throw Error();window.record=structuredClone(v)}}',content_type='text/javascript')
  if path.endswith('.mjs') and (base/path).exists():
   return route.fulfill(body=(base/path).read_text(),content_type='text/javascript')
  failures.append(path);route.abort()
 page.route('https://localhost/366/**',mock)
 page.goto('https://localhost/366/')
 page.evaluate("async()=>{const {mount}=await import('./p24-library.mjs');window.start=()=>window.stopLib=mount(document.querySelector('main'));window.start();}")
 result=page.locator('.results24 button')
 status=page.locator('.search24 [role=status]')
 search=page.locator('input')
 def click(label):page.get_by_text(label,exact=True).click()
 def noflow():assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert '70 volumi · 9 sezioni · 635 materiali' in status.inner_text()
 noflow()
 click('Successiva');assert 'V09' in result.first.inner_text()
 click('Precedente');assert 'V01' in result.first.inner_text()
 page.locator('[name=branch]').select_option('SII')
 assert '10 volumi · 1 sezione · 89 materiali' in status.inner_text()
 page.locator('[name=set]').select_option('volumes')
 page.locator('[name=format]').select_option('infographic')
 assert '40 materiali' in status.inner_text()
 click('Azzera filtri')
 search.fill('dare un nome a cio')
 assert 'V03' in result.first.inner_text()
 search.fill('V70');result.first.click()
 assert page.locator('article').count()==8
 assert page.locator('audio,video,img,a,iframe,object').count()==0
 noflow()
 click('Aggiungi ai preferiti')
 page.locator('article button').first.click()
 note=page.locator('textarea')
 note.fill('Test <img onerror=alert()>')
 click('Salva nota')
 page.get_by_text('Nota salvata sul dispositivo.').wait_for()
 page.evaluate('stopLib();start();true;')
 for collection in ['saved','notes','marked']:
  page.locator('[name=set]').select_option(collection)
  assert result.count()==1 and 'V70' in result.first.inner_text()
 result.first.click()
 assert page.locator('article').count()==1
 assert note.input_value()=='Test <img onerror=alert()>'
 assert not page.locator('img').count()
 click('Mostra tutti i materiali della scheda')
 assert page.locator('article').count()==8
 click('Togli segnalibro')
 click('Rimuovi dai preferiti')
 page.evaluate('window.fail=true')
 note.fill('Modifica')
 click('Salva nota')
 page.get_by_text('Salvataggio non riuscito. Riprova.').wait_for()
 page.evaluate('window.fail=false')
 click('Salva nota')
 page.on('dialog',lambda dialog:dialog.accept())
 click('Elimina nota')
 assert not note.input_value()
 click('Torna ai risultati')
 assert 'Nessun risultato' in status.inner_text()
 click('Azzera filtri')
 for fmt in ['slide','mindmap','audio','video','journal','manual']:
  page.locator('[name=format]').select_option(fmt)
  assert result.count()>0
 assert not failures
 page.evaluate('stopLib()')
 assert page.locator('main *').count()==0
 print('PASS P24-29 Chromium 320px, real metadata 70/635, 7 formats, search, filters, navigation, safe denial, saved state, edits, failed write, cleanup. Vault fixture only.')
 fixture=False
 for create in (True,False):
  page.reload()
  page.evaluate("async()=>{const {mount}=await import('./p24-library.mjs');const {unlock}=await import('./p47-vault.mjs');unlock(document.querySelector('main'),mount)}")
  page.locator('[name=secret]').fill('fixture-only-beway24')
  if create:page.locator('[name=repeat]').fill('fixture-only-beway24')
  page.locator('form button').click()
  page.locator('.results24 button').first.click()
  if create:
   note.fill('nota riservata di prova')
   click('Salva nota')
   page.get_by_text('Nota salvata sul dispositivo.').wait_for()
   assert 'nota riservata' not in page.evaluate('JSON.stringify(localStorage)')
  else:assert note.input_value()=='nota riservata di prova'
 print('PASS P29 actual device vault, encrypted note preserved through reload and unlock')
 browser.close()
