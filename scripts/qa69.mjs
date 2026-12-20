export async function run({a,b,check,json,open,root,api,assert,browser}){
 async function report(p){
  await open(p,'missioni');
  const h=p.locator('#bw17 .bw69');
  await h.locator('[data-xp]').waitFor();
  return h;
 }
 await check('P69 M38 M45 official XP, refresh and branch counts match authenticated journey',async()=>{
  const p=a.p,h=await report(p);
  const j=await json(p,'journey');
  assert.equal(await h.locator('[data-xp]').textContent(),String(j.state.official_xp));
  assert.equal(await h.locator('progress').getAttribute('value'),String(j.state.completed_days_count));
  assert.equal(await h.locator('details').count(),7);
  for(let i=1;i<=7;i++){
   const group=h.locator('details').nth(i-1),days=j.days.filter(d=>d.branch_id===i);
   await group.locator('summary').click();
   assert.ok((await group.locator('summary').textContent()).endsWith(days.filter(d=>d.server_confirmed).length+' su '+days.length));
   assert.equal(await group.locator('p').count(),10);
  }
  assert.ok(await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await h.locator('button').click();await h.locator('[data-xp]').waitFor();
  assert.equal(await h.locator('[data-xp]').textContent(),String(j.state.official_xp));
 });
 await check('P69 M41 isolated mission state A/B survives reopening, no client XP',async()=>{
  for(const [p,sign,activity] of [[a.p,'Non fatto','Registrato'],[b.p,'Da indicare','Da registrare']]){
   await p.goto(root+'#oggi',{waitUntil:'domcontentloaded'});
   const h=await report(p);
   assert.equal(await h.locator('[data-task=evening_sign]').textContent(),sign);
   for(const key of ['challenge_satisfied','action_satisfied'])assert.equal(await h.locator('[data-task='+key+']').textContent(),activity);
   assert.equal(await h.locator('article a').getAttribute('href'),'#giorno/1');
   assert.equal(await h.locator('[data-xp]').textContent(),'0');
  }
 });
 await check('P69 M45 guest sees sign-in without personal data',async()=>{
  const p=await browser.newPage({viewport:{width:320,height:680},serviceWorkers:'block'});
  try{
   p.setDefaultTimeout(10000);await open(p,'missioni');
   const h=p.locator('#bw17 .bw69');
   await h.locator('a[href="#accesso"]').waitFor();
   assert.equal(await h.locator('article,details,[data-xp]').count(),0);
  }finally{await p.close()}
 });
}
