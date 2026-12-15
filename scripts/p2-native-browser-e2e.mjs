import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const origin='https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev';
const tag=Date.now().toString(36)+'_'+randomBytes(4).toString('hex');
const emailA='qa_beway_p2_a_'+tag+'@example.test';
const emailB='qa_beway_p2_b_'+tag+'@example.test';
const password=randomBytes(19).toString('base64url')+'A!9';
const note='P2_PRIVATE_JOURNAL_'+tag;
const report={created_at:new Date().toISOString(),target:origin,scope:'Cloudflare staging integrated native OGGI/GIORNO/PERCORSO/DIARIO/P1, synthetic accounts only',checks:[],status:'PASS',fixture_user_emails:[emailA,emailB]};
async function check(name,fn){try{const result=await fn();report.checks.push({name,status:'PASS',...(result||{})});}catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',reason:String(e).slice(0,320)});}}
const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
const ca=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'it-IT',reducedMotion:'reduce'});
const cb=await browser.newContext({viewport:{width:1366,height:768},isMobile:false,hasTouch:false,locale:'it-IT',reducedMotion:'reduce'});
const a=await ca.newPage(),b=await cb.newPage();
const errorsA=[],errorsB=[];
a.on('pageerror',e=>errorsA.push(String(e.message).slice(0,200)));
b.on('pageerror',e=>errorsB.push(String(e.message).slice(0,200)));
async function go(page,hash){const r=await page.goto(origin+'/366/#'+hash,{waitUntil:'domcontentloaded',timeout:45000});if(r)assert.equal(r.status(),200);else assert.equal(new URL(page.url()).hash,'#'+hash);await page.locator('#app[data-route="'+hash.split('/')[0]+'"]').waitFor({timeout:25000});}
async function native(page,mode){await page.locator('#beway-native-server-p2').waitFor({timeout:30000});await page.locator('#beway-native-server-p2[data-mode="'+mode+'"]').waitFor({timeout:25000});}
async function register(page,email,name){
 await go(page,'accesso');
 const f=page.locator('form[data-p1-form="register"]');await f.waitFor({timeout:25000});
 await f.locator('input[name="email"]').fill(email);
 await f.locator('input[name="display_name"]').fill(name);
 await f.locator('input[name="password"]').fill(password);
 await f.locator('input[name="synthetic"]').check();
 await f.locator('button[type="submit"]').click();
 await page.locator('.p1-account').waitFor({timeout:25000});
}
try {
 await check('mobile OGGI shows online session gate for guest',async()=>{
  await go(a,'oggi');await native(a,'guest');
  assert.ok((await a.locator('#beway-native-server-p2').textContent()).includes('Accedi al collaudo'));
 });
 await check('mobile register synthetic user A via existing P1 account',async()=>{
  await register(a,emailA,'Prova P2 A');
  const cookies=await ca.cookies();const c=cookies.find(x=>x.name==='beway_session');
  assert.ok(c?.httpOnly&&c.secure&&c.sameSite==='Lax');
 });
 await check('OGGI reads actual server progress after A login',async()=>{
  await go(a,'oggi');await native(a,'authenticated');
  const panel=a.locator('#beway-native-server-p2');
  assert.equal((await panel.locator('[data-p2-metric="completed"]').textContent()).trim(),'0 / 366');
  assert.equal((await panel.locator('[data-p2-metric="unlocked"]').textContent()).trim(),'001');
  assert.equal((await panel.locator('[data-p2-metric="xp"]').textContent()).trim(),'0');
  assert.equal(await panel.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'0');
 });
 await check('OGGI navigates to GIORNO with original native page intact',async()=>{
  await a.locator('#beway-native-server-p2 a[href="#giorno/1"]').click();
  await a.locator('#app[data-route="giorno"]').waitFor({timeout:25000});
  await a.locator('#beway-native-server-p2[data-route="giorno"][data-mode="authenticated"]').waitFor({timeout:25000});
  assert.equal(new URL(a.url()).hash,'#giorno/1');
  const panel=a.locator('#beway-native-server-p2');
  assert.ok((await panel.textContent()).includes('Giorno'));
  assert.equal(await panel.locator('form[data-p2-form="evidence"]').count(),1);
 });
 await check('GIORNO native evidence NON_FATTO persisted server without N+1 unlock',async()=>{
  const f=a.locator('#beway-native-server-p2 form[data-p2-form="evidence"]');
  await f.locator('input[name="challenge_completed"]').check();
  await f.locator('input[name="action_completed"]').check();
  await f.locator('select[name="evening_sign"]').selectOption('NON_FATTO');
  await f.locator('button[type="submit"]').click();
  await a.getByText('Evidenza confermata dal server. Nessuno sblocco inventato.').waitFor({timeout:18000});
  const result=await a.evaluate(async()=>{const r=await fetch('/366/api/v1/journey/days/2',{credentials:'same-origin'});return r.json();});
  assert.equal(result.status,'locked');
 });
 await check('GIORNO cannot activate media pending_hash or entitlement',async()=>{
  const text=await a.locator('#beway-native-server-p2').textContent();
  assert.ok(text.includes('pending_hash'));
  assert.ok(text.includes('N+1:'));
  assert.equal(await a.locator('#beway-native-server-p2 video, #beway-native-server-p2 audio, #beway-native-server-p2 button[data-complete]').count(),0);
 });
 await check('mobile PERCORSO 3D host remains unmodified and shows compact live strip',async()=>{
  await go(a,'percorso');await native(a,'authenticated');
  assert.equal(await a.locator('#rainbow-path').count(),1);
  assert.equal(await a.locator('#beway-native-server-p2 .p2-path-line').count(),1);
  assert.equal(await a.locator('#beway-native-server-p2 .p2-metrics').count(),0);
  const overflow=await a.locator('#beway-native-server-p2').evaluate(x=>x.scrollWidth-x.clientWidth);
  assert.ok(overflow<=2,'P2 compact card overflows viewport: '+overflow);
 });
 await check('mobile DIARIO inline server form saves private note A',async()=>{
  await go(a,'diario/1');await native(a,'authenticated');
  const f=a.locator('#beway-native-server-p2 form[data-p2-form="journal"]');
  await f.locator('textarea').fill(note);
  await f.locator('button[type="submit"]').click();
  await a.locator('#beway-native-server-p2 .p2-message').getByText(/Pagina privata salvata/).waitFor({timeout:18000});
  assert.ok((await f.locator('textarea').inputValue()).includes(note));
 });
 await check('mobile DIARIO clearly marks local and server separate',async()=>{
  const panel=await a.locator('#beway-native-server-p2').textContent();
  assert.ok(panel.includes('NON sono trasferite automaticamente'));
  assert.ok(panel.includes('Pagine online: 1'));
 });
 await check('DIARIO reload keeps server note, not browser localStorage',async()=>{
  await a.reload({waitUntil:'domcontentloaded'});await native(a,'authenticated');
  assert.ok((await a.locator('#beway-native-server-p2 form[data-p2-form="journal"] textarea').inputValue()).includes(note));
 });
 await check('DASHBOARD shows same authoritative server progress',async()=>{
  await go(a,'dashboard');await native(a,'authenticated');
  assert.equal((await a.locator('#beway-native-server-p2 [data-p2-metric="completed"]').textContent()).trim(),'0 / 366');
 });
 await check('PROGRESSI shows same authoritative server progress',async()=>{
  await go(a,'progressi');await native(a,'authenticated');
  assert.equal((await a.locator('#beway-native-server-p2 [data-p2-metric="unlocked"]').textContent()).trim(),'001');
 });
 await check('desktop B separate browser context and account',async()=>{
  await register(b,emailB,'Prova P2 B');
  await go(b,'diario/1');await native(b,'authenticated');
  assert.equal((await b.locator('#beway-native-server-p2 form[data-p2-form="journal"] textarea').inputValue()).trim(),'');
  assert.ok(!(await b.locator('#beway-native-server-p2').textContent()).includes(note));
 });
 await check('B server cannot read A private journal',async()=>{
  const result=await b.evaluate(async()=>{const r=await fetch('/366/api/v1/journal',{credentials:'same-origin'});return r.json();});
  assert.deepEqual(result.entries,[]);
 });
 await check('cookie-backed write without CSRF fails closed',async()=>{
  const result=await a.evaluate(async()=>{const r=await fetch('/366/api/v1/journal',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({day_number:1,content_text:'FORBIDDEN_CSRF_P2'})});return {status:r.status,payload:await r.json()};});
  assert.equal(result.status,403);assert.equal(result.payload.error?.code,'CSRF_INVALID');
 });
 await check('P2 client never persists auth secrets locally',async()=>{
  const bad=await a.evaluate(()=>Object.entries(localStorage).some(([k,v])=>/token|csrf|password/i.test(k)||/tok_[a-f0-9]{20,}/.test(v)));
  assert.equal(bad,false);
 });
 await check('logout makes OGGI fall back to guest, no private text',async()=>{
  await go(a,'accesso');await a.locator('.p1-account').waitFor({timeout:18000});
  await a.getByRole('button',{name:'Esci'}).click();await a.locator('form[data-p1-form="login"]').waitFor({timeout:18000});
  await go(a,'oggi');await native(a,'guest');
  assert.ok(!(await a.locator('#beway-native-server-p2').textContent()).includes(note));
 });
 await check('no pageerror on both real browser contexts',async()=>{assert.deepEqual(errorsA,[]);assert.deepEqual(errorsB,[])});
 const locked=JSON.parse(readFileSync('protection/PROTECTED_LIVE_3D.json','utf8'));
 for(const [path,digest] of Object.entries(locked.published_sha256||{}))await check('protected 3D SHA256 '+path,async()=>{
  const r=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200);
  const hash=createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex');assert.equal(hash,digest);
 });
}catch(e){report.status='FAIL';report.checks.push({name:'blocking',status:'FAIL',reason:String(e).slice(0,350)});}
finally{await ca.close();await cb.close();await browser.close();}
mkdirSync('reports',{recursive:true});writeFileSync('reports/p2-native-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failures:report.checks.filter(x=>x.status==='FAIL'),fixture_accounts:report.fixture_user_emails},null,2));
if(report.status!=='PASS')process.exitCode=1;
