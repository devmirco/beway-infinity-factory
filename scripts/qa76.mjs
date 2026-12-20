export async function run({a,b,check,json,open,root,api,assert,browser}){
 async function report(p){
  await p.goto(root+'#oggi',{waitUntil:'domcontentloaded'});
  await open(p,'traguardi');
  const h=p.locator('#bw17 .bw76');await h.locator('[data-xp]').waitFor();return h
 }
 await check('P76 M40 M78 personal milestones and resume persisted across refresh A/B',async()=>{
  for(const p of [a.p,b.p]){
   const h=await report(p),j=await json(p,'journey');
   const count=key=>[...new Set(j.days.map(d=>d[key]))].filter(k=>j.days.filter(d=>d[key]===k).every(d=>d.server_confirmed)).length;
   for(const [metric,value] of [['days',j.state.completed_days_count],['books',count('volume_id')],['branches',count('branch_id')]]){
    assert.equal(await h.locator('[data-metric='+metric+']').getAttribute('value'),String(value));
   }
   assert.equal(await h.locator('[data-xp]').getAttribute('data-xp'),String(j.state.official_xp));
   await h.getByRole('button',{name:'Aggiorna'}).click();await h.locator('[data-xp]').waitFor();
   assert.equal(await h.locator('article a').getAttribute('href'),'#giorno/'+j.state.unlocked_max_day);
   assert.ok(await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }
 });
 await check('P76 M42 weekly consent, partial first week, next full week, locked links absent',async()=>{
  const h=await report(a.p),toggle=h.locator('input'),week=h.locator('[data-week]');
  assert.equal(await toggle.isChecked(),false);await toggle.check();
  assert.equal(await week.locator('li').count(),7);
  assert.equal(await week.locator('li[data-day]').count(),3);
  assert.match(await week.locator('li').first().innerText(),/Lunedì · 28\/12\/2026/);
  assert.match(await week.locator('li').last().innerText(),/Domenica · 03\/01\/2027/);
  assert.equal(await week.locator('a').count(),1);
  await week.getByText('Settimana successiva').click();
  assert.equal(await week.locator('li[data-day]').count(),7);assert.equal(await week.locator('a').count(),0);
  await toggle.uncheck();assert.equal(await week.locator('li').count(),0);
 });
 await check('P76 M36 progress export A/B is current, private and free of unearned completion',async()=>{
  for(const p of [a.p,b.p]){
   const h=await report(p),j=await json(p,'journey');
   const [file]=await Promise.all([p.waitForEvent('download',{timeout:15000}),h.locator('footer button').click()]);
   try{
    assert.equal(file.suggestedFilename(),'BEWAY366-riepilogo.txt');
    const stream=await file.createReadStream(),parts=[];
    for await(const part of stream)parts.push(part);
    const text=Buffer.concat(parts).toString('utf8');
    assert.ok(text.includes('Tappe confermate · '+j.state.completed_days_count+' / 366'));
    assert.ok(text.includes('XP ufficiali · '+j.state.official_xp));
    assert.ok(text.includes('non ha valore di certificazione'));
    assert.ok(!text.includes('Percorso completato.')&&!text.includes('QA62'));
    for(const owner of [a,b])assert.ok(![owner.email,owner.me.user.id,owner.me.csrf_token].some(s=>text.includes(s)));
   }finally{await file.delete()}
  }
 });
 await check('P76 M36 M40 M42 M78 guest cannot see milestones, suggestions or export',async()=>{
  const p=await browser.newPage({viewport:{width:320,height:680},serviceWorkers:'block'});
  try{
   p.setDefaultTimeout(10000);await open(p,'traguardi');
   const h=p.locator('#bw17 .bw76');await h.locator('a[href="#accesso"]').waitFor();
   assert.equal(await h.locator('article,input,footer button:visible').count(),0);
  }finally{await p.close()}
 });
}
