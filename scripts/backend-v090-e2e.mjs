import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const base='https://beway366-api-staging-v090.crabbyeco.workers.dev/api/v1';
const stamp=Date.now().toString(36)+'_'+randomBytes(4).toString('hex');
const emailA='qa_beway_090_a_'+stamp+'@example.test';
const emailB='qa_beway_090_b_'+stamp+'@example.test';
const password=randomBytes(24).toString('base64url')+'A9!';
const report={checked_at:new Date().toISOString(),target:base,scope:'Cloudflare staging two-user HTTP; pending_hash fail-closed; excludes real licensed media and PayPal signed transactions',checks:[],status:'PASS',fixture_user_emails:[emailA,emailB]};
let tokenA='',tokenB='',userA='',userB='';
async function request(path,{method='GET',body,token,headers={}}={}){
 const r=await fetch(base+path,{method,signal:AbortSignal.timeout(20000),headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)});
 let json;
 try{json=await r.json()}catch{json={error:{code:'NON_JSON'}}}
 return {status:r.status,json,headers:r.headers};
}
async function check(name,fn) {
 try{const detail=await fn();report.checks.push({name,status:'PASS',...(detail||{})})}
 catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',message:String(e).slice(0,320)})}
}
const status=(r,n)=>assert.equal(r.status,n,'HTTP status');
const post=(path,body,token,headers)=>request(path,{method:'POST',body,token,headers});
try{
 await check('health and version',async()=>{const r=await request('/health');status(r,200);assert.equal(r.json.ok,true);assert.equal(r.json.version,'0.9.0');assert.equal(r.json.paypal_mode,'sandbox')});
 await check('single catalog and verified pricing',async()=>{
  const r=await request('/catalog');status(r,200);assert.equal(r.json.catalog?.product_id,'BEWAY366_INFINITY');
  assert.equal(r.json.catalog?.entitlement,'BEWAY366_FULL_ACCESS');
  assert.deepEqual(r.json.catalog.billing_options.map(x=>x.amount_minor_units),[3600,36600]);
 });
 await check('register isolated A and B',async()=>{
  const a=await post('/auth/register',{email:emailA,password,privacy_accepted:true,display_name:'QA A'});
  const b=await post('/auth/register',{email:emailB,password,privacy_accepted:true,display_name:'QA B'});
  status(a,201);status(b,201);assert.equal(a.json.ok,true);assert.equal(b.json.ok,true);
  tokenA=a.json.token;tokenB=b.json.token;userA=a.json.user?.id;userB=b.json.user?.id;
  assert.ok(tokenA&&tokenB&&userA&&userB&&userA!==userB);
  return {separate_ids:true};
 });
 if(!tokenA||!tokenB)throw Error('registration failed, HTTP tests requiring auth skipped');
 await check('authenticated profiles and ungranted entitlement',async()=>{
  const a=await request('/me',{token:tokenA});const b=await request('/me',{token:tokenB});
  status(a,200);status(b,200);assert.equal(a.json.user?.id,userA);assert.equal(b.json.user?.id,userB);
  assert.equal(a.json.entitlement?.has_full_access,false);
 });
 await check('canonical Journey 366 and IL MARE',async()=>{
  const r=await request('/journey',{token:tokenA});status(r,200);
  assert.equal(r.json.days?.length,366);
  assert.equal(r.json.days[0]?.day_number,1);assert.equal(r.json.days[365]?.title,'IL MARE');
  assert.equal(r.json.days[0]?.status,'available');assert.equal(r.json.days[1]?.status,'locked');
  assert.ok(r.json.days.every(d=>d.stream_url===null));
 });
 await check('day 001 accessible but media pending_hash',async()=>{
  const r=await request('/journey/days/1',{token:tokenA});status(r,200);
  assert.equal(r.json.status,'available');assert.equal(r.json.stream_url,null);
  assert.equal(r.json.media_integrity_status,'pending_hash');
 });
 await check('day 002 blocked for unauthorized evidence',async()=>{
  const r=await post('/journey/days/2/evidence',{action_completed:true},tokenA);
  status(r,403);assert.equal(r.json.error?.code,'DAY_LOCKED');
 });
 await check('fail closed: fabricated playback cannot satisfy media',async()=>{
  const r=await post('/journey/days/1/evidence',{media_progress:1,challenge_completed:true,action_completed:true,evening_sign:'FATTO'},tokenA);
  status(r,200);assert.equal(r.json.asset_verified,false);assert.equal(r.json.media_satisfied,false);
 });
 await check('complete rejected; no false N+1 unlock',async()=>{
  const idem='qa_idem_'+stamp;
  const r=await post('/journey/days/1/complete',{},tokenA,{'Idempotency-Key':idem});
  status(r,409);assert.equal(r.json.error?.code,'PRECONDITION_NOT_MET');
  assert.ok(r.json.error?.details?.missing_requirements?.includes('media_integrity_verified'));
  const replay=await post('/journey/days/1/complete',{},tokenA,{'Idempotency-Key':idem});
  status(replay,409);assert.equal(replay.headers.get('x-idempotent-replay'),'true');
  const next=await request('/journey/days/2',{token:tokenA});status(next,200);assert.equal(next.json.status,'locked');
 });
 const marker='ISOLATED_TEST_NOTE_'+stamp;
 await check('journal A write and B isolation',async()=>{
  const a=await post('/journal',{day_number:1,content_text:marker},tokenA);status(a,200);
  const own=await request('/journal',{token:tokenA}),other=await request('/journal',{token:tokenB});
  status(own,200);status(other,200);
  assert.ok(own.json.entries.some(x=>x.content_text===marker));
  assert.ok(!other.json.entries.some(x=>x.content_text===marker));
 });
 await check('wheel exactly eight values and retrieval',async()=>{
  const scores={salute:8,relazioni:7,lavoro:6,denaro:6,crescita:9,ambiente:7,svago:6,senso:8};
  status(await post('/life-wheel',{scores},tokenA),200);
  const read=await request('/life-wheel',{token:tokenA});status(read,200);assert.deepEqual(read.json.scores,scores);
  const bad=await post('/life-wheel',{scores:{salute:12}},tokenA);status(bad,400);
 });
 await check('Maslow five levels and retrieval',async()=>{
  const levels={fisiologici:9,sicurezza:8,appartenenza:7,stima:6,autorealizzazione:8};
  status(await post('/maslow',{levels},tokenA),200);
  const r=await request('/maslow',{token:tokenA});status(r,200);assert.deepEqual(r.json.levels,levels);
 });
 await check('digital twin consent and revocation',async()=>{
  status(await post('/assistant/chat',{mode:'digital_twin',query:'test'},tokenA),403);
  status(await post('/assistant/consent',{twin_enabled:true,allow_diary_context:false},tokenA),200);
  const on=await post('/assistant/chat',{mode:'digital_twin',query:'test'},tokenA);status(on,200);assert.equal(on.json.deterministic_fallback,true);
  status(await post('/assistant/consent',{twin_enabled:false,allow_diary_context:false},tokenA),200);
  status(await post('/assistant/chat',{mode:'digital_twin',query:'test'},tokenA),403);
 });
 await check('unsigned PayPal sandbox webhook rejected',async()=>{
  const r=await post('/subscriptions/webhook-sandbox',{id:'QA_UNVERIFIED',event_type:'BILLING.SUBSCRIPTION.ACTIVATED'});
  status(r,403);assert.equal(r.json.error?.code,'PAYPAL_SIGNATURE_UNVERIFIED');
 });
 await check('logout revokes and relogin persists private data',async()=>{
  status(await post('/auth/logout',{},tokenA),200);
  const gone=await request('/me',{token:tokenA});status(gone,401);
  const relog=await post('/auth/login',{email:emailA,password});status(relog,200);
  tokenA=relog.json.token;
  const notes=await request('/journal',{token:tokenA});status(notes,200);
  assert.ok(notes.json.entries.some(x=>x.content_text===marker));
 });
 await check('account export scoped to A',async()=>{
  const r=await request('/account/export',{token:tokenA});status(r,200);
  assert.equal(r.json.account_scope,userA);
  assert.ok(r.json.data?.journal_entries?.some(x=>x.content_text===marker));
 });
}catch(e){report.status='FAIL';report.checks.push({name:'setup/blocking',status:'FAIL',message:String(e).slice(0,300)})}
mkdirSync('reports',{recursive:true});
writeFileSync('reports/backend-v090-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,tests:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failed:report.checks.filter(x=>x.status==='FAIL').map(x=>({name:x.name,message:x.message})),fixture_emails:report.fixture_user_emails},null,2));
if(report.status!=='PASS')process.exitCode=1;