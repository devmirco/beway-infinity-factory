import {createHash} from 'node:crypto';

// Playwright Chromium, clean session. No injected graphics, consent, data or server responses.
export async function run({a,b,check,json,open,root,api,assert,browser}){
  const ctx=await browser.newContext({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce',locale:'it-IT',serviceWorkers:'block'});
  const p=await ctx.newPage(),mutations=[];
  const staging=new URL(root).hostname.endsWith('.workers.dev');
  const branches=['senti','agisci','comunica','vedi','ama','costruisci','sii'];
  p.setDefaultTimeout(11000);
  ctx.on('request',r=>{if(r.url().includes('/api/')&&!['OPTIONS','GET','HEAD'].includes(r.method()))mutations.push(r.method())});
  try{
    await check('P80 02 guest orientation, four steps, read-only account, privacy and restart',async()=>{
      await p.goto(root+'#onboarding',{waitUntil:'domcontentloaded'});
      const onboarding=p.locator('#beway-p6-onboarding');
      await onboarding.locator('[role=status]').waitFor();
      await p.locator('#beway-p6-onboarding[data-account-mode]').waitFor();
      assert.equal(await onboarding.getAttribute('data-account-mode'),staging?'guest':'unverified');
      const bar=onboarding.getByRole('progressbar',{name:'Guida iniziale'});
      const next=onboarding.locator('[data-p6-onboard=next]'),prev=onboarding.locator('[data-p6-onboard=prev]');
      assert.ok(await prev.isDisabled());
      for(const [i,text] of [/sette rami e 366 tappe/,/Nulla viene inviato al Branco automaticamente/,/non assegnano XP/,/checkout resta disabilitato/].entries()){
        assert.equal(await bar.getAttribute('aria-valuenow'),String(i+1));
        assert.match(await onboarding.locator('.p6-step p').textContent(),text);
        if(i===2){await prev.tap();assert.equal(await bar.getAttribute('aria-valuenow'),'2');await next.tap()}
        await next.tap();
      }
      assert.equal(await bar.getAttribute('aria-valuenow'),'1');
      assert.equal(await onboarding.locator('a[href="#percorso"]').count(),1);
      await onboarding.locator('a[href="#calendario"]').tap();
      await p.locator('#app[data-route=calendario]').waitFor();
      assert.deepEqual(mutations,[]);
    });
    const tree=p.locator('#main-tree'),canvas=tree.locator('canvas');
    await check('P80 07 original tree integrity and actual WebGL rotation, zoom and reset or accessible fallback',async()=>{
      const res=await p.request.get(root+'modules/tree3d.js',{maxRedirects:0});
      assert.equal(res.status(),200);
      assert.equal(createHash('sha256').update(await res.body()).digest('hex'),'9a999ff29a47ad8195f76fe466c5e2c239a349f5f329e7b00f1292309c4b2b71');
      await p.goto(root+'#albero',{waitUntil:'domcontentloaded'});
      await tree.locator('[data-tree-node=senti]').waitFor({state:'attached'});
      await tree.scrollIntoViewIfNeeded();
      if(await tree.evaluate(el=>el.classList.contains('bt3d-fallback'))){
        assert.equal(await canvas.count(),0);
        await tree.getByText('Tutti i percorsi sono disponibili nella vista essenziale.').waitFor();
        assert.equal(await tree.getByRole('button').count(),9);
        console.log('P80 actual accessible fallback only, no WebGL claim');
        return;
      }
      await canvas.waitFor();
      assert.ok(await canvas.evaluate(el=>{
        const gl=el.getContext('webgl2');
        return gl&&!gl.isContextLost()&&gl.drawingBufferHeight>0&&gl.drawingBufferWidth>0;
      }));
      const anchor=tree.locator('[data-tree-node=senti]');
      await p.waitForFunction(()=>parseFloat(document.querySelector('[data-tree-node=senti]').style.left)>0);
      const x=await anchor.evaluate(el=>parseFloat(el.style.left));
      const moved=()=>p.waitForFunction(n=>Math.abs(parseFloat(document.querySelector('[data-tree-node=senti]').style.left)-n)>.05,x);
      const reset=async()=>{
        await p.locator('[data-action=tree-reset]').tap();
        await p.waitForFunction(n=>Math.abs(parseFloat(document.querySelector('[data-tree-node=senti]').style.left)-n)<.01,x);
      };
      await canvas.press('ArrowLeft');await moved();await reset();
      await p.locator('[data-action=tree-plus]').tap();await moved();await reset();
      console.log('P80 WebGL2 scene rendered and projected branch moved under rotation and zoom, reset verified');
    });
    await check('P80 07/08 nine accessible nodes and seven links match the 366-day catalog',async()=>{
      const local=await p.evaluate(async()=>(await import('./data/JOURNEY_366_PLAN_v3.mjs')).default.days);
      const source=staging?(await json(a.p,'journey')).days:local;
      const books=await p.evaluate(async()=>(await import('./data/VOLUMES_70_CATALOG_v3.mjs')).default.volumes);
      assert.equal(source.length,366);assert.equal(books.length,70);
      assert.equal(new Set(source.map(d=>d.day_number)).size,366);
      for(const key of ['radici','tronco',...branches]){
        const btn=tree.getByRole('button',{name:'Esplora '+key.toUpperCase(),exact:true});
        await btn.press('Enter');
        assert.equal(await btn.getAttribute('aria-pressed'),'true');
        assert.equal(await tree.locator('[aria-pressed=true]').count(),1);
        assert.equal(new URL(p.url()).hash,'#albero/'+key);
        assert.equal((await p.locator('#node-panel h2').first().textContent()).toLowerCase(),key);
        const link=p.locator('#node-panel .node-detail a').first();
        assert.equal(await link.getAttribute('href'),'#biblioteca/'+key);
        if(!branches.includes(key))continue;
        const id=branches.indexOf(key)+1,group=books.filter(v=>v.branch_id===id);
        assert.equal(group.length,10);
        const linked=new Map(source.filter(d=>d.branch_id===id).map(d=>[d.volume_id,d.volume_title]));
        assert.equal(linked.size,10);
        assert.ok(group.every(v=>linked.get(v.volume_id)===v.title));
      }
      await p.locator('#node-panel .node-detail a').first().tap();
      await p.locator('#catalog-search[data-branch-id="7"]').waitFor();
      const cards=p.locator('#catalog-results .volume-card');
      assert.equal(await cards.count(),10);
      assert.deepEqual(await cards.locator('h2').allTextContents(),books.filter(v=>v.branch_id===7).map(v=>v.title));
      assert.equal(await tree.count(),0);assert.deepEqual(mutations,[]);
      console.log('P80 linked volumes source',staging?'authenticated journey':'local editorial plan');
    });
  }finally{await ctx.close()}
}
