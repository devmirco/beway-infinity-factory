import {vault} from './p47-vault.mjs';
import catalog from './data/VOLUMES_70_CATALOG_v3.mjs';

const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
const levels=[1,3,7,14,30,60];
const dateIT=d=>d.split('-').reverse().join('/');
const norm=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('it-IT');
export function mount(root,go){
 const host=document.createElement('section');
 host.className='bw70';
 host.innerHTML=`<style>
 .bw70{font:1rem/1.55 system-ui;color:#fff8ee;overflow-wrap:anywhere;max-width:38rem;margin:auto}
 .bw70 *{box-sizing:border-box;min-width:0;max-width:100%}
 .bw70 h3,.bw70 small{color:#ffdc81}
 .bw70 article{background:#16151e;padding:1rem;border:1px solid #d4af3777;border-radius:1rem}
 .bw70 :is(button,textarea){font:inherit;background:#211e2c;color:inherit;border:1px solid #a69270;border-radius:.8rem;padding:.6rem;min-height:44px}
 .bw70 button{cursor:pointer;white-space:normal;margin:.25rem .25rem .25rem 0}
 .bw70 article button:first-of-type{background:#ffdf80;color:#18160c;font-weight:650}
 .bw70 textarea{display:block;width:100%;margin:.5rem 0}
 .bw70 :focus-visible{outline:3px solid #54f3c3;outline-offset:2px}
 .bw70 [role=status]{color:#a7f9da}.bw70 [role=alert]{color:#ffa4ad}
 .bw70 .answer{white-space:pre-wrap;color:#ffe8a8}
 </style><h3 tabindex="-1">Tutor di ripasso</h3><p>Ripassa le tue flashcard su questo dispositivo. Il confronto usa il testo salvato da te, ignorando maiuscole e spazi ripetuti. Nessun invio al server. Orario di Roma.</p><p role="status"></p><p role="alert"></p><div></div>`;
 root.append(host);
 const pane=host.lastElementChild,status=host.querySelector('[role=status]'),error=host.querySelector('[role=alert]');
 let active=true,busy=false;
 const node=(parent,tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 };
 const button=(parent,text,fn)=>{
  const el=node(parent,'button',text);el.type='button';el.onclick=()=>{if(active&&!busy)fn()};return el;
 };
 async function save(change){
  if(!active||busy)return;
  busy=true;pane.inert=true;error.textContent='';
  const nav=root.closest('dialog')?.querySelector('.bw-switch');
  if(nav)nav.disabled=true;
  try{
   const next=vault.get('academy36',null);
   if(!next)throw Error();
   const note=change(next);
   await vault.set('academy36',next);
   if(active){draw(note);host.querySelector('h3').focus()}
  }catch{if(active)error.textContent='Salvataggio non riuscito. Riapri l’archivio e riprova.'}
  finally{busy=false;pane.inert=false;if(nav)nav.disabled=false}
 }
 function draw(note=''){
  pane.replaceChildren();status.textContent=note;
  const state=vault.get('academy36',{cards:[]}),d=today();
  const cards=state.cards;
  const showDeck=()=>{if(go)button(pane,'Apri le flashcard',()=>go('studio'))};
  if(!cards.length){node(pane,'p','Crea una domanda e una risposta per iniziare.');showDeck();return}
  const due=cards.filter(c=>c.due<=d&&c.tutorLast!==d).sort((a,b)=>a.due.localeCompare(b.due)||a.level-b.level);
  const c=due[0],paused=state.tutorPaused===true;
  node(pane,'p','Da ripassare oggi · '+due.length+' su '+cards.length);
  if(paused)node(pane,'p','Tutor in pausa. Le tue schede restano disponibili.');
  else if(!c){
   const next=cards.map(x=>x.due).sort()[0];
   node(pane,'p',next<=d?'Sessione conclusa. Rivedi le schede difficili in Flashcard oppure torna domani.':'Prossimo ripasso · '+dateIT(next));
  }else{
   const box=node(pane,'article','');
   const vol=catalog.volumes.find(v=>v.volume_id===c.v);
   node(box,'small',vol?vol.code+' · '+vol.title:'Scheda libera');
   node(box,'h4',c.q);
   const form=node(box,'form',''),label=node(form,'label','Cosa ricordi?');
   const input=node(label,'textarea','');input.maxLength=500;input.rows=3;input.autocomplete='off';input.spellcheck=false;
   node(form,'button','Confronta').type='submit';
   button(form,'Mostra risposta',()=>reveal(''));
   form.onsubmit=e=>{e.preventDefault();if(!input.value.trim()){input.focus();status.textContent='Scrivi una risposta o scegli Mostra risposta.';return}reveal(input.value)};
   function reveal(value){
    const same=!!value&&norm(value)===norm(c.a);
    form.remove();status.textContent=!value?'Risposta della tua scheda':same?'Il testo coincide.':'Il testo è diverso. Valuta tu se il significato coincide.';
    if(value)node(box,'p','Hai scritto · '+value);
    node(box,'p',c.a).className='answer';
    const rate=ok=>save(s=>{
     const day=today(),item=s.cards.find(x=>x.id===c.id);
     if(day!==d||!item||item.tutorLast===day||item.due>day)throw Error();
     const days=ok?levels[item.level]:0;
     item.level=ok?Math.min(item.level+1,levels.length-1):0;
     item.due=new Date(Date.parse(day)+days*86400000).toISOString().slice(0,10);
     item.tutorLast=day;
     item.tutorHistory=[{day,ok},...(item.tutorHistory||[])].slice(0,30);
     s.done=(s.day===day?s.done:0)+1;s.day=day;
     return ok?'Prossimo ripasso · '+dateIT(item.due):'Da rivedere oggi in Flashcard. Il tutor te la riproporrà domani.';
    });
    button(box,'Da rivedere',()=>rate(false)).focus();
    button(box,'Ricordo',()=>rate(true));
   }
  }
  button(pane,paused?'Riattiva tutor':'Sospendi tutor',()=>save(s=>{s.tutorPaused=!paused;return paused?'Tutor attivo.':'Tutor sospeso.'}));
  showDeck();
  const reviewed=cards.filter(x=>x.tutorHistory?.length);
  if(reviewed.length){
   const history=node(pane,'details','');node(history,'summary','Storico del tutor');
   for(const item of reviewed){
    node(history,'h4',item.q);
    for(const entry of item.tutorHistory)node(history,'p',dateIT(entry.day)+' · '+(entry.ok?'Ricordo':'Da rivedere'));
   }
  }
 }
 draw();
 return ()=>{active=false;host.remove()};
}
