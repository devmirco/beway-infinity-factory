// One utterance. Both voice and keyboard may select only listed destinations.
const routes=['Oggi','Percorso','Diario','Branco','Profilo','Biblioteca','Calendario'];
const destinations=new Map(routes.map(name=>[name.toLowerCase(),name]));
const command=text=>text.trim().toLowerCase().replace(/[.!?]+$/,'')
 .replace(/^(?:apri|vai a|vai al|vai alla) +/,'').replace(/^(?:il|la) +/,'').trim();

export function mount(root){
 const box=document.createElement('section');
 box.className='bw71';box.lang='it';
 box.innerHTML=`
 <style>
 .bw71{color:#fff7e2;line-height:1.55;overflow-wrap:anywhere}
 .bw71 :is(button,select){min-height:44px;max-width:100%;padding:.55rem .8rem;margin:.25rem 0;border-radius:12px;border:1px solid #d4af37;background:#17141c;color:#fff7e2;font:inherit;white-space:normal}
 .bw71 select{display:block;width:100%}
 .bw71 button:disabled{opacity:.6}
 .bw71 :focus-visible{outline:3px solid #72ffce;outline-offset:3px}
 .bw71 [role=status]{color:#ffdc81}
 .bw71 [hidden]{display:none}
 .bw71 label{display:block;cursor:pointer;padding:.5rem 0}
 .bw71 input{width:1.3rem;height:1.3rem;vertical-align:middle}
 </style>
 <h3>Scegli dove andare</h3>
 <p>Di’ il nome di una sezione o selezionala qui sotto. Prima di aprirla ti chiederemo conferma.</p>
 <p id="bw71-privacy">Il browser può inviare la voce a un servizio esterno. BEWAY non salva audio o trascrizioni. Pronuncia solo il nome della sezione.</p>
 <label><input type="checkbox" aria-describedby="bw71-privacy" autocomplete="off"> Acconsento a un solo ascolto</label>
 <button type="button" disabled>Attiva microfono</button>
 <button type="button" hidden>Interrompi ascolto</button>
 <p role="status" aria-atomic="true"></p>
 <label>Sezione<select><option value="">Scegli una sezione</option></select></label>
 <button type="button" disabled>Conferma apertura</button>
 <button type="button" hidden>Annulla scelta</button>`;
 root.append(box);
 const [start,stop,confirm,cancel]=box.querySelectorAll('button');
 const consent=box.querySelector('input'),status=box.querySelector('[role=status]'),menu=box.querySelector('select');
 for(const [id,title] of destinations)menu.add(new Option(title,id));
 const Speech=window.isSecureContext&&(window.SpeechRecognition||window.webkitSpeechRecognition);
 const fallback='Puoi scegliere una sezione dal menu.';
 const denied='Microfono non autorizzato. '+fallback;
 let active=null,timer,permission,disposed=false;
 function reset(message){
  const old=active;active=null;clearTimeout(timer);
  if(old){
   old.onresult=old.onerror=old.onend=old.onstart=null;
   try{old.abort()}catch{}
  }
  stop.hidden=true;start.hidden=false;start.disabled=true;consent.checked=false;
  consent.disabled=!Speech||permission?.state==='denied';
  menu.value='';confirm.disabled=true;cancel.hidden=true;
  confirm.textContent='Conferma apertura';status.textContent=message;
 }
 function choose(id){
  reset('Sezione non riconosciuta. '+fallback);
  if(!destinations.has(id))return;
  menu.value=id;confirm.disabled=false;cancel.hidden=false;
  confirm.textContent='Apri '+destinations.get(id);
  status.textContent='Confermi la destinazione?';
 }
 reset(Speech?'Microfono spento. '+fallback:'Voce non disponibile in questo browser. '+fallback);
 function permissionChanged(){
  if(disposed)return;
  if(permission.state==='denied'){
   if(!menu.value)reset(denied);
   consent.disabled=true;consent.checked=false;start.disabled=true;
  }else if(!active&&consent.disabled)reset('Microfono spento. '+fallback);
 }
 if(Speech&&navigator.permissions?.query){
  navigator.permissions.query({name:'microphone'}).then(value=>{
   if(disposed)return;
   permission=value;permission.addEventListener('change',permissionChanged);permissionChanged();
  }).catch(()=>{ /* Browsers without microphone permission queries report onerror. */ });
 }
 consent.onchange=()=>{start.disabled=consent.disabled||!consent.checked};
 menu.onchange=()=>menu.value?choose(menu.value):reset('Scelta annullata.');
 confirm.onclick=()=>{
  if(!disposed&&!active&&!confirm.disabled&&destinations.has(menu.value))location.hash=menu.value;
 };
 cancel.onclick=()=>{reset('Scelta annullata.');menu.focus()};
 stop.onclick=()=>{reset('Ascolto interrotto.');menu.focus()};
 start.onclick=e=>{
  if(!e.isTrusted||active||disposed||!Speech||!consent.checked||consent.disabled||document.hidden)return;
  reset('Attendo il permesso del browser…');
  consent.disabled=true;stop.hidden=false;start.hidden=true;stop.focus();
  try{
   const speech=active=new Speech();
   speech.lang='it-IT';speech.continuous=false;speech.interimResults=false;speech.maxAlternatives=1;
   speech.onstart=()=>{if(active===speech)status.textContent='In ascolto. Pronuncia il nome della sezione.'};
   speech.onerror=e=>{
    if(active!==speech)return;
    const refusal=['not-allowed','service-not-allowed'].includes(e.error);
    reset(refusal?denied:'Ascolto non riuscito. '+fallback);menu.focus()
   };
   speech.onend=()=>{if(active===speech){reset('Nessuna sezione riconosciuta. '+fallback);menu.focus()}};
   speech.onresult=e=>{
    if(active!==speech||document.hidden)return;
    const result=e.results[e.resultIndex];
    if(!result?.isFinal)return;
    choose(command(result[0]?.transcript||''));
    (confirm.disabled?menu:confirm).focus();
   };
   timer=setTimeout(()=>{if(active===speech)reset('Tempo di ascolto terminato. '+fallback)},15000);
   speech.start()
  }catch{reset('Microfono non disponibile. '+fallback);menu.focus()}
 };
 const hide=()=>{if(document.hidden)reset('Ascolto disattivato. '+fallback)};
 document.addEventListener('visibilitychange',hide);
 return ()=>{
  disposed=true;reset('');permission?.removeEventListener('change',permissionChanged);
  document.removeEventListener('visibilitychange',hide);box.remove()
 };
}
