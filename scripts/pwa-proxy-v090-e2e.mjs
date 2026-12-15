import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const host='https://beway366-pwa-api-v090-staging.crabbyeco.workers.dev';
const base=host+'/366/api/v1';
const stamp=Date.now().toString(36)+'_'+randomBytes(4).toString('hex');
const email='qa_beway_proxy_090_'+stamp+'@example.test';
const password=randomBytes(24).toString('base64url')+'A9!';
const report={checked_at:new Date().toISOString(),target:host,scope:'public read-only PWA + same-origin API gateway staging and one synthetic test account',checks:[],status:'PASS',synthetic_account:email};
let cookie='',csrf='',token='';
async function call(path,{method='GET',body,cookieHeader,csrfHeader}={}){
 const x=await fetch(host+path,{method,signal:AbortSignal.timeout(25000),headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(cookieHeader?{'Cookie':cookieHeader}:{}),...(csrfHeader?{'X-CSRF-Token':csrfHeader}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 let json=null,txt=null;
 if(x.headers.get('content-type')?.includes('json'))json=await x.json();
 else txt=await x.text();
 return {status:x.status,json,txt,headers:x.headers};
}
async function check(name,fn){try{const details=await fn();report.checks.push({name,status:'PASS',...(details||{})})}catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',reason:String(e).slice(0,320)})}}
const status=(r,n)=>assert.equal(r.status,n,'HTTP status');
const post=(path,body,cookieHeader,csrfHeader)=>call(path,{method:'POST',body,cookieHeader,csrfHeader});
try{
 await check('PWA /366/ still serves original HTML',async()=>{
  const r=await call('/366/');status(r,200);assert.ok(r.txt?.includes('BEWAY'));
 });
 await check('same-origin v0.9.0 backend health',async()=>{
  const r=await call('/366/api/v1/health');status(r,200);assert.equal(r.json.ok,true);assert.equal(r.json.version,'0.9.0');
 });
 await check('API requires authentication on new same-origin route',async()=>{
  const r=await call('/366/api/v1/journey');status(r,401);assert.equal(r.json.error.code,'UNAUTHORIZED');
 });
 await check('register session and cookie flags',async()=>{
  const r=await post('/366/api/v1/auth/register',{email,password,privacy_accepted:true,display_name:'QA Proxy'});
  status(r,201);csrf=r.json.csrf_token;token=r.json.token;
  const setCookie=r.headers.get('set-cookie')||'';
  assert.ok(/^beway_session=/.test(setCookie));assert.ok(setCookie.includes('HttpOnly'));assert.ok(setCookie.includes('Secure'));assert.ok(setCookie.includes('SameSite=Lax'));
  cookie=setCookie.split(';')[0];assert.ok(csrf&&cookie&&token);
  return {cookie_http_only:true,secure:true};
 });
 if(!cookie)throw Error('Cannot continue session test: register failed');
 await check('cookie alone restores same-origin session (no localStorage)',async()=>{
  const r=await call('/366/api/v1/me',{cookieHeader:cookie});status(r,200);assert.equal(r.json.user.email,email);
 });
 await check('cookie-backed write without CSRF blocked',async()=>{
  const r=await post('/366/api/v1/journal',{day_number:1,content_text:'QA private session test'},cookie);
  status(r,403);assert.equal(r.json.error.code,'CSRF_INVALID');
 });
 const marker='PRIVATE_PROXY_NOTE_'+stamp;
 await check('cookie plus correct CSRF writes private journal',async()=>{
  const r=await post('/366/api/v1/journal',{day_number:1,content_text:marker},cookie,csrf);
  status(r,200);const j=await call('/366/api/v1/journal',{cookieHeader:cookie});status(j,200);
  assert.ok(j.json.entries.some(x=>x.content_text===marker));
 });
 await check('authenticated same-origin Journey returns 366 days',async()=>{
  const r=await call('/366/api/v1/journey',{cookieHeader:cookie});status(r,200);assert.equal(r.json.days.length,366);
  assert.equal(r.json.days[365].title,'IL MARE');assert.equal(r.json.days[0].stream_url,null);
 });
 await check('logout invalidates existing cookie',async()=>{
  const r=await post('/366/api/v1/auth/logout',{},cookie,csrf);status(r,200);
  const x=await call('/366/api/v1/me',{cookieHeader:cookie});status(x,401);
 });
 await check('relogin and private diary persistence over proxy',async()=>{
  const r=await post('/366/api/v1/auth/login',{email,password});status(r,200);
  const newCookie=(r.headers.get('set-cookie')||'').split(';')[0];assert.ok(newCookie.startsWith('beway_session='));
  const d=await call('/366/api/v1/journal',{cookieHeader:newCookie});status(d,200);
  assert.ok(d.json.entries.some(x=>x.content_text===marker));
 });
 const lock=JSON.parse(readFileSync('protection/PROTECTED_LIVE_3D.json','utf8'));
 for(const [path,expected] of Object.entries(lock.published_sha256)){
  await check('3D byte-identical '+path,async()=>{
   const r=await fetch(host+path,{signal:AbortSignal.timeout(30000)});
   status(r,200);const buf=Buffer.from(await r.arrayBuffer());
   const sha=createHash('sha256').update(buf).digest('hex');
   assert.equal(sha,expected,'3D SHA-256');
   return {bytes:buf.byteLength};
  });
 }
}catch(e){report.status='FAIL';report.checks.push({name:'setup/blocking',status:'FAIL',reason:String(e).slice(0,300)})}
mkdirSync('reports',{recursive:true});writeFileSync('reports/pwa-proxy-v090-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,tests:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failed:report.checks.filter(x=>x.status==='FAIL').map(x=>({name:x.name,reason:x.reason})),synthetic_account:email},null,2));
if(report.status!=='PASS')process.exitCode=1;