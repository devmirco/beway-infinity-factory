import {vault} from './p47-vault.mjs';
import {previewQuizScore} from './p12-quiz-preview.mjs';
import catalog from './data/VOLUMES_70_CATALOG_v3.mjs';

const KEY='academy36';
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
const after=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
const norm=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('it-IT');
const branches=['Tutti i rami','SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const volumes=new Map(catalog.volumes.map(v=>[v.volume_id,v]));
const title=v=>v?v.code+' · '+v.title:'Scheda libera';
const intervals=[1,3,7,14,30,60];
export function mount(root){
 const host=document.createElement('section');
 host.className='bw36';
 host.innerHTML=`<style>
 .bw36{color:#fff8ec;font:1rem/1.5 system-ui;overflow-wrap:anywhere;min-width:0}
 .bw36 *{box-sizing:border-box;min-width:0;max-width:100%}
 .bw36 h3{color:#ffdc81;margin:.45rem 0;font-size:1.2rem}
 .bw36 :is(input,textarea,select,button){font:inherit;color:inherit;background:#211e2c;border:1px solid #aa9776;border-radius:12px;padding:.55rem;min-height:44px}
 .bw36 :is(input,textarea,select){display:block;width:100%;margin:.3rem 0 .75rem}
 .bw36 button{cursor:pointer;white-space:normal;margin:.2rem .25rem .25rem 0}
 .bw36 button:disabled{opacity:.62;cursor:default}
 .bw36 button:first-of-type:not(:disabled){background:#ffdf80;color:#18160c;font-weight:650}
 .bw36 :focus-visible{outline:3px solid #42ffc4;outline-offset:2px}
 .bw36 article,.bw36 details{border:1px solid #d4af3760;background:#14141e;margin:.7rem 0;border-radius:14px;padding:.8rem}
 .bw36 summary{cursor:pointer;padding:.6rem 0}
 .bw36 progress{width:100%;accent-color:#00e676}
 .bw36 [role=status]{color:#a7f9da}
 .bw36 [role=alert]{color:#ffa4ad}
 .bw36 .answer{white-space:pre-wrap;color:#ffe8a8}
 </style><h3 tabindex="-1"></h3><div role="status"></div><div role="alert"></div><div class="stage"></div>`;
 root.append(host);
 const pane=host.querySelector('.stage'), heading=host.querySelector('h3'),status=host.querySelector('[role=status]'),error=host.querySelector('[role=alert]');
 let state=structuredClone(vault.get(KEY,{cards:[],goal:3,day:'',done:0,tests:[]}));
 let alive=true,busy=false,branch=0,search='';
 function node(tag,text,parent=pane){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
 }
 function btn(name,fn,parent=pane){
  const b=node('button',name,parent);b.type='button';b.onclick=()=>{if(!busy&&alive)fn()};return b;
 }
 function field(parent,label,type,value=''){
  const wrap=node('label',label,parent);
  const el=node(type==='textarea'||type==='select'?type:'input','',wrap);
  if(el.tagName==='INPUT')el.type=type;
  el.autocomplete='off';el.value=value;el.spellcheck=false;return el;
 }
 function screen(name,msg=''){
  heading.textContent=name;pane.replaceChildren();error.textContent='';status.textContent=msg;
  heading.focus();
 }
 async function save(change,success){
  if(busy||!alive)return;
  busy=true;pane.inert=true;error.textContent='';
  const next=structuredClone(state);
  try{change(next);await vault.set(KEY,next)}
  catch{error.textContent='Salvataggio non riuscito. Riprova dopo aver verificato lo spazio e lo sblocco.';return}
  finally{busy=false;pane.inert=false}
  if(alive){state=next;success()}
 }
 const back=()=>btn('Torna alle schede',()=>home());
 function editor(old){
  screen(old?'Modifica scheda':'Nuova scheda');
  const f=node('form','');
  const q=field(f,'Domanda','textarea',old?.q),a=field(f,'Risposta breve','textarea',old?.a);
  q.maxLength=500;a.maxLength=500;q.required=a.required=true;
  const sel=field(f,'Volume di riferimento','select');
  sel.add(new Option('Scheda libera','0'));
  for(const v of volumes.values())sel.add(new Option(title(v),String(v.volume_id)));
  sel.value=String(old?.v||0);
  if(old)node('p','Se cambi il testo, la scheda ripartirà dal primo ripasso.',f);
  node('button','Salva scheda',f).type='submit';
  f.onsubmit=e=>{
   e.preventDefault();
   const question=q.value.trim(),answer=a.value.trim();
   if(!question||!answer){error.textContent='Completa entrambi i campi.';return}
   if(state.cards.some(c=>c.id!==old?.id&&norm(c.q)===norm(question))){error.textContent='Questa domanda è già presente.';return}
   const card={id:old?.id||crypto.randomUUID(),q:question,a:answer,v:Number(sel.value),due:day(),level:0};
   if(old&&old.q===question&&old.a===answer){card.due=old.due;card.level=old.level}
   save(s=>{if(old)s.cards[s.cards.findIndex(c=>c.id===old.id)]=card;else s.cards.push(card)},()=>{
    branch=0;search='';home('Scheda salvata.')
   });
  };
  back();
 }
 function remove(c){
  screen('Eliminare questa scheda?');node('p',c.q);
  btn('Annulla',()=>home());
  btn('Elimina definitivamente',()=>save(s=>{s.cards=s.cards.filter(x=>x.id!==c.id)},()=>home('Scheda eliminata.')));
 }
 function review(cards,i=0){
  if(i>=cards.length){home('Sessione conclusa. Puoi riprendere le schede da rivedere.');return}
  const c=cards[i],n=intervals[Math.min(c.level,intervals.length-1)];
  screen('Ripasso · '+(i+1)+' di '+cards.length);
  const box=node('article','');node('small',title(volumes.get(c.v)),box);node('h4',c.q,box);
  function rate(ok){
   save(s=>{
    const item=s.cards.find(x=>x.id===c.id),d=day();
    item.level=ok?Math.min(item.level+1,intervals.length-1):0;
    item.due=after(d,ok?n:0);
    s.done=(s.day===d?s.done:0)+1;s.day=d;
   },()=>review(cards,i+1));
  }
  const reveal=btn('Mostra risposta',()=>{
   reveal.remove();node('p',c.a,box).className='answer';
   btn('Da rivedere oggi',()=>rate(false),box).focus();
   btn(n===1?'Ricordo · domani':'Ricordo · tra '+n+' giorni',()=>rate(true),box);
  },box);
  back();
 }
 function quiz(cards){
  const missed=[];
  function ask(i){
   if(i===cards.length){
    const score=previewQuizScore(cards.length-missed.length,cards.length);
    screen('Esito della prova personale');
    const result={day:day(),correct:score.correct,total:score.total};
    node('p',describe(result)+' · '+(score.meets_threshold?'Soglia del 75% raggiunta.':'Soglia del 75% da raggiungere.'));
    node('p','Questo esercizio non assegna XP né sblocca tappe.');
    const record=()=>save(s=>{s.tests=[result,...s.tests].slice(0,30)},()=>{
     pane.querySelectorAll('button').forEach(b=>b.remove());status.textContent='Esito salvato.';
     if(missed.length)btn('Ripeti solo gli errori',()=>quiz(missed));
     back();
    });
    btn('Salva esito',record);back();return;
   }
   const c=cards[i];
   screen('Quiz personale · '+(i+1)+' di '+cards.length);
   node('p','Usa la risposta che hai scritto. Maiuscole e spazi ripetuti sono indifferenti.');
   node('h4',c.q);
   const form=node('form',''),input=field(form,'La tua risposta','textarea');
   input.maxLength=500;input.required=true;
   node('button','Verifica risposta',form).type='submit';
   form.onsubmit=e=>{
    e.preventDefault();if(!norm(input.value)){error.textContent='Inserisci una risposta.';return}
    error.textContent='';
    const ok=norm(input.value)===norm(c.a);
    if(!ok)missed.push(c);
    form.replaceChildren();status.textContent=ok?'Risposta corretta.':'Risposta diversa da quella salvata.';
    node('p',c.a,form).className='answer';
    btn(i===cards.length-1?'Vedi esito':'Prossima scheda',()=>ask(i+1),form).focus();
   };
   back();
  }
  ask(0);
 }
 function describe(t){return t.day.split('-').reverse().join('/')+' · '+t.correct+'/'+t.total+' · '+previewQuizScore(t.correct,t.total).percentage.toLocaleString('it-IT',{maximumFractionDigits:2})+'%'}
 function home(msg=''){
  screen('Le mie flashcard',msg);
  const d=day(),done=state.day===d?state.done:0;
  node('p','Usa le tue domande per allenarti. I risultati restano personali.');
  const mission=node('details','');
  node('summary','Ripassi di oggi · '+done+' su '+state.goal,mission);
  const f=node('form','',mission),goal=field(f,'Obiettivo giornaliero','number',state.goal);
  goal.min=1;goal.max=100;goal.required=true;
  node('button','Aggiorna obiettivo',f).type='submit';
  f.onsubmit=e=>{e.preventDefault();save(s=>{s.goal=Number(goal.value)},()=>home('Obiettivo aggiornato.'))};
  const bar=node('progress','');bar.max=state.goal;bar.value=Math.min(state.goal,done);bar.setAttribute('aria-label','Ripassi giornalieri');
  if(done>=state.goal)node('p','Hai raggiunto il tuo obiettivo di oggi.');
  btn('Nuova scheda',()=>editor());
  if(state.tests.length){
   const history=node('details','');node('summary','Esiti recenti · '+state.tests.length,history);
   state.tests.forEach(t=>node('p',describe(t),history));
   btn('Cancella esiti',()=>{screen('Cancellare tutti gli esiti personali?');back();btn('Conferma cancellazione',()=>save(s=>{s.tests=[]},()=>home('Esiti cancellati.')))},history);
  }
  if(!state.cards.length){node('p','Aggiungi una prima scheda per iniziare.');return}
  const filters=node('div',''),sel=field(filters,'Filtra per ramo','select');
  branches.forEach((b,i)=>sel.add(new Option(b,String(i))));sel.value=String(branch);
  const input=field(filters,'Cerca nelle schede','search',search);
  const list=node('div','');
  function render(){
   const cards=state.cards.filter(c=>(!branch||volumes.get(c.v)?.branch_id===branch)&&norm([c.q,c.a,title(volumes.get(c.v))].join(' ')).includes(norm(search)));
   const due=cards.filter(c=>c.due<=day()).sort((a,b)=>a.due.localeCompare(b.due));
   list.replaceChildren();node('p',(cards.length===1?'1 scheda':cards.length+' schede')+' · '+due.length+' da ripassare',list).setAttribute('role','status');
   if(!cards.length)return;
   btn('Ripassa ora',()=>review(due),list).disabled=!due.length;
   btn('Quiz personale',()=>quiz(cards),list);
   for(const c of cards){
    const item=node('details','',list);node('summary',c.q,item);
    node('small',title(volumes.get(c.v))+' · Ripasso '+c.due.split('-').reverse().join('/'),item);
    node('p',c.a,item).className='answer';
    btn('Modifica',()=>editor(c),item);btn('Elimina',()=>remove(c),item);
   }
  }
  input.oninput=()=>{search=input.value;render()};
  sel.onchange=()=>{branch=Number(sel.value);render()};render();
 }
 home();
 return ()=>{alive=false;state=null;host.remove()};
}
