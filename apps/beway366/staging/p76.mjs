import {dateForDay,assertCalendar366} from './p9-journey-calendar-check.mjs';

const weekNames=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
const branchNames=['SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const weekday=n=>(new Date(dateForDay(n)).getUTCDay()+6)%7;
const date=n=>new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10).split('-').reverse().join('/');
const requireValid=ok=>{if(!ok)throw Error('invalid')};
function add(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function snapshot({days:raw,state}){
 assertCalendar366(raw);
 const days=[...raw].sort((a,b)=>a.day_number-b.day_number);
 const volumes=new Map(),branches=new Map();
 const done=state.completed_days_count,xp=state.official_xp,n=state.unlocked_max_day;
 requireValid(Number.isSafeInteger(xp)&&xp>=0&&Number.isInteger(done)&&done>=0&&done<=366&&n===Math.min(done+1,366));
 for(const [index,d] of days.entries()){
  requireValid(['locked','available','in_progress','completed'].includes(d.status));
  requireValid(d.server_confirmed===(index<done)&&(d.status==='completed')===d.server_confirmed&&(d.status==='locked')===(index>=n));
  requireValid(typeof d.title==='string'&&d.title.trim()&&typeof d.volume_title==='string'&&d.volume_title.trim());
  const v=d.volume_id,b=d.branch_id;
  if(!volumes.has(v))volumes.set(v,{title:d.volume_title,branch:b,days:[]});
  const group=volumes.get(v);requireValid(group.title===d.volume_title&&group.branch===b);
  group.days.push(d);
  if(!branches.has(b))branches.set(b,[]);
  branches.get(b).push(d);
 }
 const complete=list=>list.every(d=>d.server_confirmed);
 const books=[...volumes.entries()].filter(([,v])=>complete(v.days)).map(([id])=>id);
 const limbs=[...branches.entries()].filter(([,v])=>complete(v)).map(([id])=>branchNames[id-1]);
 return {days,done,xp,n,books,limbs,volume:volumes.get(days[n-1].volume_id)}
}
function exportText({done,xp,n,books,limbs}){
 return [
  'BEWAY 366 · Riepilogo personale',
  'Dati verificati sul server durante il download.',
  'Tappe confermate · '+done+' / 366',
  'XP ufficiali · '+xp,
  'Volumi completati · '+books.length+' / 70',
  'Rami completati · '+limbs.length+' / 7',
  ...(books.length?['Numeri dei volumi completati · '+books.join(', ')]:[]),
  ...(limbs.length?['Rami completati · '+limbs.join(', ')]:[]),
  done===366?'Percorso completato.':'Riprendi dalla tappa '+n+' del '+date(n)+'.',
  'Questo riepilogo personale non ha valore di certificazione.',
  'BEWAY · dal 2003 · Il passo che salti'
 ].join('\n')
}
function weekly(parent,{days,n}){
 const label=add(parent,'label',''),toggle=add(label,'input','');
 toggle.type='checkbox';toggle.autocomplete='off';
 label.append('Mostra le proposte settimanali in questa vista');
 const view=add(parent,'div','');view.dataset.week='';
 let monday=n-weekday(n);
 function render(){
  view.replaceChildren();if(!toggle.checked)return;
  add(view,'h4','Dal '+date(monday)+' al '+date(monday+6));
  add(view,'small','Segui il tuo ritmo. Puoi rivedere le tappe confermate o riprendere da quella aperta.');
  const list=add(view,'ol','');
  for(let i=0;i<7;i++){
   const k=monday+i,d=days[k-1],row=add(list,'li','');
   add(row,'strong',weekNames[i]+' · '+date(k));
   if(!d){add(row,'small','Fuori dal calendario del percorso');continue}
   row.dataset.day=String(k);
   if(d.status==='locked')add(row,'small','Tappa '+k+' ancora chiusa');
   else add(row,'a',(d.server_confirmed?'Rivedi · ':'Prosegui · ')+d.title).href='#giorno/'+k;
  }
  for(const [delta,text] of [[-7,'Settimana precedente'],[7,'Settimana successiva']]){
   const btn=add(view,'button',text);btn.type='button';
   btn.disabled=delta<0?monday<=1:monday+7>366;
   btn.onclick=()=>{monday+=delta;render();view.querySelector('h4').tabIndex=-1;view.querySelector('h4').focus()}
  }
 }
 toggle.onchange=render;
}
function draw(body,report){
 const {done,xp,n,books,limbs,volume}=report;
 const card=add(body,'article','');
 add(card,'small','PERCORSO PERSONALE');
 add(card,'h3',done===366?'Percorso completato':'La tua prossima tappa');
 if(done<366)add(card,'a','Riprendi · '+report.days[n-1].title).href='#giorno/'+n;
 add(card,'p',done===366?'Hai confermato tutte le tappe.':'Anche dopo una pausa puoi riprendere da qui.');
 for(const [id,title,value,max] of [['days','Tappe',done,366],['books','Volumi',books.length,70],['branches','Rami',limbs.length,7]]){
  add(card,'div',title+(id==='days'?' completate':' completati')+' · '+value+' su '+max);
  const bar=add(card,'progress','');bar.max=max;bar.value=value;bar.dataset.metric=id;bar.setAttribute('aria-label',title);
 }
 add(card,'p','XP ufficiali · '+xp).dataset.xp=String(xp);
 if(done<366){
  const remaining=volume.days.filter(d=>!d.server_confirmed).length;
  add(card,'strong',volume.title);
  add(card,'div',remaining===1?'Manca una tappa per concludere il volume.':'Mancano '+remaining+' tappe per concludere il volume.');
 }
 if(books.length||limbs.length){
  const details=add(card,'details','');add(details,'summary','Traguardi confermati');
  for(const id of books)add(details,'p','Volume '+id+' · '+report.days.find(d=>d.volume_id===id).volume_title);
  for(const name of limbs)add(details,'p','Ramo '+name);
 }
 weekly(body,report);
}
export function mount(root){
 const host=add(root,'section','');host.className='bw76';
 host.innerHTML=`<style>
 .bw76{color:#fff8e6;font:1rem/1.5 system-ui;overflow-wrap:anywhere}
 .bw76 article{background:linear-gradient(125deg,#282132,#111315);border:1px solid #9a8756;border-radius:1rem;padding:1rem}
 .bw76 :is(h3,strong){display:block;color:#ffdf88;margin:.4rem 0}
 .bw76 progress{width:100%;accent-color:#00e676}
 .bw76 :is(label,summary,button,a){min-height:44px;cursor:pointer;box-sizing:border-box}
 .bw76 :is(label,button,a){display:flex;align-items:center;gap:.65rem;margin:.5rem 0}
 .bw76 a{color:#95fbe3}
 .bw76 input{flex:none;width:1.4rem;height:1.4rem}
 .bw76 button{max-width:100%;font:inherit;background:#ffe19a;color:#16130c;border-radius:.75rem;border:0;padding:.6rem 1rem}
 .bw76 button:disabled{opacity:.55}
 .bw76 ol{list-style:none;padding:0}
 .bw76 li{border-top:1px solid #877755;padding:.4rem 0}
 .bw76 :focus-visible{outline:3px solid #92fddd;outline-offset:3px}
 .bw76 [hidden]{display:none}
 </style><p role="status"></p><a hidden href="#accesso">Accedi al tuo percorso</a><button type="button">Aggiorna</button><div></div><footer hidden><p>Il file contiene solo i progressi personali. Conservalo in un luogo privato.</p><button type="button">Scarica riepilogo personale</button></footer>`;
 const [notice,login,refresh,body,footer,save]=host.querySelectorAll('p[role],a,button,div,footer');
 let active,session;
 async function load(download=false){
  active?.abort();active=new AbortController();
  const {signal}=active;
  body.replaceChildren();login.hidden=footer.hidden=true;refresh.disabled=true;notice.textContent='Verifico i progressi…';
  async function get(path){
   const r=await fetch('/366/api/v1/'+path,{headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});
   if(!r.ok)throw Error(String(r.status));
   const obj=await r.json();requireValid(obj?.ok===true);return obj;
  }
  try{
   const me=await get('me');requireValid(me.user?.id&&me.csrf_token);
   if(download)requireValid(me.user.id===session?.id&&me.csrf_token===session.token);
   const report=snapshot(await get('journey')),fresh=await get('me');
   requireValid(fresh.user?.id===me.user.id&&me.csrf_token===fresh.csrf_token);
   if(signal.aborted||!host.isConnected)return;
   session={id:me.user.id,token:me.csrf_token};
   draw(body,report);footer.hidden=false;notice.textContent='Progressi aggiornati dal server.';
   if(download){
    const href=URL.createObjectURL(new Blob([exportText(report)],{type:'text/plain;charset=utf-8'}));
    const a=add(host,'a','');a.href=href;a.download='BEWAY366-riepilogo.txt';
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(href),1500)}
    notice.textContent='Download richiesto.';save.focus();
   }
  }catch(e){
   if(signal.aborted)return;
   body.replaceChildren();session=null;footer.hidden=true;login.hidden=e.message!=='401';
   notice.textContent=login.hidden?'Dati non confermati. Aggiorna il percorso.':'Accedi per consultare i tuoi progressi.';
  }finally{if(!signal.aborted)refresh.disabled=false}
 }
 refresh.onclick=()=>load();save.onclick=()=>load(true);
 const clear=()=>{active?.abort();session=null;body.replaceChildren();footer.hidden=true;notice.textContent=''};
 const visibility=()=>document.hidden?clear():load();
 document.addEventListener('visibilitychange',visibility);load();
 return ()=>{clear();document.removeEventListener('visibilitychange',visibility);host.remove()}
}
