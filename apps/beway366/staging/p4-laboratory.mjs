/* BEWAY 366 P4: live self-assessment UI on Gemini v0.9.0 API; staging only.
 * No XP or clinical interpretations. No account data in storage. */
const P4LAB_API='/366/api/v1';
const P4LAB_ID='beway-p4-laboratory';
const P4LAB_ROUTES=new Set(['laboratorio','ruota','maslow']);
const P4LAB_WHEEL=[['salute','Salute'],['relazioni','Relazioni'],['lavoro','Lavoro'],['denaro','Denaro'],['crescita','Crescita personale'],['ambiente','Ambiente'],['svago','Tempo libero'],['senso','Senso e direzione']];
const P4LAB_MASLOW=[['fisiologici','Bisogni fisiologici'],['sicurezza','Sicurezza'],['appartenenza','Appartenenza'],['stima','Stima'],['autorealizzazione','Autorealizzazione']];
const P4LAB_COLORS=['#FF1744','#FF9100','#FFEA00','#00E676','#2979FF','#651FFF','#D500F9','#FFD700'];
let p4LabEpoch=0;
const labRoot=()=>document.getElementById(P4LAB_ID);
const labEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function labScores(record,field,defs){
 const value=record?.[field];
 if(value===null||value===undefined)return null;
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Dati di valutazione non validi dal servizio.');
 const required=defs.map(item=>item[0]);
 if(Object.keys(value).length!==required.length||required.some(k=>!Object.prototype.hasOwnProperty.call(value,k))||Object.keys(value).some(k=>!required.includes(k)))throw new Error('Le chiavi della valutazione non corrispondono alla specifica.');
 for(const k of required)if(typeof value[k]!=='number'||!Number.isInteger(value[k])||value[k]<0||value[k]>10)throw new Error('Valori 0-10 non validi ricevuti dal servizio.');
 return value;
}
async function labCall(path,options={}){
 const method=options.method||'GET';const headers={Accept:'application/json'};
 if(options.body!==undefined)headers['Content-Type']='application/json';
 if(method!=='GET'&&options.csrf)headers['X-CSRF-Token']=options.csrf;
 const response=await fetch(P4LAB_API+path,{method,headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000),body:options.body===undefined?undefined:JSON.stringify(options.body)});
 let result;try{result=await response.json();}catch{throw new Error('Risposta server non valida.');}
 if(!response.ok||result?.ok!==true){const error=new Error(result?.error?.message||'Servizio temporaneamente non disponibile.');error.status=response.status;throw error;}
 return result;
}
function labRadar(values){
 const scores=P4LAB_WHEEL.map(([k])=>Number(values?.[k]??5));
 const polar=(i,p)=>{const a=i*Math.PI/4-Math.PI/2;return [150+Math.cos(a)*p*113,150+Math.sin(a)*p*113].map(v=>v.toFixed(1)).join(',');};
 const rings=[2,4,6,8,10].map(v=>`<polygon points="${P4LAB_WHEEL.map((_,i)=>polar(i,v/10)).join(' ')}" fill="none" stroke="#b8b2bc55" stroke-width="1"/>`).join('');
 const axes=P4LAB_WHEEL.map((_,i)=>`<line x1="150" y1="150" x2="${polar(i,1).split(',')[0]}" y2="${polar(i,1).split(',')[1]}" stroke="${P4LAB_COLORS[i]}" stroke-width="1.7"/>`).join('');
 const shape=P4LAB_WHEEL.map((_,i)=>polar(i,scores[i]/10)).join(' ');
 return `<svg class="p4-radar" data-p4-radar viewBox="0 0 300 300" role="img" aria-label="Grafico radar delle otto aree, autovalutazione soggettiva"><circle cx="150" cy="150" r="113" fill="#070a15" stroke="#d4af3744" stroke-width="2"/>${rings}${axes}<polygon data-p4-polygon points="${shape}" fill="#00e6763c" stroke="#00E676" stroke-width="3" stroke-linejoin="round"/>${P4LAB_WHEEL.map((_,i)=>`<circle cx="${polar(i,scores[i]/10).split(',')[0]}" cy="${polar(i,scores[i]/10).split(',')[1]}" r="3" fill="${P4LAB_COLORS[i]}"/>`).join('')}</svg>`;
}
function labPyramid(values){const defs=P4LAB_MASLOW.slice().reverse();return `<div class="p4-pyramid" role="img" aria-label="Piramide di Maslow in cinque livelli, valori dichiarati da zero a dieci">${defs.map(([key,label],i)=>{const v=values?.[key]??5;const ratio=Math.round(Number(v)*10);return `<div class="p4-pyr-level p4-pyr-${i}" style="--p4-level-color:${P4LAB_COLORS[6-i]};--p4-pct:${ratio}%"><span>${labEscape(label)}</span><strong>${v}/10</strong><i aria-hidden="true"></i></div>`;}).join('')}</div>`;}
function labForm(kind,state){
 const wheel=kind==='wheel',defs=wheel?P4LAB_WHEEL:P4LAB_MASLOW,saved=wheel?state.wheel:state.maslow;
 const graph=wheel?labRadar(saved):labPyramid(saved);
 const title=wheel?'Ruota della vita':'Piramide di Maslow';
 const subtitle=wheel?'Otto aree da 0 a 10, nessun punteggio competitivo.':'Cinque livelli da 0 a 10: non sono una diagnosi e non generano XP.';
 return `<section class="p4-section" data-p4-tool="${kind}"><div class="p4-section-title"><div><span class="p4-kicker">${wheel?'08 AREE':'05 LIVELLI'}  ·  AUTOVALUTAZIONE</span><h2>${title}</h2><p>${subtitle.replaceAll('\u001c','').replaceAll('\u001d','')}</p></div><span class="p4-state">${saved?'Valori riletti dal server':'Non ancora salvata'}</span></div><div class="p4-tool-grid">${graph}<form data-p4-lab-form="${kind}" class="p4-slider-form">${defs.map(([k,name])=>`<label class="p4-range"><span>${labEscape(name)} <output data-p4-out="${k}">${saved?.[k]??5}</output>/10</span><input type="range" name="${k}" min="0" max="10" step="1" value="${saved?.[k]??5}" aria-label="${labEscape(name)} da zero a dieci"></label>`).join('')}<button class="p4-action" type="submit">Salva ${wheel?'la Ruota':'Maslow'} sul server</button><p class="p4-hint">I valori rappresentano soltanto la tua percezione. Non sono un giudizio o una valutazione clinica.</p></form></div></section>`;
}
function labGuest(host){host.dataset.mode='guest';host.innerHTML='<div class="p4-shell p4-guest"><span class="p4-kicker">LABORATORIO PERSONALE</span><h2>I tuoi strumenti, soltanto tuoi.</h2><p>Per recuperare Ruota della vita e Maslow dal server serve un account di prova.</p><a class="p4-action" href="#accesso">Accedi al collaudo</a></div>';}
function labError(host,message){host.dataset.mode='error';host.innerHTML=`<div class="p4-shell" role="alert"><span class="p4-kicker">LABORATORIO IN VERIFICA</span><h2>Dati non confermati.</h2><p>${labEscape(message)}</p><button class="p4-action" type="button" data-p4-lab-action="retry">Riprova</button></div>`;}
function labRender(host,state,message=''){
 const route=state.route,showWheel=route!=='maslow',showMaslow=route!=='ruota';
 host.p4State=state;host.dataset.mode='authenticated';host.dataset.route=route;
 host.innerHTML=`<div class="p4-shell"><div class="p4-head"><div><span class="p4-kicker">BEWAY 366  ·  DATI PERSONALI DAL SERVER</span><h2>Laboratorio personale</h2><p>Valori 0-10 salvati per il tuo account, separati dal diario e dai punti XP.</p></div><span class="p4-pill">Sessione verificata</span></div><div class="p4-warning">STAGING: usa esclusivamente account e informazioni di prova. Il backend deve ancora imporre la whitelist esatta delle chiavi; il client la applica, ma non sostituisce la sicurezza server.</div><nav class="p4-links" aria-label="Strumenti BEWAY"><a href="#laboratorio">Tutti gli strumenti</a><a href="#ruota">Ruota</a><a href="#maslow">Maslow</a><a href="#profilo">Profilo</a></nav>${showWheel?labForm('wheel',state):''}${showMaslow?labForm('maslow',state):''}<p class="p4-status" role="status" aria-live="polite">${labEscape(message)}</p></div>`;
}
async function labMount(route){
 const host=labRoot();if(!host||!host.isConnected)return;const generation=++p4LabEpoch;
 host.dataset.mode='loading';host.innerHTML='<div class="p4-shell" role="status">Verifica del laboratorio sul server...</div>';
 try{
  const me=await labCall('/me');if(generation!==p4LabEpoch||!host.isConnected)return;
  if(!me.user?.id||typeof me.csrf_token!=='string')throw new Error('Sessione non verificabile.');
  const [wheel,maslow]=await Promise.all([labCall('/life-wheel'),labCall('/maslow')]);if(generation!==p4LabEpoch||!host.isConnected)return;
  const state={route,me,wheel:labScores(wheel,'scores',P4LAB_WHEEL),maslow:labScores(maslow,'levels',P4LAB_MASLOW)};
  labRender(host,state);
 }catch(error){if(generation!==p4LabEpoch||!host.isConnected)return;host.p4State=null;if(error.status===401)labGuest(host);else labError(host,error.message);}
}
async function labSubmit(event){
 const form=event.target.closest('form[data-p4-lab-form]');if(!form)return;event.preventDefault();
 const host=labRoot(),state=host?.p4State;if(!host||!state||host.dataset.busy==='yes')return;
 const kind=form.dataset.p4LabForm,wheel=kind==='wheel',defs=wheel?P4LAB_WHEEL:P4LAB_MASLOW,values={};
 for(const [k] of defs){const raw=form.elements.namedItem(k)?.value;const n=Number(raw);if(!Number.isInteger(n)||n<0||n>10){host.querySelector('.p4-status').textContent='Valore non valido: controlla le undici tacche.';return;}values[k]=n;}
 const csrf=state.me.csrf_token;
 if(typeof csrf!=='string'||!csrf){host.querySelector('.p4-status').textContent='Sessione non verificata: non salvato.';return;}
 host.dataset.busy='yes';const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
 const message=host.querySelector('.p4-status');if(message)message.textContent='Salvataggio sul server...';
 try{
  const path=wheel?'/life-wheel':'/maslow',field=wheel?'scores':'levels';
  const result=await labCall(path,{method:'POST',csrf,body:{[field]:values}});
  const echoed=labScores(result,field,defs);if(defs.some(([k])=>echoed?.[k]!==values[k]))throw new Error('La risposta del server non conferma i valori.');
  const fresh=await labCall(path);const retrieved=labScores(fresh,field,defs);
  if(defs.some(([k])=>retrieved?.[k]!==values[k]))throw new Error('La rilettura dal server non coincide con i valori inviati.');
  if(!host.isConnected)return;
  state[kind]=retrieved;labRender(host,state,`Valutazione ${wheel?'Ruota':'Maslow'} salvata e riletta dal server. Nessun XP assegnato.`);
 }catch(error){if(message)message.textContent='Non salvato o non verificabile: '+error.message;}finally{if(button)button.disabled=false;host.dataset.busy='no';}
}
function labInput(event){
 const slider=event.target.closest('input[type="range"]');if(!slider)return;
 const form=slider.closest('form[data-p4-lab-form]');if(!form)return;
 const out=form.querySelector('[data-p4-out="'+slider.name+'"]');if(out)out.value=slider.value;
 if(form.dataset.p4LabForm==='wheel'){
  const values={};for(const [k] of P4LAB_WHEEL)values[k]=Number(form.elements.namedItem(k)?.value||5);
  const parent=form.parentElement,old=parent.querySelector('.p4-radar'),updated=labRadar(values);
  if(old){const parser=document.createElement('template');parser.innerHTML=updated;old.replaceWith(parser.content.firstElementChild);}
 }else{
  const values={};for(const [k] of P4LAB_MASLOW)values[k]=Number(form.elements.namedItem(k)?.value||5);
  const parent=form.parentElement,old=parent.querySelector('.p4-pyramid'),updated=labPyramid(values);
  if(old){const parser=document.createElement('template');parser.innerHTML=updated;old.replaceWith(parser.content.firstElementChild);}
 }
}
function labClick(event){if(event.target.closest('[data-p4-lab-action="retry"]'))void labMount(document.getElementById('app')?.dataset.route||'laboratorio');}
function labInstall(){const app=document.getElementById('app');if(!app||!P4LAB_ROUTES.has(app.dataset.route)||app.querySelector('#'+P4LAB_ID))return;const section=document.createElement('section');section.id=P4LAB_ID;section.className='p4-root';section.setAttribute('aria-label','Laboratorio BEWAY, valori dichiarati dalla persona');app.prepend(section);section.addEventListener('submit',labSubmit);section.addEventListener('input',labInput);section.addEventListener('click',labClick);void labMount(app.dataset.route);}
function labStart(){const app=document.getElementById('app');if(!app)return;let queued=false;const obs=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;labInstall();});});obs.observe(app,{childList:true});window.addEventListener('hashchange',()=>setTimeout(labInstall,60));labInstall();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',labStart,{once:true});else labStart();
