"""Run from repository root on a private copy of the full P17 frontend."""
from pathlib import Path
import hashlib,json,sys
out=Path(sys.argv[1])
src=Path('apps/beway366/staging')
for key,h in json.loads(Path('protection/PROTECTED_LIVE_3D.json').read_text())['published_sha256'].items():
 if hashlib.sha256((out/key.removeprefix('/366/')).read_bytes()).hexdigest()!=h:raise ValueError(key)
p=out/'index.html'
html=p.read_text()
if 'p17-hub.mjs' not in html:raise ValueError('Expected P17')
for name in ['p18','p21','p24','p30','p36','p40','p43','p47']:
 for f in src.glob(name+'-*'):
  (out/('sw.js' if f.name=='p47-public-sw.js' else f.name)).write_bytes(f.read_bytes())
p.write_text(html.replace('p17-hub','p18-shell'))
