"""Reader to day links. Check consistency with both metadata indexes offline."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
base=Path('local/366')
def data(name):
 return json.loads((base/'data'/name).read_text().split('export default ')[1].strip().rstrip(';'))
calendar=data('CALENDAR_366_SEED.mjs')['items']
journey=data('JOURNEY_366_PLAN_v3.mjs')['days']
books=data('VOLUMES_70_CATALOG_v3.mjs')
assert books['canonical_source_sha256']=='28fff344877b10d22ce9a505512d801da6fd0260cd12f25268b2a2b105b48a5f'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':660})
 p.set_default_timeout(3000)
 def route(r):
  name=r.request.url.split('/366/')[1]
  if not name:return r.fulfill(body='<main></main>',content_type='text/html')
  assert name.endswith('.mjs')
  r.fulfill(body=(base/name).read_text(),content_type='text/javascript')
 p.route('https://localhost/366/**',route)
 p.goto('https://localhost/366/')
 p.evaluate("""async()=>{const {mount}=await import('./p52-reader.mjs');const {unlock}=await import('./p47-vault.mjs');unlock(document.querySelector('main'),root=>window.dispose=mount(root))}""")
 p.locator('[name=secret]').fill('pw_test_vault_123')
 p.locator('[name=repeat]').fill('pw_test_vault_123')
 p.locator('form button').click()
 assert p.locator('.bw60 a[target]').get_attribute('href')=='https://beway.life/366'
 links=p.evaluate("""()=>Array.from(document.querySelector('[name=volume]').options,o=>{
  const s=o.parentNode;s.value=o.value;s.dispatchEvent(new Event('change'));
  return [...document.querySelectorAll('.bw60 nav a')].map(a=>a.hash)
 })""")
 for v,rows in zip(books['volumes'],links,strict=True):
  assert rows and rows==['#giorno/'+str(c['day_number']) for c,j in zip(calendar,journey,strict=True) if c['volume_id']==v['volume_id']==j['volume_id']]
 assert sum(map(len,links))==351
 assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
 p.locator('.bw60 nav a').last.click()
 assert p.url.endswith('#giorno/366')
 b.close()
 print('PASS 70 volumes, 351 internal day links, 15 disagreements excluded, day 366 route, canonical source URL, 320px')
