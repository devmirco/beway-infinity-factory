import { readFileSync,mkdirSync,writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const lock=JSON.parse(readFileSync(new URL('../protection/PROTECTED_LIVE_3D.json',import.meta.url)));
const base=lock.published_url;
const report={checked_at:new Date().toISOString(),base,checks:[],status:'PASS'};
for(const [path,want] of Object.entries(lock.published_sha256)){
 try{
  const res=await fetch(base+path,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const bytes=Buffer.from(await res.arrayBuffer());
  const actual=createHash('sha256').update(bytes).digest('hex');
  const ok=actual===want;
  report.checks.push({path,expected_sha256:want,actual_sha256:actual,bytes:bytes.length,status:ok?'PASS':'FAIL'});
  if(!ok)report.status='FAIL';
 }catch(e){report.checks.push({path,status:'FAIL',error:String(e)});report.status='FAIL';}
}
mkdirSync('reports',{recursive:true});writeFileSync('reports/live-3d-integrity.json',JSON.stringify(report,null,2)+'\n');
console.log(report.checks.filter(x=>x.status==='PASS').length+'/'+report.checks.length+' 3D assets verified: '+report.status);
if(report.status!=='PASS')process.exitCode=1;
