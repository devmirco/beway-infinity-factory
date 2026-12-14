import {mkdirSync,writeFileSync} from 'node:fs';
const base='https://beway366-pwa-mobius200.crabbyeco.workers.dev';
const cases=[['health',base+'/__health'],['pwa',base+'/366/'],['manifest',base+'/366/manifest.webmanifest']];
const report={checked_at:new Date().toISOString(),checks:[],status:'PASS',backend_staging:'NOT_VERIFIED'};
for(const [name,url] of cases){
 try{
  const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(25000)});
  let valid=res.status===200;
  if(valid&&name==='health'){const data=await res.json();valid=data.ok===true&&String(data.version).includes('0.21');}
  else if(valid&&name==='pwa'){const html=await res.text();valid=html.includes('BEWAY')&&/<html/i.test(html);}
  else if(valid&&name==='manifest'){const m=await res.json();valid=!!m.name&&new URL(m.scope||'./',url).pathname==='/366/';}
  report.checks.push({name,status_code:res.status,status:valid?'PASS':'FAIL'});
  if(!valid)report.status='FAIL';
 }catch(e){report.status='FAIL';report.checks.push({name,status:'FAIL',error:String(e)});}
}
mkdirSync('reports',{recursive:true});writeFileSync('reports/live-health.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
if(report.status!=='PASS')process.exitCode=1;
