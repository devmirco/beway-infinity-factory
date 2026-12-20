import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';

// No user session, mocked routes, production writes or changes to the A/B contexts.
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const ctx=await browser.newContext({hasTouch:true,viewport:{width:360,height:800},reducedMotion:'reduce',locale:'it-IT',serviceWorkers:'allow'});
 const p=await ctx.newPage(), d=p.locator('#bw17[open]'),reader=d.locator('.bw52'),secret=randomUUID();
 p.setDefaultTimeout(7500);
 const enter=async(pass,create=false)=>{
  await d.locator('[name=secret]').fill(pass);
  if(create)await d.locator('[name=repeat]').fill(pass);
  await d.locator('[type=submit]').click()
 };
 const close=async()=>{await p.keyboard.press('Escape');await d.waitFor({state:'hidden'})};
 const tool=async slug=>{
  const btn=p.locator('[data-tool="'+slug+'"]');
  await btn.waitFor({state:'attached'});
  if(!await btn.isVisible())await p.locator('#bw17-entry summary').tap();
  await btn.tap();await d.waitFor()
 };
 try{
  await check('P67 01 boot offline, public cache excludes private routes',async()=>{
   await p.goto(root+'#oggi',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
   await p.evaluate(()=>Promise.all(['api/v1/me','media/workbooks/1'].map(path=>fetch(path,{cache:'no-store'}).then(r=>r.status))));
   const paths=await p.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).map(q=>new URL(q.url).pathname))));
   assert.ok(paths.flat().includes('/366/index.html'));
   assert.ok(!paths.flat().some(path=>/\/(api|media)\//.test(path)));
   await ctx.setOffline(true);
   const r=await p.reload({waitUntil:'domcontentloaded'});assert.ok(r.fromServiceWorker()&&r.ok());
   await p.locator('#bw17-entry').waitFor();
   assert.equal(await p.evaluate(()=>navigator.onLine),false)
  });
  await check('P67 03 mobile preference limit and persistence on reload',async()=>{
   await tool('preferenze');
   const boxes=d.locator('[type=checkbox]');
   assert.equal(await d.locator('input:checked').count(),3);
   await boxes.nth(3).check();
   await d.getByText('Salva preferenze',{exact:true}).click();
   await d.getByRole('status').filter({hasText:'al massimo tre'}).waitFor();
   await boxes.first().uncheck();await d.getByText('Salva preferenze',{exact:true}).click();
   await d.getByRole('status').filter({hasText:'salvate sul dispositivo'}).waitFor();
   await close();await p.reload({waitUntil:'domcontentloaded'});
   await p.locator('#bw17-entry [data-tool=volumi]').waitFor();
   assert.ok(!await p.locator('[data-tool=tappe]').isVisible())
  });
  await check('P67 11/59/80 reader focus, related volumes, encrypted export and isolated restore',async()=>{
   await tool('lettura');
   await p.getByRole('dialog',{name:'Leggi e ascolta'}).waitFor();
   await enter(secret,true);await reader.waitFor();
   const volumes=reader.locator('[name=volume]'),related=reader.locator('[name=related]');
   assert.equal(await volumes.locator('option').count(),70);
   await volumes.selectOption({index:69});
   assert.equal(await related.locator('option').count(),10);
   assert.ok(await reader.locator('a[href="#giorno/366"]').isVisible());
   const [code]=await related.selectOption({index:1});
   assert.equal(await volumes.inputValue(),code);
   assert.ok(await reader.locator('h3').evaluate(e=>e===document.activeElement));
   await reader.getByRole('button',{name:'Ingrandisci testo'}).tap();
   await reader.getByText('Scheda e dimensione salvate',{exact:false}).waitFor();
   assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const [download]=await Promise.all([p.waitForEvent('download'),d.getByText('Scarica copia cifrata').click()]);
   const path=await download.path(),raw=await readFile(path,'utf8');
   assert.equal(JSON.parse(raw).format,'beway-local-1');assert.ok(!raw.includes('reader52')&&!raw.includes(secret));
   await close();await tool('lettura');
   await enter(randomUUID());await d.getByRole('alert').filter({hasText:'Verifica la frase'}).waitFor();
   assert.equal(await reader.count(),0);
   await d.locator('[name=alias]').fill('restored');
   await d.locator('[name=copy]').setInputFiles(path);await enter(secret);
   await reader.waitFor();assert.equal(await volumes.inputValue(),code);
   assert.equal(await reader.locator('[aria-label="Ripristina dimensione"]').innerText(),'115%');
   await close()
  })
 }finally{await ctx.close()}
}
