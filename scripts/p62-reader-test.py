"""Private source check. Local transport only. No account or payment simulation in the app."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from hashlib import sha256
import sys,re,os
raw=Path(sys.argv[1]).read_bytes()
assert sha256(raw).hexdigest()=='28fff344877b10d22ce9a505512d801da6fd0260cd12f25268b2a2b105b48a5f'
parts=re.split(r'(?=^# Workbook Operativo BEWAY 366 · Ramo 0[1-7] · )',raw.decode(),flags=re.M)[1:]
assert len(parts)==7
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in [320,390,1440]:
  p=b.new_page(viewport={'width':width,'height':750})
  p.set_default_timeout(3000)
  def serve(r):
   path=r.request.url.split('/')[-1]
   if path=='':return r.fulfill(body='<main></main><script type=module>import {mount} from "./p62-books.mjs";window.dispose=mount(document.querySelector("main"))</script>',content_type='text/html')
   if path=='p62-books.mjs':return r.fulfill(body=Path('local/366/p62-books.mjs').read_text(),content_type='text/javascript')
   if not path.isdigit():return r.abort()
   data=parts[int(path)-1]
   r.fulfill(body=data,headers={'X-Content-SHA256':sha256(data.encode()).hexdigest(),'Cache-Control':'private, no-store'},content_type='text/plain')
  p.route('https://localhost/**',serve)
  p.goto('https://localhost/')
  for i in range(7):
   p.locator('select').select_option(str(i))
   p.locator('article h3').first.wait_for()
   assert 'Ramo 0'+str(i+1) in p.locator('article h3').first.inner_text()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('input').fill('zz_no_result_62')
   assert p.locator('article').inner_text()==''
   p.locator('input').fill('')
  p.evaluate('dispose()')
  assert not p.locator('article').count()
  assert p.evaluate('localStorage.length===0')
  print(width,'PASS 7 real chapters and text search, local transport, no browser storage')
  p.close()
 b.close()
