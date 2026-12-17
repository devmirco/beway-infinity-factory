// Finalize only after server evidence. Read the resulting state again before showing the next step.
const api='/366/api/v1';
const keys=new Map();
async function request(path,signal,options={}){
 const r=await fetch(api+path,{credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),...options});
 const body=await r.json();
 if(!r.ok||body?.ok!==true)throw Error(r.status===409?'missing':'unavailable');
 return body;
}
function missing(d){
 return [d.media_integrity_status!=='verificato'&&'verifica del materiale',d.media_satisfied!==true&&'fruizione del materiale',d.challenge_satisfied!==true&&'sfida',d.action_satisfied!==true&&'azione',!['FATTO','NON_FATTO'].includes(d.evening_sign)&&'segno serale'].filter(Boolean)
}
export function attach(host){
 const data=host?.p2Data,day=data?.day,n=Number(data?.arg),id=data?.me?.user?.id;
 if(!id||!day||data.route!=='giorno'||day.day_number!==n||!Number.isInteger(n)||n<1||n>366||day.status==='locked'||host.querySelector('.bw54'))return;
 const box=document.createElement('section');box.className='bw54';
 box.innerHTML='<h3>Conferma della tappa</h3><p role="status"></p><button type="button">Conferma sul server</button> <a href="#sentiero">Rivedi percorso</a>';
 const status=box.querySelector('p'),btn=box.querySelector('button');
 host.querySelector('.p2-card')?.append(box);
 const ctrl=new AbortController(),signal=ctrl.signal;
 const stop=()=>ctrl.abort();
 function render(d){
  const done=d.server_confirmed===true&&d.status==='completed',waiting=missing(d);
  status.textContent=done?'Tappa confermata dal server.':waiting.length?'Da verificare prima della conferma · '+waiting.join(', ')+'.':'Requisiti registrati. Puoi chiedere la conferma.';
  btn.hidden=done;btn.disabled=!!waiting.length||!['available','in_progress'].includes(d.status);
 }
 render(day);
 btn.onclick=async()=>{
  if(btn.disabled||btn.hidden)return;
  btn.disabled=true;status.textContent='Verifico la sessione e le attività…';
  window.addEventListener('hashchange',stop,{once:true});
  const path='/journey/days/'+n,k=JSON.stringify([id,n]);
  try{
   const me=await request('/me',signal);
   if(me.user?.id!==id||!me.csrf_token||me.csrf_token!==data.csrf)throw Error('session');
   const fresh=await request(path,signal);
   if(!box.isConnected||host.p2Data!==data||fresh.day_number!==n)return;
   if(missing(fresh).length||!['available','in_progress'].includes(fresh.status)){render(fresh);return}
   if(!keys.has(k))keys.set(k,crypto.randomUUID());
   const receipt=await request(path+'/complete',signal,{method:'POST',headers:{'X-CSRF-Token':me.csrf_token,'Idempotency-Key':keys.get(k)}});
   if(!receipt.server_verified||receipt.server_verified!==true||receipt.day_number!==n||typeof receipt.receipt_id!=='string'||!receipt.receipt_id.startsWith('rcp_'))throw Error();
   const [after,journey,check]=await Promise.all([request(path,signal),request('/journey',signal),request('/me',signal)]);
   if(check.user?.id!==id||check.csrf_token!==me.csrf_token)throw Error('session');
   if(after.day_number!==n||after.status!=='completed'||after.server_confirmed!==true)throw Error();
   keys.delete(k);render(after);
   if(n<366&&receipt.next_day_unlocked===true&&journey.days?.some(x=>x.day_number===n+1&&['available','in_progress','completed'].includes(x.status))){
    const link=box.querySelector('a');link.href='#giorno/'+(n+1);link.textContent='Vai alla tappa '+(n+1)
   }
  }catch(e){
   if(e.message==='missing')keys.delete(k);
   status.textContent=e.message==='session'?'Sessione cambiata. Riapri la tappa.':e.message==='missing'?'Il server richiede altre attività. Aggiorna la tappa.':'Conferma non verificata. Riprova per rileggere il risultato.';
   btn.disabled=e.message==='session';btn.textContent='Riprova';
  }finally{window.removeEventListener('hashchange',stop)}
 };
}
const app=document.getElementById('app');
if(app){
 const sync=()=>attach(document.getElementById('beway-native-server-p2'));
 new MutationObserver(sync).observe(app,{childList:true,subtree:true});sync()
}
