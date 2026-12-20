"""One-time transition from P75, using only reviewed successful test groups."""
from pathlib import Path
from collections import Counter
import json,sys
run,commit=sys.argv[1:]
base='https://github.com/devmirco/beway-infinity-factory/'
url=base+'actions/runs/'+run
doc=base+'blob/'+commit+'/docs/manuals/P82.md'
p=Path('docs/roadmap/BEWAY366_PROGRESS_V001.json');q=next(p.parent.glob('*ATOMIC*md'));d=json.loads(p.read_text());s=q.read_text()
assert d['verified_atomic_gates']==229
groups={
'ui':[36,40,42,50,53,55,56,58,78,81],
'api':[7,40,55,58],
'e2e':[7,36,40,42,50,53,55,58,76],
'safety':[2,36,40,42,50,53,55,56,58,59],
'docs':[36,40,42,50,53,55,56,58,76,78]}
proof=Path('logs82/acceptance.log').read_text()
assert proof.count('PASS ')==81 and 'FAIL ' not in proof
for k,ids in groups.items():
 for i in ids:
  m=d['modules'][i-1]; assert not m['evidence'][k]
  m['evidence'][k]=doc if k=='docs' else url
  m['confirmed_atomic_gates']+=1
  start=s.index('### %02d. '%i);end=s.find('### ',start+4);end=len(s) if end==-1 else end
  t=s[start:end];label={'api':'API e dati','ui':'UI','safety':'Safety','docs':'Manuali vivi','e2e':'Test di accettazione'}[k]
  assert '- [ ] **'+label in t
  t=t.replace('- [ ] **'+label,'- [x] **'+label)
  if m['status']=='DA_FARE':
   t=t.replace('· DA_FARE','· IN_CORSO');m.update(status='IN_CORSO')
  s=s[:start]+t+s[end:]
n=sum(len(ids) for ids in groups.values());total=229+n;pct=round(total/405*100,1)
d.update(verified_atomic_gates=total,missing_atomic_gates=405-total,done_pct=pct,missing_pct=round(100-pct,1),module_status_counts=Counter(m['status'] for m in d['modules']))
desc=f'{n-10} verifiche tecniche parziali e 10 voci di guida. Riepilogo personale, settimana, gruppi locali, guida predefinita e sintesi da journey, ricerca lessicale e diagnostica. Nessun punto per la riproduzione dei media, nessuna attestazione professionale.'
d['last_verified_increment'].update(version='P82 · v0.34.0 staging',evidence=url,other_evidence=doc,delta_atomic_gates=n,description=desc,groups=groups)
s=s.replace('56.5% FATTO / 43.5% MANCANTE',f'{pct:.1f}% FATTO / {100-pct:.1f}% MANCANTE').replace('229/405',f'{total}/405').replace('20/12/2026 · [P75','20/12/2026 · [P82]('+url+') · '+desc+' [Guida]('+doc+')\n\n20/12/2026 · [P75')
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n');q.write_text(s)
