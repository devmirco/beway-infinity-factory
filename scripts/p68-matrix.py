"""One-time transition from P62, using only reviewed successful test groups."""
from pathlib import Path
from collections import Counter
import json,sys
run,commit=sys.argv[1:]
base='https://github.com/devmirco/beway-infinity-factory/'
url=base+'actions/runs/'+run
doc=base+'blob/'+commit+'/docs/manuals/P66.md'
p=Path('docs/roadmap/BEWAY366_PROGRESS_V001.json');q=next(p.parent.glob('*ATOMIC*md'));d=json.loads(p.read_text());s=q.read_text()
assert d['verified_atomic_gates']==124
groups={
'ui':[38,76,77],
'api':[10,28,38,41,45,77,80],
'e2e':[3,11,23,24,25,27,59,80],
'safety':[1,3,8,9,11,23,24,25,27,28,38,41,65,67,68,76,77,80],
'docs':[3,11,18,20,23,24,25,27,29,30,31,34,47,51,52,54,59,60,80]}
proof=Path('logs68/acceptance.log').read_text()
assert proof.count('PASS ')==33 and 'FAIL ' not in proof
groups['safety'].append(20)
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
n=sum(len(ids) for ids in groups.values());total=124+n;pct=round(total/405*100,1)
d.update(verified_atomic_gates=total,missing_atomic_gates=405-total,done_pct=pct,missing_pct=round(100-pct,1),module_status_counts=Counter(m['status'] for m in d['modules']))
desc=f'{n-19} controlli parziali su interfacce, dati e sicurezza. 19 sezioni documentate nella guida P66, senza certificazione grafica. Lettura e pratiche locali, account di prova isolati e rifiuto accesso workbook. Mancano abbonamento attivo, media e accredito XP positivo.'
d['last_verified_increment'].update(version='P68 · v0.32.0 staging',evidence=url,other_evidence=doc,delta_atomic_gates=n,description=desc,groups=groups)
s=s.replace('30.6% FATTO / 69.4% MANCANTE',f'{pct:.1f}% FATTO / {100-pct:.1f}% MANCANTE').replace('124/405',f'{total}/405').replace('20/12/2026 · [P62','20/12/2026 · [P68]('+url+') · '+desc+' [Guida]('+doc+')\n\n20/12/2026 · [P62')
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n');q.write_text(s)
