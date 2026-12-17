"""Actual P47 encrypted storage. Synthetic voices only to test local-only selection."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path('local/366')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':660})
 p.set_default_timeout(3000)
 failures=[]
 def mock(route):
  path=route.request.url.split('/366/')[-1]
  if not path:return route.fulfill(body='<meta charset=utf-8><main></main>',content_type='text/html')
  if path.endswith('.mjs') and (base/path).exists():
   return route.fulfill(body=(base/path).read_text(),content_type='text/javascript')
  failures.append(path);route.abort()
 p.route('https://localhost/366/**',mock)
 p.add_init_script("""const synth=new EventTarget();
 window.voices=[{lang:'it-IT',localService:false},{lang:'en-US',localService:true}];
 synth.getVoices=()=>voices;synth.speak=u=>{window.spoken=u};synth.cancel=()=>window.spoken=null;
 Object.defineProperty(window,'speechSynthesis',{value:synth});
 window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};""")
 p.goto('https://localhost/366/')
 def start(create):
  p.evaluate("async()=>{const {mount}=await import('./p52-reader.mjs');const {unlock}=await import('./p47-vault.mjs');unlock(document.querySelector('main'),root=>window.dispose=mount(root))}")
  p.locator('[name=secret]').fill('fixture-only-beway52')
  if create:p.locator('[name=repeat]').fill('fixture-only-beway52')
  p.locator('form button').click()
  p.locator('.bw52').wait_for()
 start(True)
 vol=p.locator('[name=volume]')
 related=p.locator('[name=related]')
 def btn(name):return p.get_by_role('button',name=name,exact=True)
 assert vol.locator('option').count()==70 and related.locator('option').count()==10
 assert btn('Precedente').is_disabled()
 assert btn('Ascolta la scheda').is_disabled()
 p.evaluate("voices.push({lang:'it-IT',localService:true});speechSynthesis.dispatchEvent(new Event('voiceschanged'))")
 btn('Ascolta la scheda').click()
 assert p.evaluate("spoken.voice.localService&&spoken.lang==='it-IT'&&spoken.text.startsWith('Dove sei dentro')")
 btn('Successivo').click()
 assert p.evaluate('spoken===null')
 assert vol.input_value()=='V02'
 related.select_option('V09')
 assert vol.input_value()=='V09'
 vol.select_option('V70')
 assert btn('Successivo').is_disabled() and p.locator('h3').inner_text()=='Il mare'
 p.locator('summary').click()
 assert p.locator('li').count()==8
 for _ in range(5):btn('Ingrandisci testo').click()
 assert btn('Ingrandisci testo').is_disabled()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.get_by_text('Scheda e dimensione salvate su questo dispositivo.').wait_for()
 p.reload()
 start(False)
 assert vol.input_value()=='V70'
 assert btn('Ripristina dimensione').inner_text()=='200%'
 btn('Ripristina dimensione').click()
 assert btn('Riduci testo').is_disabled()
 p.evaluate("dispose()")
 assert p.locator('.bw52').count()==0 and not failures
 print('PASS P52 Chromium 320px, catalog, related navigation, 200%, encrypted resume, local voice selection and stop via fixture')
 b.close()
