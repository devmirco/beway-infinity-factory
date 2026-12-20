export async function run({browser,open,check,assert}){
 const p=await browser.newPage({viewport:{width:360,height:800},serviceWorkers:'block'});
 p.setDefaultTimeout(7500);
 try{
 await open(p,'temi');
 const box=p.locator('.bw82'),first=box.locator('article').first(),field=box.locator('input');
 await check('P82 56/59 topic links, no disclosure, back and empty state',async()=>{
  let leaked=false;p.on('request',r=>{if((r.url()+(r.postData()||'')).includes('unfindable82'))leaked=true});
  await field.fill('unfindable82');assert.equal(await box.locator('article').count(),0);
  await field.fill('motivazione');
  await first.locator('button').waitFor();
  const id=await first.getAttribute('data-code');
  await first.locator('button').click();
  assert.ok(await box.locator('article').count()>0);assert.notEqual(await first.getAttribute('data-code'),id);
  await box.getByText('Torna alla ricerca').click();assert.equal(await first.getAttribute('data-code'),id);
  await field.fill('');assert.ok(!leaked)
 });
 for(const [type,n] of [['audio',1],['video',1],['infographic',4],['slide',1],['mindmap',1]]){
  await check('P82 '+type+' 70 volumes, metadata only, no unverified streams',async()=>{
   await field.fill('');await box.locator('select').selectOption(type);
   assert.equal(await box.locator('[role=status]').innerText(),'70 risultati.');
   const more=box.getByText('Mostra altri risultati');
   for(let i=0;i<11;i++)await more.click();
   assert.equal(await box.locator('article').count(),70);
   assert.equal(await box.locator('[data-kind='+type+']').count(),n*70);
   assert.equal(await box.locator('[src],a,audio,video,iframe').count(),0);
   await first.locator('summary').click();assert.ok(await first.getByText('Fonte ·',{exact:false}).isVisible())
  })
 }
 }finally{await p.close()}
}
