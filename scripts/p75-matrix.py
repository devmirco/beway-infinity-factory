"""One-time transition from P68, using only reviewed successful test groups."""
from pathlib import Path
from collections import Counter
import json,sys
run,commit=sys.argv[1:]
base='https://github.com/devmirco/beway-infinity-factory/'
url=base+'actions/runs/'+run
doc=base+'blob/'+commit+'/docs/manuals/P75.md'
p=Path('docs/roadmap/BEWAY366_PROGRESS_V001.json');q=next(p.parent.glob('*ATOMIC*md'));d=json.loads(p.read_text());s=q.read_text()
assert d['verified_atomic_gates']==180
groups={
'ui':[41,57,61,62,63,70,71],
'api':[],
'e2e':[18,26,29,30,31,38,41,47,51,52,54,57,60,61,62,63,71],
'safety':[18,26,29,30,31,45,47,51,52,54,57,60,61,62,63,70,71],
'docs':[38,41,57,61,62,63,70,71]}
proof=Path('logs75/acceptance.log').read_text()
assert proof.count('PASS ')==59 and 'FAIL ' not in proof
for k,ids in groups.items():
 for i in ids:
  m=d['modules'][i-1]; assert not m['evidence'][k]
  m['evidence'][k]=doc if k=='docs' else url
  m['confirmed_atomic_gates']+=1
  start=s.index('### %02d. '%i);end=s.index('### ',start+4)
  t=s[start:end];label={'api':'API e dati','ui':'UI','safety':'Safety','docs':'Manuali vivi','e2e':'Test di accettazione'}[k]
  assert '- [ ] **'+label in t
  t=t.replace('- [ ] **'+label,'- [x] **'+label)
  if m['status']=='DA_FARE':
   t=t.replace('· DA_FARE','· IN_CORSO');m.update(status='IN_CORSO')
  s=s[:start]+t+s[end:]
n=sum(len(ids) for ids in groups.values());total=180+n;pct=round(total/405*100,1)
d.update(verified_atomic_gates=total,missing_atomic_gates=405-total,done_pct=pct,missing_pct=round(100-pct,1),module_status_counts=Counter(m['status'] for m in d['modules']))
desc=f'{n-8} verifiche tecniche parziali'+' e 8 voci di guida. Missioni e XP senza accredito positivo. Note, ripassi e agenda locali. Microfono negato e tastiera. Abbonamenti inattivi. Suggerimenti disattivabili.'
d['last_verified_increment'].update(version='P75 · v0.33.0 staging',evidence=url,other_evidence=doc,delta_atomic_gates=n,description=desc,groups=groups)
s=s.replace('44.4% FATTO / 55.6% MANCANTE',f'{pct:.1f}% FATTO / {100-pct:.1f}% MANCANTE').replace('180/405',f'{total}/405').replace('20/12/2026 · [P68','20/12/2026 · [P75]('+url+') · '+desc+' [Guida]('+doc+')\n\n20/12/2026 · [P68')
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n');q.write_text(s)
