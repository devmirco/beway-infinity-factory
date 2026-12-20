"""Isolated API fixtures. No external traffic or real sign-in."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
base=Path('local/366')
auth=None
posts=[]
requests=[]
def route(r):
 global auth
 req=r.request
 path=req.url.split('https://localhost/366/')[-1].split('#')[0]
 if path=='':return r.fulfill(body='<main id="app" data-route="accesso"></main><script type="module" src="./p1-ui.mjs"></script>',content_type='text/html')
 if path=='p1-ui.mjs':return r.fulfill(body=(base/path).read_text(),content_type='text/javascript')
 requests.append(path)
 if path=='api/v1/auth/login':
  auth='a'
  return r.fulfill(json={'ok':True,'user':{'id':auth}})
 if not auth:return r.fulfill(json={'ok':False},status=401)
 if path=='api/v1/me':return r.fulfill(json={'ok':True,'user':{'id':auth,'display_name':'QA '+auth,'email':auth+'@example.test'},'csrf_token':'qa-'+auth})
 if path=='api/v1/journey':return r.fulfill(json={'ok':True,'days':[{'day_number':1,'status':'completed'},{'day_number':7,'status':'available'}],'state':{'unlocked_max_day':7}})
 if path=='api/v1/journey/days/7':return r.fulfill(json={'ok':True,'day_number':7,'status':'available','title':'QA day'})
 if req.method=='POST':
  posts.append(path)
  if path=='api/v1/auth/logout':auth=None
  return r.fulfill(json={'ok':True})
 if path=='api/v1/journal':return r.fulfill(json={'ok':True,'entries':[{'day_number':7,'content_text':'PRIVATE '+auth}]})
 return r.fulfill(status=404,json={'ok':False})
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/workspace/scratch/9161c61556d9/chrome'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':750})
 p.set_default_timeout(3000)
 p.route('**/*',route)
 url='https://localhost/366/#accesso'
 for target in ['oggi','sentiero']:
  auth=None
  p.goto(url)
  p.reload()
  form=p.locator('[data-p1-form=login]')
  form.locator('[name=email]').fill('a@example.test')
  form.locator('[name=password]').fill('fixture-password')
  form.locator('button').nth(int(target=='sentiero')).click()
  p.wait_for_url('**/#'+target)
  assert 'api/v1/journal' not in requests
 p.goto(url)
 p.reload()
 p.get_by_text('QA day',exact=False).wait_for()
 assert p.locator('#p1-day').input_value()=='7'
 assert 'api/v1/journal' not in requests
 p.get_by_role('tab',name='Diario').click()
 p.locator('textarea').wait_for()
 assert p.locator('textarea').input_value()=='PRIVATE a'
 auth='b'
 p.locator('textarea').fill('secret')
 p.locator('[data-p1-form=journal] button').click()
 form.wait_for()
 assert not posts and 'PRIVATE' not in p.content()
 p.reload()
 p.get_by_text('QA day',exact=False).wait_for()
 p.get_by_role('tab',name='Diario').click()
 p.locator('textarea').wait_for()
 assert p.locator('textarea').input_value()=='PRIVATE b'
 p.get_by_text('Esci',exact=True).click()
 form.wait_for()
 assert posts==['api/v1/auth/logout'] and 'PRIVATE' not in p.content()
 assert p.evaluate('!localStorage.length && !sessionStorage.length')
 b.close()
print('PASS P57 guest login redirects, current journey, lazy diary, identity switch rejects stale write, logout purge, no web storage. Isolated fixtures.')
