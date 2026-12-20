import {randomBytes} from 'node:crypto';
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:360,height:780},timezoneId:'America/New_York'});
 try{
  await ctx.addCookies(await a.p.context().cookies(root));
  const p=await ctx.newPage(),token=randomBytes(10).toString('hex'),password=randomBytes(18).toString('hex');
  const q='Q '+token,answer='<b>'+token+'</b>';
  let sent=false;
  p.on('request',r=>{if((r.url()+(r.postData()||'')).includes(token))sent=true});
  p.setDefaultTimeout(5500);
  const tutor=p.locator('.bw70'),deck=p.locator('.bw36');
  const click=(scope,name)=>scope.getByRole('button',{name,exact:true}).click();
  async function unlock(create=false){
   await p.locator('#bw17 [name=secret]').fill(password);
   if(create)await p.locator('#bw17 [name=repeat]').fill(password);
   await p.locator('#bw17 .bw-lock [type=submit]').click();
  }
  let ready=false;
  await check('P70 30 volume flashcard create and show in tutor',async()=>{
   await open(p,'tutor');await unlock(true);await click(tutor,'Apri le flashcard');
   await click(deck,'Nuova scheda');
   await deck.locator('textarea').first().fill(q);await deck.locator('textarea').last().fill(answer);
   await deck.locator('select').selectOption({index:1});
   await click(deck,'Salva scheda');await deck.getByText('Scheda salvata.').waitFor();
   await p.locator('.bw-switch').selectOption('tutor');
   await tutor.locator('article h4').filter({hasText:q}).waitFor();
   assert.notEqual(await tutor.locator('small').innerText(),'Scheda libera');
   assert.equal(await tutor.getByText(answer,{exact:true}).count(),0);
   ready=true;
  });
  if(!ready)return;
  await check('P70 61 private tutor text comparison and inert markup',async()=>{
   await tutor.locator('textarea').fill(answer.toUpperCase());await click(tutor,'Confronta');
   await tutor.getByText('Il testo coincide.').waitFor();
   assert.equal(await tutor.locator('.answer').innerText(),answer);
   assert.equal(await tutor.locator('b').count(),0);
   await click(tutor,'Ricordo');
   const d=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
   const tomorrow=new Date(Date.parse(d)+86400000).toISOString().slice(0,10).split('-').reverse().join('/');
   await tutor.getByRole('status').filter({hasText:tomorrow}).waitFor();
  });
  await check('P70 30/31/61 persistent history, pause, Rome schedule, no duplicate',async()=>{
   await click(tutor,'Sospendi tutor');await tutor.getByText('Tutor sospeso.').waitFor();
   await p.reload();await unlock();await click(tutor,'Riattiva tutor');
   await tutor.getByText('Tutor attivo.').waitFor();
   await tutor.locator('summary').click();
   await tutor.locator('details h4').filter({hasText:q}).waitFor();
   assert.equal(await tutor.locator('details p').count(),1);
   assert.equal(await tutor.locator('article').count(),0);
   await click(tutor,'Apri le flashcard');
   await deck.getByText('1 scheda · 0 da ripassare').waitFor();
   assert.ok(await deck.getByRole('button',{name:'Ripassa ora'}).isDisabled());
  });
  await check('P70 30/31/61 local privacy and B isolation',async()=>{
   assert.ok(!sent);
   for(const page of [p,b.p]){
    assert.ok(!await page.evaluate(t=>JSON.stringify(localStorage).includes(t),token));
    assert.ok(!JSON.stringify(await json(page,'journal')).includes(token));
   }
   assert.notEqual(a.me.user.id,b.me.user.id);
   assert.equal((await json(p,'me')).user.id,a.me.user.id);
  });
 }finally{await ctx.close()}
}
