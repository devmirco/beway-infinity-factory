// Run only in the staging browser contexts owned by the synthetic QA runner.
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const slug='abbonamento';
 await check('P72 M70 M71 guest catalog independent of private status',async()=>{
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:320,height:780}});
  try{
   p.setDefaultTimeout(11000);
   await open(p,slug);
   const area=p.locator('#bw17 .bw72');
   await area.locator('[data-mode=guest] a[href="#accesso"]').waitFor();
   const rates=await area.locator('[data-rates]').innerText();
   assert.ok(rates.includes('36,00')&&rates.includes('366,00')&&rates.includes('66,00'));
   assert.ok(!rates.includes('Accesso completo attivo'));
   assert.ok(await area.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }finally{await p.close()}
 });
 for(const [member,other,tag] of [[a,b,'A'],[b,a,'B']]){
  const p=member.p;
  await check('P72 M70 M71 '+tag+' verified inactive subscription, refresh, no invented renewal',async()=>{
   const before=await json(p,'me');
   assert.ok(before.user.id===member.me.user.id&&before.entitlement?.server_verified===true);
   assert.ok(before.entitlement.has_full_access===false&&before.entitlement.status==='none');
   await open(p,slug);
   const area=p.locator('#bw17 .bw72');
   await area.locator('[data-mode=verified]').waitFor();
   const reloaded=p.waitForResponse(r=>r.url()===api+'me'&&r.request().method()==='GET',{timeout:11000});
   await area.locator('[data-reload]').click();
   assert.equal((await reloaded).status(),200);
   await area.locator('[data-mode=verified]').waitFor();
   const text=await area.locator('[data-state]').innerText();
   assert.ok(text.includes('Nessun abbonamento attivo')&&text.includes('Nessuna data di rinnovo confermata.'));
   assert.ok(!text.includes('Prossimo addebito previsto'));
   await area.locator('details:not([data-help]) summary').click();
   assert.ok((await area.innerText()).includes('storico delle transazioni non è disponibile'));
  });
  await check('P72 M71 '+tag+' support templates local only, no payment or session data',async()=>{
   await open(p,slug);
   const area=p.locator('#bw17 .bw72');
   await area.locator('[data-mode]').waitFor();
   const actions=[];
   const observe=r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method()))actions.push(r.method())};
   p.on('request',observe);
   try{
    await area.locator('[data-help] summary').click();
    const seen=new Set();
    for(let i=0;i<4;i++){
     await area.locator('select').selectOption({index:i});
     const value=await area.locator('textarea').inputValue();
     assert.ok(value.includes('BEWAY 366 INFINITY'));
     for(const secret of [member.email,other.email,member.me.csrf_token,member.password])assert.ok(!value.includes(secret));
     seen.add(value);
    }
    assert.equal(seen.size,4);
    assert.ok((await area.innerText()).includes('Nessun invio automatico'));
    const after=await json(p,'me');
    assert.ok(after.user.id===member.me.user.id&&after.entitlement?.has_full_access===false);
    assert.equal(actions.length,0);
   }finally{p.off('request',observe)}
  });
 }
}
