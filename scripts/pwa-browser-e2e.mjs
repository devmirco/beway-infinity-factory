import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const url = 'https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/#percorso';
const report = {checked_at:new Date().toISOString(),target:url,scope:'public PWA smoke, not backend E2E',checks:[],status:'PASS'};
function record(label,ok,details={}){
 report.checks.push({label,status:ok?'PASS':'FAIL',...details});
 if(!ok)report.status='FAIL';
}
const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
try {
 for(const [name,opts] of [
  ['mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],
  ['desktop',{viewport:{width:1366,height:768},isMobile:false,hasTouch:false}]
 ]){
  const page=await browser.newPage({...opts,locale:'it-IT',reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',err=>errors.push(String(err?.message||err).slice(0,240)));
  try {
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   record(name+' document HTTP 200',response?.status()===200,{status_code:response?.status()??null});
   await page.waitForSelector('#rainbow-path .bw3d, #rainbow-path .bw-soft',{timeout:35000});
   const renderer=await page.evaluate(()=>document.querySelector('#rainbow-path .bw3d')?'webgl':'software-fallback');
   const title=page.locator('#rainbow-path .bw3d-heading, #rainbow-path .bw-soft > h2').first();
   record(name+' compact rainbow BEWAY366 title',(await title.textContent())?.trim()==='BEWAY366',{renderer});
   const style=await title.evaluate(el=>({bg:getComputedStyle(el).backgroundImage,color:getComputedStyle(el).color}));
   record(name+' rainbow gradient heading',style.bg.includes('linear-gradient'),{style});
   const subtitle=page.getByText('IL PERCORSO IMMERSIVO COMPLETO',{exact:true});
   record(name+' immersive subtitle',await subtitle.count()>0);
   const summary=page.getByText('Esplora tutte le 366 tappe senza usare il 3D',{exact:true});
   record(name+' accessible selector label',await summary.count()>0);
   const text=page.getByText('Ogni tappa è selezionabile con tastiera, mouse o touch.',{exact:true});
   record(name+' short accessible instructions',await text.count()>0);
   const days=page.locator('.bw3d-accessible-days button, .bw-soft-days button');
   const dayCount=await days.count();
   record(name+' exactly 366 accessible day controls',dayCount===366,{dayCount});
   const canvasCount=await page.locator('#rainbow-path canvas').count();
   record(name+' interactive 3D canvas present',canvasCount>=1,{canvasCount,renderer});
   const navNames=await page.locator('nav .nav-link span').allTextContents();
   record(name+' mobile-first navigation stable',['OGGI','PERCORSO','DIARIO','BRANCO','PROFILO'].every(n=>navNames.includes(n)),{navNames});
   if(dayCount===366){
    const first=await days.first().getAttribute('aria-label');
    const last=await days.last().getAttribute('aria-label');
    record(name+' day 001 and 366 labels present',/Giorno\s+1\b/i.test(first||'')&&/Giorno\s+366\b/i.test(last||''),{first,last});
   }
   record(name+' no uncaught page errors',errors.length===0,{errors});
  }catch(e){record(name+' browser journey',false,{error:String(e).slice(0,600),errors});}
  finally{await page.close();}
 }
}finally{await browser.close();}
mkdirSync('reports',{recursive:true});
writeFileSync('reports/pwa-browser-e2e.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,failed:report.checks.filter(x=>x.status==='FAIL')},null,2));
if(report.status!=='PASS')process.exitCode=1;
