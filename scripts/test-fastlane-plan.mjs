import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planWave, validateFactory,renderMarkdown,renderGeminiDraft} from './fastlane-plan.mjs';

const factory=JSON.parse(readFileSync('factory/BEWAY_FASTLANE_V1.json','utf8'));
const score=JSON.parse(readFileSync('docs/roadmap/BEWAY366_PROGRESS_V001.json','utf8'));
const clone=value=>JSON.parse(JSON.stringify(value));

test('canonical 81/405 coverage is preserved without automatic promotion',()=>{
  const p=planWave(factory,score);
  assert.equal(p.progress.total,405);
  assert.equal(p.progress.evidence,score.verified_atomic_gates);
  assert.equal(p.progress.fully_verified_modules,0);
  assert.equal(p.release_gate,'BLOCCATO');
  assert.equal(p.production_deploy,false);
  assert.equal(p.progress.done_pct+p.progress.missing_pct,100);
});
test('three lanes select real independent work within WIP limits',()=>{
  const p=planWave(factory,score);
  assert.deepEqual(p.lanes.map(x=>x.id),['FRONTEND','BACKEND','QA']);
  for(const l of p.lanes){assert.ok(l.selected.length<=l.capacity);assert.ok(l.selected.every(t=>t.lane===l.id));}
  assert.ok(p.ready.some(x=>x.id==='FE-ONBOARDING'));
  assert.ok(p.ready.some(x=>x.id==='BE-MEDIA-RIGHTS'));
  assert.ok(p.ready.some(x=>x.id==='BE-PAYPAL-SANDBOX'));
});
test('frontend player and server receipt never become ready without original media',()=>{
  const p=planWave(factory,score);
  const rec=p.waiting.find(x=>x.id==='BE-SERVER-RECEIPT');
  assert.ok(rec.depends_on.includes('BE-MEDIA-RIGHTS'));
  assert.ok(rec.depends_on.includes('BE-MAPPING-15'));
  const player=p.waiting.find(x=>x.id==='FE-MEDIA-PLAYER');
  assert.ok(player.depends_on.includes('BE-SERVER-RECEIPT'));
  assert.ok(!p.ready.some(x=>x.id==='QA-RELEASE-GATE'));
});
test('a malicious verified milestone without a real CI link is rejected',()=>{
  const bad=clone(factory);
  bad.tasks.find(x=>x.id==='P5-ACADEMY-INDEX').evidence=[];
  assert.throws(()=>validateFactory(bad,score),/no test evidence/);
});
test('unknown module ID and single-writer interference fail closed',()=>{
  const bad=clone(factory);bad.tasks[0].modules=[82];
  assert.throws(()=>validateFactory(bad,score),/Noncanonical master/);
  const other=clone(factory);other.lanes.find(x=>x.id==='BACKEND').owner='ChatGPT';
  assert.throws(()=>validateFactory(other,score),/Ownership interference/);
});
test('circular dependencies reject any batch selection',()=>{
  const bad=clone(factory);
  bad.tasks.find(x=>x.id==='BE-MEDIA-RIGHTS').depends_on=['BE-SERVER-RECEIPT'];
  assert.throws(()=>planWave(bad,score),/Circular dependency/);
});
test('draft approval and unsafe production deployment cannot slip through',()=>{
  const draft=clone(factory);draft.contract.draft_approved=true;
  assert.throws(()=>validateFactory(draft,score),/Draft must not/);
  const live=clone(factory);live.policy.production_deploy=true;
  assert.throws(()=>validateFactory(live,score),/auto-deploy production/);
});
test('a green E2E cannot promote the release or source progress',()=>{
  const fac=clone(factory),before=JSON.stringify(score);
  fac.tasks.find(x=>x.id==='BE-PAYPAL-SANDBOX').status='DA_FARE';
  const p=planWave(fac,score);
  assert.equal(p.release_gate,'BLOCCATO');
  assert.equal(JSON.stringify(score),before);
  assert.ok(!p.completed_staging_milestones.some(x=>x.id==='BE-PAYPAL-SANDBOX'));
});
test('execution packet is a self-contained actionable queue without false claims',()=>{
  const p=planWave(factory,score),doc=renderMarkdown(p);
  assert.match(doc,/FAST-LANE/);
  assert.match(doc,/VERIFICATO|Completed staging/);
  assert.match(doc,/Gemini/);
  assert.match(doc,/BLOCCATO/);
  assert.match(doc,/75%|API|media/i);
});

test('Gemini draft is generated but never claims external delivery',()=>{
 const p=planWave(factory,score),draft=renderGeminiDraft(p);
 assert.match(draft,/NOT YET SENT/);
 assert.match(draft,/BE-MEDIA-RIGHTS/);
 assert.match(draft,/BE-PAYPAL-SANDBOX/);
 assert.match(draft,/04_HANDOFF_GEMINI_TO_CHATGPT/);
 assert.doesNotMatch(draft,/Gemini has acknowledged/);
});
