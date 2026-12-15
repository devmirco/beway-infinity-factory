import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const STATUS = new Set(['DA_FARE','IN_CORSO','VERIFICATO','BLOCCATO']);
export const GATES = ['ui','api','e2e','safety','docs'];

export function validateFactory(factory, score) {
  assert.equal(factory.schema,'beway.fastlane/1.0','Factory schema mismatch');
  assert.equal(factory.project,'BEWAY366_INFINITY');
  assert.equal(factory.contract.operative,'1.0.0','Approved API baseline changed');
  assert.equal(factory.contract.draft_approved,false,'Draft must not be silently promoted');
  assert.equal(factory.policy.production_deploy,false,'Factory cannot auto-deploy production');
  assert.equal(factory.policy.update_gates_from_ci_automatically,false,'No automatic promotion of evidence gates');
  assert.equal(factory.policy.require_3d_sha_lock,true);
  assert.equal(factory.policy.preserve_originals,true);
  assert.equal(score.total_modules,81);
  assert.equal(score.modules.length,81);
  assert.equal(score.total_atomic_gates,405);
  assert.equal(score.release_gate,'BLOCCATO','Factory cannot certify release');
  assert.equal(score.full_production_modules_verified,0);
  assert.equal(score.verified_atomic_gates+score.missing_atomic_gates,405);
  assert.equal(factory.lanes.length,3,'Expected frontend, backend and QA lanes');
  const laneIds=new Set(), owners={FRONTEND:'ChatGPT',BACKEND:'Gemini',QA:'ChatGPT'};
  for(const lane of factory.lanes){
    assert.ok(owners[lane.id],'Unknown lane '+lane.id);
    assert.ok(!laneIds.has(lane.id),'Duplicate lane '+lane.id);
    assert.equal(lane.owner,owners[lane.id],'Ownership interference '+lane.id);
    assert.ok(Number.isInteger(lane.max_parallel)&&lane.max_parallel>=1&&lane.max_parallel<=3);
    laneIds.add(lane.id);
  }
  const taskMap=new Map();
  for(const task of factory.tasks){
    assert.match(task.id,/^[A-Z0-9-]+$/);
    assert.ok(!taskMap.has(task.id),'Duplicate task '+task.id);
    assert.ok(laneIds.has(task.lane),'Unknown task lane '+task.id);
    assert.ok(STATUS.has(task.status),'Unsupported task state '+task.id);
    assert.ok(['P0','P1'].includes(task.priority));
    assert.ok(Array.isArray(task.modules)&&task.modules.length>0);
    for(const id of task.modules){
      assert.ok(Number.isInteger(id)&&id>=1&&id<=81,'Noncanonical master ID in '+task.id);
      assert.equal(score.modules[id-1].id,id,'Canonical master out of order');
    }
    assert.ok(Array.isArray(task.depends_on));
    assert.ok(typeof task.acceptance==='string'&&task.acceptance.length>=35,'Missing acceptance '+task.id);
    assert.ok(Array.isArray(task.evidence));
    for(const e of task.evidence)assert.match(e,/^https:\/\/github\.com\/devmirco\/beway-infinity-factory\/actions\/runs\/[0-9]+$/,'Missing real evidence '+task.id);
    if(task.status==='VERIFICATO')assert.ok(task.evidence.length>0,'Verified milestone has no test evidence '+task.id);
    if(task.scope==='full_release')assert.notEqual(task.status,'VERIFICATO','Release is blocked');
    taskMap.set(task.id,task);
  }
  const visiting=new Set(),visited=new Set();
  function visit(id){
    if(visited.has(id))return;
    if(visiting.has(id))throw new Error('Circular dependency: '+id);
    const task=taskMap.get(id);
    assert.ok(task,'Unknown dependency '+id);
    visiting.add(id);
    for(const dep of task.depends_on) {
      assert.notEqual(dep,id,'Self dependency '+id);
      visit(dep);
    }
    visiting.delete(id);visited.add(id);
  }
  for(const id of taskMap.keys())visit(id);
  return taskMap;
}
export function planWave(factory,score){
  const map=validateFactory(factory,score);
  const completed=factory.tasks.filter(t=>t.status==='VERIFICATO');
  const available=[],waiting=[],blocked=[];
  function downstream(id,seen=new Set()){
    for(const t of factory.tasks)if(t.depends_on.includes(id)&&!seen.has(t.id)){
      seen.add(t.id);downstream(t.id,seen);
    }
    return seen.size;
  }
  for(const task of factory.tasks){
    if(task.status==='VERIFICATO')continue;
    const unmet=task.depends_on.filter(id=>map.get(id).status!=='VERIFICATO');
    const info={id:task.id,lane:task.lane,priority:task.priority,module_ids:task.modules,acceptance:task.acceptance,depends_on:unmet,status:task.status,unblocks:downstream(task.id),scope:task.scope};
    if(task.status==='BLOCCATO')blocked.push(info);
    else if(unmet.length)waiting.push(info);
    else available.push(info);
  }
  const sort=(a,b)=>(a.priority===b.priority?0:a.priority==='P0'?-1:1)||b.unblocks-a.unblocks||a.id.localeCompare(b.id);
  available.sort(sort);waiting.sort(sort);blocked.sort(sort);
  const lanes=factory.lanes.map(lane=>({id:lane.id,owner:lane.owner,capacity:lane.max_parallel,selected:available.filter(t=>t.lane===lane.id).slice(0,lane.max_parallel),ready_total:available.filter(t=>t.lane===lane.id).length}));
  const missing=Math.round((score.missing_atomic_gates/405)*1000)/10,done=Math.round((score.verified_atomic_gates/405)*1000)/10;
  assert.equal(done,score.done_pct,'Score numerator drift');
  assert.equal(missing,score.missing_pct,'Score denominator drift');
  return {
    schema:'beway.fastlane.execution-packet/1.0',revision:factory.revision,
    project:factory.project,contract_baseline:factory.contract.operative,
    production_deploy:false,release_gate:score.release_gate,
    progress:{done_pct:done,missing_pct:missing,evidence:score.verified_atomic_gates,total:405,fully_verified_modules:score.full_production_modules_verified,metric:'partial evidence coverage, not software completeness'},
    completed_staging_milestones:completed.map(t=>({id:t.id,scope:t.scope,evidence:t.evidence})),
    lanes,ready:available,waiting,blocked,
    selected_count:lanes.reduce((n,x)=>n+x.selected.length,0),
    warnings:['No autonomous coding agent has been started by this script.','No backend files, production deployment, progress evidence, billing entitlement, or media rights are modified.','Gemini work requires a separate actual Gemini run and immutable handoff.','Existing staging media / positive 001-to-002 / PayPal provider sandbox are still blocking full release.']
  };
}
export function renderMarkdown(packet){
 const lines=[
 '# BEWAY 366 — FAST-LANE execution packet',
 '',
 '**Evidence coverage:** '+packet.progress.done_pct.toFixed(1)+'% FATTO / '+packet.progress.missing_pct.toFixed(1)+'% MANCANTE ('+packet.progress.evidence+'/'+packet.progress.total+').',
 '**Release:** '+packet.release_gate+'; '+packet.progress.fully_verified_modules+'/81 modules fully accepted for production.',
 '**Baseline API:** '+packet.contract_baseline+'; never promote an OpenAPI draft automatically.',
 '',
 '## Three execution lanes, one integration batch',
 ''
 ];
 for(const lane of packet.lanes){
   lines.push('### '+lane.id+' — '+lane.owner+' (WIP '+lane.selected.length+'/'+lane.capacity+')');
   for(const task of lane.selected)lines.push('- '+task.id+' · '+task.priority+' · module '+task.module_ids.join(', ')+' · unlocks '+task.unblocks+' tasks · '+task.acceptance);
   if(!lane.selected.length)lines.push('- No independent ready work in this lane; check waiting dependencies.');
   lines.push('');
 }
 lines.push('## Dependency-bound work (do NOT fake completion)','');
 for(const task of packet.waiting)lines.push('- '+task.id+' ['+task.lane+'] waits for: '+task.depends_on.join(', '));
 lines.push('','## Completed staging milestones — proof','');
 for(const t of packet.completed_staging_milestones)lines.push('- '+t.id+' ('+t.scope+'): '+t.evidence.join(' · '));
 lines.push('','## Non-negotiable gates','',
  '1. Gemini writes only backend/data/contracts; ChatGPT writes only frontend/QA/releases; one author per shared artifact.',
  '2. One staging build per integrated batch; check 7 protected SHA-256 assets and public PWA offline/privacy.',
  '3. Run browser E2E and targeted negative security tests; clean synthetic staging accounts.',
  '4. Promote tracker subgates only after matching real evidence and a passing CI validation run.',
  '5. Update paired living manuals, publish versioned manifest and immutable handoff.',
  '6. Never activate live payment or deploy to beway.life/366 without user authorization and verified rollback.',
  '',
  'This packet selects work; it does not write code, run Gemini, change production, or certify unfinished capabilities.');
 return lines.join('\n')+'\n';
}
export function renderGeminiDraft(packet){
 const lane=packet.lanes.find(x=>x.id==='BACKEND');
 assert.ok(lane,'Missing backend lane');
 const lines=[
 '# BEWAY 366 — DRAFT handoff ChatGPT to Gemini (NOT YET SENT)',
 '',
 'Use a new immutable ID and timestamp when depositing this into 03_HANDOFF_CHATGPT_TO_GEMINI. Do not edit Gemini-owned API/database/contract files from ChatGPT.',
 'Baseline contract: '+packet.contract_baseline+'; any proposed draft remains unapproved.',
 'Partial evidence: '+packet.progress.evidence+'/405 ('+packet.progress.done_pct.toFixed(1)+'%); production release '+packet.release_gate+'.',
 '',
 '## Gemini: next independent backend tasks'
 ];
 for(const task of lane.selected)lines.push('- '+task.id+' · '+task.priority+' · module IDs '+task.module_ids.join(', ')+' · acceptance: '+task.acceptance);
 lines.push('','## Backend prerequisites that remain blocked until real proof');
 for(const task of packet.waiting.filter(x=>x.lane==='BACKEND'))lines.push('- '+task.id+' waits for '+task.depends_on.join(', ')+'. Acceptance: '+task.acceptance);
 lines.push('','## Required deliverable per backend task',
  '- Versioned backend ZIP/commit or Drive link, actual SHA-256, additive SQL if needed, exact request/response contract and negative plus positive E2E proof.',
  '- Preserve canonical original media, rights and privacy; never grant entitlement from redirect or localStorage.',
  '- New Gemini -> ChatGPT handoff in 04_HANDOFF_GEMINI_TO_CHATGPT with acceptance evidence, blockers and next integration request.',
  '',
  'NOTE: This is a generated REQUEST DRAFT, not proof that Gemini has received, accepted or implemented it.');
 return lines.join('\n')+'\n';
}
export function executeCLI(argv=process.argv.slice(2)){
 const factory=JSON.parse(readFileSync('factory/BEWAY_FASTLANE_V1.json','utf8'));
 const score=JSON.parse(readFileSync('docs/roadmap/BEWAY366_PROGRESS_V001.json','utf8'));
 const packet=planWave(factory,score);
 if(argv.includes('--write')){
   mkdirSync('reports',{recursive:true});
   writeFileSync('reports/fastlane-execution.json',JSON.stringify(packet,null,2)+'\n');
   writeFileSync('reports/fastlane-execution.md',renderMarkdown(packet));
   writeFileSync('reports/fastlane-gemini-handoff-DRAFT.md',renderGeminiDraft(packet));
 }
 if(argv.includes('--json'))console.log(JSON.stringify(packet,null,2));
 else console.log('FAST-LANE PASS: '+packet.selected_count+' ready tasks in '+packet.lanes.length+' lanes; '+packet.waiting.length+' waiting on dependencies; '+packet.progress.done_pct+'% evidenced, '+packet.progress.missing_pct+'% missing; release '+packet.release_gate+'.');
 return packet;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))executeCLI();
