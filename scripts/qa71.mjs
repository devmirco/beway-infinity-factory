// Deliberately never click Start and never request an audio device.
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const context=await browser.newContext({permissions:[],hasTouch:true,viewport:{width:320,height:680},serviceWorkers:'block',locale:'it-IT'});
 const page=await context.newPage();page.setDefaultTimeout(7500);
 try{
  await check('P71 62 microphone denied, no auto listening, 320px manual fallback',async()=>{
   await open(page,'voce');
   const panel=page.locator('#bw17[open] .bw71');
   await panel.waitFor();
   assert.equal(await page.evaluate(async()=>(await navigator.permissions.query({name:'microphone'})).state),'denied');
   await panel.getByRole('status').filter({hasText:/non autorizzato|non disponibile/}).waitFor();
   assert.ok(await panel.getByRole('checkbox').isDisabled());
   assert.ok(await panel.getByRole('button',{name:'Attiva microfono'}).isDisabled());
   assert.ok(await panel.getByText('Interrompi ascolto').isHidden());
   assert.ok(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1))
  });
  await check('P71 62 keyboard confirmation, cancel and allowlisted destinations',async()=>{
   await open(page,'voce');
   const panel=page.locator('#bw17[open] .bw71'),menu=panel.getByRole('combobox',{name:'Sezione'});
   const previous=page.url();
   assert.deepEqual(await menu.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value)),['','oggi','percorso','diario','branco','profilo','biblioteca','calendario']);
   await menu.selectOption('diario');assert.equal(page.url(),previous);
   await panel.getByRole('button',{name:'Annulla scelta'}).tap();
   assert.equal(await menu.inputValue(),'');assert.equal(page.url(),previous);
   assert.ok(await panel.getByRole('button',{name:'Conferma apertura'}).isDisabled());
   await menu.selectOption('calendario');
   await panel.getByRole('button',{name:'Apri Calendario'}).press('Enter');
   await page.waitForURL(/#calendario$/);
   await page.locator('#bw17[open]').waitFor({state:'hidden'});
   assert.equal(await page.locator('.bw71').count(),0)
  })
 }finally{await context.close()}
}
