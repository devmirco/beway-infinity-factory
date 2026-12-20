// Temporary anonymous browser profile. Negative cases affect only its throwaway cache.
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const context=await browser.newContext({viewport:{width:320,height:740},hasTouch:true,locale:'it-IT',serviceWorkers:'allow'});
 const p=await context.newPage();p.setDefaultTimeout(9000);
 const box=p.locator('#bw17[open] .bw79'),verify=box.getByRole('button',{name:'Verifica risorse 3D'});
 const update=box.getByRole('button',{name:'Cerca aggiornamenti'});
 try{
  await check('P79 81 service worker status, offline changes, accessible controls',async()=>{
   await open(p,'diagnostica');
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
   await box.getByText('Service worker attivo',{exact:true}).waitFor();
   await box.locator('button:enabled').first().waitFor();
   await box.locator('button:not(:disabled)').filter({hasText:'Cerca aggiornamenti'}).waitFor();
   await context.setOffline(true);
   await box.getByText('Offline',{exact:true}).waitFor();
   assert.ok(await update.isDisabled());
   assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  });
  await check('P79 76 seven original SHA-256 values match offline without API calls',async()=>{
   const requests=[];
   const onRequest=r=>requests.push(r.url());
   p.on('request',onRequest);
   try{
    await verify.press('Enter');
    await box.getByText('7 risorse integre su 7.',{exact:true}).waitFor();
    assert.equal(await box.locator('li[data-ok=true]').count(),7);
    assert.equal(requests.filter(u=>/\/(api|media)\//.test(new URL(u).pathname)).length,0)
   }finally{p.off('request',onRequest)}
  });
  await check('P79 76 missing and mismatched copies reported separately in disposable cache',async()=>{
   await p.evaluate(async()=>{
    const names=(await caches.keys()).filter(n=>n.startsWith('beway366-mobile-'));
    if(names.length!==1)throw Error('Ambiguous cache');
    const cache=await caches.open(names[0]);
    await cache.delete('/366/assets/tree.webp');
    await cache.put('/366/assets/BEWAY366-BIFROST-MOBIUS-INFINITY-v0.16.0.glb',new Response('QA79 negative fixture'))
   });
   await verify.tap();
   await box.getByText('5 risorse integre su 7.',{exact:false}).waitFor();
   assert.equal(await box.locator('li').filter({hasText:'Differente'}).count(),1);
   assert.equal(await box.locator('li').filter({hasText:'Assente'}).count(),1);
   await p.keyboard.press('Escape');
   await p.locator('#bw17[open]').waitFor({state:'hidden'});
   assert.equal(await p.locator('.bw79').count(),0)
  })
 }finally{await context.close()}
}
