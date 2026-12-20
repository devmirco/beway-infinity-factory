import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';

// Real browser, isolated encrypted local archives only. No moderation or community backend inferred.
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const ctx=await browser.newContext({viewport:{width:360,height:800},timezoneId:'Europe/Rome',locale:'it-IT',serviceWorkers:'block'});
 const p=await ctx.newPage(), d=p.locator('#bw17[open]'), agenda=d.locator('.bw40'), circles=d.locator('.bw53');
 const marker='QA74-'+randomUUID().slice(0,10),pass=randomUUID(),place='Privato '+marker;
 p.setDefaultTimeout(7500);
 let leaked=false;
 ctx.on('request',req=>{if([marker,pass].some(t=>req.url().includes(t)||req.postData()?.includes(t)))leaked=true});
 const field=(box,name)=>box.locator('[name="'+name+'"]');
 const btn=(box,name)=>box.getByRole('button',{name,exact:true});
 const download=async button=>{
  const [f]=await Promise.all([p.waitForEvent('download'),button.click()]);
  try{return await readFile(await f.path(),'utf8')}finally{await f.delete()}
 };
 const reload=async(slug,alias='personale',create=false)=>{
  await p.goto(root+'#oggi/apri/'+slug,{waitUntil:'domcontentloaded'});
  await p.reload({waitUntil:'domcontentloaded'});
  await field(d,'alias').fill(alias);
  await field(d,'secret').fill(pass);
  if(create)await field(d,'repeat').fill(pass);
  await d.locator('[type=submit]').click();
  await d.locator('.bw-switch').waitFor();
 };
 const secure=async()=>{
  const data=await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
  assert.ok(!data.includes(marker)&&!data.includes(pass));assert.equal(leaked,false)
 };
 try{
  await check('P74 51 local meeting, Rome timezone, private calendar export',async()=>{
   await reload('incontri','personale',true);
   await btn(agenda,'Agenda').click();
   await field(agenda,'title').fill('Incontro '+marker);
   await field(agenda,'place').fill(place);
   await field(agenda,'start').fill('2030-01-03T10:00');
   await field(agenda,'duration').fill('45');
   await btn(agenda,'Salva incontro').click();
   await agenda.locator('article').filter({hasText:place}).waitFor();
   const data=await download(btn(agenda,'Esporta .ics'));
   for(const expected of ['CLASS:PRIVATE','DTSTART:20300103T090000Z','DTEND:20300103T094500Z','LOCATION:'+place,'SUMMARY:Incontro '+marker])assert.ok(data.includes(expected));
   await secure()
  });
  await check('P74 47 create local circle connected to persisted meeting',async()=>{
   await reload('cerchi');
   await field(circles,'title').fill('Cerchio '+marker);
   const meeting=field(circles,'meeting');
   await meeting.selectOption({index:1});
   assert.ok((await meeting.locator('option:checked').innerText()).includes(marker));
   await btn(circles,'Salva cerchio').click();
   await circles.locator('pre').filter({hasText:'Incontro '+marker}).waitFor();
   assert.ok(!(await circles.locator('pre').innerText()).includes(place));
   await secure()
  });
  await check('P74 52 local initiative, limited TXT, completion and persistence',async()=>{
   await field(circles,'task').fill('Iniziativa '+marker);
   await field(circles,'owner').fill('Referente');
   await field(circles,'due').fill('2030-01-04');
   await btn(circles,'Aggiungi attività').click();
   await circles.locator('[data-tally]').filter({hasText:'0 concluse su 1'}).waitFor();
   const txt=await download(circles.locator('[data-export]'));
   for(const t of ['Iniziativa '+marker,'Referente','04/01/2030'])assert.ok(txt.includes(t));
   assert.ok(!txt.includes(place));
   await btn(circles,'Concludi').click();
   await circles.locator('[data-tally]').filter({hasText:'1 concluse su 1'}).waitFor();
   await reload('cerchi');
   await btn(circles,'Riapri').waitFor();
   assert.ok(!(await download(circles.locator('[data-export]'))).includes('Iniziativa'));
   await secure()
  });
  await check('P74 54 local report, fresh consent after edits, voluntary download and discard',async()=>{
   await d.locator('.bw-switch').selectOption('incontri');
   await btn(agenda,'Segnalazione').click();
   const text=agenda.locator('textarea'), consent=agenda.getByRole('checkbox'), save=btn(agenda,'Scarica testo');
   await text.fill(marker);assert.ok(await save.isDisabled());
   await consent.check();await agenda.locator('select').selectOption({label:'Spam'});
   assert.ok(!await consent.isChecked()&&await save.isDisabled());
   await consent.check();
   assert.equal(await download(save),'Segnalazione · Spam\n\n'+marker);
   assert.ok(!await consent.isChecked()&&await save.isDisabled());
   await btn(agenda,'Messaggio').click();await btn(agenda,'Segnalazione').click();
   assert.equal(await text.inputValue(),'');await secure()
  });
  await check('P74 47/51/52 different vault with same passphrase has no local records',async()=>{
   await reload('cerchi','altro',true);
   assert.equal(await circles.locator('[data-pick] option').count(),1);
   assert.equal(await field(circles,'meeting').locator('option').count(),1);
   assert.ok(!await circles.locator('[data-plan]').isVisible());
   await d.locator('.bw-switch').selectOption('incontri');
   await btn(agenda,'Agenda').click();assert.equal(await agenda.locator('article').count(),0);
   await reload('incontri');
   await btn(agenda,'Agenda').click();
   await agenda.locator('article').filter({hasText:place}).waitFor();
   p.once('dialog',dialog=>dialog.accept());
   await btn(agenda,'Elimina').click();await agenda.locator('article').waitFor({state:'detached'});
   await d.locator('.bw-switch').selectOption('cerchi');
   await field(circles,'meeting').locator('option:checked').filter({hasText:'Incontro rimosso'}).waitFor({state:'attached'});
   p.once('dialog',dialog=>dialog.accept());await btn(circles,'Elimina cerchio').click();
   await circles.locator('[data-plan]').waitFor({state:'hidden'});
   assert.equal(await circles.locator('[data-pick] option').count(),1);
   await secure()
  })
 }finally{await ctx.close()}
}
