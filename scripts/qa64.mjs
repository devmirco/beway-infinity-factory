// Run only after P62 evidence and rejected completion, before either QA account signs out.
// Read only. No replacements for originals, entitlement grants or fabricated receipts.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

export async function run({a,b,check,json,open,root,api,assert}){
 const journey=p=>json(p,'journey');
 const gate=(label,fn)=>check('P64 '+label,fn);
 await gate('08/10 366 unique rows, consistent 7x10 volume mapping A/B',async()=>{
   const first=await journey(a.p),second=await journey(b.p);
   function mapping({days}){
     assert.equal(days.length,366);
     const books=new Map(),branches=new Map();
     const mapped=[...days].sort((x,y)=>x.day_number-y.day_number).map((day,index)=>{
       const {day_number:n,branch_id:r,volume_id:v,volume_title:title}=day;
       assert.equal(n,index+1);
       assert.ok(Number.isInteger(r)&&r>=1&&r<=7);
       assert.ok(Number.isInteger(v)&&v>=1&&v<=70);
       assert.ok(typeof title==='string'&&title.trim());
       if(books.has(v))assert.deepEqual(books.get(v),[r,title]);
       books.set(v,[r,title]);
       if(!branches.has(r))branches.set(r,new Set());
       branches.get(r).add(v);
       assert.equal(day.is_extra_day,n===366);
       return [n,r,v,title,day.title];
     });
     assert.equal(books.size,70);assert.equal(branches.size,7);
     for(const ids of branches.values())assert.equal(ids.size,10);
     return mapped;
   }
   assert.deepEqual(mapping(first),mapping(second));
 });
 await gate('09 extra day 2028-01-01 stays locked after calendar navigation',async()=>{
   const p=b.p;
   await open(p,'tappe');
   await p.locator('.bw21 select[name=month]').selectOption('2028-01');
   const links=p.locator('.bw21 li a');
   assert.equal(await links.count(),1);
   assert.equal(await links.getAttribute('href'),'#giorno/366');
   assert.equal(await links.locator('time').getAttribute('datetime'),'2028-01-01');
   assert.match(await links.innerText(),/IL MARE/i);
   await links.click();await p.waitForURL(/#giorno\/366$/);
   const j=await journey(p),extra=j.days.filter(d=>d.is_extra_day);
   assert.equal(extra.length,1);const [d]=extra;
   assert.equal(d.title,'IL MARE');assert.equal(d.day_number,366);
   assert.equal(d.status,'locked');assert.equal(d.server_confirmed,false);
   assert.ok(!d.stream_url);assert.equal(j.state.unlocked_max_day,1);
 });
 await gate('28/41 day one challenge, action and evening sign isolated A/B',async()=>{
   const detail=p=>json(p,'journey/days/1');
   const x=await detail(a.p),y=await detail(b.p);
   for(const d of [x,y]){assert.equal(d.day_number,1);assert.equal(d.server_confirmed,false)}
   assert.equal(x.challenge_satisfied,true);assert.equal(x.action_satisfied,true);
   assert.equal(x.evening_sign,'NON_FATTO');
   assert.equal(y.challenge_satisfied,false);assert.equal(y.action_satisfied,false);
   assert.ok(!['FATTO','NON_FATTO'].includes(y.evening_sign));
 });
 await gate('38/45 XP and progress in browser match server after refused completion',async()=>{
   const p=a.p;
   await p.goto(root+'#sentiero',{waitUntil:'domcontentloaded'});
   const metrics=p.locator('#beway-p7-sentiero .p7-metric strong');
   await metrics.first().waitFor({state:'visible'});
   const {state,days}=await journey(p);
   assert.equal(state.official_xp,0);assert.equal(state.completed_days_count,0);
   assert.equal(state.unlocked_max_day,1);
   assert.equal(days.filter(d=>d.server_confirmed).length,state.completed_days_count);
   assert.equal(days.filter(d=>d.status==='locked').length,365);
   assert.deepEqual(await metrics.allTextContents(),['0 / 366','001','0']);
   assert.equal(await p.locator('#beway-p7-sentiero .p7-overall-track').getAttribute('aria-valuenow'),'0');
 });
 await gate('76 media state matches journey and no unsigned streams are served',async()=>{
   const p=b.p,{days}=await journey(p);
   assert.equal(days.length,366);
   for(const d of days){
     assert.ok(!d.stream_url);
     assert.ok(!['verified','verificato'].includes(d.media_integrity_status));
   }
   await open(p,'media');
   await p.locator('#bw17[open]').filter({hasText:'0 tappe con integrità verificata su 366. 0 con descrittore multimediale completo e diritti approvati.'}).waitFor();
   assert.equal(await p.locator('#bw17 audio, #bw17 video, #bw17 [src]').count(),0);
 });
 await gate('76 seven protected 3D assets match pinned original SHA-256 bytes on staging',async()=>{
   const {published_sha256:hashes}=JSON.parse(await readFile(new URL('../protection/PROTECTED_LIVE_3D.json',import.meta.url),'utf8'));
   assert.equal(Object.keys(hashes).length,7);
   for(const [path,digest] of Object.entries(hashes)){
     const url=new URL(path,root);assert.ok(url.href.startsWith(root));
     const r=await b.p.request.get(url.href,{maxRedirects:0});
     assert.equal(r.status(),200);
     assert.equal(createHash('sha256').update(await r.body()).digest('hex'),digest,path);
   }
 });
}
