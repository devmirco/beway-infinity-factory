import {pricing,ENTITLEMENT} from './p15-billing-presentation.mjs';

const statuses={none:'Nessun abbonamento attivo',approval_pending:'In attesa di approvazione',active:'Accesso completo attivo',past_due:'Pagamento in sospeso',suspended:'Abbonamento sospeso',cancelled:'Disdetta registrata',expired:'Abbonamento scaduto'};
const dates=new Intl.DateTimeFormat('it-IT',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Rome'});
function localTime(v){
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d.*(?:Z|[+-]\d\d:\d\d)$/.test(v)||!Number.isFinite(Date.parse(v)))return null;
 return dates.format(new Date(v))+' (Roma)';
}
function summary(me){
 const e=me?.entitlement;
 if(me?.ok!==true||!me.user?.id||e?.server_verified!==true||e.entitlement!==ENTITLEMENT||e.product_id!=='BEWAY366_INFINITY'||!Object.hasOwn(statuses,e.status)||e.has_full_access!==(e.status==='active'))return null;
 const lines=[statuses[e.status]];
 if(e.status==='active'){
  if(e.billing_option==='MONTHLY'||e.billing_option==='YEARLY')lines.push(e.billing_option==='MONTHLY'?'Periodo mensile':'Periodo annuale');
  const end=localTime(e.current_period_end),next=localTime(e.next_billing_at);
  if(end)lines.push('Fine periodo corrente · '+end);
  if(e.cancel_at_period_end===true)lines.push('Disdetta prevista a fine periodo.');
  else if(e.cancel_at_period_end===false&&next)lines.push('Prossimo addebito previsto · '+next);
  else lines.push('Data del prossimo addebito non confermata.');
 }else lines.push('Nessuna data di rinnovo confermata.');
 return lines;
}
export function mount(root){
 const host=document.createElement('section');
 host.className='bw72';
 host.innerHTML=`<style>
 .bw72{color:#fff8e4;font:1rem/1.5 system-ui;overflow-wrap:anywhere}
 .bw72 article,.bw72 details{padding:.85rem;margin:.75rem 0;border:1px solid #796541;background:#15141e;border-radius:16px}
 .bw72 h3{margin:0;color:#ffdf8b;font-size:1.12rem}
 .bw72 :is(button,a,select,textarea,summary){box-sizing:border-box;font:inherit;min-height:44px;max-width:100%;margin:.35rem 0;cursor:pointer}
 .bw72 :is(select,textarea,button){border:1px solid #a68e61;background:#282333;border-radius:10px;padding:.5rem;color:inherit;width:100%}
 .bw72 textarea{cursor:text;resize:vertical}
 .bw72 a{display:inline-flex;align-items:center;color:#8ef6da}
 .bw72 :focus-visible{outline:3px solid #80f3dd;outline-offset:2px}
 .bw72 p{margin-block:.5rem}
 </style>
 <article><h3>Stato e rinnovo</h3><div data-state role="status"></div>
 <button type="button" data-reload>Aggiorna stato</button></article>
 <article><h3>Un unico abbonamento</h3><p role="status" data-rates></p></article>
 <details><summary>Addebiti e disdetta</summary>
 <p>Lo storico delle transazioni non è disponibile. In questo ambiente di prova non puoi acquistare, cambiare piano o disdire. Per un pagamento già effettuato verifica la ricevuta e le impostazioni del tuo conto PayPal.</p>
 <p>Se lo stato non coincide con la ricevuta, aggiorna i dati prima di procedere. Evita di ripetere il pagamento.</p></details>
 <details data-help><summary>Prepara una richiesta di assistenza</summary>
 <label>Argomento<select><option>Stato dell’accesso</option><option>Prossimo rinnovo</option><option>Disdetta</option><option>Addebito da verificare</option></select></label>
 <label>Testo da copiare<textarea readonly rows="5"></textarea></label>
 <button type="button" data-copy>Copia testo</button>
 <p data-result role="status">Nessun invio automatico. Non includere password o dati di pagamento.</p></details>`;
 root.append(host);
 const get=s=>host.querySelector(s),state=get('[data-state]'),rates=get('[data-rates]'),topic=get('select'),letter=get('textarea'),result=get('[data-result]'),refresh=get('[data-reload]');
 const requests=['verificare se il mio accesso è attivo','conoscere la data del prossimo rinnovo','conoscere la procedura di disdetta e la data di fine accesso','verificare un addebito rispetto al mio abbonamento'];
 topic.onchange=()=>{
  letter.value='Buongiorno, vorrei '+requests[topic.selectedIndex]+' per BEWAY 366 INFINITY. Potete aiutarmi? Grazie.';
  result.textContent='Nessun invio automatico. Non includere password o dati di pagamento.';
 };
 topic.onchange();
 get('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(letter.value);result.textContent='Testo copiato. Nessun messaggio inviato.'}
  catch{letter.focus();letter.select();result.textContent='Testo selezionato. Usa il comando Copia del dispositivo.'}
 };
 let controller,closed=false;
 function reset(){controller?.abort();state.replaceChildren();rates.textContent='';delete state.dataset.mode}
 async function load(){
  if(closed)return;
  reset();controller=new AbortController();
  const signal=controller.signal;
  refresh.disabled=true;
  state.textContent='Verifico il tuo accesso…';rates.textContent='Verifico i prezzi…';
  async function getJSON(path){
   const r=await fetch('/366/api/v1/'+path,{headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});
   if(!r.ok)throw Error(String(r.status));
   return r.json();
  }
  const [me,offers]=await Promise.allSettled([getJSON('me'),getJSON('catalog')]);
  if(signal.aborted)return;
  refresh.disabled=false;
  const lines=summary(me.value);
  if(me.reason?.message==='401'){
   state.dataset.mode='guest';state.innerHTML='<a href="#accesso">Accedi per verificare lo stato</a>';
  }else if(lines){
   state.textContent='';
   for(const line of lines){const p=document.createElement('p');p.textContent=line;state.append(p)}
   state.dataset.mode='verified';
  }else{
   state.dataset.mode='unknown';state.textContent='Stato e rinnovo non verificabili. Riprova dopo aver controllato la connessione e la sessione.';
  }
  try{
   const p=pricing(offers.value);
   rates.textContent=p.monthly+' al mese oppure '+p.yearly+' all’anno. Stessi contenuti, rinnovo automatico fino a disdetta. Risparmio annuo di '+p.yearly_savings+' rispetto a dodici mensilità.';
  }catch{rates.textContent='Prezzi non verificabili. Aggiorna lo stato per riprovare.'}
 }
 refresh.onclick=load;
 const visibility=()=>document.hidden?reset():load();
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',reset);
 load();
 return ()=>{closed=true;reset();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',reset);host.remove()};
}
