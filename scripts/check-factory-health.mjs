import {mkdirSync,writeFileSync} from 'node:fs';
const url='https://beway-infinity-factory-oneplay.crabbyeco.workers.dev/api/status';
const now=Date.now();
const report={checked_at:new Date(now).toISOString(),url,status:'FAIL',known_backend_block:'BACKEND_STAGING_NOT_CONFIGURED',checks:[],reason:[]};
try{
 const res=await fetch(url,{headers:{Accept:'application/json','Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});
 if(res.status!==200)throw Error('Factory status HTTP '+res.status);
 const data=await res.json();
 const log=Array.isArray(data.logs)?data.logs:[];
 const latest=log.slice(0,Number(String(data.latest?.summary||'').match(/\/([0-9]+) controlli/)?.[1]||11));
 report.latest=data.latest||null;
 const fresh=new Date(log[0]?.ts||'').getTime();
 const ageMinutes=(now-fresh)/60000;
 report.checked_latest_age_minutes=Number.isFinite(ageMinutes)?Math.round(ageMinutes*10)/10:null;
 if(!Number.isFinite(ageMinutes)||ageMinutes<0||ageMinutes>45)report.reason.push('Cron freshness failed: last event is stale or missing');
 const expected=['PWA stage:','PWA manifest:','Production reachability:'];
 if(latest.length>=12)expected.push('Backend health:');
 if(latest.length>=13)expected.push('Backend journey:');
 for(const key of expected)if(!latest.some(x=>x.kind==='PASS'&&String(x.message).startsWith(key)))report.reason.push('Missing PASS '+key);
 const locks=latest.filter(x=>String(x.message).startsWith('3D lock:'));
 if(locks.length!==7||locks.some(x=>x.kind!=='PASS'||!String(x.message).includes('SHA256 CORRISPONDE')))
  report.reason.push('Published 3D model mismatch or incomplete SHA-256 checks');
 const blocked=latest.filter(x=>x.kind==='BLOCK');
 if(blocked.length!==1||!(/^(Backend journey:|Backend P1 media unlock:)/.test(String(blocked[0]?.message)))||
    !(/backend staging reale non collegato|Journey non implementato|media pending_hash/.test(String(blocked[0]?.message))))
  report.reason.push('Unexpected blocking result; inspect Factory logs');
 const summaryMatch=String(data.latest?.summary||'').match(/^(\d+)\/(\d+) controlli PASS; (\d+) BLOCK/);
 if(!summaryMatch||Number(summaryMatch[1])!==Number(summaryMatch[2])-1||Number(summaryMatch[3])!==1||Number(summaryMatch[2])!==latest.length)report.reason.push('Unexpected Factory check summary');
 report.status=report.reason.length?'FAIL':'MONITOR_OK_WITH_KNOWN_BACKEND_BLOCK';
 report.checks.push({source:'Cloudflare D1 factory',latest_record:data.latest?.id||null,age_minutes:report.checked_latest_age_minutes,checks:latest.length,sha256_3d_pass:locks.filter(x=>x.kind==='PASS').length});
}catch(e){report.reason.push(String(e));report.status='FAIL';}
mkdirSync('reports',{recursive:true});writeFileSync('reports/factory-health.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
if(report.status==='FAIL')process.exitCode=1;
