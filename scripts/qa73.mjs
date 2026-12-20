import {randomUUID} from 'node:crypto';

// Device-only UI. Independent Chromium contexts, no network stubs, no writes to account data.
export async function run({a,b,check,json,open,root,api,assert,browser}){
  const first=await browser.newContext({viewport:{width:375,height:812},locale:'it-IT',serviceWorkers:'block'});
  const other=await browser.newContext({viewport:{width:1024,height:810},locale:'it-IT',serviceWorkers:'block'});
  try{
    const p=await first.newPage(),q=await other.newPage();
    const secret=randomUUID(),note='QA73 '+randomUUID(),step='QA73 '+randomUUID();
    let leaked=false,mutations=0;
    for(const ctx of [first,other]){
      ctx.setDefaultTimeout(5800);
      ctx.on('request',r=>{
        const wire=r.url()+' '+(r.postData()||'');
        if(r.url().includes("/api/") && !["GET","OPTIONS","HEAD"].includes(r.method()))mutations++;
        if([secret,note,step].some(s=>wire.includes(s.split(' ').pop())))leaked=true;
      });
    }
    const unlock=async(page,create=false)=>{
      const form=page.locator('#bw17[open] .bw-lock');
      await form.locator('[name=secret]').fill(secret);
      if(create)await form.locator('[name=repeat]').fill(secret);
      await form.locator('[type=submit]').click();
    };
    const click=(area,name)=>area.getByRole('button',{name,exact:true}).click();
    const select=(page,slug)=>page.locator('#bw17 .bw-switch').selectOption(slug);
    const lib=p.locator('#bw17 .bw24'),ex=p.locator('#bw17 .bw51');
    const pristine=async page=>page.evaluate(async()=>JSON.stringify((await import('./data/VOLUMES_70_CATALOG_v3.mjs')).default.volumes));
    await check('P73 18 real catalog, private note, bookmark and favorite survive lock and reload',async()=>{
      await open(p,'volumi');await unlock(p,true);
      await lib.locator('input[type=search]').fill('70');
      await lib.locator('[data-id=V70]').click();
      await click(lib,'Aggiungi ai preferiti');
      await lib.getByText('Preferiti aggiornati.').waitFor();
      await lib.locator('button[aria-label^="Metti segnalibro"]').first().click();
      await lib.getByText('Segnalibri aggiornati.').waitFor();
      await lib.locator('textarea').fill(note);await click(lib,'Salva nota');
      await lib.getByText('Nota salvata sul dispositivo.').waitFor();
      await p.reload({waitUntil:'domcontentloaded'});await unlock(p);
      for(const filter of ['saved','notes','marked']){
        await lib.locator('[name=set]').selectOption(filter);
        assert.equal(await lib.locator('.result24').count(),1);
        assert.equal(await lib.locator('.result24').getAttribute('data-id'),'V70');
      }
      await lib.locator('.result24').click();
      assert.equal(await lib.locator('textarea').inputValue(),note);
      assert.equal(await lib.locator('article').count(),1);
      assert.equal(await lib.locator('button[aria-label^="Togli segnalibro"]').count(),1);
    });
    await check('P73 18 isolated browsers, same passphrase, no cleartext or shared notes',async()=>{
      await open(q,'volumi');await unlock(q,true);
      const lib2=q.locator('#bw17 .bw24');
      for(const filter of ['saved','notes','marked']){
        await lib2.locator('[name=set]').selectOption(filter);
        assert.equal(await lib2.locator('.result24').count(),0);
      }
      for(const page of [p,q]){
        const data=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
        assert.ok(data.includes('beway-local-1')&&!data.includes(note)&&!data.includes(secret));
      }
      assert.equal(await lib.locator('textarea').inputValue(),note);assert.equal(leaked,false);
      assert.equal(mutations,0);
    });
    await check('P73 60 generated exercises explicitly identified, catalog unchanged and no XP claim',async()=>{
      await select(p,'esercizi');
      await ex.getByText(/Esercizi personali generati dal catalogo dei 70 volumi.*Nessun voto ufficiale o XP/).waitFor();
      const original=await pristine(p);
      assert.equal(JSON.parse(original).length,70);
      await ex.locator('select').first().selectOption('7');
      await click(ex,'Inizia · 5 abbinamenti');
      const pairs=new Map(JSON.parse(original).map(v=>[v.title,v.subtitle]));
      for(let i=0;i<5;i++){
        const question=await ex.locator('h4').textContent(),right=pairs.get(question);
        const options=(await ex.locator('button').allTextContents()).slice(0,3);
        assert.ok(right&&options.includes(right));
        await click(ex,i===0?options.find(v=>v!==right):right);
        await ex.locator('h3').filter({hasText:i===0?'Da ripetere':'Abbinamento corretto'}).waitFor();
        await ex.getByText(right,{exact:true}).waitFor();
        await click(ex,i===4?'Vedi risultato':'Prossimo abbinamento');
      }
      await ex.getByText('4 su 5 corretti in questa sessione.').waitFor();
      assert.equal(await pristine(p),original);
    });
    await check('P73 29 saved feedback, reload, reverse retry and history',async()=>{
      await p.reload({waitUntil:'domcontentloaded'});await unlock(p);await select(p,'esercizi');
      await ex.locator('select').first().selectOption('7');
      await ex.getByText(/4 su 10 corretti.*1 da ripetere/).waitFor();
      await ex.locator('select').last().selectOption('1');await click(ex,'Ripeti gli errori');
      const sub=await ex.locator('h4').textContent();
      const v=JSON.parse(await pristine(p)).find(v=>v.subtitle===sub);assert.ok(v);
      await click(ex,v.title);await ex.getByText('Tentativo 2 salvato.').waitFor();
      await click(ex,'Vedi risultato');await click(ex,'Torna agli esercizi');
      await ex.getByText(/5 su 10 corretti.*0 da ripetere/).waitFor();
      await ex.locator('summary').click();await ex.getByText(/Tentativo 2/).waitFor();
    });
    await check('P73 29/60 separate exercise history on second device, no API progress mutation',async()=>{
      await select(q,'esercizi');
      await q.locator('.bw51').getByText(/0 su 70 corretti.*0 da ripetere/).waitFor();
      assert.equal(await q.locator('.bw51 summary').count(),0);
      assert.equal(await pristine(p),await pristine(q));
      assert.equal(await ex.locator('summary').textContent(),'Tentativi recenti · 6');
      assert.equal(leaked,false);
      assert.equal(mutations,0);
    });
    await check('P73 26 temporary 1% microaction validation, toggle, remove, reload privacy',async()=>{
      await open(p,'passi');
      const area=p.locator('#bw17 .bw11'),inputs=area.locator('form input[type=text]');
      await inputs.first().fill('  ');await inputs.last().fill('oggi');
      await click(area,'Aggiungi');await area.getByText('Scrivi sia il gesto sia il momento.').waitFor();
      const add=async()=>{
        await inputs.first().fill(step);await inputs.last().fill('oggi');
        await click(area,'Aggiungi');await area.locator('li').filter({hasText:step}).waitFor();
      };
      await add();await area.locator('li input').check();await area.getByText(/1 su 1/).waitFor();
      await area.locator('li button').click();assert.equal(await area.locator('li').count(),0);
      await add();await p.reload({waitUntil:'domcontentloaded'});await area.waitFor();
      assert.equal(await area.locator('li').count(),0);
      assert.ok(!await p.evaluate(s=>JSON.stringify([localStorage,sessionStorage]).includes(s),step));
      assert.equal(leaked,false);
      assert.equal(mutations,0);
    });
  }finally{await Promise.all([first.close(),other.close()])}
}
