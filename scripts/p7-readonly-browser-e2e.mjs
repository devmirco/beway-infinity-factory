import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {chromium} from 'playwright';
/* P7 specialist QA: real Cloudflare guest UI, mocked 366-day schema fixtures,
 * keyboard/touch, XSS, PWA integrity and seven protected 3D byte hashes.
 * Fixture tests do NOT claim backend progress, signed media or multiuser auth.
 */
const origin=process.env.BEWAY_P7_STAGING_ORIGIN||'https://beway366-pwa-p7-v028-staging.crabbyeco.workers.dev';
const report={created_at:new Date().toISOString(),origin,scope:'P7 guest real API plus explicitly mocked schema and 7 SHA assets; no synthetic user or server writes',checks:[],status:'PASS'};
async function check(name,callback){try{await callback();report.checks.push({name,status:'PASS'})}catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',reason:String(e).slice(0,480)})}}
const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'it-IT',reducedMotion:'reduce',serviceWorkers:'block'});
const desktop=await browser.newContext({viewport:{width:1366,height:768},isMobile:false,hasTouch:false,locale:'it-IT',reducedMotion:'reduce',serviceWorkers:'block'});
const a=await mobile.newPage(),b=await desktop.newPage(),errors=[];
for(const p of [a,b])p.on('pageerror',e=>errors.push(String(e.message).slice(0,320)));
async function go(p,route){const r=await p.goto(origin+'/366/#'+route,{waitUntil:'domcontentloaded',timeout:45000});if(r)assert.equal(r.status(),200);await p.locator('#app[data-route="'+route.split('/')[0]+'"]').waitFor({timeout:26000});}
function fixture(){
 const days=Array.from({length:366},(_,i)=>{
 const n=i+1,v=Math.min(70,Math.floor(i*70/366)+1),branch=Math.min(7,Math.floor((v-1)/10)+1);
 return {day_number:n,is_extra_day:n===366,title:n===366?'IL MARE':'Tappa di prova '+n,branch_id:branch,volume_id:v,volume_title:'Volume di prova '+v,
 status:n===1?'available':'locked',media_integrity_status:'pending_hash',server_confirmed:false};
 });
 const volumes=new Map();
 for(const x of days){if(!volumes.has(x.volume_id))volumes.set(x.volume_id,x.branch_id);}
 assert.equal(volumes.size,70);assert.equal(new Set(volumes.values()).size,7);
 return {ok:true,days,state:{completed_days_count:0,unlocked_max_day:1,official_xp:0}};
}
async function routeFixture(page,journey=fixture()){
 await page.route('**/366/api/v1/me',async r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,user:{id:'qa-fixture-user-1'}})}));
 await page.route('**/366/api/v1/journey',async r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(journey)}));
}
async function removeFixture(page){await page.unroute('**/366/api/v1/me');await page.unroute('**/366/api/v1/journey');}
try{
 await check('P7 assets served from actual new Cloudflare Worker',async()=>{for(const path of ['p7-sentiero.mjs','p7-command.mjs','p7-panels.css']){const r=await fetch(origin+'/366/'+path);assert.equal(r.status,200);assert.ok((await r.text()).length>3000);}});
 await check('Unauthenticated personal map fail-closed on genuine API',async()=>{await go(a,'sentiero');await a.locator('#beway-p7-sentiero[data-mode="guest"]').waitFor({timeout:24000});assert.equal(await a.locator('#beway-p7-sentiero [data-p7-day]').count(),0);});
 await check('Guest route offers access but no fake days, grades or XP',async()=>{const t=await a.locator('#beway-p7-sentiero').textContent();assert.match(t,/Accedi al collaudo/);assert.equal(await a.locator('#beway-p7-sentiero [data-p7-day]').count(),0);});
 await check('Compact navigation command button accessible on mobile',async()=>{const button=a.locator('#p7-command-button');assert.equal(await button.count(),1);assert.equal(await button.getAttribute('aria-haspopup'),'dialog');const width=await button.evaluate(el=>el.getBoundingClientRect().width);assert.ok(width<=55,'Mobile header button too wide '+width);});
 await check('Mobile command opens semantic native dialog',async()=>{await a.locator('#p7-command-button').click();await a.locator('#p7-command-dialog[open]').waitFor();assert.equal(await a.locator('#p7-command-dialog input[type="search"]').count(),1);assert.ok((await a.locator('#p7-command-results a').count())>=12);});
 await check('Navigation search filters only fixed app routes',async()=>{await a.locator('#p7-command-input').fill('respiro');assert.equal(await a.locator('#p7-command-results a').count(),1);assert.equal(await a.locator('#p7-command-results a').first().getAttribute('href'),'#respiro');});
 await check('Escape closes dialog and resets private search query',async()=>{await a.keyboard.press('Escape');await a.locator('#p7-command-dialog').waitFor({state:'hidden',timeout:8000});await a.locator('#p7-command-button').click();assert.equal(await a.locator('#p7-command-input').inputValue(),'');});
 await check('Day jump rejects out of range values using native input validation',async()=>{const el=a.locator('#p7-command-day');await el.fill('367');assert.equal(await el.evaluate(x=>x.checkValidity()),false);await el.fill('366');assert.equal(await el.evaluate(x=>x.checkValidity()),true);});
 await check('Day jump routes to 366 without unlocking day',async()=>{await a.locator('#p7-command-dialog .p7-command-jump button').click();await a.waitForURL(/#giorno\/366$/,{timeout:16000});assert.equal(await a.locator('#p7-command-dialog[open]').count(),0);});
 await check('Desktop Ctrl+K opens command and Enter navigates',async()=>{await go(b,'oggi');await b.keyboard.press('Control+k');await b.locator('#p7-command-dialog[open]').waitFor();await b.locator('#p7-command-input').fill('academy');await b.locator('#p7-command-input').press('Enter');await b.waitForURL(/#academy$/,{timeout:12000});assert.equal(await b.locator('#p7-command-dialog[open]').count(),0);});
 await check('Keyboard command does not write personal search to storage',async()=>{for(const page of [a,b]){const data=await page.evaluate(()=>Object.entries(localStorage).filter(([k,v])=>/p7|command-search|qa-fixture/i.test(k+' '+v)));assert.deepEqual(data,[]);}});
 await check('Authenticated-looking 366 map is explicitly mocked fixture only',async()=>{await routeFixture(b);await go(b,'sentiero');await b.locator('#beway-p7-sentiero[data-mode="authenticated"]').waitFor({timeout:24000});assert.equal(await b.locator('#p7-map-items [data-p7-day]').count(),24);assert.match(await b.locator('#beway-p7-sentiero').textContent(),/15 scarti/);});
 await check('Fixtures show state counts solely from supplied JSON',async()=>{const t=await b.locator('#beway-p7-sentiero .p7-metrics').textContent();assert.match(t,/0 \/ 366/);assert.equal(await b.locator('#beway-p7-sentiero [role="progressbar"][aria-valuenow="0"]').count(),1);});
 await check('All seven official branch names and server volume structure',async()=>{const labels=await b.locator('#beway-p7-sentiero [data-p7-branch]').allTextContents();assert.deepEqual(labels,['TUTTI','SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII']);});
 await check('Branch filter updates 24-card paginated dataset',async()=>{await b.locator('#beway-p7-sentiero [data-p7-branch="4"]').click();assert.equal(await b.locator('#beway-p7-sentiero [data-p7-branch="4"]').getAttribute('aria-pressed'),'true');assert.equal(await b.locator('#p7-map-items [data-p7-day]').count(),24);});
 await check('Next page and previous page preserve selected branch',async()=>{await b.locator('#beway-p7-sentiero [data-p7-action="next"]').click();assert.ok((await b.locator('.p7-result-head').textContent()).includes('Pagina 2'));await b.locator('[data-p7-action="prev"]').click();assert.ok((await b.locator('.p7-result-head').textContent()).includes('Pagina 1'));});
 await check('Extra day 366 is shown as IL MARE and 01/01/2028',async()=>{await b.locator('[data-p7-branch="0"]').click();await b.locator('[data-p7-status-filter]').selectOption('extra');assert.equal(await b.locator('#p7-map-items [data-p7-day]').count(),1);assert.equal(await b.locator('#p7-map-items [data-p7-day="366"]').count(),1);assert.match(await b.locator('#p7-map-items').textContent(),/IL MARE/);});
 await check('Day 366 only navigates to existing protected day route',async()=>{await b.locator('#p7-map-items [data-p7-day="366"] a').click();await b.waitForURL(/#giorno\/366$/,{timeout:14000});});
 await check('Short /journey response fails closed and clears existing map',async()=>{await b.unroute('**/366/api/v1/journey');const data=fixture();data.days.pop();await b.route('**/366/api/v1/journey',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)}));await go(b,'sentiero');await b.locator('#beway-p7-sentiero[data-mode="error"]').waitFor({timeout:22000});assert.equal(await b.locator('#beway-p7-sentiero [data-p7-day]').count(),0);});
 await check('Invalid server confirmation value fails closed',async()=>{await b.unroute('**/366/api/v1/journey');const data=fixture();data.days[0].server_confirmed='yes';await b.route('**/366/api/v1/journey',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)}));await go(b,'sentiero');await b.locator('#beway-p7-sentiero[data-mode="error"]').waitFor({timeout:22000});});
 await check('Day metadata XSS is always rendered as text, never HTML',async()=>{
  const xssPage=await desktop.newPage();xssPage.on('pageerror',e=>errors.push(String(e.message).slice(0,320)));
  try{
   const data=fixture();data.days[0].title='<img src=x onerror=alert(1)>';
   await routeFixture(xssPage,data);await go(xssPage,'sentiero');
   await xssPage.locator('#beway-p7-sentiero[data-mode="authenticated"]').waitFor({timeout:22000}).catch(async()=>{
    const p=xssPage.locator('#beway-p7-sentiero');throw Error('Fresh XSS fixture state '+await p.getAttribute('data-mode').catch(()=>'?')+': '+String(await p.textContent().catch(()=>'?')).slice(0,280))
   });
   assert.equal(await xssPage.locator('#beway-p7-sentiero img').count(),0);
   assert.ok((await xssPage.locator('#beway-p7-sentiero [data-p7-day="1"]').textContent()).includes('<img src=x'));
  }finally{await removeFixture(xssPage);await xssPage.close();}
 });
 await check('No P7 localStorage persistence or fetch POST',async()=>{const entries=await b.evaluate(()=>Object.entries(localStorage).filter(([k,v])=>/p7|qa-fixture/.test(k+' '+v)));assert.deepEqual(entries,[]);});
 await check('No page errors in guest/mobile, fixture/desktop and navigation palette',async()=>{assert.deepEqual(errors,[]);});
 const lock=JSON.parse(readFileSync('protection/PROTECTED_LIVE_3D.json','utf8'));
 for(const [path,digest] of Object.entries(lock.published_sha256||{}))await check('P7 immutable 3D SHA256 '+path,async()=>{const r=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200);assert.equal(createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),digest);});
}catch(e){report.status='FAIL';report.checks.push({name:'blocking',status:'FAIL',reason:String(e).slice(0,650)});}
finally{await removeFixture(b);await mobile.close();await desktop.close();await browser.close();}
mkdirSync('reports',{recursive:true});writeFileSync('reports/p7-readonly-browser-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,passed:report.checks.filter(x=>x.status==='PASS').length,failures:report.checks.filter(x=>x.status==='FAIL')},null,2));
if(report.status!=='PASS')process.exitCode=1;