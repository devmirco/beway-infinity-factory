"""Upgrade a private unpacked v0.30.0 copy, after checking protected hashes."""
from pathlib import Path
import hashlib,json,sys
out=Path(sys.argv[1])
src=Path('apps/beway366/staging')
for key,h in json.loads(Path('protection/PROTECTED_LIVE_3D.json').read_text())['published_sha256'].items():
 if hashlib.sha256((out/key.removeprefix('/366/')).read_bytes()).hexdigest()!=h:raise ValueError(key)
p=out/'index.html'
html=p.read_text()
if 'p18-shell.mjs' not in html:raise ValueError('Expected P47')
for n in range(48,56):
 for f in src.glob('p'+str(n)+'*'):
  (out/('sw.js' if f.name=='p55-public-sw.js' else f.name)).write_bytes(f.read_bytes())
p.write_text(html.replace('p18-shell.mjs','p55-shell.mjs').replace('</head>','<link rel="stylesheet" href="./p55.css"></head>'))
