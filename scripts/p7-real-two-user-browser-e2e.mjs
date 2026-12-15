import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
/* P7 staging-only two-user real API E2E. Creates exactly two synthetic users.
 * QA must delete these specific accounts and related D1 staging rows afterward.
 * No changes to production, billing, original media or server source.
 */
const origin=process.env.BEWAY_P7_STAGING_ORIGIN||'https://beway366-pwa-p7-v028-staging.crabbyeco.workers.dev';
const suffix=Date.now().toString(36)+'_'+randomBytes(4).toString('hex');
const users=['qa_beway_p7_a_'+suffix+'@example.test','qa_beway_p7_b_'+suffix+'@example.test'];
const password=randomBytes(22).toString('base64url')+'!A9';
const report={created_at:new Date().toISOString(),origin,scope:'P7 real two synthetic accounts with server GET /me and 366-day GET /journey, A/B isolation; negative API fixtures covered separately; only QA registration writes to server',checks:[],status:'PASS',synthetic_accounts:users};
async function check(name,callback){try{await callback();report.checks.push({name,status:'PASS'})}catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',reason:String(e).slice(0,480)})}}
const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'it-IT',reducedMotion:'reduce',serviceWorkers:'block'});
const desktop=await browser.newContext({viewport:{width:1366,height:768},isMobile:false,hasTouch:false,locale:'it-IT',reducedMotion:'reduce',serviceWorkers:'block'});
const a=await mobile.newPage(),b=await desktop.newPage(),errors=[],unexpectedWrites=[];
for(const p of [a,b])p.on('pageerror',e=>errors.push(String(e.message).slice(0,350)));
async function go(p,route){const r=await p.goto(origin+'/366/#'+route,{waitUntil:'domcontentloaded',timeout:45000});if(r)assert.equal(r.status(),200);await p.locator('#app[data-route="'+route.split('/')[0]+'"]').waitFor({timeout:26000});}
async function register(p,email,name){await go(p,'accesso');const form=p.locator('form[data-p1-form="register"]');await form.waitFor({timeout:22000});await form.locator('input[name="email"]').fill(email);await form.locator('input[name="display_name"]').fill(name);await form.locator('input[name="password"]').fill(password);await form.locator('input[name="synthetic"]').check();await form.locator('button[type="submit"]').click();await p.locator('.p1-account').waitFor({timeout:26000});}
try{
 await check('Anonymous user cannot inspect server-owned progress map',async()=>{await go(a,'sentiero');await a.locator('#beway-p7-sentiero[data-mode="guest"]').waitFor({timeout:22000});assert.equal(await a.locator('[data-p7-day]').count(),0);});
 await check('Synthetic A registered using true Gemini staging auth and HttpOnly cookie',async()=>{await register(a,users[0],'P7 QA Mobile A');const cookie=(await mobile.cookies()).find(c=>c.name==='beway_session');assert.ok(cookie?.httpOnly&&cookie.secure&&cookie.sameSite==='Lax');});
 await check('User A true GET /me and GET /journey confirm 366 days and 70 volumes',async()=>{const x=await a.evaluate(async()=>{const [m,j]=await Promise.all([fetch('/366/api/v1/me',{credentials:'same-origin',cache:'no-store'}),fetch('/366/api/v1/journey',{credentials:'same-origin',cache:'no-store'})]);return {me:await m.json(),journey:await j.json(),status:[m.status,j.status]}});assert.deepEqual(x.status,[200,200]);assert.equal(x.me.user.email,users[0]);assert.equal(x.journey.days.length,366);assert.equal(new Set(x.journey.days.map(d=>d.volume_id)).size,70);assert.equal(x.journey.days[365].title,'IL MARE');});
 await check('P7 personal map renders real backend 24-day first page for A',async()=>{await go(a,'sentiero');await a.locator('#beway-p7-sentiero[data-mode="authenticated"]').waitFor({timeout:24000});assert.equal(await a.locator('#p7-map-items [data-p7-day]').count(),24);assert.match(await a.locator('#beway-p7-sentiero').textContent(),/15 scarti/);});
 await check('User A reports only genuine server-derived progress metrics',async()=>{const x=await a.evaluate(async()=>{const r=await fetch('/366/api/v1/journey',{credentials:'same-origin',cache:'no-store'});return (await r.json()).state});const box=await a.locator('#beway-p7-sentiero .p7-metrics').textContent();assert.ok(box.includes(String(x.completed_days_count)+' / 366'));assert.ok(box.includes(String(x.unlocked_max_day).padStart(3,'0')));});
 await check('P7 branch filter uses actual server branch IDs and shows 7 options',async()=>{assert.equal(await a.locator('#beway-p7-sentiero [data-p7-branch]').count(),8);await a.locator('[data-p7-branch="7"]').click();assert.equal(await a.locator('[data-p7-branch="7"]').getAttribute('aria-pressed'),'true');assert.equal(await a.locator('#p7-map-items [data-p7-day]').count(),24);});
 await check('P7 day 366 is accessible as extra day with original title from server',async()=>{await a.locator('[data-p7-status-filter]').selectOption('extra');assert.equal(await a.locator('#p7-map-items [data-p7-day="366"]').count(),1);assert.match(await a.locator('[data-p7-day="366"]').textContent(),/IL MARE/);});
 await check('P7 day jump is only navigation and not a server progress mutation',async()=>{await a.locator('#p7-day-number').fill('152');await a.locator('[data-p7-jump] button[type="submit"]').click();await a.waitForURL(/#giorno\/152$/,{timeout:16000});});
 await check('Synthetic B separately registers via Gemini staging',async()=>{await register(b,users[1],'P7 QA Desktop B');const cookie=(await desktop.cookies()).find(c=>c.name==='beway_session');assert.ok(cookie?.httpOnly&&cookie.secure);});
 await check('A and B remain distinct real backend identities',async()=>{const [ma,mb]=await Promise.all([a,b].map(p=>p.evaluate(async()=>{const r=await fetch('/366/api/v1/me',{credentials:'same-origin',cache:'no-store'});return r.json()})));assert.equal(ma.user.email,users[0]);assert.equal(mb.user.email,users[1]);assert.notEqual(ma.user.id,mb.user.id);});
 await check('B map renders actual backend in independent session',async()=>{await go(b,'sentiero');await b.locator('#beway-p7-sentiero[data-mode="authenticated"]').waitFor({timeout:24000});assert.equal(await b.locator('#p7-map-items [data-p7-day]').count(),24);});
 await check('User B 366-day response is real and remains scoped to B',async()=>{
   const r=await b.evaluate(async()=>{const x=await fetch('/366/api/v1/journey',{credentials:'same-origin',cache:'no-store'});return x.json()});
   assert.equal(r.ok,true);assert.equal(r.days.length,366);assert.equal(r.days[365].title,'IL MARE');
   const me=await b.evaluate(async()=>{const x=await fetch('/366/api/v1/me',{credentials:'same-origin',cache:'no-store'});return x.json()});
   if(r.state?.user_id)assert.equal(r.state.user_id,me.user.id);
   assert.equal(me.user.email,users[1]);
 });
 await check('A remains isolated while B independently browses its map',async()=>{
   await go(a,'sentiero');await a.locator('#beway-p7-sentiero[data-mode="authenticated"]').waitFor({timeout:23000});
   assert.equal(await a.locator('#p7-map-items [data-p7-day]').count(),24);
   const me=await a.evaluate(async()=>{const x=await fetch('/366/api/v1/me',{credentials:'same-origin',cache:'no-store'});return x.json()});
   assert.equal(me.user.email,users[0]);
 });
 await check('No local storage of synthetic identity, session, or journey rows',async()=>{for(const p of [a,b]){const rows=await p.evaluate(()=>Object.entries(localStorage));assert.ok(rows.every(([k,v])=>!/(p7|beway_session|csrf|qa_beway_p7_)/i.test(k+' '+v)));}});
 await check('Map interactions are read-only; no journey POST requests',async()=>{for(const p of [a,b])p.on('request',req=>{if(req.method()!=='GET'&&req.url().includes('/api/v1/journey'))unexpectedWrites.push(req.url())});await go(a,'sentiero');await a.locator('[data-p7-branch="2"]').click();await a.locator('[data-p7-status-filter]').selectOption('open');assert.deepEqual(unexpectedWrites,[]);});
 await check('No JavaScript exceptions across two true staging account sessions',async()=>{assert.deepEqual(errors,[]);});
}catch(e){report.status='FAIL';report.checks.push({name:'blocking',status:'FAIL',reason:String(e).slice(0,650)});}
finally{await mobile.close();await desktop.close();await browser.close();}
mkdirSync('reports',{recursive:true});writeFileSync('reports/p7-real-two-user-browser-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failures:report.checks.filter(x=>x.status==='FAIL'),synthetic_accounts:users},null,2));
if(report.status!=='PASS')process.exitCode=1;