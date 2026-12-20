import {assertCalendar366,dateForDay} from './p9-journey-calendar-check.mjs';

const names=['SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const tones=['#FF1744','#FF9100','#FFEA00','#00E676','#2979FF','#651FFF','#D500F9'];
const signs=new Map([['PENDING','Da indicare'],['FATTO','Fatto'],['NON_FATTO','Non fatto']]);
function requireData(ok){if(!ok)throw Error('invalid')}
function add(parent,tag,text){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function summary({days,state}){
 assertCalendar366(days);
 const books=new Map(),groups=names.map(()=>new Map());
 for(const d of days){
  requireData(typeof d.volume_title==='string'&&d.volume_title.trim()&&typeof d.title==='string'&&d.title.trim());
  requireData(['locked','available','in_progress','completed'].includes(d.status)&&d.server_confirmed===(d.status==='completed'));
  if(!books.has(d.volume_id)){
   const v={title:d.volume_title,branch:d.branch_id,days:[]};
   books.set(d.volume_id,v);groups[d.branch_id-1].set(d.volume_id,v)
  }
  const v=books.get(d.volume_id);
  requireData(v.title===d.volume_title&&v.branch===d.branch_id);
  v.days.push(d);
 }
 const n=state.unlocked_max_day,xp=state.official_xp,done=days.filter(d=>d.server_confirmed).length;
 requireData(Number.isSafeInteger(xp)&&xp>=0&&state.completed_days_count===done);
 requireData(Number.isInteger(n)&&n>=1&&n<=366&&days.every(d=>(d.day_number>n)===(d.status==='locked')));
 return {groups,xp,n,done,current:days.find(d=>d.day_number===n)}
}
function draw(body,{groups,xp,n,done,current},day){
 for(const key of ['day_number','branch_id','volume_id','title','status','server_confirmed'])requireData(current[key]===day[key]);
 requireData(signs.has(day.evening_sign)&&[day.action_satisfied,day.challenge_satisfied,day.media_satisfied].every(b=>typeof b==='boolean'));
 const top=add(body,'article','');
 add(top,'small','TAPPE CONFERMATE DAL SERVER');
 add(top,'h3',done+' su 366');
 const bar=add(top,'progress','');bar.max=366;bar.value=done;bar.setAttribute('aria-label','Tappe confermate');
 const xpBox=add(top,'p','XP ufficiali · ');add(xpBox,'strong',String(xp)).dataset.xp='';
 add(top,'small','I punti cambiano solo dopo la conferma del server.');
 const mission=add(body,'article','');
 mission.style.setProperty('--tone',tones[current.branch_id-1]);
 add(mission,'small',names[current.branch_id-1]+' · '+dateForDay(n).split('-').reverse().join('/'));
 add(mission,'h3',current.title);
 const rows=add(mission,'dl','');
 for(const [key,label] of [['challenge_satisfied','Sfida'],['action_satisfied','Azione'],['media_satisfied','Materiale'],['evening_sign','Segno serale']]){
  add(rows,'dt',label);
  const value=key==='evening_sign'?signs.get(day[key]):day[key]?'Registrato':key==='media_satisfied'&&day.media_integrity_status==='pending_hash'?'In attesa di verifica':'Da registrare';
  add(rows,'dd',value).dataset.task=key;
 }
 const link=add(mission,'a',current.server_confirmed?'Rivedi la tappa':'Apri la tappa e registra le attività');
 link.href='#giorno/'+n;
 add(body,'h3','Il percorso per ramo');
 for(const [i,group] of groups.entries()){
  const days=[...group.values()].flatMap(v=>v.days);
  const section=add(body,'details','');section.style.setProperty('--tone',tones[i]);
  add(section,'summary',names[i]+' · '+days.filter(d=>d.server_confirmed).length+' su '+days.length);
  for(const [id,v] of [...group].sort(([x],[y])=>x-y)){
   const row=add(section,'p',id+' · '+v.title);
   add(row,'small',v.days.filter(d=>d.server_confirmed).length+' su '+v.days.length+' tappe confermate');
  }
 }
}
export function mount(root){
 const host=add(root,'section','');host.className='bw69';
 host.innerHTML=`<style>
 .bw69{font:1rem/1.45 system-ui;color:#fff9eb;overflow-wrap:anywhere;min-width:0}
 .bw69 :is(article,details){border:1px solid #645638;border-left:4px solid var(--tone,#d4af37);border-radius:1rem;padding:.8rem;margin:.7rem 0;background:linear-gradient(115deg,#231f28,#111015)}
 .bw69 h3{margin:.5rem 0;color:#ffe296}
 .bw69 progress{accent-color:#00e676;width:100%}
 .bw69 small{display:block;color:#e3ddcf}
 .bw69 dl{display:grid;grid-template-columns:1fr 1.25fr;gap:.45rem}
 .bw69 dd{margin:0;color:#98f5dc;text-align:right}
 .bw69 :is(button,a,summary){box-sizing:border-box;cursor:pointer;min-height:44px;font:inherit;display:flex;align-items:center;padding:.5rem 0}
 .bw69 summary{display:list-item}
 .bw69 a{color:#8df9da}
 .bw69 button{border:0;border-radius:.75rem;color:#191417;background:#ffe296;padding-inline:1rem}
 .bw69 :focus-visible{outline:3px solid #8df9da;outline-offset:2px}
 .bw69 [hidden]{display:none}
 </style><p role="status"></p><a href="#accesso" hidden>Accedi al percorso</a><button type="button">Aggiorna dal server</button><div></div>`;
 const [notice,login,button,body]=host.querySelectorAll('p,a,button,div');
 let active;
 async function refresh(){
  active?.abort();active=new AbortController();
  const {signal}=active;
  body.replaceChildren();login.hidden=true;button.disabled=true;notice.textContent='Verifico il percorso…';
  async function get(path){
   const response=await fetch('/366/api/v1/'+path,{credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});
   if(!response.ok)throw Error(String(response.status));
   const data=await response.json();requireData(data?.ok===true);return data
  }
  try{
   const me=await get('me');requireData(me.user?.id&&me.csrf_token);
   const report=summary(await get('journey'));
   const day=await get('journey/days/'+report.n);
   const fresh=await get('me');
   requireData(fresh.user?.id===me.user.id&&me.csrf_token===fresh.csrf_token);
   if(signal.aborted||!host.isConnected)return;
   draw(body,report,day);notice.textContent='Percorso aggiornato dal server.';
  }catch(e){
   if(signal.aborted)return;
   body.replaceChildren();login.hidden=e.message!=='401';
   notice.textContent=login.hidden?'Dati non confermati. Controlla la connessione e riprova.':'Accedi per consultare le missioni e i progressi.';
  }finally{if(!signal.aborted)button.disabled=false}
 }
 button.onclick=refresh;
 const visibility=()=>{if(document.hidden){active?.abort();body.replaceChildren();notice.textContent='';button.disabled=false}else refresh()};
 document.addEventListener('visibilitychange',visibility);
 refresh();
 return ()=>{active?.abort();document.removeEventListener('visibilitychange',visibility);host.remove()}
}
