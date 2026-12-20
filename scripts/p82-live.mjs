// One explicitly requested staging QA execution only. No production targets, no credentials logged.
import {chromium} from 'playwright';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
if(!/^qa62_[a-z0-9]{12}$/.test(process.env.BW_QA_RUN||''))throw Error('Missing isolated QA run identifier');
const origin='https://beway366-pwa-p47-v030-staging.crabbyeco.workers.dev';
const root=origin+'/366/',api=root+'api/v1/';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-dev-shm-usage']});
const accounts=[],failures=[];
async function check(name,fn){try{await fn();console.log('PASS',name)}catch(e){failures.push(name);console.log('FAIL',name,e.name,e.message.split('\n')[0].slice(0,100))}}
async function json(p,path,data,headers={}){
 const r=await p.request.fetch(api+path,{method:data?'POST':'GET',maxRedirects:0,headers,data});
 if(!r.ok())throw Error('HTTP '+r.status()+' '+path);
 const out=await r.json();assert.ok(out.ok);return out
}
async function open(p,slug){
 await p.goto(root+'#oggi/apri/'+slug,{waitUntil:'domcontentloaded'});
 await p.locator('#bw17[open]').waitFor()
}
async function register(tag,width){
 const context=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block',locale:'it-IT'});
 const p=await context.newPage();p.setDefaultTimeout(11000);
 const email=process.env.BW_QA_RUN+'_'+tag+'@example.test',password=randomBytes(20).toString('hex')+'!aA9';
 const r=await p.goto(root+'#accesso',{waitUntil:'domcontentloaded'});
 assert.ok(r.headers()['x-beway-build']?.includes('P82'));
 const form=p.locator('form[data-p1-form=register]');
 await form.locator('[name=email]').fill(email);await form.locator('[name=password]').fill(password);
 await form.locator('[name=display_name]').fill('QA62 '+tag);
 await form.locator('[name=synthetic]').check();
 await form.locator('[type=submit]').first().click();
 await p.waitForURL(/#(oggi|sentiero)$/);
 const me=await json(p,'me');
 assert.ok(me.user.email===email&&me.csrf_token);
 assert.ok((await context.cookies()).some(c=>c.name==='beway_session'&&c.secure&&c.httpOnly));
 const obj={p,email,password,me,headers:{'X-CSRF-Token':me.csrf_token}};accounts.push(obj);return obj
}
try{
 const guest=await browser.newPage();
 await check('guest denied 7 original workbooks',async()=>{
  for(let i=1;i<=7;i++){const r=await guest.request.get(root+'media/workbooks/'+i);assert.equal(r.status(),401);assert.equal((await r.body()).length,0)}
 });
 await check('register A mobile',()=>register('a',390));
 await check('register B desktop',()=>register('b',1280));
 if(accounts.length===2){
 const [a,b]=accounts,p=a.p;
 await check('member denied subscriber-only content',async()=>{
  for(let i=1;i<=7;i++){const r=await p.request.get(root+'media/workbooks/'+i);console.log('workbook status/size/cache',r.status(),(await r.body()).length,r.headers()['cache-control']);assert.equal(r.status(),403);assert.equal((await r.body()).length,0);
  assert.match(r.headers()['cache-control'],/no-store/)}
 });
 await check('366 real dates and 15 resolved mismatches',async()=>{
  await open(p,'tappe');await p.locator('.bw21 summary').click();await p.locator('.bw21-check').click();
  await p.locator('.bw21-source').filter({hasText:'15 associazioni allineate'}).waitFor()
 });
 await check('server journal create and re-read',async()=>{
  await open(p,'diario-online');await p.locator('.bw50 textarea').fill('QA62 private synthetic');
  await p.locator('.bw50 [type=submit]').click();
  await p.locator('.bw50 [role=status]').filter({hasText:'salvata e riletta'}).waitFor();
  assert.ok((await json(p,'journal')).entries.some(e=>e.content_text==='QA62 private synthetic'))
 });
 await check('server wheel and Maslow',async()=>{
  await open(p,'spazio');
  const code=randomBytes(14).toString('hex');
  await p.locator('#bw17 [name=secret]').fill(code);await p.locator('#bw17 [name=repeat]').fill(code);
  await p.locator('#bw17 [type=submit]').click();p.on('dialog',d=>d.accept());
  for(const [idx,count] of [[5,8],[6,5]]){
   await p.locator('.bw30 select').first().selectOption(String(idx));
   const section=p.locator('.bw30 section');
   await section.getByText('Carica dal server',{exact:true}).click();
   for(let j=0;j<count;j++)await section.locator('select').nth(j).selectOption(String(j));
   await section.getByText('Salva sul server',{exact:true}).click();
   await section.getByText('Valori salvati e riletti sul server.',{exact:true}).waitFor();
  }
 });
 await check('B has no A private data',async()=>{
  assert.notEqual(a.me.user.id,b.me.user.id);assert.equal((await json(b.p,'journal')).entries.length,0);
  assert.equal((await json(b.p,'life-wheel')).scores,null);assert.equal((await json(b.p,'maslow')).levels,null)
 });
 await check('consent on and revoke with journal always excluded',async()=>{
  for(const flag of [true,false]){
   const out=await json(p,'assistant/consent',{twin_enabled:flag,allow_diary_context:false},a.headers);
   assert.equal(out.twin_enabled,flag);assert.equal(out.allow_diary_context,false)
  }
  const r=await p.request.post(api+'assistant/chat',{headers:a.headers,data:{mode:'digital_twin',query:'QA62'}});
  assert.equal(r.status(),403)
 });
 await check('server evidence, unverified media blocks XP and next day',async()=>{
  await json(p,'journey/days/1/evidence',{challenge_completed:true,action_completed:true,evening_sign:'NON_FATTO'},a.headers);
  const day=await json(p,'journey/days/1');assert.equal(day.evening_sign,'NON_FATTO');
  const key=randomBytes(16).toString('hex');
  for(let i=0;i<2;i++){
   const r=await p.request.post(api+'journey/days/1/complete',{headers:{...a.headers,'Idempotency-Key':key}});
   assert.equal(r.status(),409);assert.ok((await r.json()).error.details.missing_requirements.includes('media_integrity_verified'));
   if(i)assert.equal(r.headers()['x-idempotent-replay'],'true')
  }
  const journey=await json(p,'journey');assert.equal(journey.state.official_xp,0);assert.equal(journey.days[1].status,'locked')
 });
 const runSuite=async id=>(await import('./qa'+id+'.mjs')).run({a,b,check,json,open,root,api,assert,browser});
 await Promise.all([71,73,74].map(runSuite));
 await Promise.all([78,80,82].map(runSuite));
 await runSuite(79);
 for(const id of [76,77,69,70,72,75,64,65,67,63]){
  await (await import('./qa'+id+'.mjs')).run({a,b,check,json,open,root,api,assert,browser})
 }
 await p.goto(root+'#oggi',{waitUntil:'domcontentloaded'});
 await check('logout, new login, persistent private journal',async()=>{
  await json(p,'auth/logout',{},a.headers);assert.equal((await p.request.get(api+'me')).status(),401);
  await p.goto(root+'#accesso');const login=p.locator('form[data-p1-form=login]');
  await login.locator('[name=email]').fill(a.email);await login.locator('[name=password]').fill(a.password);
  await login.locator('button').first().click();await p.waitForURL(/#oggi$/);
  assert.ok((await json(p,'journal')).entries.some(e=>e.content_text==='QA62 private synthetic'))
 });
 }
}finally{
 for(const {p} of accounts)try{const me=await json(p,'me');await json(p,'auth/logout',{}, {'X-CSRF-Token':me.csrf_token})}catch{}
 await browser.close()
}
if(failures.length)process.exitCode=1;
