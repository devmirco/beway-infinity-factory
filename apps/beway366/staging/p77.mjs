// Gemini v090 sends a deterministic day prompt. No retrieval or citations API.
import {dateForDay} from './p9-journey-calendar-check.mjs';
const modes={bussola:'Bussola',god:'GOD'};
function source(answer,journey,mode){
 if(answer.mode!==mode||answer.diary_accessed!==false||answer.deterministic_fallback!==true||
    typeof answer.guidance!=='string'||typeof answer.non_clinical_notice!=='string'||!Array.isArray(journey.days))throw Error();
 const prefix='['+mode.toUpperCase()+'] Giorno ';
 if(!answer.guidance.startsWith(prefix))throw Error();
 const n=Number(answer.guidance.slice(prefix.length).match(/^([1-9]\d{0,2}) \(/)?.[1]);
 const matches=journey.days.filter(day=>day?.day_number===n);
 if(matches.length!==1||n>366)throw Error();
 const d=matches[0];
 if(typeof d.volume_title!=='string'||!d.volume_title.trim()||typeof d.title!=='string'||!d.title.trim()||
    !Number.isInteger(d.volume_id)||d.volume_id<1||d.volume_id>70||!answer.guidance.includes(' - '+d.volume_title+'):'))throw Error();
 return d;
}
export function mount(root){
 const host=document.createElement('section');host.className='bw77';root.append(host);
 host.innerHTML=`<style>
 .bw77{font:1rem/1.5 system-ui;color:#fff8e4;overflow-wrap:anywhere;min-width:0}
 .bw77 h3{margin:.5rem 0;color:#ffdd85;font-size:1.13rem}
 .bw77 article{background:#12151d;border:1px solid #816b42;padding:.85rem;border-radius:16px;margin:.7rem 0}
 .bw77 :is(button,a){box-sizing:border-box;cursor:pointer;min-height:44px;max-width:100%;margin:.3rem .3rem .3rem 0;font:inherit}
 .bw77 button{background:#282333;color:#fff9e8;border:1px solid #aa9562;border-radius:12px;padding:.5rem .85rem}
 .bw77 a{display:inline-flex;align-items:center;color:#8ff4dc}
 .bw77 :focus-visible{outline:3px solid #8ff4dc;outline-offset:2px}
 .bw77 [hidden]{display:none}
 </style>
 <h3>La guida della tua tappa</h3>
 <p>Chiedi un suggerimento educativo predefinito. Il servizio usa il giorno del percorso, senza leggere il diario. Invia solo la modalità e una domanda fissa.</p>
 <p>«Quale gesto posso fare per la tappa attuale?»</p>
 <button type="button" data-mode="bussola">Bussola</button>
 <button type="button" data-mode="god">GOD</button>
 <p role="status"></p><div data-answer></div>
 <button type="button" hidden data-clear>Cancella risposta</button>`;
 const buttons=[...host.querySelectorAll('[data-mode]')],status=host.querySelector('[role=status]'),answer=host.querySelector('[data-answer]'),clear=host.querySelector('[data-clear]');
 let controller;
 function reset(){
  controller?.abort();answer.replaceChildren();status.textContent='';clear.hidden=true;
  buttons.forEach(b=>b.disabled=false);
 }
 function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 async function ask(mode){
  if(!Object.hasOwn(modes,mode))return;
  reset();controller=new AbortController();const signal=controller.signal;
  buttons.forEach(b=>b.disabled=true);status.textContent='Verifico la tappa e la guida…';
  async function call(path,csrf){
   const headers={Accept:'application/json'};
   if(csrf){headers['Content-Type']='application/json';headers['X-CSRF-Token']=csrf}
   const r=await fetch('/366/api/v1/'+path,{method:csrf?'POST':'GET',headers,cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),body:csrf?JSON.stringify({mode,query:'Quale gesto posso fare per la tappa attuale?'}):undefined});
   if(!r.ok)throw Error(String(r.status));
   const obj=await r.json();if(signal.aborted||obj?.ok!==true)throw Error();return obj;
  }
  try{
   const me=await call('me');
   if(!me.user?.id||typeof me.csrf_token!=='string'||!me.csrf_token)throw Error();
   const [guide,journey]=await Promise.all([call('assistant/chat',me.csrf_token),call('journey')]);
   const again=await call('me');
   if(signal.aborted||again.user?.id!==me.user.id||again.csrf_token!==me.csrf_token)throw Error();
   const day=source(guide,journey,mode),n=day.day_number;
   const card=add(answer,'article','');
   add(card,'h3',modes[mode]+' · Guida predefinita');
   add(card,'p',guide.guidance);
   add(card,'p',guide.non_clinical_notice);
   const detail=add(answer,'article','');
   add(detail,'h3','Sintesi dei dati della tappa');
   add(detail,'p','Giorno '+n+' · '+dateForDay(n).split('-').reverse().join('/')+' · '+day.title);
   add(detail,'p','Volume '+day.volume_id+' · '+day.volume_title);
   add(detail,'p','Fonte dei dati · Percorso BEWAY 366. Il servizio non ha fornito citazioni o estratti del libro. Questa scheda riordina i metadati disponibili.');
   add(detail,'a','Apri la tappa '+n).href='#giorno/'+n;
   status.textContent='Tappa verificata. Diario escluso.';clear.hidden=false;
  }catch(e){
   if(signal.aborted)return;
   answer.replaceChildren();
   if(e.message==='401'){status.textContent='È richiesto un account online.';add(answer,'a','Accedi').href='#accesso'}
   else status.textContent='Guida o fonte non verificabile. Riprova scegliendo una modalità.';
  }finally{if(!signal.aborted)buttons.forEach(b=>b.disabled=false)}
 }
 buttons.forEach(b=>b.onclick=()=>ask(b.dataset.mode));
 clear.onclick=()=>{reset();buttons[0].focus()};
 const hide=()=>{if(document.hidden)reset()};
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',reset);
 return ()=>{reset();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',reset);host.remove()};
}
