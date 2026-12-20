// Isolated staging contexts supplied by the live runner. No credentials in logs.
export async function run({a,b,check,json,open,root,api,assert}){
 const targets=[[a,b],[b,a]];
 const privateResponse=async(p,path)=>{
  const response=await p.request.get(api+path,{maxRedirects:0});
  assert.equal(response.status(),200);
  assert.match(response.headers()['cache-control']||'',/\bno-store\b/i);
  const out=await response.json();
  assert.ok(out.ok===true);
  return out;
 };
 const profile=async({p,email,me},other)=>{
  await p.goto(root+'#profilo',{waitUntil:'domcontentloaded'});
  const section=p.locator('[data-p4-profile="authenticated"]');
  await section.waitFor();
  const body=await section.innerText();
  assert.ok(body.includes(email)&&!body.includes(other.email));
  const live=await privateResponse(p,'me');
  assert.ok(live.user.id===me.user.id&&live.user.id!==other.me.user.id);
  return {section,live};
 };
 const scoped=(payload,owner,other)=>{
  assert.ok(payload.account_scope===owner.me.user.id);
  assert.ok(payload.data?.profile?.id===owner.me.user.id);
  const raw=JSON.stringify(payload);
  assert.ok(!raw.includes(other.email)&&!raw.includes(other.me.user.id));
  assert.ok(!raw.includes(owner.password)&&!raw.includes(owner.me.csrf_token));
  assert.ok(!/"(?:password_hash|csrf_token|session_token|access_token)"\s*:/i.test(raw));
 };
 await check('P63 M65 safety profile A/B session scope, no-store and no persisted credentials',async()=>{
  for(const [owner,other] of targets){
   await profile(owner,other);
   const storage=await owner.p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
   for(const secret of [owner.me.csrf_token,owner.password,other.email])assert.ok(!storage.includes(secret));
  }
 });
 await check('P63 M77 user role from server, no admin UI for either member',async()=>{
  for(const [owner,other] of targets){
   const {section,live}=await profile(owner,other);
   assert.ok(typeof live.user.role_id==='string'&&live.user.role_id.length>0&&live.user.role_id!=='admin');
   assert.ok((await section.locator('.p4-details').innerText()).includes(live.user.role_id));
   await open(owner.p,'account');
   const user=owner.p.locator('#bw17 .p43 [data-user]');
   await user.locator('details').first().waitFor();
   assert.equal(await user.getByText('Diagnostica amministratore',{exact:true}).count(),0);
   assert.equal(await user.getByText('Accesso completo attivo.',{exact:true}).count(),0);
  }
 });
 for(const [id,name,code,amount,term,label] of [[67,'Mensile','MONTHLY',3600,'MONTH','36,00'],[68,'Annuale','YEARLY',36600,'YEAR','366,00']]){
  await check('P63 M'+id+' safety read-only '+name+' comparison does not grant entitlement',async()=>{
   const p=a.p;
   const before=await json(p,'me');
   assert.ok(before.entitlement?.has_full_access===false);
   const c=(await json(p,'catalog')).catalog;
   assert.ok(c.entitlement==='BEWAY366_FULL_ACCESS'&&c.product_id==='BEWAY366_INFINITY');
   const items=c.billing_options.filter(o=>o.billing_option===code);
   assert.equal(items.length,1);
   const plan=items[0];
   assert.ok(plan.currency==='EUR'&&plan.amount_minor_units===amount&&plan.recurring===true&&plan.interval===term&&plan.interval_count===1);
   await open(p,'account');
   const prices=p.locator('#bw17 .p43 [data-price]');
   const button=prices.getByRole('button',{name,exact:true});
   const writes=[];
   const onRequest=r=>{if(r.url().startsWith(api)&&!['GET','HEAD','OPTIONS'].includes(r.method()))writes.push(r.method())};
   p.on('request',onRequest);
   try{
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.ok((await prices.locator('[role=status]').innerText()).includes(label));
    const after=await json(p,'me');
    assert.ok(after.user.id===before.user.id&&after.entitlement?.has_full_access===false);
    assert.equal(writes.length,0);
   }finally{p.off('request',onRequest)}
  });
 }
 await check('P63 M80 API authenticated export by owner, A/B privacy and no-store',async()=>{
  for(const [owner,other] of targets){
   scoped(await privateResponse(owner.p,'account/export'),owner,other);
  }
 });
 await check('P63 M80 UI download A and B, scoped private export in memory, no retained file',async()=>{
  for(const [owner,other] of targets){
   const {section}=await profile(owner,other);
   const [file]=await Promise.all([owner.p.waitForEvent('download',{timeout:10000}),section.locator('[data-p4-commercial-action="export"]').click()]);
   try{
    assert.ok(file.suggestedFilename().endsWith('.json'));
    const stream=await file.createReadStream(),chunks=[];
    for await(const part of stream)chunks.push(part);
    scoped(JSON.parse(Buffer.concat(chunks).toString('utf8')),owner,other);
   }finally{await file.delete()}
  }
 });
}
