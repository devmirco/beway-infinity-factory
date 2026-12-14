import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base='https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/';
const files={calendar:'data/CALENDAR_366_SEED.mjs',journey:'data/JOURNEY_366_PLAN_v3.mjs'};
const report={checked_at:new Date().toISOString(),source:base,checks:[],status:'PASS',note:'Public metadata validation only; not a backend, rights, media or two-user E2E test.'};
async function readFile(file){
 const r=await fetch(base+file,{signal:AbortSignal.timeout(25000)});
 assert.equal(r.status,200,file+' not available');
 const source=await r.text();
 const x=source.match(/export default\s*(\{[\s\S]*\})\s*;?\s*$/);
 assert.ok(x,'ES module must contain a parseable JSON object');
 return JSON.parse(x[1]);
}
const mark=(name,fn)=>{try{fn();report.checks.push({name,status:'PASS'});}catch(e){report.checks.push({name,status:'FAIL',error:String(e)});report.status='FAIL';}};
try{
 const calendar=await readFile(files.calendar),journey=await readFile(files.journey);
 const c=calendar.items||[],d=journey.days||[];
 mark('366 calendar days',()=>{
  assert.equal(calendar.total_days,366);assert.equal(c.length,366);
  for(let i=0;i<366;i++){
   const day=c[i];
   assert.equal(day.day_number,i+1);
   assert.equal(day.calendar_date,new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10));
  }
  assert.equal(c[365].calendar_date,'2028-01-01');assert.equal(c[365].is_extra_day,true);
 });
 mark('7 branches / 70 volumes',()=>{
  const branches=new Set(c.map(x=>x.branch_id)),volumes=new Set(c.map(x=>x.volume_id));
  assert.equal(branches.size,7);assert.equal(volumes.size,70);
  for(const x of c){assert.ok(Number.isInteger(x.branch_id)&&x.branch_id>=1&&x.branch_id<=7);assert.ok(Number.isInteger(x.volume_id)&&x.volume_id>=1&&x.volume_id<=70);}
 });
 mark('Journey links same days to calendar',()=>{
  assert.equal(journey.total_days,366);assert.equal(d.length,366);
  const mismatch=[];
  for(let i=0;i<366;i++){
   const x=d[i],y=c[i],differences={};
   if(x.day_number!==y.day_number)differences.day_number=[y.day_number,x.day_number];
   if(x.editorial_date!==y.calendar_date)differences.calendar_date=[y.calendar_date,x.editorial_date];
   if(x.branch_id!==y.branch_id)differences.branch_id=[y.branch_id,x.branch_id];
   if(x.volume_id!==y.volume_id)differences.volume_id=[y.volume_id,x.volume_id];
   if(Object.keys(differences).length)mismatch.push({day_number:i+1,differences,calendar_title:y.title,journey_title:x.title});
  }
  report.catalog_versions={calendar:calendar.schema_version,journey:journey.schema_version};
  report.mismatches=mismatch;
  if(mismatch.length)throw Error(mismatch.length+' calendar/Journey mapping mismatches; see report.mismatches. Draft Journey is not approved baseline.');
  assert.match(d[365].title,/IL MARE/i);
  assert.equal(d[365].is_extra_day,true);
 });
 mark('No unverified media falsely published',()=>{
  for(const x of d){if(x.asset_integrity_status==='pending_hash')assert.equal(x.stream_url,null,'day '+x.day_number);}
 });
 mark('Audio and video thresholds, where specified',()=>{
  for(const x of d){if(x.proof_rule==='playback_ratio_gte_0_90'){
   assert.ok(['audio','video'].includes(x.primary_format));
   assert.ok(x.threshold>=0.9&&x.threshold<=1);
  }}
 });
}catch(e){report.status='FAIL';report.checks.push({name:'Public source fetch / JSON parsing',status:'FAIL',error:String(e)});}
mkdirSync('reports',{recursive:true});writeFileSync('reports/public-journey.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
if(report.status!=='PASS')process.exitCode=1;
