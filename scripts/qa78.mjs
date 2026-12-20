import {randomBytes,createHash} from 'node:crypto';
export async function run({a,b,check,json,open,root,api,assert,browser}){
 const contexts=[],tag=randomBytes(14).toString('hex');
 let sent=false;
 const click=(box,name)=>box.getByRole('button',{name,exact:true}).click();
 async function session(account){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:360,height:800}});
  contexts.push(ctx);await ctx.addCookies(await account.p.context().cookies(root));
  const p=await ctx.newPage();p.setDefaultTimeout(5000);
  p.on('request',r=>{if((r.url()+(r.postData()||'')).includes(tag))sent=true});
  await open(p,'gruppi');const secret=randomBytes(16).toString('hex');
  async function unlock(create=false){
   await p.locator('#bw17 [name=secret]').fill(secret);
   if(create)await p.locator('#bw17 [name=repeat]').fill(secret);
   await p.locator('#bw17 .bw-lock [type=submit]').click();
   await p.locator('.bw78').waitFor();
  }
  await unlock(true);
  return {p,box:p.locator('.bw78'),unlock};
 }
 try{
  let A,B,file;
  await check('P78 50/53 private study plan from real catalog, persistence',async()=>{
   A=await session(a);
   const {box,p,unlock}=A;
   await box.getByLabel('Nome privato del gruppo').fill(tag);
   await click(box,'Crea percorso');
   await box.locator('form select').first().selectOption('70');
   await box.locator('form select').last().selectOption('Sintesi');
   await click(box,'Aggiungi tappa');await box.locator('article').filter({hasText:'V70'}).waitFor();
   await click(box,'Segna completata');await box.getByText('Completate da me · 1 su 1').waitFor();
   await p.reload();await unlock();await box.getByText('Completate da me · 1 su 1').waitFor();
   assert.ok(!await p.evaluate(t=>JSON.stringify(localStorage).includes(t),tag));
  });
  if(!A)return;
  await check('P78 50/53 export excludes group, members and progress, matching SHA256',async()=>{
   const [download]=await Promise.all([A.p.waitForEvent('download'),click(A.box,'Scarica piano anonimo')]);
   const chunks=[];for await(const part of await download.createReadStream())chunks.push(part);
   const data=Buffer.concat(chunks);await download.delete();
   const {sha256,...payload}=JSON.parse(data.toString());
   assert.deepEqual(payload,{format:'BEWAY366-study-1',catalog:'VOLUMES_70_CATALOG_v3',steps:[{volume:70,role:'Sintesi'}]});
   assert.equal(sha256,createHash('sha256').update(JSON.stringify(payload)).digest('hex'));
   file=data;
  });
  if(!file)return;
  await check('P78 50/53 invalid import rejected, B independently approves anonymous copy',async()=>{
   B=await session(b);
   const {box}=B;
   assert.equal(await box.locator('article').count(),0);
   const upload=buffer=>box.locator('input[type=file]').setInputFiles({name:'letture.json',mimeType:'application/json',buffer});
   await upload(Buffer.from(file.toString().replace('"volume":70','"volume":69')));
   await box.getByRole('alert').filter({hasText:'alterato'}).waitFor();
   assert.equal(await box.locator('article').count(),0);
   await upload(file);await box.getByText('Anteprima · integrità verificata').waitFor();
   assert.equal(await box.locator('article').count(),0);
   await click(box,'Salva come nuovo percorso');await box.getByText('Completate da me · 0 su 1').waitFor();
   await box.locator('article').filter({hasText:'V70'}).waitFor();
   assert.ok(!(await box.textContent()).includes(tag));assert.ok(!sent);
   await A.box.getByText('Completate da me · 1 su 1').waitFor();
  });
 }finally{await Promise.all(contexts.map(ctx=>ctx.close()))}
}
