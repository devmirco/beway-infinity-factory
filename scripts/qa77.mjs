export async function run({a,b,check,json,open,root,api,assert,browser}){
 await check('P77 M55 M58 guest refused before chat request',async()=>{
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:320,height:780}});
  try{
   p.setDefaultTimeout(11000);
   let chat=0;p.on('request',r=>{if(r.url()===api+'assistant/chat')chat++});
   await open(p,'fonti');
   const box=p.locator('#bw17 .bw77');
   await box.locator('[data-mode=bussola]').click();
   await box.locator('a[href="#accesso"]').waitFor();
   assert.equal(chat,0);
   assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await p.close()}
 });
 for(const [owner,other,mode] of [[a,b,'bussola'],[b,a,'god']]){
  await check('P77 M55 M58 '+mode+' deterministic response, journey citation and no diary context',async()=>{
   const p=owner.p;
   await open(p,'fonti');
   const box=p.locator('#bw17 .bw77');
   const [r]=await Promise.all([
    p.waitForResponse(r=>r.url()===api+'assistant/chat'&&r.request().method()==='POST',{timeout:11000}),
    box.locator('[data-mode='+mode+']').click()
   ]);
   assert.equal(r.status(),200);
   const payload=r.request().postDataJSON();
   assert.ok(Object.keys(payload).length===2&&payload.mode===mode&&payload.query==='Quale gesto posso fare per la tappa attuale?');
   const response=await r.json();
   assert.ok(response.ok===true&&response.diary_accessed===false&&response.deterministic_fallback===true&&response.mode===mode);
   const link=box.locator('a[href^="#giorno/"]');await link.waitFor();
   const n=Number((await link.getAttribute('href')).split('/')[1]);
   const d=(await json(p,'journey')).days.find(day=>day.day_number===n);
   const text=await box.locator('[data-answer]').innerText();
   assert.ok(d&&text.includes(d.title)&&text.includes(d.volume_title)&&text.includes(response.guidance));
   assert.ok(text.includes('Guida predefinita')&&text.includes('non ha fornito citazioni'));
   for(const secret of [owner.email,other.email,owner.me.csrf_token,other.me.csrf_token,'QA62 private synthetic'])assert.ok(!text.includes(secret));
   assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await box.locator('[data-clear]').click();
   assert.equal(await box.locator('[data-answer]').innerText(),'');
   assert.ok(!await p.evaluate(g=>JSON.stringify([localStorage,sessionStorage]).includes(g),response.guidance));
  });
 }
}
