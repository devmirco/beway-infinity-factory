import {dateForDay} from './p9-journey-calendar-check.mjs';
const dateLabel=n=>dateForDay(n).split('-').reverse().join('/');
const fail=code=>{throw Error(code)};
const valid=n=>Number.isInteger(n)&&n>=1&&n<=366;
export function mount(root){
 const host=document.createElement('section');
 host.className='bw50';root.append(host);
 let active,closed=false;
 function reset(){active?.abort();host.replaceChildren()}
 function start(){
  if(closed)return;
  reset();
  active=new AbortController();
  const signal=active.signal;
  host.innerHTML=`<style>
   .bw50{color:#fff9e9;font:1rem/1.5 system-ui;overflow-wrap:anywhere}
   .bw50 :is(input,textarea,button,select,a){font:inherit;max-width:100%;min-width:0;box-sizing:border-box;min-height:44px;margin-block:.3rem}
   .bw50 :is(input,textarea,button,select){background:#211b2c;color:#fff9e9;border:1px solid #aa9768;border-radius:12px;padding:.55rem;width:100%}
   .bw50 a{color:#a7ffec;display:inline-flex;align-items:center}
   .bw50 button{cursor:pointer}
   .bw50 button[type=submit]{background:#ffdf80;color:#181313}
   .bw50 button:disabled{opacity:.55;cursor:default}
   .bw50 :focus-visible{outline:3px solid #8af6de;outline-offset:2px}
   .bw50 [role=status]{color:#ffe59b}
   .bw50 label{display:block}
   .bw50 textarea{resize:vertical}
   .bw50 [hidden]{display:none}
  </style>
  <p>Diario online di prova. Usa solo dati fittizi. Il diario locale resta separato. Le modifiche non salvate si perdono chiudendo la finestra o cambiando scheda.</p>
  <p role="status">Apro il diario…</p>
  <div data-body hidden>
   <label>Cerca nel testo o per data<input type="search" autocomplete="off" spellcheck="false" maxlength="160" placeholder="Parola o gg/mm/aaaa"></label>
   <label>Pagine salvate<select></select></label>
   <form autocomplete="off">
    <label>Data del percorso<input type="date" min="2027-01-01" max="2028-01-01" required></label>
    <label><span></span><textarea rows="6" required maxlength="5000" spellcheck="false"></textarea></label>
    <output></output>
    <button type="submit">Salva online</button>
    <button type="button">Annulla modifiche</button>
   </form>
  </div>
  <a hidden href="#accesso">Accedi al diario online</a>
  <button type="button" data-refresh>Aggiorna pagine</button>`;
  const q=s=>host.querySelector(s),body=q('[data-body]'),form=q('form'),date=q('[type=date]'),find=q('[type=search]'),list=q('select'),editor=q('textarea'),notice=q('[role=status]'),refresh=q('[data-refresh]'),save=q('[type=submit]'),discard=q('form button[type=button]');
  let me,pages=new Map(),day=1,busy=false,conflict=false;
  async function call(path,payload){
   const headers={Accept:'application/json'};
   if(payload){headers['Content-Type']='application/json';headers['X-CSRF-Token']=me.csrf_token}
   const r=await fetch('/366/api/v1/'+path,{method:payload?'POST':'GET',headers,body:payload?JSON.stringify(payload):undefined,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
   if(!r.ok)fail(String(r.status));
   const obj=await r.json();
   if(obj?.ok!==true||signal.aborted)fail('invalid');
   return obj;
  }
  async function session(){
   const data=await call('me');
   if(typeof data.user?.id!=='string'||!data.user.id.trim()||(me&&(data.user.id!==me.user.id||data.csrf_token!==me.csrf_token)))fail('session');
   return data;
  }
  async function read(){
   const data=await call('journal');
   if(!Array.isArray(data.entries))fail('invalid');
   const fresh=new Map();
   for(const e of data.entries){
    if(!valid(e?.day_number)||typeof e.content_text!=='string'||e.content_text.length>5000||fresh.has(e.day_number))fail('invalid');
    fresh.set(e.day_number,e.content_text);
   }
   await session();
   return fresh;
  }
  const dirty=()=>editor.value!==(pages.get(day)||'');
  function state(){
   const writable=typeof me?.csrf_token==='string'&&!!me.csrf_token.trim();
   save.disabled=busy||conflict||!writable||!dirty()||!editor.value.trim()||editor.value.length>5000;
   editor.readOnly=!writable||busy;
   list.disabled=date.disabled=busy||dirty()||conflict;
   discard.disabled=busy||(!dirty()&&!conflict);
   refresh.disabled=busy||dirty();
   q('output').textContent=editor.value.length+' / 5000'+(dirty()?' · Modifiche non salvate':'');
  }
  function search(){
   const key=find.value.trim().toLocaleLowerCase('it-IT');
   const hits=[...pages.keys()].filter(n=>(dateLabel(n)+' '+dateForDay(n)+' '+pages.get(n)).toLocaleLowerCase('it-IT').includes(key)).sort((a,b)=>b-a);
   list.replaceChildren(new Option(hits.length?hits.length+' pagine · Scegli':'Nessuna pagina trovata',''));
   for(const n of hits)list.add(new Option(dateLabel(n)+' · Giorno '+n,String(n)));
  }
  function open(n){
   if(!valid(n))return;
   day=n;date.value=dateForDay(n);
   editor.value=pages.get(n)||'';
   q('span').textContent='Giorno '+n+' · '+(pages.has(n)?'Pagina online':'Nuova pagina');
   notice.textContent='';state();
   if(editor.readOnly)notice.textContent='Sola lettura. Aggiorna la sessione per salvare.';
  }
  function error(e){
   if(signal.aborted)return;
   if(['401','403','session'].includes(e.message)){
    me=null;pages.clear();body.hidden=true;editor.value=find.value='';list.replaceChildren();q('a').hidden=false;
    notice.textContent='Sessione assente o cambiata. Accedi nuovamente.';
   }else if(['409','412','conflict'].includes(e.message)){
    conflict=true;notice.textContent='Pagina cambiata. Copia la tua bozza prima di annullare le modifiche e rileggere il server.';
   }else notice.textContent='Verifica non riuscita. Prima di riprovare controlla la connessione. Il salvataggio non è confermato.';
  }
  editor.oninput=()=>{if(!conflict)notice.textContent='';state()};
  find.oninput=search;
  list.onchange=()=>{if(list.value&&!dirty())open(Number(list.value))};
  date.onchange=()=>{
   const n=(date.valueAsNumber-Date.UTC(2027,0,1))/86400000+1;
   if(valid(n)&&!dirty())open(n);else date.value=dateForDay(day);
  };
  discard.onclick=()=>{if(conflict)start();else open(day)};
  refresh.onclick=()=>{if(!busy&&!dirty())start()};
  form.onsubmit=async e=>{
   e.preventDefault();
   const text=editor.value.trim();
   if(busy||conflict||save.disabled||!valid(day)||!text||text.length>5000||date.value!==dateForDay(day))return;
   busy=true;state();notice.textContent='Controllo la versione online…';
   try{
    await session();
    const before=await read();
    if(before.get(day)!==pages.get(day))fail('conflict');
    await call('journal',{day_number:day,content_text:text});
    const after=await read();
    if(after.get(day)!==text)fail('conflict');
    pages=after;busy=false;search();open(day);notice.textContent='Pagina salvata e riletta dal server.';
   }catch(e){error(e)}
   finally{busy=false;if(!signal.aborted)state()}
  };
  (async()=>{
   try{
    me=await session();pages=await read();
    body.hidden=false;search();open(Math.max(1,...pages.keys()));
   }catch(e){error(e)}
  })();
 }
 function visibility(){if(document.hidden)reset();else start()}
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',reset);
 start();
 return ()=>{closed=true;reset();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',reset);host.remove()};
}
