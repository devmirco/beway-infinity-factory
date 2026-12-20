"""Academy matching exercises with the actual vault and local volume catalog."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
volumes=json.loads(Path('local/366/data/VOLUMES_70_CATALOG_v3.mjs').read_text().split('export default ')[1].strip().rstrip(';'))['volumes']
assert len(volumes)==70
pairs={v['title']:v['subtitle'] for v in volumes}
reverse={s:t for t,s in pairs.items()}
assert len(pairs)==len(reverse)==70
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':660})
 p.set_default_timeout(3000)
 def route(r):
  name=r.request.url.split('/366/')[1]
  if not name:return r.fulfill(body='<main></main>',content_type='text/html')
  assert name in ['p47-vault.mjs','p51-exercises.mjs','data/VOLUMES_70_CATALOG_v3.mjs']
  r.fulfill(body=Path('local/366',name).read_text(),content_type='text/javascript')
 p.route('https://localhost/366/**',route)
 def open_app(create=False):
  p.goto('https://localhost/366/')
  p.evaluate("""async()=>{const {mount}=await import('./p51-exercises.mjs');const {unlock}=await import('./p47-vault.mjs');unlock(document.querySelector('main'),root=>window.dispose=mount(root))}""")
  p.locator('[name=secret]').fill('pw_test_vault_123')
  if create:p.locator('[name=repeat]').fill('pw_test_vault_123')
  p.locator('form button').click()
  p.locator('.bw51 h3').wait_for()
 def click(name):p.get_by_role('button',name=name,exact=True).click()
 def answer(idx,mapper,wrong=False):
  q=p.locator('h4').inner_text()
  assert q in mapper
  prompt=mapper[q]
  if wrong:prompt=next(t for t in p.locator('.bw51 button').all_text_contents()[:3] if t!=prompt)
  click(prompt)
  p.get_by_text('Da ripetere' if wrong else 'Abbinamento corretto',exact=True).wait_for()
  assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
  click('Vedi risultato' if idx==4 else 'Prossimo abbinamento')
 open_app(True)
 p.locator('.bw51 select').first.select_option('7')
 click('Inizia · 5 abbinamenti')
 for i in range(5):answer(i,pairs,i==1)
 assert '4 su 5' in p.locator('.bw51').inner_text()
 open_app()
 p.locator('.bw51 select').first.select_option('7')
 assert '4 su 10' in p.locator('.bw51').inner_text()
 p.locator('.bw51 select').last.select_option('1')
 click('Ripeti gli errori')
 answer(4,reverse)
 click('Torna agli esercizi')
 assert '5 su 10' in p.locator('.bw51').inner_text()
 p.locator('.bw51 summary').click()
 assert 'Tentativo 2' in p.locator('.bw51').inner_text()
 click('Azzera tutti i rami');click('Conferma azzeramento')
 p.locator('.bw51 select').first.wait_for()
 assert '0 su 10' in p.locator('.bw51').inner_text()
 p.evaluate('dispose()')
 assert not p.locator('.bw51').count()
 print('PASS 70 volumes, 320px, both modes, encrypted reload, last answer progress, retry, history, reset, disposal')
 b.close()
