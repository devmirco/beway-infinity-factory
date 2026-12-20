/* Reuses P1 v0.9.0 cookie + CSRF contract, P15 pricing and P16 navigation.
   Neither billing nor administrative resources are mutated. */
import {pricing, ENTITLEMENT} from './p15-billing-presentation.mjs';
import {canShowAdminNav} from './p16-admin-guard.mjs';

const euro=n=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(n/100);
function identity(me){
 const id=me?.user?.id;
 if(typeof id!=='string'||!id.trim())throw Error('session');
 return id;
}
function access(e){
 if(e?.server_verified!==true||e.entitlement!==ENTITLEMENT||e.product_id!=='BEWAY366_INFINITY')
  return 'Accesso completo da verificare.';
 if(e.status==='active'&&e.has_full_access===true)return 'Accesso completo attivo.';
 if(e.has_full_access!==false)return 'Accesso completo da verificare.';
 const labels={none:'Nessun abbonamento attivo.',approval_pending:'In attesa di approvazione.',past_due:'Pagamento in sospeso.',suspended:'Abbonamento sospeso.',cancelled:'Abbonamento disdetto.',expired:'Abbonamento scaduto.'};
 return Object.hasOwn(labels,e.status)?labels[e.status]:'Accesso completo da verificare.';
}
function compare(box,catalog){
 const plan=pricing(catalog);
 const monthly=catalog.catalog.billing_options.find(p=>p.billing_option==='MONTHLY').amount_minor_units;
 box.innerHTML=`
 <p>Un unico accesso a tutti i contenuti. Rinnovo automatico fino a disdetta.</p>
 <div class="p43flex"><button type="button" aria-pressed="true">Mensile</button><button type="button" aria-pressed="false">Annuale</button></div>
 <p role="status"></p><p></p>
 <details><summary>Gestione del rinnovo</summary><p>Il confronto non cambia il piano. Acquisto e disdetta PayPal non sono attivi in questa versione di prova.</p></details>`;
 const buttons=[...box.querySelectorAll('button')],out=box.querySelector('[role=status]');
 function select(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  out.textContent=i?plan.yearly+' ogni anno.':plan.monthly+' ogni mese. In dodici mesi spendi '+euro(monthly*12)+'.';
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 select(0);
 out.nextElementSibling.textContent='Con il piano annuale risparmi '+plan.yearly_savings+' ('+plan.yearly_savings_percent.toLocaleString('it-IT')+'%) su dodici mensilità.';
}
export function mount(root){
 const host=document.createElement('section');
 host.className='p43';
 host.innerHTML=`<style>
 .p43{font:1rem/1.5 system-ui;color:#fff9e8;overflow-wrap:anywhere;min-width:0}
 .p43 article{margin:.85rem 0;padding:.85rem;background:#11141c;border-radius:16px;border:1px solid #736140}
 .p43 h3{margin:0;color:#ffdd85;font-size:1.13rem}
 .p43 p{margin-block:.65rem}
 .p43 :is(button,input,select,textarea,a,summary){box-sizing:border-box;font:inherit;min-height:44px;max-width:100%;margin:.25rem 0;cursor:pointer}
 .p43 :is(button,select,textarea){background:#24212e;color:#fff9ee;border:1px solid #aa9365;border-radius:10px;padding:.5rem}
 .p43 a{display:inline-flex;align-items:center;color:#82f6e1}
 .p43 textarea,.p43 select{width:100%;display:block}
 .p43 textarea{cursor:text;resize:vertical}
 .p43 input[type=checkbox]{width:22px;vertical-align:middle;accent-color:#ffdd85}
 .p43 :focus-visible{outline:3px solid #67eac6;outline-offset:2px}
 .p43 .p43flex{display:flex;flex-wrap:wrap;gap:.5rem}
 .p43 .p43flex button[aria-pressed=true]{background:#ffdf87;color:#17121b}
 .p43 button:disabled{opacity:.6;cursor:default}
 .p43 [role=alert]{color:#ffb5a6}
 .p43 [data-answer]{white-space:pre-wrap}
 </style>
 <article><h3>Il tuo accesso</h3><div data-user></div></article>
 <article><h3>Confronta i piani</h3><div data-price></div></article>
 <button type="button" data-refresh>Aggiorna dati</button>`;
 root.append(host);
 const user=host.querySelector('[data-user]'),plans=host.querySelector('[data-price]'),refresh=host.querySelector('[data-refresh]');
 let request,closed=false;
 function reset(){
  request?.abort();
  user.replaceChildren();plans.replaceChildren();
 }
 function load(){
  if(closed)return;
  reset();
  request=new AbortController();
  const signal=request.signal;
  for(const node of [user,plans])node.innerHTML='<p role="status">Verifica in corso…</p>';
  async function call(path,body,csrf){
   const headers={Accept:'application/json'};
   if(body){headers['Content-Type']='application/json';headers['X-CSRF-Token']=csrf}
   const r=await fetch('/366/api/v1/'+path,{method:body?'POST':'GET',headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),body:body?JSON.stringify(body):undefined});
   if(!r.ok)throw Error(String(r.status));
   const obj=await r.json();
   if(obj?.ok!==true||signal.aborted)throw Error('invalid');
   return obj;
  }
  function guest(e){
   if(signal.aborted)return;
   user.innerHTML=e.message==='401'?'<p>Accedi per verificare il tuo abbonamento e gestire il consenso.</p><a href="#accesso">Accedi</a>':'<p role="alert">Sessione non verificabile. Aggiorna i dati per riprovare.</p>';
  }
  function render(me){
   const id=identity(me);
   user.innerHTML='<p></p><details><summary>Privacy e dati personali</summary><p>Questa finestra non salva le domande sul dispositivo. Invia solo le domande che scegli di scrivere. Evita dati sensibili. Puoi esportare i tuoi dati di prova dalla sezione Profilo.</p><a href="#profilo">Vai al profilo</a></details>';
   user.querySelector('p').textContent=access(me.entitlement);
   if(canShowAdminNav(me)){
    const info=document.createElement('details');
    info.innerHTML='<summary>Diagnostica amministratore</summary><p></p>';
    info.querySelector('p').textContent='Ruolo confermato per questa sessione. '+(navigator.onLine?'Browser online.':'Browser offline.')+' '+(navigator.serviceWorker?.controller?'Pagina gestita dal service worker.':'Service worker non rilevato sulla pagina.');
    user.append(info);
   }
   const csrf=me.csrf_token;
   if(typeof csrf!=='string'||!csrf.trim()){
    user.insertAdjacentHTML('beforeend','<p>Gestione del consenso non disponibile in questa sessione.</p>');return;
   }
   const panel=document.createElement('details');
   panel.innerHTML=`<summary>Guida e consenso Digital Twin</summary>
   <p>Guida educativa di prova, con risposte deterministiche e senza fonti certificate. Il diario resta escluso.</p>
   <label><input type="checkbox" autocomplete="off"> Acconsento ad attivare il Digital Twin di prova senza accesso al diario.</label>
   <div class="p43flex"><button type="button" disabled>Attiva</button><button type="button">Revoca</button></div>
   <p role="status">Consenso precedente non consultabile. Digital Twin disattivato in questa finestra.</p>
   <form autocomplete="off"><label>Modalità<select><option value="bussola">Bussola</option><option value="god">GOD</option><option disabled value="digital_twin">Digital Twin</option></select></label>
   <label>Domanda educativa<textarea rows="3" maxlength="600" required spellcheck="false"></textarea></label>
   <div class="p43flex"><button type="submit">Invia domanda</button><button type="button">Pulisci</button></div></form>
   <p role="status" data-answer></p>`;
   user.append(panel);
   const get=s=>panel.querySelector(s),check=get('input'),mode=get('select'),question=get('textarea'),notice=get('[role=status]'),answer=get('[data-answer]');
   const [enable,revoke,send,clear]=panel.querySelectorAll('button');
   let granted=false,busy=false;
   function sync(){
    for(const input of [check,revoke,question,mode,send,clear])input.disabled=busy;
    enable.disabled=busy||!check.checked||granted;
    mode.options[2].disabled=!granted;
    if(!granted&&mode.value==='digital_twin')mode.value='bussola';
   }
   check.onchange=sync;
   mode.onchange=()=>answer.textContent='';
   clear.onclick=()=>{question.value='';answer.textContent='';question.focus()};
   async function run(choice){
    if(busy||signal.aborted)return;
    const chat=choice===undefined,query=question.value.trim();
    if(chat&&(!query||query.length>600||!['god','bussola','digital_twin'].includes(mode.value)||(mode.value==='digital_twin'&&!granted)))return;
    if(choice===true&&!check.checked)return;
    busy=true;sync();answer.textContent='';
    if(!chat){notice.textContent='Verifica del consenso…';granted=false;check.checked=false;question.value=''}
    else answer.textContent='Attendo la risposta…';
    try{
     const fresh=await call('me');
     if(identity(fresh)!==id||fresh.csrf_token!==csrf)throw Error('session');
     if(chat){
      const response=await call('assistant/chat',{mode:mode.value,query},csrf);
      if(typeof response.guidance!=='string'||!response.guidance.trim())throw Error('invalid');
      answer.textContent=response.guidance+'\n'+(typeof response.non_clinical_notice==='string'?response.non_clinical_notice:'Guida educativa, non clinica.');
     }else{
      const response=await call('assistant/consent',{twin_enabled:choice,allow_diary_context:false},csrf);
      if(response.twin_enabled!==choice||response.allow_diary_context!==false)throw Error('invalid');
      granted=choice;
      notice.textContent=choice?'Consenso confermato dal server, diario escluso.':'Revoca confermata dal server.';
     }
    }catch(e){
     if(signal.aborted)return;
     if(['401','403','session'].includes(e.message)){guest(e);return}
     if(chat)answer.textContent='Risposta non disponibile. Riprova.';
     else notice.textContent='Operazione non confermata. Ripeti la richiesta per verificare il consenso.';
    }finally{busy=false;sync()}
   }
   enable.onclick=()=>run(true);revoke.onclick=()=>run(false);
   get('form').onsubmit=e=>{e.preventDefault();void run()};
  }
  call('me').then(render).catch(guest);
  call('catalog').then(data=>compare(plans,data)).catch(()=>{if(!signal.aborted)plans.innerHTML='<p role="alert">Prezzi non verificabili. Aggiorna i dati per riprovare.</p>'});
 }
 const hide=()=>{if(document.hidden)reset();else load()};
 refresh.onclick=load;
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('pagehide',reset);
 load();
 return ()=>{closed=true;reset();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',reset);host.remove()};
}
