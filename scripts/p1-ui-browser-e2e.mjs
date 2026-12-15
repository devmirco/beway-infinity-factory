import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const origin='https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev';
const tag=Date.now().toString(36)+'_'+randomBytes(4).toString('hex');
const emailA='qa_beway_p1_a_'+tag+'@example.test';
const emailB='qa_beway_p1_b_'+tag+'@example.test';
const password=randomBytes(19).toString('base64url')+'A!9';
const note='JOURNAL_P1_TEST_'+tag;
const report={created_at:new Date().toISOString(),target:origin,scope:'Cloudflare staging, P1 browser UI + real HTTP, synthetic accounts only',checks:[],status:'PASS',fixture_user_emails:[emailA,emailB]};
async function check(name,fn){try{const info=await fn();report.checks.push({name,status:'PASS',...(info||{})});}catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',reason:String(e).slice(0,350)});}}
const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
const contextA=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'it-IT',reducedMotion:'reduce'});
const contextB=await browser.newContext({viewport:{width:1366,height:768},isMobile:false,hasTouch:false,locale:'it-IT',reducedMotion:'reduce'});
const pageA=await contextA.newPage(),pageB=await contextB.newPage();
const jsErrorsA=[],jsErrorsB=[];
pageA.on('pageerror',e=>jsErrorsA.push(String(e.message).slice(0,220)));
pageB.on('pageerror',e=>jsErrorsB.push(String(e.message).slice(0,220)));
try{
 await check('mobile landing and P1 account route render',async()=>{
  const r=await pageA.goto(origin+'/366/#accesso',{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(r.status(),200);
  await pageA.locator('#beway-p1-staging-root .p1-shell').waitFor({timeout:30000});
  await pageA.locator('form[data-p1-form="register"]').waitFor({timeout:30000});
  assert.equal(await pageA.locator('.p1-rainbow').textContent(),'BEWAY366');
  assert.ok((await pageA.locator('.p1-notice.p1-warning').textContent()).includes('STAGING'));
 });
 await check('mobile synthetic A register via UI and verify session',async()=>{
  const form=pageA.locator('form[data-p1-form="register"]');
  await form.locator('input[name="email"]').fill(emailA);
  await form.locator('input[name="display_name"]').fill('Tester A');
  await form.locator('input[name="password"]').fill(password);
  await form.locator('input[name="synthetic"]').check();
  await form.locator('button[type="submit"]').click();
  await pageA.locator('.p1-account').waitFor({timeout:30000});
  assert.ok((await pageA.locator('.p1-account').textContent()).includes('Tester A'));
  const cookie=(await contextA.cookies()).find(c=>c.name==='beway_session');
  assert.ok(cookie?.httpOnly&&cookie.secure&&cookie.sameSite==='Lax');
  return {session_cookie_http_only:true};
 });
 await check('mobile journey has 366 server days and IL MARE',async()=>{
  assert.equal(await pageA.locator('#p1-day option').count(),366);
  await pageA.locator('#p1-day').selectOption('366');
  await pageA.getByRole('heading',{name:/IL MARE/}).waitFor({timeout:15000});
  assert.ok((await pageA.locator('.p1-dayinfo').textContent()).includes('bloccata'));
  await pageA.locator('#p1-day').selectOption('1');
  await pageA.locator('form[data-p1-form="evidence"]').waitFor({timeout:15000});
  assert.ok((await pageA.locator('.p1-dayinfo').textContent()).includes('non disponibili'));
 });
 await check('mobile evidence NON_FATTO saved without false next-day unlock',async()=>{
  const evidence=pageA.locator('form[data-p1-form="evidence"]');
  await evidence.locator('input[name="challenge_completed"]').check();
  await evidence.locator('input[name="action_completed"]').check();
  await evidence.locator('select[name="evening_sign"]').selectOption('NON_FATTO');
  await evidence.locator('button[type="submit"]').click();
  await pageA.getByText(/Evidenza registrata/).waitFor({timeout:18000});
  const data=await pageA.evaluate(async()=>{const r=await fetch('/366/api/v1/journey/days/2',{credentials:'same-origin'});return await r.json();});
  assert.equal(data.status,'locked');
 });
 await check('mobile journal A writes private page and reloads',async()=>{
  await pageA.getByRole('tab',{name:'Diario'}).click();
  const f=pageA.locator('form[data-p1-form="journal"]');
  await f.locator('textarea').fill(note);
  await f.locator('button[type="submit"]').click();
  await pageA.getByText(/Pagina privata salvata/).waitFor({timeout:18000});
  assert.ok((await f.locator('textarea').inputValue()).includes(note));
 });
 await check('mobile wheel eight areas saved on actual backend',async()=>{
  await pageA.getByRole('tab',{name:'Ruota'}).click();
  const f=pageA.locator('form[data-p1-form="wheel"]');assert.equal(await f.locator('input[type="range"]').count(),8);
  await f.locator('input[name="salute"]').fill('8');
  await f.locator('button[type="submit"]').click();
  await pageA.getByText(/Valutazione personale salvata/).waitFor({timeout:18000});
  assert.equal(await f.locator('input[name="salute"]').inputValue(),'8');
 });
 await check('mobile Maslow five levels saved',async()=>{
  await pageA.getByRole('tab',{name:'Maslow'}).click();
  const f=pageA.locator('form[data-p1-form="maslow"]');assert.equal(await f.locator('input[type="range"]').count(),5);
  await f.locator('input[name="sicurezza"]').fill('9');
  await f.locator('button[type="submit"]').click();
  await pageA.getByText(/Valutazione personale salvata/).waitFor({timeout:18000});
 });
 await check('mobile assistant consent on / deterministic / revoked',async()=>{
  await pageA.getByRole('tab',{name:'Bussola'}).click();
  await pageA.getByRole('button',{name:/Consenti Digital Twin/}).click();
  await pageA.getByText(/Consenso Digital Twin registrato/).waitFor({timeout:18000});
  const f=pageA.locator('form[data-p1-form="assistant"]');
  await f.locator('select[name="mode"]').selectOption('digital_twin');
  await f.locator('input[name="query"]').fill('Cosa posso fare oggi?');
  await f.locator('button[type="submit"]').click();
  await pageA.locator('.p1-answer').waitFor({timeout:18000});
  assert.ok((await pageA.locator('.p1-answer').textContent()).includes('Guida deterministica'));
  await pageA.getByRole('button',{name:/Revoca il consenso/}).click();
  await pageA.getByText(/Consenso Digital Twin revocato/).waitFor({timeout:18000});
 });
 await check('mobile cookie CSRF protection from actual page',async()=>{
  const resp=await pageA.evaluate(async()=>{const r=await fetch('/366/api/v1/journal',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({day_number:1,content_text:'FORBIDDEN_CSRF'})});return {status:r.status,payload:await r.json()};});
  assert.equal(resp.status,403);assert.equal(resp.payload.error.code,'CSRF_INVALID');
 });
 await check('mobile no token persisted in localStorage',async()=>{
  const hasToken=await pageA.evaluate(()=>Object.entries(localStorage).some(([k,v])=>/token|csrf|password/i.test(k)||/tok_[a-f0-9]{20,}/.test(v)));
  assert.equal(hasToken,false);
 });
 await check('mobile logout and login with private diary restored',async()=>{
  await pageA.getByRole('button',{name:'Esci'}).click();
  await pageA.locator('form[data-p1-form="login"]').waitFor({timeout:18000});
  const login=pageA.locator('form[data-p1-form="login"]');
  await login.locator('input[name="email"]').fill(emailA);
  await login.locator('input[name="password"]').fill(password);
  await login.locator('button[type="submit"]').click();
  await pageA.locator('.p1-account').waitFor({timeout:18000});
  await pageA.getByRole('tab',{name:'Diario'}).click();
  assert.ok((await pageA.locator('form[data-p1-form="journal"] textarea').inputValue()).includes(note));
 });
 await check('desktop B account created in another browser context',async()=>{
  const r=await pageB.goto(origin+'/366/#accesso',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);
  const f=pageB.locator('form[data-p1-form="register"]');await f.waitFor({timeout:30000});
  await f.locator('input[name="email"]').fill(emailB);
  await f.locator('input[name="display_name"]').fill('Tester B');
  await f.locator('input[name="password"]').fill(password);
  await f.locator('input[name="synthetic"]').check();await f.locator('button[type="submit"]').click();
  await pageB.locator('.p1-account').waitFor({timeout:30000});
 });
 await check('desktop B cannot see A private journal in UI',async()=>{
  await pageB.getByRole('tab',{name:'Diario'}).click();
  assert.ok(!(await pageB.locator('#beway-p1-staging-root').textContent()).includes(note));
  const data=await pageB.evaluate(async()=>{const r=await fetch('/366/api/v1/journal',{credentials:'same-origin'});return r.json();});
  assert.equal(data.entries?.length,0);
 });
 await check('mobile PWA profile links to online account',async()=>{
  await pageA.goto(origin+'/366/#profilo',{waitUntil:'domcontentloaded'});
  const link=pageA.getByRole('link',{name:/Apri account online/});await link.waitFor({timeout:25000});
  await link.click();await pageA.locator('#beway-p1-staging-root').waitFor({timeout:25000});
  assert.equal(new URL(pageA.url()).hash,'#accesso');
 });
 await check('no uncaught Javascript errors on both viewport flows',async()=>{assert.deepEqual(jsErrorsA,[]);assert.deepEqual(jsErrorsB,[]);});
 const protection=JSON.parse(readFileSync('protection/PROTECTED_LIVE_3D.json','utf8'));
 const locks=protection.published_sha256;
 if(locks&&typeof locks==='object'){
  for(const [path,hex] of Object.entries(locks))await check('3D SHA256 original '+path,async()=>{
   const response=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});assert.equal(response.status,200);
   const digest=createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');assert.equal(digest,hex);
  });
 }else throw new Error('protection manifest schema missing');
}catch(e){report.status='FAIL';report.checks.push({name:'blocking error',status:'FAIL',reason:String(e).slice(0,400)});}
finally{await contextA.close();await contextB.close();await browser.close();}
mkdirSync('reports',{recursive:true});writeFileSync('reports/p1-ui-browser-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failures:report.checks.filter(x=>x.status==='FAIL'),synthetic_accounts:report.fixture_user_emails},null,2));
if(report.status!=='PASS')process.exitCode=1;
