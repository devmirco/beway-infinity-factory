import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const jsonPath='docs/roadmap/BEWAY366_PROGRESS_V001.json';
const mdPath='docs/roadmap/BEWAY366_ATOMIC_EXECUTION_V001.md';
const score=JSON.parse(readFileSync(jsonPath,'utf8'));
const doc=readFileSync(mdPath,'utf8');
const gates=['ui','api','e2e','safety','docs'];
const allowed=new Set(['DA_FARE','IN_CORSO','IMPLEMENTATO_NON_VERIFICATO','VERIFICATO','BLOCCATO']);
assert.equal(score.total_modules,81);
assert.equal(score.modules.length,81);
assert.equal(score.total_atomic_gates,405);
assert.equal(score.release_gate,'BLOCCATO');
assert.equal(score.full_production_modules_verified,0);
const sums={IN_CORSO:0,DA_FARE:0,BLOCCATO:0,IMPLEMENTATO_NON_VERIFICATO:0,VERIFICATO:0};
let sum=0;
for(let i=0;i<81;i++){
 const m=score.modules[i],id=String(i+1).padStart(2,'0');
 assert.equal(m.id,i+1,'Master IDs must be 1..81');
 assert.ok(m.title&&m.group&&m.group_title,'Every module needs canonical master title');
 assert.ok(allowed.has(m.status),'Unknown status for '+id);
 assert.ok(m.priority==='P0'||m.priority==='P1');
 assert.equal(m.owner_frontend,'ChatGPT');
 assert.equal(m.owner_backend,'Gemini');
 assert.equal(m.owner_integration,'ChatGPT');
 const count=gates.filter(g=>{
  const v=m.evidence[g];assert.ok(v===null||(typeof v==='string'&&v.startsWith('https://')),'Invalid evidence '+id+' '+g);
  return Boolean(v);
 }).length;
 sum+=count;
 assert.equal(count,m.confirmed_atomic_gates,'Evidence count for '+id);
 assert.ok(doc.includes('### '+id+'. '+m.title+' ·'),'Missing module from atomic roadmap: '+id);
 sums[m.status]++;
}
assert.equal(sum,score.verified_atomic_gates);
assert.equal(405-sum,score.missing_atomic_gates);
const pct=x=>Math.round(x/405*1000)/10;
assert.equal(pct(sum),score.done_pct);
assert.equal(pct(405-sum),score.missing_pct);
assert.equal(score.done_pct+score.missing_pct,100);
for(const [state,count] of Object.entries(score.module_status_counts)){
 assert.equal(count,sums[state],'Status count mismatch: '+state);
}
const tags=doc.match(/^- \[(?: |x)\] \*\*(?:UI · ChatGPT|API e dati · Gemini|Test di accettazione · ChatGPT|Safety · Gemini per server, ChatGPT per client|Manuali vivi · ChatGPT):/gm)||[];
assert.equal(tags.length,405,'Exactly five micro-gates per module must be visible');
const ticks=tags.filter(x=>x.startsWith('- [x]')).length;
assert.equal(ticks,sum,'Checked action count must equal evidenced subgate count');
assert.ok(doc.includes('20 dic')||doc.includes('20/12/2026'),'Roadmap must include execution deadline');
assert.match(doc,/15\/12\/2026/);
console.log('PASS BEWAY roadmap: 81 master modules, 405 subgates, '+sum+' evidenced ('+score.done_pct+'%); '+(405-sum)+' pending ('+score.missing_pct+'%); module status and owner checks valid. This is not a full release audit.');
