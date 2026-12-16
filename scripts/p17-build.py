"""Overlay only on an unpacked copy of P7, never the canonical archive."""
from pathlib import Path
import hashlib,json,sys
out=Path(sys.argv[1])
src=Path('apps/beway366/staging')
for key,h in json.loads(Path('protection/PROTECTED_LIVE_3D.json').read_text())['published_sha256'].items():
 assert hashlib.sha256((out/key.removeprefix('/366/')).read_bytes()).hexdigest()==h,key
html=out/'index.html'
base=html.read_text()
assert 'p7-command.mjs' in base and 'p17-hub' not in base
html.write_text(base.replace('</head>','<link rel="stylesheet" href="./p17-hub.css"></head>').replace('</body>','<script type="module" src="./p17-hub.mjs"></script></body>'))
files=[]
for p in sorted(src.iterdir()):
 if p.name.startswith(('p8-','p9-','p10-','p11-','p12-','p13-','p14-','p15-','p16-','p17-','privacy-tools')) and p.suffix in ('.mjs','.css'):
  (out/p.name).write_bytes(p.read_bytes())
  files.append('./'+p.name)
sw=(src/'p7-public-sw.js').read_text().replace('v0281-p7-20261215','v0290-p17-20261216').replace('const FILES=[','const FILES='+json.dumps(files)[:-1]+',')
(out/'sw.js').write_text(sw)
print('7/7 SHA-256 ·',len(files),'asset aggiunti')
