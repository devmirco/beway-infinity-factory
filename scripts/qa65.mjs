// Browser checks on the actual staged app. The encrypted vault is device-specific,
// separate from an account. No storage mocks or proxy responses. Synthetic data only.
import {randomBytes} from 'node:crypto';
export async function run({a,b,check,json,open,root,api,assert}){
  assert.match(root,/^https:\/\/beway366-pwa-[a-z0-9-]+-staging\.crabbyeco\.workers\.dev\/366\/$/);
  const p=await a.p.context().newPage(), q=await b.p.context().newPage();
  const nonce=randomBytes(9).toString('hex'), alias='qa65_'+nonce;
  const password=randomBytes(20).toString('hex'), storageKey='beway366.private.v1.'+alias;
  const area=p.locator('#bw17 .bw30'),form=area.locator('form');
  const choose=(page,i)=>page.locator('.bw30 select').first().selectOption(String(i));
  const click=(scope,name)=>scope.getByRole('button',{name,exact:true}).click();
  const transmitted=new Set(), titles=[];
  const monitor=r=>{
    const body=r.url()+' '+(r.postData()||'');
    if(body.includes(nonce)||body.includes(password))transmitted.add(r.method());
  };
  p.on('request',monitor);q.on('request',monitor);
  for(const page of [p,q])page.setDefaultTimeout(5000);
  const keyForm=page=>page.locator('#bw17 .bw-lock');
  const unlock=async(page,pass,create=false)=>{
    const box=keyForm(page);
    await box.locator('[name=alias]').fill(alias);
    await box.locator('[name=secret]').fill(pass);
    if(create)await box.locator('[name=repeat]').fill(pass);
    await box.locator('[type=submit]').click();
  };
  let ready=false;
  try{
    await check('P65 isolated staging contexts and new encrypted local archive',async()=>{
      assert.notEqual(a.me.user.id,b.me.user.id);
      assert.notEqual(p.context(),q.context());
      await Promise.all([open(p,'spazio'),open(q,'spazio')]);
      await unlock(p,password,true);await area.waitFor();ready=true;
    });
    if(!ready)return;
    for(const [i,name] of [[1,'23 emotions'],[2,'24 contacts'],[0,'25 habits']]){
      await check('P65 '+name+' local create, update and reload',async()=>{
        await choose(p,i);
        const title=nonce+'-'+i;
        const row=area.locator('article').filter({hasText:title});
        await form.locator('input[type=text]').fill(title);
        await form.locator('textarea').fill('QA '+nonce);
        if(i===1)await form.locator('[type=range]').press('End');
        await click(form,'Salva');await row.waitFor();
        if(i===1)await row.getByText('Intensità 10/10').waitFor();
        if(i===2){await click(row,'Contatto avvenuto');await row.getByText('Riapri').waitFor()}
        if(i===0){await click(row,'Fatto oggi');await row.getByText(/1\/7/).waitFor()}
        await click(row,'Modifica');await form.locator('textarea').fill('QA65 edit '+nonce);
        await click(form,'Salva');await row.getByText('QA65 edit '+nonce).waitFor();
        await p.reload({waitUntil:'domcontentloaded'});
        await unlock(p,password);await choose(p,i);
        await row.getByText('QA65 edit '+nonce).waitFor();
        if(i===1)await row.getByText('Intensità 10/10').waitFor();
        if(i===2)await row.getByText('Riapri').waitFor();
        if(i===0)await row.getByText(/1\/7/).waitFor();
        titles.push([i,title]);
      });
    }
    await check('P65 27 reduced motion, real 4/6 cycle, pause and saved session',async()=>{
      await p.emulateMedia({reducedMotion:'reduce'});await p.bringToFront();await choose(p,3);
      assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
      await click(form,'Avvia');
      const started=Date.now();
      await form.getByText('Inspira',{exact:true}).waitFor();
      await form.getByText('Espira',{exact:true}).waitFor({timeout:7000});
      assert.ok(Date.now()-started>=3500);
      await form.getByRole('timer').filter({hasText:'Cicli completi 1'}).waitFor({timeout:9000});
      assert.ok(Date.now()-started>=9500);
      await click(form,'Pausa');const frozen=await form.getByRole('timer').textContent();
      await p.waitForTimeout(1100);assert.equal(await form.getByRole('timer').textContent(),frozen);
      await click(form,'Concludi e salva');
      await area.locator('article').filter({hasText:'Cicli completi 1'}).waitFor();
    });
    await check('P65 23/24/25/27 no automatic sharing, no cleartext, B isolated',async()=>{
      assert.equal(titles.length,3);
      const envelope=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
      assert.equal(envelope.format,'beway-local-1');assert.ok(envelope.cipher.length>32);
      for(const page of [p,q]){
        assert.ok(await page.evaluate(([nonce,password])=>{
          const values=[...Object.values(localStorage),...Object.values(sessionStorage)];
          return values.every(v=>!v.includes(nonce)&&!v.includes(password));
        },[nonce,password]));
        assert.ok(!JSON.stringify(await json(page,'journal')).includes(nonce));
      }
      assert.equal(await q.evaluate(k=>localStorage.getItem(k),storageKey),null);
      assert.equal(transmitted.size,0);
    });
    await check('P65 80 encrypted download, wrong password refusal and isolated restore',async()=>{
      assert.equal(titles.length,3);
      const [download]=await Promise.all([p.waitForEvent('download'),click(p.locator('.bw-safe-bar'),'Scarica copia cifrata')]);
      const stream=await download.createReadStream(),parts=[];
      for await(const part of stream)parts.push(part);
      const buffer=Buffer.concat(parts);
      assert.equal(buffer.toString(),await p.evaluate(k=>localStorage.getItem(k),storageKey));
      assert.ok(!buffer.includes(nonce));
      const box=keyForm(q);
      await box.locator('input[type=file]').setInputFiles({name:'qa65.json',mimeType:'application/json',buffer});
      await unlock(q,password+'wrong');
      await box.getByRole('alert').filter({hasText:'Verifica la frase'}).waitFor();
      assert.equal(await q.evaluate(k=>localStorage.getItem(k),storageKey),null);
      await unlock(q,password);
      for(const [i,title] of titles){
        await choose(q,i);await q.locator('.bw30 article').filter({hasText:title}).waitFor();
      }
      assert.equal(transmitted.size,0);
      await download.delete();
    });
  }finally{
    for(const page of [p,q]){
      if(page.url().startsWith(root))await page.evaluate(k=>localStorage.removeItem(k),storageKey);
      await page.close();
    }
  }
}
